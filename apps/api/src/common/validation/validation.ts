import {
  StandardSchemaValidationPipe,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';
import { AppException } from '../errors/app.exception.js';

type Issue = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0][number];

export interface FieldError {
  path: string;
  message: string;
}

function pathOf(issue: Issue): string {
  return (issue.path ?? [])
    .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
    .join('.');
}

export class ValidationFailedException extends AppException {
  constructor(errors: FieldError[]) {
    super('VALIDATION_FAILED', 400, 'The request contains invalid data.', { errors });
  }
}

/**
 * Global pipe. Any @Body/@Query/@Param declared with { schema } (a Zod schema) is validated,
 * and failures become a 400 problem with a per-field `errors` list.
 */
export function createValidationPipe(): StandardSchemaValidationPipe {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) =>
      new ValidationFailedException(
        issues.map((issue) => ({ path: pathOf(issue), message: issue.message })),
      ),
  });
}
