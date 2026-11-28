'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ESCROW_KEYS } from './useEscrows';

export function useVerdict(escrowId: string) {
  return useQuery({
    queryKey: ['verdict', escrowId],
    queryFn: () => api.getVerdict(escrowId),
    enabled: Boolean(escrowId),
  });
}

export function useRunVerification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ escrowId, simulateInjection }: { escrowId: string; simulateInjection?: boolean }) =>
      api.runVerification(escrowId, simulateInjection),
    onSuccess: (verdict) => {
      qc.invalidateQueries({ queryKey: ['verdict', verdict.escrowId] });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.detail(verdict.escrowId) });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}
