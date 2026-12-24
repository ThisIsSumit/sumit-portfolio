/**
 * Geometry for the 3D hill route. Everything is seeded, so the world is identical on
 * every load. Units are roughly metres; the road runs from near-left to far-right,
 * placed from the hero camera so it matches the design.
 */
import * as THREE from 'three';
import { seededRandom } from '../lib/random';
import { BUS_X, FRAME, ROAD_POINTS, STOP_X, roadAt } from './route';

/* ---------------------------------------------------------------- Palette (tokens.css) */

export const COLORS = {
  sky: '#0e1428',
  ridgeFar: '#24305a',
  hillTeal: '#1a3641',
  hillGreen: '#173530',
  hillDark: '#10241f',
  ridgeDeep: '#171e3a',
  road: '#e6dcc5',
  roadEdge: '#0b1a17',
  saffron: '#f29f2e',
  saffronSoft: '#f6c770',
  ink: '#f4efe6',
  inkSoft: '#c9d0e2',
  star: '#d4d0cb',
} as const;

/* ---------------------------------------------------------------- Noise */

function valueNoise(seed: number) {
  const rng = seededRandom(seed);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const p = [...perm, ...perm];
  const values = Array.from({ length: 256 }, () => rng.next());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smooth(x - xi);
    const v = smooth(y - yi);
    const at = (i: number, j: number) => values[p[(p[i & 255] + (j & 255)) & 511] & 255];
    const a = at(xi, yi);
    const b = at(xi + 1, yi);
    const c = at(xi, yi + 1);
    const d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function fbm(noise: (x: number, y: number) => number, x: number, y: number, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise(x * freq, y * freq);
    amp *= 0.5;
    freq *= 2;
  }
  return sum; // ~0..1
}

/* ---------------------------------------------------------------- Hero camera */

/**
 * The hero shot is fitted to the design. The camera below is fixed, and the road, stops,
 * bus and sun are placed by casting the design's 1440×900 coordinates (src/scene/route.ts)
 * into the world from it, so the 3D route lines up with the SVG one at the start.
 */
export const HERO_FOV = 40;
export const HERO_ASPECT = FRAME.width / FRAME.height;
export const HERO_POSITION = new THREE.Vector3(0, 14, 22);
const HERO_PITCH = THREE.MathUtils.degToRad(-9);

const heroCamera = new THREE.PerspectiveCamera(HERO_FOV, HERO_ASPECT, 0.1, 1000);
heroCamera.position.copy(HERO_POSITION);
heroCamera.rotation.set(HERO_PITCH, 0, 0);
heroCamera.updateMatrixWorld();

/** A point the hero camera looks at (straight ahead). */
export const HERO_LOOK = HERO_POSITION.clone().add(
  new THREE.Vector3(0, 0, -1).applyQuaternion(heroCamera.quaternion).multiplyScalar(60),
);

const raycaster = new THREE.Raycaster();
function designRay(x: number, y: number) {
  raycaster.setFromCamera(
    new THREE.Vector2((x / FRAME.width) * 2 - 1, -((y / FRAME.height) * 2 - 1)),
    heroCamera,
  );
  return raycaster.ray.clone();
}

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

/** Where a design point lands on the ground plane (y = 0). */
function onGround(x: number, y: number) {
  return designRay(x, y).intersectPlane(GROUND, new THREE.Vector3()) ?? new THREE.Vector3();
}

/** A design point pushed `distance` units into the scene along its view ray. */
export function atDepth(x: number, y: number, distance: number) {
  return designRay(x, y).at(distance, new THREE.Vector3());
}

/** World units per design pixel at a distance from the hero camera. */
export const unitsPerPixel = (distance: number) =>
  (2 * Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2)) * distance) / FRAME.height;

/* ---------------------------------------------------------------- Road */

export const roadCurve = new THREE.CatmullRomCurve3(
  ROAD_POINTS.map(([x, y]) => onGround(x, y)),
  false,
  'catmullrom',
  0.5,
);

/** Arc-length parameter (0..1) of the road point closest to `point`. */
function nearestU(point: THREE.Vector3) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i <= 2000; i++) {
    const u = i / 2000;
    const d = roadCurve.getPointAt(u).distanceToSquared(point);
    if (d < bestD) {
      bestD = d;
      best = u;
    }
  }
  return best;
}

/** Where the bus is parked in the hero, and the four stops (01–04). */
export const ROUTE_START_U = nearestU(onGround(BUS_X, roadAt(BUS_X).y));
export const STOP_U = STOP_X.map((x) => nearestU(onGround(x, roadAt(x).y)));

/**
 * Road width grows a little with distance from the hero camera, so the far end still
 * reads as a road (pure perspective would shrink it to a hairline, unlike the design).
 */
export const roadScale = (p: THREE.Vector3) => (p.distanceTo(HERO_POSITION) / 25) ** 0.45;

const UP = new THREE.Vector3(0, 1, 0);

/** A flat strip along the road for each [u0, u1] range, facing up. */
function ribbon(ranges: [number, number][], halfWidth: number, lift: number, step = 1 / 700) {
  const pos: number[] = [];
  const along: number[] = []; // curve u of each vertex, for the driven-road glow (Road.tsx)
  const idx: number[] = [];
  const side = new THREE.Vector3();
  for (const [u0, u1] of ranges) {
    const n = Math.max(1, Math.ceil((u1 - u0) / step));
    const base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      const p = roadCurve.getPointAt(u);
      side.crossVectors(roadCurve.getTangentAt(u), UP).normalize();
      const w = halfWidth * roadScale(p);
      pos.push(p.x - side.x * w, p.y + lift, p.z - side.z * w);
      pos.push(p.x + side.x * w, p.y + lift, p.z + side.z * w);
      along.push(u, u);
      if (i > 0) {
        const a = base + (i - 1) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      Array.from({ length: pos.length / 3 }, () => [0, 1, 0]).flat(),
      3,
    ),
  );
  geo.setAttribute('aU', new THREE.Float32BufferAttribute(along, 1));
  geo.setIndex(idx);
  return geo;
}

/**
 * The road body: a THREE.TubeGeometry swept along roadCurve, with its cross-section made a wide,
 * thin ellipse kept level with the ground (TubeGeometry's own frames twist with the curve), so
 * it reads as a flat road from above. Width follows roadScale like the rest of the road.
 * `lift` raises the tube's centre line; the top of the tube sits at lift + halfHeight.
 */
function roadTube(
  halfWidth: number,
  halfHeight: number,
  lift: number,
  segments = 700,
  radial = 12,
) {
  const geo = new THREE.TubeGeometry(roadCurve, segments, 1, radial, false);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const normal = geo.getAttribute('normal') as THREE.BufferAttribute;
  const along = new Float32Array(pos.count); // curve u of each vertex, for the driven-road glow
  const p = new THREE.Vector3();
  const side = new THREE.Vector3();
  const n = new THREE.Vector3();
  // TubeGeometry lays vertices out ring by ring: (segments + 1) rings of (radial + 1) vertices.
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    roadCurve.getPointAt(u, p);
    side.crossVectors(roadCurve.getTangentAt(u), UP).normalize();
    const w = halfWidth * roadScale(p);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const k = i * (radial + 1) + j;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      pos.setXYZ(k, p.x + side.x * w * c, p.y + lift + halfHeight * sn, p.z + side.z * w * c);
      n.copy(side)
        .multiplyScalar(c / w)
        .addScaledVector(UP, sn / halfHeight)
        .normalize();
      normal.setXYZ(k, n.x, n.y, n.z);
      along[k] = u;
    }
  }
  pos.needsUpdate = true;
  normal.needsUpdate = true;
  geo.setAttribute('aU', new THREE.BufferAttribute(along, 1));
  geo.computeBoundingSphere();
  return geo;
}

/** Saffron centre-line dashes: [u0, u1] ranges, scaled like the road. */
function dashRanges(dash: number, gap: number) {
  const total = roadCurve.getLength();
  const ranges: [number, number][] = [];
  let u = 0;
  let on = true;
  while (u < 1) {
    const s = roadScale(roadCurve.getPointAt(u));
    const next = Math.min(1, u + ((on ? dash : gap) * s) / total);
    if (on) ranges.push([u, next]);
    u = next;
    on = !on;
  }
  return ranges;
}

export const ROAD_HALF_WIDTH = 0.36;

/** Edge and surface are tubes along roadCurve (surface top at 0.03, where the bus wheels sit); the dashes are painted on. */
export function buildRoad() {
  return {
    edge: roadTube(ROAD_HALF_WIDTH + 0.13, 0.012, 0),
    road: roadTube(ROAD_HALF_WIDTH, 0.018, 0.012),
    dash: ribbon(dashRanges(0.34, 0.42), 0.04, 0.06, 1 / 4000),
  };
}

/** Road samples for carving the terrain under it. */
const ROAD_SAMPLES = roadCurve.getSpacedPoints(300);

/* ---------------------------------------------------------------- Sun */

/**
 * The sun: the design draws it at (1090, 469), r 91, ring r 128. It sits 29 px higher here
 * because the 3D ridges are a little taller than the design's at that spot.
 */
export const SUN = (() => {
  const distance = 440;
  const k = unitsPerPixel(distance);
  return { position: atDepth(1090, 440, distance), radius: 91 * k, ring: 128 * k };
})();

const SUN_AZIMUTH = Math.atan2(SUN.position.x - HERO_POSITION.x, HERO_POSITION.z - SUN.position.z);

/** 1 away from the sun, dipping toward `1 - depth` in the sun's direction (hero view). */
function sunSaddle(x: number, z: number, depth: number, width = 0.12) {
  const az = Math.atan2(x - HERO_POSITION.x, HERO_POSITION.z - z);
  return 1 - depth * Math.exp(-(((az - SUN_AZIMUTH) / width) ** 2));
}

/* ---------------------------------------------------------------- Terrain rows */

interface RowSpec {
  width: number;
  zNear: number;
  zFar: number;
  segX: number;
  segZ: number;
  seed: number;
  /** Noise frequency (x, z); lower = broader hills. */
  freq?: [number, number];
  height: (x: number, z: number, n: number) => number;
  /** Optional per-vertex colour (flat-shaded faces average their three corners). */
  color?: (x: number, z: number, h: number) => THREE.Color;
  carveRoad?: boolean;
}

function buildRow(spec: RowSpec) {
  const depth = spec.zNear - spec.zFar;
  const geo = new THREE.PlaneGeometry(spec.width, depth, spec.segX, spec.segZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, (spec.zNear + spec.zFar) / 2);

  const noise = valueNoise(spec.seed);
  const rng = seededRandom(spec.seed + 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = spec.color ? new Float32Array(pos.count * 3) : null;
  const cellX = spec.width / spec.segX;
  const cellZ = depth / spec.segZ;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let z = pos.getZ(i);
    // Jitter interior vertices so triangles are irregular (low-poly look).
    const edge =
      Math.abs(Math.abs(x) - spec.width / 2) < 1e-3 ||
      Math.abs(z - spec.zNear) < 1e-3 ||
      Math.abs(z - spec.zFar) < 1e-3;
    if (!edge) {
      x += rng.range(-0.38, 0.38) * cellX;
      z += rng.range(-0.38, 0.38) * cellZ;
    }
    const [fx, fz] = spec.freq ?? [0.05, 0.05];
    let h = spec.height(x, z, fbm(noise, x * fx, z * fz));

    if (spec.carveRoad) {
      // Keep the ground just under the road, blending out over a few metres.
      let best = Infinity;
      let roadY = 0;
      for (const p of ROAD_SAMPLES) {
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (d < best) {
          best = d;
          roadY = p.y;
        }
      }
      const dist = Math.sqrt(best);
      const cap = roadY - 0.2;
      if (dist < 1.6) h = Math.min(h, cap);
      else if (dist < 4.5) h = Math.min(h, THREE.MathUtils.lerp(cap, h + 1, (dist - 1.6) / 2.9));
    }
    pos.setXYZ(i, x, h, z);
    if (colors && spec.color) spec.color(x, z, h).toArray(colors, i * 3);
  }
  if (colors) geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  // Each face gets its own vertices, so flat shading and per-face colour work.
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  return flat;
}

const mixColor = (a: string, b: string, t: number) =>
  new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(t, 0, 1));

export function buildTerrain() {
  const smooth = THREE.MathUtils.smoothstep;
  // Near ground: the road's hillside, dropping into a valley behind the last stop.
  const near = buildRow({
    width: 220,
    zNear: 16,
    zFar: -60,
    segX: 80,
    segZ: 28,
    seed: 101,
    carveRoad: true,
    height: (x, z, n) => {
      const valley = -smooth(-z, 26, 58) * 16;
      const sideHills = smooth(Math.abs(x - 6), 30, 70) * 6; // hills rise off to the sides
      return (n - 0.45) * 2.2 + valley + sideHills;
    },
    color: (_x, z) => {
      const t = smooth(-z, -4, 14); // front: dark → green
      const back = smooth(-z, 18, 34); // back: green → teal
      return back > 0
        ? mixColor(COLORS.hillGreen, COLORS.hillTeal, back)
        : mixColor(COLORS.hillDark, COLORS.hillGreen, t);
    },
  });
  const teal = buildRow({
    width: 320,
    zNear: -44,
    zFar: -126,
    segX: 64,
    segZ: 12,
    seed: 202,
    height: (x, z, n) => -24 + (n * 13 + smooth(-z, 50, 92) * 6) * sunSaddle(x, z, 0.6),
  });
  const far = buildRow({
    width: 560,
    zNear: -110,
    zFar: -310,
    segX: 84,
    segZ: 14,
    seed: 303,
    freq: [0.022, 0.04],
    height: (x, z, n) => {
      const ridged = 1 - Math.abs(2 * n - 1); // sharp crests
      const rise = smooth(-z, 118, 210);
      // A saddle where the design puts the sun, so it shows between the peaks.
      return -28 + rise * (4 + ridged ** 2.4 * 40) * sunSaddle(x, z, 0.85);
    },
    color: (_x, _z, h) => mixColor(COLORS.ridgeDeep, COLORS.ridgeFar, (h + 18) / 22),
  });
  return { near, teal, far };
}

/* ---------------------------------------------------------------- Sky */

export function buildStars(count = 650, seed = 7) {
  const rng = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const phase = new Float32Array(count);
  const twinkle = new Float32Array(count);
  const base = new Float32Array(count);
  const R = 620;
  for (let i = 0; i < count; i++) {
    // A band of sky in front of the camera: azimuth −115°…70° around −z, low elevations.
    const az = THREE.MathUtils.degToRad(rng.range(-115, 70));
    const el = THREE.MathUtils.degToRad(rng.range(-4, 34));
    positions.set(
      [
        HERO_POSITION.x + Math.sin(az) * Math.cos(el) * R,
        HERO_POSITION.y + Math.sin(el) * R,
        HERO_POSITION.z - Math.cos(az) * Math.cos(el) * R,
      ],
      i * 3,
    );
    size[i] = rng.next() < 0.85 ? rng.range(1.2, 2.2) : rng.range(2.4, 3.4);
    phase[i] = rng.range(0, Math.PI * 2);
    twinkle[i] = i % 3 === 0 ? 1 : 0; // every third star twinkles
    base[i] = rng.range(0.35, 0.95);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkle, 1));
  geo.setAttribute('aBase', new THREE.BufferAttribute(base, 1));
  return geo;
}

export function buildStarMaterial(pixelRatio: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uColor: { value: new THREE.Color(COLORS.star) },
    },
    vertexShader: /* glsl */ `
      attribute float aSize; attribute float aPhase; attribute float aTwinkle; attribute float aBase;
      uniform float uTime; uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        float tw = aTwinkle > 0.5 ? 0.575 + 0.425 * sin(uTime * (0.9 + fract(aPhase) * 0.8) + aPhase) : 1.0;
        vAlpha = aBase * tw;
        gl_PointSize = aSize * uPixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(uColor, vAlpha * smoothstep(0.5, 0.2, d));
      }`,
  });
}

/* ---------------------------------------------------------------- Textures */

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft radial glow for the sun. */
export function glowTexture() {
  return canvasTexture(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(242,159,46,0.9)');
    g.addColorStop(0.35, 'rgba(242,159,46,0.35)');
    g.addColorStop(1, 'rgba(242,159,46,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
}

/** Horizontal mist band: transparent at top and bottom, soft in the middle. */
export function mistTexture() {
  return canvasTexture(8, 128, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(201,208,226,0)');
    g.addColorStop(0.5, 'rgba(201,208,226,1)');
    g.addColorStop(1, 'rgba(201,208,226,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 128);
  });
}

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

/** Stop marker label: numbered saffron box + project title (fonts must be loaded first). */
export const LABEL = { width: 640, height: 128, box: 96, pad: 16 } as const;

export function stopLabelTexture(stop: string, title: string) {
  return canvasTexture(LABEL.width, LABEL.height, (ctx) => {
    const { box, pad } = LABEL;
    const y = (LABEL.height - box) / 2;
    roundRect(ctx, pad, y, box, box, 22);
    ctx.fillStyle = COLORS.sky;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = COLORS.saffron;
    ctx.stroke();
    ctx.fillStyle = COLORS.saffron;
    ctx.font = '400 42px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stop, pad + box / 2, LABEL.height / 2 + 2);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 44px Manrope, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, pad + box + 24, LABEL.height / 2 + 2);
  });
}

/** Box outline used for the pulse ring around a stop number. */
export function pulseTexture() {
  return canvasTexture(128, 128, (ctx) => {
    roundRect(ctx, 8, 8, 112, 112, 26);
    ctx.lineWidth = 6;
    ctx.strokeStyle = COLORS.saffron;
    ctx.stroke();
  });
}
