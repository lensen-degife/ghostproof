'use client';

import { ShieldCheck } from 'lucide-react';
import { CountUpNumber } from '@/components/motion/MotionPrimitives';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  subLabel?: string;
  subValue?: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  variant?: 'default' | 'hero';
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

function parseDisplayMetric(raw: string): {
  prefix: string;
  num: number;
  decimals: number;
  suffix: string;
} | null {
  const match = raw.trim().match(/^([^0-9-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const num = Number(match[2]);
  if (!Number.isFinite(num)) return null;
  const decPart = match[2].split('.')[1];
  return {
    prefix: match[1] || '',
    num,
    decimals: decPart ? Math.min(decPart.length, 4) : 0,
    suffix: match[3] || '',
  };
}

export function StatCard({
  label,
  value,
  subLabel,
  subValue,
  delta,
  deltaTone = 'neutral',
  variant = 'default',
  icon: Icon = ShieldCheck,
  className,
}: StatCardProps) {
  const isHero = variant === 'hero';
  const parsed = parseDisplayMetric(value);

  return (
    <div
      className={cn(
        'p-5 flex flex-col justify-between gap-4 rounded-[22px] gp-card-interactive gp-panel',
        isHero && 'bg-[#212121] border-white/15',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={cn(
              'h-11 w-11 shrink-0 rounded-2xl border border-[var(--border-subtle)] flex items-center justify-center',
              isHero
                ? 'bg-[#2C2C2E] text-[#07C927]'
                : 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]'
            )}
          >
            <Icon className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="text-2xl sm:text-[28px] font-bold gp-hero-num text-[var(--text-primary)] truncate">
              {parsed ? (
                <CountUpNumber
                  value={parsed.num}
                  decimals={parsed.decimals}
                  prefix={parsed.prefix}
                  suffix={parsed.suffix}
                />
              ) : (
                value
              )}
            </p>
            <p className="text-xs font-medium text-[var(--text-secondary)] mt-0.5 truncate">
              {label}
            </p>
          </div>
        </div>

        {delta && (
          <span
            className={cn(
              'rounded-lg px-2.5 py-0.5 text-[11px] font-semibold tabular-nums shrink-0 border',
              deltaTone === 'positive'
                ? 'border-[#07C927]/30 bg-[#07C927]/12 text-[#16D94B]'
                : deltaTone === 'negative'
                  ? 'border-[#FF6B6B]/30 bg-[#FF6B6B]/12 text-[#FF6B6B]'
                  : 'border-[var(--border-subtle)] bg-white/[0.04] text-[var(--text-secondary)]'
            )}
          >
            {delta}
          </span>
        )}
      </div>

      {(subLabel || subValue) && (
        <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)] text-xs">
          <span className="text-[var(--text-secondary)] font-medium">{subLabel}</span>
          <span className="font-semibold tabular-nums text-[var(--text-primary)]">{subValue}</span>
        </div>
      )}
    </div>
  );
}
