import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function NotFound() {
  const t = await getTranslations();

  return (
    <main
      id="main-content"
      className="mx-auto flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center"
    >
      <h1 className="text-3xl font-bold">{t('errors.notFoundTitle')}</h1>
      <p className="text-muted max-w-md">{t('errors.notFoundDescription')}</p>
      <Link
        href="/"
        className="bg-primary text-primary-foreground rounded-md px-5 py-2.5 font-medium"
      >
        {t('common.goHome')}
      </Link>
    </main>
  );
}
