import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import type { Express } from 'express';
import helmet from 'helmet';
import { APP_CONFIG } from './config/config.tokens.js';
import type { Env } from './config/env.js';

/** Shared by main.ts and the e2e tests so both run the same app configuration. */
export function configureApp(app: INestApplication): void {
  const env = app.get<Env>(APP_CONFIG);
  const production = env.NODE_ENV === 'production';

  // Trust only the number of proxies we know sit in front of the API. A longer chain would let a
  // caller forge their IP through X-Forwarded-For.
  (app.getHttpAdapter().getInstance() as Express).set('trust proxy', env.TRUST_PROXY_HOPS);

  app.use(
    helmet({
      // The API only returns JSON. In development the strict policy would break the Swagger UI.
      contentSecurityPolicy: production
        ? { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } }
        : false,
    }),
  );
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1', { exclude: ['health/live', 'health/ready'] });
}
