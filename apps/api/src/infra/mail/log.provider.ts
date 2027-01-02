import { Logger } from '@nestjs/common';
import { type MailMessage, MailProvider } from './mail.provider.js';

/** Sends nothing. Logs only the subject: never the recipient or the body (codes live there). */
export class LogMailProvider extends MailProvider {
  private readonly logger = new Logger('Mail');

  async send(message: MailMessage): Promise<void> {
    this.logger.log(`Email not delivered (MAIL_PROVIDER=log): "${message.subject}"`);
  }
}
