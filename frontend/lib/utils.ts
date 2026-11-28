import { PublicKey } from '@solana/web3.js';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isRetryableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { retryable?: unknown; status?: unknown };
  return candidate.retryable === true || candidate.status === 503;
}

export function getErrorMessage(err: unknown, fallback = 'Request failed'): string {
  const raw =
    err instanceof Error && err.message
      ? err.message
      : typeof err === 'string' && err
        ? err
        : '';
  if (!raw) return fallback;

  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: string | { message?: string; code?: number };
        message?: string;
      };
      if (typeof parsed.error === 'string' && parsed.error) return parsed.error;
      if (parsed.error && typeof parsed.error === 'object' && parsed.error.message) {
        return parsed.error.code === 503
          ? 'AI Referee is busy — 0 SOL moved. Click Verify again to retry.'
          : parsed.error.message;
      }
      if (typeof parsed.message === 'string' && parsed.message) return parsed.message;
    } catch {
      // not valid JSON
    }
  }
  return raw;
}

export function formatSol(amount: number, decimals = 4): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  })} SOL`;
}

export function isValidSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address.trim());
    return true;
  } catch {
    return false;
  }
}

export function solanaExplorerTxUrl(signature: string): string {
  const base = process.env.NEXT_PUBLIC_EXPLORER_URL || 'https://explorer.solana.com';
  const cluster = process.env.NEXT_PUBLIC_SOLANA_CLUSTER || 'devnet';
  return `${base}/tx/${signature}?cluster=${cluster}`;
}

export function truncateAddress(address: string, start = 6, end = 4): string {
  if (!address) return '—';
  if (address.length <= start + end + 3) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const absMs = Math.abs(diffMs);
  const mins = Math.round(absMs / 60000);
  const hours = Math.round(absMs / 3600000);
  const days = Math.round(absMs / 86400000);

  if (diffMs < 0) {
    if (mins < 1) return 'ready now';
    if (mins < 60) return `in ${mins}m`;
    if (hours < 24) return `in ${hours}h`;
    return `in ${days}d`;
  }
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function exportToCsv<T extends Record<string, unknown>>(rows: T[], filename: string) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
