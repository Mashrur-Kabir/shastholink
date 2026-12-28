import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

export type CheckResult = 'up' | 'down';

export interface ReadinessReport {
  status: 'ok' | 'unavailable';
  checks: { database: CheckResult; redis: CheckResult };
}

export function useReadiness() {
  return useQuery({
    queryKey: ['health', 'ready'],
    queryFn: async () => {
      const { body } = await apiFetch<ReadinessReport>('/api/health/ready', { allowStatus: [503] });
      if (!body || typeof body !== 'object' || !('checks' in body)) {
        throw new Error('Unexpected readiness response');
      }
      return body;
    },
    retry: 2,
    retryDelay: 3_000,
    refetchInterval: 30_000,
  });
}
