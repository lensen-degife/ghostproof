'use client';

import { useQuery } from '@tanstack/react-query';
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
