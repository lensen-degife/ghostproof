'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  PlayCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CopyButton } from '@/components/ui/CopyButton';
import { ErrorState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Timeline } from '@/components/ui/Timeline';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useAppState } from '@/components/providers/AppProviders';
import { useAuditEvents } from '@/hooks/useAudit';
import { useEscrow, useReleaseTranche } from '@/hooks/useEscrows';
import { useRunVerification } from '@/hooks/useVerdict';
import { formatDateTime, getErrorMessage, truncateAddress } from '@/lib/utils';

function EscrowDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { role } = useAppState();
  const { data: escrow, isLoading, error, refetch } = useEscrow(id);
  const { data: auditEvents } = useAuditEvents();
  const runVerification = useRunVerification();
  const releaseTranche = useReleaseTranche();

  const [releaseModalOpen, setReleaseModalOpen] = useState(false);

  if (isLoading) {
    return (
      <AppShell title="Escrow Detail">
        <div className="grid gap-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </AppShell>
    );
  }

  if (error || !escrow) {
    return (
      <AppShell title="Escrow Detail">
        <ErrorState
          title="Escrow not found"
          message={(error as Error)?.message || 'Unable to load this escrow vault.'}
          onRetry={() => refetch()}
        />
      </AppShell>
    );
  }

  const escrowAudits = auditEvents?.filter((a) => a.escrowId === escrow.id) ?? [];

  const handleRunVerify = async () => {
    try {
      const verdict = await runVerification.mutateAsync({ escrowId: escrow.id });
      toast.success(`AI Referee Verdict: ${verdict.decision.toUpperCase()} (${verdict.confidenceScore}%)`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Verification failed'));
    }
  };

  const handleConfirmRelease = async () => {
    try {
      await releaseTranche.mutateAsync(escrow.id);
      setReleaseModalOpen(false);
      toast.success('Final tranche released on-chain!');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Release failed'));
    }
  };

  return (
    <AppShell
      title={`${escrow.code} · ${escrow.title}`}
      subtitle={escrow.description}
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge status={escrow.status} />
          {role === 'freelancer' ? (
            <Link
              href={`/escrows/${escrow.id}/submit`}
              className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <UploadCloud className="h-4 w-4" />
              Submit Deliverable
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={handleRunVerify}
                disabled={runVerification.isPending}
                className="inline-flex items-center gap-2 rounded-xl border border-[#4F7CFF]/40 bg-[#4F7CFF]/15 px-4 py-2 text-sm font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/25 transition-colors"
              >
                <PlayCircle className="h-4 w-4" />
                {runVerification.isPending ? 'Verifying...' : 'Run AI Referee'}
              </button>
              {escrow.lockedAmount > 0 && escrow.status !== 'failed' && escrow.status !== 'disputed' && (
                <button
                  type="button"
                  onClick={() => setReleaseModalOpen(true)}
                  className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  <Unlock className="h-4 w-4" />
                  Release Final Tranche
                </button>
              )}
            </>
          )}
        </div>
      }
    >
      {/* Two-Step Release Timeline */}
      <section className="gp-panel p-6 mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Two-Step Escrow Release Timeline</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Deposited → Locked → AI Verified → Tranche 1 ({escrow.releaseSplitFirst}%) → {escrow.persistencePeriodHours}h Persistence Check → Tranche 2 ({escrow.releaseSplitSecond}%)
            </p>
          </div>
          <Link href="/persistence" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
            Monitor Persistence →
          </Link>
        </div>
        <Timeline
          status={escrow.status}
          splitFirst={escrow.releaseSplitFirst}
          splitSecond={escrow.releaseSplitSecond}
        />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6">
        {/* Funds Breakdown + Counterparties */}
        <div className="xl:col-span-5 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <AccentBar color="#4F7CFF" />
            <h2 className="text-base font-bold">Funds Breakdown</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Total Vault</p>
                <p className="text-lg font-bold tabular-nums mt-1">
                  {escrow.amount.toLocaleString()} {escrow.currency}
                </p>
              </div>
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Released</p>
                <p className="text-lg font-bold text-emerald-400 tabular-nums mt-1">
                  {escrow.releasedAmount.toLocaleString()}
                </p>
              </div>
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Locked</p>
                <p className="text-lg font-bold text-amber-400 tabular-nums mt-1">
                  {escrow.lockedAmount.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Client Wallet</span>
                <span className="flex items-center gap-1 font-mono">
                  {truncateAddress(escrow.clientWallet)}
                  <CopyButton value={escrow.clientWallet} label="Client wallet copied" />
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Freelancer ({escrow.freelancerName})</span>
                <span className="flex items-center gap-1 font-mono">
                  {truncateAddress(escrow.freelancerWallet)}
                  <CopyButton value={escrow.freelancerWallet} label="Freelancer wallet copied" />
                </span>
              </div>
              {escrow.tranche1Tx && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Tranche 1 Tx</span>
                  <span className="font-mono text-emerald-400">{truncateAddress(escrow.tranche1Tx)}</span>
                </div>
              )}
              {escrow.tranche2Tx && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Tranche 2 Tx</span>
                  <span className="font-mono text-emerald-400">{truncateAddress(escrow.tranche2Tx)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Milestones */}
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">Milestones</h2>
            <div className="space-y-3">
              {escrow.milestones.map((m) => (
                <div
                  key={m.id}
                  className="gp-panel-elevated p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {m.status === 'released' || m.status === 'verified' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : m.status === 'failed' ? (
                        <ShieldAlert className="h-4 w-4 text-red-400" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-400" />
                      )}
                      <p className="text-sm font-semibold">{m.title}</p>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{m.description}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">Due {m.dueDate}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums">
                      {m.amount.toLocaleString()} {escrow.currency}
                    </p>
                    <span className="text-[11px] text-[#7BA0FF] font-semibold">{m.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Deliverable + AI Referee Verdict */}
        <div className="xl:col-span-7 space-y-5">
          {/* Submitted Deliverable & Evidence */}
          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Submitted Deliverable & Evidence</h2>
              <span className="text-xs text-[var(--text-muted)] uppercase font-semibold">
                Method: {escrow.verificationMethod}
              </span>
            </div>

            {escrow.deliverable ? (
              <div className="space-y-4">
                <div className="gp-panel-elevated p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-muted)]">Target Endpoint / Artifact</p>
                    <p className="text-sm font-semibold text-[#7BA0FF] truncate">
                      {escrow.deliverable.liveUrl ||
                        escrow.deliverable.repoUrl ||
                        escrow.deliverable.apiEndpoint ||
                        escrow.deliverable.fileNames?.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                      HTTP {escrow.deliverable.httpStatus ?? 200}
                    </span>
                    {escrow.deliverable.liveUrl && (
                      <a
                        href={escrow.deliverable.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs hover:bg-white/5"
                      >
                        Inspect <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {escrow.deliverable.notes && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">Builder notes: </span>
                    {escrow.deliverable.notes}
                  </p>
                )}

                {escrow.deliverable.extractedQuotes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Extracted Live Evidence
                    </p>
                    {escrow.deliverable.extractedQuotes.map((q, idx) => (
                      <blockquote
                        key={idx}
                        className="rounded-xl border-l-2 border-[#4F7CFF] bg-white/[0.03] px-3.5 py-2.5 text-xs font-mono text-[var(--text-secondary)]"
                      >
                        {q}
                      </blockquote>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="gp-panel-elevated p-6 text-center space-y-2">
                <FileText className="h-7 w-7 text-[var(--text-muted)] mx-auto" />
                <p className="text-sm font-semibold">No deliverable submitted yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Switch to Freelancer View or click Submit Deliverable to upload work for AI verification.
                </p>
              </div>
            )}
          </div>

          {/* AI Referee Verdict Card */}
          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#4F7CFF]" />
                <h2 className="text-base font-bold">AI Referee Verdict</h2>
              </div>
              {escrow.verdict && <StatusBadge status={escrow.verdict.decision} />}
            </div>

            {escrow.verdict ? (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="gp-panel-elevated p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Confidence Score</p>
                    <p className="text-xl font-bold tabular-nums mt-0.5">
                      {escrow.verdict.confidenceScore}%
                    </p>
                  </div>
                  <div className="gp-panel-elevated p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Injection Guard</p>
                    <p
                      className={`text-sm font-bold mt-1 ${
                        escrow.verdict.injectionFlag.detected ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {escrow.verdict.injectionFlag.detected ? 'Flagged (Blocked)' : 'Clean Payload'}
                    </p>
                  </div>
                  <div className="gp-panel-elevated p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Fail-Closed Mode</p>
                    <p className="text-sm font-bold mt-1">
                      {escrow.verdict.failClosedTriggered ? 'Funds Held' : 'Passed Safely'}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {escrow.verdict.reasoning}
                </p>

                <VerdictPlayer
                  transcript={escrow.verdict.transcript}
                  audioUrl={escrow.verdict.audioUrl}
                  label={`Spoken Verdict · ${escrow.verdict.modelVersion}`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Link
                    href="/referee"
                    className="text-xs font-semibold text-[#7BA0FF] hover:underline"
                  >
                    View full check matrix in Referee Center →
                  </Link>
                  <Link
                    href="/disputes"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:underline"
                  >
                    <Scale className="h-3.5 w-3.5" /> Open Dispute / Escalate
                  </Link>
                </div>
              </div>
            ) : (
              <div className="gp-panel-elevated p-6 text-center space-y-3">
                <p className="text-sm text-[var(--text-secondary)]">
                  Awaiting AI Referee evaluation. Click Run AI Referee to verify live status and anti-injection rules.
                </p>
                <button
                  type="button"
                  onClick={handleRunVerify}
                  disabled={runVerification.isPending}
                  className="gp-btn-primary rounded-xl px-5 py-2.5 text-xs font-bold"
                >
                  {runVerification.isPending ? 'Scanning...' : 'Run Verification Now'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audit Trail */}
      <section className="gp-panel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Escrow Audit Trail</h2>
          <Link href="/audit" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
            Global Audit Log →
          </Link>
        </div>
        {escrowAudits.length ? (
          <div className="space-y-2.5">
            {escrowAudits.map((evt) => (
              <div
                key={evt.id}
                className="gp-panel-elevated p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold">
                    {evt.actor} · {evt.action}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{evt.detail}</p>
                </div>
                <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                  {formatDateTime(evt.timestamp)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">No audit events recorded for this vault yet.</p>
        )}
      </section>

      <ConfirmModal
        open={releaseModalOpen}
        onClose={() => setReleaseModalOpen(false)}
        onConfirm={handleConfirmRelease}
        loading={releaseTranche.isPending}
        tone="success"
        title="Release Remaining Escrow Funds"
        description={`Confirm final settlement of ${escrow.lockedAmount.toLocaleString()} ${escrow.currency} to ${escrow.freelancerName} (${truncateAddress(escrow.freelancerWallet)}).`}
        confirmLabel="Release Final Tranche"
      />
    </AppShell>
  );
}

export default function EscrowDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--text-secondary)]">Loading escrow vault...</div>}>
      <EscrowDetailContent />
    </Suspense>
  );
}
