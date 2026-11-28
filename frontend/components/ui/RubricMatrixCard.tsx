import { CheckCircle2, Lightbulb, XCircle } from 'lucide-react';
import type { CriterionResult } from '@/types';

export function RubricMatrixCard({ criteria }: { criteria: CriterionResult[] }) {
  if (!criteria.length) return null;
  const passed = criteria.filter((c) => c.satisfied).length;

  return (
    <div className="gp-panel p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">Auditable Rubric Breakdown</h3>
        <span className="rounded-full bg-[#4F7CFF]/15 px-2.5 py-0.5 text-xs font-semibold text-[#7BA0FF] tabular-nums">
          {passed}/{criteria.length} Passed
        </span>
      </div>

      <div className="space-y-3">
        {criteria.map((item, idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-3.5 space-y-2 ${
              item.satisfied
                ? 'border-emerald-500/25 bg-emerald-500/[0.06]'
                : 'border-rose-500/30 bg-rose-500/[0.06]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                {item.satisfied ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <p className="text-xs sm:text-sm font-semibold">{item.criterion}</p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase shrink-0 ${
                  item.satisfied
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {item.satisfied ? 'PASS' : 'FAIL'}
              </span>
            </div>

            {item.quote && (
              <blockquote className="rounded-lg border-l-2 border-[#4F7CFF] bg-black/20 px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)]">
                “{item.quote}”
              </blockquote>
            )}

            {!item.satisfied && item.fixHint && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-xs text-amber-200">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>Actionable Fix:</strong> {item.fixHint}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
