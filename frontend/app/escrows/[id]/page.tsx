'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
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
import { VerifyProofButton } from '@/components/ui/VerifyProofButton';
import { useAuditEvents } from '@/hooks/useAudit';
import { useEscrow } from '@/hooks/useEscrows';
import { useTriggerRecheck } from '@/hooks/usePersistence';
import {
  formatDateTime,
  formatRelativeTime,
  getErrorMessage,
  solanaExplorerTxUrl,
  truncateAddress,
} from '@/lib/utils';

const VerdictPlayer = dynamic(
  () => import('@/components/ui/VerdictPlayer').then((m) => m.VerdictPlayer),
  { ssr: false }
);

function TxProofRow({ label, txHash }: { label: string; txHash: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[var(--text-muted)]">{label}</span>
      <span className="inline-flex items-center gap-1.5">
        <span className="font-mono text-[#16D94B]">{truncateAddress(txHash)}</span>
        <CopyButton value={txHash} label={`${label} signature copied`} />
        <a
          href={solanaExplorerTxUrl(txHash)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#64D2B4] hover:underline"
        >
          Explorer <ExternalLink className="h-3 w-3" />
        </a>
      </span>
    </div>
  );
}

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
      breadcrumbs={[{ label: 'Escrows', href: '/escrows' }, { label: escrow.code }]}
      backHref="/escrows"
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge status={triggerRecheck.isPending ? 'verifying' : escrow.status} />
          <Link
            href={`/escrows/${escrow.id}/submit`}
            className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2 text-xs font-bold active:scale-[0.97]"
          >
            <UploadCloud className="h-4 w-4" />
            Submit & Verify URL
          </Link>
          {latestSub?.status === 'tranche1_paid' && (
            <button
              type="button"
              onClick={handleRecheck}
              disabled={triggerRecheck.isPending}
              className="gp-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#16D94B]"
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
          <div className="flex items-center gap-3 text-xs">
            {latestSub && (
              <span className="text-[var(--text-muted)]">
                Last verified {formatRelativeTime(latestSub.createdAt)}
              </span>
            )}
            <Link href="/persistence" className="font-semibold text-[#16D94B] hover:underline">
              Open Persistence Monitor →
            </Link>
          </div>
        </div>
        <Timeline
          status={triggerRecheck.isPending ? 'persistence_check' : escrow.status}
          splitFirst={50}
          splitSecond={50}
          recheckAvailableAt={latestSub?.recheckAvailableAt ?? undefined}
        />
      </section>

      <div className="mb-6">
        <BorderlessSavingsCard solAmount={escrow.amount} label="Borderless Payout & Double-Spend Protection" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6">
        <div className="xl:col-span-5 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <AccentBar />
            <h2 className="text-base font-bold">Solana Devnet Funds & Cryptographic Receipts</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Total Reward</p>
                <p className="text-lg font-bold gp-hero-num mt-1">{escrow.amount} SOL</p>
              </div>
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Released</p>
                <p className="text-lg font-bold text-[#16D94B] gp-hero-num mt-1">
                  {escrow.releasedAmount} SOL
                </p>
              </div>
              <div className="gp-panel-elevated p-3.5">
                <p className="text-[11px] text-[var(--text-muted)]">Locked</p>
                <p className="text-lg font-bold text-[#F5B83D] gp-hero-num mt-1">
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
                    className="inline-flex items-center gap-1 font-mono text-[#64D2B4] hover:underline"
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
              {escrow.tranche1Tx && <TxProofRow label="Tranche 1 Tx" txHash={escrow.tranche1Tx} />}
              {escrow.tranche2Tx && <TxProofRow label="Tranche 2 Tx" txHash={escrow.tranche2Tx} />}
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
                  className="rounded-full border border-[#16D94B]/35 bg-[#16D94B]/10 px-3 py-0.5 text-xs font-semibold text-[#16D94B]"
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
                        <CheckCircle2 className="h-4 w-4 text-[#16D94B]" />
                      ) : m.status === 'failed' ? (
                        <ShieldAlert className="h-4 w-4 text-[#FF6B6B]" />
                      ) : (
                        <Lock className="h-4 w-4 text-[#F5B83D]" />
                      )}
                      <p className="text-sm font-semibold">{m.title}</p>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{m.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums">{m.amount} SOL</p>
                    <span className="text-[11px] text-[#16D94B] font-semibold">{m.percentage}%</span>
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
                    <p className="text-sm font-semibold text-[#16D94B] truncate">
                      {escrow.deliverable.liveUrl}
                    </p>
                  </div>
                  {escrow.deliverable.liveUrl && (
                    <a
                      href={escrow.deliverable.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="gp-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                    >
                      Open URL <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {latestSub?.initialContentHash && (
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="rounded-full bg-white/[0.04] px-3 py-1 text-[var(--text-secondary)]">
                      Fingerprint: {latestSub.initialContentHash.slice(0, 14)}…
                    </span>
                    <span className="rounded-full bg-white/[0.04] px-3 py-1 text-[var(--text-secondary)]">
                      Words: {latestSub.initialWordCount ?? '—'}
                    </span>
                    {latestSub.auditHash && (
                      <span className="rounded-full border border-[#16D94B]/30 bg-[#16D94B]/10 px-3 py-1 text-[#16D94B]">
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
                    <ShieldCheck className="h-5 w-5 text-[#16D94B]" />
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
                className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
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
          <Link href="/audit" className="text-xs font-semibold text-[#16D94B] hover:underline">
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
