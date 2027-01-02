import { BrevoMailProvider } from './brevo.provider.js';
import { type MailMessage, MailProvider, parseAddress } from './mail.provider.js';
import { MailService } from './mail.service.js';
import { MailpitMailProvider } from './mailpit.provider.js';

const message: MailMessage = {
  to: 'a@example.com',
  subject: 'Hello',
  text: 'plain',
  html: '<p>html</p>',
};
const from = { name: 'ShasthoLink', email: 'no-reply@shastholink.local' };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('parseAddress', () => {
  it('splits a display name from the address', () => {
    expect(parseAddress('ShasthoLink <no-reply@shastholink.local>')).toEqual(from);
  });

  it('accepts a bare address', () => {
    expect(parseAddress(' a@example.com ')).toEqual({ name: '', email: 'a@example.com' });
  });
});

describe('MailpitMailProvider', () => {
  it('posts the message to the Mailpit send API', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await new MailpitMailProvider('http://localhost:8025', from).send(message);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('http://localhost:8025/api/v1/send');
    expect(JSON.parse(init.body)).toEqual({
      From: { Email: from.email, Name: from.name },
      To: [{ Email: 'a@example.com' }],
      Subject: 'Hello',
      Text: 'plain',
      HTML: '<p>html</p>',
    });
  });

  it('fails when Mailpit answers with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('no', { status: 500 })));
    await expect(new MailpitMailProvider('http://x', from).send(message)).rejects.toThrow(/500/);
  });
});

describe('BrevoMailProvider', () => {
  it('sends with the api-key header', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);

    await new BrevoMailProvider('secret-key', from).send(message);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(init.headers['api-key']).toBe('secret-key');
    expect(JSON.parse(init.body)).toMatchObject({
      sender: from,
      to: [{ email: 'a@example.com' }],
      subject: 'Hello',
    });
  });
});

describe('MailService', () => {
  class CapturingProvider extends MailProvider {
    sent: MailMessage[] = [];
    async send(m: MailMessage): Promise<void> {
      this.sent.push(m);
    }
  }

  it('builds a verification email that holds only the code', async () => {
    const provider = new CapturingProvider();
    await new MailService(provider).sendOtp('a@example.com', '123456', 'EMAIL_VERIFICATION');
    expect(provider.sent[0]).toMatchObject({
      to: 'a@example.com',
      subject: 'Your ShasthoLink verification code',
    });
    expect(provider.sent[0]!.text).toContain('123456');
    expect(provider.sent[0]!.html).toContain('123456');
  });

  it('uses a different subject for password resets', async () => {
    const provider = new CapturingProvider();
    await new MailService(provider).sendOtp('a@example.com', '654321', 'PASSWORD_RESET');
    expect(provider.sent[0]!.subject).toBe('Your ShasthoLink password reset code');
  });
});
