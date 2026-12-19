import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/auth/index.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Development-only UI preview of the signed-in header. It is not a session and is stripped from
// production builds. Enable with ?previewUser on the Vite dev server.
const PREVIEW_USER = { id: 'preview', username: 'PreviewManager', email: 'ui-preview@example.invalid', avatar: 'ball', preview: true };
const previewRequested = () => import.meta.env.DEV && new URLSearchParams(window.location.search).has('previewUser');

export function AuthProvider({ children, service = authService }) {
  const preview = previewRequested();
  const [user, setUser] = useState(preview ? PREVIEW_USER : null);
  const [status, setStatus] = useState(preview || !service.available ? (preview ? 'authenticated' : 'anonymous') : 'loading');
  const [view, setView] = useState(null); // null | 'login' | 'signup' | 'forgot'

  useEffect(() => {
    if (preview || !service.available) return undefined;
    const ctrl = new AbortController();
    service.getSession({ signal: ctrl.signal })
      .then((u) => { setUser(u); setStatus(u ? 'authenticated' : 'anonymous'); })
      .catch((err) => { if (err?.name !== 'AbortError') { setUser(null); setStatus('anonymous'); } });
    return () => ctrl.abort();
  }, [service, preview]);

  const openAuth = useCallback((v = 'login') => setView(v), []);
  const closeAuth = useCallback(() => setView(null), []);

  const login = useCallback(async (creds, opts) => {
    const { user: u } = await service.login(creds, opts);
    setUser(u); setStatus('authenticated');
    return u;
  }, [service]);

  const register = useCallback(async (data, opts) => {
    const result = await service.register(data, opts);
    if (result.user) { setUser(result.user); setStatus('authenticated'); }
    return result;
  }, [service]);

  const logout = useCallback(async () => {
    if (!user?.preview) await service.logout();
    setUser(null); setStatus('anonymous');
  }, [service, user]);

  const value = useMemo(() => ({
    user, status, view, available: service.available,
    isAuthenticated: status === 'authenticated', isLoading: status === 'loading',
    openAuth, closeAuth, login, register, logout,
    requestPasswordReset: (data, opts) => service.requestPasswordReset(data, opts),
  }), [user, status, view, service, openAuth, closeAuth, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
