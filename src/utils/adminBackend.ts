export const FIREBASE_ADMIN_SESSION_TOKEN = 'firebase-admin-session';

export function isFirebaseAdminSessionToken(token: string | null | undefined): boolean {
  return token === FIREBASE_ADMIN_SESSION_TOKEN;
}

/**
 * Returns true on static-only hosts (such as GitHub Pages or file://) where
 * the Express `/api/admin/*` backend server is not running.
 */
export function isStaticOnlyHost(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname, protocol } = window.location;
  return (
    protocol === 'file:' ||
    hostname === 'github.io' ||
    hostname.endsWith('.github.io') ||
    hostname.endsWith('.pages.dev') ||
    hostname.endsWith('.netlify.app')
  );
}

/**
 * Checks whether the Express `/api/admin/*` backend is reachable on the current origin.
 * Skips the network call on known static hosts to avoid noisy 404 console errors.
 */
export async function probeAdminBackend(): Promise<'available' | 'unavailable'> {
  if (isStaticOnlyHost()) return 'unavailable';
  try {
    const res = await fetch('/api/admin/status', {
      method: 'GET',
      cache: 'no-store',
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return 'available';
    }
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}
