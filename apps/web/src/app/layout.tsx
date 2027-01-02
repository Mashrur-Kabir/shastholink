import type { Metadata } from 'next';
import { Anek_Bangla, Bricolage_Grotesque, Figtree } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { DemoBanner } from '@/components/shared/demo-banner';
import { Providers } from '@/components/shared/providers';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  display: 'swap',
});

const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin'],
  display: 'swap',
});

const anekBangla = Anek_Bangla({
  variable: '--font-anek-bangla',
  subsets: ['bengali'],
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: { default: 'ShasthoLink', template: '%s | ShasthoLink' },
  description: 'A demo digital health platform for Bangladesh. Synthetic data only.',
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const locale = await getLocale();
  const t = await getTranslations('common');

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${bricolage.variable} ${figtree.variable} ${anekBangla.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          <Providers>
            <a
              href="#main-content"
              className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-4 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
            >
              {t('skipToContent')}
            </a>
            <DemoBanner />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
