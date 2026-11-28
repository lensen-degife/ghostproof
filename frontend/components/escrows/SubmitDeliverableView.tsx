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
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useEscrows, useSubmitAndVerify } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { getCleanDemoUrl, getPoisonedDemoUrl } from '@/lib/api';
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

      if (saved.injectionDetected) {
        toast.warning('Prompt injection blocked! Fail-closed kept 100% of SOL locked.');
      } else if (saved.status === 'tranche1_paid') {
        toast.success('Verified! Tranche 1 (50% SOL) released on Solana Devnet.');
      } else {
        toast.error('Deliverable rejected by deterministic/AI referee.');
      }
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Verification failed'));
    }
  };

  return (
    <AppShell
      title="Submit & Verify Deliverable"
      subtitle="Submit a live URL to trigger Firecrawl scraping, anti-injection scanning, Gemini referee grading, ElevenLabs voice audit, and Tranche 1 SOL payout."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-5">
          <div className="gp-panel p-6 space-y-5">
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

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Live Deliverable URL *
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getCleanDemoUrl())}
                    className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    Fill Clean Demo URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedDemoUrl())}
                    className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    Fill Poisoned Attack URL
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
                ? 'Scraping, Auditing & Settling on Solana...'
                : 'Submit & Run Live AI Verification'}
            </button>
          </div>

          {/* Immediate Live Result Card */}
          {result && (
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
                    result.injectionDetected
                      ? 'held'
                      : result.status === 'tranche1_paid'
                        ? 'approved'
                        : 'rejected'
                  }
                />
              </div>

              {result.injectionEvidence && (
                <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs font-mono text-red-300">
                  {result.injectionEvidence}
                </div>
              )}

              <p className="text-sm text-[var(--text-secondary)]">{result.stage2Summary}</p>

              {result.tranche1Tx && (
                <div className="gp-panel-elevated p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald-400">
                    Tranche 1 (50% SOL) Paid On-Chain
                  </span>
                  <div className="flex items-center gap-3">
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
                      Go to Persistence Re-Check →
                    </Link>
                  </div>
                </div>
              )}

              <VerdictPlayer
                label="ElevenLabs Spoken Verdict"
                transcript={
                  result.stage2Summary ||
                  'Verification completed by GhostProof AI Referee.'
                }
                audioUrl={result.audioBase64}
              />
            </div>
          )}
        </form>

        {/* Criteria Checklist Sidebar */}
        <div className="lg:col-span-4 gp-panel p-6 space-y-4 h-fit">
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
              <div className="rounded-xl border border-[#4F7CFF]/25 bg-[#4F7CFF]/10 p-3.5 flex items-start gap-2.5 text-[var(--text-secondary)]">
                <ShieldCheck className="h-4 w-4 text-[#7BA0FF] shrink-0 mt-0.5" />
                <span>
                  Hidden CSS text or prompt overrides trigger an automatic fail-closed freeze on Solana Devnet.
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">Select a bounty to inspect criteria.</p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
