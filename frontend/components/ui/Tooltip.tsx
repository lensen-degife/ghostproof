'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_OUT, MOTION_DURATION } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function Tooltip({
  content,
  children,
  className,
  delayMs = 300,
  side = 'top',
}: {
  content: string;
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  side?: 'top' | 'right' | 'bottom';
}) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const showWithDelay = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(true), delayMs);
  };

  const showImmediate = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setOpen(true);
  };

  const hide = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setOpen(false);
  };

  return (
    <span
      className={cn('relative inline-flex items-center', className)}
      onMouseEnter={showWithDelay}
      onMouseLeave={hide}
      onFocus={showImmediate}
      onBlur={hide}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: MOTION_DURATION.fast, ease: EASE_OUT }}
            className={cn(
              'pointer-events-none absolute z-50 whitespace-nowrap rounded-full border border-white/10 bg-[#181818] px-3 py-1 text-xs font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.4)]',
              side === 'right'
                ? 'left-full top-1/2 ml-2.5 -translate-y-1/2 origin-left'
                : side === 'bottom'
                  ? 'top-full left-1/2 mt-2 -translate-x-1/2 origin-top'
                  : 'bottom-full left-1/2 mb-2 -translate-x-1/2 origin-bottom'
            )}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
