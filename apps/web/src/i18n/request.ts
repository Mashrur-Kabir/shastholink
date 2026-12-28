import { getRequestConfig } from 'next-intl/server';

// English only for now. Bangla can be added later by resolving the locale here
// (for example from a cookie) and adding src/messages/bn.json.
const locale = 'en';

export default getRequestConfig(async () => ({
  locale,
  messages: (await import(`../messages/${locale}.json`)).default,
}));
