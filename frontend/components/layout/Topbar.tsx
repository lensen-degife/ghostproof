'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { WalletButton } from '@pollar/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  FileCheck2,
  LayoutDashboard,
  Loader2,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  UploadCloud,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { HideOnScroll } from '@/components/motion/MotionPrimitives';
import { useAppState } from '@/components/providers/AppProviders';
import { Tooltip } from '@/components/ui/Tooltip';
import { useApiHealth } from '@/hooks/useEscrows';
import { useMarkNotificationsRead, useNotifications } from '@/hooks/useNotifications';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { USE_MOCKS } from '@/lib/api';
import { LANGUAGE_META, SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/lib/i18n';
import { popoverScale } from '@/lib/motion';
import { NAV_STYLE } from '@/lib/uiConfig';
import { cn, formatRelativeTime, truncateAddress } from '@/lib/utils';
import { BrandLogo } from './Sidebar';

const TOP_TABS = [
  { href: '/dashboard', key: 'dashboard' },
  { href: '/escrows', key: 'escrows' },
  { href: '/wallet', key: 'walletTab' },
  { href: '/referee', key: 'refereeCenter' },
  { href: '/settings', key: 'settings' },
] as const;

const MOBILE_BOTTOM_TABS = [
  { href: '/dashboard', key: 'homeTab', icon: LayoutDashboard },
  { href: '/escrows', key: 'escrows', icon: FileCheck2 },
  { href: '/submit', key: 'submitTab', icon: UploadCloud },
  { href: '/wallet', key: 'walletTab', icon: Wallet },
] as const;

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    role,
    toggleRole,
    language,
    setLanguage,
    t,
    searchQuery,
    setSearchQuery,
    setMobileMenuOpen,
    commandPaletteOpen,
    setCommandPaletteOpen,
  } = useAppState();
  const {
    address,
    isPollarAuthenticated,
    isLoading: walletLoading,
    openLoginModal,
    networkMismatch,
    switchToDevnet,
  } = useSolanaWallet();
  const { data: notifications } = useNotifications();
  const { data: healthData, isLoading: healthLoading, isError: healthError } = useApiHealth();
  const markAllRead = useMarkNotificationsRead();

  const [searchFocused, setSearchFocused] = useState(false);
  const [headerFocused, setHeaderFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  const { hidden, scrolled, scrollY } = useScrollDirection({
    paused: searchFocused || headerFocused || notifOpen || langOpen || commandPaletteOpen,
  });

  // Expose live --navbar-offset CSS variable so sticky bars slide seamlessly
  useEffect(() => {
    document.documentElement.style.setProperty('--navbar-offset', hidden ? '0px' : '72px');
  }, [hidden]);

  // Close popovers on outside click / Esc / route change
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setNotifOpen(false);
      setLangOpen(false);
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    if (!notifOpen && !langOpen) return;
    const onDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setLangOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [notifOpen, langOpen]);

  // Network mismatch warning toast with Switch Network action
  useEffect(() => {
    if (!networkMismatch) return;
    toast.warning('Solana RPC mismatch detected — GhostProof settles on Devnet.', {
      id: 'gp-network-mismatch',
      action: {
        label: 'Switch to Devnet',
        onClick: () => {
          switchToDevnet();
          toast.success('Switched target network to Solana Devnet.');
        },
      },
    });
  }, [networkMismatch, switchToDevnet]);

  const handleSelectLanguage = (code: SupportedLanguage) => {
    setLanguage(code);
    setLangOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/escrows?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header
      onFocus={() => setHeaderFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHeaderFocused(false);
        }
      }}
      className={cn(
        'fixed top-0 right-0 left-0 z-30 transition-[left] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none',
        NAV_STYLE === 'sidebar' && 'lg:left-[var(--sidebar-w,260px)]'
      )}
    >
      <HideOnScroll
        hidden={hidden}
        className={cn(
          'pointer-events-auto h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 bg-[var(--bg-canvas)]/95 transition-colors',
          scrolled ? 'border-b border-[var(--border-subtle)]' : 'border-b border-transparent'
        )}
      >
        {/* Left: Mobile menu + Logo (mobile) + Search bar with Cmd/Ctrl+K hint */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden h-9 w-9 shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="lg:hidden shrink-0">
            <BrandLogo collapsed />
          </div>

          {NAV_STYLE === 'top' ? (
            <div className="flex items-center gap-6">
              <div className="hidden lg:block">
                <BrandLogo />
              </div>
              <nav aria-label="Top navigation" className="hidden lg:flex items-center gap-1.5">
                {TOP_TABS.map((tab) => {
                  const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      className={cn(
                        'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                        active
                          ? 'gp-nav-active'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      {t.nav[tab.key]}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ) : (
            <form onSubmit={handleSearchSubmit} className="hidden sm:block relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.topbar.searchPlaceholder}
                aria-label="Search Solana escrows, wallets, verdicts"
                className="gp-input w-full rounded-full pl-10 pr-16 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label="Open quick command palette (Ctrl+K)"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
              >
                ⌘K
              </button>
            </form>
          )}
        </div>

        {/* Right: Operational status + Network badge + Icons + Wallet */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile quick Cmd+K trigger */}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Search escrows and commands"
            className="sm:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Live API Health dot + Network pill */}
          <div className="hidden xl:flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                healthLoading
                  ? 'bg-[#F5B83D]'
                  : healthError || !healthData?.ok
                    ? 'bg-[#FF6B6B]'
                    : 'bg-[#07C927]'
              )}
            />
            <span className="text-[var(--text-secondary)]">
              {USE_MOCKS
                ? t.topbar.mockMode
                : healthLoading
                  ? t.topbar.checkingApi
                  : healthError || !healthData?.ok
                    ? t.topbar.apiOffline
                    : t.topbar.apiOnline}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className={networkMismatch ? 'text-[#F5B83D]' : 'text-[#16D94B]'}>
              {networkMismatch ? 'Wrong Net' : 'Solana Devnet'}
            </span>
          </div>

          {networkMismatch && (
            <button
              type="button"
              onClick={() => {
                switchToDevnet();
                toast.success('Switched to Solana Devnet');
              }}
              className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#F5B83D]/55 bg-[#F5B83D]/10 px-3 py-1.5 text-[11px] font-semibold text-[#F5B83D]"
            >
              <AlertTriangle className="h-3 w-3" />
              Switch Network
            </button>
          )}

          {USE_MOCKS && (
            <span className="inline-flex rounded-full border border-[#F5B83D]/50 bg-[#F5B83D]/10 px-2.5 py-1 text-[10px] font-bold text-[#F5B83D]">
              Demo data
            </span>
          )}

          {/* Role badge (desktop) */}
          <Tooltip content="Switch Client / Freelancer view" side="bottom">
            <button
              type="button"
              onClick={toggleRole}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#07C927] transition-colors"
            >
              <UserCheck className="h-3.5 w-3.5 text-[var(--accent-green)]" />
              <span>{role === 'client' ? t.nav.client : t.nav.freelancer}</span>
            </button>
          </Tooltip>

          {/* Circular Disputes icon */}
          <Tooltip content="Disputes & Blocks" side="bottom">
            <Link
              href="/disputes"
              aria-label="Disputes and flagged submissions"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/25 transition-colors"
            >
              <Mail className="h-4 w-4" />
            </Link>
          </Tooltip>

          {/* Circular Notifications Bell with animated popover */}
          <div ref={notifRef} className="relative">
            <Tooltip content={`Notifications (${unreadCount} unread)`} side="bottom">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/25 transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#07C927]" />
                )}
              </button>
            </Tooltip>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  variants={popoverScale}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute right-0 mt-2 w-80 max-w-[90vw] gp-modal p-4 z-50 origin-top-right"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                    <span className="text-xs font-bold">{t.topbar.liveAlerts}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          await markAllRead.mutateAsync();
                          toast.success('Alerts marked read');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16D94B] hover:underline"
                      >
                        <CheckCheck className="h-3 w-3" /> {t.topbar.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="mt-2.5 max-h-60 overflow-y-auto space-y-2">
                    {!notifications?.length ? (
                      <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                        {t.topbar.noAlerts}
                      </p>
                    ) : (
                      notifications.slice(0, 4).map((n) => (
                        <Link
                          key={n.id}
                          href={n.escrowId ? `/escrows/${n.escrowId}` : '/notifications'}
                          onClick={() => setNotifOpen(false)}
                          className="block rounded-xl border border-transparent hover:border-white/15 bg-[var(--bg-surface-elevated)] p-2.5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold truncate">{n.title}</span>
                            <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                              {formatRelativeTime(n.createdAt)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                  <Link
                    href="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="mt-3 block text-center text-xs font-semibold text-[#16D94B] hover:underline"
                  >
                    {t.topbar.viewAllAlerts}
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme toggle */}
          <Tooltip content={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} side="bottom">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/25 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </Tooltip>

          {/* Language selector dropdown */}
          <div ref={langRef} className="relative">
            <Tooltip
              content={`${t.settings.language}: ${LANGUAGE_META[language].nativeName}`}
              side="bottom"
            >
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-expanded={langOpen}
                aria-label={`Current language ${LANGUAGE_META[language].nativeName}`}
                className="flex h-9 px-2.5 items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:border-white/25 transition-colors"
              >
                <span className="text-sm">{LANGUAGE_META[language].flag}</span>
                <span className="hidden md:inline text-[11px] text-[var(--text-secondary)]">
                  {LANGUAGE_META[language].code}
                </span>
              </button>
            </Tooltip>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  variants={popoverScale}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  role="listbox"
                  aria-label={t.settings.language}
                  className="absolute right-0 mt-2 w-52 max-h-72 overflow-y-auto gp-thin-scroll gp-modal p-1.5 z-50 origin-top-right space-y-0.5"
                >
                  {SUPPORTED_LANGUAGES.map((code) => {
                    const meta = LANGUAGE_META[code];
                    const active = language === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => handleSelectLanguage(code)}
                        className={cn(
                          'w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                          active
                            ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]/60 hover:text-[var(--text-primary)]'
                        )}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span>{meta.flag}</span>
                          <span className="truncate">{meta.nativeName}</span>
                        </span>
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-[#07C927] shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Wallet Flow: Connecting (spinner) -> Connected (avatar + address) -> Crisp White Pill */}
          <div className="flex items-center">
            {walletLoading ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#07C927]" />
                <span className="hidden sm:inline">{t.topbar.connecting}</span>
              </span>
            ) : isPollarAuthenticated ? (
              <WalletButton />
            ) : address ? (
              <Link
                href="/connect"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[var(--bg-surface-elevated)] pl-2 pr-3 py-1.5 text-xs font-mono font-normal text-[var(--text-primary)] hover:border-white/30 transition-colors"
              >
                <span className="h-5 w-5 rounded-full bg-[#07C927] flex items-center justify-center text-[9px] font-medium text-[#0A0A0A]">
                  {address.slice(0, 2)}
                </span>
                <span className="hidden sm:inline">{truncateAddress(address)}</span>
                <ArrowRight className="h-3 w-3 text-[var(--text-secondary)]" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="gp-btn-primary inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 text-xs font-medium active:scale-[0.97]"
              >
                <span className="sm:hidden">Wallet</span>
                <span className="hidden sm:inline">{t.topbar.connectWallet}</span>
              </button>
            )}
          </div>
        </div>
      </HideOnScroll>

      {/* Hidden marker for debug inspection of scrollY if needed */}
      <span className="sr-only" data-scroll-y={Math.round(scrollY)} />
    </header>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useAppState();

  return (
    <nav
      aria-label="Mobile quick tabs"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-2 grid grid-cols-4 items-center"
    >
      {MOBILE_BOTTOM_TABS.map((tab) => {
        const active =
          pathname === tab.href ||
          (tab.href === '/escrows' &&
            pathname.startsWith('/escrows/') &&
            pathname !== '/escrows/new');
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-colors',
              active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
            )}
          >
            <Icon className={cn('h-4 w-4', active && 'text-[#07C927]')} />
            <span>{t.nav[tab.key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
