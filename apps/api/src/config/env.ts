import { existsSync } from 'node:fs';
import { z } from 'zod';

const postgresUrl = z.string().regex(/^postgres(ql)?:\/\//, 'must start with postgresql://');
const redisUrl = z.string().regex(/^rediss?:\/\//, 'must start with redis:// or rediss://');

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_ROLE: z.enum(['api', 'worker', 'all']).default('all'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.url(),
  API_PUBLIC_URL: z.url(),
  DATABASE_URL: postgresUrl,
  DIRECT_DATABASE_URL: postgresUrl,
  REDIS_URL: redisUrl,
  SESSION_SECRET: z.string().min(32, 'must be at least 32 characters'),
  MAINTENANCE_SECRET: z.string().min(32, 'must be at least 32 characters'),
  /** Number of proxies in front of the API whose X-Forwarded-For entry is trusted (0 = none). */
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  MAIL_PROVIDER: z.enum(['mailpit', 'brevo', 'log']).default('log'),
  MAIL_FROM: z.string().min(3).default('ShasthoLink <no-reply@shastholink.local>'),
  MAILPIT_URL: z.url().default('http://localhost:8025'),
  BREVO_API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

/** Validates environment variables. Error text lists names only, never values. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `- ${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid environment variables:\n${lines.join('\n')}`);
  }
  return result.data;
}

/** Loads a local .env file if present. Variables already set in the process win. */
export function loadDotEnvFile(): void {
  for (const path of ['.env', '../../.env']) {
    if (existsSync(path)) {
      process.loadEnvFile(path);
      return;
    }
  }
}
