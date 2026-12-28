'use client';

import { useTranslations } from 'next-intl';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations();

  return (
    <main
      id="main-content"
      className="mx-auto flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center"
    >
      <h1 className="text-3xl font-bold">{t('errors.title')}</h1>
      <p className="text-muted max-w-md">{t('errors.description')}</p>
      <button
        type="button"
        onClick={reset}
        className="bg-primary text-primary-foreground rounded-md px-5 py-2.5 font-medium"
      >
        {t('common.retry')}
      </button>
    </main>
  );
}
