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
import { cn } from '@/lib/utils';
import type { EscrowStatus, VerdictDecision } from '@/types';

const ESCROW_STATUS_META: Record<
  EscrowStatus,
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  draft: {
    label: 'Draft',
    classes: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    icon: FileEdit,
  },
  locked: {
    label: 'Locked',
    classes: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    icon: Lock,
  },
  submitted: {
    label: 'Submitted',
    classes: 'bg-[#4F7CFF]/15 text-[#7BA0FF] border-[#4F7CFF]/35',
    icon: Sparkles,
  },
  verifying: {
    label: 'Verifying',
    classes: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/35',
    icon: Loader2,
  },
  partially_released: {
    label: 'Partially Released',
    classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    icon: CheckCircle2,
  },
  persistence_check: {
    label: 'Persistence Check',
    classes: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/35',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    classes: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    icon: CheckCircle2,
  },
  disputed: {
    label: 'Disputed',
    classes: 'bg-rose-500/15 text-rose-400 border-rose-500/35',
    icon: AlertTriangle,
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-500/15 text-red-400 border-red-500/35',
    icon: XCircle,
  },
};

const VERDICT_META: Record<
  VerdictDecision,
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  approved: {
    label: 'Approved',
    classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-red-500/15 text-red-400 border-red-500/35',
    icon: XCircle,
  },
  held: {
    label: 'Held — Fail Closed',
    classes: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    icon: ShieldAlert,
  },
};

export function StatusBadge({
  status,
  size = 'sm',
}: {
  status: EscrowStatus | VerdictDecision;
  size?: 'xs' | 'sm';
}) {
  const meta =
    status in ESCROW_STATUS_META
      ? ESCROW_STATUS_META[status as EscrowStatus]
      : VERDICT_META[status as VerdictDecision];
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        meta.classes
      )}
    >
      <Icon className={cn('h-3.5 w-3.5', status === 'verifying' && 'animate-spin')} />
      {meta.label}
    </span>
  );
}
