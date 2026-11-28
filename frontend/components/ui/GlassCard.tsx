import { MoreVertical, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export type GlassTheme = 'blue' | 'amber' | 'rose' | 'emerald';

const GLASS_THEMES: readonly GlassTheme[] = ['blue', 'amber', 'rose', 'emerald'];

export function resolveGlassTheme(index: number, preferred?: GlassTheme): GlassTheme {
  return preferred || GLASS_THEMES[index % GLASS_THEMES.length];
}

const THEME_GRADIENTS: Record<GlassTheme, string> = {
  blue: 'from-[#8BA4FF]/35 via-[#3B5BDB]/30 to-[#0E1233]/90 border-[#7BA0FF]/30',
  amber: 'from-[#F6D365]/40 via-[#FDA085]/30 to-[#1D1B38]/90 border-[#F6D365]/35',
  rose: 'from-[#FF9A9E]/35 via-[#FAD0C4]/25 to-[#1E1535]/90 border-[#FF9A9E]/35',
  emerald: 'from-[#43E97B]/30 via-[#38F9D7]/20 to-[#111C33]/90 border-[#43E97B]/30',
};

const THEME_ACCENTS: Record<GlassTheme, string> = {
  blue: 'text-sky-200',
  amber: 'text-amber-100',
  rose: 'text-rose-100',
  emerald: 'text-emerald-100',
};

interface GlassCardProps {
  badgeLabel: string;
  title: string;
  subtitle: string;
  footerRight?: string;
  theme?: GlassTheme;
  onClick?: () => void;
  className?: string;
}

export function GlassCard({
  badgeLabel,
  title,
  subtitle,
  footerRight,
  theme = 'blue',
  onClick,
  className,
}: GlassCardProps) {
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
        'relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 sm:p-5 backdrop-blur-xl transition-all',
        'shadow-[0_14px_30px_-10px_rgba(3,4,18,0.6),inset_0_1px_0_rgba(255,255,255,0.22)]',
        THEME_GRADIENTS[theme],
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:brightness-110',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/15 blur-2xl"
      />
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase text-white backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-[#7BA0FF]" />
          {badgeLabel}
        </span>
        <MoreVertical className="h-4 w-4 text-white/70" />
      </div>

      <div className="relative z-10 mt-6">
        <p className={cn('text-sm font-semibold truncate', THEME_ACCENTS[theme])}>{title}</p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-xs font-mono text-white/75 truncate">{subtitle}</p>
          {footerRight && (
            <span className="text-xs font-bold text-white tabular-nums shrink-0">{footerRight}</span>
          )}
        </div>
      </div>
    </div>
  );
}
