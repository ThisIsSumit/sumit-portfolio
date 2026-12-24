/**
 * Per-frame state of the drive, shared by the scene's parts. Written by Bus (first in the
 * tree) and CameraRig, read by Road, Stops and the frame loop. Plain mutable object: no React.
 */
export const drive = {
  /** Damped route progress (eased toward the scrubbed scroll progress). */
  p: 0,
  /** Route position (src/scroll/routeStore.ts: 0 = hero, STOP_S[i] = parked at stop i). */
  s: 0,
  /** The bus's position on the curve (0–1). */
  t: 0,
  /** Smoothed bus speed, world units per second. */
  speed: 0,
  /** 1 in the hero framing → 0 once the camera has left it. */
  heroWeight: 1,
  /** 1 while the bus is parked at a stop (side view), 0 while driving. */
  parkWeight: 0,
  /** The bus or camera is still catching up with the scroll. */
  settling: true,
  /** Field of view fitted to the screen for the hero framing (FitFov). */
  baseFov: 40,
  /** performance.now() when the canvas started (sun rise). */
  startedAt: 0,
};
