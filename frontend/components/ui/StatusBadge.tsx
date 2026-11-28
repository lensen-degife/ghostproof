'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  Loader2,
  Lock,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { EASE_OUT, MOTION_DURATION } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { EscrowStatus, VerdictDecision } from '@/types';

const ESCROW_STATUS_META: Record<
  EscrowStatus,
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  draft: {
    label: 'Draft',
    classes: 'border-white/15 bg-white/[0.03] text-[var(--text-secondary)]',
    icon: FileEdit,
  },
  locked: {
    label: 'Locked',
    classes: 'border-[#F5B83D]/60 bg-[#F5B83D]/10 text-[#F5B83D]',
    icon: Lock,
  },
  submitted: {
    label: 'Submitted',
    classes: 'border-[#2DD4BF]/60 bg-[#2DD4BF]/10 text-[#2DD4BF]',
    icon: Sparkles,
  },
  verifying: {
    label: 'Verifying',
    classes: 'border-[#2DD4BF]/60 bg-[#2DD4BF]/10 text-[#2DD4BF]',
    icon: Loader2,
  },
  partially_released: {
    label: 'Released',
    classes: 'border-[#7BEA5A]/60 bg-[#7BEA5A]/10 text-[#7BEA5A]',
    icon: CheckCircle2,
  },
  persistence_check: {
    label: 'Persistence Check',
    classes: 'border-[#F5B83D]/60 bg-[#F5B83D]/10 text-[#F5B83D]',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    classes: 'border-white/10 bg-[#242424] text-white',
    icon: CheckCircle2,
  },
  disputed: {
    label: 'Disputed',
    classes: 'border-[#FF5C5C]/60 bg-[#FF5C5C]/10 text-[#FF5C5C]',
    icon: AlertTriangle,
  },
  failed: {
    label: 'Failed',
    classes: 'border-[#FF5C5C]/60 bg-[#FF5C5C]/10 text-[#FF5C5C]',
    icon: XCircle,
  },
};

const VERDICT_META: Record<
  VerdictDecision,
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  approved: {
    label: 'Verified',
    classes: 'border-[#7BEA5A]/60 bg-[#7BEA5A]/10 text-[#7BEA5A]',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    classes: 'border-[#FF5C5C]/60 bg-[#FF5C5C]/10 text-[#FF5C5C]',
    icon: XCircle,
  },
  held: {
    label: 'Held · Fail Closed',
    classes: 'border-[#F5B83D]/60 bg-[#F5B83D]/10 text-[#F5B83D]',
    icon: ShieldAlert,
  },
};

export function StatusBadge({
  status,
  size = 'sm',
  className,
}: {
  status: EscrowStatus | VerdictDecision;
  size?: 'xs' | 'sm';
  className?: string;
}) {
  const meta =
    (ESCROW_STATUS_META as Record<string, typeof ESCROW_STATUS_META.draft>)[status] ??
    (VERDICT_META as Record<string, typeof VERDICT_META.held>)[status] ??
    ESCROW_STATUS_META.draft;

  const Icon = meta.icon;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={meta.label}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT }}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap',
          size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
          meta.classes,
          className
        )}
      >
        <Icon className={cn('h-3.5 w-3.5 shrink-0', status === 'verifying' && 'animate-spin')} />
        <span>{meta.label}</span>
      </motion.span>
    </AnimatePresence>
  );
}
