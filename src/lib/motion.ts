export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Scroll-reveal props: a short upward fade, played once. */
export const reveal = (delay = 0, offset: { x?: number; y?: number } = { y: 16 }) => ({
  initial: { opacity: 0, x: offset.x ?? 0, y: offset.y ?? 0 },
  whileInView: { opacity: 1, x: 0, y: 0 },
  viewport: { once: true, margin: '0px 0px -12% 0px' },
  transition: { duration: 0.55, delay, ease: EASE_OUT },
});
