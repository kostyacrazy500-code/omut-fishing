'use client';

import { Component, Suspense, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { Colorway, ModelSpec, ModelType } from '@/lib/types';
import { ProductModel } from './models';

export type StageView = 'a' | 'b';

interface Pose {
  rotation: [number, number, number];
}

/** Camera-facing rotations for each model family: "a" is the catalog hero angle, "b" the alternate. */
export const MODEL_POSES: Record<ModelType, { a: Pose; b: Pose }> = {
  crankbait: { a: { rotation: [0.14, -0.52, 0.05] }, b: { rotation: [0.2, 0.62, -0.1] } },
  soft: { a: { rotation: [0.12, -0.45, -0.34] }, b: { rotation: [-0.08, 0.52, 0.3] } },
  spoon: { a: { rotation: [0.16, 0.28, -0.52] }, b: { rotation: [0.1, -0.46, 0.44] } },
  spinner: { a: { rotation: [0.14, 0.38, -0.3] }, b: { rotation: [-0.08, -0.58, 0.36] } },
  float: { a: { rotation: [0.06, 0.32, -0.2] }, b: { rotation: [0.08, -0.42, 0.24] } },
  feeder: { a: { rotation: [0.24, 0.46, 0.05] }, b: { rotation: [0.16, -0.5, -0.08] } },
  spool: { a: { rotation: [0.48, 0.28, 0.18] }, b: { rotation: [0.4, -0.6, -0.24] } },
  reel: { a: { rotation: [0.18, -0.56, 0.02] }, b: { rotation: [0.14, 0.62, -0.05] } },
  baitcaster: { a: { rotation: [0.2, -0.5, 0.04] }, b: { rotation: [0.15, 0.56, -0.06] } },
  rod: { a: { rotation: [0.12, 0.2, 0.58] }, b: { rotation: [-0.16, 0.36, 0.36] } },
  hooks: { a: { rotation: [0.16, -0.36, 0.14] }, b: { rotation: [0.2, 0.56, -0.2] } },
  jigheads: { a: { rotation: [0.16, -0.3, -0.2] }, b: { rotation: [0.1, 0.42, 0.3] } },
  rig: { a: { rotation: [0.3, -0.16, -0.22] }, b: { rotation: [0.34, 0.3, 0.18] } },
  swingarm: { a: { rotation: [0.1, 0.45, 0.06] }, b: { rotation: [0.14, -0.45, -0.06] } },
  rodpod: { a: { rotation: [0.26, 0.5, 0.05] }, b: { rotation: [0.32, -0.5, -0.04] } },
  splitshot: { a: { rotation: [0.36, 0.3, 0.05] }, b: { rotation: [0.3, -0.46, -0.1] } },
};

/** Visual weight tweaks on top of the automatic bounding-box fit (value multiplies the fit scale). */
const FIT_WEIGHT: Partial<Record<ModelType, number>> = {
  rod: 0.94,
  swingarm: 0.92,
  rodpod: 0.96,
  reel: 0.94,
  rig: 0.96,
};

const FLOOR_Y = -1.56;
const MAX_W = 3.22;
const MAX_H = 3.28;

/**
 * Fits arbitrary model geometry into the stage: measures the rotated bounding box
 * once and centers it horizontally with its base resting on the studio floor line.
 */
function AutoFit({
  children,
  resetKey,
  fitScale = 1,
}: {
  children: ReactNode;
  resetKey: string;
  fitScale?: number;
}) {
  const outer = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0, z: 0 });

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    // Measure in local space with the outer transform neutralised.
    o.position.set(0, 0, 0);
    o.scale.setScalar(1);
    o.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(i);
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const base = Math.min(MAX_W / Math.max(size.x, 0.001), MAX_H / Math.max(size.y, 0.001));
    const scale = base * fitScale;
    setTransform({
      scale,
      x: -center.x * scale,
      y: FLOOR_Y - (center.y - size.y / 2) * scale,
      z: -center.z * scale,
    });
  }, [resetKey, fitScale]);

  return (
    <group ref={outer} position={[transform.x, transform.y, transform.z]} scale={transform.scale}>
      <group ref={inner}>{children}</group>
    </group>
  );
}

function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.32} />
      <directionalLight
        position={[4.5, 7, 6]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={22}
      />
      <directionalLight position={[-6, 2.5, 3]} intensity={1.15} color="#9fdbc9" />
      <directionalLight position={[1, -3.5, 5]} intensity={0.5} color="#ffd9c2" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#fff6e9" position={[0, 6, -2]} rotation={[Math.PI / 2, 0, 0]} scale={[11, 3.4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffe0c2" position={[-7, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[7, 6, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#bfe9ff" position={[7, 1, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[7, 6, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#ff7a45" position={[0, 1.5, -7]} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={0.55} color="#9fdbc9" position={[0, -5, 4]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 6, 1]} />
        <Lightformer form="ring" intensity={2.4} color="#ffffff" position={[3, 4, 3]} scale={2.4} />
      </Environment>
    </>
  );
}

function ReadySignal({ onReady, frames = 5 }: { onReady?: () => void; frames?: number }) {
  const count = useRef(0);
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    count.current += 1;
    if (count.current >= frames) {
      fired.current = true;
      onReady?.();
    }
  });
  return null;
}

class StageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="stage-fallback" role="img" aria-label="3D-модель временно недоступна">
          <span>3D</span>
          <p>Не удалось запустить WebGL в этом браузере. Изображения модели доступны в галерее.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function CameraRig({ interactive, autoRotate }: { interactive: boolean; autoRotate: boolean }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.lookAt(0, -0.1, 0);
  }, [camera]);
  if (!interactive) return null;
  return (
    <OrbitControls
      makeDefault
      target={[0, -0.12, 0]}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={4.6}
      maxDistance={13}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.8}
      rotateSpeed={0.85}
      zoomSpeed={0.7}
      autoRotate={autoRotate}
      autoRotateSpeed={1.1}
    />
  );
}

export interface StageCanvasProps {
  model?: ModelSpec;
  colorway?: Colorway;
  view?: StageView;
  interactive?: boolean;
  autoRotate?: boolean;
  shadow?: boolean;
  className?: string;
  fitScale?: number;
  onReady?: () => void;
}

export function StageCanvas({
  model,
  colorway,
  view = 'a',
  interactive = false,
  autoRotate = false,
  shadow = true,
  className,
  fitScale,
  onReady,
}: StageCanvasProps) {
  const pose = useMemo(() => (model ? MODEL_POSES[model.type][view] : null), [model, view]);
  const key = model ? `${model.type}:${model.variant ?? ''}:${view}` : 'none';
  const weight = (model && FIT_WEIGHT[model.type]) ?? 1;

  return (
    <StageErrorBoundary>
      <div className={className ?? 'stage-canvas'}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 30, near: 0.1, far: 80, position: [0, 0.15, 8.9] }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.06;
          }}
        >
          <Suspense fallback={null}>
            <StudioLights />
            {model && colorway && pose ? (
              <AutoFit resetKey={key} fitScale={fitScale ?? weight}>
                <group rotation={pose.rotation}>
                  <ProductModel model={model} colors={colorway} />
                </group>
              </AutoFit>
            ) : null}
            {shadow ? (
              <ContactShadows
                position={[0, FLOOR_Y - 0.015, 0]}
                opacity={0.6}
                scale={10}
                blur={2.4}
                far={4.2}
                resolution={512}
                color="#020a08"
              />
            ) : null}
            <CameraRig interactive={interactive} autoRotate={autoRotate} />
            <ReadySignal onReady={onReady} frames={interactive ? 3 : 6} />
          </Suspense>
        </Canvas>
      </div>
    </StageErrorBoundary>
  );
}
