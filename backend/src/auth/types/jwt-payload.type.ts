import type { UserRole } from '@prisma/client';

export type JwtPayload = {
  sub: number;
  userId: number;
  email: string;
  role: UserRole;
};
