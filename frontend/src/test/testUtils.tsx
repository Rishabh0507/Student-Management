import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../routes/AppRoutes';
import type { User } from '../types/auth';
import { setStoredAuth } from '../utils/authStorage';

export function renderApp(initialPath = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

export function makeToken(expiresInSeconds = 3600): string {
  const payload = window.btoa(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + expiresInSeconds }),
  );
  return `test.${payload}.signature`;
}

export function storeAuth(user: User = testUser) {
  setStoredAuth({ accessToken: makeToken(), user });
}

export const testUser: User = {
  id: 2,
  name: 'Maya Patel',
  email: 'maya.patel@example.com',
  role: 'STUDENT',
};
