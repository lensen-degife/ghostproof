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
        'p-5 flex flex-col justify-between gap-4 rounded-[22px] gp-card-interactive',
        isHero ? 'gp-brand-gradient' : 'gp-panel',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={cn(
              'h-12 w-12 shrink-0 rounded-2xl flex items-center justify-center',
              isHero ? 'bg-[#0A0A0A] text-[#7BEA5A]' : 'gp-brand-gradient text-[#0A0A0A]'
            )}
          >
            <Icon className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p
              className={cn(
                'text-2xl sm:text-[26px] font-bold gp-hero-num truncate',
                isHero ? 'text-[#0A0A0A]' : 'text-[var(--text-primary)]'
              )}
            >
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
            <p
              className={cn(
                'text-xs font-medium mt-0.5 truncate',
                isHero ? 'text-[#0A0A0A]/75 font-semibold' : 'text-[var(--text-secondary)]'
              )}
            >
              {label}
            </p>
          </div>
        </div>

        {delta && (
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums shrink-0',
              isHero
                ? 'bg-[#0A0A0A]/15 text-[#0A0A0A]'
                : deltaTone === 'positive'
                  ? 'border border-[#7BEA5A]/50 text-[#7BEA5A]'
                  : deltaTone === 'negative'
                    ? 'border border-[#FF5C5C]/50 text-[#FF5C5C]'
                    : 'bg-white/[0.05] text-[var(--text-secondary)]'
            )}
          >
            {delta}
          </span>
        )}
      </div>

      {(subLabel || subValue) && (
        <div
          className={cn(
            'flex items-center justify-between pt-2.5 border-t text-xs',
            isHero ? 'border-[#0A0A0A]/15' : 'border-[var(--border-subtle)]'
          )}
        >
          <span className={isHero ? 'text-[#0A0A0A]/75 font-medium' : 'text-[var(--text-secondary)]'}>
            {subLabel}
          </span>
          <span
            className={cn(
              'font-semibold tabular-nums',
              isHero ? 'text-[#0A0A0A]' : 'text-[var(--text-primary)]'
            )}
          >
            {subValue}
          </span>
        </div>
      )}
    </div>
  );
}
