'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import type { Colorway } from '@/lib/types';
import {
  makeCoilGeometry,
  makeFinGeometry,
  makeFishBodyGeometry,
  makeHookGeometry,
  makeLathe,
  makePaddleGeometry,
  makeSoftBodyGeometry,
  makeSpoonGeometry,
  makeTailGeometry,
  makeTube,
  type Vec3,
} from './geometry';
import { AccentRing, Chrome, FishEye, MATERIALS, Paint, TrebleHook, paletteOf } from './shared';
import { braidTexture, flakeTexture, scaleTexture } from './textures';

/* ------------------------------------------------------------------ */
/*  Hard baits                                                         */
/* ------------------------------------------------------------------ */

interface CrankVariant {
  length: number;
  height: number;
  width: number;
  power: number;
  fullness: number;
  tailScale: number;
  finScale: number;
  scale: number;
  hookScale: number;
  eye: { xf: number; yf: number; r: number };
  lip: { w: number; h: number; d: number; rot: number };
}

const CRANK_VARIANTS: Record<string, CrankVariant> = {
  shad: {
    length: 2.35,
    height: 1.42,
    width: 0.82,
    power: 0.55,
    fullness: 0.16,
    tailScale: 0.86,
    finScale: 0.5,
    scale: 0.95,
    hookScale: 0.58,
    eye: { xf: 0.285, yf: 0.13, r: 0.145 },
    lip: { w: 0.85, h: 0.085, d: 0.34, rot: -0.58 },
  },
  minnow: {
    length: 2.72,
    height: 0.98,
    width: 0.62,
    power: 0.6,
    fullness: 0.2,
    tailScale: 0.68,
    finScale: 0.38,
    scale: 0.88,
    hookScale: 0.5,
    eye: { xf: 0.3, yf: 0.1, r: 0.1 },
    lip: { w: 0.82, h: 0.075, d: 0.27, rot: -0.64 },
  },
  crank: {
    length: 1.85,
    height: 1.42,
    width: 0.98,
    power: 0.5,
    fullness: 0.1,
    tailScale: 0.8,
    finScale: 0.46,
    scale: 1.04,
    hookScale: 0.6,
    eye: { xf: 0.265, yf: 0.15, r: 0.15 },
    lip: { w: 0.7, h: 0.11, d: 0.5, rot: -0.31 },
  },
  micro: {
    length: 1.95,
    height: 0.95,
    width: 0.56,
    power: 0.62,
    fullness: 0.12,
    tailScale: 0.54,
    finScale: 0.34,
    scale: 1.04,
    hookScale: 0.46,
    eye: { xf: 0.28, yf: 0.11, r: 0.095 },
    lip: { w: 0.5, h: 0.06, d: 0.22, rot: -0.62 },
  },
};

export function CrankbaitModel({
  variant = 'shad',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const v = CRANK_VARIANTS[variant] ?? CRANK_VARIANTS.shad;
  const p = paletteOf(colors);
  const scaleMap = useMemo(() => scaleTexture(2.4, 3), []);
  const flakeMap = useMemo(() => flakeTexture(5, 5), []);

  const bodyGeo = useMemo(
    () =>
      makeFishBodyGeometry({
        length: v.length,
        height: v.height,
        width: v.width,
        power: v.power,
        fullness: v.fullness,
        colors: p,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [variant, p.body, p.back, p.belly, p.stripe],
  );
  const tailGeo = useMemo(() => makeTailGeometry(v.tailScale), [v.tailScale]);
  const finGeo = useMemo(() => makeFinGeometry(0.5, 0.05), []);

  const lipX = v.length / 2 - 0.3 + (v.lip.w / 2) * Math.cos(v.lip.rot);
  const lipY = -v.height * 0.15 + (v.lip.w / 2) * Math.sin(v.lip.rot);
  const eyeX = v.length * v.eye.xf;
  const eyeY = v.height * v.eye.yf;
  const tEye = eyeX / v.length + 0.5;
  const radialEye =
    (v.width / 2) * Math.pow(Math.sin(Math.PI * tEye), v.power) * (1 - v.fullness * Math.cos(Math.PI * tEye));
  const eyeZ = radialEye * 0.9;
  const tailColor = p.stripe || p.accent;
  const bellyHookY = -v.height * 0.5 + 0.02;
  const tailHookX = -v.length / 2 + 0.2;
  const tailHookY = -v.height * 0.16;

  return (
    <group scale={v.scale}>
      <mesh geometry={bodyGeo} castShadow>
        <meshPhysicalMaterial
          vertexColors
          bumpMap={scaleMap ?? undefined}
          bumpScale={0.045}
          roughnessMap={flakeMap ?? undefined}
          roughness={0.32}
          metalness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.4}
          specularIntensity={1}
        />
      </mesh>

      {/* Tail fin */}
      <mesh geometry={tailGeo} position={[-v.length / 2 + 0.07, 0.02, 0]} castShadow>
        <meshPhysicalMaterial
          color={tailColor}
          roughness={0.34}
          metalness={0.1}
          clearcoat={0.65}
          clearcoatRoughness={0.18}
          sheen={0.35}
          sheenColor={tailColor}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Dorsal fin */}
      <mesh
        geometry={finGeo}
        position={[-v.length * 0.16, v.height * 0.47, 0]}
        scale={[1, 1, 1]}
        rotation={[0, 0, 0.05]}
      >
        <meshPhysicalMaterial
          color={tailColor}
          roughness={0.38}
          clearcoat={0.55}
          clearcoatRoughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Pectoral fins */}
      {([1, -1] as const).map((side) => (
        <mesh
          key={side}
          position={[v.length * 0.18, -v.height * 0.06, side * v.width * 0.39]}
          rotation={[0.25 * side, 0, -0.55]}
          scale={[0.32, 0.055, 0.12]}
        >
          <sphereGeometry args={[1, 18, 12]} />
          <meshPhysicalMaterial
            color={p.accent}
            roughness={0.32}
            clearcoat={0.6}
            clearcoatRoughness={0.16}
            transparent
            opacity={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Gill arcs */}
      {([1, -1] as const).map((side) => (
        <mesh
          key={`gill-${side}`}
          position={[eyeX - 0.22, -0.05, side * radialEye * 0.85]}
          rotation={[0, 0, -0.22]}
        >
          <torusGeometry args={[v.height * 0.25, 0.016, 8, 24, Math.PI * 1.25]} />
          <meshStandardMaterial color={p.back} roughness={0.4} />
        </mesh>
      ))}

      <FishEye position={[eyeX, eyeY, eyeZ]} radius={v.eye.r} side={1} />
      <FishEye position={[eyeX, eyeY, eyeZ]} radius={v.eye.r} side={-1} />

      {/* Diving lip */}
      <RoundedBox
        args={[v.lip.w, v.lip.h, v.lip.d]}
        radius={Math.min(0.035, v.lip.h * 0.4)}
        smoothness={3}
        position={[lipX, lipY, 0]}
        rotation={[0, 0, v.lip.rot]}
      >
        <meshPhysicalMaterial
          color={p.lip}
          transparent
          opacity={0.5}
          roughness={0.04}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.03}
          ior={1.5}
          envMapIntensity={1.5}
        />
      </RoundedBox>

      {/* Line tie */}
      <mesh position={[v.length / 2 + 0.04, v.height * 0.11, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.085, 0.025, 12, 26]} />
        <Chrome color="#c6d2ce" roughness={0.14} />
      </mesh>

      <TrebleHook position={[v.length * 0.02, bellyHookY, 0]} scale={v.hookScale} />
      <TrebleHook position={[tailHookX, tailHookY, 0]} scale={v.hookScale * 0.94} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Soft plastics                                                      */
/* ------------------------------------------------------------------ */

export function SoftModel({
  variant = 'shad',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const isShad = variant !== 'slug';
  const dims = isShad
    ? { length: 2.62, height: 1.12, width: 0.82, power: 0.66, ribs: 7, scale: 0.96 }
    : { length: 2.95, height: 0.84, width: 0.66, power: 0.68, ribs: 0, scale: 0.9 };

  const bodyGeo = useMemo(
    () =>
      makeSoftBodyGeometry({
        length: dims.length,
        height: dims.height,
        width: dims.width,
        power: dims.power,
        fullness: 0.04,
        ribs: dims.ribs,
        colors: { ...p, stripe: undefined },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [variant, p.body, p.back, p.belly],
  );
  const paddleGeo = useMemo(() => makePaddleGeometry(0.88, 0.09), []);
  const ribbonGeo = useMemo(
    () =>
      makeTube(
        [
          [0, 0, 0],
          [-0.3, 0.03, 0.03],
          [-0.68, 0.19, 0.08],
          [-0.98, 0.42, 0.07],
          [-1.22, 0.54, 0.02],
          [-1.44, 0.45, -0.03],
        ],
        0.23,
        48,
        12,
      ),
    [],
  );

  const eyeX = dims.length * 0.31;
  const tEye = eyeX / dims.length + 0.5;
  const radialEye =
    (dims.width / 2) * Math.pow(Math.sin(Math.PI * tEye), dims.power) * (1 - 0.04 * Math.cos(Math.PI * tEye));
  const tailColor = p.accent;
  const wobble = colors.back ?? p.body;
  const skinMap = useMemo(() => scaleTexture(2, 2.4), []);

  return (
    <group scale={dims.scale}>
      <mesh geometry={bodyGeo} castShadow>
        <meshPhysicalMaterial
          vertexColors
          bumpMap={skinMap ?? undefined}
          bumpScale={0.016}
          roughness={0.5}
          metalness={0.02}
          clearcoat={0.36}
          clearcoatRoughness={0.3}
          sheen={0.5}
          sheenRoughness={0.5}
          sheenColor={tailColor}
        />
      </mesh>

      {isShad ? (
        <>
          <mesh geometry={paddleGeo} position={[-dims.length / 2 + 0.1, 0, 0]} rotation={[0, 0, -0.07]} castShadow>
            <meshPhysicalMaterial
              color={tailColor}
              roughness={0.36}
              metalness={0.03}
              clearcoat={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
          <FishEye position={[eyeX, dims.height * 0.14, radialEye * 0.92]} radius={0.09} side={1} iris="#d8a744" />
          <FishEye position={[eyeX, dims.height * 0.14, radialEye * 0.92]} radius={0.09} side={-1} iris="#d8a744" />
        </>
      ) : (
        <>
          <mesh
            geometry={ribbonGeo}
            position={[-dims.length / 2 + 0.1, 0, 0]}
            scale={[1, 1, 0.2]}
            castShadow
          >
            <meshPhysicalMaterial
              color={tailColor}
              roughness={0.42}
              clearcoat={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          <FishEye position={[eyeX, 0.06, radialEye * 0.95]} radius={0.06} side={1} iris="#c7a052" />
          <FishEye position={[eyeX, 0.06, radialEye * 0.95]} radius={0.06} side={-1} iris="#c7a052" />
        </>
      )}

      {/* subtle dorsal ridge highlight */}
      <mesh position={[-dims.length * 0.08, dims.height * 0.46, 0]} rotation={[0, 0, 0.04]} scale={[2.6, 0.12, 0.28]}>
        <sphereGeometry args={[0.22, 20, 12]} />
        <meshStandardMaterial color={wobble} roughness={0.5} transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Metal spoons & spinners                                            */
/* ------------------------------------------------------------------ */

export function SpoonModel({
  variant = 'classic',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const bladeGeo = useMemo(
    () =>
      makeSpoonGeometry({
        length: 3.02,
        width: 1.42,
        bend: 0.34,
        twist: 0.3,
        cup: 0.3,
        skew: 0.24,
        bands: variant === 'classic' ? 3 : 0,
        colors: {
          body: p.body,
          back: p.back,
          belly: p.belly,
          stripe: p.stripe,
          accent: p.accent,
        },
      }),
    [variant, p.body, p.back, p.belly, p.stripe, p.accent],
  );

  return (
    <group scale={0.98}>
      <mesh geometry={bladeGeo} castShadow>
        <meshPhysicalMaterial
          vertexColors
          metalness={0.96}
          roughness={0.17}
          clearcoat={0.45}
          clearcoatRoughness={0.08}
          side={THREE.DoubleSide}
          envMapIntensity={1.9}
        />
      </mesh>
      <mesh position={[0, 1.53, -0.04]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.12, 0.03, 12, 26]} />
        <Chrome color="#c6d2ce" roughness={0.14} />
      </mesh>
      <mesh position={[0, 1.31, -0.03]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.105, 0.026, 10, 22]} />
        <meshStandardMaterial color={p.accent} metalness={0.6} roughness={0.35} />
      </mesh>
      <TrebleHook position={[0, -1.59, 0.02]} scale={0.64} />
    </group>
  );
}

export function SpinnerModel({
  variant = 'classic',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const bladeGeo = useMemo(
    () =>
      makeSpoonGeometry({
        length: variant === 'heavy' ? 1.62 : 1.86,
        width: variant === 'heavy' ? 0.8 : 0.98,
        bend: 0.26,
        twist: 0.42,
        cup: 0.34,
        skew: 0.12,
        colors: { body: p.body, back: p.back, belly: p.belly, stripe: p.stripe, accent: p.accent },
      }),
    [variant, p.body, p.back, p.belly, p.stripe, p.accent],
  );
  const bodyGeo = useMemo(
    () =>
      makeLathe(
        [
          [0.02, -0.56],
          [0.24, -0.49],
          [0.37, -0.27],
          [0.4, 0.04],
          [0.31, 0.3],
          [0.15, 0.46],
          [0.05, 0.52],
        ],
        40,
      ),
    [],
  );
  const skirtColors = [p.accent, p.stripe, p.detail, p.accent, p.stripe, p.accent, p.detail, p.stripe];

  return (
    <group scale={0.92}>
      {/* wire shaft */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 3.3, 14]} />
        <Chrome color="#c6d2ce" roughness={0.14} />
      </mesh>
      {/* top loop */}
      <mesh position={[0, 1.55, 0]}>
        <torusGeometry args={[0.16, 0.036, 12, 30]} />
        <Chrome color="#c6d2ce" roughness={0.14} />
      </mesh>

      {/* beads */}
      <mesh position={[0, 0.46, 0]}>
        <sphereGeometry args={[0.115, 20, 16]} />
        <meshStandardMaterial color={p.accent} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <sphereGeometry args={[0.09, 20, 16]} />
        <meshStandardMaterial {...MATERIALS.brass} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.08, 20, 16]} />
        <meshStandardMaterial color={p.detail} metalness={0.5} roughness={0.35} />
      </mesh>

      {/* weighted body */}
      <mesh geometry={bodyGeo} position={[0, -0.42, 0]} scale={[1, 1, 0.86]} castShadow>
        <meshStandardMaterial color={MATERIALS.brass.color} metalness={0.62} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.39, 0.035, 10, 32]} />
        <meshStandardMaterial color={p.accent} metalness={0.5} roughness={0.32} />
      </mesh>

      {/* rotating blade */}
      <group position={[0.04, 0.98, 0.02]} rotation={[0.28, 0.5, -0.24]}>
        <mesh geometry={bladeGeo} position={[0.44, -0.88, 0.04]} rotation={[0.15, 0.42, -0.2]} castShadow>
          <meshPhysicalMaterial
            vertexColors
            metalness={0.96}
            roughness={0.16}
            clearcoat={0.45}
            clearcoatRoughness={0.08}
            side={THREE.DoubleSide}
            envMapIntensity={1.9}
          />
        </mesh>
        <mesh position={[0.04, -0.02, 0]}>
          <torusGeometry args={[0.085, 0.028, 10, 22]} />
          <Chrome color="#c6d2ce" roughness={0.14} />
        </mesh>
      </group>

      {/* feather skirt */}
      <group position={[0, -0.96, 0]}>
        {skirtColors.map((color, i) => (
          <group key={i} rotation={[0, (i / skirtColors.length) * Math.PI * 2, 0]}>
            <mesh position={[0.17, -0.29, 0]} rotation={[0, 0, 0.26]}>
              <coneGeometry args={[0.2, 0.76, 14]} />
              <meshPhysicalMaterial
                color={color}
                roughness={0.74}
                metalness={0.02}
                sheen={1}
                sheenRoughness={0.45}
                sheenColor={color}
              />
            </mesh>
          </group>
        ))}
      </group>

      <TrebleHook position={[0, -1.32, 0]} scale={0.62} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Floats                                                             */
/* ------------------------------------------------------------------ */

const FLOAT_PROFILES: Record<string, Array<[number, number]>> = {
  waggler: [
    [0.045, -1.08],
    [0.14, -1.0],
    [0.29, -0.72],
    [0.35, -0.3],
    [0.35, 0.08],
    [0.29, 0.4],
    [0.17, 0.62],
    [0.075, 0.74],
    [0.052, 0.82],
  ],
  stick: [
    [0.04, -1.02],
    [0.11, -0.9],
    [0.23, -0.55],
    [0.28, -0.1],
    [0.27, 0.3],
    [0.2, 0.6],
    [0.105, 0.84],
    [0.052, 0.95],
  ],
};

export function FloatModel({
  variant = 'waggler',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const isStick = variant === 'stick';
  const profile = FLOAT_PROFILES[isStick ? 'stick' : 'waggler'];
  const bodyGeo = useMemo(() => makeLathe(profile, 48), [profile]);
  const antenna = isStick
    ? { bottom: 0.92, top: 2.16, radius: 0.042, bandA: 1.34, bandB: 1.72, bodyBandY: 0.12, bodyRad: 0.276 }
    : { bottom: 0.78, top: 2.02, radius: 0.052, bandA: 1.22, bandB: 1.58, bodyBandY: 0.16, bodyRad: 0.354 };
  const antennaLength = antenna.top - antenna.bottom;
  const keelTop = isStick ? -1.02 : -1.08;
  const keelBottom = -1.86;

  return (
    <group>
      {/* painted body */}
      <mesh geometry={bodyGeo} castShadow>
        <meshPhysicalMaterial
          color={p.body}
          roughness={0.18}
          metalness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.4}
        />
      </mesh>
      {/* contrasting band on the shoulder */}
      <mesh position={[0, antenna.bodyBandY, 0]}>
        <cylinderGeometry args={[antenna.bodyRad, antenna.bodyRad, 0.055, 48]} />
        <meshStandardMaterial color={p.back} roughness={0.35} metalness={0.05} />
      </mesh>
      {/* belly accent sliver */}
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[isStick ? 0.262 : 0.322, isStick ? 0.282 : 0.344, 0.07, 48]} />
        <meshStandardMaterial color={p.belly} roughness={0.3} metalness={0.08} />
      </mesh>

      {/* antenna */}
      <mesh position={[0, antenna.bottom + antennaLength / 2, 0]}>
        <cylinderGeometry args={[antenna.radius, antenna.radius * 1.15, antennaLength, 20]} />
        <meshStandardMaterial color={p.accent} roughness={0.28} metalness={0.1} />
      </mesh>
      <mesh position={[0, antenna.bandA, 0]}>
        <cylinderGeometry args={[antenna.radius * 1.18, antenna.radius * 1.18, 0.16, 20]} />
        <meshStandardMaterial color={p.belly} roughness={0.3} />
      </mesh>
      <mesh position={[0, antenna.bandB, 0]}>
        <cylinderGeometry args={[antenna.radius * 1.18, antenna.radius * 1.18, 0.13, 20]} />
        <meshStandardMaterial color={p.belly} roughness={0.3} />
      </mesh>
      <mesh position={[0, antenna.top + 0.045, 0]}>
        <sphereGeometry args={[antenna.radius * 1.5, 18, 14]} />
        <meshStandardMaterial color={p.accent} roughness={0.25} />
      </mesh>
      {/* antenna collar */}
      <mesh position={[0, antenna.bottom, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.06, 24]} />
        <meshStandardMaterial color={p.back} roughness={0.35} />
      </mesh>

      {/* metal keel */}
      <mesh position={[0, (keelTop + keelBottom) / 2, 0]}>
        <cylinderGeometry args={[0.042, 0.032, Math.abs(keelBottom - keelTop), 16]} />
        <meshStandardMaterial {...MATERIALS.darkSteel} />
      </mesh>
      {[keelTop - 0.15, keelTop - 0.48].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.072, 0.072, 0.075, 20]} />
          <meshStandardMaterial {...MATERIALS.brass} />
        </mesh>
      ))}
      <mesh position={[0, keelBottom + 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.085, 0.026, 10, 24]} />
        <meshStandardMaterial {...MATERIALS.steel} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Feeders                                                            */
/* ------------------------------------------------------------------ */

export function FeederModel({
  variant = 'cage',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const isMethod = variant === 'method';

  const methodGeo = useMemo(
    () =>
      makeLathe(
        [
          [0.02, -0.6],
          [0.78, -0.6],
          [0.87, -0.5],
          [0.86, -0.28],
          [0.76, 0.12],
          [0.54, 0.48],
          [0.26, 0.62],
          [0.02, 0.66],
        ],
        48,
      ),
    [],
  );

  if (isMethod) {
    return (
      <group scale={1.05}>
        <mesh geometry={methodGeo} castShadow>
          <meshPhysicalMaterial color={p.body} metalness={0.72} roughness={0.32} clearcoat={0.7} clearcoatRoughness={0.12} envMapIntensity={1.4} />
        </mesh>
        {/* accent band + ribs */}
        <AccentRing position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} radius={0.815} tube={0.055} color={p.accent} />
        <mesh position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.852, 0.028, 10, 56]} />
          <meshStandardMaterial color={p.back} metalness={0.4} roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.83, 0.022, 10, 56]} />
          <meshStandardMaterial color={p.back} metalness={0.4} roughness={0.45} />
        </mesh>
        {/* groundbait puck */}
        <mesh position={[0, 0.76, 0]} castShadow>
          <cylinderGeometry args={[0.47, 0.5, 0.22, 28]} />
          <meshStandardMaterial {...MATERIALS.groundbait} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.9, 0]} scale={[1, 0.42, 1]}>
          <icosahedronGeometry args={[0.45, 1]} />
          <meshStandardMaterial {...MATERIALS.groundbait} roughness={0.98} flatShading />
        </mesh>
        {/* elastic band holding bait */}
        <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.51, 0.045, 10, 40]} />
          <meshStandardMaterial color={p.accent} roughness={0.55} />
        </mesh>
        {/* swivel */}
        <mesh position={[0, -0.74, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.22, 14]} />
          <meshStandardMaterial {...MATERIALS.darkSteel} />
        </mesh>
        <mesh position={[0, -0.9, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.1, 0.03, 10, 24]} />
          <meshStandardMaterial {...MATERIALS.steel} />
        </mesh>
      </group>
    );
  }

  const ribs = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);
  return (
    <group scale={1.02}>
      {/* lead base */}
      <mesh position={[0, -0.98, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.76, 0.3, 44]} />
        <Paint color={MATERIALS.darkSteel.color} metalness={0.86} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.79, 0]}>
        <cylinderGeometry args={[0.63, 0.63, 0.09, 44]} />
        <meshStandardMaterial color={p.accent} metalness={0.42} roughness={0.42} />
      </mesh>

      {/* groundbait inside */}
      <mesh position={[0, 0.02, 0]} scale={[0.86, 1.08, 0.86]} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial {...MATERIALS.groundbait} roughness={0.98} flatShading />
      </mesh>

      {/* cage frame */}
      {[0.78, 0.06, -0.68].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[i === 0 ? 0.5 : 0.6, 0.055, 14, 48]} />
          <Paint color={p.body} metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      {ribs.map((angle, i) => {
        const rTop = 0.5;
        const rBottom = 0.6;
        const len = Math.hypot(0.78 - -0.68, rBottom - rTop) + 0.05;
        const tilt = Math.atan2(rBottom - rTop, 1.46);
        return (
          <group key={i} rotation={[0, -angle + Math.PI / 2, 0]}>
            <mesh position={[0, 0.05, (rTop + rBottom) / 2]} rotation={[-tilt, 0, 0]}>
              <cylinderGeometry args={[0.036, 0.036, len, 12]} />
              <Paint color={p.body} metalness={0.78} roughness={0.28} />
            </mesh>
          </group>
        );
      })}
      {/* top ring cap */}
      <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.045, 10, 32]} />
        <meshStandardMaterial color={p.accent} metalness={0.42} roughness={0.35} />
      </mesh>

      {/* swivel */}
      <mesh position={[0, -1.22, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.22, 14]} />
        <meshStandardMaterial {...MATERIALS.darkSteel} />
      </mesh>
      <mesh position={[0, -1.38, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.1, 0.03, 10, 24]} />
        <meshStandardMaterial {...MATERIALS.steel} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Line spools                                                        */
/* ------------------------------------------------------------------ */

export function SpoolModel({
  variant = 'braid',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const looseGeo = useMemo(
    () =>
      makeTube(
        [
          [0.84, -0.18, 0.25],
          [1.12, -0.5, 0.65],
          [1.5, -0.82, 0.45],
          [1.62, -1.06, 0.0],
          [1.25, -1.14, -0.4],
          [0.8, -1.05, -0.5],
        ],
        0.038,
        46,
        8,
      ),
    [],
  );
  const isFluoro = variant === 'fluoro';
  const wrapRoughness = isFluoro ? 0.16 : 0.5;
  const weaveMap = useMemo(() => (isFluoro ? null : braidTexture(5, 2.4)), [isFluoro]);

  return (
    <group>
      {/* flanges */}
      {[0.86, -0.86].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0]} castShadow>
            <cylinderGeometry args={[1.1, 1.1, 0.11, 64]} />
            <meshStandardMaterial color={p.back} metalness={0.45} roughness={0.36} />
          </mesh>
          <mesh position={[0, y + (y > 0 ? 0.055 : -0.055), 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.01, 0.028, 10, 64]} />
            <meshStandardMaterial color={p.accent} metalness={0.45} roughness={0.36} />
          </mesh>
        </group>
      ))}

      {/* inner barrel */}
      <mesh>
        <cylinderGeometry args={[0.5, 0.5, 1.7, 40]} />
        <meshStandardMaterial color={p.detail} metalness={0.1} roughness={0.55} />
      </mesh>

      {/* wound line */}
      <mesh castShadow>
        <cylinderGeometry args={[0.9, 0.9, 1.56, 64, 1, true]} />
        <meshPhysicalMaterial
          color={p.body}
          bumpMap={weaveMap ?? undefined}
          bumpScale={isFluoro ? 0 : 0.03}
          roughness={wrapRoughness}
          metalness={isFluoro ? 0.05 : 0.14}
          clearcoat={isFluoro ? 1 : 0.3}
          clearcoatRoughness={isFluoro ? 0.06 : 0.25}
          envMapIntensity={isFluoro ? 1.5 : 1.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => -0.66 + i * 0.132).map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.902, 0.013, 6, 64]} />
          <meshStandardMaterial color={p.back} roughness={0.5} transparent opacity={0.42} />
        </mesh>
      ))}

      {/* label sleeve */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.906, 0.906, 0.4, 64]} />
        <meshStandardMaterial color={p.back} roughness={0.5} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.255, 0]}>
        <cylinderGeometry args={[0.912, 0.912, 0.06, 64]} />
        <meshStandardMaterial color={p.accent} roughness={0.38} metalness={0.25} />
      </mesh>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.908, 0.908, 0.035, 64]} />
        <meshStandardMaterial color={p.belly} roughness={0.4} metalness={0.2} />
      </mesh>

      {/* top hub */}
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.34, 0.4, 0.09, 36]} />
        <meshStandardMaterial color={p.back} metalness={0.35} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[0.16, 0.2, 0.06, 28]} />
        <meshStandardMaterial color={p.accent} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.96, 0]}>
        <cylinderGeometry args={[0.36, 0.3, 0.1, 36]} />
        <meshStandardMaterial color={p.back} metalness={0.35} roughness={0.42} />
      </mesh>

      {/* loose line end */}
      <mesh geometry={looseGeo} castShadow>
        <meshPhysicalMaterial
          color={p.body}
          roughness={isFluoro ? 0.16 : 0.46}
          metalness={isFluoro ? 0.04 : 0.1}
          clearcoat={isFluoro ? 0.9 : 0.3}
          clearcoatRoughness={0.12}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Hooks & jigheads                                                   */
/* ------------------------------------------------------------------ */

export function HooksModel({
  variant = 'fine',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const isOffset = variant === 'offset';
  const hookGeo = useMemo(() => makeHookGeometry(isOffset ? 'offset' : 'j', isOffset ? 1.1 : 0.95), [isOffset]);
  const units = isOffset
    ? [
        { x: -1.02, y: 0.08, z: -0.1, rotZ: 0.12, rotY: -0.95, s: 1.72 },
        { x: 0.02, y: 0.22, z: 0.12, rotZ: -0.04, rotY: -1.02, s: 1.82 },
        { x: 1.05, y: 0.02, z: -0.06, rotZ: -0.14, rotY: -0.9, s: 1.68 },
      ]
    : [
        { x: -1.02, y: 0.2, z: -0.12, rotZ: 0.2, rotY: -1.0, s: 1.62 },
        { x: 0.0, y: 0.32, z: 0.14, rotZ: -0.02, rotY: -1.08, s: 1.76 },
        { x: 1.02, y: 0.16, z: -0.1, rotZ: -0.18, rotY: -0.94, s: 1.6 },
      ];
  const steelColor = isOffset ? '#4c5855' : '#7e8a86';

  return (
    <group>
      {units.map((u, i) => (
        <group key={i} position={[u.x, u.y, u.z]} rotation={[0.04, u.rotY, u.rotZ]} scale={u.s}>
          <mesh geometry={hookGeo} castShadow>
            <meshPhysicalMaterial
              color={steelColor}
              metalness={1}
              roughness={isOffset ? 0.24 : 0.14}
              clearcoat={0.5}
              clearcoatRoughness={0.08}
              envMapIntensity={1.7}
            />
          </mesh>
          {/* eye */}
          <mesh position={[0, isOffset ? 0.34 : 0.4, isOffset ? 0.1 : 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.1, 0.034, 12, 26]} />
            <Chrome color={steelColor} roughness={0.13} />
          </mesh>
          {/* point cone */}
          <mesh
            position={isOffset ? [-0.01, -0.03, 0.2] : [0, -0.22, 0.36]}
            rotation={isOffset ? [-1.15, 0, 0.2] : [-1.35, 0, 0.15]}
          >
            <coneGeometry args={[0.06, 0.16, 10]} />
            <meshStandardMaterial color={steelColor} metalness={0.96} roughness={0.2} />
          </mesh>
          {isOffset && (
            <mesh position={[0, 0.58, -0.02]} rotation={[0.1, 0, 0]}>
              <boxGeometry args={[0.12, 0.14, 0.05]} />
              <meshStandardMaterial color={p.accent} roughness={0.42} metalness={0.2} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function JigheadsModel({
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const hookGeo = useMemo(() => makeHookGeometry('j', 1.0), []);
  const ballGeo = useMemo(
    () =>
      makeLathe(
        [
          [0.02, -0.34],
          [0.22, -0.3],
          [0.36, -0.12],
          [0.38, 0.06],
          [0.31, 0.24],
          [0.18, 0.34],
          [0.02, 0.37],
        ],
        36,
      ),
    [],
  );
  const units = [
    { x: -1.02, y: 0.05, z: -0.1, rz: 0.16, ry: -0.96, s: 0.86 },
    { x: 0.02, y: 0.22, z: 0.18, rz: -0.03, ry: -1.06, s: 0.96 },
    { x: 1.04, y: 0.02, z: -0.08, rz: -0.14, ry: -0.9, s: 0.86 },
  ];

  return (
    <group>
      {units.map((u, i) => (
        <group key={i} position={[u.x, u.y, u.z]} rotation={[0.04, u.ry, u.rz]} scale={u.s}>
          <mesh geometry={hookGeo} position={[0, 0.02, 0]} scale={1.55} castShadow>
            <meshStandardMaterial color="#8d9995" metalness={0.95} roughness={0.22} />
          </mesh>
          {/* lead head */}
          <mesh geometry={ballGeo} position={[0, 0.44, 0]} castShadow>
            <meshStandardMaterial color={p.body} metalness={0.5} roughness={0.36} />
          </mesh>
          {/* collar / line tie */}
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.14, 0.19, 0.24, 20]} />
            <meshStandardMaterial color={p.accent} metalness={0.5} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.99, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.095, 0.03, 10, 22]} />
            <meshStandardMaterial {...MATERIALS.steel} />
          </mesh>
          {/* painted band */}
          <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.378, 0.025, 8, 28]} />
            <meshStandardMaterial color={p.accent} metalness={0.5} roughness={0.35} />
          </mesh>
          {/* point cone */}
          <mesh position={[0, -0.36, 0.56]} rotation={[-1.35, 0, 0.15]}>
            <coneGeometry args={[0.055, 0.15, 10]} />
            <meshStandardMaterial color="#8d9995" metalness={0.95} roughness={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Ready rigs                                                         */
/* ------------------------------------------------------------------ */

function RigHook({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  color = '#8f9b97',
}: {
  position: Vec3;
  rotation?: Vec3;
  scale?: number;
  color?: string;
}) {
  const geo = useMemo(() => makeHookGeometry('j', 1.0), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color={color} metalness={0.94} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.41, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.1, 0.032, 10, 22]} />
        <meshStandardMaterial color={color} metalness={0.94} roughness={0.24} />
      </mesh>
    </group>
  );
}

export function RigModel({
  variant = 'inline',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const coilGeo = useMemo(() => makeCoilGeometry(0.95, 0.034, 2.6, 0.62), []);
  const leaderGeos = useMemo(
    () => [
      makeTube(
        [
          [1.12, 0, 0],
          [0.48, 0.3, 0.02],
          [-0.38, 0.32, -0.02],
          [-1.08, 0.08, 0],
          [-1.04, -0.1, 0],
          [-0.32, -0.32, 0.02],
          [0.48, -0.3, 0.02],
          [1.02, -0.1, 0],
          [1.22, 0.02, 0],
        ],
        0.034,
        76,
        8,
      ),
    ],
    [],
  );

  if (variant === 'leader') {
    return (
      <group>
        {[0.62, 0.02, -0.58].map((y, i) => (
          <group key={y} position={[i === 1 ? 0.06 : -0.05 * i, y, i === 1 ? 0.12 : -0.06]} rotation={[0, 0, i === 1 ? 0 : i === 0 ? -0.08 : 0.07]}>
            <mesh geometry={leaderGeos[0]} castShadow>
              <meshStandardMaterial color={i === 1 ? '#8e9a96' : '#75817d'} metalness={0.94} roughness={0.26} />
            </mesh>
            <mesh position={[1.32, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.09, 0.09, 0.24, 18]} />
              <meshStandardMaterial {...MATERIALS.darkSteel} />
            </mesh>
            <mesh position={[1.48, 0.01, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.11, 0.035, 10, 24]} />
              <meshStandardMaterial color={p.accent} metalness={0.55} roughness={0.34} />
            </mesh>
            <mesh position={[1.72, 0.01, 0]}>
              <torusGeometry args={[0.16, 0.045, 12, 28, Math.PI * 1.55]} />
              <meshStandardMaterial {...MATERIALS.steel} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (variant === 'pole') {
    return (
      <group>
        <mesh geometry={coilGeo} position={[-0.2, -0.1, -0.18]} castShadow>
          <meshStandardMaterial color={p.body} roughness={0.42} metalness={0.06} />
        </mesh>
        <group position={[0.62, 0.02, 0.26]} rotation={[0, 0.2, -0.62]} scale={0.52}>
          <FloatModel variant="stick" colors={colors} />
        </group>
        <RigHook position={[-0.82, -0.48, 0.3]} rotation={[0, -0.82, 0.35]} scale={1.2} />
        <mesh position={[0.28, 0.78, 0.22]} rotation={[0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.2, 14]} />
          <meshStandardMaterial {...MATERIALS.darkSteel} />
        </mesh>
        <mesh position={[0.68, 0.5, 0.22]}>
          <sphereGeometry args={[0.085, 18, 14]} />
          <meshStandardMaterial color={p.accent} metalness={0.45} roughness={0.36} />
        </mesh>
      </group>
    );
  }

  // inline feeder rig
  return (
    <group>
      <mesh geometry={coilGeo} position={[-0.2, -0.08, -0.18]} castShadow>
        <meshStandardMaterial color={p.body} roughness={0.42} metalness={0.06} />
      </mesh>
      <group position={[0.58, -0.02, 0.22]} rotation={[0.12, -0.25, -0.28]} scale={0.58}>
        <FeederModel variant="cage" colors={colors} />
      </group>
      <RigHook position={[-0.86, -0.42, 0.3]} rotation={[0, -0.86, 0.38]} scale={1.22} />
      <mesh position={[0.16, 0.72, 0.2]} rotation={[0.15, 0.3, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.2, 14]} />
        <meshStandardMaterial {...MATERIALS.darkSteel} />
      </mesh>
      <mesh position={[-0.36, 0.58, 0.18]}>
        <sphereGeometry args={[0.085, 18, 14]} />
        <meshStandardMaterial color={p.accent} metalness={0.35} roughness={0.38} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Split shot                                                         */
/* ------------------------------------------------------------------ */

const SHOTS = [
  { x: -1.36, y: 0.0, z: 0.12, r: 0.2 },
  { x: -0.88, y: -0.1, z: 0.38, r: 0.25 },
  { x: -0.28, y: -0.14, z: 0.05, r: 0.32 },
  { x: 0.38, y: -0.04, z: -0.2, r: 0.4 },
  { x: 1.08, y: 0.12, z: -0.38, r: 0.48 },
  { x: -0.48, y: 0.26, z: 0.8, r: 0.19 },
  { x: 0.18, y: 0.34, z: 0.72, r: 0.25 },
];

export function SplitShotModel({ colors }: { colors: Colorway }) {
  const p = paletteOf(colors);
  return (
    <group>
      {SHOTS.map((s, i) => (
        <group key={i} position={[s.x, s.y - 0.82, s.z]}>
          <mesh castShadow>
            <sphereGeometry args={[s.r, 36, 28]} />
            <meshStandardMaterial
              color={i === SHOTS.length - 1 ? p.body : MATERIALS.lead.color}
              metalness={0.82}
              roughness={0.34}
              envMapIntensity={1.25}
            />
          </mesh>
          {/* split groove */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[s.r * 0.74, s.r * 0.065, 8, 32]} />
            <meshStandardMaterial color="#1c2322" metalness={0.5} roughness={0.5} />
          </mesh>
          {/* side split slit */}
          <mesh position={[0, 0, s.r * 0.98]} rotation={[0, 0, 0.32]}>
            <boxGeometry args={[s.r * 0.09, s.r * 0.9, s.r * 0.12]} />
            <meshStandardMaterial color="#1c2322" metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
