import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { configureApp } from '../src/app.setup.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';
import { RedisService } from '../src/infra/redis/redis.service.js';

async function createApp(deps: { dbUp: boolean; redisUp: boolean }): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue({
      $queryRaw: async () => (deps.dbUp ? 1 : Promise.reject(new Error('db down'))),
    })
    .overrideProvider(RedisService)
    .useValue({
      ping: async () => (deps.redisUp ? 'PONG' : Promise.reject(new Error('redis down'))),
    })
    .compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

describe('Health (e2e)', () => {
  let app: INestApplication;

  afterEach(async () => {
    await app.close();
  });

  it('GET /health/live returns ok outside the /api/v1 prefix', async () => {
    app = await createApp({ dbUp: true, redisUp: true });
    await request(app.getHttpServer()).get('/health/live').expect(200).expect({ status: 'ok' });
  });

  it('does not serve health under /api/v1', async () => {
    app = await createApp({ dbUp: true, redisUp: true });
    await request(app.getHttpServer()).get('/api/v1/health/live').expect(404);
  });

  it('GET /health/ready returns 200 when database and redis are up', async () => {
    app = await createApp({ dbUp: true, redisUp: true });
    await request(app.getHttpServer())
      .get('/health/ready')
      .expect(200)
      .expect({ status: 'ok', checks: { database: 'up', redis: 'up' } });
  });

  it('GET /health/ready returns 503 naming the failed dependency', async () => {
    app = await createApp({ dbUp: true, redisUp: false });
    const response = await request(app.getHttpServer()).get('/health/ready').expect(503);
    expect(response.body).toMatchObject({ checks: { database: 'up', redis: 'down' } });
  });
});
