'use client';

import Link from 'next/link';
import { Bell, CheckCheck, ShieldAlert, Sparkles, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { useMarkNotificationsRead, useNotifications } from '@/hooks/useNotifications';
import { formatRelativeTime } from '@/lib/utils';

export default function NotificationsPage() {
  const { data: items, isLoading } = useNotifications();
  const markRead = useMarkNotificationsRead();

  const handleMarkAll = async () => {
    await markRead.mutateAsync();
    toast.success('All notifications marked as read');
  };

  return (
    <AppShell
      title="Notifications"
      subtitle="Real-time alerts for AI referee verdicts, prompt-injection blocks, and persistence payouts."
      actions={
        <button
          type="button"
          onClick={handleMarkAll}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold hover:border-[#4F7CFF]/50"
        >
          <CheckCheck className="h-4 w-4 text-emerald-400" />
          Mark all read
        </button>
      }
    >
      {isLoading ? (
        <div className="gp-panel p-6 text-sm text-[var(--text-secondary)]">Loading notifications...</div>
      ) : !items?.length ? (
        <EmptyState
          title="All caught up"
          description="You have no new escrow or referee notifications."
          icon={Bell}
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`gp-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                !n.read ? 'border-[#4F7CFF]/45' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-[#4F7CFF]/15 flex items-center justify-center shrink-0">
                  {n.category === 'security' ? (
                    <ShieldAlert className="h-5 w-5 text-red-400" />
                  ) : n.category === 'payout' ? (
                    <Wallet className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-[#7BA0FF]" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold">{n.title}</h3>
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-[#4F7CFF]" />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">{n.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs text-[var(--text-muted)]">
                  {formatRelativeTime(n.createdAt)}
                </span>
                {n.escrowId && (
                  <Link
                    href={`/escrows/${n.escrowId}`}
                    className="rounded-xl bg-[#4F7CFF]/15 px-3 py-1.5 text-xs font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/25"
                  >
                    View Escrow
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
