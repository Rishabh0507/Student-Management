function parseCorsOrigins(value?: string): string[] {
  return (value ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function parseBoolean(value?: string): boolean {
  return value === 'true';
}

export default () => ({
  app: {
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
    env: process.env.NODE_ENV ?? 'development',
    port: Number.parseInt(process.env.PORT ?? '3000', 10),
  },
  auth: {
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
    jwtSecret: process.env.JWT_SECRET,
  },
  database: {
    connectOnStartup: parseBoolean(process.env.DATABASE_CONNECT_ON_STARTUP),
    url: process.env.DATABASE_URL,
  },
});
