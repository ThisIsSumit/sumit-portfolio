import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { a11y } from '../content';
import { useRouteStore } from '../scroll/routeStore';
import { noSceneReason, prefersReducedMotion } from './capabilities';
import { routeState, setSceneMode, useSceneMode } from './sceneStore';

const HillCanvas = lazy(() => import('./HillCanvas'));

/**
 * The one shared canvas, fixed behind the page, shown while #route (hero + project stops) is
 * on screen; the hero and project HTML sit on top of it.
 * The hero keeps its SVG scene until the canvas has rendered (and permanently on
 * devices that get the fallback).
 */
export function BackgroundScene() {
  const [reason] = useState(noSceneReason);
  const allowed = reason === null;
  const mode = useSceneMode();
  const [visible, setVisible] = useState(true);
  const cut = useRef<HTMLDivElement>(null);

  // Reduced motion: the camera cuts between the hero and the stops; soften each cut with a
  // 200 ms fade in of the new shot.
  useEffect(() => {
    if (!prefersReducedMotion()) return;
    return useRouteStore.subscribe((s, prev) => {
      const el = cut.current;
      if (!el || s.activeStop === prev.activeStop) return;
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    });
  }, []);

  useEffect(() => {
    if (reason) setSceneMode('fallback', reason);
  }, [reason]);

  useEffect(() => {
    const route = document.getElementById('route');
    if (!route) return;
    const observer = new IntersectionObserver(([entry]) => {
      routeState.visible = entry.isIntersecting;
      setVisible(entry.isIntersecting);
    });
    observer.observe(route);
    return () => observer.disconnect();
  }, []);

  if (!allowed || mode === 'fallback') return null;

  return (
    <div
      role="img"
      aria-label={a11y.sceneLabel}
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
      style={{ opacity: visible && mode === '3d' ? 1 : 0 }}
    >
      {/* --route-fade: set by the scroll driver as the bus leaves the last stop (1 = shown). */}
      <div className="size-full" style={{ opacity: 'var(--route-fade, 1)' }}>
        <div ref={cut} className="size-full">
          <Suspense fallback={null}>
            <HillCanvas />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
