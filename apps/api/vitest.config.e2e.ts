import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      NODE_ENV: 'test',
      WEB_ORIGIN: 'http://localhost:3000',
      API_PUBLIC_URL: 'http://localhost:4000',
      DATABASE_URL: 'postgresql://test:test@localhost:5433/test',
      DIRECT_DATABASE_URL: 'postgresql://test:test@localhost:5433/test',
      REDIS_URL: 'redis://localhost:6379',
      SESSION_SECRET: 'test-session-secret-0123456789abcdef',
      MAINTENANCE_SECRET: 'test-maintenance-secret-0123456789ab',
    },
  },
});
