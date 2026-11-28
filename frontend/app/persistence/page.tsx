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
import { Clock, ExternalLink, Fingerprint, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/ui/StatCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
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
  if (remainingSec === 0) return <span className="text-emerald-400 font-semibold">Ready for Re-Check</span>;
  return <span className="tabular-nums font-semibold text-amber-400">Re-check ready in {remainingSec}s</span>;
}

export default function PersistencePage() {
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
      title="Persistence Monitor"
      subtitle="Content fingerprinting, anti-cloaking verification, and atomic double-spend locked Tranche 2 payouts."
    >
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Awaiting Tranche 2 Re-Check"
          value={`${monitoringCount}`}
          subLabel="Double-Spend Lock"
          subValue="Atomic CAS Protected"
          accentColor="#4F7CFF"
        />
        <StatCard
          label="Tranche 2 SOL Protected"
          value={formatSol(totalLockedTranche2)}
          subLabel="Fingerprint Rule"
          subValue=">= 70% Similarity Req."
          accentColor="#F59E0B"
        />
        <StatCard
          label="Persistence Completed"
          value={`${passedCount}`}
          subLabel="SPL Memo v2"
          subValue="100% Released"
          accentColor="#22C55E"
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
              className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Submit Deliverable
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {items.map((item) => {
            const isPassed = item.status === 'passed';
            const strokeColor = isPassed ? '#22C55E' : '#4F7CFF';

            return (
              <div key={item.id} className="gp-panel p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/escrows/${item.escrowId}`}
                      className="text-base font-bold hover:text-[#7BA0FF] transition-colors"
                    >
                      {item.escrowTitle}
                    </Link>
                    <a
                      href={item.deliverableUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 flex items-center gap-1.5 text-xs font-mono text-[#7BA0FF] truncate hover:underline"
                    >
                      {item.deliverableUrl}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold border ${
                      isPassed
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-[#4F7CFF]/15 text-[#7BA0FF] border-[#4F7CFF]/35'
                    }`}
                  >
                    {isPassed ? 'Tranche 2 Released' : 'Awaiting Re-Check (50% Locked)'}
                  </span>
                </div>

                {/* Fingerprint & Anti-Cloaking Badges */}
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {item.initialContentHash && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[var(--text-secondary)]">
                      <Fingerprint className="h-3 w-3 text-[#7BA0FF]" />
                      SHA-256: {item.initialContentHash.slice(0, 12)}…
                    </span>
                  )}
                  <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-300">
                    Similarity: {item.contentSimilarity ?? 100}%
                  </span>
                  <span
                    className={`rounded-lg border px-2.5 py-1 font-semibold ${
                      item.cloakingDetected
                        ? 'border-red-500/30 bg-red-500/10 text-red-300'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    }`}
                  >
                    {item.cloakingDetected ? 'Cloaking Flagged' : 'Anti-Cloaking: Clean'}
                  </span>
                </div>

                <div className="h-32 w-full gp-panel-elevated p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={item.history}>
                      <defs>
                        <linearGradient id={`grad-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={strokeColor} stopOpacity={0.35} />
                          <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis
                        dataKey="timestamp"
                        tick={{ fill: '#636C8F', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: '#636C8F', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={28}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          background: '#13142E',
                          border: '1px solid rgba(79,124,255,0.35)',
                          borderRadius: '10px',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="uptimePercent"
                        stroke={strokeColor}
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
                    <p className="font-bold text-sm tabular-nums text-amber-400 mt-0.5">
                      {item.lockedTranche2Amount} SOL
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <Clock className="h-3.5 w-3.5 text-[#7BA0FF]" />
                    {isPassed ? (
                      item.tranche2Tx ? (
                        <a
                          href={solanaExplorerTxUrl(item.tranche2Tx)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-emerald-400 hover:underline"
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
                      className="gp-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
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
