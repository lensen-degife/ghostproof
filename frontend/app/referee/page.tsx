'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useEscrows } from '@/hooks/useEscrows';
import { solanaExplorerTxUrl, truncateAddress } from '@/lib/utils';

const PIPELINE_STEPS = [
  '1. Live Firecrawl Scrape',
  '2. Anti-Prompt-Injection Guard',
  '3. Deterministic Keyword Match',
  '4. Gemini Verdict + ElevenLabs Voice',
];

function RefereeCenterContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('escrowId') || '';
  const { data: escrows } = useEscrows();
  const [selectedId, setSelectedId] = useState(initialId);

  useEffect(() => {
    if (!selectedId && escrows?.length) {
      const withVerdict = escrows.find((e) => e.verdict) || escrows[0];
      const id = requestAnimationFrame(() => setSelectedId(withVerdict.id));
      return () => cancelAnimationFrame(id);
    }
  }, [selectedId, escrows]);

  const selectedEscrow = escrows?.find((e) => e.id === selectedId) || escrows?.[0];
  const verdict = selectedEscrow?.verdict;

  return (
    <AppShell
      title="Referee & Verification Center"
      subtitle="Inspect live Firecrawl scrapes, anti-prompt-injection shields, Gemini reasoning, and ElevenLabs voice verdicts."
    >
      <div className="gp-panel p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1 max-w-xl">
          <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
            Select Bounty Verdict to Inspect
          </label>
          <select
            value={selectedEscrow?.id || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
          >
            {escrows?.map((esc) => (
              <option key={esc.id} value={esc.id}>
                {esc.code} — {esc.title} ({esc.status.replace('_', ' ')})
              </option>
            ))}
          </select>
        </div>

        <a
          href={selectedEscrow ? `/escrows/${selectedEscrow.id}/submit` : '/submit'}
          className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
        >
          Run New Live Submission
        </a>
      </div>

      {/* Pipeline Stages */}
      <div className="gp-panel p-5 mb-6">
        <h2 className="text-sm font-bold mb-4 flex items-center gap-2">
          <Bot className="h-4 w-4 text-[#4F7CFF]" />
          Verification Pipeline Stages
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PIPELINE_STEPS.map((label) => (
            <div
              key={label}
              className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                verdict
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]'
              }`}
            >
              {verdict ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              ) : (
                <span className="h-4 w-4 rounded-full border border-white/20 shrink-0" />
              )}
              <span className="text-xs font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {verdict ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 space-y-5">
            <div className="gp-panel p-6 space-y-4">
              <h3 className="text-base font-bold">Deterministic & Semantic Checks</h3>
              <div className="space-y-3">
                {verdict.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className="gp-panel-elevated p-4 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      {chk.status === 'passed' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                      ) : chk.status === 'warning' ? (
                        <ShieldAlert className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-semibold">{chk.name}</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{chk.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Prompt-Injection Guard */}
            <div
              className={`gp-panel p-6 space-y-3 ${
                verdict.injectionFlag.detected ? 'border-red-500/40' : 'border-emerald-500/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold flex items-center gap-2">
                  {verdict.injectionFlag.detected ? (
                    <ShieldAlert className="h-5 w-5 text-red-400" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  )}
                  Anti-Prompt-Injection Shield
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                    verdict.injectionFlag.detected
                      ? 'bg-red-500/20 text-red-300'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {verdict.injectionFlag.severity}
                </span>
              </div>

              <p className="text-sm text-[var(--text-secondary)]">
                {verdict.injectionFlag.actionTaken}
              </p>

              {verdict.injectionFlag.snippet && (
                <pre className="rounded-xl bg-black/40 border border-red-500/30 p-3 text-xs font-mono text-red-300 overflow-x-auto">
                  {verdict.injectionFlag.snippet}
                </pre>
              )}
            </div>
          </div>

          <div className="xl:col-span-5">
            <div className="gp-panel p-6 space-y-5">
              <AccentBar
                color={
                  verdict.decision === 'approved'
                    ? '#22C55E'
                    : verdict.decision === 'held'
                      ? '#F59E0B'
                      : '#EF4444'
                }
              />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--text-muted)] uppercase font-semibold">
                    Final Referee Verdict
                  </p>
                  <h3 className="text-lg font-bold mt-0.5">{verdict.escrowTitle}</h3>
                </div>
                <StatusBadge status={verdict.decision} />
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {verdict.reasoning}
              </p>

              {verdict.evidenceQuotes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase text-[var(--text-muted)]">
                    Evidence Quotes
                  </p>
                  {verdict.evidenceQuotes.map((q, i) => (
                    <blockquote
                      key={i}
                      className="rounded-xl border-l-2 border-[#4F7CFF] bg-white/[0.03] px-3 py-2 text-xs font-mono text-[var(--text-secondary)]"
                    >
                      {q}
                    </blockquote>
                  ))}
                </div>
              )}

              {selectedEscrow?.tranche1Tx && (
                <a
                  href={solanaExplorerTxUrl(selectedEscrow.tranche1Tx)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#7BA0FF] hover:underline"
                >
                  Solana Devnet Tranche 1: {truncateAddress(selectedEscrow.tranche1Tx)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}

              <VerdictPlayer
                transcript={verdict.transcript}
                audioUrl={verdict.audioUrl}
                label="ElevenLabs Spoken Verdict"
              />
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          title={`No Verdict Yet for ${selectedEscrow?.code || 'Selected Bounty'}`}
          description="Submit a live deliverable URL to run Firecrawl + Anti-Injection + Gemini + ElevenLabs."
          icon={Bot}
        />
      )}
    </AppShell>
  );
}

export default function RefereePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--text-secondary)]">Loading Referee Center...</div>}>
      <RefereeCenterContent />
    </Suspense>
  );
}
