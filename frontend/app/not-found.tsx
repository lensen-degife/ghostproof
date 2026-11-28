import Link from 'next/link';
import { ArrowLeft, Ghost } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4">
      <div className="gp-panel max-w-md w-full p-8 text-center space-y-4">
        <div className="h-14 w-14 rounded-2xl gp-brand-gradient flex items-center justify-center mx-auto">
          <Ghost className="h-7 w-7 text-[#0A0A0A]" />
        </div>
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#7BEA5A]">
          Error 404
        </p>
        <h1 className="text-2xl font-bold">Page Ghosted — Route Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Unlike unverified freelance deliverables, your escrow funds are safe. Return to the Ghost-Proof dashboard.
        </p>
        <Link
          href="/dashboard"
          className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
