import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FLARE_LIFE, flares } from '../state';
import { C, seeded } from './palette';

export const LAMP_Y = 8.25;
const BASE_Y = 1.55;
const TOP_Y = 7.6;
const R_BOTTOM = 1.15;
const R_TOP = 0.74;

const radiusAt = (y: number) => R_BOTTOM + ((y - BASE_Y) / (TOP_Y - BASE_Y)) * (R_TOP - R_BOTTOM);

/** One band of the tapered tower, from y0 to y1. */
function Band({ y0, y1, color }: { y0: number; y1: number; color: string }) {
  return (
    <mesh position-y={(y0 + y1) / 2} castShadow>
      <cylinderGeometry args={[radiusAt(y1), radiusAt(y0), y1 - y0, 20, 1]} />
      <meshStandardMaterial color={color} roughness={0.75} flatShading />
    </mesh>
  );
}

function rockGeometry(radius: number, seed: number, squash: number) {
  const g = new THREE.IcosahedronGeometry(radius, 1);
  const p = g.attributes.position;
  const rnd = seeded(seed);
  // Jitter each shared vertex the same way so the faces stay closed.
  const offsets = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!offsets.has(key)) offsets.set(key, 0.82 + rnd() * 0.32);
    const k = offsets.get(key)!;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * squash, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

export function Lighthouse() {
  const rocks = useMemo(
    () => [
      { g: rockGeometry(4.4, 11, 0.5), p: [0, 0.4, 0] as const },
      { g: rockGeometry(1.8, 12, 0.6), p: [3.6, -0.1, 2.2] as const },
      { g: rockGeometry(1.3, 13, 0.7), p: [-3.4, -0.2, 1.6] as const },
      { g: rockGeometry(1.1, 14, 0.6), p: [2.2, -0.3, -3.6] as const },
    ],
    [],
  );

  const bands = [
    { y0: BASE_Y, y1: 3.2, color: C.foam },
    { y0: 3.2, y1: 4.0, color: C.teal },
    { y0: 4.0, y1: 5.6, color: C.foam },
    { y0: 5.6, y1: 6.4, color: C.teal },
    { y0: 6.4, y1: TOP_Y, color: C.foam },
  ];

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} geometry={r.g} position={r.p}>
          <meshStandardMaterial color={C.rock} roughness={0.95} flatShading />
        </mesh>
      ))}

      {bands.map((b) => (
        <Band key={b.y0} {...b} />
      ))}

      {/* door */}
      <mesh position={[0, BASE_Y + 0.45, radiusAt(BASE_Y + 0.45) - 0.02]}>
        <boxGeometry args={[0.42, 0.8, 0.08]} />
        <meshStandardMaterial color={C.navy} roughness={0.9} />
      </mesh>

      {/* gallery and railing */}
      <mesh position-y={TOP_Y + 0.08}>
        <cylinderGeometry args={[1.08, 1.08, 0.16, 20]} />
        <meshStandardMaterial color={C.navy} roughness={0.8} flatShading />
      </mesh>
      <mesh position-y={TOP_Y + 0.5} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.02, 0.035, 6, 28]} />
        <meshStandardMaterial color={C.navy} roughness={0.8} />
      </mesh>

      {/* lamp room */}
      <mesh position-y={LAMP_Y}>
        <cylinderGeometry args={[0.6, 0.6, 0.95, 12]} />
        <meshStandardMaterial color={C.amber} emissive={C.amber} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      <mesh position-y={LAMP_Y + 0.85}>
        <coneGeometry args={[0.82, 0.8, 12]} />
        <meshStandardMaterial color={C.navy} roughness={0.7} flatShading />
      </mesh>

      <pointLight position-y={LAMP_Y} color={C.amber} intensity={40} distance={26} decay={1.6} />
      <Beam />
    </group>
  );
}

const beamVertex = /* glsl */ `
  varying float vAlong;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vAlong = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;

const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlong;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    float edge = abs(dot(vNormalV, vViewDir));
    float a = pow(vAlong, 1.8) * edge * edge * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }`;

/** Two light cones on opposite sides, like the app logo. They sweep, and swing to the newest Flare. */
function Beam() {
  const group = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const angle = useRef(0.6);

  const { geometry, material } = useMemo(() => {
    const geometry = new THREE.ConeGeometry(2.8, 30, 32, 1, true);
    geometry.translate(0, -15, 0); // apex at the lamp
    geometry.rotateZ(Math.PI / 2 - 0.06); // point along +x, tilted slightly down
    const material = new THREE.ShaderMaterial({
      vertexShader: beamVertex,
      fragmentShader: beamFragment,
      uniforms: { uColor: { value: new THREE.Color(C.amber) }, uOpacity: { value: 0.42 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    return { geometry, material };
  }, []);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const now = state.clock.elapsedTime;
    const latest = flares[flares.length - 1];
    if (latest && now - latest.born < FLARE_LIFE - 1) {
      // Beam direction for angle a is (cos a, 0, -sin a).
      const want = Math.atan2(-latest.z, latest.x);
      let diff = want - angle.current;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      angle.current += diff * (1 - Math.exp(-d * 3.2));
    } else {
      angle.current += d * 0.45;
    }
    if (group.current) group.current.rotation.y = angle.current;
    const a = angle.current;
    target.position.set(Math.cos(a) * 20, 0, -Math.sin(a) * 20);
    target.updateMatrixWorld();
    if (spot.current) spot.current.target = target;
  });

  return (
    <>
      <group ref={group} position-y={LAMP_Y}>
        <mesh geometry={geometry} material={material} />
        <mesh geometry={geometry} material={material} rotation-y={Math.PI} />
      </group>
      <spotLight
        ref={spot}
        position-y={LAMP_Y}
        color={C.amber}
        intensity={260}
        distance={48}
        angle={0.3}
        penumbra={0.85}
        decay={1.3}
      />
      <primitive object={target} />
    </>
  );
}
