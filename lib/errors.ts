/**
 * Production-grade error sanitization utility for VoiceSpread.
 * Ensures internal database connection strings, schema names, SQL traces,
 * or Prisma driver errors are NEVER leaked to client browsers.
 */

export function sanitizeDbError(
  error: any,
  fallbackMessage = 'Authentication service is temporarily unavailable. Please try again in a moment.'
): string {
  if (!error) return fallbackMessage;

  const rawMsg = typeof error === 'string' ? error : (error.message || '');
  const code = error.code || '';
  const name = error.name || '';

  // Always log the full technical diagnostic on the server console for developers
  console.error('[Sanitized Server Error Details]:', {
    name,
    code,
    message: rawMsg,
    stack: error.stack ? error.stack.split('\n').slice(0, 3).join(' ') : undefined,
  });

  // Unique constraint violation (e.g. duplicate email/username)
  if (code === 'P2002' || rawMsg.includes('Unique constraint failed')) {
    return 'An account with this email or username already exists. Please sign in instead.';
  }

  // Record not found
  if (code === 'P2025' || rawMsg.includes('Record to update not found')) {
    return 'The requested account or record could not be found.';
  }

  // Database reachability, socket timeout, or connection pooling issues
  if (
    code === 'P1001' ||
    code === 'P1002' ||
    code === 'P1003' ||
    code === 'P1008' ||
    code === 'P1017' ||
    name === 'PrismaClientInitializationError' ||
    name === 'PrismaClientRustPanicError' ||
    rawMsg.includes("Can't reach database server") ||
    rawMsg.includes('connect ECONNREFUSED') ||
    rawMsg.includes('connect ETIMEDOUT') ||
    rawMsg.includes('getaddrinfo') ||
    rawMsg.includes('database server is running')
  ) {
    return 'Our database service is temporarily undergoing brief maintenance or is momentarily unreachable. Please try again in a few moments.';
  }

  // Prevent leaking any internal Prisma syntax, table names, or connection URLs
  if (
    rawMsg.includes('prisma.') ||
    rawMsg.includes('invocation') ||
    rawMsg.includes('supabase.co') ||
    rawMsg.includes('postgresql://') ||
    rawMsg.includes('SELECT') ||
    rawMsg.includes('INSERT') ||
    rawMsg.includes('UPDATE') ||
    rawMsg.includes('DELETE')
  ) {
    return fallbackMessage;
  }

  // Safe user-friendly strings without code traces or stacks
  if (
    rawMsg.length < 140 &&
    !rawMsg.includes('\n') &&
    !rawMsg.includes('Error:') &&
    !rawMsg.includes('at ')
  ) {
    return rawMsg;
  }

  return fallbackMessage;
}
