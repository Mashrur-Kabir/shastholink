export interface MailAddress {
  name: string;
  email: string;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** An abstract class doubles as the Nest injection token. */
export abstract class MailProvider {
  abstract send(message: MailMessage): Promise<void>;
}

/** Parses "Name <address@example.com>" or a bare address. */
export function parseAddress(value: string): MailAddress {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(value);
  if (match) return { name: match[1] ?? '', email: (match[2] ?? '').trim() };
  return { name: '', email: value.trim() };
}
