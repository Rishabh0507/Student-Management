/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loginRequest } from '../services/authService';
import type { LoginCredentials, User } from '../types/auth';
import { clearStoredAuth, getStoredAuth, setStoredAuth } from '../utils/authStorage';

type AuthContextValue = {
  accessToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialAuth = getStoredAuth();
  const [accessToken, setAccessToken] = useState<string | null>(initialAuth?.accessToken ?? null);
  const [user, setUser] = useState<User | null>(initialAuth?.user ?? null);

  const logout = useCallback(() => {
    clearStoredAuth();
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener('auth:unauthorized', logout);
    return () => window.removeEventListener('auth:unauthorized', logout);
  }, [logout]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginRequest(credentials);
    setStoredAuth(response);
    setAccessToken(response.accessToken);
    setUser(response.user);
  }, []);

  const value = useMemo(
    () => ({ accessToken, user, isAuthenticated: Boolean(accessToken && user), login, logout }),
    [accessToken, login, logout, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
