'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { BorderlessSavingsCard } from '@/components/ui/BorderlessSavingsCard';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CopyButton } from '@/components/ui/CopyButton';
import { useCreateEscrow, useEscrowVaultInfo } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { getErrorMessage, truncateAddress } from '@/lib/utils';

export default function CreateEscrowPage() {
  const router = useRouter();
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
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (address) {
      const id = requestAnimationFrame(() => setClientWallet(address));
      return () => cancelAnimationFrame(id);
    }
  }, [address]);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const tranche1 = Number((numericAmount / 2).toFixed(4));
  const tranche2 = Number((numericAmount - tranche1).toFixed(4));

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !clientWallet.trim() || numericAmount <= 0) {
      toast.error('Please fill in title, client Solana wallet, and reward in SOL.');
      return;
    }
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
      setConfirmOpen(false);
      toast.success(`Created ${created.code} (${numericAmount} SOL) in Supabase!`);
      router.push(`/escrows/${created.id}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Could not create escrow bounty'));
    }
  };

  return (
    <AppShell
      title="Create Solana Escrow"
      subtitle="Define testable rubric criteria, persistence window, and optional on-chain funding proof."
    >
      <form onSubmit={handleOpenConfirm} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">1. Escrow Contract Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Bounty Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Landing Page with Pricing & Docs Link"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Client Solana Wallet Address *
                </label>
                <input
                  type="text"
                  required
                  value={clientWallet}
                  onChange={(e) => setClientWallet(e.target.value)}
                  placeholder="Base58 Solana Devnet address"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#4F7CFF]"
                />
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
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>
          </div>

          {/* Testable Acceptance Criteria Checklist */}
          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">2. Auditable Acceptance Criteria Rubric</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  The quarantined Gemini fact-checker must quote evidence for every criterion below before Policy Engine authorizes SOL payout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCriteria((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7BA0FF] hover:underline shrink-0"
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
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:border-[#4F7CFF]"
                  />
                  {criteria.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setCriteria((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove criterion"
                      className="rounded-lg p-2 text-[var(--text-muted)] hover:text-red-400"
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
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-bold tabular-nums focus:outline-none focus:border-[#4F7CFF]"
                />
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
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Persistence Window
                </label>
                <select
                  value={persistenceSec}
                  onChange={(e) => setPersistenceSec(Number(e.target.value))}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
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
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs font-mono focus:outline-none focus:border-[#4F7CFF]"
              />
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-5">
          <BorderlessSavingsCard solAmount={numericAmount} label="Payout Value Preview" />

          <div className="gp-panel p-6 sticky top-24 space-y-5">
            <AccentBar color="#4F7CFF" />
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
                <span className="font-semibold text-emerald-400 tabular-nums">{tranche1} SOL</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Tranche 2 (50% after {persistenceSec}s)</span>
                <span className="font-semibold text-amber-400 tabular-nums">{tranche2} SOL</span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-start gap-2.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                5-layer anti-injection defense + deterministic Policy Engine + SHA-256 SPL Memo v2 proof on Solana Devnet.
              </span>
            </div>

            <button
              type="submit"
              className="w-full gp-btn-primary rounded-xl py-3.5 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" />
              Publish Solana Escrow ({numericAmount} SOL)
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmLock}
        loading={createEscrow.isPending}
        title="Confirm Solana Escrow Creation"
        description={`Publish "${title}" with ${numericAmount} SOL reward, ${criteria.filter(Boolean).length} rubric criteria, and ${persistenceSec}s persistence window.`}
        confirmLabel="Create Escrow Now"
      />
    </AppShell>
  );
}
