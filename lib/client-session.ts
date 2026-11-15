/**
 * Client-Side Session & Local Device Persistence Utility
 * Remembers the signed-in founder locally via localStorage + 365-day cookies
 * so they never have to re-login on returning visits.
 */

export interface StoredSession {
  userId: string;
  email: string;
  name?: string;
}

const COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60; // 1 full year (31,536,000s)

export function getCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return match ? decodeURIComponent(match[3]) : null;
}

export function getClientSession(): StoredSession | null {
  if (typeof window === 'undefined') return null;

  try {
    // If explicitly logged out, never restore session
    if (localStorage.getItem('voicespread_logged_out') === '1') {
      return null;
    }

    const localUserId = localStorage.getItem('voicespread_user_id') || localStorage.getItem('vokvelo_user_id');
    const localEmail = localStorage.getItem('voicespread_user_email') || localStorage.getItem('vokvelo_user_email');
    const localName = localStorage.getItem('voicespread_user_name') || localStorage.getItem('vokvelo_user_name') || undefined;

    const cookieUserId = getCookieValue('voicespread_session_user_id') || getCookieValue('vokvelo_session_user_id');
    const cookieEmail = getCookieValue('voicespread_session_email') || getCookieValue('vokvelo_session_email');

    if (!localUserId && !cookieUserId) return null;
    if (!localEmail && !cookieEmail) return null;

    const userId = localUserId || cookieUserId;
    const email = localEmail || cookieEmail;

    if (userId && email) {
      return { userId, email, name: localName };
    }
  } catch (e) {
    console.warn('[getClientSession] Storage access error:', e);
  }

  return null;
}

export function saveClientSession(user: { id: string; email: string; name?: string | null }) {
  if (typeof window === 'undefined' || !user.id || !user.email) return;

  try {
    // Remove logout block
    localStorage.removeItem('voicespread_logged_out');

    // 1. LocalStorage for indefinite persistence across browser restarts
    localStorage.setItem('voicespread_user_id', user.id);
    localStorage.setItem('voicespread_user_email', user.email);
    localStorage.setItem('vokvelo_user_id', user.id);
    localStorage.setItem('vokvelo_user_email', user.email);
    if (user.name) {
      localStorage.setItem('voicespread_user_name', user.name);
      localStorage.setItem('vokvelo_user_name', user.name);
    }

    // 2. Persistent cookie (365 days) for SSR / Next.js API routes
    document.cookie = `voicespread_session_user_id=${encodeURIComponent(user.id)}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
    document.cookie = `voicespread_session_email=${encodeURIComponent(user.email)}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
    document.cookie = `vokvelo_session_user_id=${encodeURIComponent(user.id)}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
    document.cookie = `vokvelo_session_email=${encodeURIComponent(user.email)}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  } catch (e) {
    console.warn('[saveClientSession] Failed to persist session:', e);
  }
}

export function clearClientSession() {
  if (typeof window === 'undefined') return;

  try {
    // 1. Mark explicit logout flag
    localStorage.setItem('voicespread_logged_out', '1');

    // 2. Clear LocalStorage keys
    const keysToRemove = [
      'voicespread_user_id',
      'voicespread_user_email',
      'voicespread_user_name',
      'vokvelo_user_id',
      'vokvelo_user_email',
      'vokvelo_user_name',
      'voicespread_dashboard_prompt_draft',
      'vokvelo_dashboard_prompt_draft',
      'voicespread_pref_target_platform',
      'voicespread_pref_li_target',
      'voicespread_pref_archetype',
      'voicespread_pref_logo_placement',
    ];
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }

    try {
      sessionStorage.clear();
    } catch {}

    // 3. Expire cookies immediately across both root path and local scope
    const cookieNames = [
      'voicespread_session_user_id',
      'voicespread_session_email',
      'voicespread_session_token',
      'vokvelo_session_user_id',
      'vokvelo_session_email',
      'vokvelo_session_token',
      'x_oauth_state',
      'x_oauth_verifier',
      'x_oauth_user_id',
    ];
    const hostname = window.location.hostname;
    for (const name of cookieNames) {
      document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      document.cookie = `${name}=; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      if (hostname) {
        document.cookie = `${name}=; path=/; domain=${hostname}; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      }
    }
  } catch (e) {
    console.warn('[clearClientSession] Failed to clear session:', e);
  }
}
