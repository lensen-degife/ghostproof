import { Check, Clock, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EscrowStatus } from '@/types';

const STAGES = [
  { key: 'deposited', label: 'Deposited' },
  { key: 'locked', label: 'Locked' },
  { key: 'verified', label: 'Verified' },
  { key: 'released_1', label: 'Released 1' },
  { key: 'persistence', label: 'Persistence Check' },
  { key: 'released_2', label: 'Released 2' },
] as const;

function getCompletedIndex(status: EscrowStatus): { index: number; failed: boolean } {
  switch (status) {
    case 'draft':
      return { index: 0, failed: false };
    case 'locked':
      return { index: 1, failed: false };
    case 'submitted':
    case 'verifying':
      return { index: 2, failed: false };
    case 'partially_released':
      return { index: 3, failed: false };
    case 'persistence_check':
      return { index: 4, failed: false };
    case 'completed':
      return { index: 5, failed: false };
    case 'disputed':
    case 'failed':
      return { index: 2, failed: true };
    default:
      return { index: 1, failed: false };
  }
}

export function Timeline({
  status,
  splitFirst = 50,
  splitSecond = 50,
}: {
  status: EscrowStatus;
  splitFirst?: number;
  splitSecond?: number;
}) {
  const { index: activeIndex, failed } = getCompletedIndex(status);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[620px] grid grid-cols-6 gap-2 relative">
        {STAGES.map((stage, idx) => {
          const isDone = !failed ? idx < activeIndex || status === 'completed' : idx < activeIndex;
          const isCurrent = idx === activeIndex && status !== 'completed';
          const isFailedStep = failed && idx === activeIndex;

          const sub =
            stage.key === 'released_1'
              ? `${splitFirst}% Tranche`
              : stage.key === 'released_2'
                ? `${splitSecond}% Tranche`
                : stage.key === 'locked'
                  ? 'Vault Held'
                  : stage.key === 'verified'
                    ? 'AI Referee'
                    : stage.key === 'persistence'
                      ? 'Uptime SLA'
                      : 'Escrow Funded';

          return (
            <div key={stage.key} className="relative flex flex-col items-center text-center">
              {idx < STAGES.length - 1 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'absolute top-5 left-1/2 w-full h-[2px]',
                    isDone ? 'bg-gradient-to-r from-[#4F7CFF] to-emerald-400' : 'bg-white/10'
                  )}
                />
              )}

              <div
                className={cn(
                  'relative z-10 h-10 w-10 rounded-full flex items-center justify-center border transition-all',
                  isFailedStep
                    ? 'bg-red-500/20 border-red-400 text-red-400 shadow-[0_0_18px_rgba(239,68,68,0.45)]'
                    : isDone
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : isCurrent
                        ? 'bg-[#4F7CFF] border-[#7BA0FF] text-white shadow-[0_0_20px_rgba(79,124,255,0.65)]'
                        : 'bg-[var(--bg-surface-elevated)] border-white/10 text-[var(--text-muted)]'
                )}
              >
                {isFailedStep ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : isDone ? (
                  <Check className="h-4 w-4" />
                ) : stage.key === 'locked' ? (
                  <Lock className="h-4 w-4" />
                ) : stage.key === 'released_1' || stage.key === 'released_2' ? (
                  <Unlock className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </div>

              <p
                className={cn(
                  'mt-2.5 text-xs font-semibold',
                  isFailedStep
                    ? 'text-red-400'
                    : isDone || isCurrent
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)]'
                )}
              >
                {stage.label}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">{sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
