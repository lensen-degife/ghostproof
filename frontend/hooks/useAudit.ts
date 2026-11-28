'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useAuditEvents() {
  return useQuery({
    queryKey: ['audit'],
    queryFn: () => api.getAuditEvents(),
  });
}
