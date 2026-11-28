'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useCreateEscrow } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { getErrorMessage } from '@/lib/utils';

export default function CreateEscrowPage() {
  const router = useRouter();
  const createEscrow = useCreateEscrow();
  const { address } = useSolanaWallet();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientWallet, setClientWallet] = useState('DemoClientEscrowVault11111111111111111111111');
  const [amount, setAmount] = useState('0.1');
  const [keywordsRaw, setKeywordsRaw] = useState('pricing, docs');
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
          'Deliver a live public URL meeting all acceptance requirements and required keywords.',
        clientWallet: clientWallet.trim(),
        rewardSol: numericAmount,
        requiredKeywords: keywordsRaw
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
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
      subtitle="Publish a live bounty to Supabase with deterministic keyword rules and a 50/50 Solana Devnet payout split."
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
                  Acceptance Criteria for Gemini AI Referee
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe exact deliverables, pricing tiers, docs links, or install guides..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>
          </div>

          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">2. Solana Devnet Reward & Verification Rules</h2>
            <div className="grid sm:grid-cols-2 gap-4">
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
                  Required Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={keywordsRaw}
                  onChange={(e) => setKeywordsRaw(e.target.value)}
                  placeholder="pricing, docs, install"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Summary Panel */}
        <div className="xl:col-span-4">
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
                <span className="text-[var(--text-muted)]">Tranche 2 (50% Persistence)</span>
                <span className="font-semibold text-amber-400 tabular-nums">{tranche2} SOL</span>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Settlement Rail</span>
                <span className="font-semibold text-[#7BA0FF]">Solana Devnet + Memo</span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-start gap-2.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Every Tranche 1 and Tranche 2 transfer attaches an immutable GhostProof Memo attestation on Solana Devnet.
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
        description={`Publish "${title}" with ${numericAmount} SOL reward (50% Tranche 1 on AI Referee pass, 50% Tranche 2 after persistence re-check).`}
        confirmLabel="Create Escrow Now"
      />
    </AppShell>
  );
}
