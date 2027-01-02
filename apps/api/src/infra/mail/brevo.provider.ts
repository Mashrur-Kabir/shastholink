import { type MailAddress, type MailMessage, MailProvider } from './mail.provider.js';

/** Hosted email through Brevo's HTTP API (free hosts block SMTP ports). */
export class BrevoMailProvider extends MailProvider {
  constructor(
    private readonly apiKey: string,
    private readonly from: MailAddress,
  ) {
    super();
  }

  async send(message: MailMessage): Promise<void> {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': this.apiKey },
      body: JSON.stringify({
        sender: { name: this.from.name, email: this.from.email },
        to: [{ email: message.to }],
        subject: message.subject,
        htmlContent: message.html,
        textContent: message.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Brevo answered ${response.status}`);
  }
}
