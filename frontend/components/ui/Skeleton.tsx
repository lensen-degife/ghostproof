import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-xl bg-gradient-to-r from-white/[0.04] via-white/[0.09] to-white/[0.04]',
        className
      )}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="gp-panel p-5 space-y-3">
      <Skeleton className="h-1 w-full rounded-full" />
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
