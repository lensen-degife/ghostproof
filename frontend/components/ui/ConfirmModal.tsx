'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ExternalLink, Lock, ShieldCheck, X } from 'lucide-react';
import { HoldToConfirmButton } from '@/components/motion/MotionPrimitives';
import { EASE_OUT, MOTION_DURATION, scaleIn } from '@/lib/motion';
import { cn, truncateAddress } from '@/lib/utils';
import { CopyButton } from './CopyButton';

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger' | 'success';
  loading?: boolean;
  holdToConfirm?: boolean;
  holdLabel?: string;
  amountSummary?: {
    amount: string;
    destination?: string;
    hint?: string;
  };
  successReceipt?: {
    title: string;
    subtitle?: string;
    txHash?: string;
    explorerUrl?: string;
    ctaLabel?: string;
    onCta?: () => void;
  } | null;
  children?: React.ReactNode;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  loading = false,
  holdToConfirm = false,
  holdLabel = 'Hold 1s to Confirm Lock',
  amountSummary,
  successReceipt,
  children,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const Icon = tone === 'danger' ? AlertTriangle : tone === 'success' ? ShieldCheck : Lock;

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION.fast }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75"
          />
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full max-w-md gp-modal p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5"
            >
              <X className="h-4 w-4" />
            </button>

            <AnimatePresence mode="wait">
              {successReceipt ? (
                <motion.div
                  key="receipt"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
                  className="text-center space-y-4 py-2"
                >
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
                    className="h-14 w-14 rounded-2xl gp-brand-gradient flex items-center justify-center mx-auto text-[#0A0A0A]"
                  >
                    <CheckCircle2 className="h-7 w-7 stroke-[2.2]" />
                  </motion.div>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">
                      {successReceipt.title}
                    </h2>
                    {successReceipt.subtitle && (
                      <p className="text-sm text-[var(--text-secondary)] mt-1">
                        {successReceipt.subtitle}
                      </p>
                    )}
                  </div>

                  {successReceipt.txHash && (
                    <div className="gp-panel-elevated p-3.5 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#7BEA5A] truncate">
                        {truncateAddress(successReceipt.txHash, 8, 8)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <CopyButton value={successReceipt.txHash} label="Tx signature copied" />
                        {successReceipt.explorerUrl && (
                          <a
                            href={successReceipt.explorerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#7BEA5A]/40 px-2.5 py-1 text-[11px] font-semibold text-[#7BEA5A] hover:bg-[#7BEA5A]/10"
                          >
                            Explorer <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="gp-btn-secondary px-5 py-2 text-xs font-semibold"
                    >
                      Close
                    </button>
                    {successReceipt.onCta && (
                      <button
                        type="button"
                        onClick={successReceipt.onCta}
                        className="gp-btn-primary px-5 py-2 text-xs font-bold"
                      >
                        {successReceipt.ctaLabel || 'Open Escrow'}
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={cn(
                        'h-11 w-11 shrink-0 rounded-2xl flex items-center justify-center border',
                        tone === 'danger'
                          ? 'bg-[#FF5C5C]/15 border-[#FF5C5C]/40 text-[#FF5C5C]'
                          : 'gp-brand-gradient border-transparent text-[#0A0A0A]'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="pr-5">
                      <h2
                        id="confirm-modal-title"
                        className="text-lg font-bold text-[var(--text-primary)]"
                      >
                        {title}
                      </h2>
                      <p className="text-sm text-[var(--text-secondary)] mt-1">{description}</p>
                    </div>
                  </div>

                  {amountSummary && (
                    <div className="mt-4 gp-panel-elevated p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--text-muted)]">Exact Amount</span>
                        <span className="font-bold text-sm text-[#7BEA5A] tabular-nums">
                          {amountSummary.amount}
                        </span>
                      </div>
                      {amountSummary.destination && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[var(--text-muted)]">Destination Vault</span>
                          <span className="font-mono text-[var(--text-primary)]">
                            {truncateAddress(amountSummary.destination, 6, 6)}
                          </span>
                        </div>
                      )}
                      {amountSummary.hint && (
                        <p className="pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]">
                          {amountSummary.hint}
                        </p>
                      )}
                    </div>
                  )}

                  {children && <div className="mt-4">{children}</div>}

                  <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={loading}
                      className="gp-btn-secondary px-5 py-2.5 text-sm font-medium"
                    >
                      {cancelLabel}
                    </button>
                    {holdToConfirm ? (
                      <HoldToConfirmButton
                        label={holdLabel}
                        loading={loading}
                        onConfirm={onConfirm}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={cn(
                          'rounded-full px-5 py-2.5 text-sm font-bold active:scale-[0.97] transition-all disabled:opacity-60',
                          tone === 'danger'
                            ? 'bg-[#FF5C5C] text-[#0A0A0A] hover:brightness-105'
                            : 'gp-btn-primary'
                        )}
                      >
                        {loading ? 'Processing...' : confirmLabel}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
