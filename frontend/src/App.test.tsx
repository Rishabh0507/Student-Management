import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeToken, renderApp, storeAuth, testUser } from './test/testUtils';
import { clearStoredAuth, getStoredAuth } from './utils/authStorage';

describe('frontend auth foundation', () => {
  beforeEach(() => {
    clearStoredAuth();
    vi.restoreAllMocks();
  });

  it('redirects logged-out users from dashboard to login', () => {
    renderApp('/dashboard');
    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows login errors for invalid credentials', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ message: 'Invalid email or password.' }, 401),
    );

    renderApp('/login');
    await userEvent.type(screen.getByLabelText(/password/i), 'bad-password');
    await userEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
    expect(getStoredAuth()).toBeNull();
  });

  it('logs in, stores auth, and redirects to dashboard', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({ accessToken: makeToken(), user: testUser }, 201))
      .mockResolvedValueOnce(jsonResponse({ owned: [], shared: [] }))
      .mockResolvedValueOnce(jsonResponse([]));

    renderApp('/login');
    await userEvent.type(screen.getByLabelText(/password/i), 'DemoPassword123!');
    await userEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByRole('heading', { name: /document dashboard/i })).toBeInTheDocument();
    expect(getStoredAuth()?.user.email).toBe('owner@example.com');
    expect(await screen.findByText(/no documents yet/i)).toBeInTheDocument();
  });

  it('restores auth on refresh and logs out to login', async () => {
    mockEmptyDashboardRequests();
    storeAuth();
    renderApp('/dashboard');

    expect(screen.getByRole('heading', { name: /document dashboard/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /log out/i }));

    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(getStoredAuth()).toBeNull();
  });

  it('clears invalid auth when an unauthorized event is raised', async () => {
    mockEmptyDashboardRequests();
    storeAuth();
    renderApp('/dashboard');

    window.dispatchEvent(new Event('auth:unauthorized'));

    await waitFor(() => expect(getStoredAuth()).toBeNull());
  });
});

function mockEmptyDashboardRequests() {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = getRequestUrl(input);

    if (url.endsWith('/documents')) {
      return Promise.resolve(jsonResponse({ owned: [], shared: [] }));
    }

    if (url.endsWith('/documents/shared-with-me')) {
      return Promise.resolve(jsonResponse([]));
    }

    return Promise.resolve(jsonResponse({ message: 'Not found.' }, 404));
  });
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function getRequestUrl(input: RequestInfo | URL) {
  if (typeof input === 'string') {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  return input.url;
}
