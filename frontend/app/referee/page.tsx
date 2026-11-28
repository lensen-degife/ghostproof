'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Bot,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useEscrows } from '@/hooks/useEscrows';
import { useRunVerification } from '@/hooks/useVerdict';
import { getErrorMessage } from '@/lib/utils';

const PIPELINE_STEPS = [
  '1. Live HTTP & TLS Fetch',
  '2. Anti-Prompt-Injection DOM Guard',
  '3. Deterministic Keyword & Hash Match',
  '4. Semantic LLM Evaluation + Voice Audit',
];

function RefereeCenterContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('escrowId') || 'esc_06';
  const { data: escrows } = useEscrows();
  const runVerification = useRunVerification();

  const [selectedId, setSelectedId] = useState(initialId);
  const [simulateInjection, setSimulateInjection] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const selectedEscrow = escrows?.find((e) => e.id === selectedId) || escrows?.[0];
  const verdict = selectedEscrow?.verdict;

  const handleRun = async () => {
    if (!selectedEscrow) return;
    setActiveStep(0);
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev !== null && prev < 3 ? prev + 1 : prev));
    }, 150);

    try {
      const res = await runVerification.mutateAsync({
        escrowId: selectedEscrow.id,
        simulateInjection,
      });
      clearInterval(interval);
      setActiveStep(4);
      if (res.decision === 'approved') {
        toast.success(`Verdict Approved (${res.confidenceScore}% confidence)`);
      } else {
        toast.warning('Fail-closed triggered: funds remain locked.');
      }
    } catch (err: unknown) {
      clearInterval(interval);
      setActiveStep(null);
      toast.error(getErrorMessage(err, 'Verification failed'));
    }
  };

  return (
    <AppShell
      title="Referee & Verification Center"
      subtitle="Inspect live verification pipelines, prompt-injection shields, confidence scores, and spoken verdicts."
    >
      {/* Controls */}
      <div className="gp-panel p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1 max-w-xl">
          <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
            Select Escrow to Verify / Inspect
          </label>
          <select
            value={selectedEscrow?.id || ''}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setActiveStep(null);
            }}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
          >
            {escrows?.map((esc) => (
              <option key={esc.id} value={esc.id}>
                {esc.code} — {esc.title} ({esc.status.replace('_', ' ')})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateInjection}
              onChange={(e) => setSimulateInjection(e.target.checked)}
              className="accent-amber-500"
            />
            Simulate Prompt-Injection Attack
          </label>

          <button
            type="button"
            onClick={handleRun}
            disabled={runVerification.isPending || !selectedEscrow}
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            {runVerification.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {runVerification.isPending ? 'Running Referee...' : 'Execute AI Verification'}
          </button>
        </div>
      </div>

      {/* Live Progress Steps */}
      <div className="gp-panel p-5 mb-6">
        <h2 className="text-sm font-bold mb-4 flex items-center gap-2">
          <Bot className="h-4 w-4 text-[#4F7CFF]" />
          Verification Pipeline Stages
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PIPELINE_STEPS.map((label, idx) => {
            const done = activeStep !== null ? idx < activeStep : Boolean(verdict);
            const running = activeStep === idx && runVerification.isPending;
            return (
              <div
                key={label}
                className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                  done
                    ? 'border-emerald-500/35 bg-emerald-500/10'
                    : running
                      ? 'border-[#4F7CFF] bg-[#4F7CFF]/15'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]'
                }`}
              >
                {running ? (
                  <Loader2 className="h-4 w-4 text-[#7BA0FF] animate-spin shrink-0" />
                ) : done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <span className="h-4 w-4 rounded-full border border-white/20 shrink-0" />
                )}
                <span className="text-xs font-semibold">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {verdict ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Checks + Anti-Injection */}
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
                    {chk.latencyMs !== undefined && chk.latencyMs > 0 && (
                      <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
                        {chk.latencyMs}ms
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Manipulation & Prompt-Injection Flag Box */}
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
                  Prompt-Injection & Manipulation Shield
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

          {/* Verdict + Spoken Audio Card */}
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

              {/* Confidence Gauge Bar */}
              <div className="gp-panel-elevated p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Confidence Score</span>
                  <span className="tabular-nums text-base font-bold">
                    {verdict.confidenceScore}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      verdict.confidenceScore >= 80
                        ? 'bg-emerald-400'
                        : verdict.confidenceScore >= 50
                          ? 'bg-amber-400'
                          : 'bg-red-500'
                    }`}
                    style={{ width: `${verdict.confidenceScore}%` }}
                  />
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Fail-Closed Threshold: 80% minimum required to unlock Tranche 1.
                </p>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {verdict.reasoning}
              </p>

              <VerdictPlayer
                transcript={verdict.transcript}
                audioUrl={verdict.audioUrl}
                label="Referee Spoken Verdict"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="gp-panel p-10 text-center space-y-3">
          <Bot className="h-10 w-10 text-[#4F7CFF] mx-auto" />
          <h3 className="text-lg font-bold">No Verdict Recorded Yet for {selectedEscrow?.code}</h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Click Execute AI Verification above to run live URL probing, anti-injection scanning, and generate a spoken verdict.
          </p>
        </div>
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
