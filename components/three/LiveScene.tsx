'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import type { Product } from '@/lib/types';
import { ProductModel } from './models';
import { MODEL_POSES } from './StageCanvas';

const FOV = 34;
const HALF_FOV = THREE.MathUtils.degToRad(FOV / 2);
const CAM_Z = 10;
const POINTER_RADIUS = 0.42;

export type LiveMode = 'scare' | 'lure';

export interface LiveSceneProps {
  items: Product[];
  still: boolean;
  compact: boolean;
  active: boolean;
  mode: LiveMode;
  selected: string | null;
  hovered: string | null;
  caught: string[];
  onHover: (slug: string | null) => void;
  onCatch: (slug: string) => void;
}

interface LivePointer {
  x: number;
  y: number;
  inside: boolean;
}

interface PointerHolder {
  current: LivePointer;
}

interface TimeHolder {
  current: number;
}

interface Seed {
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  px: number;
  py: number;
  z0: number;
  zAmp: number;
  fz: number;
  pz: number;
  phase: number;
  wobble: number;
  size: number;
}

/** Model max-dimension as a fraction of the visible half-screen (min of half-width / half-height). */
const SIZE_BY_INDEX = [0.34, 0.38, 0.33, 0.29, 0.3, 0.4, 0.62, 0.27];

/** Deterministic static layout for prefers-reduced-motion: [nx, ny]. */
const STILL_POS: Array<[number, number]> = [
  [-0.5, 0.12],
  [0.06, 0.3],
  [0.56, 0.12],
  [-0.58, -0.4],
  [0.16, -0.46],
  [-0.02, -0.06],
  [0.44, -0.32],
  [-0.24, -0.18],
];
const STILL_Z = [0.2, -0.9, -0.3, 0.1, -0.7, 0.4, -0.4, -1.2];
const STILL_HEADING = [-0.18, -0.32, 0.22, -0.34, -0.12, 0.1, -0.5, -0.26];

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSeed(slug: string, index: number): Seed {
  const rand = mulberry32(hashString(slug) ^ 0x9e3779b9);
  const dirX = index % 2 === 0 ? 1 : -1;
  const dirY = index % 3 === 0 ? -1 : 1;
  return {
    ax: 0.6 + rand() * 0.24,
    ay: 0.5 + rand() * 0.26,
    fx: (0.3 + rand() * 0.24) * dirX,
    fy: (0.34 + rand() * 0.24) * dirY,
    px: rand() * Math.PI * 2,
    py: rand() * Math.PI * 2,
    z0: -0.95 + rand() * 1.25,
    zAmp: 0.42 + rand() * 0.46,
    fz: 0.18 + rand() * 0.22,
    pz: rand() * Math.PI * 2,
    phase: rand() * 10,
    wobble: rand() * Math.PI * 2,
    size: SIZE_BY_INDEX[index] ?? 0.34,
  };
}

function sampleMotion(seed: Seed, t: number) {
  const tx = seed.fx * t + seed.px;
  const ty = seed.fy * t + seed.py;
  const nx = seed.ax * Math.sin(tx) + 0.07 * Math.sin(ty * 1.7 + seed.wobble);
  const ny = seed.ay * Math.sin(ty) + 0.06 * Math.cos(tx * 1.3 - seed.wobble);
  const vx = seed.ax * seed.fx * Math.cos(tx) + 0.07 * seed.fy * 1.7 * Math.cos(ty * 1.7 + seed.wobble);
  const vy = seed.ay * seed.fy * Math.cos(ty) - 0.06 * seed.fx * 1.3 * Math.sin(tx * 1.3 - seed.wobble);
  return { nx, ny, vx, vy };
}

/* ------------------------------------------------------------------ */
/*  Shared scene plumbing                                              */
/* ------------------------------------------------------------------ */

function PointerBridge({ holder }: { holder: PointerHolder }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const inside = x >= -1.04 && x <= 1.04 && y >= -1.04 && y <= 1.04;
      holder.current.x = x;
      holder.current.y = y;
      holder.current.inside = inside;
    };
    const onRelease = (e: PointerEvent) => {
      if (e.pointerType === 'touch') holder.current.inside = false;
    };
    const onLeaveDoc = () => {
      holder.current.inside = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onRelease, { passive: true });
    window.addEventListener('pointercancel', onRelease, { passive: true });
    document.addEventListener('pointerleave', onLeaveDoc);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      document.removeEventListener('pointerleave', onLeaveDoc);
    };
  }, [gl, holder]);
  return null;
}

function SceneClock({ timeRef, still }: { timeRef: TimeHolder; still: boolean }) {
  useFrame((_, delta) => {
    if (still) return;
    timeRef.current += Math.min(delta, 0.05);
  });
  return null;
}

function CameraDrift({ holder, still }: { holder: PointerHolder; still: boolean }) {
  const camera = useThree((s) => s.camera);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const tx = still ? 0 : holder.current.x * 0.5;
    const ty = still ? 0 : holder.current.y * 0.32;
    camera.position.set(
      THREE.MathUtils.damp(camera.position.x, tx, 2.4, dt),
      THREE.MathUtils.damp(camera.position.y, ty, 2.4, dt),
      CAM_Z,
    );
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function LiveLights() {
  return (
    <>
      <ambientLight intensity={0.38} />
      <directionalLight position={[5, 7, 8]} intensity={2.3} />
      <directionalLight position={[-7, 2.5, 4]} intensity={1.2} color="#9fdbc9" />
      <directionalLight position={[1, -4, 6]} intensity={0.55} color="#ffd9c2" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#fff6e9" position={[0, 6, -2]} rotation={[Math.PI / 2, 0, 0]} scale={[11, 3.4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffe0c2" position={[-7, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[7, 6, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#bfe9ff" position={[7, 1, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[7, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ff7a45" position={[0, 1.5, -7]} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#9fdbc9" position={[0, -5, 4]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 6, 1]} />
        <Lightformer form="ring" intensity={2.4} color="#ffffff" position={[3, 4, 4]} scale={2.4} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Full-screen sonar beacons                                          */
/* ------------------------------------------------------------------ */

const BEACONS: Array<[number, number, number, number]> = [
  [-3.4, -1.7, -3.6, 0],
  [3.3, 0.8, -3.9, 0.31],
  [0.2, -2.7, -3.2, 0.62],
];

function SonarBeacons({ still, time, compact }: { still: boolean; time: TimeHolder; compact: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const list = compact ? BEACONS.slice(0, 2) : BEACONS;

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const t = time.current;
    g.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const offset = BEACONS[i]?.[3] ?? 0;
      const local = still ? 0.12 + offset * 0.7 : (t * 0.16 + offset) % 1;
      const s = 0.6 + local * 6.2;
      mesh.scale.setScalar(s);
      mat.opacity = (1 - local) * (1 - local) * 0.42;
    });
  });

  return (
    <group ref={group}>
      {list.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} scale={0.6}>
          <ringGeometry args={[0.975, 1, 96]} />
          <meshBasicMaterial
            color={i === 1 ? '#ff8a5c' : '#9fdbc9'}
            transparent
            opacity={0.2}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating plankton / bubbles                                        */
/* ------------------------------------------------------------------ */

const PLANKTON_VERTEX = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float sway = uTime * (0.16 + aSeed * 0.22) + aSeed * 6.2831;
    p.x += sin(sway) * 0.45;
    p.y = mod(p.y + uTime * (0.12 + aSeed * 0.2) + 6.0, 12.0) - 6.0;
    p.z += cos(sway * 0.7) * 0.3;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (3.0 + aSeed * 11.0) * (9.0 / max(1.0, -mv.z));
    vAlpha = 0.2 + 0.62 * (0.5 + 0.5 * sin(uTime * 0.9 + aSeed * 23.0));
  }
`;

const PLANKTON_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = pow(smoothstep(0.5, 0.0, d), 2.4) * vAlpha;
    gl_FragColor = vec4(uColor, a);
  }
`;

function Plankton({ count, still, time }: { count: number; still: boolean; time: TimeHolder }) {
  const material = useRef<THREE.ShaderMaterial>(null!);
  const geometry = useMemo(() => {
    const rand = mulberry32(90210);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 22;
      positions[i * 3 + 1] = (rand() - 0.5) * 12;
      positions[i * 3 + 2] = -3.2 + rand() * 7;
      seeds[i] = rand();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color('#a9e6d6') } }),
    [],
  );

  useFrame(() => {
    const mat = material.current;
    if (!mat) return;
    mat.uniforms.uTime.value = still ? 0.8 : time.current;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={PLANKTON_VERTEX}
        fragmentShader={PLANKTON_FRAGMENT}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/*  One swimming model                                                 */
/* ------------------------------------------------------------------ */

function LiveModel({
  product,
  index,
  seed,
  still,
  compact,
  pointer,
  time,
  mode,
  hovered,
  selected,
  caught,
  onHover,
  onCatch,
}: {
  product: Product;
  index: number;
  seed: Seed;
  still: boolean;
  compact: boolean;
  pointer: PointerHolder;
  time: TimeHolder;
  mode: LiveMode;
  hovered: boolean;
  selected: boolean;
  caught: boolean;
  onHover: (slug: string | null) => void;
  onCatch: (slug: string) => void;
}) {
  const { size } = useThree();
  const aspect = Math.max(0.35, size.width / Math.max(1, size.height));

  const root = useRef<THREE.Group>(null!);
  const sizer = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null!);

  const [fit, setFit] = useState({ scale: 1, x: 0, y: 0, z: 0 });
  const punch = useRef(1);
  const flip = useRef(0);

  const pose = MODEL_POSES[product.model.type].a;
  const colorway = product.colorways[0];
  const [stillNx, stillNy] = STILL_POS[index] ?? [0, 0];
  const stillZ = STILL_Z[index] ?? 0;
  const stillHeading = STILL_HEADING[index] ?? 0;

  const qHeading = useMemo(() => new THREE.Quaternion(), []);
  const qFlip = useMemo(() => new THREE.Quaternion(), []);
  const axisX = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const axisZ = useMemo(() => new THREE.Vector3(0, 0, 1), []);

  useLayoutEffect(() => {
    const s = sizer.current;
    const i = inner.current;
    if (!s || !i) return;
    s.position.set(0, 0, 0);
    s.scale.setScalar(1);
    s.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(i);
    if (box.isEmpty()) return;
    const dims = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(dims.x, dims.y, dims.z, 0.001);
    setFit({ scale: 1 / maxDim, x: -center.x / maxDim, y: -center.y / maxDim, z: -center.z / maxDim });
  }, [product.slug]);

  useFrame((_, delta) => {
    const r = root.current;
    if (!r) return;
    const dt = Math.min(delta, 0.05);

    let nx: number;
    let ny: number;
    let z: number;
    let heading: number;

    if (still) {
      nx = stillNx;
      ny = stillNy;
      z = stillZ;
      heading = stillHeading;
    } else {
      const t = time.current + seed.phase;
      const m = sampleMotion(seed, t);
      nx = m.nx;
      ny = m.ny;
      z = seed.z0 + seed.zAmp * Math.sin(seed.fz * t + seed.pz);

      // Cursor influence: scare = flee from the pointer, lure = drift toward it.
      const p = pointer.current;
      if (p.inside) {
        const ddx = (nx - p.x) * aspect;
        const ddy = ny - p.y;
        const dist = Math.hypot(ddx, ddy);
        if (dist < POINTER_RADIUS) {
          const k = Math.pow(1 - dist / POINTER_RADIUS, 2);
          const dirX = dist > 0.035 ? ddx / dist : Math.cos(seed.wobble);
          const dirY = dist > 0.035 ? ddy / dist : Math.sin(seed.wobble);
          const sign = mode === 'scare' ? 1 : -1;
          let strength = (mode === 'scare' ? 0.4 : 0.3) * k;
          if (mode === 'lure') strength *= Math.min(1, dist / 0.1);
          nx += (dirX * sign * strength) / aspect;
          ny += dirY * sign * strength;
        }
      }

      nx = THREE.MathUtils.clamp(nx, -0.9, 0.9);
      ny = THREE.MathUtils.clamp(ny, -0.86, 0.86);

      const halfH = Math.tan(HALF_FOV) * (CAM_Z - z);
      const halfW = halfH * aspect;
      heading = Math.atan2(m.vy * halfH, m.vx * halfW);
    }

    const halfH = Math.tan(HALF_FOV) * (CAM_Z - z);
    const halfW = halfH * aspect;
    const minHalf = Math.min(halfW, halfH);
    const diameter = seed.size * minHalf * (compact ? 0.9 : 1);

    const targetPunch = hovered || selected ? 1.14 : caught ? 1.05 : 1;
    punch.current = THREE.MathUtils.damp(punch.current, targetPunch, 7, dt);

    r.position.set(nx * halfW, ny * halfH, z);
    r.scale.setScalar(diameter * punch.current);

    if (still) {
      qHeading.setFromAxisAngle(axisZ, heading);
      r.quaternion.copy(qHeading);
    } else {
      const mis = Math.min(1, Math.max(0, (Math.sin(heading) ** 2) / 0.18));
      const facingLeft = heading > Math.PI / 2 || heading < -Math.PI / 2;
      flip.current = THREE.MathUtils.damp(flip.current, facingLeft ? 1 : 0, 6, dt);
      qHeading.setFromAxisAngle(axisZ, heading);
      qFlip.setFromAxisAngle(axisX, Math.PI * flip.current * mis);
      r.quaternion.copy(qHeading).multiply(qFlip);
    }

    const mat = ringMat.current;
    const mesh = ring.current;
    if (mat && mesh) {
      const target = selected ? 0.95 : hovered ? 0.8 : caught ? 0.32 : 0;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, target, 8, dt);
      mat.color.set(selected || hovered ? '#9fdbc9' : '#ff5a2a');
      const pulse = selected || hovered ? 1 + 0.045 * Math.sin(time.current * 5 + index * 1.3) : 1;
      mesh.scale.setScalar(0.62 * pulse);
      mesh.visible = mat.opacity > 0.01;
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(product.slug);
  };
  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
  };
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onCatch(product.slug);
  };

  return (
    <group ref={root}>
      <group ref={sizer} scale={fit.scale} position={[fit.x, fit.y, fit.z]}>
        <group ref={inner} rotation={pose.rotation}>
          <ProductModel model={product.model} colors={colorway} />
        </group>
      </group>

      {/* Invisible hit sphere — the only raycast target for this model. */}
      <mesh scale={0.58} onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {/* Sonar ping ring around hovered / caught models. */}
      <mesh ref={ring} visible={false} renderOrder={3} scale={0.62}>
        <ringGeometry args={[0.965, 1, 72]} />
        <meshBasicMaterial
          ref={ringMat}
          color="#9fdbc9"
          transparent
          opacity={0}
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Scene root                                                         */
/* ------------------------------------------------------------------ */

export function LiveScene({
  items,
  still,
  compact,
  active,
  mode,
  selected,
  hovered,
  caught,
  onHover,
  onCatch,
}: LiveSceneProps) {
  const pointer = useRef<LivePointer>({ x: 0, y: 0, inside: false });
  const time = useRef(0);
  const seeds = useMemo(() => items.map((p, i) => makeSeed(p.slug, i)), [items]);
  const caughtSet = useMemo(() => new Set(caught), [caught]);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, compact ? 1.4 : 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 0, CAM_Z] }}
      style={{ touchAction: 'pan-y', cursor: hovered ? 'pointer' : 'crosshair' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
      }}
    >
      <SceneClock timeRef={time} still={still} />
      <PointerBridge holder={pointer} />
      <CameraDrift holder={pointer} still={still} />
      <LiveLights />
      <SonarBeacons still={still} time={time} compact={compact} />
      <Plankton count={compact ? 110 : 220} still={still} time={time} />
      {items.map((product, i) => (
        <LiveModel
          key={product.slug}
          product={product}
          index={i}
          seed={seeds[i]}
          still={still}
          compact={compact}
          pointer={pointer}
          time={time}
          mode={mode}
          hovered={hovered === product.slug}
          selected={selected === product.slug}
          caught={caughtSet.has(product.slug)}
          onHover={onHover}
          onCatch={onCatch}
        />
      ))}
    </Canvas>
  );
}
