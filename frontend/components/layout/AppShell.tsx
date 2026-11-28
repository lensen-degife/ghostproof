'use client';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAppState } from '@/components/providers/AppProviders';

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const { role, setRole } = useAppState();

  return (
    <div className="relative min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden">
      {/* Subtle circular gradients & curved line accents matching reference design */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-[#3B5BDB]/[0.09] blur-[110px]" />
        <div className="absolute -bottom-48 -right-32 h-[560px] w-[560px] rounded-full bg-[#4F7CFF]/[0.08] blur-[130px]" />
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.06]"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="none"
        >
          <circle cx="1320" cy="140" r="320" stroke="#7BA0FF" strokeWidth="1" />
          <circle cx="140" cy="780" r="280" stroke="#7BA0FF" strokeWidth="1" />
          <path d="M-120 520 C 300 320, 920 760, 1560 440" stroke="#4F7CFF" strokeWidth="1" />
        </svg>
      </div>

      <Sidebar />

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <Topbar />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1480px] w-full mx-auto">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-[var(--text-secondary)] mt-1">{subtitle}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Mobile role switcher */}
              <div className="md:hidden inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setRole('client')}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    role === 'client' ? 'bg-[#4F7CFF] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Client
                </button>
                <button
                  type="button"
                  onClick={() => setRole('freelancer')}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    role === 'freelancer' ? 'bg-[#4F7CFF] text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Freelancer
                </button>
              </div>
              {actions}
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
