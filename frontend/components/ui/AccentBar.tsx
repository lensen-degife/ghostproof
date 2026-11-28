import { cn } from '@/lib/utils';

interface AccentBarProps {
  color?: string;
  className?: string;
}

export function AccentBar({ color = '#7BEA5A', className }: AccentBarProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('h-[2px] w-full rounded-full opacity-85', className)}
      style={{
        background:
          color === '#7BEA5A'
            ? 'linear-gradient(90deg, #B6F23A 0%, #4ADE80 50%, #2DE0B0 100%)'
            : color,
      }}
    />
  );
}
