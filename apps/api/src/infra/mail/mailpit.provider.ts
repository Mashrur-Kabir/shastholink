import { type MailAddress, type MailMessage, MailProvider } from './mail.provider.js';

/** Local development: Mailpit catches every email and shows it at http://localhost:8025. */
export class MailpitMailProvider extends MailProvider {
  constructor(
    private readonly baseUrl: string,
    private readonly from: MailAddress,
  ) {
    super();
  }

  async send(message: MailMessage): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/v1/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        From: { Email: this.from.email, Name: this.from.name },
        To: [{ Email: message.to }],
        Subject: message.subject,
        Text: message.text,
        HTML: message.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Mailpit answered ${response.status}`);
  }
}
