import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports liveness without any dependencies', () => {
    expect(new HealthController().live()).toEqual({ status: 'ok' });
  });
});
