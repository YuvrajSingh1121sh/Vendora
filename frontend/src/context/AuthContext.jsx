import { useCallback, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { clearSession, getStoredUser, getToken, saveSession } from '../utils/storage';
import { AuthContext } from './authContextObject';

// AuthProvider shares "who is signed in" with every page, without passing it through props.
// Pages read it with the useAuth() hook (hooks/useAuth.js).
export const AuthProvider = ({ children }) => {
  // Start with the saved user so the screen doesn't flash "signed out" on refresh.
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  // "checking" while we ask the backend whether the saved token is still valid.
  const [status, setStatus] = useState(() => (getToken() ? 'checking' : 'ready'));

  // On first load: confirm the saved token with GET /auth/me.
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    authService
      .getMe()
      .then(({ user: fresh }) => {
        if (cancelled) return;
        setUser(fresh);
        saveSession(getToken(), fresh);
      })
      .catch(() => {
        if (cancelled) return;
        clearSession();
        setUser(null);
      })
      .finally(() => !cancelled && setStatus('ready'));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { user: signedIn, token } = await authService.login(credentials);
    saveSession(token, signedIn);
    setUser(signedIn);
    return signedIn;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  // useMemo: only make a new object when something changes, so pages don't re-render for nothing.
  const value = useMemo(
    () => ({ user, status, isAuthenticated: Boolean(user), login, logout }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
