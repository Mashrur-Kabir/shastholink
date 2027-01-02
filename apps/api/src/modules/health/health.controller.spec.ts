import type { Response } from 'express';
import { HealthController } from './health.controller.js';
import type { HealthService, ReadinessReport } from './health.service.js';

function setup(report: ReadinessReport) {
  const controller = new HealthController({
    ready: async () => report,
  } as unknown as HealthService);
  const status = vi.fn();
  return { controller, status, response: { status } as unknown as Response };
}

describe('HealthController', () => {
  it('reports liveness without touching any dependency', () => {
    const controller = new HealthController({} as HealthService);
    expect(controller.live()).toEqual({ status: 'ok' });
  });

  it('returns the report with the default status when ready', async () => {
    const report: ReadinessReport = { status: 'ok', checks: { database: 'up', redis: 'up' } };
    const { controller, status, response } = setup(report);
    await expect(controller.ready(response)).resolves.toEqual(report);
    expect(status).not.toHaveBeenCalled();
  });

  it('sets status 503 and still returns the report when a dependency is down', async () => {
    const report: ReadinessReport = {
      status: 'unavailable',
      checks: { database: 'down', redis: 'up' },
    };
    const { controller, status, response } = setup(report);
    await expect(controller.ready(response)).resolves.toEqual(report);
    expect(status).toHaveBeenCalledWith(503);
  });
});
