import { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import type { Stat } from '../../types';

const format = (n: number, decimals: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Counts up once when scrolled into view. Screen readers get the final value immediately. */
export function CountUp({ value, decimals = 0, prefix = '', suffix = '' }: Omit<Stat, 'label'>) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const text = useTransform(count, (v) => `${prefix}${format(v, decimals)}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: 1.4, ease: 'easeOut' });
    return () => controls.stop();
  }, [inView, reduceMotion, value, count]);

  return (
    <span ref={ref}>
      <span className="sr-only">{`${prefix}${format(value, decimals)}${suffix}`}</span>
      <motion.span aria-hidden className="tabular-nums">
        {text}
      </motion.span>
    </span>
  );
}
