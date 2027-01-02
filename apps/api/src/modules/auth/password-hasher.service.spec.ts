import * as argon2 from 'argon2';
import { PasswordHasher } from './password-hasher.service.js';

const hasher = new PasswordHasher();

describe('PasswordHasher', () => {
  it('produces an argon2id hash that verifies', async () => {
    const hash = await hasher.hash('correct horse battery');
    expect(hash.startsWith('$argon2id$')).toBe(true);
    expect(await hasher.verify(hash, 'correct horse battery')).toBe(true);
  });

  it('rejects a wrong password and a malformed hash', async () => {
    const hash = await hasher.hash('correct horse battery');
    expect(await hasher.verify(hash, 'wrong password')).toBe(false);
    expect(await hasher.verify('not-a-hash', 'anything')).toBe(false);
  });

  it('salts every hash', async () => {
    const [a, b] = await Promise.all([hasher.hash('same password'), hasher.hash('same password')]);
    expect(a).not.toBe(b);
  });

  it('flags weaker hashes for re-hashing', async () => {
    const fresh = await hasher.hash('same password');
    const weak = await argon2.hash('same password', {
      type: argon2.argon2id,
      memoryCost: 8_192,
      timeCost: 1,
      parallelism: 1,
    });
    expect(hasher.needsRehash(fresh)).toBe(false);
    expect(hasher.needsRehash(weak)).toBe(true);
  });
});
