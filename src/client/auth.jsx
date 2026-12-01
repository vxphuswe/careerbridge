import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    api('/auth/me').then(({ user: current }) => setUser(current)).catch(() => logout()).finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('internpath:unauthorized', onUnauthorized);
    return () => window.removeEventListener('internpath:unauthorized', onUnauthorized);
  }, [logout]);

  const acceptSession = useCallback(({ token, user: next }) => { setToken(token); setUser(next); }, []);
  const value = useMemo(() => ({ user, setUser, loading, logout, acceptSession }), [user, loading, logout, acceptSession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
