'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CurrencyCode } from '@/types';

export function useWalletBalances() {
  return useQuery({
    queryKey: ['balances'],
    queryFn: () => api.getBalances(),
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: () => api.getTransactions(),
  });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      mode: 'deposit' | 'withdraw' | 'cross_border';
      amount: number;
      currency: CurrencyCode;
      toAddress: string;
      destinationCountry?: string;
    }) => api.createTransfer(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['balances'] });
    },
  });
}
