'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { Colorway, ModelSpec } from '@/lib/types';
import type { StageView } from '@/components/three/StageCanvas';

const StageCanvas = dynamic(() => import('@/components/three/StageCanvas').then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => <div className="stage-loading" aria-hidden="true" />,
});

export function RenderStage({
  model,
  colorway,
  view,
}: {
  model: ModelSpec;
  colorway: Colorway;
  view: StageView;
}) {
  const [ready, setReady] = useState(false);
  return (
    <div className="packshot-stage" data-render-ready={ready ? 'true' : 'false'}>
      <StageCanvas model={model} colorway={colorway} view={view} onReady={() => setReady(true)} />
    </div>
  );
}
