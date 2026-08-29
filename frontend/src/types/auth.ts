export type UserRole = 'STUDENT' | 'MENTOR';

export type User = {
  id: number | string;
  name: string;
  email: string;
  role?: UserRole;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type AuthResponse = {
  accessToken: string;
  token?: string;
  user: User;
  id?: number;
  name?: string;
  email?: string;
  role?: UserRole;
};
