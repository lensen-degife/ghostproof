'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, ExternalLink, Fingerprint, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { StatCard } from '@/components/ui/StatCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { Tooltip } from '@/components/ui/Tooltip';
import { VerifyProofButton } from '@/components/ui/VerifyProofButton';
import { usePersistence, useTriggerRecheck } from '@/hooks/usePersistence';
import { formatSol, getErrorMessage, solanaExplorerTxUrl, truncateAddress } from '@/lib/utils';

function CountdownText({ targetIso }: { targetIso: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  if (now === null) return <span className="text-[var(--text-muted)]">Checking timer...</span>;
  const remainingSec = Math.max(0, Math.ceil((new Date(targetIso).getTime() - now) / 1000));
  if (remainingSec === 0) return <span className="text-[#16D94B] font-semibold">Next check ready now</span>;
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');
  return (
    <span className="inline-flex items-center gap-1.5 tabular-nums font-semibold text-[#F5B83D]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#16D94B] animate-pulse" />
      Next check in {mm}:{ss}
    </span>
  );
}

export default function PersistencePage() {
  const { t } = useAppState();
  const { data: items, isLoading, error, refetch } = usePersistence();
  const recheck = useTriggerRecheck();

  const monitoringCount = items?.filter((i) => i.status === 'monitoring').length ?? 0;
  const totalLockedTranche2 = items?.reduce((a, b) => a + b.lockedTranche2Amount, 0) ?? 0;
  const passedCount = items?.filter((i) => i.status === 'passed').length ?? 0;

  const handleRecheck = async (submissionId: string, title: string) => {
    try {
      const updated = await recheck.mutateAsync(submissionId);
      toast.success(
        `${title}: Persistence confirmed (${updated.contentSimilarity ?? 100}% match)! Tranche 2 unlocked on Solana Devnet (${truncateAddress(
          updated.tranche2Tx || ''
        )}).`
      );
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Persistence re-check failed'));
    }
  };

  return (
    <AppShell
      title={t.pages.persistenceTitle}
      subtitle={t.pages.persistenceSubtitle}
    >
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          variant="hero"
          icon={Lock}
          label="Tranche 2 SOL Protected"
          value={formatSol(totalLockedTranche2)}
          subLabel="Fingerprint Rule"
          subValue=">= 70% Similarity Req."
        />
        <StatCard
          icon={Clock}
          label="Awaiting Tranche 2"
          value={`${monitoringCount}`}
          subLabel="Double-Spend Lock"
          subValue="Atomic CAS Active"
        />
        <StatCard
          icon={ShieldCheck}
          label="Persistence Completed"
          value={`${passedCount}`}
          subLabel="SPL Memo v2"
          subValue="100% Released"
        />
      </section>

      {isLoading ? (
        <div className="grid lg:grid-cols-2 gap-5">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : !items?.length ? (
        <EmptyState
          title="No submissions awaiting persistence re-check"
          description="Submit and verify a deliverable first so Tranche 1 (50%) pays out and Tranche 2 enters fingerprint persistence monitoring."
          icon={ShieldCheck}
          action={
            <Link
              href="/submit"
              className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
            >
              Submit Deliverable
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {items.map((item) => {
            const isPassed = item.status === 'passed';

            return (
              <div key={item.id} className="gp-panel p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/escrows/${item.escrowId}`}
                      className="text-base font-bold hover:text-[#16D94B] transition-colors"
                    >
                      {item.escrowTitle}
                    </Link>
                    <a
                      href={item.deliverableUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 flex items-center gap-1.5 text-xs font-mono text-[#64D2B4] truncate hover:underline"
                    >
                      {item.deliverableUrl}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                      isPassed
                        ? 'bg-[#242424] text-white border-white/10'
                        : 'border-[#F5B83D]/60 bg-[#F5B83D]/10 text-[#F5B83D]'
                    }`}
                  >
                    {isPassed ? 'Completed' : 'Awaiting Re-Check (50%)'}
                  </span>
                </div>

                {/* Fingerprint & Anti-Cloaking Badges */}
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {item.initialContentHash && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[var(--text-secondary)]">
                      <Fingerprint className="h-3 w-3 text-[#16D94B]" />
                      SHA-256: {item.initialContentHash.slice(0, 12)}…
                    </span>
                  )}
                  <span className="rounded-full border border-[#16D94B]/45 bg-[#16D94B]/10 px-3 py-1 font-semibold text-[#16D94B]">
                    Similarity: {item.contentSimilarity ?? 100}%
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 font-semibold ${
                      item.cloakingDetected
                        ? 'border-[#FF6B6B]/50 bg-[#FF6B6B]/10 text-[#FF6B6B]'
                        : 'border-[#16D94B]/45 bg-[#16D94B]/10 text-[#16D94B]'
                    }`}
                  >
                    {item.cloakingDetected ? 'Cloaking Flagged' : 'Anti-Cloaking: Clean'}
                  </span>
                </div>

                {/* Real Two-Stage Persistence Checkpoints (no synthetic uptime padding) */}
                <div className="gp-panel-elevated p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[var(--text-secondary)]">
                      Recorded Persistence Checkpoints
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#16D94B]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16D94B]" />
                      {item.checksCompleted}/{item.checksTotal} Complete
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <Tooltip content={`Initial SHA-256: ${item.initialContentHash?.slice(0, 12) || 'Recorded'}`}>
                      <div className="w-full rounded-xl border border-[#16D94B]/45 bg-[#16D94B]/10 p-2.5">
                        <p className="text-[10px] font-bold uppercase text-[#16D94B]">Check #1 · Pass</p>
                        <p className="font-semibold mt-0.5 truncate">Initial Scrape &amp; Hash</p>
                      </div>
                    </Tooltip>
                    <Tooltip
                      content={
                        isPassed
                          ? `Similarity ${item.contentSimilarity ?? 100}% · Hash ${item.recheckContentHash?.slice(0, 12) || 'verified'}`
                          : 'Awaiting live persistence re-check trigger'
                      }
                    >
                      <div
                        className={`w-full rounded-xl border p-2.5 ${
                          isPassed
                            ? 'border-[#16D94B]/45 bg-[#16D94B]/10'
                            : 'border-[#F5B83D]/45 bg-[#F5B83D]/10'
                        }`}
                      >
                        <p
                          className={`text-[10px] font-bold uppercase ${
                            isPassed ? 'text-[#16D94B]' : 'text-[#F5B83D]'
                          }`}
                        >
                          {isPassed ? 'Check #2 · Pass' : 'Check #2 · Pending'}
                        </p>
                        <p className="font-semibold mt-0.5 truncate">
                          {isPassed
                            ? `Similarity ${item.contentSimilarity ?? 100}%`
                            : 'Awaiting Re-Check'}
                        </p>
                      </div>
                    </Tooltip>
                  </div>
                </div>

                <div className="h-32 w-full gp-panel-elevated p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={item.history}>
                      <defs>
                        <linearGradient id={`grad-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#07C927" stopOpacity={0.32} />
                          <stop offset="95%" stopColor="#07C927" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="timestamp"
                        tick={{ fill: '#6B6B6B', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: '#6B6B6B', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={28}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          background: '#181818',
                          border: '1px solid rgba(123,234,90,0.45)',
                          borderRadius: '999px',
                          padding: '4px 12px',
                          fontSize: '11px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="uptimePercent"
                        stroke="#16D94B"
                        strokeWidth={2.2}
                        fill={`url(#grad-${item.id})`}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="gp-panel-elevated p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Worker</p>
                    <p className="font-mono text-xs mt-0.5 truncate">
                      {truncateAddress(item.freelancerWallet)}
                    </p>
                  </div>
                  <div className="gp-panel-elevated p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Probes</p>
                    <p className="font-bold text-sm tabular-nums mt-0.5">
                      {item.checksCompleted}/{item.checksTotal}
                    </p>
                  </div>
                  <div className="gp-panel-elevated p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Tranche 2 Locked</p>
                    <p className="font-bold text-sm tabular-nums text-[#F5B83D] mt-0.5">
                      {item.lockedTranche2Amount} SOL
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <Clock className="h-3.5 w-3.5 text-[#16D94B]" />
                    {isPassed ? (
                      item.tranche2Tx ? (
                        <a
                          href={solanaExplorerTxUrl(item.tranche2Tx)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[#16D94B] hover:underline"
                        >
                          Tx: {truncateAddress(item.tranche2Tx)}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        'Settled on Solana Devnet'
                      )
                    ) : (
                      <CountdownText targetIso={item.nextCheckAt} />
                    )}
                  </span>

                  {isPassed ? (
                    <VerifyProofButton submissionId={item.id} compact />
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRecheck(item.id, item.escrowTitle)}
                      disabled={recheck.isPending}
                      className="gp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${recheck.isPending ? 'animate-spin' : ''}`} />
                      {recheck.isPending ? 'Re-Checking...' : 'Run Persistence Re-Check (Unlock 50%)'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
