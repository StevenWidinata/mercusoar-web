import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FLARE_LIFE, addFlare, flareButton, flares, pruneFlares } from '../state';
import { C } from './palette';

const POOL = 6;

/** Soft round falloff for the light around a Flare. */
function haloTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,214,130,0.9)');
  grad.addColorStop(0.25, 'rgba(255,200,87,0.35)');
  grad.addColorStop(1, 'rgba(255,200,87,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const LIGHTS = 3;

/** Clicks on the page (not on links, buttons or selected text) drop a Flare into the sea. */
function useFlareSpawner() {
  const { camera, clock } = useThree();
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const surface = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();

    /** Send a Flare through a point on screen (normalised -1..1). Returns false if it hit the sky. */
    const spawn = (x: number, y: number) => {
      ndc.set(x, y);
      ray.setFromCamera(ndc, camera);
      const now = clock.elapsedTime;
      if (camera.position.y > 0.3) {
        // Above the sea: the Flare lands on the water. Clicking the sky does nothing.
        if (!ray.ray.intersectPlane(surface, hit)) return false;
        if (hit.distanceTo(camera.position) > 70) return false;
        addFlare(hit.x, 0.15, hit.z, now);
      } else {
        // Under the sea: the Flare appears a few metres in front of you.
        hit.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 8);
        addFlare(hit.x, Math.min(hit.y, -1), hit.z, now);
      }
      return true;
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, select, textarea, label, summary, [data-no-flare]')) return;
      if (window.getSelection()?.toString()) return;
      spawn((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    };

    // The button picks a spot in open water that is in view, not hidden by the rock,
    // and (on wide screens) not under the text on the left.
    const rock = new THREE.Vector3(0, 0.8, 0);
    const seg = new THREE.Line3();
    const near = new THREE.Vector3();
    const p = new THREE.Vector3();
    const fromButton = () => {
      const now = clock.elapsedTime;
      if (camera.position.y <= 0.3) {
        spawn((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.8);
        return;
      }
      const wide = window.innerWidth > window.innerHeight;
      for (let i = 0; i < 40; i++) {
        p.set((Math.random() - 0.5) * 44, 0.15, -14 + Math.random() * 30);
        if (p.distanceTo(rock) < 6) continue;
        seg.set(camera.position, p);
        seg.closestPointToPoint(rock, true, near);
        if (near.distanceTo(rock) < 4.8) continue; // behind the rock
        const s = p.clone().project(camera);
        if (s.z > 1 || s.y > -0.15 || s.y < -0.9 || s.x > 0.92 || s.x < (wide ? 0.05 : -0.85)) continue;
        addFlare(p.x, p.y, p.z, now);
        return;
      }
      spawn(0.5, -0.6); // fallback
    };

    window.addEventListener('click', onClick);
    flareButton.register(fromButton);
    return () => {
      window.removeEventListener('click', onClick);
      flareButton.register(null);
    };
  }, [camera, clock]);
}

export function Flares() {
  useFlareSpawner();
  const cores = useRef<(THREE.Mesh | null)[]>([]);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const halos = useRef<(THREE.Sprite | null)[]>([]);
  const lights = useRef<(THREE.PointLight | null)[]>([]);

  const coreMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, toneMapped: false }),
    [],
  );
  const ringMats = useMemo(
    () =>
      Array.from({ length: POOL }, () =>
        new THREE.MeshBasicMaterial({ color: C.amber, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
      ),
    [],
  );
  const coreMats = useMemo(() => Array.from({ length: POOL }, () => coreMat.clone()), [coreMat]);
  const haloMats = useMemo(() => {
    const map = haloTexture();
    return Array.from(
      { length: POOL },
      () => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
    );
  }, []);

  useFrame((state) => {
    const now = state.clock.elapsedTime;
    pruneFlares(now);
    const camUnder = state.camera.position.y < 0;

    for (let i = 0; i < POOL; i++) {
      const f = flares[flares.length - 1 - i];
      const core = cores.current[i];
      const ring = rings.current[i];
      const halo = halos.current[i];
      const light = i < LIGHTS ? lights.current[i] : null;
      if (!core || !ring || !halo) continue;

      if (!f) {
        core.visible = false;
        ring.visible = false;
        halo.visible = false;
        if (light) light.intensity = 0;
        continue;
      }

      const age = now - f.born;
      const life = 1 - age / FLARE_LIFE;
      const fade = Math.min(1, age * 4) * Math.min(1, life * 3);
      const onSurface = f.y > 0;
      // Underwater Flares drift up slowly; surface Flares bob on the waves.
      const y = onSurface ? 0.25 + Math.sin(age * 2.2) * 0.08 : f.y + age * 0.12;

      core.visible = true;
      core.position.set(f.x, y, f.z);
      core.scale.setScalar(0.07 + Math.min(age, 0.4) * 0.08);
      coreMats[i].opacity = fade;
      halo.visible = true;
      halo.position.copy(core.position);
      halo.scale.setScalar(1.6 + Math.sin(age * 3) * 0.08);
      haloMats[i].opacity = fade * 0.75;

      // One ping that spreads out when the Flare is sent.
      const ping = Math.min(1, age / 1.4);
      ring.visible = ping < 1;
      ring.position.set(f.x, onSurface ? 0.3 : y, f.z);
      ring.scale.setScalar(0.3 + ping * 3.2);
      if (onSurface) ring.rotation.set(-Math.PI / 2, 0, 0);
      else ring.quaternion.copy(state.camera.quaternion);
      ringMats[i].opacity = (1 - ping) * 0.7;

      if (light) {
        light.position.set(f.x, y + (onSurface && !camUnder ? 0.6 : 0), f.z);
        light.intensity = 9 * fade;
      }
    }
  });

  return (
    <group>
      {Array.from({ length: POOL }, (_, i) => (
        <group key={i}>
          <mesh ref={(m) => void (cores.current[i] = m)} material={coreMats[i]} visible={false} renderOrder={3}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
          <sprite ref={(s) => void (halos.current[i] = s)} material={haloMats[i]} visible={false} renderOrder={3} />
          <mesh ref={(m) => void (rings.current[i] = m)} material={ringMats[i]} visible={false} renderOrder={3}>
            <ringGeometry args={[0.92, 1, 48]} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: LIGHTS }, (_, i) => (
        <pointLight
          key={i}
          ref={(l) => void (lights.current[i] = l)}
          color={C.amber}
          intensity={0}
          distance={7}
          decay={1.5}
        />
      ))}
    </group>
  );
}
