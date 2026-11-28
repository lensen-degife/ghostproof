'use client';

import { useState } from 'react';
import {
  ArrowUpDown,
  Coins,
  DollarSign,
  ExternalLink,
  Globe2,
  Plus,
  Send,
  ShieldCheck,
  Wallet as WalletIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { CopyButton } from '@/components/ui/CopyButton';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { GlassCard } from '@/components/ui/GlassCard';
import { SparklineCard } from '@/components/ui/SparklineCard';
import { useCreateTransfer, useTransactions, useWalletBalances } from '@/hooks/useTransactions';
import { formatDateTime, formatUsd, getErrorMessage, truncateAddress } from '@/lib/utils';
import type { CurrencyCode, Transaction } from '@/types';

export default function WalletPage() {
  const { data: balances } = useWalletBalances();
  const { data: transactions, isLoading, error, refetch } = useTransactions();
  const createTransfer = useCreateTransfer();

  const [mode, setMode] = useState<'deposit' | 'withdraw' | 'cross_border'>('cross_border');
  const [amount, setAmount] = useState('1250');
  const [currency, setCurrency] = useState<CurrencyCode>('USDC');
  const [recipient, setRecipient] = useState('0x9A2E41C08D77B14E6230F1A84C29D7B112E590A1');
  const [country, setCountry] = useState('Argentina');

  const totalUsd = balances?.reduce((a, b) => a + b.usdValue, 0) ?? 191702.06;
  const availableUsd = balances?.reduce((a, b) => a + b.available, 0) ?? 129534.0;
  const lockedUsd = balances?.reduce((a, b) => a + b.lockedInEscrow, 0) ?? 62168.06;

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount) || 0;
    if (num <= 0) {
      toast.error('Enter a valid positive amount.');
      return;
    }
    try {
      const tx = await createTransfer.mutateAsync({
        mode,
        amount: num,
        currency,
        toAddress: recipient,
        destinationCountry: country,
      });
      toast.success(
        `${mode === 'deposit' ? 'Deposited' : mode === 'withdraw' ? 'Withdrew' : 'Sent'} ${tx.amount} ${tx.currency} · Settled in ${tx.settlementTimeSec}s`
      );
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Transfer failed'));
    }
  };

  const columns: Column<Transaction>[] = [
    {
      key: 'type',
      header: 'Type / Escrow',
      render: (row) => (
        <div>
          <p className="font-semibold capitalize">{row.type.replace('_', ' ')}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {row.escrowTitle || row.destinationCountry || 'Wallet Vault'}
          </p>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'From → To',
      render: (row) => (
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span>{truncateAddress(row.fromAddress)}</span>
          <span className="text-[var(--text-muted)]">→</span>
          <span>{truncateAddress(row.toAddress)}</span>
          <CopyButton value={row.toAddress} label="Copied destination address" />
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <div>
          <p className="font-bold tabular-nums">
            {row.amount.toLocaleString()} {row.currency}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            Fee ${row.feeUsd.toFixed(2)} · {row.settlementTimeSec}s
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 capitalize">
          {row.status}
        </span>
      ),
    },
    {
      key: 'explorer',
      header: 'Tx Hash',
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
            className="inline-flex items-center gap-1 text-xs font-mono text-[#7BA0FF] hover:underline"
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
      title="Wallet & Borderless Payments"
      subtitle="Manage multi-currency stablecoins, lock escrow funds, and send instant zero-border payouts."
    >
      {/* Top Screenshot-style Totals + Colored Accent Bars */}
      <section className="gp-panel p-6 mb-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Total Balance</p>
            <p className="text-3xl font-bold tabular-nums mt-1">{formatUsd(totalUsd)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Available Liquidity</p>
            <p className="text-3xl font-bold tabular-nums mt-1">{formatUsd(availableUsd)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Locked in Escrow</p>
            <p className="text-3xl font-bold tabular-nums text-[#7BA0FF] mt-1">
              {formatUsd(lockedUsd)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {balances?.map((b) => (
            <div key={b.currency} className="space-y-2.5">
              <AccentBar color={b.accentColor} />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: b.accentColor }}
                  />
                  {b.name}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{b.currency}</span>
              </div>
              <p className="text-lg font-bold tabular-nums">{formatUsd(b.usdValue)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Exchange-Style Deposit/Withdraw/Cross-Border Panel + 4 Sparkline Currency Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        <form onSubmit={handleTransfer} className="xl:col-span-4 gp-panel p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Instant Transfer</h2>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'deposit' | 'withdraw' | 'cross_border')}
              aria-label="Transfer mode"
              className="rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-xs font-semibold text-[#7BA0FF] focus:outline-none"
            >
              <option value="cross_border">Cross-Border</option>
              <option value="deposit">Deposit</option>
              <option value="withdraw">Withdraw</option>
            </select>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 flex items-center justify-between gap-2">
              <input
                type="number"
                min={1}
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-label="Transfer amount"
                className="w-full bg-transparent text-lg font-bold tabular-nums focus:outline-none"
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs font-bold focus:outline-none"
              >
                <option value="USDC">USDC</option>
                <option value="USDT">USDT</option>
                <option value="EURC">EURC</option>
                <option value="SOL">SOL</option>
              </select>
            </div>

            <div className="flex justify-center -my-3 relative z-10">
              <span className="h-8 w-8 rounded-full bg-[#4F7CFF] text-white flex items-center justify-center shadow-lg">
                <ArrowUpDown className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Destination Corridor</span>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="bg-transparent font-semibold text-[#7BA0FF] focus:outline-none"
                >
                  <option value="Argentina">Argentina (Instant)</option>
                  <option value="Nigeria">Nigeria (Instant)</option>
                  <option value="India">India (Instant)</option>
                  <option value="Poland">Poland (Instant)</option>
                  <option value="Japan">Japan (Instant)</option>
                </select>
              </div>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Destination wallet 0x..."
                className="w-full bg-transparent text-xs font-mono text-[var(--text-primary)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[var(--text-secondary)]">Est. settlement: ~1.6 sec</span>
              <span className="font-semibold text-emerald-400">Fee $0.02</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={createTransfer.isPending}
            className="w-full gp-btn-primary rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2"
          >
            <Send className="h-4 w-4" />
            {createTransfer.isPending ? 'Settling...' : `Send ${amount || 0} ${currency}`}
          </button>
        </form>

        <div className="xl:col-span-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {balances?.map((b, idx) => {
            const Icons = [DollarSign, Coins, WalletIcon, Globe2];
            return (
              <SparklineCard
                key={b.currency}
                title={b.name}
                ticker={b.currency}
                value={formatUsd(b.usdValue)}
                deltaPercent={b.deltaPercent}
                data={b.sparkline}
                metaLeftLabel="Available"
                metaLeftValue={b.available.toLocaleString()}
                metaRightLabel="Locked"
                metaRightValue={b.lockedInEscrow.toLocaleString()}
                watermarkIcon={Icons[idx % Icons.length]}
              />
            );
          })}
        </div>
      </section>

      {/* Accounts & Escrow Cards (Glassmorphism row) */}
      <section className="gp-panel p-5 mb-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Connected Vaults & Settlement Rails</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <ShieldCheck className="h-4 w-4" /> Borderless USDC Enabled
          </span>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <GlassCard
            badgeLabel="Base USDC"
            title="Primary Treasury Vault"
            subtitle="0x71C9...83E2"
            footerRight="$112,450"
            theme="blue"
          />
          <GlassCard
            badgeLabel="Escrow Reserve"
            title="Locked Milestone Pool"
            subtitle="7 Active Vaults"
            footerRight="$62,168"
            theme="amber"
          />
          <GlassCard
            badgeLabel="EURC Rail"
            title="SEPA / Euro Stablecoin"
            subtitle="Instant FX Bridge"
            footerRight="€4,800"
            theme="rose"
          />
          <GlassCard
            badgeLabel="Solana Devnet"
            title="High-Speed Bounty Vault"
            subtitle="82.5 SOL Reserve"
            footerRight="$14,247"
            theme="emerald"
          />
        </div>
        <button
          type="button"
          onClick={() => toast.info('Use the Connect Wallet button in the top bar to link an additional EVM address.')}
          className="gp-dashed-add w-full rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-semibold text-[#7BA0FF]"
        >
          <Plus className="h-4 w-4" />
          Add Payment Method or Settlement Wallet
        </button>
      </section>

      {/* Transaction History */}
      <section className="space-y-3">
        <h2 className="text-base font-bold">Transaction History</h2>
        <DataTable
          data={transactions || []}
          columns={columns}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          error={error ? (error as Error).message : null}
          onRetry={() => refetch()}
        />
      </section>
    </AppShell>
  );
}
