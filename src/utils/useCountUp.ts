import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly counts from 0 up to `target` on initial mount using cubic ease-out.
 * Subsequent value changes update immediately without replaying from zero.
 */
export function useCountUp(
  target: number,
  durationMs: number = 520,
  delayMs: number = 80
): number {
  const reduced = prefersReducedMotion();
  const [value, setValue] = useState<number>(() => (reduced ? target : 0));
  const animatedOnceRef = useRef(reduced);
  const latestTargetRef = useRef(target);
  latestTargetRef.current = target;

  useEffect(() => {
    if (animatedOnceRef.current) {
      setValue(target);
      return undefined;
    }

    let rafId = 0;
    let timerId = 0;
    animatedOnceRef.current = true;

    timerId = window.setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(Math.round(eased * latestTargetRef.current));
        if (p < 1) {
          rafId = requestAnimationFrame(step);
        }
      };
      rafId = requestAnimationFrame(step);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, delayMs]);

  return value;
}
