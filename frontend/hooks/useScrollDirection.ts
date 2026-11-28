'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export interface ScrollDirectionState {
  hidden: boolean;
  scrolled: boolean;
  scrollY: number;
  atBottom: boolean;
}

interface UseScrollDirectionOptions {
  /** Scroll distance before auto-hide activates (default: 80px) */
  hideThreshold?: number;
  /** Minimum upward delta to reveal navbar cleanly (default: 10px) */
  revealDelta?: number;
  /** Minimum downward delta to ignore trackpad jitter (default: 6px) */
  jitterDelta?: number;
  /** Keep visible while overlays/inputs are active */
  paused?: boolean;
}

export function useScrollDirection({
  hideThreshold = 80,
  revealDelta = 10,
  jitterDelta = 6,
  paused = false,
}: UseScrollDirectionOptions = {}): ScrollDirectionState {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [atBottom, setAtBottom] = useState(false);

  const lastScrollY = useRef(0);
  const upAccumulator = useRef(0);
  const downAccumulator = useRef(0);
  const ticking = useRef(false);

  // Reset visibility to shown on route change
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const currentY = Math.max(0, window.scrollY || 0);
      lastScrollY.current = currentY;
      upAccumulator.current = 0;
      downAccumulator.current = 0;
      setHidden(false);
      setScrolled(currentY > 16);
      setScrollY(currentY);
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    if (paused) {
      const id = requestAnimationFrame(() => setHidden(false));
      return () => cancelAnimationFrame(id);
    }

    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        ticking.current = false;
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        // Clamp against iOS rubber-band negative or post-bottom bounce
        const rawY = window.scrollY;
        const clampedY = Math.min(Math.max(0, rawY), maxScroll);
        const nearTop = clampedY < 16;
        const nearBottom = maxScroll > 120 && maxScroll - clampedY < 24;

        setScrollY(clampedY);
        setScrolled(!nearTop);
        setAtBottom(nearBottom);

        if (nearTop || nearBottom || paused) {
          setHidden(false);
          upAccumulator.current = 0;
          downAccumulator.current = 0;
          lastScrollY.current = clampedY;
          return;
        }

        const delta = clampedY - lastScrollY.current;
        lastScrollY.current = clampedY;

        if (Math.abs(delta) < 1) return;

        if (delta > 0) {
          // Scrolling down
          upAccumulator.current = 0;
          downAccumulator.current += delta;
          if (clampedY > hideThreshold && downAccumulator.current >= jitterDelta) {
            setHidden(true);
            downAccumulator.current = 0;
          }
        } else {
          // Scrolling up
          downAccumulator.current = 0;
          upAccumulator.current += Math.abs(delta);
          if (upAccumulator.current >= revealDelta) {
            setHidden(false);
            upAccumulator.current = 0;
          }
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hideThreshold, revealDelta, jitterDelta, paused]);

  return {
    hidden: paused ? false : hidden,
    scrolled,
    scrollY,
    atBottom,
  };
}
