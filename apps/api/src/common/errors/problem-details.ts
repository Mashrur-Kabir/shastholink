import { HttpException } from '@nestjs/common';
import { STATUS_CODES } from 'node:http';
import { AppException } from './app.exception.js';

/** RFC 9457 problem details, plus our `code` and `requestId` members. */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  requestId: string;
  instance: string;
  [extension: string]: unknown;
}

export interface ProblemContext {
  requestId: string;
  path: string;
}

const CODE_BY_STATUS: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  405: 'METHOD_NOT_ALLOWED',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
};

function codeForStatus(status: number): string {
  return CODE_BY_STATUS[status] ?? (status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST');
}

function messageOf(exception: HttpException): string {
  const response = exception.getResponse();
  if (typeof response === 'string') return response;
  if (typeof response === 'object' && response !== null && 'message' in response) {
    const message = (response as { message: unknown }).message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join('; ');
  }
  return exception.message;
}

/** Errors thrown by Express middleware such as body-parser (bad JSON, body too large). */
function clientErrorStatus(exception: unknown): number | undefined {
  if (typeof exception !== 'object' || exception === null) return undefined;
  const candidate = exception as { status?: unknown; statusCode?: unknown; expose?: unknown };
  const status = candidate.status ?? candidate.statusCode;
  if (candidate.expose === true && typeof status === 'number' && status >= 400 && status < 500) {
    return status;
  }
  return undefined;
}

export function toProblem(
  exception: unknown,
  context: ProblemContext,
): { problem: ProblemDetails; unexpected: boolean } {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let detail = 'An unexpected error occurred.';
  let extensions: Record<string, unknown> = {};
  let unexpected = true;

  if (exception instanceof AppException) {
    status = exception.getStatus();
    code = exception.code;
    detail = exception.message;
    extensions = exception.extensions;
    unexpected = status >= 500;
  } else if (exception instanceof HttpException) {
    status = exception.getStatus();
    code = codeForStatus(status);
    unexpected = status >= 500;
    if (!unexpected) {
      // Nest's own 404 text echoes the full URL, including any query string with tokens.
      detail = status === 404 ? 'The requested resource was not found.' : messageOf(exception);
    }
  } else {
    const clientStatus = clientErrorStatus(exception);
    if (clientStatus !== undefined) {
      status = clientStatus;
      code = codeForStatus(status);
      detail =
        status === 413 ? 'The request body is too large.' : 'The request could not be processed.';
      unexpected = false;
    }
  }

  const problem: ProblemDetails = {
    ...extensions,
    type: `/problems/${code.toLowerCase().replaceAll('_', '-')}`,
    title: STATUS_CODES[status] ?? 'Error',
    status,
    detail,
    code,
    requestId: context.requestId,
    instance: context.path,
  };
  return { problem, unexpected };
}
