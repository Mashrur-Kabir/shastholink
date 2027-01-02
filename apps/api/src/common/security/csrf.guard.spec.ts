import type { ExecutionContext } from '@nestjs/common';
import { CSRF_HEADER, CSRF_HEADER_VALUE } from '@shastholink/contracts';
import type { Env } from '../../config/env.js';
import type { AppException } from '../errors/app.exception.js';
import { CsrfGuard } from './csrf.guard.js';

const guard = new CsrfGuard({ WEB_ORIGIN: 'http://localhost:3000/' } as Env);

function contextFor(method: string, path: string, headers: Record<string, string> = {}) {
  const request = { method, originalUrl: path, get: (name: string) => headers[name.toLowerCase()] };
  return {
    getType: () => 'http',
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

function failureCode(context: ExecutionContext): string | undefined {
  try {
    guard.canActivate(context);
  } catch (error) {
    return (error as AppException).code;
  }
  return undefined;
}

const good = { origin: 'http://localhost:3000', [CSRF_HEADER]: CSRF_HEADER_VALUE };

describe('CsrfGuard', () => {
  it('lets safe methods through without headers', () => {
    expect(guard.canActivate(contextFor('GET', '/api/v1/auth/me'))).toBe(true);
  });

  it('accepts an unsafe request from the web origin with the header', () => {
    expect(guard.canActivate(contextFor('POST', '/api/v1/auth/login', good))).toBe(true);
  });

  it('rejects a missing origin', () => {
    const headers = { [CSRF_HEADER]: CSRF_HEADER_VALUE };
    expect(failureCode(contextFor('POST', '/api/v1/auth/login', headers))).toBe('CSRF_FAILED');
  });

  it('rejects a foreign origin', () => {
    const headers = { ...good, origin: 'https://evil.example' };
    expect(failureCode(contextFor('DELETE', '/api/v1/auth/session', headers))).toBe('CSRF_FAILED');
  });

  it('rejects a missing custom header', () => {
    const headers = { origin: 'http://localhost:3000' };
    expect(failureCode(contextFor('PATCH', '/api/v1/users/me', headers))).toBe('CSRF_FAILED');
  });

  it('exempts server-to-server callbacks', () => {
    const context = contextFor('POST', '/api/v1/payments/callbacks/sslcommerz?x=1');
    expect(guard.canActivate(context)).toBe(true);
  });
});
