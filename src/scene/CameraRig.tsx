import { useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HERO_BLEND, smoothstep } from '../scroll/routeStore';
import { drive } from './drive';
import { ROAD_LENGTH, getFrame } from './routeCurve';
import { routeState } from './sceneStore';
import { HERO_LOOK, HERO_POSITION } from './world';

/* ---------------------------------------------------------------- Tuning */

/** Driving: behind and above the bus, looking down the road (world units). */
const FOLLOW = { back: 6, up: 3, ahead: 4 };

/**
 * Parked: a side view beside the bus, with the bus and the stop sign on the left third and the
 * road running on to the right, where the HTML project card sits (design/Project stop).
 * Tuned at the hero's field of view; the distance is corrected for FOV.parked below.
 */
const PARKED = { distance: 11.5, height: 2.6, ahead: 4.3, lookUp: 2.78 };

/**
 * Field of view per framing, added to the hero's (40°, or wider on narrow screens):
 * hero 40, follow 50 (feels faster), parked 42.
 */
const FOV = { hero: 0, follow: 10, parked: 2 };

/** Damping (lambda) of the camera toward the blended framing: position, look target, FOV. */
const CAMERA_DAMP = 3;

/** Mouse parallax in the hero: camera offset at the screen edge, world units. */
const PARALLAX = 0.4;

/* ---------------------------------------------------------------- Rig */

const UP = new THREE.Vector3(0, 1, 0);
const a = { position: new THREE.Vector3(), tangent: new THREE.Vector3() };
const b = { position: new THREE.Vector3(), tangent: new THREE.Vector3() };
const c = { position: new THREE.Vector3(), tangent: new THREE.Vector3() };
const v = {
  follow: new THREE.Vector3(),
  followLook: new THREE.Vector3(),
  park: new THREE.Vector3(),
  parkLook: new THREE.Vector3(),
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  lookNow: new THREE.Vector3(),
  heading: new THREE.Vector3(),
  side: new THREE.Vector3(),
};
const pointer = { x: 0, y: 0 };
const rig = { first: true };

const tanHalf = (deg: number) => Math.tan(THREE.MathUtils.degToRad(deg / 2));

function parkedRig(t: number, scale: number, pos: THREE.Vector3, look: THREE.Vector3) {
  const p = getFrame(t, a).position;
  // Heading from a wide window, so the camera does not swing with every bend.
  const h = v.heading
    .subVectors(getFrame(t + 0.04, b).position, getFrame(t - 0.04, c).position)
    .setY(0)
    .normalize();
  v.side.set(-h.z, 0, h.x); // toward the viewer
  pos
    .copy(p)
    .addScaledVector(v.side, PARKED.distance * scale)
    .addScaledVector(UP, PARKED.height * scale);
  look.copy(p).addScaledVector(h, PARKED.ahead).addScaledVector(UP, PARKED.lookUp);
}

/**
 * Three framings, blended every frame and then damped toward:
 * - hero: the fixed wide shot fitted to design/Hero (bus bottom-left), with mouse parallax,
 * - follow: behind and above the bus while it drives,
 * - parked: the side view at a stop.
 * heroW = 1 − smoothstep(0, HERO_BLEND, progress); parkW = parkedWeight × (1 − heroW);
 * followW = the rest. Reduced motion: no damping, so the camera cuts between hero and parked.
 */
export function CameraRig() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (drive.heroWeight > 0.01) routeState.lastPointerAt = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame(({ camera }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const dt = Math.min(delta, 0.1);
    const reduced = routeState.reducedMotion;
    const t = drive.t;

    const heroW = reduced ? (drive.s === 0 ? 1 : 0) : 1 - smoothstep(0, HERO_BLEND, drive.p);
    const parkW = (reduced ? 1 : drive.parkWeight) * (1 - heroW);
    const followW = Math.max(0, 1 - heroW - parkW);
    drive.heroWeight = heroW;

    // Target FOV, and the parked distance corrected so the parked framing keeps its size.
    const base = drive.baseFov;
    const fov = base + FOV.hero * heroW + FOV.follow * followW + FOV.parked * parkW;
    const parkScale = tanHalf(base) / tanHalf(base + FOV.parked);

    const f = getFrame(t, a);
    v.follow
      .copy(f.position)
      .addScaledVector(f.tangent, -FOLLOW.back)
      .addScaledVector(UP, FOLLOW.up);
    v.followLook.copy(getFrame(t + FOLLOW.ahead / ROAD_LENGTH, b).position);
    parkedRig(t, parkScale, v.park, v.parkLook);

    // Weighted blend of the three framings.
    v.pos
      .copy(HERO_POSITION)
      .multiplyScalar(heroW)
      .addScaledVector(v.follow, followW)
      .addScaledVector(v.park, parkW);
    v.look
      .copy(HERO_LOOK)
      .multiplyScalar(heroW)
      .addScaledVector(v.followLook, followW)
      .addScaledVector(v.parkLook, parkW);
    if (!reduced) {
      v.pos.x += pointer.x * PARALLAX * heroW;
      v.pos.y -= pointer.y * PARALLAX * heroW;
    }

    if (reduced || rig.first) {
      camera.position.copy(v.pos);
      v.lookNow.copy(v.look);
      cam.fov = fov;
      rig.first = false;
    } else {
      const k = 1 - Math.exp(-CAMERA_DAMP * dt);
      camera.position.lerp(v.pos, k);
      v.lookNow.lerp(v.look, k);
      cam.fov += (fov - cam.fov) * k;
    }
    camera.lookAt(v.lookNow);
    cam.updateProjectionMatrix();

    // Keep rendering until the camera has caught up.
    if (
      camera.position.distanceToSquared(v.pos) > 1e-6 ||
      v.lookNow.distanceToSquared(v.look) > 1e-6 ||
      Math.abs(cam.fov - fov) > 1e-3
    ) {
      drive.settling = true;
    }
  });
  return null;
}
