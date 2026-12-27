import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AppException } from './app.exception.js';
import { toProblem } from './problem-details.js';

const context = { requestId: 'req-12345678', path: '/api/v1/things' };

describe('toProblem', () => {
  it('maps an AppException with its own code and extensions', () => {
    const { problem, unexpected } = toProblem(
      new AppException('SLOT_TAKEN', 409, 'That slot is no longer available.', { slot: 'abc' }),
      context,
    );
    expect(problem).toMatchObject({
      type: '/problems/slot-taken',
      title: 'Conflict',
      status: 409,
      code: 'SLOT_TAKEN',
      detail: 'That slot is no longer available.',
      requestId: 'req-12345678',
      instance: '/api/v1/things',
      slot: 'abc',
    });
    expect(unexpected).toBe(false);
  });

  it('maps Nest HTTP exceptions by status and never echoes the URL on 404', () => {
    expect(
      toProblem(new NotFoundException('Cannot GET /x?token=abc'), context).problem,
    ).toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
      detail: 'The requested resource was not found.',
    });
    expect(toProblem(new ForbiddenException(), context).problem.code).toBe('FORBIDDEN');
  });

  it('joins array messages', () => {
    const { problem } = toProblem(
      new BadRequestException({ message: ['a is bad', 'b is bad'] }),
      context,
    );
    expect(problem.detail).toBe('a is bad; b is bad');
  });

  it('never leaks the message of an unknown error', () => {
    const { problem, unexpected } = toProblem(new Error('password=hunter2 failed'), context);
    expect(problem).toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
    expect(JSON.stringify(problem)).not.toContain('hunter2');
    expect(unexpected).toBe(true);
  });

  it('keeps the client-facing detail of an AppException even on 5xx and flags it unexpected', () => {
    const { problem, unexpected } = toProblem(
      new AppException('X', 500, 'written for clients'),
      context,
    );
    expect(problem.detail).toBe('written for clients');
    expect(unexpected).toBe(true);
  });

  it('treats exposed body-parser style errors as client errors', () => {
    const error = Object.assign(new Error('Unexpected token'), { status: 400, expose: true });
    const { problem, unexpected } = toProblem(error, context);
    expect(problem).toMatchObject({ status: 400, code: 'BAD_REQUEST' });
    expect(problem.detail).not.toContain('Unexpected token');
    expect(unexpected).toBe(false);
  });
});
