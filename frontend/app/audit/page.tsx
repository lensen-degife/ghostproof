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
            <p className="text-[11px] font-mono text-[#7BEA5A] mt-0.5">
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
          released: 'border border-[#7BEA5A]/45 bg-[#7BEA5A]/10 text-[#7BEA5A]',
          verified: 'border border-[#7BEA5A]/45 bg-[#7BEA5A]/10 text-[#7BEA5A]',
          locked: 'border border-[#F5B83D]/45 bg-[#F5B83D]/10 text-[#F5B83D]',
          blocked: 'border border-[#FF5C5C]/45 bg-[#FF5C5C]/10 text-[#FF5C5C]',
          flagged: 'border border-[#FF5C5C]/45 bg-[#FF5C5C]/10 text-[#FF5C5C]',
          info: 'border border-[#2DD4BF]/45 bg-[#2DD4BF]/10 text-[#2DD4BF]',
        };
        return (
          <span className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${colors[row.outcome]}`}>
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
          className="gp-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
        >
          <Volume2 className="h-3.5 w-3.5 text-[#7BEA5A]" />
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
          className="gp-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
        >
          <Download className="h-4 w-4 text-[#7BEA5A]" />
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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search audit events, escrows, actors..."
            className="gp-input w-full rounded-full pl-9 pr-4 py-2 text-sm"
          />
        </div>

        <select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value as 'all' | AuditEvent['outcome'])}
          aria-label="Filter audit outcome"
          className="gp-input rounded-full px-4 py-2 text-sm"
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
        renderExpandedRow={(row) => (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1 max-w-2xl">
              <p className="font-semibold text-[var(--text-primary)]">
                Full Audit Detail · {row.escrowTitle}
              </p>
              <p className="text-[var(--text-secondary)]">{row.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => setListeningEvent(row)}
              className="gp-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Play Spoken Audit
            </button>
          </div>
        )}
      />
    </AppShell>
  );
}
