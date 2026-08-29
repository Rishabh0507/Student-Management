import type { UserRole } from '@prisma/client';

export type AuthenticatedUser = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
};
