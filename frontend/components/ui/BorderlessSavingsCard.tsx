'use client';

import { AlertTriangle, Globe2, Lock, Zap } from 'lucide-react';
import { useEscrowVaultInfo } from '@/hooks/useEscrows';

export function BorderlessSavingsCard({
  solAmount,
  label = 'Solana Devnet Settlement Preview',
}: {
  solAmount: number;
  label?: string;
}) {
  const { data: vault, isError, isLoading } = useEscrowVaultInfo();
  const hasLiveRate = Boolean(vault && vault.solUsd > 0);
  const usdValue = hasLiveRate && vault ? solAmount * vault.solUsd : null;
  const etbValue =
    usdValue !== null && vault?.etbPerUsd ? usdValue * vault.etbPerUsd : null;
  const zeroVaultBalance = Boolean(vault && vault.solBalance <= 0);

  return (
    <div className="gp-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7BEA5A]">
          <Globe2 className="h-4 w-4" />
          {label}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {isError && (
            <span className="rounded-full border border-[#F5B83D]/45 bg-[#F5B83D]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5B83D]">
              Price Feed Unavailable (404)
            </span>
          )}
          {zeroVaultBalance && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#F5B83D]/55 bg-[#F5B83D]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5B83D]">
              <AlertTriangle className="h-3 w-3" />
              Vault Balance: 0 SOL
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-[#7BEA5A]/45 bg-[#7BEA5A]/10 px-3 py-0.5 text-[11px] font-semibold text-[#7BEA5A]">
            <Lock className="h-3 w-3" />
            Atomic Double-Spend Lock Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="gp-panel-elevated p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Solana Payout</p>
          <p className="text-lg font-bold gp-hero-num mt-0.5">{solAmount.toFixed(4)} SOL</p>
        </div>
        <div className="gp-panel-elevated p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">USD Value (Live Spot)</p>
          <p className="text-lg font-bold gp-hero-num text-[#7BEA5A] mt-0.5">
            {isLoading
              ? 'Loading...'
              : usdValue !== null
                ? `$${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : 'Unavailable'}
          </p>
        </div>
        <div className="gp-panel-elevated p-3.5">
          <p className="text-[11px] text-[var(--text-muted)]">Est. ETB Equiv.</p>
          <p className="text-lg font-bold gp-hero-num text-[#2DD4BF] mt-0.5">
            {isLoading
              ? 'Loading...'
              : etbValue !== null
                ? `${etbValue.toLocaleString('en-US', { maximumFractionDigits: 0 })} ETB`
                : 'Unavailable'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5 text-[#7BEA5A] font-semibold">
          <Zap className="h-3.5 w-3.5" /> ~0.4s Solana Slot Time (1–3s RPC Finality)
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">
          Direct wallet settlement without traditional bank correspondent delays
        </span>
      </div>
    </div>
  );
}
