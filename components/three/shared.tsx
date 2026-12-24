'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import type { Colorway } from '@/lib/types';
import { makeTrebleBranchGeometry, type Vec3 } from './geometry';

export const MATERIALS = {
  steel: { metalness: 1, roughness: 0.14, color: '#c6d2ce', envMapIntensity: 1.6 },
  darkSteel: { metalness: 0.92, roughness: 0.24, color: '#414c49', envMapIntensity: 1.4 },
  lead: { metalness: 0.78, roughness: 0.36, color: '#5b6764', envMapIntensity: 1.3 },
  brass: { metalness: 1, roughness: 0.19, color: '#d2aa5c', envMapIntensity: 1.6 },
  cork: { metalness: 0.0, roughness: 0.88, color: '#c9a67c' },
  rubber: { metalness: 0.0, roughness: 0.78, color: '#18211f' },
  groundbait: { metalness: 0.0, roughness: 0.96, color: '#6b4a2f' },
};

/** Glossy painted metal: reel bodies, frames, anodised parts. */
export function Paint({
  color,
  metalness = 0.6,
  roughness = 0.3,
  clearcoat = 1,
  side,
}: {
  color: string;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  side?: THREE.Side;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={metalness}
      roughness={roughness}
      clearcoat={clearcoat}
      clearcoatRoughness={0.07}
      envMapIntensity={1.35}
      side={side}
    />
  );
}

/** Polished chrome / anodised aluminium. */
export function Chrome({
  color = '#d3dcd8',
  metalness = 1,
  roughness = 0.12,
  side,
}: {
  color?: string;
  metalness?: number;
  roughness?: number;
  side?: THREE.Side;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={metalness}
      roughness={roughness}
      clearcoat={0.5}
      clearcoatRoughness={0.08}
      envMapIntensity={1.8}
      side={side}
    />
  );
}

export interface Palette {
  body: string;
  back: string;
  belly: string;
  stripe: string;
  accent: string;
  detail: string;
  lip: string;
}

export function paletteOf(c: Colorway): Palette {
  return {
    body: c.body,
    back: c.back ?? c.body,
    belly: c.belly ?? c.body,
    stripe: c.stripe ?? c.accent ?? c.body,
    accent: c.accent ?? '#ff5a2a',
    detail: c.detail ?? '#1c2523',
    lip: c.lip ?? '#dce8e2',
  };
}

/** U-shaped or J-shaped metal bar between two points. */
export function Bar({
  from,
  to,
  radius = 0.05,
  color = '#b6c2be',
  metalness = 0.9,
  roughness = 0.28,
  segments = 16,
}: {
  from: Vec3;
  to: Vec3;
  radius?: number;
  color?: string;
  metalness?: number;
  roughness?: number;
  segments?: number;
}) {
  const { midpoint, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return { midpoint: mid.toArray() as Vec3, quaternion: q, length: len };
  }, [from, to]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, segments]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

/** Stylized treble hook with split ring. Designed to dangle from lures. */
export function TrebleHook({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  color = '#2f3836',
}: {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  color?: string;
}) {
  const branch = useMemo(() => makeTrebleBranchGeometry(1), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh>
        <torusGeometry args={[0.075, 0.024, 8, 20]} />
        <meshPhysicalMaterial color={color} metalness={1} roughness={0.16} envMapIntensity={1.6} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh geometry={branch}>
            <meshPhysicalMaterial color={color} metalness={1} roughness={0.14} envMapIntensity={1.7} />
          </mesh>
          <mesh position={[0, -0.4, 0.51]} rotation={[0.72, 0, 0]}>
            <coneGeometry args={[0.03, 0.15, 10]} />
            <meshPhysicalMaterial color="#e6efeb" metalness={1} roughness={0.1} envMapIntensity={2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Fish / lure eye with iris, pupil and glossy highlight. `side` = +1 or -1 for Z. */
export function FishEye({
  position,
  radius,
  side,
  iris = '#e2bf62',
}: {
  position: Vec3;
  radius: number;
  side: 1 | -1;
  iris?: string;
}) {
  return (
    <group position={[position[0], position[1], side * position[2]]}>
      {/* metallic golden iris */}
      <mesh>
        <sphereGeometry args={[radius, 32, 24]} />
        <meshPhysicalMaterial
          color={iris}
          metalness={0.86}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.6}
        />
      </mesh>
      {/* dark limbal ring around the pupil */}
      <mesh position={[0, 0, side * radius * 0.38]}>
        <torusGeometry args={[radius * 0.6, radius * 0.17, 12, 28]} />
        <meshStandardMaterial color="#1b1408" metalness={0.45} roughness={0.3} />
      </mesh>
      {/* deep black pupil */}
      <mesh position={[0, 0, side * radius * 0.66]}>
        <sphereGeometry args={[radius * 0.5, 24, 18]} />
        <meshPhysicalMaterial color="#050908" metalness={0.1} roughness={0.04} clearcoat={1} clearcoatRoughness={0.02} />
      </mesh>
      {/* glassy cornea dome */}
      <mesh position={[0, 0, side * radius * 0.3]}>
        <sphereGeometry args={[radius * 0.92, 32, 24]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.13}
          roughness={0.02}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.02}
          envMapIntensity={2}
          depthWrite={false}
        />
      </mesh>
      {/* crisp catchlight */}
      <mesh position={[-radius * 0.22, radius * 0.34, side * radius * 0.86]}>
        <sphereGeometry args={[radius * 0.17, 12, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

/** Small cylindrical hinge / ring detail. */
export function AccentRing({
  position,
  rotation = [0, 0, 0],
  radius = 0.1,
  tube = 0.03,
  color,
}: {
  position?: Vec3;
  rotation?: Vec3;
  radius?: number;
  tube?: number;
  color: string;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <torusGeometry args={[radius, tube, 12, 36]} />
      <meshStandardMaterial color={color} metalness={0.65} roughness={0.3} />
    </mesh>
  );
}

export function makeSyntheticColorway(c: Colorway, patch: Partial<Colorway>): Colorway {
  return { ...c, ...patch };
}
