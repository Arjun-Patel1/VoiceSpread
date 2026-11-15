import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { encryptToken, decryptToken } from '@/lib/crypto';

export interface XTokenResponse {
  token_type: string;
  expires_in: number;
  access_token: string;
  scope: string;
  refresh_token?: string;
}

// In-process concurrency mutex to prevent duplicate simultaneous refresh requests for the same user
const tokenRefreshMutexes = new Map<string, Promise<string>>();

/**
 * Returns a valid, non-expired X API v2 Access Token for the given user.
 * Automatically executes atomic refresh token rotation if the token is within 10 minutes of expiry.
 * Employs in-process promise-locking and post-lock re-checks to eliminate single-use refresh token race conditions.
 */
export async function getValidXAccessToken(userId: string): Promise<string> {
  // If a refresh is currently pending for this user in this process, join it
  const pendingRefresh = tokenRefreshMutexes.get(userId);
  if (pendingRefresh) {
    return pendingRefresh;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      xAccessToken: true,
      xRefreshToken: true,
      xTokenExpiry: true,
      xConnected: true,
    },
  });

  if (!user || !user.xAccessToken || !user.xConnected) {
    throw new Error(`User ${userId} does not have an active X (Twitter) connection.`);
  }

  const now = Date.now();
  const expiryTime = user.xTokenExpiry ? user.xTokenExpiry.getTime() : 0;
  const TEN_MINUTES_MS = 10 * 60 * 1000;

  // If token is still valid for more than 10 minutes, decrypt and return immediately
  if (expiryTime - now > TEN_MINUTES_MS) {
    try {
      return decryptToken(user.xAccessToken);
    } catch (decryptErr) {
      console.warn('[X Auth] Failed to decrypt access token, attempting refresh:', decryptErr);
    }
  }

  // Token is expired or expiring soon; acquire mutex to refresh atomically
  const refreshPromise = (async () => {
    try {
      // Re-read latest state to confirm another worker hasn't already rotated it
      const freshUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          xAccessToken: true,
          xRefreshToken: true,
          xTokenExpiry: true,
          xConnected: true,
        },
      });

      if (!freshUser || !freshUser.xConnected || !freshUser.xRefreshToken) {
        throw new Error('X connection missing or disconnected.');
      }

      const freshExpiry = freshUser.xTokenExpiry ? freshUser.xTokenExpiry.getTime() : 0;
      if (freshExpiry - Date.now() > TEN_MINUTES_MS && freshUser.xAccessToken) {
        return decryptToken(freshUser.xAccessToken);
      }

      const decryptedRefreshToken = decryptToken(freshUser.xRefreshToken);
      const clientId = process.env.X_CLIENT_ID;
      const clientSecret = process.env.X_CLIENT_SECRET;

      if (!clientId) {
        throw new Error('X_CLIENT_ID environment variable is not configured.');
      }

      const basicAuthHeader = clientSecret
        ? `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
        : undefined;

      const refreshParams = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: decryptedRefreshToken,
        client_id: clientId,
      });

      const headers: Record<string, string> = {
        'Content-Type': 'application/x-www-form-urlencoded',
      };

      if (basicAuthHeader) {
        headers['Authorization'] = basicAuthHeader;
      }

      const response = await fetch('https://api.twitter.com/2/oauth2/token', {
        method: 'POST',
        headers,
        body: refreshParams.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[X Auth] Refresh token request failed:', response.status, errorText);

        // If refresh token is revoked/invalid, mark account disconnected
        if (response.status === 400 || response.status === 401) {
          await prisma.user.update({
            where: { id: userId },
            data: { xConnected: false },
          });
        }

        throw new Error(`X token refresh failed with status ${response.status}: ${errorText}`);
      }

      const tokenData: XTokenResponse = await response.json();
      const newExpiryDate = new Date(Date.now() + tokenData.expires_in * 1000);

      // Persist updated rotated token pair atomically
      await prisma.user.update({
        where: { id: userId },
        data: {
          xAccessToken: encryptToken(tokenData.access_token),
          ...(tokenData.refresh_token ? { xRefreshToken: encryptToken(tokenData.refresh_token) } : {}),
          xTokenExpiry: newExpiryDate,
          xConnected: true,
        },
      });

      return tokenData.access_token;
    } finally {
      tokenRefreshMutexes.delete(userId);
    }
  })();

  tokenRefreshMutexes.set(userId, refreshPromise);
  return refreshPromise;
}

/**
 * Generates an OAuth 2.0 PKCE Code Verifier and Code Challenge (S256).
 */
export function generatePKCEPair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');

  return { codeVerifier, codeChallenge };
}

