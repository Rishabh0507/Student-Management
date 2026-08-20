import type { AuthResponse, LoginCredentials } from '../types/auth';
import { apiRequest } from './apiClient';

export function loginRequest(credentials: LoginCredentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>({ method: 'POST', url: '/auth/login', data: credentials });
}
