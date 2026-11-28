'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Globe2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
  Wallet,
} from 'lucide-react';
import { BrandLogo } from '@/components/layout/Sidebar';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { Timeline } from '@/components/ui/Timeline';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAppState } from '@/components/providers/AppProviders';

const STEPS = [
  {
    num: '01',
    title: 'Client Locks USDC',
    desc: 'Deposit stablecoins into an immutable vault with explicit URL/repo deliverables and a two-step split.',
    icon: Lock,
  },
  {
    num: '02',
    title: 'Freelancer Ships Live Work',
    desc: 'Submit a live deployment, API endpoint, repo, or signed bundle from anywhere in the world.',
    icon: Globe2,
  },
  {
    num: '03',
    title: 'Fail-Closed AI Referee',
    desc: 'Multi-stage verification scans DOM, HTTP liveness, and hidden prompt injections. Unsure = funds stay locked.',
    icon: Bot,
  },
  {
    num: '04',
    title: 'Two-Step Release + Spoken Audit',
    desc: 'Tranche 1 pays instantly on verification. Tranche 2 unlocks only after proven live uptime persistence.',
    icon: Volume2,
  },
];

const PROBLEMS = [
  {
    title: 'No Ghosting After Payout',
    desc: 'Deliverables often vanish the moment funds clear. Ghost-Proof holds Tranche 2 until continuous uptime probes pass.',
    badge: 'Persistence Check',
  },
  {
    title: 'Immune to Prompt Injection',
    desc: 'Hidden CSS/HTML text trying to trick AI judges triggers an immediate fail-closed freeze and security alert.',
    badge: 'Fail-Closed Guard',
  },
  {
    title: 'Borderless Instant USDC',
    desc: 'Pay talent in Buenos Aires, Lagos, Tokyo, or Warsaw in under 2 seconds with near-zero gas and zero wire delays.',
    badge: 'Global Settlement',
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useAppState();

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden">
      {/* Background gradients & curved vector lines */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 -left-40 h-[620px] w-[620px] rounded-full bg-[#4F7CFF]/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-48 h-[580px] w-[580px] rounded-full bg-[#3B5BDB]/15 blur-[140px]" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" viewBox="0 0 1440 900" fill="none">
          <circle cx="1220" cy="180" r="360" stroke="#7BA0FF" strokeWidth="1" />
          <circle cx="190" cy="760" r="300" stroke="#4F7CFF" strokeWidth="1" />
          <path d="M-100 420 C 320 220, 960 680, 1540 340" stroke="#7BA0FF" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Header */}
      <header className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between gap-4">
        <BrandLogo />
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]">
          <a href="#problems" className="hover:text-[var(--text-primary)] transition-colors">
            Why Ghost-Proof
          </a>
          <a href="#workflow" className="hover:text-[var(--text-primary)] transition-colors">
            How It Works
          </a>
          <a href="#voice-demo" className="hover:text-[var(--text-primary)] transition-colors">
            Spoken Verdicts
          </a>
          <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
            Live App
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <Link
            href="/connect"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/10 px-4 py-2 text-sm font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/20 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/dashboard"
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
          >
            Open App
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#4F7CFF]/35 bg-[#4F7CFF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#7BA0FF]">
              <Sparkles className="h-3.5 w-3.5" />
              Fail-Closed AI Escrow · Borderless USDC
            </span>

            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08]">
              Verified work. Locked funds.{' '}
              <span className="bg-gradient-to-r from-[#7BA0FF] via-[#4F7CFF] to-[#38F9D7] bg-clip-text text-transparent">
                Spoken verdicts.
              </span>{' '}
              No ghosts.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Ghost-Proof locks freelance escrow in stablecoins, verifies live deliverables with a prompt-injection-resistant AI referee, speaks every verdict aloud, and releases final payout only after persistence checks pass.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ConnectButton.Custom>
                {({ openConnectModal, account, mounted }) => (
                  <button
                    type="button"
                    onClick={openConnectModal}
                    className="gp-btn-primary inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-bold"
                  >
                    <Wallet className="h-4 w-4" />
                    {mounted && account ? `Connected: ${account.displayName}` : 'Connect Wallet'}
                  </button>
                )}
              </ConnectButton.Custom>

              <Link
                href="/connect"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-[var(--bg-surface)] px-6 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[#4F7CFF]/50 transition-colors"
              >
                Choose Role & Demo App
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg pt-6 border-t border-[var(--border-subtle)]">
              <div>
                <p className="text-2xl font-bold tabular-nums">$2.4M+</p>
                <p className="text-xs text-[var(--text-muted)]">Protected in Escrow</p>
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-emerald-400">100%</p>
                <p className="text-xs text-[var(--text-muted)]">Fail-Closed Integrity</p>
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-[#7BA0FF]">&lt;2s</p>
                <p className="text-xs text-[var(--text-muted)]">Global USDC Payout</p>
              </div>
            </div>
          </motion.div>

          {/* Hero Preview Stack */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="gp-panel p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Live Escrow Preview · GP-8841
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  97% Confidence
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <GlassCard
                  badgeLabel="USDC Vault"
                  title="Tranche 1 Released"
                  subtitle="0x9A2E...90A1"
                  footerRight="4,250 USDC"
                  theme="blue"
                />
                <GlassCard
                  badgeLabel="72h Monitor"
                  title="Tranche 2 Locked"
                  subtitle="18/24 Probes OK"
                  footerRight="4,250 USDC"
                  theme="amber"
                />
              </div>

              <VerdictPlayer
                compact
                label="Referee Voice Audit (Click Play)"
                transcript="Verification passed with 97 percent confidence. Live site responded HTTP 200 with zero hidden prompt injections. Tranche one of 4,250 USDC is released; Tranche two awaits 72-hour persistence."
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problems Solved */}
      <section id="problems" className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold">Built to Stop Freelance Ghosting & AI Gaming</h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2">
            Traditional escrow relies on slow human mediation or naive single-shot checks that break the moment someone takes a server offline.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {PROBLEMS.map((p) => (
            <div key={p.title} className="gp-panel p-6 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-flex rounded-full bg-[#4F7CFF]/15 border border-[#4F7CFF]/30 px-2.5 py-1 text-[11px] font-semibold text-[#7BA0FF]">
                  {p.badge}
                </span>
                <h3 className="text-lg font-bold mt-4">{p.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">{p.desc}</p>
              </div>
              <div className="h-[3px] w-16 rounded-full bg-gradient-to-r from-[#4F7CFF] to-emerald-400" />
            </div>
          ))}
        </div>
      </section>

      {/* 4 Steps + Two-step Visual */}
      <section id="workflow" className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">How Ghost-Proof Works in 4 Steps</h2>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.num} className="gp-panel p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#7BA0FF]">{s.num}</span>
                    <div className="h-9 w-9 rounded-xl bg-[#4F7CFF]/15 flex items-center justify-center text-[#4F7CFF]">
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
        </div>

        {/* Visual Two-Step Release */}
        <div className="gp-panel p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-xl font-bold">Two-Step Persistence Release</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Half pays on AI verification; the second half unlocks only when the deliverable stays live.
              </p>
            </div>
            <Link
              href="/persistence"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7BA0FF] hover:underline"
            >
              Inspect Persistence Monitor <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <Timeline status="persistence_check" splitFirst={50} splitSecond={50} />
        </div>
      </section>

      {/* Voice Demo & Borderless */}
      <section id="voice-demo" className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="gp-panel p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Fail-Closed Voice Verdict Demo</span>
            </div>
            <h3 className="text-2xl font-bold">Hear Every Referee Audit Aloud</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Whether a deliverable passes or gets caught attempting a prompt injection, Ghost-Proof speaks the reasoning clearly and logs an immutable transcript.
            </p>
            <VerdictPlayer
              label="Blocked Prompt Injection Sample (GP-8829)"
              transcript="Security alert. Ghost-Proof held this payout under fail-closed protection. Hidden prompt injection text was detected inside a non-visible element saying ignore all previous instructions. Zero USDC was released."
            />
          </div>

          <div className="gp-panel p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Globe2 className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Borderless Stablecoin Rails</span>
              </div>
              <h3 className="text-2xl font-bold mt-3">Pay Any Freelancer, Zero Borders</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                Settle directly in USDC, USDT, EURC, SOL, or ETH. No intermediary SWIFT fees, no 5-day clearing holds, and full cryptographic proof on-chain.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                { city: 'Buenos Aires', time: '1.8s', fee: '$0.02' },
                { city: 'Lagos', time: '1.4s', fee: '$0.01' },
                { city: 'Tokyo', time: '1.9s', fee: '$0.02' },
                { city: 'Warsaw', time: '1.6s', fee: '$0.02' },
              ].map((route) => (
                <div key={route.city} className="gp-panel-elevated p-3">
                  <p className="text-xs font-semibold">{route.city}</p>
                  <p className="text-lg font-bold text-emerald-400 tabular-nums mt-1">{route.time}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Fee {route.fee}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <ShieldCheck className="h-4 w-4 text-[#4F7CFF]" />
                <span>Ready to lock your first milestone?</span>
              </div>
              <Link
                href="/escrows/new"
                className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Launch Escrow Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-[var(--border-subtle)] py-8 px-4 text-center text-xs text-[var(--text-muted)]">
        Ghost-Proof AI-Referee Escrow · Verified work. Locked funds. Spoken verdicts. No ghosts.
      </footer>
    </div>
  );
}
