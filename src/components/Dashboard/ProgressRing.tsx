import React, { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../utils/useCountUp';

interface Props {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
}

export const ProgressRing: React.FC<Props> = ({
  value,
  size = 120,
  stroke = 10,
  color = 'var(--accent)',
  children,
}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(100, Math.max(0, value));
  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReducedMotion() ? v : 0
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplayValue(v);
      return undefined;
    }
    const rafId = requestAnimationFrame(() => setDisplayValue(v));
    return () => cancelAnimationFrame(rafId);
  }, [v]);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--bg-raised)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - displayValue / 100)}
          style={{ transition: 'stroke-dashoffset 620ms var(--ease-out)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
};
