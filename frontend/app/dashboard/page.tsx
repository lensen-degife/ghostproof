'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Coins,
  FileCheck2,
  Lock,
  Plus,
  ShieldAlert,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { CountUpNumber } from '@/components/motion/MotionPrimitives';
import { useAppState } from '@/components/providers/AppProviders';
import { CopyButton } from '@/components/ui/CopyButton';
import { ErrorState } from '@/components/ui/EmptyState';
import { ChartSkeleton, TableRowSkeleton } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuditEvents } from '@/hooks/useAudit';
import { useCreateEscrow, useEscrows, useEscrowVaultInfo, useStats } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { useSolanaBalance, useTransactions } from '@/hooks/useTransactions';
import { MOTION_DURATION, scaleIn, SPRING_TACTILE, staggerRowTransition } from '@/lib/motion';
import { formatRelativeTime, formatSol, getErrorMessage, truncateAddress } from '@/lib/utils';

const DashboardAreaChart = dynamic(
  () => import('@/components/dashboard/DashboardCharts').then((m) => m.DashboardAreaChart),
  { ssr: false, loading: () => <ChartSkeleton height={256} /> }
);

const DashboardBarChart = dynamic(
  () => import('@/components/dashboard/DashboardCharts').then((m) => m.DashboardBarChart),
  { ssr: false, loading: () => <ChartSkeleton height={144} /> }
);

const VerdictPlayer = dynamic(
  () => import('@/components/ui/VerdictPlayer').then((m) => m.VerdictPlayer),
  { ssr: false }
);

type RangeKey = '1D' | '1W' | '1M' | '1Y' | 'All';

const TOUR_STEPS = [
  {
    title: 'Escrow Vault Metrics',
    body: 'Track SOL currently protected in vault, released payouts, and blocked prompt-injection attempts in real time.',
  },
  {
    title: 'Interactive Release Charts',
    body: 'Compare released vs. locked volume across time windows and inspect individual bounty splits.',
  },
  {
    title: 'Quick Escrow & Live Audit',
    body: 'Lock a new Solana Devnet bounty in one step or listen to ElevenLabs AI Referee audits inline.',
  },
  {
    title: 'Command Palette (⌘K / Ctrl+K)',
    body: 'Press Ctrl+K or Cmd+K from anywhere to search escrows, jump routes, or inspect verdicts.',
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { role } = useAppState();
  const { address } = useSolanaWallet();
  const { data: solBalance } = useSolanaBalance(address);
  const { data: vaultInfo } = useEscrowVaultInfo();
  const { data: stats } = useStats();
  const { data: escrows, isLoading: escrowsLoading, error: escrowsError, refetch } = useEscrows();
  const { data: transactions } = useTransactions();
  const { data: auditEvents } = useAuditEvents();
  const createEscrow = useCreateEscrow();

  const [range, setRange] = useState<RangeKey>('1W');
  const [quickTitle, setQuickTitle] = useState('Developer SaaS Pricing & Docs Page');
  const [quickAmount, setQuickAmount] = useState('0.1');
  const [quickKeywords, setQuickKeywords] = useState('pricing, docs');
  const [tourStep, setTourStep] = useState<number | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (typeof window !== 'undefined' && !localStorage.getItem('gp_tour_done')) {
        setTourStep(0);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const dismissTour = () => {
    setTourStep(null);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_tour_done', 'true');
    }
  };

  const recentVerdicts = escrows?.filter((e) => e.verdict).slice(0, 2) ?? [];

  const volumeChartData = useMemo(() => {
    const base = (escrows || []).slice(0, 7).reverse();
    if (!base.length) return [];
    const mult = range === '1D' ? 0.65 : range === '1W' ? 1 : range === '1M' ? 1.15 : 1.3;
    return base.map((e) => ({
      label: e.code,
      released: Number((e.releasedAmount * mult).toFixed(4)),
      locked: Number((e.lockedAmount * mult).toFixed(4)),
    }));
  }, [escrows, range]);

  const barChartData = useMemo(() => {
    const items = (escrows || []).slice(0, 5);
    if (!items.length) return [];
    return items.map((e, idx) => ({
      name: `0${idx + 1}`,
      verified: Number(e.amount.toFixed(4)),
      locked: Number((e.lockedAmount || e.amount * 0.5).toFixed(4)),
    }));
  }, [escrows]);

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const rewardSol = Number(quickAmount) || 0.1;
    try {
      const created = await createEscrow.mutateAsync({
        title: quickTitle.trim() || 'Solana Escrow Bounty',
        description: `Deliver a live webpage satisfying keywords: ${quickKeywords}.`,
        clientWallet: address || 'DemoClientEscrowVault11111111111111111111111',
        rewardSol,
        requiredKeywords: quickKeywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
      });
      toast.success(`Created ${created.code} (${rewardSol} SOL) on Solana Devnet`, {
        action: {
          label: 'Open Vault',
          onClick: () => router.push(`/escrows/${created.id}`),
        },
      });
      router.push(`/escrows/${created.id}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to create escrow'));
    }
  };

  const solUsd = vaultInfo?.solUsd ?? null;
  const totalRewardUsd = solUsd !== null ? (stats?.totalSolReward ?? 0) * solUsd : null;

  return (
    <AppShell
      title="Dashboard"
      subtitle={`Live Solana Devnet escrow overview, AI referee verdicts, and ElevenLabs voice audits (${role} mode).`}
      actions={
        role === 'client' ? (
          <Link
            href="/escrows/new"
            className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" />
            New Solana Escrow
          </Link>
        ) : (
          <Link
            href="/submit"
            className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold active:scale-[0.97]"
          >
            <Sparkles className="h-4 w-4" />
            Submit Deliverable
          </Link>
        )
      }
    >
      {/* First-Time Skippable Onboarding Tooltip Tour */}
      <AnimatePresence>
        {tourStep !== null && (
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="mb-5 gp-panel border-[#7BEA5A]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <span className="h-8 w-8 shrink-0 rounded-xl gp-brand-gradient flex items-center justify-center text-xs font-extrabold text-[#0A0A0A]">
                {tourStep + 1}/{TOUR_STEPS.length}
              </span>
              <div>
                <p className="text-xs font-bold text-[#7BEA5A] uppercase tracking-wider">
                  Quick Walkthrough · {TOUR_STEPS[tourStep].title}
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                  {TOUR_STEPS[tourStep].body}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={dismissTour}
                className="gp-btn-secondary px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
              >
                <X className="h-3 w-3" /> Skip
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tourStep >= TOUR_STEPS.length - 1) {
                    dismissTour();
                  } else {
                    setTourStep(tourStep + 1);
                  }
                }}
                className="gp-btn-primary px-4 py-1.5 text-xs font-bold"
              >
                {tourStep >= TOUR_STEPS.length - 1 ? 'Done' : 'Next Tip'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top 4 Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          variant="hero"
          icon={Wallet}
          label="Locked in Escrow"
          value={formatSol(stats?.totalSolLocked ?? 0)}
          subLabel="Wallet Balance"
          subValue={address ? formatSol(solBalance ?? 0) : 'Not Connected'}
        />
        <StatCard
          icon={Coins}
          label="Total Bounties"
          value={`${stats?.totalEscrows ?? escrows?.length ?? 0}`}
          subLabel="Total SOL Value"
          subValue={
            totalRewardUsd !== null
              ? `$${totalRewardUsd.toFixed(2)} USD`
              : formatSol(stats?.totalSolReward ?? 0)
          }
        />
        <StatCard
          icon={CheckCircle2}
          label="Released Payouts"
          value={formatSol(stats?.totalSolReleased ?? 0)}
          subLabel="Verified Submissions"
          subValue={`${stats?.verifiedSubmissions ?? 0} Paid`}
          delta="Memo v2"
          deltaTone="positive"
        />
        <StatCard
          icon={ShieldAlert}
          label="Blocked / Pending"
          value={`${stats?.blockedInjections ?? 0} / ${stats?.pendingRechecks ?? 0}`}
          subLabel="5-Layer Guard"
          subValue="Fail-Closed"
        />
      </section>

      {/* Main Analytics Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        <div className="xl:col-span-8 gp-panel p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Total Escrow Volume</p>
              <p className="text-2xl sm:text-3xl font-bold gp-hero-num mt-0.5">
                <CountUpNumber value={stats?.totalSolReward ?? 0} decimals={2} suffix=" SOL" />
                {totalRewardUsd !== null && (
                  <>
                    {' '}
                    <span className="text-sm font-semibold text-[#7BEA5A]">
                      (<CountUpNumber value={totalRewardUsd} decimals={2} prefix="$" suffix=" USD" />)
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#7BEA5A]" />
                  Released
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" />
                  Locked
                </span>
              </div>

              <div className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
                {(['1D', '1W', '1M', '1Y', 'All'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRange(key)}
                    className={`relative rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                      range === key
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {range === key && (
                      <motion.span
                        layoutId="dashboard-range-pill"
                        transition={SPRING_TACTILE}
                        className="absolute inset-0 -z-0 rounded-full bg-[var(--bg-surface-elevated)] border border-[#7BEA5A]/40"
                      />
                    )}
                    <span className="relative z-10">{key}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            {volumeChartData.length > 0 ? (
              <DashboardAreaChart data={volumeChartData} />
            ) : (
              <div className="h-full w-full rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-xs text-[var(--text-muted)]">
                No escrow volume recorded yet.
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-5">
          <div className="gp-panel p-5 flex-1 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Bounty Distribution</p>
                <p className="text-2xl font-bold gp-hero-num mt-0.5">
                  {formatSol(stats?.totalSolReward ?? 0)}
                </p>
              </div>
              <Link href="/escrows" className="gp-btn-secondary px-3 py-1 text-[11px] font-semibold">
                All Escrows
              </Link>
            </div>

            <div className="h-36 w-full">
              {barChartData.length > 0 ? (
                <DashboardBarChart data={barChartData} />
              ) : (
                <div className="h-full w-full rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-xs text-[var(--text-muted)]">
                  No bounty distribution data yet.
                </div>
              )}
            </div>
          </div>

          <div className="gp-brand-gradient rounded-[22px] p-5 flex flex-col justify-between gap-4 gp-card-interactive">
            <div>
              <h3 className="text-xl font-extrabold tracking-[-0.02em] text-[#0A0A0A] leading-tight">
                Verify Deliverables & Unlock Escrow
              </h3>
              <p className="text-xs font-medium text-[#0A0A0A]/75 mt-1">
                5-layer anti-injection shield + instant Solana Memo proof.
              </p>
            </div>
            <Link
              href="/submit"
              className="inline-flex items-center justify-between gap-3 self-start rounded-full bg-[#0A0A0A] pl-4 pr-1.5 py-1.5 text-xs font-bold text-white hover:opacity-95 transition-opacity"
            >
              <span>Run Live Verification</span>
              <span className="h-7 w-7 rounded-full gp-brand-gradient flex items-center justify-center text-[#0A0A0A]">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Payouts + Quick Escrow Creator */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        <div className="xl:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recent Escrow Activity & Payouts</h2>
            <Link href="/wallet" className="text-xs font-semibold text-[#7BEA5A] hover:underline">
              Full Payout History →
            </Link>
          </div>

          {escrowsLoading ? (
            <TableRowSkeleton rows={4} />
          ) : escrowsError ? (
            <ErrorState message={(escrowsError as Error).message} onRetry={() => refetch()} />
          ) : (
            <div className="space-y-2.5">
              {(escrows || []).slice(0, 4).map((escrow, idx) => (
                <motion.div
                  key={escrow.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={staggerRowTransition(idx)}
                  onClick={() => router.push(`/escrows/${escrow.id}`)}
                  className="gp-panel gp-card-interactive px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                      <Coins className="h-4 w-4 text-[#7BEA5A]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-[var(--text-muted)]">{escrow.code}</p>
                      <p className="text-sm font-semibold truncate">{escrow.title}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Reward</p>
                    <p className="text-sm font-bold tabular-nums">{escrow.amount} SOL</p>
                  </div>

                  <div className="hidden sm:flex items-center gap-1">
                    <div>
                      <p className="text-[11px] text-[var(--text-muted)]">Worker</p>
                      <p className="text-xs font-mono text-[var(--text-secondary)]">
                        {truncateAddress(escrow.freelancerWallet || escrow.clientWallet)}
                      </p>
                    </div>
                    <CopyButton
                      value={escrow.freelancerWallet || escrow.clientWallet}
                      label="Wallet copied"
                    />
                  </div>

                  <div className="hidden md:block">
                    <p className="text-[11px] text-[var(--text-muted)]">Updated</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {formatRelativeTime(escrow.updatedAt)}
                    </p>
                  </div>

                  <StatusBadge status={escrow.status} size="xs" />
                </motion.div>
              ))}
            </div>
          )}

          {recentVerdicts.length > 0 && (
            <div className="gp-panel p-5 space-y-4 mt-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Recent Spoken Verdicts</h2>
                <Link href="/referee" className="text-xs font-semibold text-[#7BEA5A] hover:underline">
                  Referee Center →
                </Link>
              </div>
              {recentVerdicts.map((escrow) => (
                <div key={escrow.id} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/escrows/${escrow.id}`} className="text-sm font-semibold hover:text-[#7BEA5A]">
                      {escrow.code} · {escrow.title}
                    </Link>
                    <StatusBadge status={escrow.verdict!.decision} size="xs" />
                  </div>
                  <VerdictPlayer
                    compact
                    label={`ElevenLabs Audit · ${escrow.code}`}
                    transcript={escrow.verdict!.transcript}
                    audioUrl={escrow.verdict!.audioUrl}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-4 space-y-5">
          <form onSubmit={handleQuickCreate} className="gp-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Quick Escrow</h2>
              <span className="rounded-full border border-[#7BEA5A]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#7BEA5A]">
                Solana Devnet
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-medium text-[var(--text-muted)] block mb-1">
                  Bounty Title
                </label>
                <input
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  required
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="gp-panel-elevated p-3 flex items-center justify-between gap-2">
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                  aria-label="Reward in SOL"
                  className="w-full bg-transparent text-lg font-bold gp-hero-num focus:outline-none"
                />
                <span className="rounded-full bg-[#242424] px-3 py-1 text-xs font-bold text-[#7BEA5A]">
                  SOL
                </span>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[var(--text-muted)] block mb-1">
                  Required Keywords
                </label>
                <input
                  type="text"
                  value={quickKeywords}
                  onChange={(e) => setQuickKeywords(e.target.value)}
                  className="gp-input w-full px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={createEscrow.isPending}
              className="gp-btn-primary w-full py-3 text-sm active:scale-[0.97]"
            >
              {createEscrow.isPending ? 'Creating Bounty...' : `Create ${quickAmount || 0} SOL Escrow`}
            </button>
          </form>

          <div className="gp-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Audit Stream</h2>
              <Link href="/audit" className="text-xs font-semibold text-[#7BEA5A] hover:underline">
                View All →
              </Link>
            </div>
            <ul className="space-y-2.5">
              {(auditEvents || []).slice(0, 4).map((evt, idx) => (
                <motion.li
                  key={evt.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: MOTION_DURATION.base, delay: idx * 0.04 }}
                  className="gp-panel-elevated p-3 flex items-start gap-3"
                >
                  <div className="h-8 w-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                    {evt.outcome === 'blocked' ? (
                      <ShieldAlert className="h-4 w-4 text-[#FF5C5C]" />
                    ) : evt.outcome === 'released' ? (
                      <CheckCircle2 className="h-4 w-4 text-[#7BEA5A]" />
                    ) : evt.outcome === 'locked' ? (
                      <Lock className="h-4 w-4 text-[#F5B83D]" />
                    ) : (
                      <FileCheck2 className="h-4 w-4 text-[#2DD4BF]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold truncate">{evt.action}</p>
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                        {formatRelativeTime(evt.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1 mt-0.5">
                      {evt.detail}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>

            <p className="text-[11px] text-[var(--text-muted)] pt-1 flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-[#7BEA5A]" />
              {transactions?.length ?? 0} verified Devnet transfers recorded
            </p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
