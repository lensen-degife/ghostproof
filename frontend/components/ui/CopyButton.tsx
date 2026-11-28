'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { EASE_OUT, MOTION_DURATION } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Tooltip } from './Tooltip';

export function CopyButton({
  value,
  label = 'Copied to clipboard',
  showTextOnCopy = false,
  className,
}: {
  value: string;
  label?: string;
  showTextOnCopy?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!value) return;
    // Optimistic state flip first, rollback on failure
    setCopied(true);
    try {
      await navigator.clipboard.writeText(value);
      toast.success(label);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
      toast.error('Clipboard permission unavailable');
    }
  };

  return (
    <Tooltip content={copied ? 'Copied' : 'Copy to clipboard'}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${value}`}
        className={cn(
          'inline-flex items-center justify-center gap-1 rounded-full px-1.5 py-1 text-[var(--text-secondary)] hover:text-[#16D94B] hover:bg-white/5 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16D94B]',
          copied && 'text-[#16D94B] bg-[#16D94B]/10',
          className
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT }}
              className="inline-flex items-center gap-1"
            >
              <Check className="h-3.5 w-3.5 text-[#16D94B]" />
              {showTextOnCopy && <span className="text-[11px] font-semibold">Copied</span>}
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              <Copy className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </Tooltip>
  );
}
