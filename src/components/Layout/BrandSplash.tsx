import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { prefersReducedMotion } from '../../utils/useCountUp';

const SPLASH_SESSION_KEY = 'newel_splash_seen_v1';

export function shouldShowBrandSplash(): boolean {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

interface BrandSplashProps {
  onComplete: () => void;
}

/**
 * Brief ~1.1s brand splash shown once per browser session, sliding cleanly
 * away into the staggered Dashboard reveal. Click or press any key to skip.
 */
export const BrandSplash: React.FC<BrandSplashProps> = ({ onComplete }) => {
  const { daysSinceStart, streak } = useApp();
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }

    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    const exitTimer = window.setTimeout(() => setExiting(true), 860);
    const doneTimer = window.setTimeout(finish, 1180);

    const handleSkip = () => {
      setExiting(true);
      window.setTimeout(finish, 200);
    };

    window.addEventListener('keydown', handleSkip, { once: true });

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', handleSkip);
    };
  }, [onComplete]);

  const handleClickSkip = () => {
    if (completedRef.current) return;
    setExiting(true);
    window.setTimeout(() => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    }, 200);
  };

  return (
    <div
      data-brand-splash="true"
      onClick={handleClickSkip}
      role="status"
      aria-label="Đang mở NewEL"
      style={{
        transition:
          'opacity 320ms var(--ease-out), transform 320ms var(--ease-out)',
        opacity: exiting ? 0 : 1,
        transform: exiting
          ? 'translate3d(0, -14px, 0) scale(0.985)'
          : 'translate3d(0, 0, 0) scale(1)',
        pointerEvents: exiting ? 'none' : 'auto',
      }}
      className="fixed inset-0 z-[100] bg-[var(--bg-sidebar)] flex flex-col items-center justify-center gap-4 select-none cursor-pointer"
    >
      <div className="ui-splash-logo relative overflow-hidden w-14 h-14 rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center text-2xl font-semibold shadow-lg">
        <span>N</span>
        <div className="ui-splash-sheen absolute inset-y-0 w-7 bg-white/35" />
      </div>

      <div
        className="ui-stagger text-center space-y-1"
        style={{ '--stagger-delay': '100ms' } as React.CSSProperties}
      >
        <div className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          NewEL
        </div>
        <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
          {streak > 0
            ? `Ngày thứ ${daysSinceStart} · Chuỗi ${streak} ngày`
            : 'Học từ vựng & Đọc hiểu theo chủ đề'}
        </div>
      </div>

      <div className="w-40 h-0.5 rounded-full bg-[var(--bg-raised)] overflow-hidden mt-1">
        <div className="ui-splash-bar h-full w-full rounded-full bg-[var(--accent)]" />
      </div>
    </div>
  );
};
