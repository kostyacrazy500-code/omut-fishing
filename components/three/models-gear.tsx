'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import type { Colorway } from '@/lib/types';
import type { Vec3 } from './geometry';
import { Bar, Chrome, MATERIALS, Paint, paletteOf } from './shared';
import { carbonTexture, corkTexture, evaTexture } from './textures';

const CHROME = '#c9d3cf';
const GUNMETAL = '#5a6561';

/* ------------------------------------------------------------------ */
/*  Spinning reel                                                      */
/* ------------------------------------------------------------------ */

export function ReelModel({
  variant = '2500',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const big = variant === '5000' ? 1.1 : variant === '4000' ? 1.04 : variant === '2000' ? 0.92 : 1;
  const lineR = 0.52 * big;

  return (
    <group>
      {/* main housing */}
      <RoundedBox
        args={[1.12, 1.02, 0.74]}
        radius={0.29}
        smoothness={5}
        position={[-0.24, -0.02, 0]}
        castShadow
      >
        <Paint color={p.body} metalness={0.64} roughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[0.62, 0.56, 0.78]} radius={0.2} smoothness={4} position={[-0.4, -0.12, 0]}>
        <Paint color={p.back} metalness={0.64} roughness={0.3} />
      </RoundedBox>

      {/* side plates */}
      {([1, -1] as const).map((side) => (
        <group key={side}>
          <mesh position={[-0.14, -0.02, side * 0.37]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.34, 0.36, 0.07, 44]} />
            <Paint color={p.back} metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[-0.14, -0.02, side * 0.415]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.265, 0.026, 12, 44]} />
            <Chrome />
          </mesh>
          <mesh position={[-0.14, -0.02, side * 0.42]} rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 0.05, 8]} />
            <Paint color={p.accent} metalness={0.55} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* brand plate on the visible side */}
      <RoundedBox args={[0.42, 0.14, 0.04]} radius={0.04} smoothness={3} position={[-0.32, 0.25, 0.385]}>
        <Paint color={p.accent} metalness={0.4} roughness={0.34} />
      </RoundedBox>

      {/* rear cap */}
      <mesh position={[-0.88, -0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.27, 0.32, 0.14, 36]} />
        <Chrome color={GUNMETAL} metalness={0.9} roughness={0.3} />
      </mesh>

      {/* stem & foot */}
      <RoundedBox
        args={[0.25, 0.98, 0.21]}
        radius={0.09}
        smoothness={4}
        position={[-0.07, 0.98, 0]}
        rotation={[0, 0, -0.17]}
      >
        <Paint color={p.body} metalness={0.64} roughness={0.28} />
      </RoundedBox>
      <RoundedBox
        args={[1.1, 0.15, 0.3]}
        radius={0.065}
        smoothness={4}
        position={[-0.02, 1.52, 0]}
        rotation={[0, 0, -0.04]}
      >
        <Paint color={p.back} metalness={0.72} roughness={0.27} />
      </RoundedBox>
      {[-0.33, 0.28].map((x) => (
        <mesh key={x} position={[x, 1.53, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.035, 24]} />
          <Chrome />
        </mesh>
      ))}

      {/* rotor cup */}
      <mesh position={[0.42, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.53, 0.69, 0.55, 52, 1, true]} />
        <Paint color={p.body} metalness={0.64} roughness={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.7, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.555, 0.05, 14, 56]} />
        <Paint color={p.accent} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.33, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.64, 0.035, 12, 52]} />
        <Paint color={p.back} metalness={0.7} roughness={0.28} />
      </mesh>

      {/* bail wire */}
      <mesh position={[0.92, 0.0, 0]} rotation={[0.62, Math.PI / 2, 0]}>
        <torusGeometry args={[0.64, 0.03, 12, 72, Math.PI * 1.45]} />
        <Chrome />
      </mesh>
      <mesh position={[0.92, 0.66, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.16, 20]} />
        <Paint color={p.accent} metalness={0.55} roughness={0.3} />
      </mesh>

      {/* spool */}
      <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.61 * big, 0.61 * big, 0.075, 48]} />
        <Chrome />
      </mesh>
      <mesh position={[1.09, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[lineR, lineR, 0.5, 56]} />
        <meshPhysicalMaterial
          color={p.accent}
          metalness={0.18}
          roughness={0.32}
          clearcoat={0.55}
          clearcoatRoughness={0.18}
          envMapIntensity={1.2}
        />
      </mesh>
      {[-0.18, -0.06, 0.06, 0.18].map((offset) => (
        <mesh key={offset} position={[1.09 + offset, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[lineR + 0.004, 0.008, 6, 56]} />
          <meshStandardMaterial color={p.back} roughness={0.5} transparent opacity={0.32} />
        </mesh>
      ))}
      <mesh position={[1.36, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.585 * big, 0.64 * big, 0.09, 48]} />
        <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
      </mesh>
      <mesh position={[1.405, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.55 * big, 0.032, 10, 52]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>
      {/* drag knob */}
      <mesh position={[1.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.21, 0.25, 0.2, 10]} />
        <Paint color={p.body} metalness={0.64} roughness={0.28} />
      </mesh>
      <mesh position={[1.61, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.12, 0.06, 24]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>

      {/* handle: axle, arm, knob */}
      <mesh position={[-0.24, -0.12, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.5, 24]} />
        <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
      </mesh>
      <RoundedBox
        args={[0.17, 0.94, 0.13]}
        radius={0.055}
        smoothness={4}
        position={[-0.31, -0.55, 0.94]}
        rotation={[0, 0, 0.2]}
      >
        <Paint color={p.back} metalness={0.72} roughness={0.28} />
      </RoundedBox>
      <mesh position={[-0.38, -0.02, 0.96]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.22, 20]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>
      <mesh position={[-0.22, -1.03, 1.07]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.145, 0.13, 0.44, 28]} />
        <Paint color={p.back} metalness={0.08} roughness={0.62} clearcoat={0.25} />
      </mesh>
      {[0.87, 1.27].map((z) => (
        <mesh key={z} position={[-0.22, -1.03, z]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.142, 0.022, 8, 28]} />
          <Paint color={p.accent} metalness={0.58} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Baitcasting reel                                                   */
/* ------------------------------------------------------------------ */

export function BaitcasterModel({
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  return (
    <group>
      {/* frame */}
      <RoundedBox args={[1.45, 0.72, 0.8]} radius={0.22} smoothness={5} position={[-0.05, -0.02, 0]} castShadow>
        <Paint color={p.body} metalness={0.64} roughness={0.28} />
      </RoundedBox>

      {/* side plates */}
      {([1, -1] as const).map((side) => (
        <group key={side}>
          <mesh position={[-0.08, -0.02, side * 0.39]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.55, 0.57, 0.14, 52]} />
            <Paint color={p.body} metalness={0.64} roughness={0.28} />
          </mesh>
          <mesh position={[-0.08, -0.02, side * 0.465]}>
            <torusGeometry args={[0.46, 0.04, 12, 52]} />
            <meshStandardMaterial color={side === 1 ? p.accent : CHROME} metalness={0.72} roughness={0.25} />
          </mesh>
          <mesh position={[-0.08, -0.02, side * 0.47]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.19, 0.22, 0.06, 28]} />
            <Chrome />
          </mesh>
          {/* decorative cutouts */}
          {[0.4, -0.4].map((x) => (
            <mesh key={x} position={[x - 0.08, 0.02, side * 0.468]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.035, 20]} />
              <Paint color={p.back} metalness={0.3} roughness={0.4} clearcoat={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* top cover */}
      <RoundedBox args={[0.95, 0.2, 0.58]} radius={0.09} smoothness={4} position={[-0.1, 0.44, 0]}>
        <Paint color={p.back} metalness={0.72} roughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[0.46, 0.075, 0.34]} radius={0.035} smoothness={3} position={[-0.08, 0.56, 0]}>
        <Paint color={p.accent} metalness={0.42} roughness={0.36} />
      </RoundedBox>

      {/* level wind: bars, guide, spool peek */}
      {[0.3, 0.42].map((y) => (
        <mesh key={y} position={[0.64, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 1.0, 14]} />
          <Chrome />
        </mesh>
      ))}
      <group position={[0.52, 0.16, 0.04]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.11, 0.032, 10, 26]} />
          <Chrome />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.16, 0.16, 0.14]} />
          <Paint color={p.accent} metalness={0.58} roughness={0.3} />
        </mesh>
      </group>
      <mesh position={[0.48, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.26, 0.6, 32]} />
        <Paint color={p.accent} metalness={0.2} roughness={0.42} clearcoat={0.7} />
      </mesh>

      {/* foot */}
      <RoundedBox args={[0.24, 0.36, 0.26]} radius={0.08} smoothness={4} position={[0.02, -0.5, 0]}>
        <Paint color={p.back} metalness={0.7} roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.95, 0.14, 0.24]} radius={0.06} smoothness={4} position={[0.02, -0.68, 0]}>
        <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
      </RoundedBox>

      {/* star drag + handle on visible (+Z) side */}
      <mesh position={[-0.08, -0.04, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.16, 20]} />
        <Chrome />
      </mesh>
      <mesh position={[-0.08, -0.04, 0.62]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
        <cylinderGeometry args={[0.25, 0.25, 0.075, 12]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>
      <RoundedBox
        args={[0.88, 0.15, 0.11]}
        radius={0.05}
        smoothness={4}
        position={[-0.12, -0.2, 0.78]}
        rotation={[0, 0, 0.4]}
      >
        <Paint color={p.back} metalness={0.72} roughness={0.28} />
      </RoundedBox>
      {[
        { x: 0.26, y: -0.03 },
        { x: -0.52, y: -0.42 },
      ].map((knob, i) => (
        <group key={i} position={[knob.x, knob.y, 0.86]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.14, 0.34, 28]} />
            <Paint color={p.back} metalness={0.08} roughness={0.62} clearcoat={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.185]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.125, 0.028, 10, 28]} />
            <Paint color={p.accent} metalness={0.58} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.39, 20]} />
            <Chrome />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Rod                                                                */
/* ------------------------------------------------------------------ */

type RodVariant = 'spinning' | 'power' | 'feeder' | 'mach' | 'bolo' | 'match';

export function RodModel({
  variant = 'spinning',
  colors,
}: {
  variant?: string;
  colors: Colorway;
}) {
  const p = paletteOf(colors);
  const v = (['spinning', 'power', 'feeder', 'mach', 'bolo', 'match'].includes(variant) ? variant : 'spinning') as RodVariant;
  const isMach = v === 'mach';
  const isFeeder = v === 'feeder';
  const isFloat = v === 'bolo' || v === 'match';
  const isPower = v === 'power';

  const buttX = isMach ? -2.6 : -2.62;
  const tipX = 3.08;
  const blankStart = isMach ? -1.16 : isFloat ? -0.95 : isFeeder ? -0.7 : -0.56;
  const buttR = isMach ? 0.108 : isFeeder ? 0.088 : isFloat ? 0.078 : isPower ? 0.078 : 0.068;
  const tipR = isMach ? 0.027 : isFeeder ? 0.026 : 0.02;
  const blankLen = tipX - blankStart;
  const blankCenter = (tipX + blankStart) / 2;
  const reelVariant = isFeeder ? '5000' : isFloat ? '2000' : isPower ? '4000' : '2500';
  const reelScale = isFeeder ? 0.56 : isFloat ? 0.5 : isPower ? 0.56 : 0.54;
  const reelX = isFloat ? -1.26 : -1.31;
  const reelY = 0.015 - 1.6 * reelScale;

  const evaMap = useMemo(() => evaTexture(2, 6), []);
  const corkMap = useMemo(() => corkTexture(2, 5), []);
  const carbonMap = useMemo(() => carbonTexture(2, 5), []);
  const evaMaterial = (
    <meshPhysicalMaterial
      color={MATERIALS.rubber.color}
      metalness={0}
      roughness={0.82}
      bumpMap={evaMap ?? undefined}
      bumpScale={0.014}
      clearcoat={0.08}
      clearcoatRoughness={0.6}
      sheen={0.22}
      sheenRoughness={0.7}
      sheenColor={p.accent}
    />
  );
  const corkMaterial = (
    <meshPhysicalMaterial
      color={MATERIALS.cork.color}
      metalness={0}
      roughness={0.88}
      bumpMap={corkMap ?? undefined}
      bumpScale={0.022}
      sheen={0.18}
      sheenRoughness={0.8}
      sheenColor="#e8cda4"
    />
  );

  const guides = useMemo(() => {
    if (isMach) return [];
    const count = isFeeder ? 9 : 8;
    const first = Math.max(0.02, blankStart + 0.42);
    const last = tipX - 0.16;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const x = first + (last - first) * Math.pow(t, 1.08);
      const frac = (x - blankStart) / blankLen;
      const blankR = buttR + (tipR - buttR) * frac;
      const ringR = 0.155 - 0.108 * Math.pow(t, 0.82);
      const leg = 0.045 + ringR * 0.22;
      return { x, blankR, ringR, leg, cy: -(blankR + leg + ringR) };
    });
  }, [blankLen, blankStart, buttR, isFeeder, isMach, tipR, tipX]);

  return (
    <group>
      {/* ---------- handle assembly ---------- */}
      {isMach ? (
        <>
          <mesh position={[-1.92, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.12, 0.135, 1.26, 32]} />
            {evaMaterial}
          </mesh>
          <mesh position={[-1.285, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.122, 0.122, 0.07, 28]} />
            <Paint color={p.accent} metalness={0.58} roughness={0.3} />
          </mesh>
          <mesh position={[-1.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.098, 0.112, 0.22, 28]} />
            {corkMaterial}
          </mesh>
        </>
      ) : (
        <>
          {/* rear EVA grip */}
          <mesh position={[-2.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.115, 0.132, 0.9, 32]} />
            {evaMaterial}
          </mesh>
          {/* rear accent ring */}
          <mesh position={[-1.635, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.116, 0.116, 0.055, 28]} />
            <Paint color={p.accent} metalness={0.58} roughness={0.3} />
          </mesh>
          {/* reel seat */}
          <mesh position={[reelX + 0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.102, 0.105, 0.56, 28]} />
            <Paint color={p.body} metalness={0.64} roughness={0.28} />
          </mesh>
          {[reelX - 0.28, reelX + 0.31].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.112, 0.112, 0.05, 28]} />
              <Paint color={p.accent} metalness={0.58} roughness={0.3} />
            </mesh>
          ))}
          {/* fore cork grip */}
          <mesh position={[(reelX + 0.32 + blankStart) / 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.118, 0.1, blankStart - (reelX + 0.32), 28]} />
            {corkMaterial}
          </mesh>
          <mesh position={[blankStart - 0.01, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.1, 0.055, 24]} />
            <Paint color={p.accent} metalness={0.58} roughness={0.3} />
          </mesh>
        </>
      )}

      {/* butt cap */}
      <mesh position={[buttX - 0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.128, 0.138, 0.11, 28]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>

      {/* ---------- blank ---------- */}
      <mesh position={[blankCenter, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <cylinderGeometry args={[tipR, buttR, blankLen, 26]} />
        <meshPhysicalMaterial
          color={p.back}
          metalness={0.62}
          roughness={0.24}
          bumpMap={carbonMap ?? undefined}
          bumpScale={0.02}
          clearcoat={0.9}
          clearcoatRoughness={0.08}
          envMapIntensity={1.5}
        />
      </mesh>
      {/* decorative wraps */}
      {(isMach ? [0.15, 1.25, 2.3] : [0.45, 1.75, 2.72]).map((x) => {
        const r = buttR + (tipR - buttR) * ((x - blankStart) / blankLen);
        return (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[r + 0.007, r + 0.008, 0.055, 20]} />
            <Paint color={p.accent} metalness={0.58} roughness={0.3} />
          </mesh>
        );
      })}
      {isFeeder && (
        <mesh position={[tipX - 0.26, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[tipR + 0.003, tipR + 0.022, 0.5, 22]} />
          <Paint color={p.accent} metalness={0.32} roughness={0.42} clearcoat={0.4} />
        </mesh>
      )}
      {isMach && (
        <mesh position={[tipX - 0.22, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[tipR + 0.002, tipR + 0.016, 0.4, 20]} />
          <Paint color={p.accent} metalness={0.32} roughness={0.42} clearcoat={0.4} />
        </mesh>
      )}
      {/* tip bead */}
      <mesh position={[tipX + 0.02, 0, 0]}>
        <sphereGeometry args={[0.036, 16, 12]} />
        <Paint color={p.accent} metalness={0.5} roughness={0.32} />
      </mesh>

      {/* ---------- guides ---------- */}
      {guides.map((g, i) => (
        <group key={i}>
          <mesh position={[g.x, g.cy, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[g.ringR, 0.017, 10, 28]} />
            <Chrome />
          </mesh>
          <mesh position={[g.x, g.cy, 0.012]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[g.ringR * 0.72, 0.008, 6, 24]} />
            <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
          </mesh>
          <mesh position={[g.x, -(g.blankR + g.leg / 2), 0]}>
            <cylinderGeometry args={[0.013, 0.016, g.leg, 8]} />
            <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
          </mesh>
          <mesh position={[g.x, -g.blankR - 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[g.blankR + 0.012, 0.018, 8, 20]} />
            <Paint color={p.accent} metalness={0.58} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* ---------- reel ---------- */}
      {!isMach && (
        <group position={[reelX, reelY, 0]} scale={reelScale}>
          <ReelModel variant={reelVariant} colors={colors} />
        </group>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Swing arm rod holders                                              */
/* ------------------------------------------------------------------ */

function SwingUnit({ colors }: { colors: Colorway }) {
  const p = paletteOf(colors);
  return (
    <group>
      {/* bank stick */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.072, 0.072, 2.3, 20]} />
        <Chrome color={p.body} metalness={0.88} roughness={0.26} />
      </mesh>
      {/* pointed ground tip */}
      <mesh position={[0, -1.63, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.072, 0.3, 18]} />
        <Chrome color={p.body} metalness={0.86} roughness={0.3} />
      </mesh>
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[0.082, 0.082, 0.1, 20]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>
      {/* height lock knob */}
      <mesh position={[0, 0.36, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.2, 22]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.18, 22]} />
        <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
      </mesh>
      {/* collar */}
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.2, 22]} />
        <Chrome />
      </mesh>
      {/* U-fork */}
      <mesh position={[0, 1.24, 0]} rotation={[0, 0, Math.PI]} castShadow>
        <torusGeometry args={[0.42, 0.075, 16, 44, Math.PI]} />
        <Chrome />
      </mesh>
      {/* foam pads */}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.35, 1.18, 0]} scale={[1, 1, 0.92]}>
          <sphereGeometry args={[0.105, 22, 16]} />
          <meshPhysicalMaterial color={p.accent} roughness={0.66} metalness={0.05} clearcoat={0.2} clearcoatRoughness={0.5} sheen={0.25} sheenColor={p.accent} />
        </mesh>
      ))}
      <mesh position={[0, 1.24 - 0.42, 0]} rotation={[0, 0, 0.0]}>
        <sphereGeometry args={[0.085, 18, 14]} />
        <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
      </mesh>
      <Bar from={[0, 1.02, 0]} to={[0.36, 1.24, 0]} radius={0.06} color={CHROME} />
      <Bar from={[0, 1.02, 0]} to={[-0.36, 1.24, 0]} radius={0.06} color={CHROME} />
      <mesh position={[0, 1.4, 0]}>
        <sphereGeometry args={[0.09, 18, 14]} />
        <Paint color={p.accent} metalness={0.38} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function SwingArmModel({ colors }: { variant?: string; colors: Colorway }) {
  return (
    <group>
      <group position={[-0.82, 0.04, -0.1]} rotation={[0.04, 0.28, 0.12]} scale={0.86}>
        <SwingUnit colors={colors} />
      </group>
      <group position={[0.82, -0.04, 0.12]} rotation={[-0.03, 0.5, -0.14]} scale={0.86}>
        <SwingUnit colors={colors} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Rod pod                                                            */
/* ------------------------------------------------------------------ */

export function RodPodModel({ colors }: { colors: Colorway }) {
  const p = paletteOf(colors);
  const legFeet: Array<{ top: Vec3; foot: Vec3 }> = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      legFeet.push({
        top: [sx * 1.6, 0.72, sz * 0.4],
        foot: [sx * 1.78, -1.42, sz * 1.06],
      });
    }
  }
  const rests = [-1.3, 0, 1.3];

  return (
    <group>
      {/* long frame bars */}
      {([-1, 1] as const).map((sz) => (
        <Bar
          key={sz}
          from={[-1.95, 0.72, sz * 0.52]}
          to={[1.95, 0.72, sz * 0.52]}
          radius={0.055}
          color={CHROME}
          metalness={0.9}
          roughness={0.25}
        />
      ))}
      {/* cross bars */}
      {[-1.6, 0, 1.6].map((x) => (
        <Bar key={x} from={[x, 0.72, -0.54]} to={[x, 0.72, 0.54]} radius={0.045} color={CHROME} metalness={0.9} roughness={0.25} />
      ))}

      {/* A-frame legs */}
      {legFeet.map((leg, i) => (
        <group key={i}>
          <Bar from={leg.top} to={leg.foot} radius={0.06} color={CHROME} metalness={0.9} roughness={0.26} />
          <Bar
            from={[
              leg.top[0] * 0.5 + leg.foot[0] * 0.5,
              leg.top[1] * 0.5 + leg.foot[1] * 0.5,
              leg.top[2] * 0.5 + leg.foot[2] * 0.5,
            ]}
            to={leg.foot}
            radius={0.082}
            color={GUNMETAL}
            metalness={0.82}
            roughness={0.3}
          />
          <mesh position={[leg.foot[0], leg.foot[1] - 0.03, leg.foot[2]]} scale={[1.5, 0.55, 1.1]}>
            <sphereGeometry args={[0.12, 18, 14]} />
            <Paint color={p.body} metalness={0.38} roughness={0.44} clearcoat={0.55} />
          </mesh>
        </group>
      ))}

      {/* joint knobs */}
      {legFeet.map((leg, i) => (
        <mesh
          key={`knob-${i}`}
          position={[leg.top[0], leg.top[1], leg.top[2] > 0 ? 0.6 : -0.6]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.125, 0.125, 0.13, 10]} />
          <Paint color={p.accent} metalness={0.58} roughness={0.3} />
        </mesh>
      ))}

      {/* rod rest posts + U forks */}
      {rests.map((x) => (
        <group key={x}>
          <Bar from={[x, 0.72, 0]} to={[x, 1.29, 0]} radius={0.055} color={CHROME} metalness={0.9} roughness={0.25} />
          <mesh position={[x, 1.29, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.12, 20]} />
            <Chrome color={GUNMETAL} metalness={0.92} roughness={0.27} />
          </mesh>
          <mesh position={[x, 1.57, 0]} rotation={[0, 0, Math.PI]} castShadow>
            <torusGeometry args={[0.3, 0.062, 14, 40, Math.PI]} />
            <Chrome />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[x + side * 0.24, 1.53, 0]}>
              <sphereGeometry args={[0.078, 18, 14]} />
              <meshPhysicalMaterial color={p.accent} roughness={0.64} metalness={0.05} clearcoat={0.2} clearcoatRoughness={0.5} sheen={0.25} sheenColor={p.accent} />
            </mesh>
          ))}
        </group>
      ))}

      {/* one rod resting in the forks */}
      <mesh position={[0, 1.345, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.035, 0.052, 4.7, 20]} />
        <Paint color={p.body} metalness={0.64} roughness={0.28} />
      </mesh>
      <mesh position={[2.08, 1.345, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.047, 0.52, 20]} />
        <Paint color={p.accent} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[-2.38, 1.345, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.16, 20]} />
        <Paint color={p.accent} metalness={0.58} roughness={0.3} />
      </mesh>
    </group>
  );
}
