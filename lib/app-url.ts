import { NextRequest } from 'next/server';

/**
 * Derives the canonical public base URL for VoiceSpread.
 * Automatically resolves the live Vercel domain, custom domain, or visitor request host,
 * preventing unexpected fallbacks to 'http://localhost:3000' in production emails, Supabase verification, or OAuth callbacks.
 */
export function getAppBaseUrl(req?: NextRequest | Request): string {
  if (req) {
    // 1. Try NextRequest.nextUrl
    if ('nextUrl' in req && req.nextUrl?.origin) {
      const origin = req.nextUrl.origin;
      if (!origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return origin;
      }
    }

    // 2. Try Origin header
    const originHeader = req.headers.get('origin');
    if (originHeader && !originHeader.includes('localhost') && !originHeader.includes('127.0.0.1')) {
      return originHeader;
    }

    // 3. Try Host / X-Forwarded-Host
    const forwardedHost = req.headers.get('x-forwarded-host');
    const host = forwardedHost || req.headers.get('host');
    const proto = req.headers.get('x-forwarded-proto') || 'https';
    if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
      return `${proto}://${host}`;
    }
  }

  // 4. Try configured environment variables
  if (process.env.APP_BASE_URL && !process.env.APP_BASE_URL.includes('localhost')) {
    return process.env.APP_BASE_URL.replace(/\/$/, '');
  }
  if (process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.includes('localhost')) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // 5. Default to the active live production URL
  return 'https://voicespread-app.vercel.app';
}
