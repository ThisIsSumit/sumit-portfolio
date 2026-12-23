import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const NUMBER = /^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/;
const DURATION = 1200;

/**
 * Shows a stat like "10K+" or "98%", counting the number up from 0 once when it first
 * comes into view. Non-numeric values ("Hive") and reduced motion show the final value.
 * Screen readers always get the final value; the layout never shifts while counting.
 */
export function CountUp({ value }: { value: string }) {
  const reduced = useReducedMotion();
  const match = value.match(NUMBER);
  const ref = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !NUMBER.test(value)) return;
    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          setProgress(1 - (1 - t) ** 3); // ease-out
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, reduced]);

  if (!match || reduced) return <span>{value}</span>;

  const [, prefix, digits, suffix] = match;
  const target = Number(digits.replace(/,/g, ''));
  const decimals = digits.split('.')[1]?.length ?? 0;
  const current = (target * progress).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: digits.includes(','),
  });

  return (
    <span ref={ref} className="inline-grid tabular-nums">
      <span className="sr-only">{value}</span>
      {/* The final value reserves the width; the counting value sits on top of it. */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {value}
      </span>
      <span aria-hidden className="col-start-1 row-start-1">
        {prefix}
        {current}
        {suffix}
      </span>
    </span>
  );
}
