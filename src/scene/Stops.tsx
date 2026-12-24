import { type ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Billboard, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { drive } from './drive';
import { PARK_T, ROAD_LENGTH, STOPS, getFrame } from './routeCurve';
import { routeState } from './sceneStore';
import { COLORS, LABEL, pulseTexture, stopLabelTexture } from './world';

/* ---------------------------------------------------------------- Hero pins */

/**
 * In the hero framing the stops are the design's 2D pins at a constant on-screen size: a 48 px
 * stem and a 34 px numbered box with the project name. Built in CSS-pixel units, then scaled
 * by the camera distance every frame. They hand over to the 3D signs as the camera leaves.
 */
const PIN = { stem: 48, box: 34 } as const;
const PX = PIN.box / LABEL.box; // canvas px → CSS px
const LABEL_W = LABEL.width * PX;
const LABEL_H = LABEL.height * PX;
const BOX_FROM_LEFT = (LABEL.pad + LABEL.box / 2) * PX;
const BOX_Y = PIN.stem + PIN.box / 2;
const PULSE = pulseTexture();

const PIN_STEM = new THREE.MeshBasicMaterial({
  color: COLORS.road,
  transparent: true,
  fog: false,
  toneMapped: false,
});
const PIN_LABELS = STOPS.map(
  () =>
    new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }),
);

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

/* ---------------------------------------------------------------- Stop signs */

/** World size of the sign (≈ the design's 150 px sign beside the parked bus). */
const SIGN = { w: 1.05, h: 0.5, border: 0.035, radius: 0.07, post: 1.3 } as const;
/** The board is drawn at SIGN's size and scaled up to the design's proportions (board ≈ bus width). */
const SIGN_SCALE = 1.27;
const FONT = {
  mono: `${import.meta.env.BASE_URL}fonts/sign-jetbrains-mono.woff`,
  display: `${import.meta.env.BASE_URL}fonts/sign-bricolage-800.woff`,
};

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return new THREE.ShapeGeometry(s, 6);
}
const OUTER = roundedRect(SIGN.w + SIGN.border * 2, SIGN.h + SIGN.border * 2, SIGN.radius + 0.02);
const INNER = roundedRect(SIGN.w, SIGN.h, SIGN.radius);
const RING = new THREE.RingGeometry(0.3, 0.36, 48);

/** Sign colours: idle (dark, saffron outline) → active (saffron, as in design/Project stop). */
const PALETTE = {
  fill: [new THREE.Color('#18203d'), new THREE.Color(COLORS.saffron)],
  border: [new THREE.Color(COLORS.saffron), new THREE.Color(COLORS.sky)],
  stop: [new THREE.Color(COLORS.saffron), new THREE.Color(COLORS.sky)],
  title: [new THREE.Color(COLORS.ink), new THREE.Color(COLORS.sky)],
};

/** Troika text mesh (drei <Text>): the props updated per frame. */
type TextMesh = THREE.Mesh & { color: THREE.Color; fillOpacity: number };

/** Keeps the title on one line: a long one ("HawkEye AI") is scaled down to fit the sign. */
const TITLE_ROOM = SIGN.w - 0.12;
function fitTitle(mesh: THREE.Mesh) {
  const info = (mesh as THREE.Mesh & { textRenderInfo?: { blockBounds: number[] } }).textRenderInfo;
  if (!info) return;
  const [x0, , x1] = info.blockBounds;
  mesh.scale.setScalar(Math.min(1, TITLE_ROOM / (x1 - x0)));
}

/** Per-sign materials and colour scratch, built once (updated every frame, outside React). */
const SIGN_MATERIALS = STOPS.map(() => ({
  fill: new THREE.MeshBasicMaterial({ transparent: true }),
  border: new THREE.MeshBasicMaterial({ transparent: true }),
  post: new THREE.MeshBasicMaterial({ color: COLORS.road, transparent: true }),
  ring: new THREE.MeshBasicMaterial({
    color: COLORS.saffron,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  }),
  stopColor: new THREE.Color(),
  titleColor: new THREE.Color(),
}));

const SIGN_WORLD = new THREE.Vector3();

function Sign({ index }: { index: number }) {
  const { stop, title } = STOPS[index];
  const group = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const stopText = useRef<TextMesh>(null);
  const titleText = useRef<TextMesh>(null);

  useFrame(({ clock, camera }) => {
    const { fill, border, post, ring, stopColor, titleColor } = SIGN_MATERIALS[index];
    // Hidden in the hero framing, and faded out as the follow camera drives past it.
    const near = group.current
      ? group.current.getWorldPosition(SIGN_WORLD).distanceTo(camera.position)
      : Infinity;
    const shown = (1 - drive.heroWeight) * THREE.MathUtils.smoothstep(near, 3, 5);
    if (group.current) group.current.visible = shown > 0.02;
    if (shown <= 0.02) return;

    // Active: the bus is at (or pulling into) this stop.
    const d = Math.abs(drive.t - PARK_T[index]) * ROAD_LENGTH;
    const a = 1 - THREE.MathUtils.smoothstep(d, 0.3, 2.5);
    fill.color.lerpColors(PALETTE.fill[0], PALETTE.fill[1], a);
    border.color.lerpColors(PALETTE.border[0], PALETTE.border[1], a);
    fill.opacity = border.opacity = post.opacity = shown;
    if (stopText.current) {
      stopText.current.color = stopColor.lerpColors(PALETTE.stop[0], PALETTE.stop[1], a);
      stopText.current.fillOpacity = shown;
    }
    if (titleText.current) {
      titleText.current.color = titleColor.lerpColors(PALETTE.title[0], PALETTE.title[1], a);
      titleText.current.fillOpacity = shown;
    }

    // Pulse ring on the ground: scale 1 → 2.6 and fade out, on a 2 s loop.
    if (pulse.current) {
      if (routeState.reducedMotion) {
        pulse.current.visible = false;
      } else {
        const f = (clock.elapsedTime % 2) / 2;
        pulse.current.visible = true;
        pulse.current.scale.setScalar(1 + 1.6 * f);
        ring.opacity = 0.75 * (1 - f) * shown;
      }
    }
  });

  return (
    <group ref={group} visible={false}>
      <mesh
        ref={pulse}
        geometry={RING}
        material={SIGN_MATERIALS[index].ring}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.07, 0]}
        renderOrder={1}
      />
      <mesh position={[0, SIGN.post / 2, 0]} material={SIGN_MATERIALS[index].post}>
        <cylinderGeometry args={[0.035, 0.035, SIGN.post, 8]} />
      </mesh>
      <Billboard position={[0, SIGN.post + (SIGN.h * SIGN_SCALE) / 2, 0]} scale={SIGN_SCALE}>
        <mesh geometry={OUTER} material={SIGN_MATERIALS[index].border} renderOrder={2} />
        <mesh
          geometry={INNER}
          material={SIGN_MATERIALS[index].fill}
          position={[0, 0, 0.002]}
          renderOrder={3}
        />
        <Text
          ref={stopText}
          font={FONT.mono}
          characters="STOP 0123456789"
          fontSize={0.11}
          letterSpacing={0.04}
          position={[0, 0.105, 0.004]}
          anchorX="center"
          anchorY="middle"
          renderOrder={4}
        >
          STOP {stop}
        </Text>
        <Text
          ref={titleText}
          font={FONT.display}
          fontSize={0.19}
          whiteSpace="nowrap"
          onSync={fitTitle}
          position={[0, -0.075, 0.004]}
          anchorX="center"
          anchorY="middle"
          renderOrder={4}
        >
          {title}
        </Text>
      </Billboard>
    </group>
  );
}

/* ---------------------------------------------------------------- Stops */

export function Stops() {
  const [ready, setReady] = useState(false);
  const pins = useRef<(THREE.Group | null)[]>([]);
  const pinPulses = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => {
    let alive = true;
    // Canvas text needs the web fonts loaded first.
    document.fonts.ready.then(() => {
      if (!alive) return;
      STOPS.forEach((s, i) => (PIN_LABELS[i].map = stopLabelTexture(s.stop, s.title)));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useFrame(({ clock }) => {
    const w = drive.heroWeight;
    pins.current.forEach((g) => g && (g.visible = w > 0.02));
    PIN_STEM.opacity = w;
    PIN_LABELS.forEach((m) => (m.opacity = w));
    pinPulses.current.forEach((m, i) => {
      if (!m) return;
      const mat = m.material as THREE.MeshBasicMaterial;
      if (routeState.reducedMotion) {
        mat.opacity = 0;
        return;
      }
      const f = ((clock.elapsedTime + i * 0.6) % 2.4) / 2.4;
      m.scale.setScalar(1 + f * 0.65);
      mat.opacity = 0.8 * (1 - f) * w;
    });
  });

  return (
    <>
      {STOPS.map((s, i) => {
        const p = getFrame(s.t).position;
        return (
          <group key={s.slug} position={[p.x, p.y + 0.04, p.z]}>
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
                    pinPulses.current[i] = m;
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
            {/* drei <Text> loads its font first: render the signs when it is ready. */}
            <Suspense fallback={null}>
              <Sign index={i} />
            </Suspense>
          </group>
        );
      })}
    </>
  );
}
