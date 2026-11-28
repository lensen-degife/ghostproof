'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LayoutGrid, List, Plus, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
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
  { value: 'draft', label: 'Draft' },
  { value: 'locked', label: 'Locked' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'verifying', label: 'Verifying' },
  { value: 'partially_released', label: 'Partially Released' },
  { value: 'persistence_check', label: 'Persistence Check' },
  { value: 'completed', label: 'Completed' },
  { value: 'disputed', label: 'Disputed' },
  { value: 'failed', label: 'Failed' },
];

function EscrowsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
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
        item.freelancerName.toLowerCase().includes(q) ||
        item.freelancerWallet.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [escrows, statusFilter, query]);

  const columns: Column<Escrow>[] = [
    {
      key: 'title',
      header: 'Escrow Contract',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {row.code} · {row.verificationMethod.toUpperCase()} Check
          </p>
        </div>
      ),
    },
    {
      key: 'counterparty',
      header: 'Freelancer',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <div>
            <p className="text-xs font-medium">{row.freelancerName}</p>
            <p className="text-[11px] font-mono text-[var(--text-muted)]">
              {truncateAddress(row.freelancerWallet)}
            </p>
          </div>
          <CopyButton value={row.freelancerWallet} label="Copied wallet address" />
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount / Split',
      render: (row) => (
        <div>
          <p className="font-bold tabular-nums">
            {row.amount.toLocaleString()} {row.currency}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {row.releaseSplitFirst}/{row.releaseSplitSecond} · {row.persistencePeriodHours}h SLA
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'updated',
      header: 'Updated',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatRelativeTime(row.updatedAt)}
        </span>
      ),
    },
  ];

  return (
    <AppShell
      title="Escrows"
      subtitle="Inspect all active, verifying, persistence-monitored, and settled escrow vaults."
      actions={
        <Link
          href="/escrows/new"
          className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Create Escrow
        </Link>
      }
    >
      {/* Filters Toolbar */}
      <div className="gp-panel p-4 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by code, title, freelancer, or wallet..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#4F7CFF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | EscrowStatus)}
            aria-label="Filter by status"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm focus:outline-none focus:border-[#4F7CFF]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'table' ? 'bg-[#4F7CFF] text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                viewMode === 'cards' ? 'bg-[#4F7CFF] text-white' : 'text-[var(--text-secondary)]'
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
          emptyDescription="No escrows match your active filter. Create a new escrow or reset filters."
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
            <div key={escrow.id} className="gp-panel p-4 space-y-3">
              <GlassCard
                badgeLabel={escrow.code}
                title={escrow.title}
                subtitle={truncateAddress(escrow.freelancerWallet)}
                footerRight={`${escrow.amount.toLocaleString()} ${escrow.currency}`}
                theme={resolveGlassTheme(idx, escrow.cardTheme)}
                onClick={() => router.push(`/escrows/${escrow.id}`)}
              />
              <div className="flex items-center justify-between pt-1">
                <StatusBadge status={escrow.status} />
                <Link
                  href={`/escrows/${escrow.id}`}
                  className="text-xs font-semibold text-[#7BA0FF] hover:underline"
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
