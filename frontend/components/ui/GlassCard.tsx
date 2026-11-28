import { MoreVertical, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export type GlassTheme = 'blue' | 'amber' | 'rose' | 'emerald';

const GLASS_THEMES: readonly GlassTheme[] = ['emerald', 'amber', 'rose', 'blue'];

export function resolveGlassTheme(index: number, preferred?: GlassTheme): GlassTheme {
  return preferred || GLASS_THEMES[index % GLASS_THEMES.length];
}

const THEME_ACCENTS: Record<GlassTheme, { border: string; badge: string; icon: string }> = {
  emerald: {
    border: 'border-[#16D94B]/30 hover:border-[#16D94B]/65',
    badge: 'text-[#16D94B]',
    icon: 'text-[#16D94B]',
  },
  blue: {
    border: 'border-[#64D2B4]/30 hover:border-[#64D2B4]/65',
    badge: 'text-[#64D2B4]',
    icon: 'text-[#64D2B4]',
  },
  amber: {
    border: 'border-[#F5B83D]/30 hover:border-[#F5B83D]/65',
    badge: 'text-[#F5B83D]',
    icon: 'text-[#F5B83D]',
  },
  rose: {
    border: 'border-[#FF6B6B]/30 hover:border-[#FF6B6B]/65',
    badge: 'text-[#FF6B6B]',
    icon: 'text-[#FF6B6B]',
  },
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
  theme = 'emerald',
  onClick,
  className,
}: GlassCardProps) {
  const accent = THEME_ACCENTS[theme];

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
        'relative overflow-hidden rounded-[22px] border bg-gradient-to-b from-white/[0.04] to-transparent bg-[var(--bg-surface)] p-5 transition-colors',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
        accent.border,
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[var(--bg-surface-elevated)] px-3 py-1 text-[11px] font-bold tracking-wider uppercase',
            accent.badge
          )}
        >
          <ShieldCheck className={cn('h-3.5 w-3.5', accent.icon)} />
          {badgeLabel}
        </span>
        <MoreVertical className="h-4 w-4 text-[var(--text-muted)]" />
      </div>

      <div className="mt-6">
        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{title}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className="text-xs font-mono text-[var(--text-secondary)] truncate">{subtitle}</p>
          {footerRight && (
            <span className="text-xs font-bold text-[#16D94B] tabular-nums shrink-0">
              {footerRight}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
