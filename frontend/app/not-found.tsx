import Link from 'next/link';
import { ArrowLeft, Ghost } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4">
      <div className="gp-panel max-w-md w-full p-8 text-center space-y-4">
        <div className="h-14 w-14 rounded-2xl bg-[#4F7CFF]/15 border border-[#4F7CFF]/30 flex items-center justify-center mx-auto">
          <Ghost className="h-7 w-7 text-[#7BA0FF]" />
        </div>
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#7BA0FF]">
          Error 404
        </p>
        <h1 className="text-2xl font-bold">Page Ghosted — Route Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Unlike unverified freelance deliverables, your escrow funds are safe. Return to the Ghost-Proof dashboard.
        </p>
        <Link
          href="/dashboard"
          className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
