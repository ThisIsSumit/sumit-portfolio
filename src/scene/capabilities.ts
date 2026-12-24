/** Decides whether this device gets the 3D scene or the SVG fallback. */

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

/** ?scene=svg or ?scene=3d forces a mode (handy for QA). */
export function sceneOverride(): 'svg' | '3d' | null {
  const v = new URLSearchParams(window.location.search).get('scene');
  return v === 'svg' || v === '3d' ? v : null;
}

function hasHardwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    // failIfMajorPerformanceCaveat: refuse software rendering (e.g. SwiftShader).
    const opts = { failIfMajorPerformanceCaveat: true };
    const gl = (canvas.getContext('webgl2', opts) ?? canvas.getContext('webgl', opts)) as
      WebGLRenderingContext | WebGL2RenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Why this device gets the SVG scene instead of 3D, or null when it gets 3D.
 * Network speed is not a reason: the SVG hero shows while the 3D chunk loads anyway, and
 * Chrome's connection estimate often reads "3g" or slower on ordinary Wi-Fi.
 */
export function noSceneReason(): string | null {
  const override = sceneOverride();
  if (override) return override === '3d' ? null : '?scene=svg';

  // Phones and tablets get the static SVG scene (the scroll-driven route is a large-screen layout).
  if (window.innerWidth < 1024) return 'screen narrower than 1024px';

  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return 'data saver is on';
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return 'less than 4 GB memory';
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4)
    return 'fewer than 4 CPU cores';
  return hasHardwareWebGL() ? null : 'no hardware WebGL';
}

export const canRender3D = () => noSceneReason() === null;

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
