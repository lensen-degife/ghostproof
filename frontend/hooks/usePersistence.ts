'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ESCROW_KEYS } from './useEscrows';

export function usePersistence() {
  return useQuery({
    queryKey: ['persistence'],
    queryFn: () => api.getPersistence(),
  });
}

export function useTriggerRecheck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (submissionId: string) => api.triggerPersistenceRecheck(submissionId),
    onSuccess: (sub) => {
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.detail(sub.bountyId) });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.stats });
      qc.invalidateQueries({ queryKey: ['persistence'] });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
