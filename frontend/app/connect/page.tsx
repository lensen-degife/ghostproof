'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WalletButton } from '@pollar/react';
import { ArrowRight, Briefcase, Code2, Globe, ShieldCheck, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/layout/Sidebar';
import { useAppState } from '@/components/providers/AppProviders';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { cn, isValidSolanaAddress, truncateAddress } from '@/lib/utils';

export default function ConnectPage() {
  const router = useRouter();
  const { role, setRole } = useAppState();
  const {
    isAuthenticated,
    isPollarAuthenticated,
    address,
    manualAddress,
    setManualAddress,
    loginWithGoogle,
    openLoginModal,
  } = useSolanaWallet();

  const [pubkeyDraft, setPubkeyDraft] = useState(manualAddress);

  const handleSavePubkey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidSolanaAddress(pubkeyDraft)) {
      toast.error('Enter a valid base58 Solana Devnet public key.');
      return;
    }
    setManualAddress(pubkeyDraft);
    toast.success('Solana Devnet address saved for judge/demo use.');
  };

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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 mb-2">
            Solana Devnet · Pollar Auth
          </span>
          <h1 className="text-2xl font-bold">Connect Solana Wallet & Choose Role</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Sign in with Pollar (Google social wallet or Solana wallet) or paste a Solana Devnet public key for testing.
          </p>
        </div>

        {/* Step 1: Pollar Auth */}
        <div className="gp-panel-elevated p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              1. Pollar Solana Authentication
            </span>
            {isAuthenticated && address && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 font-mono">
                {truncateAddress(address)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPollarAuthenticated ? (
              <WalletButton />
            ) : (
              <>
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
                >
                  <Wallet className="h-4 w-4" />
                  Open Pollar Sign-In
                </button>
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold hover:border-[#4F7CFF]/50"
                >
                  <Globe className="h-4 w-4 text-[#7BA0FF]" />
                  Continue with Google (Pollar)
                </button>
              </>
            )}
          </div>

          {/* Optional Judge / Devnet Public Key Fallback */}
          <form onSubmit={handleSavePubkey} className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <label className="text-[11px] font-medium text-[var(--text-muted)] block">
              Or paste a Solana Devnet Public Key (judge / demo fallback)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={pubkeyDraft}
                onChange={(e) => setPubkeyDraft(e.target.value)}
                placeholder="Base58 Solana Devnet address (e.g. 9xQe...)"
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#4F7CFF]"
              />
              <button
                type="submit"
                className="rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/15 px-3.5 py-2 text-xs font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/25"
              >
                Use Key
              </button>
            </div>
          </form>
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
                Create Solana bounties, inspect AI referee verdicts, and trigger Tranche 2 persistence checks.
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
                Submit live URLs, get verified by Firecrawl + Gemini + ElevenLabs, and receive Devnet SOL.
              </p>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Connected directly to live Express + Supabase + Solana Devnet
          </span>
          <button
            type="button"
            onClick={handleContinue}
            className="w-full sm:w-auto gp-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
          >
            Enter GhostProof App
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
