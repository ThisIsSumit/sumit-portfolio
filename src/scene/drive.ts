/**
 * Per-frame state of the drive, shared by the scene's parts. Written by Bus (first in the
 * tree) and CameraRig, read by Road, Stops and the frame loop. Plain mutable object: no React.
 */
export const drive = {
  /** Smoothed route progress (lerped toward the scrubbed scroll progress). */
  p: 0,
  /** The bus's position on the curve (0–1). */
  t: 0,
  /** Smoothed bus speed, world units per second. */
  speed: 0,
  /** 1 in the hero framing → 0 once the camera has left it. */
  heroWeight: 1,
  /** The bus or camera is still catching up with the scroll. */
  settling: true,
  /** performance.now() when the canvas started (sun rise). */
  startedAt: 0,
};
