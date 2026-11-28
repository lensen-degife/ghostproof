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
import { GlassCard, resolveGlassTheme } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/EmptyState';
import { useAppState } from '@/components/providers/AppProviders';
import { useAuditEvents } from '@/hooks/useAudit';
import { useCreateEscrow, useEscrows, useStats } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { useSolanaBalance } from '@/hooks/useTransactions';
import { formatRelativeTime, formatSol, getErrorMessage, truncateAddress } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { role } = useAppState();
  const { address } = useSolanaWallet();
  const { data: solBalance } = useSolanaBalance(address);
  const { data: stats } = useStats();
  const { data: escrows, isLoading: escrowsLoading, error: escrowsError, refetch } = useEscrows();
  const { data: auditEvents } = useAuditEvents();
  const createEscrow = useCreateEscrow();

  const [quickTitle, setQuickTitle] = useState('Developer SaaS Pricing & Docs Page');
  const [quickAmount, setQuickAmount] = useState('0.1');
  const [quickKeywords, setQuickKeywords] = useState('pricing, docs');

  const recentVerdicts = escrows?.filter((e) => e.verdict).slice(0, 3) ?? [];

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
      toast.success(`Created ${created.code} (${rewardSol} SOL) on Solana Devnet`);
      router.push(`/escrows/${created.id}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to create escrow'));
    }
  };

  return (
    <AppShell
      title="Dashboard"
      subtitle={`Live Solana Devnet escrow overview, AI referee verdicts, and ElevenLabs voice audits (${role} mode).`}
      actions={
        role === 'client' ? (
          <Link
            href="/escrows/new"
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            New Solana Escrow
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
      {/* Top 4 Stat Cards with Accent Bars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Connected Wallet Balance"
          value={address ? formatSol(solBalance ?? 0) : 'Not Connected'}
          subLabel="Network"
          subValue="Solana Devnet"
          accentColor="#F97316"
        />
        <StatCard
          label="Locked in Escrow"
          value={formatSol(stats?.totalSolLocked ?? 0)}
          subLabel="Active Bounties"
          subValue={`${stats?.totalEscrows ?? escrows?.length ?? 0} Vaults`}
          accentColor="#4F7CFF"
        />
        <StatCard
          label="Released Payouts"
          value={formatSol(stats?.totalSolReleased ?? 0)}
          subLabel="Verified Submissions"
          subValue={`${stats?.verifiedSubmissions ?? 0} Paid`}
          accentColor="#22C55E"
          delta="On-chain Memo"
          deltaTone="positive"
        />
        <StatCard
          label="Blocked Injections / Pending"
          value={`${stats?.blockedInjections ?? 0} / ${stats?.pendingRechecks ?? 0}`}
          subLabel="Fail-Closed Guard"
          subValue="Active"
          accentColor="#06B6D4"
        />
      </section>

      {/* Quick-Create Escrow + Live Escrows Sparkline Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        <form onSubmit={handleQuickCreate} className="xl:col-span-4 gp-panel p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Quick Escrow</h2>
            <span className="text-xs font-semibold text-[#7BA0FF]">Solana Devnet</span>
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
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#4F7CFF]"
              />
            </div>

            <div className="relative space-y-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 flex items-center justify-between gap-2">
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                  aria-label="Reward in SOL"
                  className="w-full bg-transparent text-lg font-bold tabular-nums focus:outline-none"
                />
                <span className="rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs font-bold text-[#7BA0FF]">
                  SOL
                </span>
              </div>

              <div className="flex justify-center -my-3 relative z-10">
                <span className="h-8 w-8 rounded-full bg-[#4F7CFF] text-white flex items-center justify-center shadow-lg">
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">50% Tranche 1 / 50% Persistence</p>
                  <p className="text-sm font-bold tabular-nums">
                    {((Number(quickAmount) || 0) / 2).toFixed(3)} /{' '}
                    {((Number(quickAmount) || 0) / 2).toFixed(3)} SOL
                  </p>
                </div>
                <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs font-semibold text-[#7BA0FF]">
                  50/50
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[var(--text-muted)] block mb-1">
                Required Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={quickKeywords}
                onChange={(e) => setQuickKeywords(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs focus:outline-none focus:border-[#4F7CFF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={createEscrow.isPending}
            className="w-full gp-btn-primary rounded-xl py-3 text-sm font-bold"
          >
            {createEscrow.isPending ? 'Creating Bounty...' : `Create ${quickAmount || 0} SOL Escrow`}
          </button>
        </form>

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
                    value={`${escrow.amount} SOL`}
                    deltaPercent={escrow.deltaPercent}
                    data={escrow.sparkline}
                    metaLeftLabel="Locked"
                    metaLeftValue={`${escrow.lockedAmount} SOL`}
                    metaRightLabel="Released"
                    metaRightValue={`${escrow.releasedAmount} SOL`}
                    watermarkIcon={Icons[idx % Icons.length]}
                    onClick={() => router.push(`/escrows/${escrow.id}`)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Grid: Recent Referee Verdicts + Live Audit Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="lg:col-span-7 gp-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recent AI Referee Verdicts</h2>
            <Link href="/referee" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
              Open Referee Center →
            </Link>
          </div>

          {recentVerdicts.length ? (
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
          ) : (
            <div className="gp-panel-elevated p-6 text-center space-y-2">
              <p className="text-sm font-semibold">No submissions verified yet</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Submit a live deliverable URL to run Firecrawl + Gemini + ElevenLabs and see spoken verdicts here.
              </p>
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7BA0FF] hover:underline"
              >
                Submit a deliverable now →
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 gp-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Live Audit Feed</h2>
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

      {/* Glassmorphism Escrow Vault Cards */}
      <section className="gp-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Active Solana Escrow Bounties</h2>
          <Link href="/escrows" className="text-xs font-semibold text-[#7BA0FF] hover:underline">
            View all escrows →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {escrows?.slice(0, 4).map((escrow, i) => (
            <GlassCard
              key={escrow.id}
              badgeLabel={`${escrow.code} · SOL`}
              title={escrow.title}
              subtitle={truncateAddress(escrow.freelancerWallet || escrow.clientWallet)}
              footerRight={`${escrow.amount} SOL`}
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
          Create New Solana Devnet Escrow
        </Link>
      </section>
    </AppShell>
  );
}
