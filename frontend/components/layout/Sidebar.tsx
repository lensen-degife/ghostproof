'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FilePlus2,
  HelpCircle,
  LayoutDashboard,
  Scale,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useAppState } from '@/components/providers/AppProviders';
import { Tooltip } from '@/components/ui/Tooltip';
import { useDisputes } from '@/hooks/useDisputes';
import { useApiHealth, useEscrows } from '@/hooks/useEscrows';
import { useNotifications } from '@/hooks/useNotifications';
import { drawerLeft, EASE_OUT, MOTION_DURATION, SPRING_TACTILE } from '@/lib/motion';
import { NAV_STYLE } from '@/lib/uiConfig';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function BrandLogo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
    >
      <div className="h-9 w-9 shrink-0 rounded-xl bg-[#242426] border border-white/10 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M12 2.5L19.5 6.2V12.2C19.5 16.8 16.3 20.4 12 21.6C7.7 20.4 4.5 16.8 4.5 12.2V6.2L12 2.5Z"
            fill="#F5F5F5"
          />
          <path
            d="M9.3 12.2L11.2 14.1L15 9.9"
            stroke="#07C927"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
            GhostProof
          </span>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-[var(--text-secondary)] mt-0.5">
            Solana Escrow
          </span>
        </div>
      )}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    role,
    setRole,
    t,
  } = useAppState();
  const { data: escrows } = useEscrows();
  const { data: disputes } = useDisputes();
  const { data: notifications } = useNotifications();
  const { data: healthData, isError: healthError } = useApiHealth();
  const drawerRef = useRef<HTMLElement | null>(null);

  const activeEscrowsCount = escrows?.filter((e) => e.status !== 'completed').length ?? 0;
  const openDisputesCount = disputes?.filter((d) => !d.status.startsWith('resolved')).length ?? 0;
  const unreadNotifsCount = notifications?.filter((n) => !n.read).length ?? 0;

  // Close mobile drawer automatically on route change
  useEffect(() => {
    const id = requestAnimationFrame(() => setMobileMenuOpen(false));
    return () => cancelAnimationFrame(id);
  }, [pathname, setMobileMenuOpen]);

  // Body scroll lock + Esc + focus trap for mobile drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const firstFocusable = drawerRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      firstFocusable?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const sections: { label: string; items: NavItem[] }[] = [
    {
      label: t.nav.pages,
      items: [
        { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { href: '/escrows', label: t.nav.escrows, icon: FileCheck2, badge: activeEscrowsCount },
        { href: '/escrows/new', label: t.nav.createEscrow, icon: FilePlus2 },
        { href: '/submit', label: t.nav.submitWork, icon: UploadCloud },
        { href: '/wallet', label: t.nav.walletPay, icon: Wallet },
      ],
    },
    {
      label: t.nav.aiReferee,
      items: [
        { href: '/referee', label: t.nav.refereeCenter, icon: ShieldCheck },
        { href: '/persistence', label: t.nav.persistence, icon: Activity },
        { href: '/disputes', label: t.nav.disputes, icon: Scale, badge: openDisputesCount },
        { href: '/audit', label: t.nav.auditLog, icon: ScrollText },
      ],
    },
    {
      label: t.nav.support,
      items: [
        { href: '/notifications', label: t.nav.notifications, icon: Bell, badge: unreadNotifsCount },
        { href: '/settings', label: t.nav.settings, icon: Settings },
        { href: '/support', label: t.nav.helpDocs, icon: HelpCircle },
      ],
    },
  ];

  const renderSidebarContent = (isMobile: boolean) => {
    const collapsed = !isMobile && sidebarCollapsed;

    return (
      <div className="flex h-full flex-col justify-between overflow-hidden">
        {/* Top Pinned Logo + Collapse Control */}
        <div
          className={cn(
            'shrink-0 flex items-center justify-between h-[72px] border-b border-[var(--border-subtle)]',
            collapsed ? 'px-3 justify-center gap-1' : 'px-4'
          )}
        >
          <BrandLogo collapsed={collapsed} />
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="h-8 w-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <Tooltip content={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="right">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="h-7 w-7 shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#16D94B]/50 transition-colors"
              >
                {collapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" />
                ) : (
                  <ChevronLeft className="h-3.5 w-3.5" />
                )}
              </button>
            </Tooltip>
          )}
        </div>

        {/* Scrollable Middle Navigation */}
        <div className="flex-1 overflow-y-auto gp-sidebar-scroll py-4 px-3">
          <nav aria-label={isMobile ? 'Mobile navigation' : 'Main navigation'} className="space-y-5">
            {sections.map((section) => (
              <div key={section.label}>
                {!collapsed && (
                  <p className="px-3 mb-2 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--text-muted)]">
                    {section.label}
                  </p>
                )}
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const active =
                      pathname === item.href ||
                      (item.href === '/escrows' &&
                        pathname.startsWith('/escrows/') &&
                        pathname !== '/escrows/new');
                    const Icon = item.icon;

                    const linkNode = (
                      <Link
                        href={item.href}
                        onClick={() => isMobile && setMobileMenuOpen(false)}
                        className={cn(
                          'relative group flex items-center justify-between rounded-full px-3 py-2.5 text-sm font-medium transition-colors',
                          collapsed && 'justify-center px-2.5',
                          active
                            ? 'text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={isMobile ? 'sidebar-active-mobile' : 'sidebar-active-pill'}
                            transition={SPRING_TACTILE}
                            className="gp-nav-active pointer-events-none absolute inset-0 -z-10"
                          />
                        )}

                        <span className={cn('flex items-center gap-3 min-w-0', collapsed && 'justify-center')}>
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active
                                ? 'text-[var(--text-primary)]'
                                : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                            )}
                          />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </span>

                        {!collapsed && item.badge !== undefined && item.badge > 0 && (
                          <span
                            className={cn(
                              'rounded-md px-2 py-0.5 text-[10px] font-bold tabular-nums shrink-0',
                              active
                                ? 'bg-[#07C927]/20 text-[#16D94B]'
                                : 'bg-white/[0.07] text-[var(--text-secondary)]'
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );

                    return (
                      <li key={item.href}>
                        {collapsed ? (
                          <Tooltip content={item.label} side="right" className="w-full justify-center">
                            {linkNode}
                          </Tooltip>
                        ) : (
                          linkNode
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Pinned Role Switcher + System Status */}
        <div className="shrink-0 border-t border-[var(--border-subtle)] p-3 space-y-2.5 bg-[var(--bg-sidebar)]">
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <Tooltip content="View public overview" side="right" className="w-full justify-center">
                <Link
                  href="/"
                  aria-label="View public overview"
                  className="h-9 w-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/25 transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                </Link>
              </Tooltip>
              <Tooltip
                content={`Role: ${role === 'client' ? 'Client' : 'Freelancer'} (click to switch)`}
                side="right"
                className="w-full justify-center"
              >
                <button
                  type="button"
                  onClick={() => setRole(role === 'client' ? 'freelancer' : 'client')}
                  aria-label="Toggle active role"
                  className="h-10 w-10 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] flex items-center justify-center text-[var(--text-primary)] hover:border-[#07C927] transition-colors"
                >
                  {role === 'client' ? <UserCheck className="h-4 w-4" /> : <Briefcase className="h-4 w-4" />}
                </button>
              </Tooltip>
            </div>
          ) : (
            <>
              <div
                role="group"
                aria-label="Switch active workspace role"
                className="relative grid grid-cols-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-1 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setRole('client')}
                  className={cn(
                    'relative z-10 rounded-full py-1.5 font-semibold transition-colors cursor-pointer',
                    role === 'client'
                      ? 'text-[var(--on-brand)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {role === 'client' && (
                    <motion.span
                      layoutId={isMobile ? 'role-pill-mobile' : 'role-pill-desktop'}
                      transition={SPRING_TACTILE}
                      className="gp-brand-gradient absolute inset-0 -z-10 rounded-full"
                    />
                  )}
                  {t.nav.client}
                </button>
                <button
                  type="button"
                  onClick={() => setRole('freelancer')}
                  className={cn(
                    'relative z-10 rounded-full py-1.5 font-semibold transition-colors cursor-pointer',
                    role === 'freelancer'
                      ? 'text-[var(--on-brand)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {role === 'freelancer' && (
                    <motion.span
                      layoutId={isMobile ? 'role-pill-mobile' : 'role-pill-desktop'}
                      transition={SPRING_TACTILE}
                      className="gp-brand-gradient absolute inset-0 -z-10 rounded-full"
                    />
                  )}
                  {t.nav.freelancer}
                </button>
              </div>

              <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                  <span>{t.nav.failClosedGuard}</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-[10px]',
                      healthError ? 'text-[#FF6B6B]' : 'text-[#16D94B]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        healthError ? 'bg-[#FF6B6B]' : 'bg-[#07C927]'
                      )}
                    />
                    {healthError ? 'API Offline' : healthData?.ok ? 'Online' : 'Guard Ready'}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {t.nav.guardDesc}
                </p>
                <Link
                  href="/"
                  onClick={() => isMobile && setMobileMenuOpen(false)}
                  className="mt-2 inline-flex items-center text-[11px] font-semibold text-[var(--text-primary)] hover:text-[#16D94B] transition-colors"
                >
                  {t.nav.viewPublicOverview}
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {NAV_STYLE === 'sidebar' && (
        <motion.aside
          initial={false}
          animate={{ width: sidebarCollapsed ? 76 : 260 }}
          transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
          className="hidden lg:flex fixed top-0 left-0 bottom-0 z-40 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] overflow-hidden"
        >
          {renderSidebarContent(false)}
        </motion.aside>
      )}

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MOTION_DURATION.fast }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/75"
              aria-hidden="true"
            />
            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation drawer"
              variants={drawerLeft}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative z-10 w-[270px] max-w-[85vw] h-[100dvh] bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)]"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
