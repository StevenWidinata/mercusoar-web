import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FLARE_LIFE, flares, pointer } from '../state';
import { seeded } from './palette';

// Where the school may swim (world units). The surface is y = 0.
const BOX = { x0: -17, x1: 17, y0: -11.5, y1: -1.4, z0: -13, z1: 9 };
const FISH_COLORS = ['#9cc4d6', '#6aaec0', '#13a89e', '#c6d4e2', '#4f8fae'];
const AMBER = new THREE.Color('#ffc857');

/** Low-poly fish pointing along +z: a diamond body and a forked tail. */
function fishGeometry() {
  const nose = [0, 0, 0.55];
  const top = [0, 0.2, 0.05];
  const bottom = [0, -0.15, 0.05];
  const left = [-0.09, 0, 0.08];
  const right = [0.09, 0, 0.08];
  const joint = [0, 0.01, -0.32];
  const tailTop = [0, 0.19, -0.62];
  const tailBottom = [0, -0.17, -0.6];
  const tris = [
    nose, top, right, nose, right, bottom, nose, bottom, left, nose, left, top,
    joint, right, top, joint, bottom, right, joint, left, bottom, joint, top, left,
    joint, tailTop, tailBottom,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

export function Fish({ count, reduced }: { count: number; reduced: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();

  const sim = useMemo(() => {
    const rnd = seeded(42);
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = BOX.x0 + rnd() * (BOX.x1 - BOX.x0);
      pos[i * 3 + 1] = BOX.y0 + rnd() * (BOX.y1 - BOX.y0);
      pos[i * 3 + 2] = BOX.z0 + rnd() * (BOX.z1 - BOX.z0);
      const a = rnd() * Math.PI * 2;
      vel[i * 3] = Math.cos(a);
      vel[i * 3 + 1] = (rnd() - 0.5) * 0.2;
      vel[i * 3 + 2] = Math.sin(a);
      scale[i] = 0.7 + rnd() * 0.6;
    }
    return { pos, vel, scale };
  }, [count]);

  const { geometry, material, uniforms } = useMemo(() => {
    const geometry = fishGeometry();
    const rnd = seeded(5);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) phase[i] = rnd() * Math.PI * 2;
    geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
    const uniforms = { uTime: { value: 0 } };
    const material = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.55,
      metalness: 0,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.vertexShader =
        'uniform float uTime;\nattribute float aPhase;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float tail = smoothstep(0.2, -0.6, position.z);
           transformed.x += sin(uTime * 9.0 + aPhase - position.z * 5.0) * 0.1 * (0.2 + tail);`,
        );
    };
    return { geometry, material, uniforms };
  }, [count]);

  // Colours are set once, when the mesh mounts.
  const colored = useRef(false);
  const baseColors = useRef<THREE.Color[]>([]);
  const lit = useRef(new Set<number>());
  const tmp = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      s: new THREE.Vector3(),
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      z: new THREE.Vector3(0, 0, 1),
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      cursor: new THREE.Vector3(),
      c: new THREE.Color(),
    }),
    [],
  );

  useFrame((state, delta) => {
    const im = mesh.current;
    if (!im) return;
    if (!colored.current) {
      const rnd = seeded(9);
      for (let i = 0; i < count; i++) {
        const c = new THREE.Color(FISH_COLORS[Math.floor(rnd() * FISH_COLORS.length)]);
        baseColors.current[i] = c;
        im.setColorAt(i, c);
      }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      colored.current = true;
    }

    const dt = Math.min(delta, 0.05);
    const pace = reduced ? 0.45 : 1;
    uniforms.uTime.value += dt * pace;
    const now = state.clock.elapsedTime;
    const { pos, vel, scale } = sim;

    // Cursor point in the water, about where the fish are.
    let hasCursor = false;
    if (pointer.active && camera.position.y < 0.5) {
      tmp.ndc.set(pointer.x, pointer.y);
      tmp.ray.setFromCamera(tmp.ndc, camera);
      tmp.cursor.copy(tmp.ray.ray.origin).addScaledVector(tmp.ray.ray.direction, 9);
      hasCursor = true;
    }

    const maxSpeed = 2.4 * pace;
    const minSpeed = 0.7 * pace;

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const px = pos[ix], py = pos[ix + 1], pz = pos[ix + 2];
      let sx = 0, sy = 0, sz = 0; // separation
      let ax = 0, ay = 0, az = 0; // alignment
      let cx = 0, cy = 0, cz = 0; // cohesion
      let n = 0;
      for (let j = 0; j < count; j++) {
        if (j === i) continue;
        const jx = j * 3;
        const dx = pos[jx] - px, dy = pos[jx + 1] - py, dz = pos[jx + 2] - pz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 3.2) continue;
        n++;
        ax += vel[jx]; ay += vel[jx + 1]; az += vel[jx + 2];
        cx += dx; cy += dy; cz += dz;
        if (d2 < 0.45) {
          const k = 1 / Math.max(d2, 0.02);
          sx -= dx * k; sy -= dy * k; sz -= dz * k;
        }
      }
      let fx = sx * 0.12, fy = sy * 0.12, fz = sz * 0.12;
      if (n > 0) {
        fx += (ax / n - vel[ix]) * 0.9 + (cx / n) * 0.5;
        fy += (ay / n - vel[ix + 1]) * 0.9 + (cy / n) * 0.5;
        fz += (az / n - vel[ix + 2]) * 0.9 + (cz / n) * 0.5;
      }

      // Stay inside the box.
      if (px < BOX.x0) fx += (BOX.x0 - px) * 1.5;
      if (px > BOX.x1) fx -= (px - BOX.x1) * 1.5;
      if (py < BOX.y0) fy += (BOX.y0 - py) * 2;
      if (py > BOX.y1) fy -= (py - BOX.y1) * 3;
      if (pz < BOX.z0) fz += (BOX.z0 - pz) * 1.5;
      if (pz > BOX.z1) fz -= (pz - BOX.z1) * 1.5;
      fy -= vel[ix + 1] * 0.6; // fish mostly swim level

      // Swim to the Flares. A Flare on the surface pulls them up under it.
      for (const f of flares) {
        const age = now - f.born;
        if (age > FLARE_LIFE) continue;
        const tx = f.x - px, ty = Math.min(f.y, -1.8) - py, tz = f.z - pz;
        const d = Math.hypot(tx, ty, tz);
        if (d > 16 || d < 0.001) continue;
        const pull = (1 - age / FLARE_LIFE) * 3.2;
        fx += (tx / d) * pull;
        fy += (ty / d) * pull;
        fz += (tz / d) * pull;
        if (d < 2.2) {
          // circle the light instead of crowding into it
          fx += -tz / d * 2.2;
          fz += tx / d * 2.2;
          fx -= (tx / d) * pull * 1.3;
          fy -= (ty / d) * pull * 1.3;
          fz -= (tz / d) * pull * 1.3;
        }
      }

      // Shy of the cursor.
      if (hasCursor) {
        const dx = px - tmp.cursor.x, dy = py - tmp.cursor.y, dz = pz - tmp.cursor.z;
        const d = Math.hypot(dx, dy, dz);
        if (d < 2.6 && d > 0.001) {
          const k = ((2.6 - d) / d) * 5;
          fx += dx * k; fy += dy * k; fz += dz * k;
        }
      }

      let vx = vel[ix] + fx * dt, vy = vel[ix + 1] + fy * dt, vz = vel[ix + 2] + fz * dt;
      const sp = Math.hypot(vx, vy, vz) || 1;
      const clamped = Math.min(maxSpeed, Math.max(minSpeed, sp));
      vx = (vx / sp) * clamped; vy = (vy / sp) * clamped; vz = (vz / sp) * clamped;
      vel[ix] = vx; vel[ix + 1] = vy; vel[ix + 2] = vz;
      pos[ix] = px + vx * dt; pos[ix + 1] = py + vy * dt; pos[ix + 2] = pz + vz * dt;

      tmp.v.set(vx / clamped, vy / clamped, vz / clamped);
      tmp.q.setFromUnitVectors(tmp.z, tmp.v);
      tmp.p.set(pos[ix], pos[ix + 1], pos[ix + 2]);
      tmp.s.setScalar(scale[i]);
      tmp.m.compose(tmp.p, tmp.q, tmp.s);
      im.setMatrixAt(i, tmp.m);
    }
    im.instanceMatrix.needsUpdate = true;

    // The fish nearest each new Flare is the one who sent it: it glows amber while the Flare lives.
    const glowing = new Map<number, number>();
    for (const f of flares) {
      const age = now - f.born;
      if (age > FLARE_LIFE) continue;
      if (f.fish === undefined) {
        let best = -1;
        let bestD = Infinity;
        for (let i = 0; i < count; i++) {
          if (glowing.has(i)) continue;
          const d = (pos[i * 3] - f.x) ** 2 + (pos[i * 3 + 1] - Math.min(f.y, -1.8)) ** 2 + (pos[i * 3 + 2] - f.z) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
        f.fish = bestD < 64 ? best : -1;
      }
      if (f.fish >= 0) glowing.set(f.fish, Math.min(1, age * 3) * Math.min(1, (FLARE_LIFE - age) / 1.5));
    }
    let changed = false;
    for (const i of lit.current) {
      if (!glowing.has(i)) {
        im.setColorAt(i, baseColors.current[i]);
        lit.current.delete(i);
        changed = true;
      }
    }
    for (const [i, g] of glowing) {
      im.setColorAt(i, tmp.c.copy(baseColors.current[i]).lerp(AMBER, g));
      lit.current.add(i);
      changed = true;
    }
    if (changed && im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />;
}
