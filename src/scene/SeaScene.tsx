import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { addFlare, isMobile, pointer, sectionProgress } from '../state';
import { Fish } from './Fish';
import { Flares } from './Flares';
import { Lighthouse } from './Lighthouse';
import { C } from './palette';
import { Sky } from './Sky';
import { MarineSnow, Seabed, Water } from './Water';

type Shot = { pos: [number, number, number]; look: [number, number, number] };

/** One camera shot per [data-scene] section, in page order. */
const SHOTS: Shot[] = [
  { pos: [9, 4.6, 19], look: [-3.2, 5.2, 0] }, // hero: lighthouse on the right, above water
  { pos: [4, -2.6, 13], look: [-1, -4.2, 0] }, // problem: just under the surface
  { pos: [-4, -5.5, 10], look: [1.5, -5.8, -2] }, // how it works: in the school
  { pos: [5, -8.2, 7], look: [-1, -8, -4] }, // rules: deeper
  { pos: [11, -6.5, 7], look: [14, -0.4, -3] }, // download: looking up at the surface, away from the rock
  { pos: [-5, -7, 8], look: [0, -6.5, -1] }, // makers
  { pos: [3, -2.2, 12], look: [0, -1.5, 0] }, // competition: rising
  { pos: [-11, 3.2, 21], look: [1.5, 5.6, 0] }, // footer: back above water
];

const smooth = (t: number) => t * t * (3 - 2 * t);

function CameraRig({ reduced, under }: { reduced: boolean; under: { value: number } }) {
  const { camera, scene, size } = useThree();
  const current = useRef(0);
  const demoArmed = useRef(true);
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      fogAbove: new THREE.Color(C.fogAbove),
      fogBelow: new THREE.Color(C.fogBelow),
      fog: new THREE.Color(),
    }),
    [],
  );

  useLayoutEffect(() => {
    scene.fog = new THREE.FogExp2(C.fogAbove, 0.016);
    scene.background = new THREE.Color(C.fogAbove);
  }, [scene]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = sectionProgress();
    // Reduced motion: cut between shots instead of flying.
    current.current = reduced ? Math.round(target) : current.current + (target - current.current) * (1 - Math.exp(-dt * 3.5));

    const last = SHOTS.length - 1;
    const p = Math.min(Math.max(current.current, 0), last);
    const i = Math.min(Math.floor(p), last - 1);
    const f = smooth(p - i);
    const A = SHOTS[i];
    const B = SHOTS[i + 1];
    tmp.pos.lerpVectors(tmp.a.fromArray(A.pos), tmp.b.fromArray(B.pos), f);
    tmp.look.lerpVectors(tmp.a.fromArray(A.look), tmp.b.fromArray(B.look), f);

    // Portrait screens: step back and centre the subject, since text sits above it.
    const portrait = size.width < size.height;
    if (portrait) {
      tmp.pos.z += tmp.pos.y > 0 ? 12 : 3.5;
      tmp.pos.x *= 0.5;
      tmp.look.x *= 0.1;
      tmp.look.y += tmp.pos.y > 0 ? 5.5 : 1.5;
    }

    if (!reduced) {
      tmp.pos.x += pointer.x * 0.5;
      tmp.pos.y += pointer.y * 0.3;
    }

    // Never sit exactly on the water line: it would slice the view in half.
    if (Math.abs(tmp.pos.y) < 0.12) tmp.pos.y = tmp.pos.y < 0 ? -0.12 : 0.12;

    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.look);

    // Reaching "How it works" sends one demo Flare (not counted), to the left of the text.
    if (!portrait && !isMobile && Math.abs(target - 2) < 0.2 && Math.abs(current.current - 2) < 0.3 && demoArmed.current) {
      demoArmed.current = false;
      camera.getWorldDirection(tmp.a);
      tmp.b.crossVectors(tmp.a, camera.up).normalize(); // camera right
      tmp.a.multiplyScalar(8).add(camera.position).addScaledVector(tmp.b, -3.2);
      addFlare(tmp.a.x, Math.min(tmp.a.y, -1.2), tmp.a.z, _state.clock.elapsedTime, false);
    } else if (Math.abs(target - 2) > 0.8) {
      demoArmed.current = true;
    }

    // Above or under the sea: blend fog and background.
    const u = THREE.MathUtils.smoothstep(-camera.position.y, -0.3, 0.3);
    under.value = u;
    tmp.fog.lerpColors(tmp.fogAbove, tmp.fogBelow, u);
    const fog = scene.fog as THREE.FogExp2;
    fog.color.copy(tmp.fog);
    fog.density = THREE.MathUtils.lerp(0.016, 0.048, u);
    (scene.background as THREE.Color).copy(tmp.fog);
  });

  return null;
}

export default function SeaScene({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  // Phones: no fish school, no Flares, fewer particles and pixels. Desktop is unchanged.
  const small = isMobile;
  const under = useMemo(() => ({ value: 0 }), []);

  return (
    <Canvas
      className="sea"
      dpr={[1, small ? 1.25 : 1.75]}
      gl={{ antialias: !small, powerPreference: 'high-performance' }}
      camera={{ fov: 42, near: 0.1, far: 420, position: SHOTS[0].pos }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady();
      }}
      aria-hidden="true"
    >
      <CameraRig reduced={reduced} under={under} />
      <hemisphereLight args={['#33557f', '#03121f', 0.55]} />
      {/* moonlight from behind, and a cool fill from the viewer's side so the tower reads white */}
      <directionalLight position={[-19, 41, -117]} intensity={1.2} color="#cfdcff" />
      <directionalLight position={[24, 16, 40]} intensity={0.8} color="#a9c1ea" />
      <Sky />
      <Lighthouse />
      <Water segments={small ? 60 : 140} />
      <Seabed />
      {!small && <Fish count={150} reduced={reduced} />}
      {!small && <Flares />}
      <MarineSnow count={small ? 120 : 480} under={under} />
    </Canvas>
  );
}
