import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { LoggerModule } from 'nestjs-pino';
import { APP_CONFIG } from '../../config/config.tokens.js';
import type { Env } from '../../config/env.js';

const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{8,64}$/;

/** Reuses a well-formed X-Request-Id from the caller, otherwise makes a new one. */
export function resolveRequestId(incoming: string | string[] | undefined): string {
  return typeof incoming === 'string' && SAFE_REQUEST_ID.test(incoming) ? incoming : randomUUID();
}

export const AppLoggingModule = LoggerModule.forRootAsync({
  inject: [APP_CONFIG],
  useFactory: (env: Env) => ({
    pinoHttp: {
      level: env.NODE_ENV === 'test' ? 'silent' : env.NODE_ENV === 'production' ? 'info' : 'debug',
      genReqId: (request: IncomingMessage, response: ServerResponse) => {
        const id = resolveRequestId(request.headers['x-request-id']);
        response.setHeader('X-Request-Id', id);
        return id;
      },
      // The liveness ping runs every few minutes: keep it out of the logs.
      autoLogging: { ignore: (request: IncomingMessage) => request.url === '/health/live' },
      // Log only what is needed: no headers, no query string, no bodies.
      serializers: {
        req: (request: { id: string; method: string; url: string }) => ({
          id: request.id,
          method: request.method,
          url: request.url.split('?')[0],
        }),
        res: (response: { statusCode: number }) => ({ statusCode: response.statusCode }),
      },
      redact: {
        paths: [
          'req.headers.cookie',
          'req.headers.authorization',
          'res.headers["set-cookie"]',
          'req.body',
          'res.body',
        ],
        censor: '[redacted]',
      },
      transport:
        env.NODE_ENV === 'development'
          ? { target: 'pino-pretty', options: { singleLine: true, ignore: 'pid,hostname' } }
          : undefined,
    },
  }),
});
