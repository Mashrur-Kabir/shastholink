import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

// OWASP's minimum argon2id setting: 19 MiB memory, 2 iterations, 1 lane. It is small enough for a
// 512 MB free host that may hash several passwords at once.
const OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class PasswordHasher {
  hash(password: string): Promise<string> {
    return argon2.hash(password, OPTIONS);
  }

  /** Returns false for a wrong password or a malformed hash; it never throws for bad input. */
  async verify(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  /** True when the stored hash uses weaker settings than today's and should be re-hashed at login. */
  needsRehash(hash: string): boolean {
    return argon2.needsRehash(hash, OPTIONS);
  }
}
