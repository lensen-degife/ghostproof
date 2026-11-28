'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { BorderlessSavingsCard } from '@/components/ui/BorderlessSavingsCard';
import { DefenseMatrixCard } from '@/components/ui/DefenseMatrixCard';
import { RubricMatrixCard } from '@/components/ui/RubricMatrixCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { VerifyProofButton } from '@/components/ui/VerifyProofButton';
import { useEscrows, useSubmitAndVerify } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import {
  getCleanDemoUrl,
  getCloakedDemoUrl,
  getPoisonedBase64DemoUrl,
  getPoisonedDemoUrl,
  getPoisonedUnicodeDemoUrl,
} from '@/lib/api';
import {
  getErrorMessage,
  isValidSolanaAddress,
  solanaExplorerTxUrl,
  truncateAddress,
} from '@/lib/utils';
import type { SubmissionRecord } from '@/types';

export function SubmitDeliverableView({ preselectedId }: { preselectedId?: string }) {
  const { data: escrows } = useEscrows();
  const submitAndVerify = useSubmitAndVerify();
  const { address, openLoginModal } = useSolanaWallet();

  const [bountyId, setBountyId] = useState(preselectedId || '');
  const [workerWallet, setWorkerWallet] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [result, setResult] = useState<SubmissionRecord | null>(null);

  useEffect(() => {
    if (!bountyId && escrows?.length) {
      const openOne = escrows.find((e) => e.status === 'locked') || escrows[0];
      const id = requestAnimationFrame(() => setBountyId(openOne.id));
      return () => cancelAnimationFrame(id);
    }
  }, [bountyId, escrows]);

  useEffect(() => {
    if (address && !workerWallet) {
      const id = requestAnimationFrame(() => setWorkerWallet(address));
      return () => cancelAnimationFrame(id);
    }
  }, [address, workerWallet]);

  const selectedEscrow = escrows?.find((e) => e.id === bountyId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bountyId) {
      toast.error('Select a target Solana bounty first.');
      return;
    }
    if (!isValidSolanaAddress(workerWallet)) {
      toast.error('Enter a valid Solana Devnet public key for payouts.');
      return;
    }
    if (!deliverableUrl.startsWith('http')) {
      toast.error('Enter a valid live HTTP/HTTPS deliverable URL.');
      return;
    }

    try {
      const saved = await submitAndVerify.mutateAsync({
        bountyId,
        workerWallet: workerWallet.trim(),
        deliverableUrl: deliverableUrl.trim(),
      });
      setResult(saved);

      if (saved.injectionDetected || saved.status === 'blocked_injection') {
        toast.warning(
          `Blocked (${saved.threatCategory || 'INJECTION'})! Fail-closed kept 100% of SOL locked.`
        );
      } else if (saved.status === 'tranche1_paid') {
        toast.success('Verified! Tranche 1 (50% SOL) released on Solana Devnet.');
      } else {
        toast.error('Deliverable rejected by deterministic/Policy Engine.');
      }
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Verification failed'));
    }
  };

  return (
    <AppShell
      title="Submit & Verify Deliverable"
      subtitle="Run Firecrawl live scraping, 5-layer anti-injection defense, anti-cloaking, quarantined Gemini rubric checks, ElevenLabs voice audit, and Tranche 1 SOL payout."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5">
          <form onSubmit={handleSubmit} className="gp-panel p-6 space-y-5">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                Target Solana Bounty
              </label>
              <select
                value={bountyId}
                onChange={(e) => setBountyId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
              >
                {(escrows || []).map((esc) => (
                  <option key={esc.id} value={esc.id}>
                    {esc.code} — {esc.title} ({esc.amount} SOL · {esc.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Worker Solana Devnet Wallet *
                </label>
                {!address && (
                  <button
                    type="button"
                    onClick={openLoginModal}
                    className="text-xs font-semibold text-[#7BA0FF] hover:underline"
                  >
                    Connect Pollar Wallet
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                value={workerWallet}
                onChange={(e) => setWorkerWallet(e.target.value)}
                placeholder="Base58 Solana Devnet Public Key"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#4F7CFF]"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Live Deliverable URL *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getCleanDemoUrl())}
                    className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    Clean Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedDemoUrl())}
                    className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    CSS Hidden Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedUnicodeDemoUrl())}
                    className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    Unicode/Attr Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedBase64DemoUrl())}
                    className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    Base64 Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getCloakedDemoUrl())}
                    className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20"
                  >
                    Cloaked UA Attack
                  </button>
                </div>
              </div>

              <div className="relative">
                <Globe className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="url"
                  required
                  value={deliverableUrl}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitAndVerify.isPending}
              className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
            >
              {submitAndVerify.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              {submitAndVerify.isPending
                ? 'Running 5-Layer Guard, Policy Engine & Solana...'
                : 'Submit & Run Live AI Verification'}
            </button>
          </form>

          {result && (
            <div className="space-y-5">
              <div className="gp-panel p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold flex items-center gap-2">
                    {result.injectionDetected ? (
                      <ShieldAlert className="h-5 w-5 text-red-400" />
                    ) : (
                      <Sparkles className="h-5 w-5 text-[#7BA0FF]" />
                    )}
                    Live Verification Result
                  </h3>
                  <StatusBadge
                    status={
                      result.injectionDetected || result.status === 'blocked_injection'
                        ? 'held'
                        : result.status === 'tranche1_paid'
                          ? 'approved'
                          : 'rejected'
                    }
                  />
                </div>

                <p className="text-sm text-[var(--text-secondary)]">{result.stage2Summary}</p>

                {result.tranche1Tx && (
                  <div className="gp-panel-elevated p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-emerald-400">
                      Tranche 1 (50% SOL) Paid On-Chain
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <VerifyProofButton submissionId={result.id} compact />
                      <a
                        href={solanaExplorerTxUrl(result.tranche1Tx)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[#7BA0FF] hover:underline"
                      >
                        {truncateAddress(result.tranche1Tx)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <Link
                        href="/persistence"
                        className="rounded-lg bg-[#4F7CFF]/20 px-2.5 py-1 font-semibold text-[#7BA0FF]"
                      >
                        Persistence Re-Check →
                      </Link>
                    </div>
                  </div>
                )}

                <VerdictPlayer
                  label="ElevenLabs Spoken Verdict"
                  transcript={
                    result.stage2Summary || 'Verification completed by GhostProof AI Referee.'
                  }
                  audioUrl={result.audioBase64}
                />
              </div>

              <DefenseMatrixCard
                layers={result.defenseLayers}
                threatScore={result.threatScore}
                threatCategory={result.threatCategory}
                evidence={result.injectionEvidence}
              />

              <RubricMatrixCard criteria={result.criteriaResults} />
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5 h-fit">
          {selectedEscrow && (
            <BorderlessSavingsCard solAmount={selectedEscrow.amount} label="Bounty Settlement Preview" />
          )}

          <div className="gp-panel p-6 space-y-4">
            <AccentBar color="#22C55E" />
            <h2 className="text-base font-bold">Referee Acceptance Criteria</h2>
            {selectedEscrow ? (
              <div className="space-y-3 text-xs">
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {selectedEscrow.description}
                </p>
                <div className="gp-panel-elevated p-3.5 space-y-2">
                  <p className="font-semibold text-[var(--text-primary)]">Required Keywords</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEscrow.requiredKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {kw}
                      </span>
                    ))}
                  </div>
                </div>
                {selectedEscrow.acceptanceCriteria.length > 0 && (
                  <div className="gp-panel-elevated p-3.5 space-y-1.5">
                    <p className="font-semibold text-[var(--text-primary)]">Rubric Checklist</p>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                      {selectedEscrow.acceptanceCriteria.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="rounded-xl border border-[#4F7CFF]/25 bg-[#4F7CFF]/10 p-3.5 flex items-start gap-2.5 text-[var(--text-secondary)]">
                  <ShieldCheck className="h-4 w-4 text-[#7BA0FF] shrink-0 mt-0.5" />
                  <span>
                    5-layer pre-LLM guard blocks CSS concealment, HTML comments/attributes, invisible Unicode tags, Base64/delimiter injections, and User-Agent cloaking.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">Select a bounty to inspect criteria.</p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
