import { parseEnv } from './env.js';

const valid = {
  WEB_ORIGIN: 'http://localhost:3000',
  API_PUBLIC_URL: 'http://localhost:4000',
  DATABASE_URL: 'postgresql://u:p@localhost:5433/db',
  DIRECT_DATABASE_URL: 'postgresql://u:p@localhost:5433/db',
  REDIS_URL: 'redis://localhost:6379',
  SESSION_SECRET: 'a'.repeat(32),
  MAINTENANCE_SECRET: 'b'.repeat(32),
};

describe('parseEnv', () => {
  it('applies defaults and coerces the port', () => {
    const env = parseEnv({ ...valid, PORT: '5000' });
    expect(env.PORT).toBe(5000);
    expect(env.NODE_ENV).toBe('development');
    expect(env.APP_ROLE).toBe('all');
  });

  it('rejects missing variables and names them', () => {
    const { REDIS_URL: _omitted, ...rest } = valid;
    expect(() => parseEnv(rest)).toThrow(/REDIS_URL/);
  });

  it('rejects short secrets without printing their value', () => {
    const attempt = () => parseEnv({ ...valid, SESSION_SECRET: 'too-short-secret' });
    expect(attempt).toThrow(/SESSION_SECRET/);
    expect(attempt).not.toThrow(/too-short-secret/);
  });

  it('rejects an unknown APP_ROLE', () => {
    expect(() => parseEnv({ ...valid, APP_ROLE: 'boss' })).toThrow(/APP_ROLE/);
  });

  it('defaults proxy hops and the mail settings', () => {
    const env = parseEnv(valid);
    expect(env.TRUST_PROXY_HOPS).toBe(0);
    expect(env.MAIL_PROVIDER).toBe('log');
    expect(env.MAIL_FROM).toContain('no-reply@');
  });

  it('rejects an unknown MAIL_PROVIDER', () => {
    expect(() => parseEnv({ ...valid, MAIL_PROVIDER: 'carrier-pigeon' })).toThrow(/MAIL_PROVIDER/);
  });
});
