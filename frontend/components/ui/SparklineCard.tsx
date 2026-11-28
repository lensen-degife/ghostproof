'use client';

import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

interface SparklineCardProps {
  title: string;
  ticker?: string;
  value: string;
  deltaPercent: number;
  data: number[];
  metaLeftLabel?: string;
  metaLeftValue?: string;
  metaRightLabel?: string;
  metaRightValue?: string;
  watermarkIcon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  className?: string;
}

export function SparklineCard({
  title,
  ticker,
  value,
  deltaPercent,
  data,
  metaLeftLabel,
  metaLeftValue,
  metaRightLabel,
  metaRightValue,
  watermarkIcon: WatermarkIcon,
  onClick,
  className,
}: SparklineCardProps) {
  const isPositive = deltaPercent >= 0;
  const strokeColor = isPositive ? '#22C55E' : '#EF4444';
  const chartData = data.map((v, i) => ({ i, v }));

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        'gp-panel relative overflow-hidden p-4 sm:p-5 flex flex-col justify-between gap-3 transition-all',
        onClick && 'cursor-pointer hover:border-[#4F7CFF]/40 hover:-translate-y-0.5',
        className
      )}
    >
      {WatermarkIcon && (
        <WatermarkIcon
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 text-white/[0.045] dark:text-white/[0.045]"
        />
      )}

      <div className="relative z-10">
        <div className="flex items-baseline gap-1.5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">{title}</h3>
          {ticker && (
            <span className="text-xs font-medium text-[var(--text-muted)] shrink-0">({ticker})</span>
          )}
        </div>

        <p className="text-xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums mt-2">
          {value}
        </p>
        <p
          className={cn(
            'text-xs font-semibold tabular-nums mt-0.5',
            isPositive ? 'text-emerald-400' : 'text-red-400'
          )}
        >
          {isPositive ? '+' : ''}
          {deltaPercent.toFixed(2)}%
        </p>
      </div>

      <div className="relative z-10 h-12 w-full my-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line
              type="monotone"
              dataKey="v"
              stroke={strokeColor}
              strokeWidth={2.2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {(metaLeftLabel || metaRightLabel) && (
        <div className="relative z-10 grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
          {metaLeftLabel && (
            <div>
              <p className="text-[11px] text-[var(--text-muted)]">{metaLeftLabel}</p>
              <p className="font-semibold text-[var(--text-primary)] tabular-nums truncate">
                {metaLeftValue}
              </p>
            </div>
          )}
          {metaRightLabel && (
            <div className="text-right">
              <p className="text-[11px] text-[var(--text-muted)]">{metaRightLabel}</p>
              <p className="font-semibold text-[var(--text-primary)] tabular-nums truncate">
                {metaRightValue}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
