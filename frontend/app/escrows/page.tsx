'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LayoutGrid, List, Plus, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { GlassCard, resolveGlassTheme } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CopyButton } from '@/components/ui/CopyButton';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useEscrows } from '@/hooks/useEscrows';
import { formatRelativeTime, truncateAddress } from '@/lib/utils';
import type { Escrow, EscrowStatus } from '@/types';

const STATUS_OPTIONS: Array<{ value: 'all' | EscrowStatus; label: string }> = [
  { value: 'all', label: 'All Statuses' },
  { value: 'locked', label: 'Locked (Open)' },
  { value: 'persistence_check', label: 'Persistence Check (50% Paid)' },
  { value: 'completed', label: 'Completed (100% Paid)' },
  { value: 'disputed', label: 'Blocked (Injection)' },
  { value: 'failed', label: 'Rejected' },
];

function EscrowsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const { t } = useAppState();
  const { data: escrows, isLoading, error, refetch } = useEscrows();

  const [query, setQuery] = useState(initialQ);
  const [statusFilter, setStatusFilter] = useState<'all' | EscrowStatus>('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const filtered = useMemo(() => {
    if (!escrows) return [];
    return escrows.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.clientWallet.toLowerCase().includes(q) ||
        item.freelancerWallet.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [escrows, statusFilter, query]);

  const columns: Column<Escrow>[] = [
    {
      key: 'title',
      header: 'Solana Escrow Bounty',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {row.code} · Keywords: {row.requiredKeywords.join(', ') || 'none'}
          </p>
        </div>
      ),
    },
    {
      key: 'counterparty',
      header: 'Worker / Client Wallet',
      render: (row) => {
        const targetAddr = row.freelancerWallet || row.clientWallet;
        return (
          <div className="flex items-center gap-1.5">
            <div>
              <p className="text-xs font-medium">
                {row.freelancerWallet ? 'Worker' : 'Client Vault'}
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                {truncateAddress(targetAddr)}
              </p>
            </div>
            <CopyButton value={targetAddr} label="Copied Solana address" />
          </div>
        );
      },
    },
    {
      key: 'amount',
      header: 'Reward / Split',
      sortValue: (row) => row.amount,
      render: (row) => (
        <div>
          <p className="font-bold tabular-nums">{row.amount} SOL</p>
          <p className="text-[11px] text-[var(--text-muted)]">50/50 · Solana Devnet</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (row) => row.status,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'updated',
      header: 'Updated',
      align: 'right',
      sortValue: (row) => new Date(row.updatedAt).getTime(),
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatRelativeTime(row.updatedAt)}
        </span>
      ),
    },
  ];

  return (
    <AppShell
      title={t.pages.escrowsTitle}
      subtitle={t.pages.escrowsSubtitle}
      actions={
        <Link
          href="/escrows/new"
          className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          {t.nav.createEscrow}
        </Link>
      }
    >
      <div className="gp-panel p-4 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by code, title, or Solana address..."
            className="gp-input w-full rounded-full pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | EscrowStatus)}
            aria-label="Filter by status"
            className="gp-input rounded-full px-4 py-2 text-sm"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'table' ? 'gp-brand-gradient' : 'text-[var(--text-secondary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'cards' ? 'gp-brand-gradient' : 'text-[var(--text-secondary)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          error={error ? (error as Error).message : null}
          onRetry={() => refetch()}
          onRowClick={(r) => router.push(`/escrows/${r.id}`)}
          emptyTitle="No matching escrows"
          emptyDescription="No live bounties match your filter. Create a new Solana escrow to get started."
        />
      ) : isLoading ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : !filtered.length ? (
        <EmptyState
          title="No matching escrows"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((escrow, idx) => (
            <div key={escrow.id} className="gp-panel gp-card-interactive p-4 space-y-3">
              <GlassCard
                badgeLabel={escrow.code}
                title={escrow.title}
                subtitle={truncateAddress(escrow.freelancerWallet || escrow.clientWallet)}
                footerRight={`${escrow.amount} SOL`}
                theme={resolveGlassTheme(idx, escrow.cardTheme)}
                onClick={() => router.push(`/escrows/${escrow.id}`)}
              />
              <div className="flex items-center justify-between pt-1">
                <StatusBadge status={escrow.status} />
                <Link
                  href={`/escrows/${escrow.id}`}
                  className="text-xs font-semibold text-[#16D94B] hover:underline"
                >
                  Open Vault →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default function EscrowsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--text-secondary)]">Loading escrows...</div>}>
      <EscrowsContent />
    </Suspense>
  );
}
