'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowUpDown,
  CheckCircle2,
  Coins,
  FileCheck2,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/ui/StatCard';
import { SparklineCard } from '@/components/ui/SparklineCard';
import { GlassCard } from '@/components/ui/GlassCard';
import { resolveGlassTheme } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/EmptyState';
import { useAppState } from '@/components/providers/AppProviders';
import { useAuditEvents } from '@/hooks/useAudit';
import { useCreateEscrow, useEscrows } from '@/hooks/useEscrows';
import { useWalletBalances } from '@/hooks/useTransactions';
import { formatRelativeTime, formatUsd, getErrorMessage, truncateAddress } from '@/lib/utils';
import type { CurrencyCode } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
  const { role } = useAppState();
  const { data: escrows, isLoading: escrowsLoading, error: escrowsError, refetch } = useEscrows();
  const { data: balances } = useWalletBalances();
  const { data: auditEvents } = useAuditEvents();
  const createEscrow = useCreateEscrow();

  // Quick-Create Escrow Widget (Exchange-card style from design reference)
  const [quickTitle, setQuickTitle] = useState('Landing Page & Checkout QA');
  const [quickAmount, setQuickAmount] = useState('2500');
  const [quickCurrency, setQuickCurrency] = useState<CurrencyCode>('USDC');
  const [quickSplit, setQuickSplit] = useState(50);

  const totalBalance = balances?.reduce((acc, b) => acc + b.usdValue, 0) ?? 191702.06;
  const totalLocked = escrows?.reduce((acc, e) => acc + e.lockedAmount, 0) ?? 0;
  const totalReleased = escrows?.reduce((acc, e) => acc + e.releasedAmount, 0) ?? 0;
  const pendingVerifications =
    escrows?.filter((e) => e.status === 'submitted' || e.status === 'verifying').length ?? 0;

  const recentVerdicts = escrows?.filter((e) => e.verdict).slice(0, 3) ?? [];

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(quickAmount) || 1000;
    try {
      const created = await createEscrow.mutateAsync({
        title: quickTitle.trim() || 'Quick Escrow Milestone',
        description: 'Created from Dashboard Quick-Lock widget.',
        counterpartyWallet: '0x9A2E41C08D77B14E6230F1A84C29D7B112E590A1',
        amount: numeric,
        currency: quickCurrency,
        releaseSplitFirst: quickSplit,
        persistencePeriodHours: 72,
        verificationMethod: 'url',
        verificationTarget: 'https://preview.vercel.app',
        requiredKeywords: ['Live', 'Production'],
        milestones: [
          {
            title: 'Verified Delivery (Tranche 1)',
            description: 'Initial AI Referee approval',
            percentage: quickSplit,
            dueDate: '2026-12-03',
          },
          {
            title: '72h Persistence (Tranche 2)',
            description: 'Continuous uptime check',
            percentage: 100 - quickSplit,
            dueDate: '2026-12-06',
          },
        ],
      });
      toast.success(`Locked ${numeric} ${quickCurrency} into ${created.code}`);
      router.push(`/escrows/${created.id}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to lock quick escrow'));
    }
  };

  return (
    <AppShell
      title="Dashboard"
      subtitle={`Overview of locked escrow capital, AI referee verdicts, and borderless USDC settlements (${role} mode).`}
      actions={
        role === 'client' ? (
          <Link
            href="/escrows/new"
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            New Escrow
          </Link>
        ) : (
          <Link
            href="/submit"
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            Submit Deliverable
          </Link>
        )
      }
    >
      {/* Top 4 Stat Cards with colored accent bars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Balance"
          value={formatUsd(totalBalance)}
          subLabel="Available USDC"
          subValue={formatUsd(balances?.[0]?.available ?? 67650)}
          accentColor="#F97316"
          delta="+8.4%"
          deltaTone="positive"
        />
        <StatCard
          label="Locked in Escrow"
          value={formatUsd(totalLocked)}
          subLabel="Active Contracts"
          subValue={`${escrows?.filter((e) => e.lockedAmount > 0).length ?? 0} Vaults`}
          accentColor="#4F7CFF"
        />
        <StatCard
          label="Released Payouts"
          value={formatUsd(totalReleased)}
          subLabel="Instant Settlement"
          subValue="Avg 1.7s"
          accentColor="#22C55E"
          delta="100% On-chain"
          deltaTone="positive"
        />
        <StatCard
          label="Pending Verification"
          value={`${pendingVerifications}`}
          subLabel="AI Referee Queue"
          subValue="Fail-Closed Active"
          accentColor="#06B6D4"
        />
      </section>

      {/* Middle Row: Quick-Create Escrow (Exchange-card style) + Active Escrows Sparkline Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        {/* Exchange-style Quick-Create Escrow */}
        <form onSubmit={handleQuickCreate} className="xl:col-span-4 gp-panel p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Quick Escrow</h2>
            <span className="text-xs font-semibold text-[#7BA0FF]">Lock Funds</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-medium text-[var(--text-muted)] block mb-1">
                Contract Title
              </label>
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#4F7CFF]"
              />
            </div>

            <div className="relative space-y-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 flex items-center justify-between gap-2">
                <input
                  type="number"
                  min={10}
                  step="any"
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                  aria-label="Escrow amount"
                  className="w-full bg-transparent text-lg font-bold tabular-nums focus:outline-none"
                />
                <select
                  value={quickCurrency}
                  onChange={(e) => setQuickCurrency(e.target.value as CurrencyCode)}
                  aria-label="Currency"
                  className="rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs font-bold focus:outline-none"
                >
                  <option value="USDC">USDC</option>
                  <option value="USDT">USDT</option>
                  <option value="EURC">EURC</option>
                  <option value="SOL">SOL</option>
                </select>
              </div>

              <div className="flex justify-center -my-3 relative z-10">
                <button
                  type="button"
                  onClick={() => setQuickSplit((s) => (s === 50 ? 40 : 50))}
                  title="Toggle Tranche 1 / Tranche 2 split"
                  className="h-8 w-8 rounded-full bg-[#4F7CFF] text-white flex items-center justify-center shadow-lg hover:brightness-110"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">Tranche 1 / Tranche 2</p>
                  <p className="text-sm font-bold tabular-nums">
                    {((Number(quickAmount) || 0) * quickSplit) / 100} /{' '}
                    {((Number(quickAmount) || 0) * (100 - quickSplit)) / 100} {quickCurrency}
                  </p>
                </div>
                <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs font-semibold text-[#7BA0FF]">
                  {quickSplit}/{100 - quickSplit}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[var(--text-secondary)]">Persistence window: 72 hours</span>
              <span className="font-semibold text-emerald-400">Fee $0.02</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={createEscrow.isPending}
            className="w-full gp-btn-primary rounded-xl py-3 text-sm font-bold"
          >
            {createEscrow.isPending ? 'Locking Escrow...' : `Lock ${quickAmount || 0} ${quickCurrency}`}
          </button>
        </form>

        {/* Active Escrows Sparkline Cards */}
        <div className="xl:col-span-8">
          {escrowsLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : escrowsError ? (
            <ErrorState message={(escrowsError as Error).message} onRetry={() => refetch()} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 h-full">
              {escrows?.slice(0, 4).map((escrow, idx) => {
                const Icons = [Coins, ShieldCheck, ShieldAlert, Activity];
                return (
                  <SparklineCard
                    key={escrow.id}
                    title={escrow.title}
                    ticker={escrow.code}
                    value={`${escrow.amount.toLocaleString()} ${escrow.currency}`}
                    deltaPercent={escrow.deltaPercent || (idx % 2 === 0 ? 6.4 : 3.2)}
                    data={escrow.sparkline}
                    metaLeftLabel="Locked"
                    metaLeftValue={`${escrow.lockedAmount.toLocaleString()}`}
                    metaRightLabel="Released"
                    metaRightValue={`${escrow.releasedAmount.toLocaleString()}`}
                    watermarkIcon={Icons[idx % Icons.length]}
                    onClick={() => router.push(`/escrows/${escrow.id}`)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Grid: Recent Referee Verdicts + Activity Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="lg:col-span-7 gp-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recent AI Referee Verdicts</h2>
            <Link href="/referee" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
              Open Referee Center →
            </Link>
          </div>

          <div className="space-y-4">
            {recentVerdicts.map((escrow) => (
              <div key={escrow.id} className="gp-panel-elevated p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/escrows/${escrow.id}`}
                    className="text-sm font-bold hover:text-[#7BA0FF] transition-colors"
                  >
                    {escrow.code} · {escrow.title}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                      {escrow.verdict!.confidenceScore}% conf.
                    </span>
                    <StatusBadge status={escrow.verdict!.decision} size="xs" />
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{escrow.verdict!.summary}</p>
                <VerdictPlayer
                  compact
                  label={`Spoken Verdict · ${escrow.code}`}
                  transcript={escrow.verdict!.transcript}
                  audioUrl={escrow.verdict!.audioUrl}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 gp-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Live Activity Feed</h2>
            <Link href="/audit" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
              Full Audit Log →
            </Link>
          </div>

          <ul className="space-y-3">
            {auditEvents?.slice(0, 6).map((evt) => (
              <li
                key={evt.id}
                className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3"
              >
                <div className="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-[#4F7CFF]/15 flex items-center justify-center">
                  {evt.outcome === 'blocked' ? (
                    <ShieldAlert className="h-4 w-4 text-red-400" />
                  ) : evt.outcome === 'released' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : evt.outcome === 'locked' ? (
                    <Lock className="h-4 w-4 text-amber-400" />
                  ) : (
                    <FileCheck2 className="h-4 w-4 text-[#7BA0FF]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold truncate">{evt.action}</p>
                    <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                      {formatRelativeTime(evt.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                    {evt.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Glassmorphism Escrow Vault Cards + Dashed Add Action (Screenshot bottom section) */}
      <section className="gp-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Active Escrow Contracts</h2>
          <Link href="/escrows" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
            View all contracts →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {escrows?.slice(0, 4).map((escrow, i) => (
            <GlassCard
              key={escrow.id}
              badgeLabel={`${escrow.code} · ${escrow.currency}`}
              title={escrow.title}
              subtitle={truncateAddress(escrow.freelancerWallet)}
              footerRight={`${escrow.amount.toLocaleString()} ${escrow.currency}`}
              theme={resolveGlassTheme(i, escrow.cardTheme)}
              onClick={() => router.push(`/escrows/${escrow.id}`)}
            />
          ))}
        </div>

        <Link
          href="/escrows/new"
          className="gp-dashed-add w-full rounded-xl py-3.5 flex items-center justify-center gap-2 text-sm font-semibold text-[#7BA0FF]"
        >
          <Plus className="h-4 w-4" />
          Create New Escrow Contract
        </Link>
      </section>
    </AppShell>
  );
}
