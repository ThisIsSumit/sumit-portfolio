import { useSyncExternalStore } from 'react';

/**
 * pending  – deciding / loading the 3D chunk (the SVG hero is shown)
 * 3d       – the canvas has rendered its first frame
 * fallback – SVG only: no WebGL, low-end device, too slow, or ?scene=svg
 */
export type SceneMode = 'pending' | '3d' | 'fallback';

let mode: SceneMode = 'pending';
const listeners = new Set<() => void>();

export function setSceneMode(next: SceneMode, reason?: string) {
  // fallback is terminal: once 3D has been given up on, it stays off.
  if (mode === next || mode === 'fallback') return;
  mode = next;
  // Say why, so a missing 3D scene is easy to diagnose (?scene=3d forces it).
  if (next === 'fallback')
    console.info(`[hill-route] 3D scene off (${reason}): using the SVG scene.`);
  listeners.forEach((l) => l());
}

export function useSceneMode(): SceneMode {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => mode,
    () => 'pending',
  );
}

/**
 * Per-frame scene state, written by the scroll driver and read inside the render loop.
 * Plain mutable object on purpose: no React re-render per scroll event. Route progress
 * itself lives in the Zustand store (src/scroll/routeStore.ts).
 */
export const routeState = {
  /** 0 → 1 while the end of #route scrolls up the screen: the bus drives on past the last stop. */
  exit: 0,
  /** performance.now() of the last scroll update. */
  lastScrollAt: 0,
  /** performance.now() of the last pointer move over the hero (camera parallax). */
  lastPointerAt: 0,
  /** #route (hero + project stops) is on screen. */
  visible: true,
  reducedMotion: false,
  /** A snap or stop-button glide is moving the page (the navbar ignores it). */
  autoScroll: false,
};
