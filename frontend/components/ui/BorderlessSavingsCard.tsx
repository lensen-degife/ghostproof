'use client';

import { Globe2, Lock, Zap } from 'lucide-react';
import { useEscrowVaultInfo } from '@/hooks/useEscrows';

export function BorderlessSavingsCard({
  solAmount,
  label = 'Borderless Solana Settlement',
}: {
  solAmount: number;
  label?: string;
}) {
  const { data: vault } = useEscrowVaultInfo();
  const solUsd = vault?.solUsd ?? 180;
  const etbPerUsd = vault?.etbPerUsd ?? 125;

  const usdValue = solAmount * solUsd;
  const etbValue = usdValue * etbPerUsd;

  return (
    <div className="gp-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7BEA5A]">
          <Globe2 className="h-4 w-4" />
          {label}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#7BEA5A]/45 bg-[#7BEA5A]/10 px-3 py-0.5 text-[11px] font-semibold text-[#7BEA5A]">
          <Lock className="h-3 w-3" />
          Atomic Double-Spend Lock Active
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="gp-panel-elevated p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Solana Payout</p>
          <p className="text-lg font-bold gp-hero-num mt-0.5">{solAmount.toFixed(4)} SOL</p>
        </div>
        <div className="gp-panel-elevated p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Est. USD Value</p>
          <p className="text-lg font-bold gp-hero-num text-[#7BEA5A] mt-0.5">
            ${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="gp-panel-elevated p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Local ETB Equiv.</p>
          <p className="text-lg font-bold gp-hero-num text-[#2DD4BF] mt-0.5">
            {etbValue.toLocaleString('en-US', { maximumFractionDigits: 0 })} ETB
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5 text-[#7BEA5A] font-semibold">
          <Zap className="h-3.5 w-3.5" /> ~0.4s Finality on Solana Devnet
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">
          vs 3–7 days SWIFT / Send-Only PayPal blocks (Saves ~5–8% FX fees)
        </span>
      </div>
    </div>
  );
}
