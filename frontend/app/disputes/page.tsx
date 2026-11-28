'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bot,
  ExternalLink,
  Loader2,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DefenseMatrixCard } from '@/components/ui/DefenseMatrixCard';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { RubricMatrixCard } from '@/components/ui/RubricMatrixCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useAppealSubmission, useDisputes, useEscalateDispute } from '@/hooks/useDisputes';
import { formatDateTime, getErrorMessage, isRetryableError } from '@/lib/utils';

export default function DisputesPage() {
  const { t } = useAppState();
  const { data: disputes, isLoading, error, refetch } = useDisputes();
  const escalate = useEscalateDispute();
  const appeal = useAppealSubmission();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [appealDrafts, setAppealDrafts] = useState<Record<string, string>>({});

  const handleConfirmEscalate = async () => {
    if (!selectedId) return;
    try {
      await escalate.mutateAsync({ id: selectedId });
      setSelectedId(null);
      toast.info('Marked locally in browser session for arbitration review (backend arbitration queue planned).');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Escalation failed'));
    }
  };

  const handleAppeal = async (submissionId: string) => {
    const reason = (appealDrafts[submissionId] || '').trim();
    if (!reason) {
      toast.error('Describe the fix you deployed before requesting re-audit.');
      return;
    }
    try {
      const updated = await appeal.mutateAsync({ submissionId, appealReason: reason });
      setAppealDrafts((prev) => ({ ...prev, [submissionId]: '' }));
      if (updated.status === 'tranche1_paid') {
        toast.success('Appeal passed! Tranche 1 (50% SOL) released on Solana Devnet.');
      } else {
        toast.warning('Re-audit completed, but criteria still did not pass.');
      }
    } catch (err: unknown) {
      if (isRetryableError(err)) {
        toast.warning('AI Referee is busy — 0 SOL moved. Click Submit Appeal again to retry.');
      } else {
        toast.error(getErrorMessage(err, 'Appeal re-audit failed'));
      }
    }
  };

  return (
    <AppShell
      title={t.pages.disputesTitle}
      subtitle={t.pages.disputesSubtitle}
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
                    <span className="rounded-full bg-[#FF6B6B]/10 border border-[#FF6B6B]/40 px-3 py-0.5 text-xs font-semibold text-[#FF6B6B] capitalize">
                      {d.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatDateTime(d.createdAt)}
                    </span>
                  </div>
                  <Link
                    href={`/escrows/${d.escrowId}`}
                    className="text-lg font-bold mt-2 inline-block hover:text-[#16D94B] transition-colors"
                  >
                    {d.escrowTitle}
                  </Link>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[var(--text-muted)]">SOL Locked Safely</p>
                  <p className="text-xl font-bold text-[#F5B83D] tabular-nums">
                    {d.amountAtStake} SOL
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#F5B83D]/35 bg-[#F5B83D]/10 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F5B83D] flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" /> AI Referee Fail-Closed Reasoning
                </p>
                <p className="text-sm text-[var(--text-primary)]">{d.refereeReasoning}</p>
              </div>

              {d.defenseLayers.length > 0 && (
                <DefenseMatrixCard layers={d.defenseLayers} threatScore={d.injectionBlocked ? 92 : 0} />
              )}

              {d.criteriaResults.length > 0 && <RubricMatrixCard criteria={d.criteriaResults} />}

              <div className="space-y-3">
                {d.thread.map((msg) => (
                  <div key={msg.id} className="gp-panel-elevated p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold flex items-center gap-1.5">
                        <Bot className="h-3.5 w-3.5 text-[#16D94B]" />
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
                        className="inline-flex items-center gap-1 text-xs text-[#16D94B] hover:underline"
                      >
                        Inspect submitted URL <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>

              {/* Appeal / Re-Audit Flow for rejected (non-injection) submissions */}
              {d.canAppeal ? (
                <div className="gp-panel-elevated p-4 space-y-3 border border-[#16D94B]/30">
                  <p className="text-xs font-bold text-[#16D94B]">
                    Appeal & Re-Audit Live URL (After Fixing Missing Criteria)
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={appealDrafts[d.submissionId] || ''}
                      onChange={(e) =>
                        setAppealDrafts((prev) => ({ ...prev, [d.submissionId]: e.target.value }))
                      }
                      placeholder="Explain what you fixed on the live deployment..."
                      className="gp-input flex-1 rounded-full px-4 py-2 text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleAppeal(d.submissionId)}
                      disabled={appeal.isPending}
                      className="gp-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold shrink-0"
                    >
                      {appeal.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5" />
                      )}
                      {appeal.isPending ? 'Re-Auditing...' : 'Submit Appeal & Re-Verify'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#FF6B6B]/35 bg-[#FF6B6B]/10 p-3.5 text-xs text-[#FF6B6B]">
                  Prompt-injection attempts cannot be self-appealed. Funds remain permanently locked unless escalated for manual review.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <Link
                  href={`/escrows/${d.escrowId}`}
                  className="text-xs font-semibold text-[#16D94B] hover:underline"
                >
                  Inspect Escrow Vault →
                </Link>

                {d.humanEscalationRequested ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#64D2B4]/40 bg-[#64D2B4]/10 px-3.5 py-1.5 text-xs font-semibold text-[#64D2B4]">
                    <Scale className="h-3.5 w-3.5" /> Escalated for Human Review
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-4 py-2 text-xs font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/20 transition-colors"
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
        title="Flag Submission Locally for Review"
        description="Marks this submission as escalated in your browser session while funds remain locked on Solana Devnet (full multi-party arbitration dashboard coming soon)."
        confirmLabel="Confirm Local Flag"
      />
    </AppShell>
  );
}
