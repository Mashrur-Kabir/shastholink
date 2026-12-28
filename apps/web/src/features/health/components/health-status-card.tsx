'use client';

import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useReadiness, type CheckResult } from '../hooks/use-readiness';

function CheckRow({ label, result }: { label: string; result: CheckResult }) {
  const t = useTranslations('health');
  const up = result === 'up';

  return (
    <li className="flex items-center justify-between py-2">
      <span>{label}</span>
      <span
        className={`flex items-center gap-1.5 font-medium ${up ? 'text-success' : 'text-danger'}`}
      >
        {up ? (
          <CircleCheck aria-hidden className="size-4" />
        ) : (
          <CircleX aria-hidden className="size-4" />
        )}
        {up ? t('up') : t('down')}
      </span>
    </li>
  );
}

export function HealthStatusCard() {
  const t = useTranslations('health');
  const tc = useTranslations('common');
  const { data, isPending, isError, refetch, isFetching } = useReadiness();

  return (
    <section
      aria-labelledby="health-title"
      className="bg-surface border-border w-full max-w-md rounded-[12px] border p-6 shadow-[var(--shadow-soft)]"
    >
      <h2 id="health-title" className="mb-3 text-lg font-semibold">
        {t('title')}
      </h2>

      <div role="status" aria-live="polite">
        {isPending && (
          <div className="text-muted flex items-start gap-3">
            <LoaderCircle aria-hidden className="mt-0.5 size-5 shrink-0 animate-spin" />
            <div>
              <p>{t('checking')}</p>
              <p className="mt-1 text-sm">{t('waking')}</p>
            </div>
          </div>
        )}

        {isError && (
          <div>
            <p className="text-danger font-medium">{t('unreachable')}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="bg-primary text-primary-foreground mt-3 rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
            >
              {tc('retry')}
            </button>
          </div>
        )}

        {data && (
          <div>
            <p
              className={`mb-2 flex items-center gap-1.5 font-semibold ${data.status === 'ok' ? 'text-success' : 'text-danger'}`}
            >
              {data.status === 'ok' ? t('ready') : t('unavailable')}
            </p>
            <ul className="divide-border divide-y text-sm">
              <CheckRow label={t('database')} result={data.checks.database} />
              <CheckRow label={t('redis')} result={data.checks.redis} />
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
