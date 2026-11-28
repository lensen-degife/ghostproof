'use client';

import Link from 'next/link';
import { ExternalLink, History, Send, ShieldCheck, Wallet as WalletIcon } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { AccentBar } from '@/components/ui/AccentBar';
import { BorderlessSavingsCard } from '@/components/ui/BorderlessSavingsCard';
import { CopyButton } from '@/components/ui/CopyButton';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { GlassCard } from '@/components/ui/GlassCard';
import { VerifyProofButton } from '@/components/ui/VerifyProofButton';
import { useEscrowVaultInfo, useStats } from '@/hooks/useEscrows';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { useSolanaBalance, useTransactions } from '@/hooks/useTransactions';
import { formatDateTime, formatSol, truncateAddress } from '@/lib/utils';
import type { Transaction } from '@/types';

export default function WalletPage() {
  const { t } = useAppState();
  const {
    address,
    isPollarAuthenticated,
    openLoginModal,
    openSendModal,
    openWalletBalanceModal,
    openTxHistoryModal,
  } = useSolanaWallet();
  const { data: solBalance } = useSolanaBalance(address);
  const { data: vaultInfo, isLoading: vaultLoading, isError: vaultError } = useEscrowVaultInfo();
  const { data: stats } = useStats();
  const { data: transactions, isLoading, error, refetch } = useTransactions();

  const columns: Column<Transaction>[] = [
    {
      key: 'type',
      header: 'Tranche / Bounty',
      render: (row) => (
        <div>
          <p className="font-semibold capitalize">{row.type.replace('_', ' ')}</p>
          <p className="text-xs text-[var(--text-muted)]">{row.escrowTitle || row.network}</p>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Escrow → Worker (Solana)',
      render: (row) => (
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span>{truncateAddress(row.fromAddress)}</span>
          <span className="text-[var(--text-muted)]">→</span>
          <span>{truncateAddress(row.toAddress)}</span>
          <CopyButton value={row.toAddress} label="Copied Solana address" />
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Payout',
      render: (row) => (
        <div>
          <p className="font-bold tabular-nums">{row.amount} SOL</p>
          <p className="text-[11px] text-[var(--text-muted)]">{row.network}</p>
        </div>
      ),
    },
    {
      key: 'proof',
      header: 'On-Chain Proof',
      render: (row) =>
        row.submissionId ? (
          <VerifyProofButton submissionId={row.submissionId} compact />
        ) : (
          <span className="text-xs text-[var(--text-muted)]">—</span>
        ),
    },
    {
      key: 'explorer',
      header: 'Solana Explorer',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-2 justify-end">
          <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
            {formatDateTime(row.createdAt)}
          </span>
          <a
            href={row.explorerUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-mono text-[#16D94B] hover:underline"
          >
            {truncateAddress(row.hash)}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      ),
    },
  ];

  return (
    <AppShell
      title={t.pages.walletTitle}
      subtitle={t.pages.walletSubtitle}
    >
      <div className="mb-6">
        <BorderlessSavingsCard
          solAmount={stats?.totalSolReleased || vaultInfo?.solBalance || 0.1}
          label="Borderless Payout Savings (Live SOL / USD / ETB)"
        />
      </div>

      <section className="gp-panel p-6 mb-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Connected Pollar Balance</p>
            <p className="text-3xl font-bold gp-hero-num tabular-nums mt-1">
              {address ? formatSol(solBalance ?? 0) : 'Not Connected'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Escrow Vault Balance</p>
            <p className="text-3xl font-bold gp-hero-num tabular-nums text-[#F5B83D] mt-1">
              {vaultLoading
                ? 'Checking...'
                : vaultError || !vaultInfo
                  ? 'Unavailable'
                  : typeof vaultInfo.solBalance === 'number'
                    ? formatSol(vaultInfo.solBalance)
                    : 'RPC Unavailable'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Total Verified Payouts</p>
            <p className="text-3xl font-bold gp-hero-num tabular-nums text-[#16D94B] mt-1">
              {formatSol(stats?.totalSolReleased ?? 0)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-2">
            <AccentBar color="#16D94B" />
            <p className="text-xs text-[var(--text-secondary)]">Escrow Vault Public Key</p>
            <p className="text-xs font-mono font-normal">
              {vaultLoading
                ? 'Checking...'
                : vaultError || !vaultInfo?.vaultAddress
                  ? 'Vault endpoint offline (404)'
                  : truncateAddress(vaultInfo.vaultAddress, 8, 6)}
            </p>
          </div>
          <div className="space-y-2">
            <AccentBar color="#07C927" />
            <p className="text-xs text-[var(--text-secondary)]">On-Chain Attestation</p>
            <p className="text-sm font-semibold">SPL Memo v2 (SHA-256)</p>
          </div>
          <div className="space-y-2">
            <AccentBar color="#64D2B4" />
            <p className="text-xs text-[var(--text-secondary)]">Live SOL Rate</p>
            <p className="text-sm font-semibold tabular-nums">
              {vaultLoading
                ? 'Checking...'
                : vaultError || !vaultInfo?.solUsd
                  ? 'Rate feed unavailable'
                  : `1 SOL ≈ $${vaultInfo.solUsd.toFixed(2)} / ~${Math.round(
                      vaultInfo.solUsd * (vaultInfo.usdEtb ?? vaultInfo.etbPerUsd ?? 163.7)
                    ).toLocaleString()} ETB`}
            </p>
          </div>
        </div>
      </section>

      <section className="gp-panel p-5 mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold">Pollar Solana Actions & Vault Cards</h2>
          <div className="flex flex-wrap gap-2">
            {isPollarAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={openWalletBalanceModal}
                  className="gp-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
                >
                  <WalletIcon className="h-3.5 w-3.5 text-[#16D94B]" /> Balance Modal
                </button>
                <button
                  type="button"
                  onClick={openSendModal}
                  className="gp-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold"
                >
                  <Send className="h-3.5 w-3.5" /> Send via Pollar
                </button>
                <button
                  type="button"
                  onClick={openTxHistoryModal}
                  className="gp-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
                >
                  <History className="h-3.5 w-3.5 text-[#64D2B4]" /> Pollar History
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="gp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Connect Pollar Solana Wallet
              </button>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <GlassCard
            badgeLabel="Solana Devnet"
            title="Connected Pollar Wallet"
            subtitle={address ? truncateAddress(address) : 'Not signed in'}
            footerRight={address ? formatSol(solBalance ?? 0) : '—'}
            theme="blue"
          />
          <GlassCard
            badgeLabel="Escrow Reserve"
            title="Server Escrow Vault"
            subtitle={vaultInfo?.vaultAddress ? truncateAddress(vaultInfo.vaultAddress) : '—'}
            footerRight={typeof vaultInfo?.solBalance === 'number' ? formatSol(vaultInfo.solBalance) : '—'}
            theme="amber"
          />
          <GlassCard
            badgeLabel="Memo v2 Attested"
            title="Verified Releases"
            subtitle={`${transactions?.length ?? 0} Devnet Txs`}
            footerRight={formatSol(stats?.totalSolReleased ?? 0)}
            theme="emerald"
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">On-Chain Solana Payout History</h2>
          <Link href="/escrows" className="text-xs font-semibold text-[#16D94B] hover:underline">
            Browse Bounties →
          </Link>
        </div>
        <DataTable
          data={transactions || []}
          columns={columns}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          error={error ? (error as Error).message : null}
          onRetry={() => refetch()}
          emptyTitle="No Solana Devnet payouts yet"
          emptyDescription="Verify a live deliverable URL to trigger Tranche 1 (50% SOL) and record an on-chain Memo v2 transaction."
        />
      </section>
    </AppShell>
  );
}
