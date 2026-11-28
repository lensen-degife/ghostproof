'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useDisputes() {
  return useQuery({
    queryKey: ['disputes'],
    queryFn: () => api.getDisputes(),
  });
}

export function useEscalateDispute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => api.escalateDispute(id, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['disputes'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}
