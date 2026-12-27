import { HttpException } from '@nestjs/common';

/**
 * Business-rule error with a stable machine-readable code.
 * Example: throw new AppException('SLOT_TAKEN', 409, 'That slot is no longer available.')
 * Never put secrets or raw internal error text in `detail`: it is sent to the client.
 */
export class AppException extends HttpException {
  constructor(
    readonly code: string,
    status: number,
    detail: string,
    readonly extensions: Record<string, unknown> = {},
  ) {
    super(detail, status);
  }
}
