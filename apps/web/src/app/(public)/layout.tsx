import { HeartPulse } from 'lucide-react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ThemeToggle } from '@/components/shared/theme-toggle';

export default async function PublicLayout({ children }: LayoutProps<'/'>) {
  const t = await getTranslations();

  return (
    <>
      <header className="border-border border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-heading text-lg font-bold">
            <HeartPulse aria-hidden className="text-primary size-6" />
            {t('common.appName')}
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
        {children}
      </main>
      <footer className="border-border text-muted border-t py-6 text-center text-sm">
        {t('landing.footer')}
      </footer>
    </>
  );
}
