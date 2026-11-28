import { AlertCircle, CheckCircle2, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import type { DefenseLayerResult } from '@/types';

export function DefenseMatrixCard({
  layers,
  threatScore = 0,
  threatCategory,
  evidence,
}: {
  layers?: DefenseLayerResult[];
  threatScore?: number;
  threatCategory?: string | null;
  evidence?: string | null;
}) {
  const rows = Array.isArray(layers) ? layers : [];
  const hasRows = rows.length > 0;
  const hasBlock = rows.some((r) => r.status === 'blocked');

  return (
    <div
      className={`gp-panel p-5 space-y-4 ${
        hasBlock
          ? 'border-[#FF6B6B]/45'
          : !hasRows
            ? 'border-[#F5B83D]/35'
            : 'border-[#16D94B]/25'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold flex items-center gap-2">
          {hasBlock ? (
            <ShieldAlert className="h-4 w-4 text-[#FF6B6B]" />
          ) : !hasRows ? (
            <AlertCircle className="h-4 w-4 text-[#F5B83D]" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-[#16D94B]" />
          )}
          5-Layer Prompt-Injection Defense Matrix
        </h3>

        <div className="flex items-center gap-2">
          {threatCategory && (
            <span className="rounded-full border border-[#FF6B6B]/50 bg-[#FF6B6B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FF6B6B]">
              {threatCategory}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
              threatScore >= 50
                ? 'border-[#FF6B6B]/50 bg-[#FF6B6B]/10 text-[#FF6B6B]'
                : 'border-[#16D94B]/45 bg-[#16D94B]/10 text-[#16D94B]'
            }`}
          >
            Threat Score: {threatScore}/100
          </span>
        </div>
      </div>

      {hasRows ? (
        <div className="space-y-2">
          {rows.map((row) => {
            const blocked = row.status === 'blocked';
            return (
              <div
                key={row.layer}
                className={`rounded-2xl border p-3 flex items-start justify-between gap-3 ${
                  blocked
                    ? 'border-[#FF6B6B]/40 bg-[#FF6B6B]/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {blocked ? (
                    <XCircle className="h-4 w-4 text-[#FF6B6B] shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[#16D94B] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--text-primary)]">{row.layer}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 break-words">
                      {row.detail}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase shrink-0 ${
                    blocked
                      ? 'border border-[#FF6B6B]/50 text-[#FF6B6B]'
                      : 'border border-[#16D94B]/50 text-[#16D94B]'
                  }`}
                >
                  {row.status}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#F5B83D]/30 bg-[#F5B83D]/10 p-3.5 text-xs text-[#F5B83D]">
          Layer-by-layer trace unavailable for this submission (legacy pre-v2 database record or backend offline).
        </div>
      )}

      {evidence && (
        <pre className="rounded-2xl bg-[#0A0A0A] border border-[#FF6B6B]/35 p-3 text-xs font-mono text-[#FF6B6B] overflow-x-auto whitespace-pre-wrap">
          Caught Payload: {evidence}
        </pre>
      )}
    </div>
  );
}
