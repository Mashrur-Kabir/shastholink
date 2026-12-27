import { HealthService } from './health.service.js';
import type { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { RedisService } from '../../infra/redis/redis.service.js';

function build(options: { db?: () => Promise<unknown>; redis?: () => Promise<string> }) {
  const prisma = { $queryRaw: options.db ?? (async () => 1) } as unknown as PrismaService;
  const redis = { ping: options.redis ?? (async () => 'PONG') } as unknown as RedisService;
  return new HealthService(prisma, redis);
}

describe('HealthService.ready', () => {
  it('reports ok when database and redis answer', async () => {
    await expect(build({}).ready()).resolves.toEqual({
      status: 'ok',
      checks: { database: 'up', redis: 'up' },
    });
  });

  it('reports unavailable when the database fails', async () => {
    const service = build({ db: async () => Promise.reject(new Error('refused')) });
    await expect(service.ready()).resolves.toEqual({
      status: 'unavailable',
      checks: { database: 'down', redis: 'up' },
    });
  });

  it('reports unavailable when redis fails', async () => {
    const service = build({ redis: async () => Promise.reject(new Error('refused')) });
    const report = await service.ready();
    expect(report.status).toBe('unavailable');
    expect(report.checks).toEqual({ database: 'up', redis: 'down' });
  });

  it('treats a hanging probe as down instead of waiting forever', async () => {
    vi.useFakeTimers();
    const service = build({ db: () => new Promise(() => {}) });
    const pending = service.ready();
    await vi.advanceTimersByTimeAsync(2500);
    await expect(pending).resolves.toMatchObject({ checks: { database: 'down', redis: 'up' } });
    vi.useRealTimers();
  });
});
