import { CheckCircle2, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import type { DefenseLayerResult } from '@/types';

const DEFAULT_LAYERS: DefenseLayerResult[] = [
  { layer: 'Layer 1 · CSS & Visual Concealment', status: 'pass', detail: 'No hidden DOM directives' },
  { layer: 'Layer 2 · Comments, Attributes & SVG/CDATA', status: 'pass', detail: 'Clean metadata & attributes' },
  { layer: 'Layer 3 · Zero-Width & Unicode Tags', status: 'pass', detail: 'No invisible obfuscation' },
  { layer: 'Layer 4 · Base64 & Delimiter Tokens', status: 'pass', detail: 'No encoded override payloads' },
  { layer: 'Layer 5 · Direct Override Patterns', status: 'pass', detail: 'No evaluator hijack attempts' },
];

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
  const rows = layers && layers.length > 0 ? layers : DEFAULT_LAYERS;
  const hasBlock = rows.some((r) => r.status === 'blocked');

  return (
    <div
      className={`gp-panel p-5 space-y-4 ${
        hasBlock ? 'border-[#FF5C5C]/45' : 'border-[#7BEA5A]/25'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold flex items-center gap-2">
          {hasBlock ? (
            <ShieldAlert className="h-4 w-4 text-[#FF5C5C]" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-[#7BEA5A]" />
          )}
          5-Layer Prompt-Injection Defense Matrix
        </h3>

        <div className="flex items-center gap-2">
          {threatCategory && (
            <span className="rounded-full border border-[#FF5C5C]/50 bg-[#FF5C5C]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FF5C5C]">
              {threatCategory}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
              threatScore >= 50
                ? 'border-[#FF5C5C]/50 bg-[#FF5C5C]/10 text-[#FF5C5C]'
                : 'border-[#7BEA5A]/45 bg-[#7BEA5A]/10 text-[#7BEA5A]'
            }`}
          >
            Threat Score: {threatScore}/100
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {rows.map((row) => {
          const blocked = row.status === 'blocked';
          return (
            <div
              key={row.layer}
              className={`rounded-2xl border p-3 flex items-start justify-between gap-3 ${
                blocked
                  ? 'border-[#FF5C5C]/40 bg-[#FF5C5C]/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {blocked ? (
                  <XCircle className="h-4 w-4 text-[#FF5C5C] shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#7BEA5A] shrink-0 mt-0.5" />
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
                    ? 'border border-[#FF5C5C]/50 text-[#FF5C5C]'
                    : 'border border-[#7BEA5A]/50 text-[#7BEA5A]'
                }`}
              >
                {row.status}
              </span>
            </div>
          );
        })}
      </div>

      {evidence && (
        <pre className="rounded-2xl bg-[#0A0A0A] border border-[#FF5C5C]/35 p-3 text-xs font-mono text-[#FF5C5C] overflow-x-auto whitespace-pre-wrap">
          Caught Payload: {evidence}
        </pre>
      )}
    </div>
  );
}
