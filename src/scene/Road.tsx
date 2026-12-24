import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { drive } from './drive';
import { COLORS, buildRoad } from './world';

const ROAD = buildRoad();

/** Shared by the road surface's shader: how far the bus has driven, and the glow colour. */
const uniforms = {
  uProgress: { value: 0 },
  uGlow: { value: new THREE.Color(COLORS.saffron) },
};

/**
 * The road surface (#E6DCC5). The stretch the bus has already driven is tinted saffron at low
 * opacity, fading out just behind the bus. Each vertex carries its curve position (aU).
 */
const surface = new THREE.MeshBasicMaterial({ color: COLORS.road });
surface.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aU;\nvarying float vU;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU;');
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nuniform float uProgress;\nuniform vec3 uGlow;\nvarying float vU;',
    )
    .replace(
      'vec4 diffuseColor = vec4( diffuse, opacity );',
      `vec4 diffuseColor = vec4( diffuse, opacity );
      float driven = 1.0 - smoothstep( uProgress - 0.012, uProgress, vU );
      diffuseColor.rgb = mix( diffuseColor.rgb, uGlow, 0.24 * driven );`,
    );
};

/** Road: dark edge, cream surface (with the driven glow) and saffron centre-line dashes. */
export function Road() {
  useFrame(() => {
    uniforms.uProgress.value = drive.t;
  });
  return (
    <>
      <mesh geometry={ROAD.edge}>
        <meshBasicMaterial color={COLORS.roadEdge} />
      </mesh>
      <mesh geometry={ROAD.road} material={surface} />
      <mesh geometry={ROAD.dash}>
        <meshBasicMaterial color={COLORS.saffron} toneMapped={false} />
      </mesh>
    </>
  );
}
