'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

const ORDER = ['system', 'light', 'dark'] as const;

const subscribe = () => () => {};

export function ThemeToggle() {
  const t = useTranslations('theme');
  const { theme, setTheme } = useTheme();
  // false on the server and during hydration, true afterwards (avoids a mismatch).
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const current = mounted && (theme === 'light' || theme === 'dark') ? theme : 'system';
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
  const Icon = current === 'light' ? Sun : current === 'dark' ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`${t('toggle')}: ${t(current)}`}
      title={t(current)}
      className="border-border hover:bg-surface inline-flex size-10 items-center justify-center rounded-full border transition-colors"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}
