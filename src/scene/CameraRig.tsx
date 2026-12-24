import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DRIVE_SHARE, STOP_COUNT } from '../scroll/routeStore';
import { drive } from './drive';
import { PARK_T, ROAD_LENGTH, getFrame } from './routeCurve';
import { HERO_LOOK, HERO_POSITION } from './world';

const UP = new THREE.Vector3(0, 1, 0);

/** Driving: behind and slightly above the bus, looking down the road. */
const FOLLOW = { back: 6, up: 3, ahead: 4 };

/**
 * Parked: a side view beside the bus, with the bus and the stop sign on the left third and the
 * road running on to the right, where the HTML project card sits (design/Project stop).
 */
const PARKED = { distance: 11.5, height: 2.6, ahead: 4.3, lookUp: 2.78 };

/** Arc-length distance to the nearest stop over which follow blends into parked. */
const PARK_BLEND = { full: 0.4, none: 3.5 };

/** The hero framing gives way over the drive to stop 01 (in smoothed route progress). */
const HERO_BLEND_END = DRIVE_SHARE / STOP_COUNT;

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
  heading: new THREE.Vector3(),
  side: new THREE.Vector3(),
};

function parkedRig(t: number, pos: THREE.Vector3, look: THREE.Vector3) {
  const p = getFrame(t, a).position;
  // Heading from a wide window, so the camera does not swing with every bend.
  const h = v.heading
    .subVectors(getFrame(t + 0.04, b).position, getFrame(t - 0.04, c).position)
    .setY(0)
    .normalize();
  v.side.set(-h.z, 0, h.x); // toward the viewer
  pos.copy(p).addScaledVector(v.side, PARKED.distance).addScaledVector(UP, PARKED.height);
  look.copy(p).addScaledVector(h, PARKED.ahead).addScaledVector(UP, PARKED.lookUp);
}

/**
 * Three framings, blended every frame:
 * - hero: the fixed shot fitted to design/Hero (bus bottom-left, mountains in the lower half),
 * - follow: behind and above the bus while it drives,
 * - parked: the side view at a stop.
 * Follow ↔ parked by a smoothstep on the distance to the nearest stop; the hero framing hands
 * over to them during the drive to stop 01.
 */
export function CameraRig() {
  useFrame(({ camera }) => {
    const t = drive.t;

    const f = getFrame(t, a);
    v.follow
      .copy(f.position)
      .addScaledVector(f.tangent, -FOLLOW.back)
      .addScaledVector(UP, FOLLOW.up);
    v.followLook.copy(getFrame(t + FOLLOW.ahead / ROAD_LENGTH, b).position);

    parkedRig(t, v.park, v.parkLook);

    let nearest = Infinity;
    for (const pt of PARK_T) nearest = Math.min(nearest, Math.abs(t - pt) * ROAD_LENGTH);
    const parked = 1 - THREE.MathUtils.smoothstep(nearest, PARK_BLEND.full, PARK_BLEND.none);
    v.pos.lerpVectors(v.follow, v.park, parked);
    v.look.lerpVectors(v.followLook, v.parkLook, parked);

    const hero = 1 - THREE.MathUtils.smoothstep(drive.p, 0, HERO_BLEND_END);
    drive.heroWeight = hero;
    camera.position.lerpVectors(v.pos, HERO_POSITION, hero);
    camera.lookAt(v.look.lerp(HERO_LOOK, hero));
  });
  return null;
}
