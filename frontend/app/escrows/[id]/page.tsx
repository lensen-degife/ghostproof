'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { BorderlessSavingsCard } from '@/components/ui/BorderlessSavingsCard';
import { CopyButton } from '@/components/ui/CopyButton';
import { DefenseMatrixCard } from '@/components/ui/DefenseMatrixCard';
import { ErrorState } from '@/components/ui/EmptyState';
import { RubricMatrixCard } from '@/components/ui/RubricMatrixCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Timeline } from '@/components/ui/Timeline';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { VerifyProofButton } from '@/components/ui/VerifyProofButton';
import { useAuditEvents } from '@/hooks/useAudit';
import { useEscrow } from '@/hooks/useEscrows';
import { useTriggerRecheck } from '@/hooks/usePersistence';
import {
  formatDateTime,
  getErrorMessage,
  solanaExplorerTxUrl,
  truncateAddress,
} from '@/lib/utils';

function EscrowDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { data: escrow, isLoading, error, refetch } = useEscrow(id);
  const { data: auditEvents } = useAuditEvents();
  const triggerRecheck = useTriggerRecheck();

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
          message={(error as Error)?.message || 'Unable to load this Solana bounty.'}
          onRetry={() => refetch()}
        />
      </AppShell>
    );
  }

  const escrowAudits = auditEvents?.filter((a) => a.escrowId === escrow.id) ?? [];
  const latestSub = escrow.submissions[0];

  const handleRecheck = async () => {
    if (!latestSub) return;
    try {
      const updated = await triggerRecheck.mutateAsync(latestSub.id);
      toast.success(
        `Persistence confirmed! Tranche 2 released on Solana Devnet (${truncateAddress(updated.tranche2Tx || '')}).`
      );
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Persistence re-check failed'));
    }
  };

  return (
    <AppShell
      title={`${escrow.code} · ${escrow.title}`}
      subtitle={escrow.description}
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge status={escrow.status} />
          <Link
            href={`/escrows/${escrow.id}/submit`}
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
          >
            <UploadCloud className="h-4 w-4" />
            Submit & Verify URL
          </Link>
          {latestSub?.status === 'tranche1_paid' && (
            <button
              type="button"
              onClick={handleRecheck}
              disabled={triggerRecheck.isPending}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              <RefreshCw className={`h-4 w-4 ${triggerRecheck.isPending ? 'animate-spin' : ''}`} />
              {triggerRecheck.isPending ? 'Checking...' : 'Run Persistence Re-Check (50%)'}
            </button>
          )}
        </div>
      }
    >
      <section className="gp-panel p-6 mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Two-Step Solana Devnet Release Timeline</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Deposited → Locked → 5-Layer Guard & Policy Engine → Tranche 1 (50%) → Fingerprint & Anti-Cloaking Re-Check → Tranche 2 (50%)
            </p>
          </div>
          <Link href="/persistence" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
            Open Persistence Monitor →
          </Link>
        </div>
        <Timeline status={escrow.status} splitFirst={50} splitSecond={50} />
      </section>

      <div className="mb-6">
        <BorderlessSavingsCard solAmount={escrow.amount} label="Borderless Payout & Double-Spend Protection" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6">
        <div className="xl:col-span-5 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <AccentBar color="#4F7CFF" />
            <h2 className="text-base font-bold">Solana Devnet Funds & Cryptographic Receipts</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Total Reward</p>
                <p className="text-lg font-bold tabular-nums mt-1">{escrow.amount} SOL</p>
              </div>
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Released</p>
                <p className="text-lg font-bold text-emerald-400 tabular-nums mt-1">
                  {escrow.releasedAmount} SOL
                </p>
              </div>
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Locked</p>
                <p className="text-lg font-bold text-amber-400 tabular-nums mt-1">
                  {escrow.lockedAmount} SOL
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
              {escrow.fundingTx && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Client Funding Tx</span>
                  <a
                    href={solanaExplorerTxUrl(escrow.fundingTx)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[#7BA0FF] hover:underline"
                  >
                    {truncateAddress(escrow.fundingTx)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              {escrow.freelancerWallet && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Worker Wallet</span>
                  <span className="flex items-center gap-1 font-mono">
                    {truncateAddress(escrow.freelancerWallet)}
                    <CopyButton value={escrow.freelancerWallet} label="Worker wallet copied" />
                  </span>
                </div>
              )}
              {escrow.tranche1Tx && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Tranche 1 Tx</span>
                  <a
                    href={solanaExplorerTxUrl(escrow.tranche1Tx)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-emerald-400 hover:underline"
                  >
                    {truncateAddress(escrow.tranche1Tx)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              {escrow.tranche2Tx && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">Tranche 2 Tx</span>
                  <a
                    href={solanaExplorerTxUrl(escrow.tranche2Tx)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-emerald-400 hover:underline"
                  >
                    {truncateAddress(escrow.tranche2Tx)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>

            {latestSub && (latestSub.tranche1Tx || latestSub.tranche2Tx) && (
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <VerifyProofButton submissionId={latestSub.id} />
              </div>
            )}
          </div>

          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">Milestones & Keywords</h2>
            <div className="flex flex-wrap gap-1.5">
              {escrow.requiredKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-md bg-[#4F7CFF]/15 px-2.5 py-1 text-xs font-semibold text-[#7BA0FF]"
                >
                  #{kw}
                </span>
              ))}
            </div>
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
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums">{m.amount} SOL</p>
                    <span className="text-[11px] text-[#7BA0FF] font-semibold">{m.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">Latest Submitted Deliverable</h2>

            {escrow.deliverable ? (
              <div className="space-y-4">
                <div className="gp-panel-elevated p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-muted)]">Live URL</p>
                    <p className="text-sm font-semibold text-[#7BA0FF] truncate">
                      {escrow.deliverable.liveUrl}
                    </p>
                  </div>
                  {escrow.deliverable.liveUrl && (
                    <a
                      href={escrow.deliverable.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs hover:bg-white/5"
                    >
                      Open URL <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {latestSub?.initialContentHash && (
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="rounded-lg bg-white/5 px-2.5 py-1 text-[var(--text-secondary)]">
                      Fingerprint: {latestSub.initialContentHash.slice(0, 14)}…
                    </span>
                    <span className="rounded-lg bg-white/5 px-2.5 py-1 text-[var(--text-secondary)]">
                      Words: {latestSub.initialWordCount ?? '—'}
                    </span>
                    {latestSub.auditHash && (
                      <span className="rounded-lg bg-[#4F7CFF]/15 px-2.5 py-1 text-[#7BA0FF]">
                        Audit SHA-256: {latestSub.auditHash.slice(0, 14)}…
                      </span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="gp-panel-elevated p-6 text-center space-y-2">
                <FileText className="h-7 w-7 text-[var(--text-muted)] mx-auto" />
                <p className="text-sm font-semibold">No deliverable submitted yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Click Submit & Verify URL above to run the 5-layer security guard + Gemini + ElevenLabs.
                </p>
              </div>
            )}
          </div>

          {escrow.verdict ? (
            <>
              <div className="gp-panel p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-[#4F7CFF]" />
                    <h2 className="text-base font-bold">AI Referee Verdict</h2>
                  </div>
                  <StatusBadge status={escrow.verdict.decision} />
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {escrow.verdict.reasoning}
                </p>

                <VerdictPlayer
                  transcript={escrow.verdict.transcript}
                  audioUrl={escrow.verdict.audioUrl}
                  label={`ElevenLabs Voice Audit · ${escrow.verdict.modelVersion}`}
                />
              </div>

              <DefenseMatrixCard
                layers={escrow.verdict.defenseLayers}
                threatScore={escrow.verdict.threatScore}
                threatCategory={escrow.verdict.threatCategory}
                evidence={escrow.verdict.injectionFlag.snippet}
              />

              <RubricMatrixCard criteria={escrow.verdict.criteriaResults} />
            </>
          ) : (
            <div className="gp-panel p-6 text-center space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">
                Submit a live URL to trigger AI Referee verification and generate an ElevenLabs spoken verdict.
              </p>
              <Link
                href={`/escrows/${escrow.id}/submit`}
                className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Submit Deliverable
              </Link>
            </div>
          )}
        </div>
      </div>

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
          <p className="text-xs text-[var(--text-muted)]">No audit events recorded for this bounty yet.</p>
        )}
      </section>
    </AppShell>
  );
}

export default function EscrowDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--text-secondary)]">Loading Solana escrow...</div>}>
      <EscrowDetailContent />
    </Suspense>
  );
}
