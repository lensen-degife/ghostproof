'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WalletButton } from '@pollar/react';
import { Bell, Mail, Menu, Moon, Search, Sun, UserCheck, Wallet } from 'lucide-react';
import { useAppState, type LanguageCode } from '@/components/providers/AppProviders';
import { useNotifications } from '@/hooks/useNotifications';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { cn, truncateAddress } from '@/lib/utils';

const FLAGS: Record<LanguageCode, { flag: string; label: string }> = {
  en: { flag: '🇬🇧', label: 'EN' },
  es: { flag: '🇪🇸', label: 'ES' },
  fr: { flag: '🇫🇷', label: 'FR' },
  de: { flag: '🇩🇪', label: 'DE' },
};

export function Topbar() {
  const router = useRouter();
  const {
    theme,
    toggleTheme,
    role,
    toggleRole,
    language,
    setLanguage,
    searchQuery,
    setSearchQuery,
    setMobileMenuOpen,
  } = useAppState();
  const { address, isPollarAuthenticated, openLoginModal } = useSolanaWallet();
  const { data: notifications } = useNotifications();
  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  const cycleLanguage = () => {
    const order: LanguageCode[] = ['en', 'es', 'fr', 'de'];
    const next = order[(order.indexOf(language) + 1) % order.length];
    setLanguage(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/escrows?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Menu className="h-5 w-5" />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Solana bounties, wallets, verdicts..."
              aria-label="Search Solana bounties, wallets, verdicts"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#4F7CFF]/60 transition-colors"
            />
          </form>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Solana Devnet Badge */}
          <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Solana Devnet
          </span>

          {/* Role Switcher */}
          <button
            type="button"
            onClick={toggleRole}
            title="Switch active view between Client and Freelancer"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#4F7CFF]/30 bg-[#4F7CFF]/10 px-3 py-1.5 text-xs font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/20 transition-colors"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span className="capitalize">{role} View</span>
          </button>

          {/* Pollar Solana Wallet Connect */}
          <div className="hidden sm:flex items-center gap-2">
            {isPollarAuthenticated ? (
              <WalletButton />
            ) : address ? (
              <Link
                href="/connect"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/15 px-3 py-1.5 text-xs font-mono font-semibold text-[#7BA0FF]"
              >
                <Wallet className="h-3.5 w-3.5" />
                {truncateAddress(address)}
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="gp-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect Pollar
              </button>
            )}
          </div>

          {/* Notifications */}
          <Link
            href="/notifications"
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative rounded-xl p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#4F7CFF] shadow-[0_0_8px_#4F7CFF]" />
            )}
          </Link>

          {/* Disputes / Mail */}
          <Link
            href="/disputes"
            aria-label="Disputes and flagged submissions"
            className="hidden sm:inline-flex rounded-xl p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors"
          >
            <Mail className="h-4 w-4" />
          </Link>

          {/* Dark / Light Theme Toggle Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className={cn(
              'relative inline-flex h-7 w-12 items-center rounded-full border border-white/10 p-1 transition-colors',
              theme === 'dark' ? 'bg-[#1A1C3D]' : 'bg-slate-200'
            )}
          >
            <span
              className={cn(
                'flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#0B0B1F] shadow-sm transition-transform',
                theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
              )}
            >
              {theme === 'dark' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
            </span>
          </button>

          {/* Language Flag */}
          <button
            type="button"
            onClick={cycleLanguage}
            title={`Language: ${FLAGS[language].label} (click to switch)`}
            aria-label={`Current language ${FLAGS[language].label}`}
            className="h-8 w-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-sm hover:border-[#4F7CFF]/50 transition-colors"
          >
            {FLAGS[language].flag}
          </button>
        </div>
      </div>
    </header>
  );
}
