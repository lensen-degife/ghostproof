'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, FileUp, Globe, ShieldCheck, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { AccentBar } from '@/components/ui/AccentBar';
import { useEscrows, useSubmitDeliverable } from '@/hooks/useEscrows';
import { getErrorMessage } from '@/lib/utils';
import type { VerificationMethod } from '@/types';

export function SubmitDeliverableView({ preselectedId }: { preselectedId?: string }) {
  const router = useRouter();
  const { data: escrows } = useEscrows();
  const submitDeliverable = useSubmitDeliverable();

  const eligibleEscrows =
    escrows?.filter((e) => ['locked', 'submitted', 'failed'].includes(e.status)) ?? [];

  const [escrowId, setEscrowId] = useState(preselectedId || eligibleEscrows[0]?.id || 'esc_07');
  const [method, setMethod] = useState<VerificationMethod>('url');
  const [liveUrl, setLiveUrl] = useState('https://');
  const [notes, setNotes] = useState('');
  const [fileNames, setFileNames] = useState<string[]>([]);

  const selectedEscrow = escrows?.find((e) => e.id === escrowId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).map((f) => f.name);
    if (files.length) setFileNames((prev) => Array.from(new Set([...prev, ...files])));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitDeliverable.mutateAsync({
        escrowId,
        type: method,
        liveUrl: method === 'url' ? liveUrl : undefined,
        repoUrl: method === 'repo' ? liveUrl : undefined,
        apiEndpoint: method === 'api' ? liveUrl : undefined,
        fileNames: method === 'file' ? fileNames : undefined,
        notes,
      });
      toast.success('Deliverable submitted! Routing to AI Referee Center.');
      router.push(`/referee?escrowId=${escrowId}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Submission failed'));
    }
  };

  return (
    <AppShell
      title="Submit Deliverable"
      subtitle="Freelancer portal: attach live deployment URLs, repositories, APIs, or signed files for AI verification."
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 gp-panel p-6 space-y-5">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
              Select Target Escrow
            </label>
            <select
              value={escrowId}
              onChange={(e) => setEscrowId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#4F7CFF]"
            >
              {(eligibleEscrows.length ? eligibleEscrows : escrows || []).map((esc) => (
                <option key={esc.id} value={esc.id}>
                  {esc.code} — {esc.title} ({esc.amount.toLocaleString()} {esc.currency})
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
              Deliverable Type
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'url', label: 'Live URL' },
                  { id: 'repo', label: 'GitHub Repo' },
                  { id: 'api', label: 'API Endpoint' },
                  { id: 'file', label: 'Upload Files' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMethod(opt.id)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                    method === opt.id
                      ? 'border-[#4F7CFF] bg-[#4F7CFF]/15 text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {method !== 'file' ? (
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                {method === 'repo'
                  ? 'Repository URL'
                  : method === 'api'
                    ? 'Live API Endpoint'
                    : 'Live Deployment URL'}
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="url"
                  required
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://your-live-deployment.vercel.app"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
                />
              </div>
            </div>
          ) : (
            <label className="gp-dashed-add flex flex-col items-center justify-center rounded-2xl p-8 cursor-pointer text-center">
              <FileUp className="h-8 w-8 text-[#7BA0FF] mb-2" />
              <p className="text-sm font-semibold">Drop build artifacts, PDFs, or source ZIPs</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                SHA-256 checksums are computed before AI Referee inspection
              </p>
              <input type="file" multiple onChange={handleFileChange} className="hidden" />
              {fileNames.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 justify-center">
                  {fileNames.map((name) => (
                    <span
                      key={name}
                      className="rounded-lg bg-[#4F7CFF]/20 px-2.5 py-1 text-xs font-medium text-white"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}
            </label>
          )}

          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
              Release Notes & Verification Hints
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Summarize completed milestones, test credentials, or routes to verify..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4F7CFF]"
            />
          </div>

          <button
            type="submit"
            disabled={submitDeliverable.isPending}
            className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
          >
            <UploadCloud className="h-4 w-4" />
            {submitDeliverable.isPending ? 'Submitting...' : 'Submit for AI Verification'}
          </button>
        </div>

        <div className="lg:col-span-4 gp-panel p-6 space-y-4 h-fit">
          <AccentBar color="#22C55E" />
          <h2 className="text-base font-bold">Referee Acceptance Criteria</h2>
          {selectedEscrow ? (
            <div className="space-y-3 text-xs">
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {selectedEscrow.description}
              </p>
              <div className="gp-panel-elevated p-3.5 space-y-2">
                <p className="font-semibold text-[var(--text-primary)]">Required Keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedEscrow.requiredKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {kw}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#4F7CFF]/25 bg-[#4F7CFF]/10 p-3.5 flex items-start gap-2.5 text-[var(--text-secondary)]">
                <ShieldCheck className="h-4 w-4 text-[#7BA0FF] shrink-0 mt-0.5" />
                <span>
                  Hidden CSS text or prompt overrides will trigger fail-closed rejection. Keep deliverables clean and publicly reachable for {selectedEscrow.persistencePeriodHours}h.
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">Select an escrow to inspect criteria.</p>
          )}
        </div>
      </form>
    </AppShell>
  );
}
