import { Suspense, lazy, useEffect, useState } from 'react';
import { a11y } from '../content';
import { canRender3D } from './capabilities';
import { routeState, setSceneMode, useSceneMode } from './sceneStore';

const HillCanvas = lazy(() => import('./HillCanvas'));

/**
 * The one shared canvas, fixed behind the page, shown while #route (hero + project stops) is
 * on screen; the hero and project HTML sit on top of it.
 * The hero keeps its SVG scene until the canvas has rendered (and permanently on
 * devices that get the fallback).
 */
export function BackgroundScene() {
  const [allowed] = useState(canRender3D);
  const mode = useSceneMode();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!allowed) setSceneMode('fallback');
  }, [allowed]);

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
        <Suspense fallback={null}>
          <HillCanvas />
        </Suspense>
      </div>
    </div>
  );
}
