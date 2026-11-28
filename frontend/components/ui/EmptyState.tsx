import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  className,
}: {
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'gp-panel flex flex-col items-center justify-center text-center py-12 px-6',
        className
      )}
    >
      <div className="h-12 w-12 rounded-2xl gp-brand-gradient flex items-center justify-center mb-4">
        <Icon className="h-6 w-6 text-[#0A0A0A]" />
      </div>
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mt-1.5">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="gp-panel flex flex-col items-center justify-center text-center py-10 px-6 border-[#FF5C5C]/35">
      <div className="h-12 w-12 rounded-2xl border border-[#FF5C5C]/40 bg-[#FF5C5C]/10 flex items-center justify-center mb-4">
        <AlertCircle className="h-6 w-6 text-[#FF5C5C]" />
      </div>
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mt-1.5">
        {message || 'An unexpected network or backend error occurred. Your funds remain safely locked.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="gp-btn-secondary mt-5 inline-flex items-center gap-2 px-5 py-2 text-sm font-medium"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}
