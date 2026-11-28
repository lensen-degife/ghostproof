'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { SubmitDeliverableView } from '@/components/escrows/SubmitDeliverableView';

function EscrowSubmitContent() {
  const { id } = useParams<{ id: string }>();
  return <SubmitDeliverableView preselectedId={id} />;
}

export default function EscrowSubmitPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--text-secondary)]">Loading deliverable form...</div>}>
      <EscrowSubmitContent />
    </Suspense>
  );
}
