import { type ArgumentsHost, Catch, type ExceptionFilter, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { toProblem } from './problem-details.js';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') throw exception;

    const http = host.switchToHttp();
    const request = http.getRequest<Request & { id?: string }>();
    const response = http.getResponse<Response>();
    if (response.headersSent) return;

    const requestId = String(request.id ?? response.getHeader('x-request-id') ?? 'unknown');
    const path = (request.originalUrl ?? request.url).split('?')[0] ?? '/';
    const { problem, unexpected } = toProblem(exception, { requestId, path });

    if (unexpected) {
      // The real error goes to the log (with the request id), never to the client.
      this.logger.error(
        exception instanceof Error ? exception : new Error(String(exception)),
        `Unhandled error (${problem.code}) on ${request.method} ${path}`,
      );
    }

    response
      .status(problem.status)
      .set('Cache-Control', 'no-store')
      .type('application/problem+json')
      .json(problem);
  }
}
