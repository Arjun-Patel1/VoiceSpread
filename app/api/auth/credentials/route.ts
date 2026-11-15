import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function getEnvFilePath(): string {
  return path.join(process.cwd(), '.env');
}

/**
 * GET /api/auth/credentials
 * Returns whether real API credentials are configured for LinkedIn and X (Twitter).
 */
export async function GET() {
  const linkedinClientId = process.env.LINKEDIN_CLIENT_ID || '';
  const linkedinClientSecret = process.env.LINKEDIN_CLIENT_SECRET || '';
  const xClientId = process.env.X_CLIENT_ID || '';
  const xClientSecret = process.env.X_CLIENT_SECRET || '';

  const isLinkedinConfigured =
    Boolean(linkedinClientId) &&
    !linkedinClientId.startsWith('dummy_') &&
    Boolean(linkedinClientSecret) &&
    !linkedinClientSecret.startsWith('dummy_');

  const isXConfigured =
    Boolean(xClientId) &&
    !xClientId.startsWith('dummy_') &&
    xClientId !== 'mock_client_id' &&
    Boolean(xClientSecret) &&
    !xClientSecret.startsWith('dummy_');

  return NextResponse.json({
    linkedin: {
      configured: isLinkedinConfigured,
      hasClientId: Boolean(linkedinClientId && !linkedinClientId.startsWith('dummy_')),
      hasClientSecret: Boolean(linkedinClientSecret && !linkedinClientSecret.startsWith('dummy_')),
      clientId: linkedinClientId && !linkedinClientId.startsWith('dummy_') ? linkedinClientId : '',
      redirectUri: process.env.LINKEDIN_REDIRECT_URI || 'http://localhost:3000/api/auth/linkedin/callback',
    },
    x: {
      configured: isXConfigured,
      hasClientId: Boolean(xClientId && !xClientId.startsWith('dummy_')),
      hasClientSecret: Boolean(xClientSecret && !xClientSecret.startsWith('dummy_')),
      clientId: xClientId && !xClientId.startsWith('dummy_') && xClientId !== 'mock_client_id' ? xClientId : '',
      callbackUrl: 'http://localhost:3000/api/auth/x/callback',
    },
  });
}

/**
 * POST /api/auth/credentials
 * Updates LinkedIn and X API keys in .env and runtime process.env.
 */
export async function POST(req: NextRequest) {
  try {
    const cookieUserId = req.cookies.get('voicespread_session_user_id')?.value || req.cookies.get('vokvelo_session_user_id')?.value;
    if (!cookieUserId) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Admin authentication required to update platform credentials.' }, { status: 401 });
    }

    const sessionUser = await prisma.user.findUnique({ where: { id: cookieUserId } });
    if (!sessionUser || sessionUser.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'FORBIDDEN', message: 'Only Super-Admins can update platform API keys.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      linkedinClientId,
      linkedinClientSecret,
      xClientId,
      xClientSecret,
    } = body;

    const envPath = getEnvFilePath();
    let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

    const updateEnvVar = (key: string, value: string) => {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      const newLine = `${key}="${value}"`;
      if (regex.test(envContent)) {
        envContent = envContent.replace(regex, newLine);
      } else {
        envContent += `\n${newLine}`;
      }
      process.env[key] = value;
    };

    if (linkedinClientId !== undefined) {
      updateEnvVar('LINKEDIN_CLIENT_ID', linkedinClientId.trim());
    }
    if (linkedinClientSecret !== undefined) {
      updateEnvVar('LINKEDIN_CLIENT_SECRET', linkedinClientSecret.trim());
    }
    if (xClientId !== undefined) {
      updateEnvVar('X_CLIENT_ID', xClientId.trim());
    }
    if (xClientSecret !== undefined) {
      updateEnvVar('X_CLIENT_SECRET', xClientSecret.trim());
    }

    try {
      fs.writeFileSync(envPath, envContent.trim() + '\n', 'utf8');
    } catch (fsErr) {
      // Graceful fallback on read-only serverless filesystems (e.g. Vercel)
      console.warn('[Credentials] Cannot write to disk on read-only runtime, updated in-memory process.env only.');
    }

    return NextResponse.json({
      success: true,
      message: 'API credentials saved successfully! You can now connect via the website.',
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

