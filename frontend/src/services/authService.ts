import type { AuthResponse, LoginCredentials, User } from '../types/auth';
import { apiRequest } from './apiClient';

export function loginRequest(credentials: LoginCredentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>({ method: 'POST', url: '/auth/login', data: credentials });
}

export function getMeRequest(): Promise<User> {
  return apiRequest<User>({ method: 'GET', url: '/auth/me' });
}
