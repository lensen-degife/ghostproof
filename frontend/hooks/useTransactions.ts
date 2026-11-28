'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useSolanaBalance(address: string) {
  return useQuery({
    queryKey: ['solana-balance', address],
    queryFn: () => api.getSolanaBalance(address),
    enabled: Boolean(address),
    refetchInterval: 20_000,
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: () => api.getTransactions(),
  });
}

export function useVerifyProof() {
  return useMutation({
    mutationFn: (submissionId: string) => api.verifyProof(submissionId),
  });
}
