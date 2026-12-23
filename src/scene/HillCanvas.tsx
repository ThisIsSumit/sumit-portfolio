/**
 * The 3D hill route (lazy-loaded). Low-poly terrain rows, stars, sun, mist, the road
 * tube with four stop markers, and a bus that follows the road as #work scrolls.
 */
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { routeProjects } from '../content';
import { routeState, setSceneMode } from './sceneStore';
import {
  COLORS,
  HERO_ASPECT,
  HERO_FOV,
  HERO_LOOK,
  HERO_POSITION,
  LABEL,
  SIGN,
  ROUTE_START_U,
  STOP_U,
  SUN,
  buildRoad,
  buildStarMaterial,
  buildStars,
  buildTerrain,
  glowTexture,
  mistTexture,
  pulseTexture,
  roadCurve,
  stopLabelTexture,
  stopSignTexture,
} from './world';

/* Built once when this chunk loads. */
const TERRAIN = buildTerrain();
const ROAD = buildRoad();
const STARS = buildStars();
const GLOW = glowTexture();
const MIST = mistTexture();
const PULSE = pulseTexture();

const SUN_RISE_SECONDS = 2.4;
/** The bus parks a little before each stop sign, as in the design. */
const PARK_BEFORE = 1.5 / roadCurve.getLength();
const STOPS = [ROUTE_START_U, ...STOP_U.map((u) => u - PARK_BEFORE)];

/** Shared between the route and the frame driver. */
const motion = { settling: true, startedAt: 0, chase: 0 };

/** Keeps its children facing the camera (a 10-line stand-in for drei's Billboard). */
function Billboard({
  position,
  children,
}: {
  position: [number, number, number];
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    ref.current?.quaternion.copy(camera.quaternion);
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/* ---------------------------------------------------------------- Scroll → route */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Progress through #work → position on the road: drive, hold at stop 1, drive, hold… */
function targetU(p: number, reduced: boolean) {
  if (reduced) {
    // No flight: jump straight to the stop for this part of the section.
    if (p <= 0.001) return STOPS[0];
    return STOPS[Math.min(4, 1 + Math.floor(p * 4 * 0.9999))];
  }
  const phase = Math.min(7.9999, Math.max(0, p * 8));
  const k = Math.floor(phase);
  const seg = Math.floor(k / 2);
  return k % 2 === 0
    ? THREE.MathUtils.lerp(STOPS[seg], STOPS[seg + 1], easeInOut(phase - k))
    : STOPS[seg + 1];
}

/**
 * Two camera rigs: the fixed hero shot (fitted to the design) and a side-on view that
 * rides beside the bus at the stops, with the bus on the left and the road ahead on the
 * right. The camera blends from one to the other over the drive to stop 01.
 */
const BUS_HALO = new THREE.MeshBasicMaterial({
  map: GLOW,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  toneMapped: false,
});

const CHASE = { distance: 7, height: 2.1, ahead: 2.6, lookUp: 1.25 };
const UP = new THREE.Vector3(0, 1, 0);
const tmp = { a: new THREE.Vector3(), b: new THREE.Vector3(), t: new THREE.Vector3() };

function chaseRig(u: number, pos: THREE.Vector3, look: THREE.Vector3) {
  const p = roadCurve.getPointAt(u);
  // Heading from a wide window, so the camera does not swing with every bend.
  const t = tmp.t
    .subVectors(
      roadCurve.getPointAt(Math.min(1, u + 0.04), tmp.a),
      roadCurve.getPointAt(Math.max(0, u - 0.04), tmp.b),
    )
    .setY(0)
    .normalize();
  const side = tmp.a.set(-t.z, 0, t.x); // toward the viewer
  pos.copy(p).addScaledVector(side, CHASE.distance).addScaledVector(UP, CHASE.height);
  look.copy(p).addScaledVector(t, CHASE.ahead).addScaledVector(UP, CHASE.lookUp);
}

function Route() {
  const bus = useRef<THREE.Group>(null);
  const state = useRef({
    u: STOPS[0],
    first: true,
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
  });

  useFrame(({ camera }, delta) => {
    const s = state.current;
    const reduced = routeState.reducedMotion;
    const target = targetU(routeState.progress, reduced);
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 4);
    s.u = reduced || s.first || Math.abs(target - s.u) < 1e-5 ? target : s.u + (target - s.u) * k;
    s.first = false;

    const pos = roadCurve.getPointAt(s.u);
    const tangent = roadCurve.getTangentAt(s.u);
    if (bus.current) {
      bus.current.position.copy(pos);
      bus.current.lookAt(pos.x + tangent.x, pos.y + tangent.y, pos.z + tangent.z);
    }

    // 0 at the hero start → 1 from stop 01 on.
    const w = THREE.MathUtils.smoothstep((s.u - STOPS[0]) / (STOPS[1] - STOPS[0]), 0, 1);
    motion.chase = w;
    chaseRig(s.u, s.pos, s.look);
    camera.position.lerpVectors(HERO_POSITION, s.pos, w);
    camera.lookAt(tmp.b.lerpVectors(HERO_LOOK, s.look, w));

    motion.settling = Math.abs(target - s.u) > 1e-5;
    // The halo marks the parked bus in the wide hero shot; close up it would wash it out.
    BUS_HALO.opacity = 0.35 * (1 - w);
  });

  return (
    <group ref={bus}>
      <group scale={0.75}>
        <Bus />
      </group>
      <Billboard position={[0, 0.45, 0]}>
        <mesh renderOrder={1} material={BUS_HALO}>
          <planeGeometry args={[2.6, 2.6]} />
        </mesh>
      </Billboard>
    </group>
  );
}

/** Keeps the camera's field of view sensible on narrow screens. */
function FitFov() {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const camera = get().camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const halfH = Math.atan(Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2)) * HERO_ASPECT);
    const fov =
      aspect >= HERO_ASPECT
        ? HERO_FOV
        : Math.min(62, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(halfH) / aspect)));
    camera.fov = fov;
    camera.updateProjectionMatrix();
    invalidate();
  }, [get, size, invalidate]);
  return null;
}

/** Low-poly bus from boxes and cylinders. Local +z is forward. */
function Bus() {
  // Mostly self-lit, so the bus reads as the design's flat saffron at night.
  const body = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: COLORS.saffron,
        emissive: COLORS.saffron,
        emissiveIntensity: 0.55,
      }),
    [],
  );
  const glass = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: COLORS.ink,
        emissive: COLORS.ink,
        emissiveIntensity: 0.6,
      }),
    [],
  );
  const dark = useMemo(() => new THREE.MeshBasicMaterial({ color: COLORS.sky }), []);
  const wheels: [number, number][] = [
    [-0.36, 0.42],
    [0.36, 0.42],
    [-0.36, -0.42],
    [0.36, -0.42],
  ];
  return (
    <group>
      <mesh material={body} position={[0, 0.52, 0]}>
        <boxGeometry args={[0.7, 0.62, 1.45]} />
      </mesh>
      {[-0.36, 0.36].map((x) =>
        [-0.42, -0.08, 0.26].map((z) => (
          <mesh key={`${x}${z}`} material={glass} position={[x, 0.62, z]}>
            <boxGeometry args={[0.02, 0.2, 0.26]} />
          </mesh>
        )),
      )}
      <mesh material={glass} position={[0, 0.64, 0.73]}>
        <boxGeometry args={[0.56, 0.24, 0.02]} />
      </mesh>
      {wheels.map(([x, z]) => (
        <mesh
          key={`${x}${z}`}
          material={dark}
          position={[x, 0.17, z]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.16, 0.16, 0.1, 10]} />
        </mesh>
      ))}
      <mesh position={[0.24, 0.36, 0.73]}>
        <boxGeometry args={[0.1, 0.06, 0.02]} />
        <meshBasicMaterial color={COLORS.saffronSoft} />
      </mesh>
      <mesh position={[-0.24, 0.36, 0.73]}>
        <boxGeometry args={[0.1, 0.06, 0.02]} />
        <meshBasicMaterial color={COLORS.saffronSoft} />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- Scenery */

function Terrain() {
  return (
    <>
      <mesh geometry={TERRAIN.far}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
      <mesh geometry={TERRAIN.teal}>
        <meshLambertMaterial color={COLORS.hillTeal} flatShading />
      </mesh>
      <mesh geometry={TERRAIN.near}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
    </>
  );
}

const STAR_MATERIAL = buildStarMaterial(1);

function Stars() {
  useFrame(({ clock, viewport }) => {
    STAR_MATERIAL.uniforms.uPixelRatio.value = viewport.dpr;
    if (!routeState.reducedMotion) STAR_MATERIAL.uniforms.uTime.value = clock.elapsedTime;
  });
  return <points geometry={STARS} material={STAR_MATERIAL} frustumCulled={false} />;
}

function Sun() {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = routeState.reducedMotion ? 1 : Math.min(1, clock.elapsedTime / SUN_RISE_SECONDS);
    group.current.position.y = -SUN.radius * 1.8 * (1 - t) ** 3; // ease-out rise
  });
  const stroke = SUN.radius / 45; // ~2 design px
  return (
    <group ref={group}>
      <Billboard position={SUN.position.toArray()}>
        <mesh>
          <planeGeometry args={[SUN.ring * 4.4, SUN.ring * 4.4]} />
          <meshBasicMaterial
            map={GLOW}
            transparent
            opacity={0.32}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <ringGeometry args={[SUN.ring - stroke, SUN.ring, 128]} />
          <meshBasicMaterial color={COLORS.saffron} transparent opacity={0.3} fog={false} />
        </mesh>
        <mesh>
          <circleGeometry args={[SUN.radius, 96]} />
          <meshBasicMaterial color={COLORS.saffron} fog={false} toneMapped={false} />
        </mesh>
      </Billboard>
    </group>
  );
}

const MIST_BANDS = [
  { y: -6, z: -48, h: 10, opacity: 0.07, speed: 0.05, phase: 0 },
  { y: -14, z: -104, h: 16, opacity: 0.06, speed: 0.035, phase: 2 },
  { y: -20, z: -170, h: 24, opacity: 0.05, speed: 0.025, phase: 4 },
];

function Mist() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    if (routeState.reducedMotion) return;
    refs.current.forEach((m, i) => {
      if (m)
        m.position.x = Math.sin(clock.elapsedTime * MIST_BANDS[i].speed + MIST_BANDS[i].phase) * 10;
    });
  });
  return (
    <>
      {MIST_BANDS.map((b, i) => (
        <mesh
          key={b.z}
          ref={(m) => {
            refs.current[i] = m;
          }}
          position={[0, b.y, b.z]}
        >
          <planeGeometry args={[560, b.h]} />
          <meshBasicMaterial
            map={MIST}
            color={COLORS.inkSoft}
            transparent
            opacity={b.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

function Road() {
  return (
    <>
      <mesh geometry={ROAD.edge}>
        <meshBasicMaterial color={COLORS.roadEdge} />
      </mesh>
      <mesh geometry={ROAD.road}>
        <meshBasicMaterial color={COLORS.road} />
      </mesh>
      <mesh geometry={ROAD.dash}>
        <meshBasicMaterial color={COLORS.saffron} toneMapped={false} />
      </mesh>
    </>
  );
}

/* ---------------------------------------------------------------- Stop markers */

/**
 * Stop pins keep a constant on-screen size, like the design's 2D pins: a 48 px stem and a
 * 34 px numbered box with the project name. Built in CSS-pixel units, then scaled by the
 * camera distance every frame.
 */
const PIN = { stem: 48, box: 34 } as const;
const PX = PIN.box / LABEL.box; // canvas px → CSS px
const LABEL_W = LABEL.width * PX;
const LABEL_H = LABEL.height * PX;
const BOX_FROM_LEFT = (LABEL.pad + LABEL.box / 2) * PX;
const BOX_Y = PIN.stem + PIN.box / 2;

function PixelBillboard({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const world = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    const g = ref.current;
    if (!g) return;
    g.quaternion.copy(camera.quaternion);
    g.getWorldPosition(world);
    const cam = camera as THREE.PerspectiveCamera;
    const perPx =
      (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * world.distanceTo(cam.position)) /
      size.height;
    g.scale.setScalar(perPx);
  });
  return <group ref={ref}>{children}</group>;
}

/** World size of the close-up sign (≈ the design's 150 px sign beside the bus). */
const SIGN_W = 1.05;
const SIGN_H = (SIGN_W * SIGN.height) / SIGN.width;
const SIGN_POST = 0.95;

/**
 * Pins (hero, constant pixel size) cross-fade into big signs (close-up, world size) as the
 * camera moves from the hero shot to the stops.
 */
const textMaterial = (fog: boolean) =>
  new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog, toneMapped: false });
const PIN_STEM = new THREE.MeshBasicMaterial({
  color: COLORS.road,
  transparent: true,
  fog: false,
  toneMapped: false,
});
const SIGN_POST_MAT = new THREE.MeshBasicMaterial({ color: COLORS.road, transparent: true });
const PIN_LABELS = STOP_U.map(() => textMaterial(false));
const SIGN_FACES = STOP_U.map(() => textMaterial(true));
const PIN_FADE = [PIN_STEM, ...PIN_LABELS];
const SIGN_FADE = [SIGN_POST_MAT, ...SIGN_FACES];

function Stops() {
  const [ready, setReady] = useState(false);
  const pins = useRef<(THREE.Group | null)[]>([]);
  const signs = useRef<(THREE.Group | null)[]>([]);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => {
    let alive = true;
    // Canvas text needs the web fonts loaded first.
    document.fonts.ready.then(() => {
      if (!alive) return;
      routeProjects.forEach((p, i) => {
        PIN_LABELS[i].map = stopLabelTexture(p.stop, p.title);
        SIGN_FACES[i].map = stopSignTexture(p.stop, p.title);
      });
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useFrame(({ clock }) => {
    const w = motion.chase;
    pins.current.forEach((g) => g && (g.visible = w < 0.98));
    signs.current.forEach((g) => g && (g.visible = w > 0.02));
    PIN_FADE.forEach((m) => (m.opacity = 1 - w));
    SIGN_FADE.forEach((m) => (m.opacity = w));
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const mat = m.material as THREE.MeshBasicMaterial;
      if (routeState.reducedMotion) {
        mat.opacity = 0;
        return;
      }
      const f = ((clock.elapsedTime + i * 0.6) % 2.4) / 2.4;
      m.scale.setScalar(1 + f * 0.65);
      mat.opacity = 0.8 * (1 - f) * (1 - w);
    });
  });

  return (
    <>
      {STOP_U.map((u, i) => {
        const p = roadCurve.getPointAt(u);
        return (
          <group key={u} position={[p.x, p.y + 0.04, p.z]}>
            <group
              ref={(g) => {
                pins.current[i] = g;
              }}
            >
              <PixelBillboard>
                <mesh position={[0, PIN.stem / 2, 0]} renderOrder={2} material={PIN_STEM}>
                  <planeGeometry args={[1.5, PIN.stem]} />
                </mesh>
                <mesh
                  ref={(m) => {
                    pulses.current[i] = m;
                  }}
                  position={[0, BOX_Y, 0]}
                  renderOrder={3}
                >
                  <planeGeometry args={[PIN.box * 1.12, PIN.box * 1.12]} />
                  <meshBasicMaterial
                    map={PULSE}
                    transparent
                    depthWrite={false}
                    fog={false}
                    toneMapped={false}
                  />
                </mesh>
                {ready && (
                  <mesh
                    position={[LABEL_W / 2 - BOX_FROM_LEFT, BOX_Y, 0]}
                    renderOrder={4}
                    material={PIN_LABELS[i]}
                  >
                    <planeGeometry args={[LABEL_W, LABEL_H]} />
                  </mesh>
                )}
              </PixelBillboard>
            </group>
            <group
              ref={(g) => {
                signs.current[i] = g;
              }}
              visible={false}
            >
              <mesh position={[0, SIGN_POST / 2, 0]} material={SIGN_POST_MAT}>
                <cylinderGeometry args={[0.035, 0.035, SIGN_POST, 8]} />
              </mesh>
              {ready && (
                <Billboard position={[0, SIGN_POST + SIGN_H / 2 - 0.02, 0]}>
                  <mesh material={SIGN_FACES[i]} renderOrder={1}>
                    <planeGeometry args={[SIGN_W, SIGN_H]} />
                  </mesh>
                </Billboard>
              )}
            </group>
          </group>
        );
      })}
    </>
  );
}

/* ---------------------------------------------------------------- Render loop */

/**
 * Runs R3F's loop at full rate ("always") while scrolling, settling, during the sun rise
 * and the FPS probe; otherwise switches to "demand" and renders ~20 FPS for the ambient
 * mist and twinkle, nothing when off-screen, and nothing when idle under reduced motion.
 * Falls back to the SVG if the probe measures under 25 FPS or the context is lost.
 */
function FrameDriver() {
  const invalidate = useThree((s) => s.invalidate);
  const setFrameloop = useThree((s) => s.setFrameloop);
  const gl = useThree((s) => s.gl);
  const probe = useRef({ frames: 0, total: 0, done: false, shown: false });

  useEffect(() => {
    motion.startedAt = performance.now();
    let raf = 0;
    let frame = 0;
    let loop: 'always' | 'demand' = 'demand';
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const visible = routeState.visible && !document.hidden;
      const active =
        visible &&
        (now - routeState.lastScrollAt < 600 ||
          motion.settling ||
          now - motion.startedAt < SUN_RISE_SECONDS * 1000 + 300 ||
          !probe.current.done);
      const want = active ? 'always' : 'demand';
      if (want !== loop) {
        loop = want;
        setFrameloop(want);
      }
      if (!active && visible && !routeState.reducedMotion && frame % 3 === 0) invalidate();
      frame++;
    };
    raf = requestAnimationFrame(tick);

    const onLost = (e: Event) => {
      e.preventDefault();
      setSceneMode('fallback');
    };
    gl.domElement.addEventListener('webglcontextlost', onLost);
    return () => {
      cancelAnimationFrame(raf);
      gl.domElement.removeEventListener('webglcontextlost', onLost);
    };
  }, [invalidate, setFrameloop, gl]);

  useFrame((_, delta) => {
    const p = probe.current;
    if (!p.shown) {
      p.shown = true;
      setSceneMode('3d');
    }
    if (p.done) return;
    p.frames++;
    // Skip shader-compile frames and gaps (tab hidden, scrolled away).
    if (p.frames <= 10 || delta > 0.25) return;
    p.total += delta;
    if (p.frames === 100) {
      p.done = true;
      if (90 / p.total < 25) setSceneMode('fallback');
    }
  });

  return null;
}

/* ---------------------------------------------------------------- Canvas */

export default function HillCanvas() {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      flat
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: HERO_FOV, near: 0.5, far: 1000, position: HERO_POSITION.toArray() }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor(COLORS.sky);
        scene.fog = new THREE.Fog(COLORS.sky, 90, 520);
      }}
      aria-hidden
    >
      <hemisphereLight args={['#aab8ff', '#0b1a17', 1.1]} />
      <directionalLight position={[-30, 40, 25]} intensity={1.5} color="#d6dcff" />
      <Stars />
      <Sun />
      <Terrain />
      <Mist />
      <Road />
      <Stops />
      <Route />
      <FitFov />
      <FrameDriver />
    </Canvas>
  );
}
