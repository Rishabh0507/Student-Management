import { readFileSync } from 'node:fs';

try {
  const envFile = readFileSync('.env', 'utf8');

  for (const line of envFile.split('\n')) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmedLine.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    const value = trimmedLine
      .slice(separatorIndex + 1)
      .trim()
      .replace(/^"(.*)"$/u, '$1');

    process.env[key] ??= value;
  }
} catch {
  // Tests can still run in CI when env vars are provided directly.
}

process.env.NODE_ENV = 'test';
process.env.PORT ??= '3000';
process.env.CORS_ORIGIN ??= 'http://localhost:5173';
process.env.DATABASE_URL ??= 'mysql://test:test@localhost:3306/document_editor';
process.env.DATABASE_CONNECT_ON_STARTUP ??= 'false';
process.env.JWT_SECRET ??= 'test-jwt-secret-that-is-long-enough-for-validation';
process.env.JWT_EXPIRES_IN ??= '1h';
