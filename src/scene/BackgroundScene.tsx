import { Suspense, lazy, useEffect, useState } from 'react';
import { a11y } from '../content';
import { whenElement } from '../lib/whenElement';
import { canRender3D } from './capabilities';
import { routeState, setSceneMode, useSceneMode } from './sceneStore';

const HillCanvas = lazy(() => import('./HillCanvas'));

/**
 * Fixed 3D layer behind the page, shown while the hero or #work is on screen.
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
    const seen = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      const v = [...seen.values()].some(Boolean);
      routeState.visible = v;
      setVisible(v);
    });
    const hero = document.getElementById('hero');
    if (hero) observer.observe(hero);
    const cancel = whenElement('work', (work) => observer.observe(work));
    return () => {
      cancel();
      observer.disconnect();
    };
  }, []);

  if (!allowed || mode === 'fallback') return null;

  return (
    <div
      role="img"
      aria-label={a11y.sceneLabel}
      className="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-500"
      style={{ opacity: visible && mode === '3d' ? 1 : 0 }}
    >
      <Suspense fallback={null}>
        <HillCanvas />
      </Suspense>
    </div>
  );
}
