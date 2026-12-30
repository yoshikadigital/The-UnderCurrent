import React, { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: string;
  className?: string;
  durationMs?: number;
}

/**
 * Animates the first numeric token inside a formatted statistical string
 * (e.g. "+41.2 pts", "35.8%", "135,000", "54 / 500") when scrolled into view.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  className = '',
  durationMs = 680,
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<string>(value);
  const hasAnimatedRef = useRef<boolean>(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const match = value.match(/^([^0-9-]*)([+-]?\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (prefersReduced || !match) {
      setDisplay(value);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const hasComma = numStr.includes(',');
    const decimalPart = numStr.split('.')[1];
    const decimals = decimalPart ? decimalPart.length : 0;
    const target = Number(numStr.replace(/,/g, ''));

    if (Number.isNaN(target)) {
      setDisplay(value);
      return;
    }

    const runAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const start = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = target * eased;
        const formatted = hasComma
          ? Math.round(current).toLocaleString('en-US')
          : current.toFixed(decimals);
        const sign = numStr.startsWith('+') && current >= 0 ? '+' : '';
        setDisplay(`${prefix}${sign}${formatted}${suffix}`);
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
};
