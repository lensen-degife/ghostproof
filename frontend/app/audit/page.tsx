'use client';

import { useMemo, useState } from 'react';
import { Download, Search, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useAuditEvents } from '@/hooks/useAudit';
import { exportToCsv, formatDateTime, truncateAddress } from '@/lib/utils';
import type { AuditEvent } from '@/types';

export default function AuditPage() {
  const { data: events, isLoading, error, refetch } = useAuditEvents();
  const [query, setQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | AuditEvent['outcome']>('all');
  const [listeningEvent, setListeningEvent] = useState<AuditEvent | null>(null);

  const filtered = useMemo(() => {
    if (!events) return [];
    return events.filter((e) => {
      const matchesOutcome = outcomeFilter === 'all' || e.outcome === outcomeFilter;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        e.escrowTitle.toLowerCase().includes(q) ||
        e.action.toLowerCase().includes(q) ||
        e.detail.toLowerCase().includes(q) ||
        e.actor.toLowerCase().includes(q);
      return matchesOutcome && matchesQ;
    });
  }, [events, outcomeFilter, query]);

  const handleExport = () => {
    if (!filtered.length) return;
    exportToCsv(
      filtered.map((e) => ({
        id: e.id,
        timestamp: e.timestamp,
        actor: e.actor,
        escrow: e.escrowTitle,
        action: e.action,
        outcome: e.outcome,
        confidence: e.confidence ?? '',
        txHash: e.txHash ?? '',
        detail: e.detail,
      })),
      'ghostproof-audit-log.csv'
    );
    toast.success(`Exported ${filtered.length} audit events to CSV`);
  };

  const columns: Column<AuditEvent>[] = [
    {
      key: 'timestamp',
      header: 'Time',
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
          {formatDateTime(row.timestamp)}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Actor & Escrow',
      render: (row) => (
        <div>
          <p className="text-xs font-bold">{row.actor}</p>
          <p className="text-xs text-[var(--text-muted)]">{row.escrowTitle}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action & Detail',
      render: (row) => (
        <div>
          <p className="text-sm font-semibold">{row.action}</p>
          <p className="text-xs text-[var(--text-secondary)] max-w-md">{row.detail}</p>
          {row.txHash && (
            <p className="text-[11px] font-mono text-[#7BA0FF] mt-0.5">
              Tx: {truncateAddress(row.txHash)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (row) => {
        const colors: Record<AuditEvent['outcome'], string> = {
          released: 'bg-emerald-500/15 text-emerald-400',
          verified: 'bg-emerald-500/15 text-emerald-300',
          locked: 'bg-amber-500/15 text-amber-400',
          blocked: 'bg-red-500/15 text-red-400',
          flagged: 'bg-rose-500/15 text-rose-400',
          info: 'bg-[#4F7CFF]/15 text-[#7BA0FF]',
        };
        return (
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${colors[row.outcome]}`}>
            {row.outcome}
          </span>
        );
      },
    },
    {
      key: 'listen',
      header: 'Spoken Audit',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setListeningEvent(row);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/15 px-3 py-1.5 text-xs font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/25"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Listen
        </button>
      ),
    },
  ];

  return (
    <AppShell
      title="Audit Log"
      subtitle="Cryptographic and spoken audit log of every AI referee check, injection block, and payout."
      actions={
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold hover:border-[#4F7CFF]/50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      }
    >
      {listeningEvent && (
        <div className="mb-5">
          <VerdictPlayer
            label={`Spoken Audit · ${listeningEvent.action}`}
            transcript={listeningEvent.transcript}
            audioUrl={listeningEvent.audioUrl}
          />
        </div>
      )}

      <div className="gp-panel p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search audit events, escrows, actors..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#4F7CFF]"
          />
        </div>

        <select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value as 'all' | AuditEvent['outcome'])}
          aria-label="Filter audit outcome"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm focus:outline-none focus:border-[#4F7CFF]"
        >
          <option value="all">All Outcomes</option>
          <option value="released">Released</option>
          <option value="verified">Verified</option>
          <option value="locked">Locked</option>
          <option value="blocked">Blocked (Injection)</option>
          <option value="flagged">Flagged</option>
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        loading={isLoading}
        error={error ? (error as Error).message : null}
        onRetry={() => refetch()}
      />
    </AppShell>
  );
}
