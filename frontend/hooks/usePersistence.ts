'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function usePersistence() {
  return useQuery({
    queryKey: ['persistence'],
    queryFn: () => api.getPersistence(),
  });
}

export function useTriggerRecheck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.triggerPersistenceRecheck(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['persistence'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}
