import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { C, seeded } from './palette';

/** Stars on the upper half of a dome, and a low moon that lights the sea. */
export function Sky() {
  const portrait = useThree((s) => s.size.width < s.size.height);
  const stars = useMemo(() => {
    const rnd = seeded(3);
    const n = 700;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(0.06 + rnd() * 0.94); // only above the horizon
      const r = 170;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  return (
    <group>
      <points geometry={stars}>
        <pointsMaterial color="#dbe6f4" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={0.8} />
      </points>
      {/* On portrait screens the moon would land behind the hero text */}
      <mesh position={[-19, 41, -117]} visible={!portrait}>
        <icosahedronGeometry args={[4.2, 2]} />
        <meshBasicMaterial color={C.moon} fog={false} />
      </mesh>
    </group>
  );
}
