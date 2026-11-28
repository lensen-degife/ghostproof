'use client';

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
import { Clock, ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/ui/StatCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/EmptyState';
import { usePersistence, useTriggerRecheck } from '@/hooks/usePersistence';
import { formatRelativeTime, getErrorMessage } from '@/lib/utils';

export default function PersistencePage() {
  const { data: items, isLoading, error, refetch } = usePersistence();
  const recheck = useTriggerRecheck();

  const monitoringCount = items?.filter((i) => i.status === 'monitoring').length ?? 0;
  const totalLockedTranche2 = items?.reduce((a, b) => a + b.lockedTranche2Amount, 0) ?? 0;
  const avgUptime =
    items && items.length
      ? (items.reduce((a, b) => a + b.uptimePercent, 0) / items.length).toFixed(1)
      : '99.0';

  const handleRecheck = async (id: string, title: string) => {
    try {
      const updated = await recheck.mutateAsync(id);
      toast.success(
        updated.status === 'passed'
          ? `${title}: All checks passed! Tranche 2 unlocked.`
          : `Probe #${updated.checksCompleted}/${updated.checksTotal} succeeded for ${title}`
      );
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Re-check failed'));
    }
  };

  return (
    <AppShell
      title="Persistence Monitor"
      subtitle="Continuous uptime & content-hash re-checks protecting locked Tranche 2 payouts against post-delivery ghosting."
    >
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Active Monitors"
          value={`${monitoringCount}`}
          subLabel="Scheduled Probes"
          subValue="Every 3 hours"
          accentColor="#4F7CFF"
        />
        <StatCard
          label="Tranche 2 Funds Protected"
          value={`$${totalLockedTranche2.toLocaleString()}`}
          subLabel="Pending Persistence"
          subValue="Released on SLA pass"
          accentColor="#F59E0B"
        />
        <StatCard
          label="Fleet Avg Uptime"
          value={`${avgUptime}%`}
          subLabel="Hash Integrity"
          subValue="Zero silent edits"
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {items?.map((item) => {
            const isFailed = item.status === 'failed_locked';
            const isPassed = item.status === 'passed';
            const strokeColor = isFailed ? '#EF4444' : isPassed ? '#22C55E' : '#4F7CFF';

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
                      isFailed
                        ? 'bg-red-500/15 text-red-400 border-red-500/30'
                        : isPassed
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-[#4F7CFF]/15 text-[#7BA0FF] border-[#4F7CFF]/35'
                    }`}
                  >
                    {isFailed
                      ? 'Offline — Tranche 2 Locked'
                      : isPassed
                        ? 'SLA Passed — Released'
                        : 'Monitoring Active'}
                  </span>
                </div>

                {/* Uptime Chart */}
                <div className="h-40 w-full gp-panel-elevated p-3">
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
                    <p className="text-[11px] text-[var(--text-muted)]">Uptime</p>
                    <p className="font-bold text-sm tabular-nums mt-0.5">{item.uptimePercent}%</p>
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
                      {item.lockedTranche2Amount.toLocaleString()} {item.currency}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    {isFailed ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-[#7BA0FF]" />
                    )}
                    {isPassed
                      ? 'Completed & settled'
                      : `Next probe ${formatRelativeTime(item.nextCheckAt)}`}
                  </span>

                  {!isPassed && (
                    <button
                      type="button"
                      onClick={() => handleRecheck(item.id, item.escrowTitle)}
                      disabled={recheck.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/15 px-3 py-1.5 text-xs font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/25 transition-colors"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${recheck.isPending ? 'animate-spin' : ''}`} />
                      Run Live Probe Now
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
