import { CheckCircle2, Lightbulb, XCircle } from 'lucide-react';
import type { CriterionResult } from '@/types';

export function RubricMatrixCard({ criteria }: { criteria: CriterionResult[] }) {
  if (!criteria.length) return null;
  const passed = criteria.filter((c) => c.satisfied).length;

  return (
    <div className="gp-panel p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">Auditable Rubric Breakdown</h3>
        <span className="rounded-full border border-[#16D94B]/45 bg-[#16D94B]/10 px-3 py-0.5 text-xs font-semibold text-[#16D94B] tabular-nums">
          {passed}/{criteria.length} Passed
        </span>
      </div>

      <div className="space-y-3">
        {criteria.map((item, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border p-3.5 space-y-2 ${
              item.satisfied
                ? 'border-[#16D94B]/30 bg-[#16D94B]/[0.05]'
                : 'border-[#FF6B6B]/35 bg-[#FF6B6B]/[0.05]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                {item.satisfied ? (
                  <CheckCircle2 className="h-4 w-4 text-[#16D94B] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 text-[#FF6B6B] shrink-0 mt-0.5" />
                )}
                <p className="text-xs sm:text-sm font-semibold">{item.criterion}</p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase shrink-0 ${
                  item.satisfied
                    ? 'border-[#16D94B]/50 text-[#16D94B]'
                    : 'border-[#FF6B6B]/50 text-[#FF6B6B]'
                }`}
              >
                {item.satisfied ? 'PASS' : 'FAIL'}
              </span>
            </div>

            {item.quote && (
              <blockquote className="rounded-xl border-l-2 border-[#16D94B] bg-[#141414] px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)]">
                “{item.quote}”
              </blockquote>
            )}

            {!item.satisfied && item.fixHint && (
              <div className="flex items-start gap-2 rounded-xl bg-[#F5B83D]/10 border border-[#F5B83D]/30 px-3 py-2 text-xs text-[#F5B83D]">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" />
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
