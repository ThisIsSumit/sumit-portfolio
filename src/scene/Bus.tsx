import { useMemo, useRef } from 'react';
import { Billboard } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRouteStore } from '../scroll/routeStore';
import { drive } from './drive';
import { END_T, PARK_T, ROAD_LENGTH, getFrame, progressToT } from './routeCurve';
import { routeState } from './sceneStore';
import { COLORS, glowTexture } from './world';

/** Model scale: about 1/30 of the viewport width in the hero framing, as in design/Hero. */
const SCALE = 0.75;
const WHEEL_R = 0.16;
/** Lift above the road surface. */
const LIFT = 0.02;
/** Share of the gap to the scroll target covered per 60 fps frame: a heavy, smooth drive. */
const FOLLOW = 0.08;
/** Body bob while moving: ±3 px on screen (6 px peak to peak), ~2.4 bounces a second. */
const BOB_PX = 3;
const BOB_HZ = 2.4;

const X_AXIS = new THREE.Vector3(1, 0, 0);
const UP = new THREE.Vector3(0, 1, 0);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

const HALO = new THREE.MeshBasicMaterial({
  map: glowTexture(),
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  toneMapped: false,
});

/** Low-poly bus from boxes and cylinders. Local +x is forward. */
function Model({
  body,
  wheels,
}: {
  body: React.RefObject<THREE.Group | null>;
  wheels: React.RefObject<(THREE.Group | null)[]>;
}) {
  // Mostly self-lit, so the bus reads as the design's flat saffron at night.
  const paint = useMemo(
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
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: COLORS.saffronSoft }), []);
  const axles: [number, number][] = [
    [0.42, 0.36],
    [0.42, -0.36],
    [-0.42, 0.36],
    [-0.42, -0.36],
  ];
  return (
    <>
      <group ref={body}>
        <mesh material={paint} position={[0, 0.52, 0]}>
          <boxGeometry args={[1.45, 0.62, 0.7]} />
        </mesh>
        {/* Side windows (cream), windscreen and headlights. */}
        {[0.36, -0.36].map((z) =>
          [0.42, 0.08, -0.26].map((x) => (
            <mesh key={`${x}${z}`} material={glass} position={[x, 0.62, z]}>
              <boxGeometry args={[0.26, 0.2, 0.02]} />
            </mesh>
          )),
        )}
        <mesh material={glass} position={[0.73, 0.64, 0]}>
          <boxGeometry args={[0.02, 0.24, 0.56]} />
        </mesh>
        {[0.24, -0.24].map((z) => (
          <mesh key={z} material={lamp} position={[0.73, 0.36, z]}>
            <boxGeometry args={[0.02, 0.06, 0.1]} />
          </mesh>
        ))}
      </group>
      {axles.map(([x, z], i) => (
        <group
          key={`${x}${z}`}
          position={[x, WHEEL_R + 0.01, z]}
          ref={(g) => {
            wheels.current[i] = g;
          }}
        >
          {/* Cylinder axis turned onto the axle (z); the group spins about it. */}
          <mesh material={dark} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.1, 10]} />
          </mesh>
          {/* A hub mark, so the spin is visible. */}
          <mesh material={lamp} position={[0, WHEEL_R * 0.55, Math.sign(z) * 0.052]}>
            <boxGeometry args={[0.03, 0.05, 0.005]} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/**
 * The bus. Each frame: ease the route progress toward the scroll position, place the bus at
 * getFrame(t), turn it onto the road's tangent, spin the wheels by the distance travelled and
 * bob the body while it moves.
 */
export function Bus() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const s = useRef({ first: true, spin: 0, phase: 0, moving: 0 });
  const frame = useMemo(
    () => ({ position: new THREE.Vector3(), tangent: new THREE.Vector3() }),
    [],
  );
  const world = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }, delta) => {
    const st = s.current;
    const dt = Math.min(delta, 0.1);
    const reduced = routeState.reducedMotion;
    const target = useRouteStore.getState().routeProgress;

    // Heavy, smooth drive: lerp the real progress toward the scroll progress.
    const k = 1 - (1 - FOLLOW) ** (dt * 60);
    drive.p = reduced || st.first ? target : drive.p + (target - drive.p) * k;
    if (Math.abs(target - drive.p) < 1e-5) drive.p = target;
    st.first = false;

    // Leaving the last stop: drive on to the end of the road (reduced motion: stay parked).
    const t =
      routeState.exit > 0 && !reduced
        ? THREE.MathUtils.lerp(
            PARK_T[PARK_T.length - 1],
            END_T,
            easeInOut(Math.min(1, routeState.exit / 0.7)),
          )
        : progressToT(drive.p, reduced);
    const travelled = (t - drive.t) * ROAD_LENGTH;
    drive.t = t;
    drive.settling = drive.p !== target;

    const speed = dt > 0 ? Math.abs(travelled) / dt : 0;
    drive.speed += (speed - drive.speed) * (1 - Math.exp(-dt * 8));

    const g = root.current;
    if (!g) return;
    getFrame(t, frame);
    g.position.copy(frame.position).addScaledVector(UP, LIFT);
    // Quaternion from +x to the tangent: the bus faces down the road and never flips.
    g.quaternion.setFromUnitVectors(X_AXIS, frame.tangent);

    // The halo marks the parked bus in the wide hero shot; close up it would wash it out.
    HALO.opacity = 0.35 * drive.heroWeight;

    if (reduced) {
      if (body.current) body.current.position.y = 0;
      return;
    }

    // Wheels roll by the distance travelled (model units: the bus is scaled down).
    st.spin -= travelled / (WHEEL_R * SCALE);
    wheels.current.forEach((w) => w && (w.rotation.z = st.spin));

    // Bob only while moving; settle when stopped.
    const moving = Math.min(1, drive.speed / 1.5);
    st.moving += (moving - st.moving) * (1 - Math.exp(-dt * 6));
    st.phase += dt * BOB_HZ * Math.PI * 2;
    if (body.current) {
      g.getWorldPosition(world);
      const cam = camera as THREE.PerspectiveCamera;
      const perPx =
        (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * world.distanceTo(cam.position)) /
        size.height;
      body.current.position.y = (Math.sin(st.phase) * BOB_PX * perPx * st.moving) / SCALE;
    }
  });

  return (
    <group ref={root}>
      <group scale={SCALE}>
        <Model body={body} wheels={wheels} />
      </group>
      <Billboard position={[0, 0.45, 0]}>
        <mesh renderOrder={1} material={HALO}>
          <planeGeometry args={[2.6, 2.6]} />
        </mesh>
      </Billboard>
    </group>
  );
}
