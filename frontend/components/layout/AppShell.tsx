'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import {
  BackToTopButton,
  CommandPalette,
  PageTransition,
  RouteProgressBar,
} from '@/components/motion/MotionPrimitives';
import { useAppState } from '@/components/providers/AppProviders';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { NAV_STYLE } from '@/lib/uiConfig';
import { cn } from '@/lib/utils';
import { Sidebar } from './Sidebar';
import { MobileBottomNav, Topbar } from './Topbar';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  backHref?: string;
  children: React.ReactNode;
}

export function AppShell({
  title,
  subtitle,
  actions,
  breadcrumbs,
  backHref,
  children,
}: AppShellProps) {
  const { role, setRole } = useAppState();
  const { scrollY } = useScrollDirection();

  useEffect(() => {
    if (typeof document !== 'undefined' && title) {
      document.title = `${title} · GhostProof`;
    }
  }, [title]);

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      <RouteProgressBar />
      <CommandPalette />

      {/* Single ultra-faint green corner tint */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute -top-48 -left-48 h-[460px] w-[460px] rounded-full opacity-[0.05] blur-[140px]"
          style={{ background: '#7BEA5A' }}
        />
      </div>

      <Sidebar />

      <div
        className={cn(
          'relative z-10 min-h-screen flex flex-col min-w-0 transition-[padding-left] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
          NAV_STYLE === 'sidebar' && 'lg:pl-[var(--sidebar-w,260px)]'
        )}
      >
        <Topbar />

        <main className="flex-1 pt-[72px] pb-24 lg:pb-10">
          <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
            {(breadcrumbs?.length || backHref) && (
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                {backHref && (
                  <Link
                    href={backHref}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-semibold hover:border-[#7BEA5A]/60 hover:text-[var(--text-primary)] transition-colors"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    Back
                  </Link>
                )}
                {breadcrumbs && breadcrumbs.length > 0 && (
                  <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
                    {breadcrumbs.map((bc, idx) => (
                      <span key={bc.label} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <ChevronRight className="h-3 w-3 text-[var(--text-muted)]" />}
                        {bc.href ? (
                          <Link
                            href={bc.href}
                            className="hover:text-[#7BEA5A] transition-colors font-medium"
                          >
                            {bc.label}
                          </Link>
                        ) : (
                          <span className="text-[var(--text-primary)] font-semibold truncate max-w-[220px]">
                            {bc.label}
                          </span>
                        )}
                      </span>
                    ))}
                  </nav>
                )}
              </div>
            )}

            <PageTransition>
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-[var(--text-primary)]">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="text-sm text-[var(--text-secondary)] mt-1">{subtitle}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Mobile compact role switcher */}
                  <div className="md:hidden inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setRole('client')}
                      className={`rounded-full px-3 py-1 font-semibold ${
                        role === 'client'
                          ? 'gp-brand-gradient text-[#0A0A0A]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Client
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('freelancer')}
                      className={`rounded-full px-3 py-1 font-semibold ${
                        role === 'freelancer'
                          ? 'gp-brand-gradient text-[#0A0A0A]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Freelancer
                    </button>
                  </div>
                  {actions}
                </div>
              </div>

              {children}
            </PageTransition>
          </div>
        </main>
      </div>

      <BackToTopButton scrollY={scrollY} />
      <MobileBottomNav />
    </div>
  );
}
