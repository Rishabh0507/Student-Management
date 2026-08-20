import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { loadEnvFile } from 'node:process';

try {
  loadEnvFile('.env');
} catch {
  // Prisma CLI loads .env before running seeds; this keeps direct npm scripts usable too.
}

const prisma = new PrismaClient();

const demoUsers = [
  {
    name: 'Demo Owner',
    email: 'owner@example.com',
    password: 'DemoPassword123!',
  },
  {
    name: 'Demo Collaborator',
    email: 'collaborator@example.com',
    password: 'DemoPassword123!',
  },
];

async function main(): Promise<void> {
  for (const user of demoUsers) {
    const passwordHash = await bcrypt.hash(user.password, 12);

    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        passwordHash,
      },
      create: {
        name: user.name,
        email: user.email,
        passwordHash,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
