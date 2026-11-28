'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WalletButton } from '@pollar/react';
import { ArrowRight, Briefcase, Code2, Globe, Loader2, ShieldAlert, ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/layout/Sidebar';
import { useAppState } from '@/components/providers/AppProviders';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { USE_MOCKS } from '@/lib/api';
import { cn, isValidSolanaAddress, truncateAddress } from '@/lib/utils';

export default function ConnectPage() {
  const router = useRouter();
  const { role, setRole } = useAppState();
  const {
    isAuthenticated,
    isPollarAuthenticated,
    isLoading,
    address,
    manualAddress,
    setManualAddress,
    loginWithGoogle,
    openLoginModal,
    networkMismatch,
    switchToDevnet,
    simulateWrongNetwork,
  } = useSolanaWallet();

  const [pubkeyDraft, setPubkeyDraft] = useState(manualAddress);

  const handleSavePubkey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidSolanaAddress(pubkeyDraft)) {
      toast.error('Enter a valid base58 Solana Devnet public key.');
      return;
    }
    setManualAddress(pubkeyDraft);
    toast.success('Solana Devnet address saved.');
  };

  const handleContinue = () => {
    toast.success(`Signed in as ${role === 'client' ? 'Client' : 'Freelancer'}`);
    router.push('/dashboard');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div
          className="absolute -top-40 -left-40 h-[420px] w-[420px] rounded-full opacity-[0.05] blur-[140px]"
          style={{ background: '#7BEA5A' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-xl gp-panel p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[#7BEA5A] transition-colors"
          >
            ← Back to home
          </Link>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7BEA5A]/45 bg-[#7BEA5A]/10 px-3 py-0.5 text-[11px] font-semibold text-[#7BEA5A]">
              Solana Devnet · Pollar Auth
            </span>
            {USE_MOCKS && (
              <span className="inline-flex rounded-full border border-[#F5B83D]/50 bg-[#F5B83D]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#F5B83D]">
                Demo data
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-[-0.02em]">Connect Solana Wallet & Choose Role</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Sign in with Pollar (Google social wallet or Solana wallet) or paste a Solana Devnet public key.
          </p>
        </div>

        <div className="gp-panel-elevated p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              1. Pollar Solana Authentication
            </span>
            {isLoading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2DD4BF]/50 bg-[#2DD4BF]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2DD4BF]">
                <Loader2 className="h-3 w-3 animate-spin" /> Connecting...
              </span>
            ) : isAuthenticated && address ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7BEA5A]/50 bg-[#7BEA5A]/10 px-2.5 py-0.5 text-xs font-semibold text-[#7BEA5A] font-mono">
                  <span className="h-4 w-4 rounded-full gp-brand-gradient inline-flex items-center justify-center text-[9px] font-extrabold text-[#0A0A0A]">
                    {address.slice(0, 2)}
                  </span>
                  {truncateAddress(address)}
                </span>
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                    networkMismatch
                      ? 'border-[#F5B83D]/55 bg-[#F5B83D]/10 text-[#F5B83D]'
                      : 'border-[#7BEA5A]/45 bg-[#7BEA5A]/10 text-[#7BEA5A]'
                  )}
                >
                  {networkMismatch ? 'Wrong Network' : 'Solana Devnet'}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPollarAuthenticated ? (
              <WalletButton />
            ) : (
              <>
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold active:scale-[0.97]"
                >
                  <Wallet className="h-4 w-4" />
                  Open Pollar Sign-In
                </button>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="gp-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold"
                >
                  <Globe className="h-4 w-4 text-[#7BEA5A]" />
                  Continue with Google
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                if (networkMismatch) {
                  switchToDevnet();
                  toast.success('Switched to Solana Devnet.');
                } else {
                  simulateWrongNetwork();
                  toast.warning('Wrong network detected (Mainnet). GhostProof requires Devnet.', {
                    action: {
                      label: 'Switch Network',
                      onClick: () => {
                        switchToDevnet();
                        toast.success('Switched back to Solana Devnet.');
                      },
                    },
                  });
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[#F5B83D]/60 hover:text-[#F5B83D] transition-colors"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {networkMismatch ? 'Switch to Devnet' : 'Test Network Mismatch'}
            </button>
          </div>

          <form onSubmit={handleSavePubkey} className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <label className="text-[11px] font-medium text-[var(--text-muted)] block">
              Or paste a Solana Devnet Public Key (judge / demo fallback)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={pubkeyDraft}
                onChange={(e) => setPubkeyDraft(e.target.value)}
                placeholder="Base58 Solana Devnet address"
                className="gp-input flex-1 px-3.5 py-2 text-xs font-mono"
              />
              <button
                type="submit"
                className="gp-btn-secondary px-4 py-2 text-xs font-semibold text-[#7BEA5A]"
              >
                Use Key
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            2. Select Active Workspace Role
          </p>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setRole('client')}
              className={cn(
                'text-left rounded-[20px] border p-4 transition-colors',
                role === 'client'
                  ? 'border-[#7BEA5A] bg-[var(--bg-surface-elevated)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-white/20'
              )}
            >
              <div className="h-9 w-9 rounded-xl gp-brand-gradient flex items-center justify-center text-[#0A0A0A] mb-3">
                <Briefcase className="h-4 w-4" />
              </div>
              <p className="text-sm font-bold">Client (Payer)</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Create Solana bounties, inspect AI referee verdicts, and manage Tranche 2 persistence checks.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole('freelancer')}
              className={cn(
                'text-left rounded-[20px] border p-4 transition-colors',
                role === 'freelancer'
                  ? 'border-[#7BEA5A] bg-[var(--bg-surface-elevated)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-white/20'
              )}
            >
              <div className="h-9 w-9 rounded-xl gp-brand-gradient flex items-center justify-center text-[#0A0A0A] mb-3">
                <Code2 className="h-4 w-4" />
              </div>
              <p className="text-sm font-bold">Freelancer (Builder)</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Submit live URLs, get verified by Firecrawl + Gemini + ElevenLabs, and receive Devnet SOL.
              </p>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4 text-[#7BEA5A]" />
            Connected to live Express + Supabase + Solana Devnet
          </span>
          <button
            type="button"
            onClick={handleContinue}
            className="w-full sm:w-auto gp-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold"
          >
            Enter GhostProof App
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
