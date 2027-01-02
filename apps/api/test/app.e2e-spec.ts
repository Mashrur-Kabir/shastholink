import { Body, Controller, ForbiddenException, Get, Post } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { z } from 'zod';
import { configureApp } from '../src/app.setup.js';
import { AppModule } from '../src/app.module.js';
import { AppException } from '../src/common/errors/app.exception.js';
import { buildOpenApiDocument } from '../src/common/openapi/setup-openapi.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';
import { RedisService } from '../src/infra/redis/redis.service.js';
const csrf = { Origin: 'http://localhost:3000', 'X-Requested-By': 'shastholink-web' };

const SignupSchema = z.object({ email: z.email(), age: z.number().int().min(18) });

@Controller('probe')
class ProbeController {
  @Post('signup')
  signup(@Body({ schema: SignupSchema }) body: z.infer<typeof SignupSchema>) {
    return { data: body };
  }

  @Get('boom')
  boom(): never {
    throw new Error('password=hunter2 connection failed');
  }

  @Get('conflict')
  conflict(): never {
    throw new AppException('SLOT_TAKEN', 409, 'That slot is no longer available.');
  }

  @Get('forbidden')
  forbidden(): never {
    throw new ForbiddenException();
  }
}

async function createApp(
  deps: { dbUp: boolean; redisUp: boolean } = { dbUp: true, redisUp: true },
): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
    controllers: [ProbeController],
  })
    .overrideProvider(PrismaService)
    .useValue({
      $queryRaw: async () => (deps.dbUp ? 1 : Promise.reject(new Error('db down'))),
    })
    .overrideProvider(RedisService)
    .useValue({
      ping: async () => (deps.redisUp ? 'PONG' : Promise.reject(new Error('redis down'))),
    })
    .compile();
  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.init();
  return app;
}

describe('API (e2e)', () => {
  let app: INestApplication;

  afterEach(async () => {
    await app.close();
  });

  describe('health', () => {
    it('GET /health/live returns ok outside the /api/v1 prefix', async () => {
      app = await createApp();
      await request(app.getHttpServer()).get('/health/live').expect(200).expect({ status: 'ok' });
    });

    it('GET /health/ready returns 200 when database and redis are up', async () => {
      app = await createApp();
      await request(app.getHttpServer())
        .get('/health/ready')
        .expect(200)
        .expect({ status: 'ok', checks: { database: 'up', redis: 'up' } });
    });

    it('GET /health/ready returns 503 naming the failed dependency', async () => {
      app = await createApp({ dbUp: true, redisUp: false });
      const response = await request(app.getHttpServer()).get('/health/ready').expect(503);
      expect(response.body).toEqual({
        status: 'unavailable',
        checks: { database: 'up', redis: 'down' },
      });
    });
  });

  describe('error format (RFC 9457)', () => {
    it('answers unknown routes with a 404 problem', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer())
        .get('/api/v1/nope?token=SECRET')
        .expect(404);
      expect(response.headers['content-type']).toContain('application/problem+json');
      expect(JSON.stringify(response.body)).not.toContain('SECRET');
      expect(response.body).toMatchObject({
        status: 404,
        code: 'NOT_FOUND',
        instance: '/api/v1/nope',
      });
      expect(response.body.requestId).toBeTruthy();
    });

    it('keeps the health routes outside /api/v1', async () => {
      app = await createApp();
      await request(app.getHttpServer()).get('/api/v1/health/live').expect(404);
    });

    it('returns a custom code for business errors', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer()).get('/api/v1/probe/conflict').expect(409);
      expect(response.body).toMatchObject({ code: 'SLOT_TAKEN', status: 409 });
    });

    it('maps framework exceptions by status', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer())
        .get('/api/v1/probe/forbidden')
        .expect(403);
      expect(response.body.code).toBe('FORBIDDEN');
    });

    it('hides internal error text on 500', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer()).get('/api/v1/probe/boom').expect(500);
      expect(response.body).toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
      expect(JSON.stringify(response.body)).not.toContain('hunter2');
    });

    it('answers malformed JSON with 400, not 500', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer())
        .post('/api/v1/probe/signup')
        .set(csrf)
        .set('Content-Type', 'application/json')
        .send('{"email": ')
        .expect(400);
      expect(response.body.code).toBe('BAD_REQUEST');
    });
  });

  describe('validation', () => {
    it('accepts valid input', async () => {
      app = await createApp();
      await request(app.getHttpServer())
        .post('/api/v1/probe/signup')
        .set(csrf)
        .send({ email: 'a@example.com', age: 30 })
        .expect(201)
        .expect({ data: { email: 'a@example.com', age: 30 } });
    });

    it('rejects invalid input with per-field errors and never echoes values', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer())
        .post('/api/v1/probe/signup')
        .set(csrf)
        .send({ email: 'not-an-email', age: 5 })
        .expect(400);
      expect(response.body).toMatchObject({ code: 'VALIDATION_FAILED', status: 400 });
      const paths = response.body.errors.map((error: { path: string }) => error.path).sort();
      expect(paths).toEqual(['age', 'email']);
      expect(JSON.stringify(response.body)).not.toContain('not-an-email');
    });
  });

  describe('request id', () => {
    it('reuses a well-formed X-Request-Id in the header and in errors', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer())
        .get('/api/v1/nope')
        .set('X-Request-Id', 'client-req-12345')
        .expect(404);
      expect(response.headers['x-request-id']).toBe('client-req-12345');
      expect(response.body.requestId).toBe('client-req-12345');
    });

    it('generates an id when none is sent', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer()).get('/health/live').expect(200);
      expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    });
  });

  describe('OpenAPI', () => {
    it('documents routes and turns Zod schemas into JSON Schema', async () => {
      app = await createApp();
      const document = buildOpenApiDocument(app);
      expect(document.paths['/health/live']).toBeDefined();
      const body = (document.paths['/api/v1/probe/signup']?.post?.requestBody as any)?.content?.[
        'application/json'
      ]?.schema;
      expect(body.properties.email.format).toBe('email');
      expect(body.properties.age.minimum).toBe(18);
    });
  });

  describe('security', () => {
    it('sets hardening headers and hides the framework', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer()).get('/health/live').expect(200);
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-powered-by']).toBeUndefined();
    });

    it('rejects unsafe requests without origin and header', async () => {
      app = await createApp();
      const response = await request(app.getHttpServer())
        .post('/api/v1/probe/signup')
        .send({ email: 'a@example.com', age: 30 })
        .expect(403);
      expect(response.body.code).toBe('CSRF_FAILED');
    });

    it('rejects a foreign origin', async () => {
      app = await createApp();
      await request(app.getHttpServer())
        .post('/api/v1/probe/signup')
        .set({ ...csrf, Origin: 'https://evil.example' })
        .send({ email: 'a@example.com', age: 30 })
        .expect(403);
    });
  });
});
