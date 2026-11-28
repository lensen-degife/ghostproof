import { cn } from '@/lib/utils';

interface AccentBarProps {
  color?: string;
  className?: string;
}

export function AccentBar({ color = '#4F7CFF', className }: AccentBarProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('h-[3px] w-full rounded-full opacity-90', className)}
      style={{
        background: `linear-gradient(90deg, ${color} 0%, ${color}88 100%)`,
        boxShadow: `0 0 12px ${color}55`,
      }}
    />
  );
}
