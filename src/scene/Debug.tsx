/**
 * ?debug: FPS stats, the road curve drawn as a line, and the live route numbers (scroll
 * progress, route position s, curve t, active stop, framing weights) in a corner.
 * Loaded only with the flag (its own chunk).
 */
import { useEffect, useMemo } from 'react';
import { Line, Stats } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { useRouteStore } from '../scroll/routeStore';
import { drive } from './drive';
import { curve } from './routeCurve';

/** The corner readout (a plain element, updated every frame outside React). */
const hud = document.createElement('pre');
hud.style.cssText =
  'position:fixed;right:8px;bottom:8px;z-index:100;margin:0;padding:8px 10px;border-radius:8px;' +
  'background:rgba(0,0,0,.7);color:#7fd1ae;font:12px/1.5 ui-monospace,monospace;pointer-events:none';

export default function Debug() {
  const points = useMemo(() => curve.getSpacedPoints(400), []);
  useEffect(() => {
    document.body.appendChild(hud);
    return () => hud.remove();
  }, []);

  useFrame(({ camera }) => {
    const { routeProgress, activeStop, cardStop } = useRouteStore.getState();
    const cam = camera as THREE.PerspectiveCamera;
    hud.textContent = [
      `progress   ${routeProgress.toFixed(3)}  (damped ${drive.p.toFixed(3)})`,
      `s          ${drive.s.toFixed(3)}`,
      `t          ${drive.t.toFixed(4)}`,
      `activeStop ${activeStop}   card ${cardStop}`,
      `heroW ${drive.heroWeight.toFixed(2)}  parkW ${drive.parkWeight.toFixed(2)}  fov ${cam.fov.toFixed(1)}`,
    ].join('\n');
  });

  return (
    <>
      <Stats />
      <Line points={points} color="#ff3d7f" lineWidth={2} depthTest={false} renderOrder={10} />
    </>
  );
}
