import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setSessionExpiredHandler } from '../api/client';
import { fetchMe, login, logout, register } from '../api/authApi';
import { toApiError } from '../api/errors';
import { clearToken, getToken } from '../api/tokenStorage';
import type { AuthUser } from '../api/types';
import { isExpired } from '../utils/jwt';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthValue = {
  status: AuthStatus;
  user: AuthUser | null;
  notice: string | null; // shown on the Login screen
  clearNotice: () => void;
  signIn: (identifier: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // At startup: is there a saved token, and does the server still accept it?
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      const token = await getToken();
      if (!token) {
        if (!cancelled) setStatus('signedOut');
        return;
      }
      // Already past its expiry date: no need to ask the server
      if (isExpired(token)) {
        await clearToken();
        if (cancelled) return;
        setNotice('Your session expired. Please log in again.');
        setStatus('signedOut');
        return;
      }
      try {
        const me = await fetchMe();
        if (cancelled) return;
        setUser(me);
        setStatus('signedIn');
      } catch (e) {
        if (cancelled) return;
        const { kind } = toApiError(e);
        if (kind === 'network' || kind === 'timeout') {
          setNotice("Can't reach the server, so we could not check your login.");
        }
        setStatus('signedOut');
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // While using the app: the API client calls this when the server answers 401
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setNotice('Your session expired. Please log in again.');
      setStatus('signedOut');
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const signIn = useCallback(async (identifier: string, password: string) => {
    const me = await login(identifier, password); // throws if refused
    setNotice(null);
    setUser(me);
    setStatus('signedIn');
  }, []);

  const signUp = useCallback(async (username: string, email: string, password: string) => {
    const me = await register(username, email, password);
    setNotice(null);
    setUser(me);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    setUser(null);
    setNotice(null);
    setStatus('signedOut');
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<AuthValue>(
    () => ({ status, user, notice, clearNotice, signIn, signUp, signOut }),
    [status, user, notice, clearNotice, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}