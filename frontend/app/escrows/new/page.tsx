'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useCreateEscrow } from '@/hooks/useEscrows';
import { getErrorMessage } from '@/lib/utils';
import type { CurrencyCode, VerificationMethod } from '@/types';

interface DraftMilestone {
  title: string;
  description: string;
  percentage: number;
  dueDate: string;
}

export default function CreateEscrowPage() {
  const router = useRouter();
  const createEscrow = useCreateEscrow();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [counterpartyWallet, setCounterpartyWallet] = useState('');
  const [counterpartyEmail, setCounterpartyEmail] = useState('');
  const [amount, setAmount] = useState('5000');
  const [currency, setCurrency] = useState<CurrencyCode>('USDC');
  const [splitFirst, setSplitFirst] = useState(50);
  const [persistenceHours, setPersistenceHours] = useState(72);
  const [method, setMethod] = useState<VerificationMethod>('url');
  const [target, setTarget] = useState('');
  const [keywordsRaw, setKeywordsRaw] = useState('Pricing, Checkout, Live');
  const [milestones, setMilestones] = useState<DraftMilestone[]>([
    {
      title: 'Live Deliverable Verification (Tranche 1)',
      description: 'AI Referee confirms live deployment & zero prompt injection',
      percentage: 50,
      dueDate: '2026-12-03',
    },
    {
      title: 'Persistence SLA Guarantee (Tranche 2)',
      description: 'Deliverable stays online for full persistence window',
      percentage: 50,
      dueDate: '2026-12-06',
    },
  ]);

  const [confirmOpen, setConfirmOpen] = useState(false);

  const numericAmount = Math.max(0, Number(amount) || 0);
  const tranche1 = (numericAmount * splitFirst) / 100;
  const tranche2 = numericAmount - tranche1;

  const addMilestone = () => {
    setMilestones((prev) => [
      ...prev,
      { title: '', description: '', percentage: 0, dueDate: '2026-12-10' },
    ]);
  };

  const removeMilestone = (idx: number) => {
    if (milestones.length <= 1) return;
    setMilestones((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !counterpartyWallet.trim() || numericAmount <= 0) {
      toast.error('Please fill in contract title, counterparty wallet, and a valid amount.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmLock = async () => {
    try {
      const created = await createEscrow.mutateAsync({
        title: title.trim(),
        description: description.trim() || 'Escrow protected by Ghost-Proof fail-closed verification.',
        counterpartyWallet: counterpartyWallet.trim(),
        counterpartyEmail: counterpartyEmail.trim() || undefined,
        amount: numericAmount,
        currency,
        releaseSplitFirst: splitFirst,
        persistencePeriodHours: persistenceHours,
        verificationMethod: method,
        verificationTarget: target.trim() || 'https://deliverable-preview.app',
        requiredKeywords: keywordsRaw
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        milestones,
      });
      setConfirmOpen(false);
      toast.success(`Locked ${numericAmount} ${currency} in Escrow ${created.code}`);
      router.push(`/escrows/${created.id}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Could not create escrow'));
    }
  };

  return (
    <AppShell
      title="Create Escrow"
      subtitle="Define deliverables, two-step release split, and persistence SLA before locking funds."
    >
      <form onSubmit={handleOpenConfirm} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-5">
          {/* Core Details */}
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">1. Contract & Counterparty</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Escrow Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Global SaaS Pricing Page & Checkout Flow"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Freelancer Wallet Address *
                </label>
                <input
                  type="text"
                  required
                  value={counterpartyWallet}
                  onChange={(e) => setCounterpartyWallet(e.target.value)}
                  placeholder="0x... or Solana Pubkey"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Counterparty Email (Optional)
                </label>
                <input
                  type="email"
                  value={counterpartyEmail}
                  onChange={(e) => setCounterpartyEmail(e.target.value)}
                  placeholder="builder@studio.dev"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Acceptance Scope & Instructions for AI Referee
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe exact deliverables, routes, features, or quality bars the AI referee should verify..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>
          </div>

          {/* Funds & Two-Step Split */}
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">2. Funding & Two-Step Persistence Split</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Escrow Amount *
                </label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-bold tabular-nums focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
                >
                  <option value="USDC">USDC (Borderless USD)</option>
                  <option value="USDT">USDT (Tether)</option>
                  <option value="EURC">EURC (Euro Coin)</option>
                  <option value="SOL">SOL (Solana)</option>
                  <option value="ETH">ETH (Ethereum)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Persistence Period
                </label>
                <select
                  value={persistenceHours}
                  onChange={(e) => setPersistenceHours(Number(e.target.value))}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
                >
                  <option value={24}>24 Hours</option>
                  <option value={48}>48 Hours</option>
                  <option value={72}>72 Hours (Recommended)</option>
                  <option value={168}>7 Days (168h)</option>
                </select>
              </div>
            </div>

            <div className="gp-panel-elevated p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Release Split: Tranche 1 ({splitFirst}%) vs Persistence ({100 - splitFirst}%)</span>
                <span className="text-[#7BA0FF] tabular-nums">
                  {tranche1.toLocaleString()} / {tranche2.toLocaleString()} {currency}
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={80}
                step={5}
                value={splitFirst}
                onChange={(e) => setSplitFirst(Number(e.target.value))}
                className="w-full accent-[#4F7CFF]"
              />
            </div>
          </div>

          {/* Verification Criteria */}
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">3. AI Referee Verification Criteria</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'url', label: 'Live URL' },
                  { id: 'repo', label: 'GitHub Repo' },
                  { id: 'file', label: 'Signed File' },
                  { id: 'api', label: 'API Endpoint' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMethod(opt.id)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                    method === opt.id
                      ? 'border-[#4F7CFF] bg-[#4F7CFF]/15 text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Expected Target URL / Repo / Endpoint
                </label>
                <input
                  type="text"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="https://client-preview.vercel.app"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                  Required Deterministic Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={keywordsRaw}
                  onChange={(e) => setKeywordsRaw(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>

            {/* Milestones */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Milestones
                </p>
                <button
                  type="button"
                  onClick={addMilestone}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7BA0FF] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Milestone
                </button>
              </div>
              {milestones.map((m, idx) => (
                <div key={idx} className="gp-panel-elevated p-3.5 grid sm:grid-cols-12 gap-3 items-center">
                  <input
                    type="text"
                    value={m.title}
                    placeholder="Milestone title"
                    onChange={(e) => {
                      const next = [...milestones];
                      next[idx].title = e.target.value;
                      setMilestones(next);
                    }}
                    className="sm:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={m.percentage}
                    min={5}
                    max={100}
                    onChange={(e) => {
                      const next = [...milestones];
                      next[idx].percentage = Number(e.target.value);
                      setMilestones(next);
                    }}
                    className="sm:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs tabular-nums"
                  />
                  <input
                    type="date"
                    value={m.dueDate}
                    onChange={(e) => {
                      const next = [...milestones];
                      next[idx].dueDate = e.target.value;
                      setMilestones(next);
                    }}
                    className="sm:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeMilestone(idx)}
                    aria-label="Remove milestone"
                    className="sm:col-span-1 text-[var(--text-muted)] hover:text-red-400 flex justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Summary Panel */}
        <div className="xl:col-span-4">
          <div className="gp-panel p-6 sticky top-24 space-y-5">
            <AccentBar color="#4F7CFF" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Live Vault Summary
              </p>
              <h3 className="text-xl font-bold mt-1 truncate">
                {title || 'Untitled Escrow Contract'}
              </h3>
            </div>

            <div className="gp-panel-elevated p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Total Lock</span>
                <span className="font-bold tabular-nums">
                  {numericAmount.toLocaleString()} {currency}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Tranche 1 ({splitFirst}% on Verify)</span>
                <span className="font-semibold text-emerald-400 tabular-nums">
                  {tranche1.toLocaleString()} {currency}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">
                  Tranche 2 ({100 - splitFirst}% after {persistenceHours}h)
                </span>
                <span className="font-semibold text-amber-400 tabular-nums">
                  {tranche2.toLocaleString()} {currency}
                </span>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">Check Method</span>
                <span className="font-semibold uppercase">{method}</span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-start gap-2.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Fail-closed guarantee: if AI confidence is low or prompt injection is detected, 100% of funds remain locked.
              </span>
            </div>

            <button
              type="submit"
              className="w-full gp-btn-primary rounded-xl py-3.5 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" />
              Lock Funds ({numericAmount.toLocaleString()} {currency})
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmLock}
        loading={createEscrow.isPending}
        title="Confirm Escrow Lock"
        description={`You are about to lock ${numericAmount.toLocaleString()} ${currency} into Ghost-Proof Vault with a ${splitFirst}/${100 - splitFirst} split and ${persistenceHours}-hour persistence check.`}
        confirmLabel="Lock Funds Now"
      />
    </AppShell>
  );
}
