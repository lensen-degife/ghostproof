'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CreateEscrowInput, SubmitDeliverableInput } from '@/types';

export const ESCROW_KEYS = {
  all: ['escrows'] as const,
  detail: (id: string) => ['escrows', id] as const,
  stats: ['stats'] as const,
  vaultInfo: ['escrow-vault-info'] as const,
  health: ['api-health'] as const,
};

export function useApiHealth() {
  return useQuery({
    queryKey: ESCROW_KEYS.health,
    queryFn: () => api.getHealth(),
    staleTime: 30_000,
    retry: 1,
    refetchInterval: 45_000,
  });
}

export function useEscrowVaultInfo() {
  return useQuery({
    queryKey: ESCROW_KEYS.vaultInfo,
    queryFn: () => api.getEscrowVaultInfo(),
    staleTime: 60_000,
    retry: 1,
  });
}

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

export function useStats() {
  return useQuery({
    queryKey: ESCROW_KEYS.stats,
    queryFn: () => api.getStats(),
  });
}

export function useCreateEscrow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEscrowInput) => api.createEscrow(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.stats });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useSubmitAndVerify() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SubmitDeliverableInput) => api.submitAndVerify(input),
    onSuccess: (sub) => {
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.all });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.detail(sub.bountyId) });
      qc.invalidateQueries({ queryKey: ESCROW_KEYS.stats });
      qc.invalidateQueries({ queryKey: ['persistence'] });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
      qc.invalidateQueries({ queryKey: ['disputes'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
