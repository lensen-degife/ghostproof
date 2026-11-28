import { AccentBar } from './AccentBar';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  subLabel?: string;
  subValue?: string;
  accentColor?: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  className?: string;
}

export function StatCard({
  label,
  value,
  subLabel,
  subValue,
  accentColor = '#4F7CFF',
  delta,
  deltaTone = 'neutral',
  className,
}: StatCardProps) {
  return (
    <div className={cn('gp-panel p-5 flex flex-col justify-between gap-3.5', className)}>
      <AccentBar color={accentColor} />
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)] tracking-wide">{label}</p>
          <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--text-primary)] tabular-nums mt-1">
            {value}
          </p>
        </div>
        {delta && (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
              deltaTone === 'positive' && 'bg-emerald-500/15 text-emerald-400',
              deltaTone === 'negative' && 'bg-red-500/15 text-red-400',
              deltaTone === 'neutral' && 'bg-white/5 text-[var(--text-secondary)]'
            )}
          >
            {delta}
          </span>
        )}
      </div>

      {(subLabel || subValue) && (
        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
          <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
            {subLabel}
          </span>
          <span className="font-semibold text-[var(--text-primary)] tabular-nums">{subValue}</span>
        </div>
      )}
    </div>
  );
}
