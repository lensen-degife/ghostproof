import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('gp-shimmer rounded-2xl', className)}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="gp-panel p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-2xl shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      </div>
      <Skeleton className="h-8 w-full rounded-xl" />
    </div>
  );
}

export function TableRowSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="gp-panel px-5 py-4 flex items-center justify-between gap-4"
        >
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-4 w-20 hidden sm:block" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = 250 }: { height?: number }) {
  return (
    <div
      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-4 flex flex-col justify-between"
      style={{ height }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="flex items-end gap-2.5 h-[68%] pt-4">
        <Skeleton className="flex-1 h-[45%] rounded-t-xl rounded-b-none" />
        <Skeleton className="flex-1 h-[70%] rounded-t-xl rounded-b-none" />
        <Skeleton className="flex-1 h-[55%] rounded-t-xl rounded-b-none" />
        <Skeleton className="flex-1 h-[90%] rounded-t-xl rounded-b-none" />
        <Skeleton className="flex-1 h-[62%] rounded-t-xl rounded-b-none" />
      </div>
    </div>
  );
}
