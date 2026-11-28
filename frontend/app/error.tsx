'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Ghost-Proof UI error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4">
      <div className="gp-panel max-w-md w-full p-8 text-center space-y-4 border-[#FF5C5C]/35">
        <div className="h-14 w-14 rounded-2xl bg-[#FF5C5C]/15 border border-[#FF5C5C]/35 flex items-center justify-center mx-auto">
          <AlertTriangle className="h-7 w-7 text-[#FF5C5C]" />
        </div>
        <h1 className="text-xl font-bold">Fail-Closed UI Recovery</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {error.message || 'An unexpected rendering error occurred. No escrow state was altered.'}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="gp-btn-secondary px-5 py-2.5 text-sm font-semibold"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
