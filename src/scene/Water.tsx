import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { C, seeded } from './palette';

const time = { value: 0 };

/** Faceted night sea. Waves are moved in the vertex shader; flat shading makes the facets catch the moon. */
export function Water({ segments }: { segments: number }) {
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: C.water,
      roughness: 0.62,
      metalness: 0.08,
      flatShading: true,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.84,
      emissive: new THREE.Color('#06213a'),
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.vertexShader =
        'uniform float uTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float w = sin(position.x * 0.32 + uTime * 0.8) * 0.2
                   + sin(position.y * 0.45 - uTime * 1.05) * 0.16
                   + sin((position.x + position.y) * 0.9 + uTime * 1.6) * 0.06;
           transformed.z += w;`,
        );
      // Seen from below, the surface is the bright ceiling of the sea.
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <fog_fragment>',
        `if (!gl_FrontFacing) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.2, 0.47, 0.56), 0.6);
         #include <fog_fragment>`,
      );
    };
    return m;
  }, []);

  useFrame((_, dt) => {
    time.value += Math.min(dt, 0.05);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} material={material} renderOrder={2}>
      <planeGeometry args={[240, 240, segments, segments]} />
    </mesh>
  );
}

/** Uneven sea floor, far below, so the deep sections have a ground. */
export function Seabed() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(180, 180, 60, 60);
    const p = g.attributes.position;
    const rnd = seeded(7);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      p.setZ(i, Math.sin(x * 0.12) * 1.4 + Math.cos(y * 0.15) * 1.2 + rnd() * 0.7);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} position-y={-15}>
      <meshStandardMaterial color={C.seabed} roughness={1} flatShading />
    </mesh>
  );
}

/** Slow drifting specks under the water. Only visible once the camera dives. */
export function MarineSnow({ count, under }: { count: number; under: { value: number } }) {
  const { geometry, material } = useMemo(() => {
    const rnd = seeded(21);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 44;
      pos[i * 3 + 1] = -0.5 - rnd() * 15;
      pos[i * 3 + 2] = (rnd() - 0.5) * 34;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time, uUnder: under, uColor: { value: new THREE.Color('#a9cfe0') } },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying float vFade;
        void main() {
          vec3 p = position;
          p.y = -0.5 - mod(-p.y - 0.5 + uTime * 0.12, 15.0);
          p.x += sin(uTime * 0.2 + position.z) * 0.3;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = 26.0 / -mv.z;
          vFade = smoothstep(30.0, 4.0, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uUnder;
        uniform vec3 uColor;
        varying float vFade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.1, d) * 0.45 * vFade * uUnder;
          if (a < 0.01) discard;
          gl_FragColor = vec4(uColor, a);
        }`,
    });
    return { geometry, material };
  }, [count, under]);

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
