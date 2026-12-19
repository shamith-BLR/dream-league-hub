import { AuthError } from './errors.js';

/*
 * HTTP adapter for a cookie-session account service. Contract (JSON in and out):
 *
 *   GET  /auth/session          -> 200 { user } | 401 (signed out)
 *   POST /auth/login            { email, password, remember }                -> 200 { user }
 *   POST /auth/register         { username, email, password, avatar }        -> 201 { user } or { user: null, requiresVerification: true }
 *   POST /auth/logout           -> 204
 *   POST /auth/forgot-password  { email }                                    -> 202 (always, to avoid revealing accounts)
 *
 *   user  = { id, username, email, avatar }
 *   error = non-2xx with { code, message, fieldErrors?: { email: "..." } }
 *
 * The session lives in an HttpOnly, Secure, SameSite cookie set by the server. The browser never
 * stores a token or password. Send credentials over HTTPS only, and protect state-changing
 * requests against CSRF on the server (SameSite=Lax or Strict plus an Origin check).
 */

const DEFAULT_MESSAGES = {
  400: 'Check the details you entered and try again.',
  401: 'Email or password is incorrect.',
  403: 'You do not have permission to do that.',
  409: 'That information is already in use.',
  429: 'Too many attempts. Wait a moment and try again.',
};

export function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object' || !raw.id || !raw.username) return null;
  return { id: String(raw.id), username: String(raw.username), email: String(raw.email || ''), avatar: raw.avatar ? String(raw.avatar) : null };
}

export function createHttpProvider(baseUrl) {
  async function request(path, { method = 'GET', body, signal } = {}) {
    let res;
    try {
      res = await fetch(`${baseUrl}${path}`, {
        method,
        credentials: 'include',
        headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal,
      });
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      throw new AuthError('network', 'Could not reach the server. Check your connection and try again.');
    }
    let data = null;
    if (res.status !== 204) { try { data = await res.json(); } catch { data = null; } }
    if (!res.ok) {
      throw new AuthError(data?.code || `http_${res.status}`, data?.message || DEFAULT_MESSAGES[res.status] || 'Something went wrong. Please try again.', {
        fieldErrors: data?.fieldErrors, status: res.status,
      });
    }
    return data;
  }

  const needUser = (data) => {
    const user = normalizeUser(data?.user);
    if (!user) throw new AuthError('bad_response', 'The server sent an unexpected response. Please try again.');
    return user;
  };

  return {
    available: true,
    async getSession({ signal } = {}) {
      try { return normalizeUser((await request('/auth/session', { signal }))?.user); }
      catch (err) { if (err.status === 401) return null; throw err; }
    },
    async login({ email, password, remember }, { signal } = {}) {
      return { user: needUser(await request('/auth/login', { method: 'POST', body: { email: email.trim(), password, remember: !!remember }, signal })) };
    },
    async register({ username, email, password, avatar }, { signal } = {}) {
      const data = await request('/auth/register', { method: 'POST', body: { username: username.trim(), email: email.trim(), password, avatar }, signal });
      if (data?.requiresVerification && !data.user) return { user: null, requiresVerification: true };
      return { user: needUser(data) };
    },
    async logout({ signal } = {}) { await request('/auth/logout', { method: 'POST', signal }); },
    async requestPasswordReset({ email }, { signal } = {}) { await request('/auth/forgot-password', { method: 'POST', body: { email: email.trim() }, signal }); },
  };
}
