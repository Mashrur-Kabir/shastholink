import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { CSRF_HEADER, CSRF_HEADER_VALUE } from '@shastholink/contracts';
import type { Request } from 'express';
import { APP_CONFIG } from '../../config/config.tokens.js';
import type { Env } from '../../config/env.js';
import { AppException } from '../errors/app.exception.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Routes called by other servers (payment gateway, scheduler). They use signatures or secrets. */
const EXEMPT_PREFIXES = ['/api/v1/payments/callbacks', '/api/v1/maintenance'];

/**
 * Second layer after SameSite cookies: unsafe requests must come from our web origin and carry
 * our custom header, which a cross-site form or image cannot add.
 */
@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly allowedOrigin: string;

  constructor(@Inject(APP_CONFIG) config: Env) {
    this.allowedOrigin = new URL(config.WEB_ORIGIN).origin;
  }

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') return true;

    const request = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(request.method)) return true;

    const path = (request.originalUrl ?? request.url).split('?')[0] ?? '/';
    if (EXEMPT_PREFIXES.some((prefix) => path.startsWith(prefix))) return true;

    if (request.get('origin') !== this.allowedOrigin) {
      throw new AppException(
        'CSRF_FAILED',
        403,
        'This request came from an origin that is not allowed.',
      );
    }
    if (request.get(CSRF_HEADER) !== CSRF_HEADER_VALUE) {
      throw new AppException('CSRF_FAILED', 403, 'A required security header is missing.');
    }
    return true;
  }
}
