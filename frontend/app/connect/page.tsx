'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { ArrowRight, Briefcase, Code2, ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/layout/Sidebar';
import { useAppState } from '@/components/providers/AppProviders';
import { cn, truncateAddress } from '@/lib/utils';

export default function ConnectPage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const { role, setRole } = useAppState();

  const handleContinue = () => {
    toast.success(`Signed in as ${role === 'client' ? 'Client' : 'Freelancer'}`);
    router.push('/dashboard');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 left-1/4 h-[460px] w-[460px] rounded-full bg-[#4F7CFF]/15 blur-[130px]" />
        <div className="absolute -bottom-32 right-1/4 h-[460px] w-[460px] rounded-full bg-[#3B5BDB]/15 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-xl gp-panel p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            ← Back to home
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold">Connect Wallet & Choose Role</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Connect any Web3 wallet via RainbowKit or enter demo mode to inspect both Client and Freelancer flows.
          </p>
        </div>

        {/* Step 1: Wallet Connect */}
        <div className="gp-panel-elevated p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              1. Wallet Authentication
            </span>
            {isConnected && address && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                Connected · {truncateAddress(address)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#4F7CFF]/15 flex items-center justify-center text-[#4F7CFF]">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">RainbowKit EVM Wallet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Configurable chain via env (`baseSepolia`, `base`, `arbitrum`, `polygon`)
                </p>
              </div>
            </div>
            <ConnectButton />
          </div>
        </div>

        {/* Step 2: Role Selection */}
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            2. Select Active Workspace Role
          </p>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setRole('client')}
              className={cn(
                'text-left rounded-2xl border p-4 transition-all',
                role === 'client'
                  ? 'border-[#4F7CFF] bg-[#4F7CFF]/15 shadow-[0_0_24px_-6px_rgba(79,124,255,0.45)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-white/20'
              )}
            >
              <div className="h-9 w-9 rounded-xl bg-[#4F7CFF]/20 flex items-center justify-center text-[#7BA0FF] mb-3">
                <Briefcase className="h-4 w-4" />
              </div>
              <p className="text-sm font-bold">Client (Payer)</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Create escrows, lock USDC, inspect AI referee verdicts, and manage releases.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole('freelancer')}
              className={cn(
                'text-left rounded-2xl border p-4 transition-all',
                role === 'freelancer'
                  ? 'border-[#4F7CFF] bg-[#4F7CFF]/15 shadow-[0_0_24px_-6px_rgba(79,124,255,0.45)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-white/20'
              )}
            >
              <div className="h-9 w-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Code2 className="h-4 w-4" />
              </div>
              <p className="text-sm font-bold">Freelancer (Builder)</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Submit live URLs or repos, track AI checks, monitor persistence, and receive USDC.
              </p>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Demo mode works offline with full mock state
          </span>
          <button
            type="button"
            onClick={handleContinue}
            className="w-full sm:w-auto gp-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
          >
            Enter Ghost-Proof App
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
