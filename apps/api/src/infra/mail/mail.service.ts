import { Injectable } from '@nestjs/common';
import { MailProvider } from './mail.provider.js';

export type OtpEmailPurpose = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET';

const SUBJECTS: Record<OtpEmailPurpose, string> = {
  EMAIL_VERIFICATION: 'Your ShasthoLink verification code',
  PASSWORD_RESET: 'Your ShasthoLink password reset code',
};

/** Emails never contain medical details, only what is needed to finish the account action. */
@Injectable()
export class MailService {
  constructor(private readonly provider: MailProvider) {}

  async sendOtp(to: string, code: string, purpose: OtpEmailPurpose): Promise<void> {
    const text =
      `Your code is ${code}. It expires in 10 minutes.\n\n` +
      'If you did not ask for it, you can ignore this email.';
    const html =
      `<p>Your code is <strong>${code}</strong>. It expires in 10 minutes.</p>` +
      '<p>If you did not ask for it, you can ignore this email.</p>';
    await this.provider.send({ to, subject: SUBJECTS[purpose], text, html });
  }
}
