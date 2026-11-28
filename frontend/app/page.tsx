'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Globe2,
  Lock,
  Moon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
  Wallet,
} from 'lucide-react';
import { BrandLogo } from '@/components/layout/Sidebar';
import { BackToTopButton, HideOnScroll } from '@/components/motion/MotionPrimitives';
import { useAppState } from '@/components/providers/AppProviders';
import { Timeline } from '@/components/ui/Timeline';
import { useAuditEvents } from '@/hooks/useAudit';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { USE_MOCKS } from '@/lib/api';
import { LANGUAGE_META, SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/lib/i18n';
import { EASE_OUT, fadeUp, MOTION_DURATION } from '@/lib/motion';
import { cn, truncateAddress } from '@/lib/utils';

const VerdictPlayer = dynamic(
  () => import('@/components/ui/VerdictPlayer').then((m) => m.VerdictPlayer),
  { ssr: false }
);

const STEPS = [
  {
    num: '01',
    title: 'Client Locks SOL Escrow',
    desc: 'Create an escrow bounty with auditable rubric criteria and keywords on Solana Devnet.',
    icon: Lock,
  },
  {
    num: '02',
    title: 'Freelancer Ships Live URL',
    desc: 'Submit a live deployment URL from anywhere globally using Pollar Solana wallet or Google sign-in.',
    icon: Globe2,
  },
  {
    num: '03',
    title: '5-Layer Fail-Closed Referee',
    desc: 'Firecrawl + 5-layer anti-injection guard + quarantined Gemini inspect live work. Unsure = locked.',
    icon: Bot,
  },
  {
    num: '04',
    title: 'Two-Step SOL + Spoken Audit',
    desc: '50% Tranche 1 settles with a SHA-256 SPL Memo proof; 50% unlocks only after persistence re-check.',
    icon: Volume2,
  },
];

const PROBLEMS = [
  {
    title: 'No Ghosting After Payout',
    desc: 'Deliverables often vanish the moment funds clear. GhostProof holds Tranche 2 until a fresh Firecrawl fingerprint & anti-cloaking re-check succeeds.',
    badge: 'Persistence Check',
  },
  {
    title: 'Immune to Prompt Injection',
    desc: 'Hidden CSS, HTML comments, zero-width Unicode tags, or Base64 directives trigger an immediate fail-closed freeze and ElevenLabs security alert.',
    badge: '5-Layer Guard',
  },
  {
    title: 'Borderless Solana Settlement',
    desc: 'Pay talent globally in SOL on Solana Devnet in ~0.4s with on-chain SPL Memo v2 attestations and atomic double-spend protection.',
    badge: 'Solana + Pollar',
  },
];

const DEMO_TICKER_EXAMPLES = [
  { label: 'Demo Example · 5-Layer Guard Blocked CSS_CONCEALMENT (94/100)', tone: 'block' },
  { label: 'Demo Example · Rubric & SPL Memo v2 Verified (Tranche 1)', tone: 'pass' },
  { label: 'Demo Example · Fingerprint Similarity Pass (Tranche 2)', tone: 'pass' },
] as const;

export default function LandingPage() {
  const { theme, toggleTheme, language, setLanguage, t } = useAppState();
  const { isAuthenticated, address, openLoginModal } = useSolanaWallet();
  const { data: auditEvents } = useAuditEvents();
  const { hidden, scrolled, scrollY } = useScrollDirection();
  const [tickerIdx, setTickerIdx] = useState(0);

  const tickerItems =
    auditEvents && auditEvents.length > 0
      ? auditEvents.slice(0, 4).map((evt) => ({
          label: `${evt.escrowTitle} · ${evt.action}`,
          tone: evt.outcome === 'blocked' || evt.outcome === 'flagged' ? 'block' : 'pass',
        }))
      : DEMO_TICKER_EXAMPLES;
  const isLiveFeed = Boolean(auditEvents && auditEvents.length > 0);

  const workflowRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: workflowRef,
    offset: ['start 85%', 'center 55%'],
  });
  const lineProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % tickerItems.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [tickerItems.length]);

  const currentTicker = tickerItems[tickerIdx % tickerItems.length];

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Smart Header: auto-hides on scroll down, returns on scroll up, gains border on scroll */}
      <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none">
        <HideOnScroll
          hidden={hidden}
          className={cn(
            'pointer-events-auto bg-[var(--bg-canvas)]/95 transition-colors',
            scrolled ? 'border-b border-[var(--border-subtle)]' : 'border-b border-transparent'
          )}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
            <BrandLogo />
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]">
              <a href="#problems" className="hover:text-[var(--text-primary)] transition-colors">
                {t.landing.whyGhostProof}
              </a>
              <a href="#workflow" className="hover:text-[var(--text-primary)] transition-colors">
                {t.landing.howItWorks}
              </a>
              <a href="#voice-demo" className="hover:text-[var(--text-primary)] transition-colors">
                {t.landing.spokenVerdicts}
              </a>
              <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
                {t.landing.liveApp}
              </Link>
            </nav>

            <div className="flex items-center gap-2.5">
              {USE_MOCKS && (
                <span className="rounded-full border border-[#F5B83D]/50 bg-[#F5B83D]/10 px-2.5 py-1 text-[10px] font-bold text-[#F5B83D]">
                  Demo data
                </span>
              )}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                aria-label="Select language"
                className="gp-input rounded-full px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_META[code].flag} {LANGUAGE_META[code].code}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="h-9 w-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:border-white/25 transition-colors"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                href="/connect"
                className="hidden sm:inline-flex items-center gap-2 gp-btn-secondary px-4 py-2 text-xs font-semibold"
              >
                {t.landing.signIn}
              </Link>
              <Link
                href="/dashboard"
                className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2 text-xs font-bold active:scale-[0.97]"
              >
                {t.landing.openApp}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </HideOnScroll>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-16 lg:pt-32 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#16D94B]/40 bg-[#16D94B]/10 px-4 py-1.5 text-xs font-semibold text-[#16D94B]">
              <Sparkles className="h-3.5 w-3.5" />
              {t.landing.heroBadge}
            </span>

            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.06]">
              {t.landing.heroTitleBefore}
              <span className="gp-text-gradient">{t.landing.heroTitleHighlight}</span>
              {t.landing.heroTitleAfter}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {t.landing.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={openLoginModal}
                className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[var(--bg-surface)] pl-5 pr-1.5 py-1.5 text-sm font-semibold text-[var(--text-primary)] hover:border-white/30 active:scale-[0.97] transition-all"
              >
                <Wallet className="h-4 w-4 text-[#16D94B]" />
                <span>
                  {isAuthenticated && address
                    ? `Connected: ${truncateAddress(address)}`
                    : t.topbar.connectWallet}
                </span>
                <span className="h-8 w-8 rounded-full gp-brand-gradient flex items-center justify-center">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>

              <Link
                href="/connect"
                className="gp-btn-secondary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
              >
                {t.landing.chooseRoleCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg pt-6 border-t border-[var(--border-subtle)]">
              <div>
                <p className="text-2xl font-bold gp-hero-num">50 / 50</p>
                <p className="text-xs text-[var(--text-muted)]">Two-Step SOL Split</p>
              </div>
              <div>
                <p className="text-2xl font-bold gp-hero-num text-[#16D94B]">5-Layer</p>
                <p className="text-xs text-[var(--text-muted)]">Anti-Injection Shield</p>
              </div>
              <div>
                <p className="text-2xl font-bold gp-hero-num text-[#64D2B4]">~0.4s</p>
                <p className="text-xs text-[var(--text-muted)]">Solana Slot Time (1–3s TX)</p>
              </div>
            </div>
          </motion.div>

          {/* Hero Matte Charcoal Showcase Card with Live Audit or Demo Ticker + Verdict Player */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT, delay: 0.06 }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="gp-panel border-white/15 bg-[#1B1B1B] p-6 space-y-4 gp-card-interactive">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Solana Devnet Vault
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#07C927]/12 border border-[#07C927]/30 px-3 py-1 text-[11px] font-semibold text-[#16D94B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#07C927]" />
                  {isLiveFeed ? 'Live API Audit Feed' : 'Illustrative Demo Feed'}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">Two-Step Atomic Release</p>
                <p className="text-3xl font-extrabold tracking-[-0.03em] text-[var(--text-primary)] mt-1">
                  50% On Verify · 50% Persistent
                </p>
              </div>

              {/* Live Verification Feed Ticker */}
              <div className="rounded-2xl bg-[#111111] border border-white/[0.07] px-3.5 py-2.5 overflow-hidden h-10 flex items-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTicker.label}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT }}
                    className="flex items-center gap-2 text-xs font-mono truncate"
                  >
                    {currentTicker.tone === 'pass' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16D94B] shrink-0" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5 text-[#FF6B6B] shrink-0" />
                    )}
                    <span
                      className={
                        currentTicker.tone === 'pass' ? 'text-[#16D94B]' : 'text-[#FF6B6B]'
                      }
                    >
                      {currentTicker.label}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="gp-panel-elevated p-3.5">
                  <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Tranche 1</p>
                  <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">SPL Memo v2 Proof</p>
                </div>
                <div className="gp-panel-elevated p-3.5">
                  <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Tranche 2</p>
                  <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">SHA-256 Fingerprint</p>
                </div>
              </div>
            </div>

            <div className="gp-panel p-4">
              <VerdictPlayer
                compact
                label="ElevenLabs Voice Audit Sample"
                transcript="Verification passed. All acceptance criteria matched with quoted evidence and zero hidden prompt injections. Tranche one has been released on Solana Devnet."
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problems Solved */}
      <motion.section
        id="problems"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]">
            Built to Stop Freelance Ghosting & AI Gaming
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2">
            Traditional escrow relies on slow human mediation or naive single-shot checks that fail the moment a page is altered or cloaked.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {PROBLEMS.map((p) => (
            <div
              key={p.title}
              className="gp-panel gp-card-interactive p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="inline-flex rounded-full border border-[#16D94B]/45 bg-[#16D94B]/10 px-3 py-1 text-[11px] font-semibold text-[#16D94B]">
                  {p.badge}
                </span>
                <h3 className="text-lg font-bold mt-4">{p.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">{p.desc}</p>
              </div>
              <div
                className="h-[2px] w-16 rounded-full"
                style={{ background: '#07C927' }}
              />
            </div>
          ))}
        </div>
      </motion.section>

      {/* 4 Steps with Scroll-Drawn Line + Two-step Visual */}
      <section
        id="workflow"
        ref={workflowRef}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10"
      >
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]">
            How GhostProof Works in 4 Steps
          </h2>

          {/* Connecting line that draws on scroll */}
          <div className="hidden lg:block relative mt-5 h-[2px] w-full bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
              style={{ scaleX: lineProgress }}
              className="h-full w-full origin-left bg-[#07C927]"
            />
          </div>

          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.num} className="gp-panel gp-card-interactive p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#16D94B]">{s.num}</span>
                    <div className="h-10 w-10 rounded-2xl bg-[var(--bg-surface-elevated)] border border-white/10 flex items-center justify-center text-[var(--text-primary)]">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold mt-4">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="gp-panel p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-xl font-bold">Two-Step Persistence Release</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                50% pays on AI verification; 50% unlocks only after content fingerprinting confirms the work stayed live.
              </p>
            </div>
            <Link
              href="/persistence"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16D94B] hover:underline"
            >
              Inspect Persistence Monitor <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <Timeline status="persistence_check" splitFirst={50} splitSecond={50} />
        </motion.div>
      </section>

      {/* Voice Demo & Borderless */}
      <motion.section
        id="voice-demo"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="gp-panel p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-[#F5B83D]">
              <ShieldAlert className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Fail-Closed Voice Verdict Demo</span>
            </div>
            <h3 className="text-2xl font-bold">Hear Every Referee Audit Aloud</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Whether a deliverable passes or gets caught attempting a prompt injection, GhostProof speaks the reasoning via ElevenLabs and anchors the SHA-256 hash on Solana.
            </p>
            <VerdictPlayer
              label="Blocked Prompt Injection Sample"
              transcript="Security alert. GhostProof blocked this payout at CSS_CONCEALMENT. Hidden prompt injection text was detected. Threat score 94 out of 100. No Solana funds were released."
            />
          </div>

          <div className="gp-panel p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-[#16D94B]">
                <Globe2 className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Borderless Solana Devnet Rails</span>
              </div>
              <h3 className="text-2xl font-bold mt-3">Pay Any Freelancer, Zero Borders</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                Settle directly in SOL on Solana Devnet with Pollar social/wallet onboarding and verifiable SPL Memo v2 attestations on Solana Explorer.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                { city: 'Addis Ababa', time: '~0.4s', rail: 'SOL Devnet' },
                { city: 'Lagos', time: '~0.4s', rail: 'SOL Devnet' },
                { city: 'Buenos Aires', time: '~0.4s', rail: 'SOL Devnet' },
                { city: 'Warsaw', time: '~0.4s', rail: 'SOL Devnet' },
              ].map((route) => (
                <div key={route.city} className="gp-panel-elevated p-3">
                  <p className="text-xs font-semibold">{route.city}</p>
                  <p className="text-lg font-bold text-[#16D94B] tabular-nums mt-1">{route.time}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{route.rail}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <ShieldCheck className="h-4 w-4 text-[#16D94B]" />
                <span>Ready to lock your first Solana bounty?</span>
              </div>
              <Link
                href="/escrows/new"
                className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
              >
                Create Solana Escrow
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      <footer className="relative z-10 border-t border-[var(--border-subtle)] py-8 px-4 text-center text-xs text-[var(--text-muted)]">
        GhostProof AI-Referee Escrow · Live on Solana Devnet with Pollar, Firecrawl, Gemini, ElevenLabs & Supabase
      </footer>

      <BackToTopButton scrollY={scrollY} />
    </div>
  );
}
