'use client';

import { useState } from 'react';
import { BookOpen, HelpCircle, Lock, MessageSquare, ShieldAlert, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';

const FAQS = [
  {
    q: 'What does "fail-closed" mean in GhostProof?',
    a: 'If Firecrawl or Stage 1 detects hidden DOM/CSS prompt injection, missing keywords, or unreachable endpoints, GhostProof aborts release and keeps 100% of Solana Devnet funds locked.',
    icon: ShieldAlert,
  },
  {
    q: 'How does the two-step persistence payout work?',
    a: 'Tranche 1 (50% SOL) settles on Solana Devnet right after AI verification passes. Tranche 2 (remaining 50% SOL) unlocks only after a fresh persistence re-check confirms the deliverable stayed live.',
    icon: Lock,
  },
  {
    q: 'How are spoken verdicts & on-chain proofs recorded?',
    a: 'Every verdict generates ElevenLabs audio stored on the submission record and played in VerdictPlayer. Every Solana transfer attaches an SPL Memo attestation (`GhostProof|bounty:...|tranche:1|status:VERIFIED`).',
    icon: Volume2,
  },
];

export default function SupportPage() {
  const { t } = useAppState();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.info('Saved locally as draft note (no backend support ticket endpoint configured).');
    setSubject('');
    setMessage('');
  };

  return (
    <AppShell
      title={t.pages.supportTitle}
      subtitle={t.pages.supportSubtitle}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#16D94B]" /> Protocol Architecture & FAQ
            </h2>
            <div className="space-y-3">
              {FAQS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.q} className="gp-panel-elevated p-4 space-y-1.5">
                    <p className="text-sm font-bold flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#16D94B]" />
                      {item.q}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="gp-panel p-6 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#64D2B4]" /> Live Backend Endpoints
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Backend Express routes implemented in <code className="text-[#16D94B]">server/src/index.ts</code>:{' '}
              <code className="text-[#16D94B]">GET /api/health</code>,{' '}
              <code className="text-[#16D94B]">GET /api/escrow/info</code>,{' '}
              <code className="text-[#16D94B]">GET /api/bounties</code>,{' '}
              <code className="text-[#16D94B]">POST /api/bounties</code>,{' '}
              <code className="text-[#16D94B]">POST /api/submissions/verify</code>,{' '}
              <code className="text-[#16D94B]">POST /api/submissions/:id/recheck</code>,{' '}
              <code className="text-[#16D94B]">GET /api/submissions/:id/verify-proof</code>,{' '}
              <code className="text-[#16D94B]">POST /api/submissions/:id/appeal</code>,{' '}
              <code className="text-[#16D94B]">GET /api/transactions</code>,{' '}
              <code className="text-[#16D94B]">GET /api/audit</code>, and{' '}
              <code className="text-[#16D94B]">GET /api/stats</code>.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-5 gp-panel p-6 space-y-4 h-fit">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#16D94B]" /> Local Feedback Note
            </h2>
            <span className="rounded-full border border-[#F5B83D]/50 bg-[#F5B83D]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5B83D]">
              Ticketing Soon
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            No live support ticketing server is attached yet; submissions here act as a local form preview only.
          </p>
          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Bounty ID or Solana signature"
              className="gp-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Details</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your question..."
              className="gp-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="w-full gp-btn-primary py-3 text-sm font-bold">
            Send Support Request
          </button>
        </form>
      </div>
    </AppShell>
  );
}
