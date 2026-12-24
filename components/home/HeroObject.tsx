'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import { Rotate3d } from 'lucide-react';
import { getProduct } from '@/lib/products';
import { SonarRings } from '@/components/ui/Decor';

const StageCanvas = dynamic(() => import('@/components/three/StageCanvas').then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => <div className="stage-loading" aria-hidden="true" />,
});

const DESKTOP_QUERY = '(min-width: 1024px)';

function subscribeDesktop(onChange: () => void) {
  if (typeof window === 'undefined') return () => undefined;
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function getDesktopSnapshot() {
  return typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/** Floating live-3D medallion in the hero. Mounts WebGL only on desktop viewports (>= 1024px). */
export function HeroObject() {
  const product = getProduct('shad-pulse-90sp')!;
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, getServerSnapshot);
  if (!isDesktop) {
    return (
      <div
        className="relative grid h-[360px] w-[360px] place-items-center rounded-full border border-fog/12 xl:h-[400px] xl:w-[400px]"
        aria-hidden="true"
      >
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_38%_28%,rgba(159,219,201,0.22)_0%,rgba(8,23,20,0.78)_52%,rgba(5,17,15,0.92)_100%)]" />
        <SonarRings className="rounded-full opacity-70" count={3} />
        <span className="relative font-display text-[64px] font-semibold tracking-[-0.06em] text-fog/25">3D</span>
      </div>
    );
  }
  return (
    <div className="relative h-[360px] w-[360px] xl:h-[400px] xl:w-[400px]" aria-label="Интерактивная 3D-модель воблера Shad Pulse 90SP">
      <div className="absolute inset-0 rounded-full border border-fog/12 bg-[radial-gradient(circle_at_38%_28%,rgba(159,219,201,0.22)_0%,rgba(8,23,20,0.78)_52%,rgba(5,17,15,0.92)_100%)] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md" />
      <div className="absolute inset-[14px] rounded-full border border-fog/10" />
      <SonarRings className="rounded-full opacity-70" count={3} />
      <div className="absolute inset-[22px]">
        <StageCanvas model={product.model} colorway={product.colorways[0]} interactive autoRotate shadow={false} />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2">
        <span className="tag tag-glass">
          <span className="h-1.5 w-1.5 animate-[pulse-soft_2.2s_ease-in-out_infinite] rounded-full bg-mint" />
          OMUT Lab · 3D
        </span>
      </div>
      <div className="pointer-events-none absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-fog/12 bg-abyss/85 px-4 py-2 backdrop-blur-md">
        <Rotate3d size={14} className="text-mint" aria-hidden="true" />
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog/75">
          {product.model.variant === 'shad' ? 'Shad Pulse 90SP' : product.name} · потяните
        </span>
      </div>
    </div>
  );
}
