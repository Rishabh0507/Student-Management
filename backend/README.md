# Document Editor Backend

Production-ready NestJS backend foundation for a document editor application.

## Stack

- TypeScript
- NestJS
- Prisma ORM
- MySQL
- Jest
- ESLint
- Prettier

## Setup

```bash
npm install
npx prisma validate
npx prisma migrate deploy
npm run prisma:generate
npm run start:dev
```

The API listens on `PORT` from `.env` and exposes:

```text
GET /health
```
