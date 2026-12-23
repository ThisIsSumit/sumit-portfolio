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

export function canRender3D(): boolean {
  const override = sceneOverride();
  if (override) return override === '3d';

  // Phones and tablets get the static SVG scene (the scroll-driven route is a large-screen layout).
  if (window.innerWidth < 1024) return false;

  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return false;
  if (['slow-2g', '2g', '3g'].includes(nav.connection?.effectiveType ?? '')) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4) return false;
  return hasHardwareWebGL();
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
