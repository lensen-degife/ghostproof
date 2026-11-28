'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CreateEscrowInput, SubmitDeliverableInput } from '@/types';

export const ESCROW_KEYS = {
  all: ['escrows'] as const,
  detail: (id: string) => ['escrows', id] as const,
};

export function useEscrows() {
  return useQuery({
    queryKey: ESCROW_KEYS.all,
    queryFn: () => api.getEscrows(),
  });
}

export function useEscrow(id: string) {
  return useQuery({
    queryKey: ESCROW_KEYS.detail(id),
    queryFn: () => api.getEscrow(id),
    enabled: Boolean(id),
  });
}

export function useCreateEscrow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEscrowInput) => api.createEscrow(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useSubmitDeliverable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SubmitDeliverableInput) => api.submitDeliverable(input),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.detail(updated.id) });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useReleaseTranche() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (escrowId: string) => api.releaseTranche(escrowId),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.detail(updated.id) });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}
