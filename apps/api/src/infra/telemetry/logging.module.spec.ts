import { resolveRequestId } from './logging.module.js';

describe('resolveRequestId', () => {
  it('keeps a well-formed incoming id', () => {
    expect(resolveRequestId('client-req-12345')).toBe('client-req-12345');
  });

  it('replaces missing, short, long or unsafe ids with a new uuid', () => {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
    for (const bad of [undefined, 'short', 'x'.repeat(65), 'bad id with spaces', 'a\nb-12345678']) {
      expect(resolveRequestId(bad)).toMatch(uuid);
    }
    expect(resolveRequestId(['a-12345678', 'b-12345678'])).toMatch(uuid);
  });
});
