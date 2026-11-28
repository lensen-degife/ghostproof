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
  const etbRate = Number(vault?.usdEtb ?? vault?.etbPerUsd ?? 0);
  const solRate = Number(vault?.solUsd ?? 0);
  const hasValidRates = Boolean(vault && solRate > 0 && etbRate > 0);
  const usdValue = hasValidRates ? solAmount * solRate : null;
  const etbValue = usdValue !== null && etbRate > 0 ? usdValue * etbRate : null;
  const vaultBalance = vault?.vaultBalanceSol ?? vault?.solBalance ?? null;
  const zeroVaultBalance = typeof vaultBalance === 'number' && vaultBalance <= 0;
  const isLiveSpot = hasValidRates && vault?.priceSource === 'live';

  return (
    <div className="gp-panel @container p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-green)] leading-snug">
          <Globe2 className="h-4 w-4 shrink-0" />
          <span>{label}</span>
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {!isLoading && (hasValidRates ? (
            <span
              className={
                isLiveSpot
                  ? 'rounded-full border border-[var(--accent-green)]/40 bg-[var(--accent-green)]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-green)] whitespace-nowrap'
                  : 'rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] whitespace-nowrap'
              }
            >
              {isLiveSpot ? 'Live Spot' : 'Cached Estimate'}
            </span>
          ) : isError ? (
            <span className="rounded-full border border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-amber)] whitespace-nowrap">
              Rate Offline
            </span>
          ) : null)}
          {zeroVaultBalance && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-amber)]/55 bg-[var(--accent-amber)]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-amber)] whitespace-nowrap">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              Vault: 0 SOL
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-green)]/40 bg-[var(--accent-green)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-green)] whitespace-nowrap">
            <Lock className="h-3 w-3 shrink-0" />
            Double-Spend Lock Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 @[480px]:grid-cols-3 gap-2.5 @[480px]:gap-3">
        <div className="gp-panel-elevated flex items-center justify-between gap-3 px-4 py-3 @[480px]:flex-col @[480px]:items-start @[480px]:justify-between @[480px]:p-3.5">
          <p className="text-xs @[480px]:text-[11px] font-medium text-[var(--text-muted)] leading-snug">
            Solana Payout
          </p>
          <p className="text-base @[480px]:text-lg font-bold gp-hero-num tabular-nums whitespace-nowrap shrink-0">
            {solAmount.toFixed(4)} SOL
          </p>
        </div>
        <div className="gp-panel-elevated flex items-center justify-between gap-3 px-4 py-3 @[480px]:flex-col @[480px]:items-start @[480px]:justify-between @[480px]:p-3.5">
          <p className="text-xs @[480px]:text-[11px] font-medium text-[var(--text-muted)] leading-snug">
            {isLiveSpot ? 'USD Value (Live Spot)' : 'USD Value (Est.)'}
          </p>
          <p className="text-base @[480px]:text-lg font-bold gp-hero-num text-[var(--accent-green)] tabular-nums whitespace-nowrap shrink-0">
            {isLoading
              ? 'Loading...'
              : usdValue !== null
                ? `$${usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : '—'}
          </p>
        </div>
        <div className="gp-panel-elevated flex items-center justify-between gap-3 px-4 py-3 @[480px]:flex-col @[480px]:items-start @[480px]:justify-between @[480px]:p-3.5">
          <p className="text-xs @[480px]:text-[11px] font-medium text-[var(--text-muted)] leading-snug">
            Est. ETB Equiv.
          </p>
          <p className="text-base @[480px]:text-lg font-bold gp-hero-num text-[var(--accent-mint)] tabular-nums whitespace-nowrap shrink-0">
            {isLoading
              ? 'Loading...'
              : etbValue !== null
                ? `~${Math.round(etbValue).toLocaleString('en-US')} ETB`
                : '—'}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-1 @[480px]:flex-row @[480px]:items-center @[480px]:justify-between pt-1 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5 text-[var(--accent-green)] font-semibold">
          <Zap className="h-3.5 w-3.5 shrink-0" />
          <span>~0.4s Solana Slot Time (1–3s RPC Finality)</span>
        </span>
        <span className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          Direct wallet settlement without bank delays
        </span>
      </div>
    </div>
  );
}
