'use client';

import Link from 'next/link';
import { Bell, CheckCheck, ShieldAlert, Sparkles, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState } from '@/components/providers/AppProviders';
import { EmptyState } from '@/components/ui/EmptyState';
import { useMarkNotificationsRead, useNotifications } from '@/hooks/useNotifications';
import { formatRelativeTime } from '@/lib/utils';

export default function NotificationsPage() {
  const { t } = useAppState();
  const { data: items, isLoading } = useNotifications();
  const markRead = useMarkNotificationsRead();

  const handleMarkAll = async () => {
    await markRead.mutateAsync();
    toast.success('All alerts marked as read');
  };

  return (
    <AppShell
      title={t.pages.notificationsTitle}
      subtitle={t.pages.notificationsSubtitle}
      actions={
        items && items.length > 0 ? (
          <button
            type="button"
            onClick={handleMarkAll}
            className="gp-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            <CheckCheck className="h-4 w-4 text-[#16D94B]" />
            Mark all read (local)
          </button>
        ) : undefined
      }
    >
      {isLoading ? (
        <div className="gp-panel p-6 text-sm text-[var(--text-secondary)]">Loading alerts...</div>
      ) : !items?.length ? (
        <EmptyState
          title="No alerts yet"
          description="Alerts appear here automatically when a deliverable is verified, blocked for prompt injection, or paid on Solana Devnet."
          icon={Bell}
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`gp-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                !n.read ? 'border-[#16D94B]/45' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  {n.category === 'security' ? (
                    <ShieldAlert className="h-5 w-5 text-[#FF6B6B]" />
                  ) : n.category === 'payout' ? (
                    <Wallet className="h-5 w-5 text-[#16D94B]" />
                  ) : (
                    <Sparkles className="h-5 w-5 text-[#64D2B4]" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold">{n.title}</h3>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-[#16D94B]" />}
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
                    className="gp-btn-secondary px-3.5 py-1.5 text-xs font-semibold text-[#16D94B]"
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
