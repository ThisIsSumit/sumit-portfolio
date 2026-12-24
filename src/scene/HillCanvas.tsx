/**
 * The 3D hill route (lazy-loaded): one canvas fixed behind the page. Low-poly terrain, stars,
 * sun and mist, plus the route itself (Road, Stops, Bus, CameraRig), driven by the scroll
 * progress through #route (src/scroll/routeStore.ts).
 */
import { Suspense, lazy, useEffect, useRef } from 'react';
import { Billboard } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Bus } from './Bus';
import { CameraRig } from './CameraRig';
import { drive } from './drive';
import { Road } from './Road';
import { routeState, setSceneMode } from './sceneStore';
import { Stops } from './Stops';
import {
  COLORS,
  HERO_ASPECT,
  HERO_FOV,
  HERO_POSITION,
  SUN,
  buildStarMaterial,
  buildStars,
  buildTerrain,
  glowTexture,
  mistTexture,
} from './world';

/** ?debug: stats, the curve and the live route numbers (src/scene/Debug.tsx). */
const DEBUG = new URLSearchParams(window.location.search).has('debug');
const Debug = lazy(() => import('./Debug'));

/* Built once when this chunk loads. */
const TERRAIN = buildTerrain();
const STARS = buildStars();
const GLOW = glowTexture();
const MIST = mistTexture();

const SUN_RISE_SECONDS = 2.4;
/** Below this frame rate (measured over 90 frames, retried at 1x resolution) 3D gives way to SVG. */
const PROBE_MIN_FPS = 20;

/** Keeps the camera's field of view sensible on narrow screens. */
function FitFov() {
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const aspect = size.width / size.height;
    const halfH = Math.atan(Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2)) * HERO_ASPECT);
    const fov =
      aspect >= HERO_ASPECT
        ? HERO_FOV
        : Math.min(62, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(halfH) / aspect)));
    // The camera rig widens this per framing (follow, parked) and applies it every frame.
    drive.baseFov = fov;
    invalidate();
  }, [size, invalidate]);
  return null;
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
      <Billboard position={SUN.position.toArray()} follow>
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
  const setDpr = useThree((s) => s.setDpr);
  const probe = useRef({ frames: 0, total: 0, done: false, shown: false, retried: false });

  useEffect(() => {
    drive.startedAt = performance.now();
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
          now - routeState.lastPointerAt < 1200 ||
          drive.settling ||
          now - drive.startedAt < SUN_RISE_SECONDS * 1000 + 300 ||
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
      setSceneMode('fallback', 'WebGL context lost');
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
      const fps = 90 / p.total;
      if (fps >= PROBE_MIN_FPS) {
        p.done = true;
      } else if (!p.retried) {
        // Too slow: try once more at 1x resolution before giving up on 3D.
        p.retried = true;
        p.frames = 0;
        p.total = 0;
        setDpr(1);
      } else {
        p.done = true;
        setSceneMode('fallback', `${fps.toFixed(0)} FPS measured`);
      }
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
      {/* Bus first: it advances the drive that the camera, road and stops then read. */}
      <Bus />
      <CameraRig />
      <Road />
      <Stops />
      <FitFov />
      <FrameDriver />
      {DEBUG && (
        <Suspense fallback={null}>
          <Debug />
        </Suspense>
      )}
    </Canvas>
  );
}
