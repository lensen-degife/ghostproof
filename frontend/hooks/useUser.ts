'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { User } from '@/types';

export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => api.getUser(),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<User>) => api.updateUser(patch),
    onSuccess: (updated) => {
      qc.setQueryData(['user'], updated);
    },
  });
}
