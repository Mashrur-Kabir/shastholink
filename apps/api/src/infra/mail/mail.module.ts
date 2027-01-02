import { Global, Module } from '@nestjs/common';
import { APP_CONFIG } from '../../config/config.tokens.js';
import type { Env } from '../../config/env.js';
import { BrevoMailProvider } from './brevo.provider.js';
import { LogMailProvider } from './log.provider.js';
import { MailProvider, parseAddress } from './mail.provider.js';
import { MailService } from './mail.service.js';
import { MailpitMailProvider } from './mailpit.provider.js';

export function createMailProvider(env: Env): MailProvider {
  const from = parseAddress(env.MAIL_FROM);
  switch (env.MAIL_PROVIDER) {
    case 'mailpit':
      return new MailpitMailProvider(env.MAILPIT_URL, from);
    case 'brevo':
      if (!env.BREVO_API_KEY) throw new Error('MAIL_PROVIDER=brevo requires BREVO_API_KEY');
      return new BrevoMailProvider(env.BREVO_API_KEY, from);
    default:
      return new LogMailProvider();
  }
}

@Global()
@Module({
  providers: [
    { provide: MailProvider, inject: [APP_CONFIG], useFactory: createMailProvider },
    MailService,
  ],
  exports: [MailService],
})
export class MailModule {}
