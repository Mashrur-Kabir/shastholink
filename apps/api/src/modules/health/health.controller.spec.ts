import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import type { HealthService, ReadinessReport } from './health.service.js';

function controllerWith(report: ReadinessReport) {
  return new HealthController({ ready: async () => report } as unknown as HealthService);
}

describe('HealthController', () => {
  it('reports liveness without touching any dependency', () => {
    const controller = new HealthController({} as HealthService);
    expect(controller.live()).toEqual({ status: 'ok' });
  });

  it('returns the report when ready', async () => {
    const report: ReadinessReport = { status: 'ok', checks: { database: 'up', redis: 'up' } };
    await expect(controllerWith(report).ready()).resolves.toEqual(report);
  });

  it('throws 503 when a dependency is down', async () => {
    const report: ReadinessReport = {
      status: 'unavailable',
      checks: { database: 'down', redis: 'up' },
    };
    await expect(controllerWith(report).ready()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
