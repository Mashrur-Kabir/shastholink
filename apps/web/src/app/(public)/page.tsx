import { getTranslations } from 'next-intl/server';
import { HealthStatusCard } from '@/features/health/components/health-status-card';

export default async function LandingPage() {
  const t = await getTranslations('landing');

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <div className="max-w-2xl">
        <div aria-hidden className="bg-accent mx-auto mb-4 h-1 w-12 rounded-full" />
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t('title')}</h1>
        <p className="text-muted mt-4 text-lg">{t('subtitle')}</p>
      </div>
      <HealthStatusCard />
    </div>
  );
}
