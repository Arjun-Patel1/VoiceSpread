import { NextRequest } from 'next/server';

/**
 * Returns the configured admin secret key.
 * Can be overridden via ADMIN_SECRET environment variable.
 */
export function getAdminSecret(): string {
  return process.env.ADMIN_SECRET || 'voicespread_admin_2026_secure';
}

/**
 * Validates whether the incoming request is authorized to access admin endpoints.
 * Checks:
 * 1. `x-admin-key` header
 * 2. `voicespread_admin_key` cookie
 * 3. `Authorization: Bearer <key>` header
 */
export function isAdminAuthorized(req: NextRequest): boolean {
  const secret = getAdminSecret();
  
  // 1. Header check
  const headerKey = req.headers.get('x-admin-key');
  if (headerKey && headerKey === secret) return true;

  // 2. Cookie check
  const cookieKey = req.cookies.get('voicespread_admin_key')?.value;
  if (cookieKey && cookieKey === secret) return true;

  // 3. Authorization Bearer check
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (token === secret) return true;
  }

  return false;
}
