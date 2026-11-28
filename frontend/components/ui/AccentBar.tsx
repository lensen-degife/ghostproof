import { cn } from '@/lib/utils';

interface AccentBarProps {
  color?: string;
  className?: string;
}

export function AccentBar({ color = '#07C927', className }: AccentBarProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('h-[2px] w-full rounded-full opacity-90', className)}
      style={{ background: color }}
    />
  );
}
