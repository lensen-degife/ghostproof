'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Bot, ExternalLink, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useDisputes, useEscalateDispute } from '@/hooks/useDisputes';
import { formatDateTime, getErrorMessage } from '@/lib/utils';

export default function DisputesPage() {
  const { data: disputes, isLoading, error, refetch } = useDisputes();
  const escalate = useEscalateDispute();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleConfirmEscalate = async () => {
    if (!selectedId) return;
    try {
      await escalate.mutateAsync({ id: selectedId });
      setSelectedId(null);
      toast.success('Flagged for human arbitration review.');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Escalation failed'));
    }
  };

  return (
    <AppShell
      title="Disputes & Blocked Submissions"
      subtitle="Live submissions blocked by the anti-prompt-injection guard or rejected by the AI referee."
    >
      {isLoading ? (
        <div className="grid gap-4">
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : !disputes?.length ? (
        <EmptyState
          title="No Blocked Submissions or Disputes"
          description="Every live submission has passed cleanly so far. Any prompt-injection blocks or rejected deliverables appear here automatically."
          icon={ShieldCheck}
        />
      ) : (
        <div className="space-y-5">
          {disputes.map((d) => (
            <div key={d.id} className="gp-panel p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-rose-500/15 border border-rose-500/35 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                      {d.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatDateTime(d.createdAt)}
                    </span>
                  </div>
                  <Link
                    href={`/escrows/${d.escrowId}`}
                    className="text-lg font-bold mt-2 inline-block hover:text-[#7BA0FF]"
                  >
                    {d.escrowTitle}
                  </Link>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[var(--text-muted)]">SOL Locked Safely</p>
                  <p className="text-xl font-bold text-amber-400 tabular-nums">
                    {d.amountAtStake} SOL
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" /> AI Referee Fail-Closed Reasoning
                </p>
                <p className="text-sm text-[var(--text-primary)]">{d.refereeReasoning}</p>
              </div>

              <div className="space-y-3">
                {d.thread.map((msg) => (
                  <div key={msg.id} className="gp-panel-elevated p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold flex items-center gap-1.5">
                        <Bot className="h-3.5 w-3.5 text-[#7BA0FF]" />
                        {msg.senderName}
                      </span>
                      <span className="text-[var(--text-muted)]">{formatDateTime(msg.timestamp)}</span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{msg.message}</p>
                    {msg.attachmentUrl && (
                      <a
                        href={msg.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#7BA0FF] hover:underline"
                      >
                        Inspect submitted URL <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <Link
                  href={`/escrows/${d.escrowId}`}
                  className="text-xs font-semibold text-[#7BA0FF] hover:underline"
                >
                  Inspect Escrow Vault →
                </Link>

                {d.humanEscalationRequested ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F7CFF]/15 px-3.5 py-2 text-xs font-semibold text-[#7BA0FF]">
                    <Scale className="h-3.5 w-3.5" /> Escalated for Human Review
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Flag for Human Review
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        onConfirm={handleConfirmEscalate}
        loading={escalate.isPending}
        tone="danger"
        title="Flag Submission for Human Review"
        description="Solana Devnet funds stay locked while an arbitrator reviews the Firecrawl snapshot and Stage 1 guard output."
        confirmLabel="Confirm Flag"
      />
    </AppShell>
  );
}
