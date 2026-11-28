'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ESCROW_KEYS } from './useEscrows';

export function useDisputes() {
  return useQuery({
    queryKey: ['disputes'],
    queryFn: () => api.getDisputes(),
  });
}

export function useEscalateDispute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api.escalateDispute(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['disputes'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useAppealSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ submissionId, appealReason }: { submissionId: string; appealReason: string }) =>
      api.appealSubmission(submissionId, appealReason),
    onSuccess: (sub) => {
      qc.invalidateQueries({ queryKey: ['disputes'] });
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
