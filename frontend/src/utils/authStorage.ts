import type { User } from '../types/auth';
import { isTokenExpired } from './token';

const TOKEN_KEY = 'studentDashboard.accessToken';
const USER_KEY = 'studentDashboard.user';

export type StoredAuth = {
  accessToken: string;
  user: User;
};

export function getStoredAuth(): StoredAuth | null {
  const accessToken = localStorage.getItem(TOKEN_KEY);
  const userJson = localStorage.getItem(USER_KEY);

  if (!accessToken || !userJson || isTokenExpired(accessToken)) {
    clearStoredAuth();
    return null;
  }

  try {
    return { accessToken, user: JSON.parse(userJson) as User };
  } catch {
    clearStoredAuth();
    return null;
  }
}

export function setStoredAuth(auth: StoredAuth): void {
  localStorage.setItem(TOKEN_KEY, auth.accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getAccessToken(): string | null {
  return getStoredAuth()?.accessToken ?? null;
}
