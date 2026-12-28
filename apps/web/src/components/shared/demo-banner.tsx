import { getTranslations } from 'next-intl/server';

export async function DemoBanner() {
  const t = await getTranslations('demo');

  return (
    <div
      role="note"
      className="bg-warning-bg text-warning-fg px-4 py-2 text-center text-sm font-medium"
    >
      {t('banner')}
    </div>
  );
}
