import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Load the repo-level .env for CLI commands (Prisma 7 does not load it by itself).
for (const path of ['.env', '../../.env']) {
  if (existsSync(path)) {
    process.loadEnvFile(path);
    break;
  }
}

export default defineConfig({
  schema: 'prisma/schema',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // The placeholder only lets "prisma generate" run without a database (CI, Docker build).
    url:
      process.env.DIRECT_DATABASE_URL ??
      'postgresql://placeholder:placeholder@localhost:5432/placeholder',
  },
});
