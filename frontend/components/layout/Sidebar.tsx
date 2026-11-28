'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Bell,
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
  UploadCloud,
  Wallet,
  X,
} from 'lucide-react';
import { useAppState } from '@/components/providers/AppProviders';
import { useDisputes } from '@/hooks/useDisputes';
import { useEscrows } from '@/hooks/useEscrows';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function BrandLogo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-3 focus:outline-none">
      <div className="relative h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-[#4F7CFF] via-[#3B5BDB] to-[#E11D48] p-[2px] shadow-[0_6px_20px_-4px_rgba(79,124,255,0.6)]">
        <div className="h-full w-full rounded-[10px] bg-[#0F1025] flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M12 2.5L20 6.5V12.5C20 17.2 16.6 20.8 12 22C7.4 20.8 4 17.2 4 12.5V6.5L12 2.5Z"
              fill="url(#gpShield)"
            />
            <path
              d="M9.5 12.2L11.3 14L15 10"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="gpShield" x1="4" y1="2.5" x2="20" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6E94FF" />
                <stop offset="1" stopColor="#3B5BDB" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
            Ghost-Proof
          </span>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-[#7BA0FF] mt-0.5">
            AI Escrow
          </span>
        </div>
      )}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed, mobileMenuOpen, setMobileMenuOpen } = useAppState();
  const { data: escrows } = useEscrows();
  const { data: disputes } = useDisputes();
  const { data: notifications } = useNotifications();

  const activeEscrowsCount = escrows?.filter((e) => e.status !== 'completed').length ?? 0;
  const openDisputesCount = disputes?.filter((d) => !d.status.startsWith('resolved')).length ?? 0;
  const unreadNotifsCount = notifications?.filter((n) => !n.read).length ?? 0;

  const sections: { label: string; items: NavItem[] }[] = [
    {
      label: 'PAGES',
      items: [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/escrows', label: 'Escrows', icon: FileCheck2, badge: activeEscrowsCount },
        { href: '/escrows/new', label: 'Create Escrow', icon: FilePlus2 },
        { href: '/submit', label: 'Submit Work', icon: UploadCloud },
        { href: '/wallet', label: 'Wallet & Pay', icon: Wallet },
      ],
    },
    {
      label: 'AI REFEREE',
      items: [
        { href: '/referee', label: 'Referee Center', icon: ShieldCheck },
        { href: '/persistence', label: 'Persistence', icon: Activity },
        { href: '/disputes', label: 'Disputes', icon: Scale, badge: openDisputesCount },
        { href: '/audit', label: 'Audit Log', icon: ScrollText },
      ],
    },
    {
      label: 'SUPPORT',
      items: [
        { href: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifsCount },
        { href: '/settings', label: 'Settings', icon: Settings },
        { href: '/support', label: 'Help & Docs', icon: HelpCircle },
      ],
    },
  ];

  const renderNav = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between py-5 px-3.5">
      <div>
        <div className="flex items-center justify-between px-2 mb-7">
          <BrandLogo collapsed={!isMobile && sidebarCollapsed} />
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="h-7 w-7 rounded-full border border-white/10 bg-[var(--bg-surface-elevated)] flex items-center justify-center text-[var(--text-secondary)] hover:text-white transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>

        <nav aria-label="Main navigation" className="space-y-6">
          {sections.map((section) => (
            <div key={section.label}>
              {(!sidebarCollapsed || isMobile) && (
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

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => isMobile && setMobileMenuOpen(false)}
                        className={cn(
                          'group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                          active
                            ? 'gp-nav-active text-white'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active
                                ? 'text-white'
                                : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                            )}
                          />
                          {(!sidebarCollapsed || isMobile) && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>
                        {(!sidebarCollapsed || isMobile) && (
                          <span className="flex items-center gap-1.5 shrink-0">
                            {item.badge !== undefined && item.badge > 0 && (
                              <span
                                className={cn(
                                  'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                  active
                                    ? 'bg-white/20 text-white'
                                    : 'bg-white/[0.07] text-[var(--text-secondary)]'
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                            <ChevronRight
                              className={cn(
                                'h-3.5 w-3.5 opacity-60',
                                active ? 'text-white' : 'text-[var(--text-muted)]'
                              )}
                            />
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {(!sidebarCollapsed || isMobile) && (
        <div className="mt-6 rounded-2xl border border-[#4F7CFF]/25 bg-gradient-to-br from-[#4F7CFF]/15 to-transparent p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
            <span>Fail-Closed Guard</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
            Unsure verdicts lock 100% of funds automatically.
          </p>
          <Link
            href="/"
            className="mt-2.5 inline-flex items-center text-[11px] font-semibold text-[#7BA0FF] hover:underline"
          >
            View public overview →
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] transition-all duration-200',
          sidebarCollapsed ? 'w-[78px]' : 'w-[250px]'
        )}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">{renderNav(false)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-[265px] max-w-[85vw] h-full bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] overflow-y-auto">
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
