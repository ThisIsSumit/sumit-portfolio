import { useSyncExternalStore } from 'react';

/**
 * Large-screen layouts drawn in the design's 1440×900 frame (the hero text, the route stage)
 * are zoomed down on smaller screens by the factor the scene behind them scales with: the
 * viewport height, or its width on narrower screens. Never below 0.7; 1 below lg.
 */
const DESIGN = { width: 1440, height: 900 } as const;

export function designZoom() {
  const { innerWidth: w, innerHeight: h } = window;
  if (w < 1024) return 1;
  return Math.min(1, Math.max(0.7, Math.min(h / DESIGN.height, w / DESIGN.width)));
}

function subscribeResize(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

export function useDesignZoom() {
  return useSyncExternalStore(subscribeResize, designZoom, () => 1);
}
