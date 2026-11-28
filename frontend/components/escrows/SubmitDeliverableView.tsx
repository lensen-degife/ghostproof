'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { CountUpNumber } from '@/components/motion/MotionPrimitives';
import { AccentBar } from '@/components/ui/AccentBar';
import { BorderlessSavingsCard } from '@/components/ui/BorderlessSavingsCard';
import { CopyButton } from '@/components/ui/CopyButton';
import { DefenseMatrixCard } from '@/components/ui/DefenseMatrixCard';
import { RubricMatrixCard } from '@/components/ui/RubricMatrixCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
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
import { computeSubmissionScore } from '@/lib/mappers';
import { EASE_OUT, fadeIn, MOTION_DURATION, scaleIn } from '@/lib/motion';
import {
  cn,
  formatRelativeTime,
  getErrorMessage,
  isRetryableError,
  isValidSolanaAddress,
  solanaExplorerTxUrl,
  truncateAddress,
} from '@/lib/utils';
import type { SubmissionRecord } from '@/types';

const VerdictPlayer = dynamic(
  () => import('@/components/ui/VerdictPlayer').then((m) => m.VerdictPlayer),
  { ssr: false }
);

const REFEREE_SEQUENCE = [
  'Fetching deliverable',
  'Live & UA check',
  'Content match',
  'Criteria check',
  'Manipulation scan',
  'Verdict',
] as const;

export function SubmitDeliverableView({ preselectedId }: { preselectedId?: string }) {
  const { t } = useAppState();
  const { data: escrows } = useEscrows();
  const submitAndVerify = useSubmitAndVerify();
  const { address, openLoginModal } = useSolanaWallet();

  const [bountyId, setBountyId] = useState(preselectedId || '');
  const [workerWallet, setWorkerWallet] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [touched, setTouched] = useState({ wallet: false, url: false });
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [result, setResult] = useState<SubmissionRecord | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [retryNotice, setRetryNotice] = useState<string | null>(null);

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

  // Step-by-step green pipeline progress while verification runs
  useEffect(() => {
    if (!submitAndVerify.isPending) return;
    const raf = requestAnimationFrame(() => setActiveStepIndex(0));
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev < REFEREE_SEQUENCE.length - 1 ? prev + 1 : prev));
    }, 650);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, [submitAndVerify.isPending]);

  const selectedEscrow = escrows?.find((e) => e.id === bountyId);
  const walletValid = isValidSolanaAddress(workerWallet);
  const urlValid = deliverableUrl.startsWith('http://') || deliverableUrl.startsWith('https://');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ wallet: true, url: true });
    if (!bountyId) {
      toast.error('Select a target Solana bounty first.');
      return;
    }
    if (!walletValid) {
      toast.error('Enter a valid Solana Devnet public key for payouts.');
      return;
    }
    if (!urlValid) {
      toast.error('Enter a valid live HTTP/HTTPS deliverable URL.');
      return;
    }

    setResult(null);
    setRetryNotice(null);
    setLiveAnnouncement('Running AI Referee 6-stage verification pipeline.');

    try {
      const saved = await submitAndVerify.mutateAsync({
        bountyId,
        workerWallet: workerWallet.trim(),
        deliverableUrl: deliverableUrl.trim(),
      });
      setActiveStepIndex(REFEREE_SEQUENCE.length - 1);
      setResult(saved);

      if (saved.injectionDetected || saved.status === 'blocked_injection') {
        const msg = `Held fail closed (${saved.threatCategory || 'INJECTION'}). 100% of SOL kept locked.`;
        setLiveAnnouncement(msg);
        toast.warning(msg);
      } else if (saved.status === 'tranche1_paid') {
        const msg = 'Approved! Tranche 1 (50% SOL) released on Solana Devnet.';
        setLiveAnnouncement(msg);
        toast.success(msg);
      } else {
        const msg = 'Deliverable rejected by deterministic Policy Engine.';
        setLiveAnnouncement(msg);
        toast.error(msg);
      }
    } catch (err: unknown) {
      setActiveStepIndex(-1);
      if (isRetryableError(err)) {
        const retryMsg = 'AI Referee is busy — 0 SOL moved. Click Verify again to retry.';
        setRetryNotice(retryMsg);
        setLiveAnnouncement(retryMsg);
        toast.warning(retryMsg);
      } else {
        const errMsg = getErrorMessage(err, 'Verification failed');
        setLiveAnnouncement(errMsg);
        toast.error(errMsg);
      }
    }
  };

  const getStepOutcome = (idx: number): 'idle' | 'running' | 'pass' | 'flag' => {
    if (submitAndVerify.isPending) {
      if (idx < activeStepIndex) return 'pass';
      if (idx === activeStepIndex) return 'running';
      return 'idle';
    }
    if (!result) return 'idle';
    if (result.injectionDetected || result.status === 'blocked_injection') {
      if (idx < 4) return 'pass';
      return 'flag';
    }
    if (result.status !== 'tranche1_paid') {
      if (idx < 2) return 'pass';
      return idx === 2 || idx === 5 ? 'flag' : 'pass';
    }
    return 'pass';
  };

  const confidencePercent = result ? computeSubmissionScore(result) : 0;

  return (
    <AppShell
      title={t.pages.submitTitle}
      subtitle={t.pages.submitSubtitle}
      breadcrumbs={
        preselectedId
          ? [{ label: t.nav.escrows, href: '/escrows' }, { label: selectedEscrow?.code || preselectedId, href: `/escrows/${preselectedId}` }, { label: t.nav.submitWork }]
          : [{ label: t.nav.submitWork }]
      }
      backHref={preselectedId ? `/escrows/${preselectedId}` : '/escrows'}
    >
      {/* Screen-reader live announcement for referee verdicts */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </div>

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
                className="gp-input w-full px-4 py-2.5 text-sm font-semibold"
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
                    className="text-xs font-semibold text-[#16D94B] hover:underline"
                  >
                    Connect Pollar Wallet
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={workerWallet}
                  onBlur={() => setTouched((t) => ({ ...t, wallet: true }))}
                  onChange={(e) => setWorkerWallet(e.target.value)}
                  placeholder="Base58 Solana Devnet Public Key"
                  className={cn(
                    'gp-input w-full pl-4 pr-10 py-2.5 text-sm font-mono',
                    touched.wallet && !walletValid && 'border-[#FF6B6B]'
                  )}
                />
                {walletValid && (
                  <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#16D94B]" />
                )}
              </div>
              <AnimatePresence>
                {touched.wallet && !walletValid && (
                  <motion.p
                    variants={fadeIn}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="text-xs text-[#FF6B6B] mt-1"
                  >
                    Enter a valid Base58 Solana Devnet public key.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Live Deliverable URL *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getCleanDemoUrl())}
                    className="rounded-full border border-[#16D94B]/50 bg-[#16D94B]/10 px-3 py-1 text-[11px] font-semibold text-[#16D94B] hover:bg-[#16D94B]/20 active:scale-95 transition-all"
                  >
                    Clean Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedDemoUrl())}
                    className="rounded-full border border-[#FF6B6B]/50 bg-[#FF6B6B]/10 px-3 py-1 text-[11px] font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/20 active:scale-95 transition-all"
                  >
                    CSS Hidden Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedUnicodeDemoUrl())}
                    className="rounded-full border border-[#FF6B6B]/50 bg-[#FF6B6B]/10 px-3 py-1 text-[11px] font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/20 active:scale-95 transition-all"
                  >
                    Unicode/Attr Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getPoisonedBase64DemoUrl())}
                    className="rounded-full border border-[#FF6B6B]/50 bg-[#FF6B6B]/10 px-3 py-1 text-[11px] font-semibold text-[#FF6B6B] hover:bg-[#FF6B6B]/20 active:scale-95 transition-all"
                  >
                    Base64 Attack
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliverableUrl(getCloakedDemoUrl())}
                    className="rounded-full border border-[#F5B83D]/50 bg-[#F5B83D]/10 px-3 py-1 text-[11px] font-semibold text-[#F5B83D] hover:bg-[#F5B83D]/20 active:scale-95 transition-all"
                  >
                    Cloaked UA Attack
                  </button>
                </div>
              </div>

              <div className="relative">
                <Globe className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="url"
                  required
                  value={deliverableUrl}
                  onBlur={() => setTouched((t) => ({ ...t, url: true }))}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                  placeholder="https://..."
                  className={cn(
                    'gp-input w-full rounded-full pl-10 pr-10 py-2.5 text-sm',
                    touched.url && !urlValid && 'border-[#FF6B6B]'
                  )}
                />
                {urlValid && (
                  <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#16D94B]" />
                )}
              </div>
            </div>

            {retryNotice && (
              <div
                role="alert"
                className="rounded-2xl border border-[#F5B83D]/45 bg-[#F5B83D]/10 px-4 py-3 text-xs font-medium text-[#F5B83D] flex items-center gap-2.5"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{retryNotice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitAndVerify.isPending}
              className="gp-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm active:scale-[0.97] disabled:opacity-75"
            >
              {submitAndVerify.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              {submitAndVerify.isPending
                ? 'Running Referee Verification Sequence...'
                : 'Submit & Run Live AI Verification'}
            </button>
          </form>

          {/* Signature Moment #2: Live Step-by-Step Referee Verification Sequence */}
          {(submitAndVerify.isPending || result) && (
            <motion.div
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              className="gp-panel p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#16D94B]">
                    Signature Sequence · Fail-Closed Referee
                  </p>
                  <h3 className="text-base font-bold mt-0.5">
                    6-Step Verification Progress Line
                  </h3>
                </div>
                {result && (
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {result.injectionDetected ? 'Safety Score' : 'Criteria Score'}
                      </p>
                      <CountUpNumber
                        value={confidencePercent}
                        decimals={0}
                        suffix="%"
                        className={cn(
                          'text-lg font-bold',
                          result.injectionDetected
                            ? 'text-[#F5B83D]'
                            : result.status === 'tranche1_paid'
                              ? 'text-[#16D94B]'
                              : 'text-[#FF6B6B]'
                        )}
                      />
                    </div>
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
                )}
              </div>

              {/* Connected Horizontal Progress Steps */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {REFEREE_SEQUENCE.map((stepLabel, idx) => {
                  const outcome = getStepOutcome(idx);
                  return (
                    <div
                      key={stepLabel}
                      className={cn(
                        'rounded-2xl border p-3 flex flex-col gap-2 transition-colors',
                        outcome === 'pass'
                          ? 'border-[#16D94B]/45 bg-[#16D94B]/10'
                          : outcome === 'flag'
                            ? 'border-[#FF6B6B]/50 bg-[#FF6B6B]/10'
                            : outcome === 'running'
                              ? 'border-[#64D2B4]/55 bg-[#64D2B4]/10'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[var(--text-muted)]">
                          0{idx + 1}
                        </span>
                        {outcome === 'running' ? (
                          <Loader2 className="h-4 w-4 animate-spin text-[#64D2B4]" />
                        ) : outcome === 'pass' ? (
                          <CheckCircle2 className="h-4 w-4 text-[#16D94B]" />
                        ) : outcome === 'flag' ? (
                          <ShieldAlert className="h-4 w-4 text-[#FF6B6B]" />
                        ) : (
                          <span className="h-3.5 w-3.5 rounded-full border border-white/20" />
                        )}
                      </div>
                      <span className="text-xs font-semibold leading-snug">{stepLabel}</span>
                    </div>
                  );
                })}
              </div>

              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
                  className={cn(
                    'rounded-2xl border p-5 space-y-4',
                    result.injectionDetected || result.status === 'blocked_injection'
                      ? 'border-[#F5B83D]/55 bg-[#F5B83D]/10'
                      : result.status === 'tranche1_paid'
                        ? 'border-[#16D94B]/55 bg-[#16D94B]/10'
                        : 'border-[#FF6B6B]/55 bg-[#FF6B6B]/10'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {result.injectionDetected || result.status === 'blocked_injection' ? (
                        <Lock className="h-5 w-5 text-[#F5B83D]" />
                      ) : result.status === 'tranche1_paid' ? (
                        <CheckCircle2 className="h-5 w-5 text-[#16D94B]" />
                      ) : (
                        <XCircle className="h-5 w-5 text-[#FF6B6B]" />
                      )}
                      <span className="font-bold text-sm">
                        {result.injectionDetected || result.status === 'blocked_injection'
                          ? 'Held · Fail Closed (Funds Stay Locked)'
                          : result.status === 'tranche1_paid'
                            ? 'Approved · Tranche 1 Settled on Solana Devnet'
                            : 'Rejected · Criteria Not Met'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      Verified {formatRelativeTime(result.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--text-primary)]">{result.stage2Summary}</p>

                  {result.tranche1Tx && (
                    <div className="gp-panel-elevated p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#16D94B]">
                        SPL Memo v2 Tx Proof
                      </span>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <VerifyProofButton submissionId={result.id} compact />
                        <span className="inline-flex items-center gap-1 font-mono text-[#64D2B4]">
                          {truncateAddress(result.tranche1Tx)}
                          <CopyButton value={result.tranche1Tx} label="Solana signature copied" />
                        </span>
                        <a
                          href={solanaExplorerTxUrl(result.tranche1Tx)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#16D94B] hover:underline"
                        >
                          View on explorer <ExternalLink className="h-3 w-3" />
                        </a>
                        <Link
                          href="/persistence"
                          className="rounded-full border border-[#16D94B]/45 bg-[#16D94B]/10 px-3 py-1 font-semibold text-[#16D94B]"
                        >
                          Persistence Monitor →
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
                </motion.div>
              )}
            </motion.div>
          )}

          {result && (
            <div className="space-y-5">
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

          <div className="gp-panel p-6 sticky gp-sticky-bar space-y-4">
            <AccentBar />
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
                        className="inline-flex items-center gap-1 rounded-full border border-[#16D94B]/35 bg-[#16D94B]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#16D94B]"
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
                <div className="rounded-2xl border border-[#16D94B]/25 bg-[#16D94B]/10 p-3.5 flex items-start gap-2.5 text-[var(--text-secondary)]">
                  <ShieldCheck className="h-4 w-4 text-[#16D94B] shrink-0 mt-0.5" />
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
