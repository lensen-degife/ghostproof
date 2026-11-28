'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { AccentBar } from '@/components/ui/AccentBar';
import { BorderlessSavingsCard } from '@/components/ui/BorderlessSavingsCard';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CopyButton } from '@/components/ui/CopyButton';
import { useCreateEscrow, useEscrowVaultInfo } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { fadeIn } from '@/lib/motion';
import {
  getErrorMessage,
  isValidSolanaAddress,
  solanaExplorerTxUrl,
  truncateAddress,
} from '@/lib/utils';

export default function CreateEscrowPage() {
  const router = useRouter();
  const { t } = useAppState();
  const createEscrow = useCreateEscrow();
  const { address } = useSolanaWallet();
  const { data: vaultInfo } = useEscrowVaultInfo();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientWallet, setClientWallet] = useState('DemoClientEscrowVault11111111111111111111111');
  const [amount, setAmount] = useState('0.1');
  const [keywordsRaw, setKeywordsRaw] = useState('pricing, docs');
  const [criteria, setCriteria] = useState<string[]>([
    'Displays transparent pricing tiers (Starter, Pro, Enterprise)',
    'Includes working documentation and SDK install instructions',
  ]);
  const [fundingTx, setFundingTx] = useState('');
  const [persistenceSec, setPersistenceSec] = useState(15);
  const [touched, setTouched] = useState({ title: false, wallet: false, amount: false });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [createdReceipt, setCreatedReceipt] = useState<{
    id: string;
    code: string;
    txHash?: string;
  } | null>(null);

  useEffect(() => {
    if (address) {
      const id = requestAnimationFrame(() => setClientWallet(address));
      return () => cancelAnimationFrame(id);
    }
  }, [address]);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const tranche1 = Number((numericAmount / 2).toFixed(4));
  const tranche2 = Number((numericAmount - tranche1).toFixed(4));

  const titleValid = title.trim().length >= 4;
  const walletValid = isValidSolanaAddress(clientWallet);
  const amountValid = numericAmount >= 0.01;

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, wallet: true, amount: true });
    if (!titleValid || !walletValid || !amountValid) {
      toast.error('Please fix the highlighted escrow fields before locking funds.');
      return;
    }
    setCreatedReceipt(null);
    setConfirmOpen(true);
  };

  const handleConfirmLock = async () => {
    try {
      const created = await createEscrow.mutateAsync({
        title: title.trim(),
        description:
          description.trim() ||
          'Deliver a live public URL meeting all acceptance criteria and required keywords.',
        clientWallet: clientWallet.trim(),
        rewardSol: numericAmount,
        requiredKeywords: keywordsRaw
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        acceptanceCriteria: criteria.map((c) => c.trim()).filter(Boolean),
        fundingTx: fundingTx.trim() || undefined,
        persistenceWindowSeconds: persistenceSec,
      });
      setCreatedReceipt({
        id: created.id,
        code: created.code,
        txHash: created.fundingTx || fundingTx.trim() || undefined,
      });
      toast.success(`Locked ${created.code} (${numericAmount} SOL) on Solana Devnet!`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Could not create escrow bounty'));
    }
  };

  return (
    <AppShell
      title={t.pages.createEscrowTitle}
      subtitle={t.pages.createEscrowSubtitle}
      breadcrumbs={[{ label: t.nav.escrows, href: '/escrows' }, { label: t.nav.createEscrow }]}
      backHref="/escrows"
    >
      <form onSubmit={handleOpenConfirm} className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-20 xl:pb-0">
        <div className="xl:col-span-8 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">1. Escrow Contract Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Bounty Title *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={title}
                    onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Landing Page with Pricing & Docs Link"
                    className={`gp-input w-full pl-4 pr-10 py-2.5 text-sm ${
                      touched.title && !titleValid ? 'border-[#FF6B6B]' : ''
                    }`}
                  />
                  {titleValid && (
                    <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#16D94B]" />
                  )}
                </div>
                <AnimatePresence>
                  {touched.title && !titleValid && (
                    <motion.p
                      variants={fadeIn}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="text-xs text-[#FF6B6B] mt-1"
                    >
                      Enter at least 4 characters so the AI referee has clear scope.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Client Solana Wallet Address *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={clientWallet}
                    onBlur={() => setTouched((t) => ({ ...t, wallet: true }))}
                    onChange={(e) => setClientWallet(e.target.value)}
                    placeholder="Base58 Solana Devnet address"
                    className={`gp-input w-full pl-4 pr-10 py-2.5 text-sm font-mono ${
                      touched.wallet && !walletValid ? 'border-[#FF6B6B]' : ''
                    }`}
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
                      Enter a valid Base58 Solana Devnet public key (32–44 characters).
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Scope Summary
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="High-level deliverable summary..."
                  className="gp-input w-full px-4 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">2. Auditable Acceptance Criteria Rubric</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  The quarantined Gemini fact-checker must quote evidence for every criterion before Policy Engine authorizes SOL payout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCriteria((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#16D94B] hover:underline shrink-0"
              >
                <Plus className="h-3.5 w-3.5" /> Add Criterion
              </button>
            </div>

            <div className="space-y-2.5">
              {criteria.map((c, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={c}
                    onChange={(e) => {
                      const next = [...criteria];
                      next[idx] = e.target.value;
                      setCriteria(next);
                    }}
                    placeholder={`Criterion #${idx + 1}`}
                    className="gp-input flex-1 px-4 py-2 text-xs sm:text-sm"
                  />
                  {criteria.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setCriteria((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove criterion"
                      className="rounded-full p-2 text-[var(--text-muted)] hover:text-[#FF6B6B]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">3. Reward, Keywords, Persistence & Optional Funding Proof</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Reward Amount (SOL) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0.01}
                    step="0.01"
                    required
                    value={amount}
                    onBlur={() => setTouched((t) => ({ ...t, amount: true }))}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`gp-input w-full pl-4 pr-9 py-2.5 text-sm font-bold tabular-nums ${
                      touched.amount && !amountValid ? 'border-[#FF6B6B]' : ''
                    }`}
                  />
                  {amountValid && (
                    <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#16D94B]" />
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Required Keywords
                </label>
                <input
                  type="text"
                  value={keywordsRaw}
                  onChange={(e) => setKeywordsRaw(e.target.value)}
                  placeholder="pricing, docs"
                  className="gp-input w-full px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Persistence Window
                </label>
                <select
                  value={persistenceSec}
                  onChange={(e) => setPersistenceSec(Number(e.target.value))}
                  className="gp-input w-full px-4 py-2.5 text-sm font-semibold"
                >
                  <option value={15}>15 seconds (Live Demo)</option>
                  <option value={3600}>1 hour</option>
                  <option value={86400}>24 hours</option>
                  <option value={259200}>72 hours</option>
                </select>
              </div>
            </div>

            <div className="gp-panel-elevated p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold">Optional Client Funding Tx Signature (Solana Devnet)</span>
                {vaultInfo?.vaultAddress && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                    Vault: {truncateAddress(vaultInfo.vaultAddress)}
                    <CopyButton value={vaultInfo.vaultAddress} label="Escrow vault copied" />
                  </span>
                )}
              </div>
              <input
                type="text"
                value={fundingTx}
                onChange={(e) => setFundingTx(e.target.value)}
                placeholder="Optional: paste Solana Devnet transfer signature to verify on-chain funding"
                className="gp-input w-full px-4 py-2 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-5">
          <BorderlessSavingsCard solAmount={numericAmount} label="Payout Value Preview" />

          <div className="gp-panel p-6 sticky gp-sticky-bar space-y-5">
            <AccentBar />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Solana Devnet Vault Summary
              </p>
              <h3 className="text-xl font-bold mt-1 truncate">
                {title || 'Untitled Solana Escrow'}
              </h3>
            </div>

            <div className="gp-panel-elevated p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Total Reward</span>
                <span className="font-bold tabular-nums">{numericAmount} SOL</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Tranche 1 (50% on Verify)</span>
                <span className="font-semibold text-[#16D94B] tabular-nums">{tranche1} SOL</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Tranche 2 (50% after {persistenceSec}s)</span>
                <span className="font-semibold text-[#F5B83D] tabular-nums">{tranche2} SOL</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#16D94B]/30 bg-[#16D94B]/10 p-3.5 flex items-start gap-2.5 text-xs text-[#16D94B]">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                5-layer anti-injection defense + deterministic Policy Engine + SHA-256 SPL Memo v2 proof on Solana Devnet.
              </span>
            </div>

            <button
              type="submit"
              className="gp-btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 active:scale-[0.97]"
            >
              <Lock className="h-4 w-4" />
              Publish Bounty & Reserve Escrow ({numericAmount} SOL)
            </button>
          </div>
        </div>
      </form>

      {/* Mobile / Tablet Sticky Action Bar */}
      <div className="xl:hidden fixed bottom-16 lg:bottom-0 left-0 lg:left-[var(--sidebar-w,260px)] right-0 z-20 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Escrow Total</p>
          <p className="text-sm font-bold tabular-nums text-[#16D94B]">{numericAmount} SOL</p>
        </div>
        <button
          type="button"
          onClick={handleOpenConfirm}
          className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
        >
          <Lock className="h-3.5 w-3.5" />
          Publish Escrow
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmLock}
        loading={createEscrow.isPending}
        holdToConfirm
        holdLabel="Hold 1s to Publish Escrow"
        title="Confirm Escrow Bounty Creation"
        description={`Publishes "${title}" in Supabase backed by the GhostProof Solana Devnet vault with ${criteria.filter(Boolean).length} rubric checks (does not debit your wallet unless a confirmed Funding Tx is attached).`}
        amountSummary={{
          amount: `${numericAmount} SOL (${tranche1} + ${tranche2} SOL split)`,
          destination: vaultInfo?.vaultAddress || clientWallet,
          hint: 'SOL stays locked until the referee verifies your deliverable.',
        }}
        successReceipt={
          createdReceipt
            ? {
                title: `${createdReceipt.code} Escrow Created`,
                subtitle: `${numericAmount} SOL bounty saved and ready for live deliverable submission.`,
                txHash: createdReceipt.txHash,
                explorerUrl: createdReceipt.txHash
                  ? solanaExplorerTxUrl(createdReceipt.txHash)
                  : undefined,
                ctaLabel: 'Open Escrow Vault',
                onCta: () => {
                  setConfirmOpen(false);
                  router.push(`/escrows/${createdReceipt.id}`);
                },
              }
            : null
        }
      />
    </AppShell>
  );
}
