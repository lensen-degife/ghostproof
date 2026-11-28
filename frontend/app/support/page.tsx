'use client';

import { useState } from 'react';
import { BookOpen, HelpCircle, Lock, MessageSquare, ShieldAlert, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';

const FAQS = [
  {
    q: 'What does "fail-closed" mean in Ghost-Proof?',
    a: 'If the AI referee encounters ambiguous evidence, a 5xx error, or a hidden prompt injection attempt, it defaults to locking 100% of funds rather than releasing payout.',
    icon: ShieldAlert,
  },
  {
    q: 'How does the two-step persistence payout work?',
    a: 'Tranche 1 (e.g. 50%) is released right after initial live verification. Tranche 2 stays locked in the smart vault while automated uptime & hash checks run over your chosen SLA window (24h–7d).',
    icon: Lock,
  },
  {
    q: 'How are spoken verdicts generated?',
    a: 'Ghost-Proof renders backend TTS audio URLs when provided and automatically falls back to browser Web Speech synthesis using the exact audit transcript.',
    icon: Volume2,
  },
];

export default function SupportPage() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Support request logged. Our arbitration team will respond shortly.');
    setSubject('');
    setMessage('');
  };

  return (
    <AppShell
      title="Help & Documentation"
      subtitle="Learn how Ghost-Proof verifies deliverables, blocks prompt injection, and settles borderless USDC."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#4F7CFF]" /> Protocol Architecture & FAQ
            </h2>
            <div className="space-y-3">
              {FAQS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.q} className="gp-panel-elevated p-4 space-y-1.5">
                    <p className="text-sm font-bold flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#7BA0FF]" />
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
              <HelpCircle className="h-4 w-4 text-emerald-400" /> Backend Integration Map
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              All API routes live in <code className="text-[#7BA0FF]">lib/api.ts</code> and field mappings in{' '}
              <code className="text-[#7BA0FF]">lib/mappers.ts</code>. Set{' '}
              <code className="text-[#7BA0FF]">NEXT_PUBLIC_USE_MOCKS=false</code> and{' '}
              <code className="text-[#7BA0FF]">NEXT_PUBLIC_API_URL</code> to connect your Express or Next backend.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-5 gp-panel p-6 space-y-4 h-fit">
          <h2 className="text-base font-bold flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#4F7CFF]" /> Contact Support
          </h2>
          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Escrow code or integration question"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Details</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your question or dispute reference..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="w-full gp-btn-primary rounded-xl py-3 text-sm font-bold">
            Send Support Request
          </button>
        </form>
      </div>
    </AppShell>
  );
}
