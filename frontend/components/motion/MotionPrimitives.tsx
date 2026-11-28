'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useIsFetching } from '@tanstack/react-query';
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  FileCheck2,
  FilePlus2,
  LayoutDashboard,
  Lock,
  Scale,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  UploadCloud,
  Wallet,
} from 'lucide-react';
import { useAppState } from '@/components/providers/AppProviders';
import { useEscrows } from '@/hooks/useEscrows';
import { EASE_OUT, fadeUp, MOTION_DURATION, scaleIn } from '@/lib/motion';
import { cn } from '@/lib/utils';

/* 1. HideOnScroll wrapper */
export function HideOnScroll({
  hidden,
  children,
  className,
}: {
  hidden: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      animate={
        prefersReduced
          ? { opacity: hidden ? 0.96 : 1, y: 0 }
          : { y: hidden ? '-100%' : '0%', opacity: hidden ? 0.92 : 1 }
      }
      transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* 2. CountUpNumber (600-900ms tabular-nums on first view & value changes) */
export function CountUpNumber({
  value,
  decimals = 2,
  prefix = '',
  suffix = '',
  duration = 0.75,
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const motionValue = useMotionValue(prefersReduced ? value : 0);
  const [display, setDisplay] = useState<string>(
    (prefersReduced ? value : 0).toFixed(decimals)
  );

  useEffect(() => {
    const unsub = motionValue.on('change', (latest) => {
      setDisplay(Number(latest).toFixed(decimals));
    });
    return () => unsub();
  }, [motionValue, decimals]);

  useEffect(() => {
    if (prefersReduced) {
      motionValue.set(value);
      const id = requestAnimationFrame(() => setDisplay(value.toFixed(decimals)));
      return () => cancelAnimationFrame(id);
    }
    const controls = animate(motionValue, value, {
      duration,
      ease: EASE_OUT,
    });
    return () => controls.stop();
  }, [value, decimals, duration, motionValue, prefersReduced]);

  return (
    <span className={cn('tabular-nums', className)}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/* 3. Route + Data Fetch Thin Top Progress Bar */
export function RouteProgressBar() {
  const pathname = usePathname();
  const isFetching = useIsFetching();
  const [routeChanging, setRouteChanging] = useState(false);

  useEffect(() => {
    const start = requestAnimationFrame(() => setRouteChanging(true));
    const timer = window.setTimeout(() => setRouteChanging(false), 320);
    return () => {
      cancelAnimationFrame(start);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  const active = routeChanging || isFetching > 0;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scaleX: 0.15 }}
          animate={{ opacity: 1, scaleX: routeChanging ? 0.85 : 0.65 }}
          exit={{ opacity: 0, scaleX: 1 }}
          transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
          className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left bg-[#07C927]"
        />
      )}
    </AnimatePresence>
  );
}

/* 4. PageTransition wrapper for AppShell content */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={prefersReduced ? { opacity: 0 } : 'hidden'}
        animate={prefersReduced ? { opacity: 1 } : 'visible'}
        exit={prefersReduced ? { opacity: 0 } : 'exit'}
        variants={fadeUp}
        transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/* 5. Floating Back-to-Top button after 600px scroll */
export function BackToTopButton({ scrollY }: { scrollY: number }) {
  const visible = scrollY > 600;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.9, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 8 }}
          transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-20 right-5 lg:bottom-6 lg:right-6 z-40 h-11 w-11 rounded-full border border-[#16D94B]/50 bg-[var(--bg-surface)] text-[#16D94B] flex items-center justify-center hover:border-[#16D94B] hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* 6. Hold-to-Confirm Button (1s press with circular green SVG progress) */
export function HoldToConfirmButton({
  label = 'Hold 1s to Lock Funds',
  holdingLabel = 'Locking Funds...',
  doneLabel = 'Funds Locked',
  holdMs = 1000,
  disabled = false,
  loading = false,
  success = false,
  onConfirm,
  className,
}: {
  label?: string;
  holdingLabel?: string;
  doneLabel?: string;
  holdMs?: number;
  disabled?: boolean;
  loading?: boolean;
  success?: boolean;
  onConfirm: () => void;
  className?: string;
}) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const stopHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  };

  useEffect(() => stopHold, []);

  const beginHold = () => {
    if (disabled || loading || success || holding) return;
    triggeredRef.current = false;
    setHolding(true);
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / holdMs);
      setProgress(pct);
      if (pct >= 1) {
        if (!triggeredRef.current) {
          triggeredRef.current = true;
          setHolding(false);
          onConfirm();
        }
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - (loading || success ? 1 : progress));

  return (
    <button
      type="button"
      disabled={disabled || loading || success}
      onPointerDown={beginHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          beginHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          stopHold();
        }
      }}
      aria-label={label}
      className={cn(
        'gp-btn-primary relative inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-sm font-bold select-none active:scale-[0.97] disabled:opacity-65',
        className
      )}
    >
      <span className="relative h-6 w-6 shrink-0 flex items-center justify-center">
        <svg className="h-6 w-6 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke="rgba(10,10,10,0.22)"
            strokeWidth="2.5"
          />
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[#0A0A0A]">
          {success ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Lock className="h-3 w-3" />}
        </span>
      </span>
      <span>
        {success
          ? doneLabel
          : loading
            ? 'Submitting to Solana...'
            : holding
              ? holdingLabel
              : label}
      </span>
    </button>
  );
}

/* 7. Cmd/Ctrl+K Command Palette */
const QUICK_COMMANDS = [
  { href: '/', label: 'Public Overview', hint: 'Hero showcase, voice demo & workflow', icon: ShieldCheck },
  { href: '/dashboard', label: 'Dashboard Overview', hint: 'Stats, charts & feed', icon: LayoutDashboard },
  { href: '/escrows/new', label: 'Create Solana Escrow', hint: 'Lock funds + acceptance rubric', icon: FilePlus2 },
  { href: '/escrows', label: 'Browse All Escrows', hint: 'Filter locked, verified & completed', icon: FileCheck2 },
  { href: '/submit', label: 'Submit Deliverable URL', hint: 'Trigger live AI Referee pipeline', icon: UploadCloud },
  { href: '/referee', label: 'AI Referee Center', hint: '5-layer guard & spoken verdict', icon: ShieldCheck },
  { href: '/persistence', label: 'Persistence Monitor', hint: 'Tranche 2 uptime & similarity', icon: Lock },
  { href: '/disputes', label: 'Disputes & Appeals', hint: 'Blocked submissions & appeals', icon: Scale },
  { href: '/audit', label: 'Audit Log', hint: 'Cryptographic log & spoken audio', icon: ScrollText },
  { href: '/wallet', label: 'Wallet & Payouts', hint: 'Solana Devnet vault & savings', icon: Wallet },
  { href: '/settings', label: 'Settings & Voice', hint: 'Theme, role & ElevenLabs voice', icon: Settings },
];

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen, t } = useAppState();
  const { data: escrows } = useEscrows();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!commandPaletteOpen) return;
    const raf = requestAnimationFrame(() => {
      setQuery('');
      setActiveIndex(0);
      inputRef.current?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const labelMap: Record<string, string> = {
      '/dashboard': t.nav.dashboard,
      '/escrows/new': t.nav.createEscrow,
      '/escrows': t.nav.escrows,
      '/submit': t.nav.submitWork,
      '/referee': t.nav.refereeCenter,
      '/persistence': t.nav.persistence,
      '/disputes': t.nav.disputes,
      '/audit': t.nav.auditLog,
      '/wallet': t.nav.walletPay,
      '/settings': t.nav.settings,
    };
    const pageMatches = QUICK_COMMANDS.map((c) => ({
      ...c,
      label: labelMap[c.href] || c.label,
    }))
      .filter(
        (c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      )
      .map((c) => ({
      id: `cmd-${c.href}`,
      href: c.href,
      title: c.label,
      subtitle: c.hint,
      badge: 'Route',
      icon: c.icon,
    }));

    const escrowMatches = (escrows || [])
      .filter(
        (e) =>
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.code.toLowerCase().includes(q) ||
          e.clientWallet.toLowerCase().includes(q)
      )
      .slice(0, 6)
      .map((e) => ({
        id: `esc-${e.id}`,
        href: `/escrows/${e.id}`,
        title: `${e.code} · ${e.title}`,
        subtitle: `${e.amount} SOL · ${e.status.replace('_', ' ')}`,
        badge: `${e.amount} SOL`,
        icon: FileCheck2,
      }));

    return [...escrowMatches, ...pageMatches].slice(0, 10);
  }, [query, escrows, t.nav]);

  const navigate = (href: string) => {
    setCommandPaletteOpen(false);
    router.push(href);
  };

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-[80] flex items-start justify-center pt-[12vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION.fast }}
            onClick={() => setCommandPaletteOpen(false)}
            className="fixed inset-0 bg-black/75"
          />

          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full max-w-xl gp-modal overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
              <Search className="h-4 w-4 text-[#16D94B] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(results.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && results[activeIndex]) {
                    e.preventDefault();
                    navigate(results[activeIndex].href);
                  }
                }}
                placeholder="Search escrows, jump to pages, or type 'create'..."
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <kbd className="rounded-md border border-white/10 bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2 space-y-1">
              {results.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                  No matching escrows or routes found.
                </div>
              ) : (
                results.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigate(item.href)}
                      className={cn(
                        'w-full flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors',
                        active
                          ? 'bg-[var(--bg-surface-elevated)] border border-[#16D94B]/45'
                          : 'border border-transparent hover:bg-[var(--bg-surface-elevated)]'
                      )}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="h-8 w-8 shrink-0 rounded-xl bg-white/[0.04] flex items-center justify-center text-[#16D94B]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[var(--text-primary)] truncate">
                            {item.title}
                          </span>
                          <span className="block text-xs text-[var(--text-muted)] truncate">
                            {item.subtitle}
                          </span>
                        </span>
                      </span>
                      <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] shrink-0">
                        {item.badge}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
              <span>Use ↑ ↓ to navigate · Enter to open</span>
              <span>⌘K / Ctrl+K anytime</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
