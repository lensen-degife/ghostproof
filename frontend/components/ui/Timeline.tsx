'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { EASE_OUT, MOTION_DURATION } from '@/lib/motion';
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
  recheckAvailableAt,
}: {
  status: EscrowStatus;
  splitFirst?: number;
  splitSecond?: number;
  recheckAvailableAt?: string;
}) {
  const { index: activeIndex, failed } = getCompletedIndex(status);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);

  useEffect(() => {
    if (!recheckAvailableAt || status === 'completed') return;
    const update = () => {
      const diff = Math.max(
        0,
        Math.ceil((new Date(recheckAvailableAt).getTime() - Date.now()) / 1000)
      );
      setRemainingSec(diff);
    };
    const raf = requestAnimationFrame(update);
    const id = window.setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, [recheckAvailableAt, status]);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[640px] grid grid-cols-6 gap-2 relative">
        {STAGES.map((stage, idx) => {
          const isDone = !failed ? idx < activeIndex || status === 'completed' : idx < activeIndex;
          const isCurrent = idx === activeIndex && status !== 'completed';
          const isFailedStep = failed && idx === activeIndex;
          const isLockedSecond =
            stage.key === 'released_2' && status !== 'completed' && !isFailedStep;
          const isUnlockedSecond = stage.key === 'released_2' && status === 'completed';

          const sub =
            stage.key === 'released_1'
              ? `${splitFirst}% Tranche`
              : stage.key === 'released_2'
                ? isUnlockedSecond
                  ? `${splitSecond}% Unlocked`
                  : remainingSec !== null && remainingSec > 0
                    ? `Unlocks in ${remainingSec}s`
                    : `${splitSecond}% Locked`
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
                  className="absolute top-5 left-1/2 w-full h-[2px] bg-[#2A2A2A] overflow-hidden"
                >
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isDone ? 1 : 0 }}
                    transition={{
                      duration: MOTION_DURATION.slow,
                      ease: EASE_OUT,
                      delay: idx * 0.05,
                    }}
                    className="h-full w-full origin-left gp-brand-gradient"
                  />
                </div>
              )}

              <motion.div
                layout
                initial={false}
                animate={{ scale: isCurrent || isUnlockedSecond ? 1.04 : 1 }}
                transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
                className={cn(
                  'relative z-10 h-10 w-10 rounded-full flex items-center justify-center border transition-colors',
                  isFailedStep
                    ? 'bg-[#FF5C5C]/15 border-[#FF5C5C] text-[#FF5C5C]'
                    : isDone
                      ? 'gp-brand-gradient border-transparent text-[#0A0A0A]'
                      : isCurrent
                        ? 'bg-[var(--bg-surface-elevated)] border-2 border-[#7BEA5A] text-[#7BEA5A]'
                        : isLockedSecond
                          ? 'bg-[#F5B83D]/10 border-[#F5B83D]/70 text-[#F5B83D]'
                          : 'bg-[var(--bg-surface)] border-[#2E2E2E] text-[var(--text-muted)]'
                )}
              >
                {isFailedStep ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : isUnlockedSecond ? (
                  <Unlock className="h-4 w-4 stroke-[2.2]" />
                ) : isDone ? (
                  <Check className="h-4 w-4 stroke-[2.5]" />
                ) : isLockedSecond || stage.key === 'locked' ? (
                  <Lock className="h-4 w-4" />
                ) : stage.key === 'released_1' ? (
                  <Unlock className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </motion.div>

              <p
                className={cn(
                  'mt-2.5 text-xs font-semibold',
                  isFailedStep
                    ? 'text-[#FF5C5C]'
                    : isDone || isCurrent
                      ? 'text-[var(--text-primary)]'
                      : isLockedSecond
                        ? 'text-[#F5B83D]'
                        : 'text-[var(--text-muted)]'
                )}
              >
                {stage.label}
              </p>
              <p
                className={cn(
                  'text-[11px] tabular-nums',
                  isLockedSecond ? 'text-[#F5B83D]/90 font-medium' : 'text-[var(--text-muted)]'
                )}
              >
                {sub}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
