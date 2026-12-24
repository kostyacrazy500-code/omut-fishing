'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Move3d, Pause, Play, RotateCcw } from 'lucide-react';
import { getProduct } from '@/lib/products';
import { formatPrice, cn } from '@/lib/format';

const StageCanvas = dynamic(() => import('@/components/three/StageCanvas').then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <div className="h-24 w-24 animate-pulse rounded-full border border-mint/30" aria-hidden="true" />
    </div>
  ),
});

const SHOWCASE_SLUGS = ['shad-pulse-90sp', 'helix-4000', 'vector-s802mh', 'crank-diver-55'];
const LAB_FACTS = [
  'Модели собраны процедурно: ни одной фотографии товара в 3D-сцене.',
  'Вращение, приближение и смена цвета — всё работает прямо в браузере.',
  'Те же модели, что и в студийных рендерах каталога.',
];

export function LabShowcase() {
  const items = useMemo(
    () => SHOWCASE_SLUGS.map((slug) => getProduct(slug)).filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [],
  );
  const [activeSlug, setActiveSlug] = useState(items[0].slug);
  const [colorwayId, setColorwayId] = useState(items[0].colorways[0].id);
  const [resetKey, setResetKey] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const product = items.find((p) => p.slug === activeSlug) ?? items[0];
  const colorway = product.colorways.find((c) => c.id === colorwayId) ?? product.colorways[0];

  const selectProduct = (slug: string) => {
    const next = items.find((p) => p.slug === slug);
    if (!next) return;
    setActiveSlug(slug);
    setColorwayId(next.colorways[0].id);
    setResetKey((k) => k + 1);
  };

  return (
    <section id="lab" className="surface-pine relative overflow-hidden">
      <div className="wrap section-y relative grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow text-mint/75">03 / 3D-лаборатория</p>
          <h2 className="display-1 mt-5 text-fog">
            Рассмотрите снасть <span className="text-mint">со всех сторон</span>
          </h2>
          <p className="lead mt-6 max-w-[46ch] text-fog/68">
            У каждой позиции каталога — своя процедурная 3D-модель. Вращайте её, приближайте, меняйте цвет
            корпуса: так снасть воспринимается объёмнее, чем на любой фотографии.
          </p>
          <ul className="mt-8 space-y-3.5">
            {LAB_FACTS.map((fact, i) => (
              <li key={fact} className="flex gap-3.5 text-[14.5px] leading-relaxed text-fog/78">
                <span className="mono mt-0.5 shrink-0 text-[11px] text-signal">0{i + 1}</span>
                {fact}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={`/product/${product.slug}`} className="btn btn-primary">
              Открыть карточку <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/catalog" className="btn btn-ghost">
              Все 41 модель
            </Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-fog/10 pt-6">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog/45">Рендер</dt>
              <dd className="mt-1 font-display text-[15px] tracking-[-0.02em] text-fog">WebGL · real-time</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog/45">Ракурсы</dt>
              <dd className="mt-1 font-display text-[15px] tracking-[-0.02em] text-fog">A / B в каталоге</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog/45">Цвета</dt>
              <dd className="mt-1 font-display text-[15px] tracking-[-0.02em] text-fog">до 4 вариантов</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-[30px] border border-fog/12 bg-[radial-gradient(80%_70%_at_50%_38%,rgba(70,130,115,0.45)_0%,rgba(10,28,24,0.7)_55%,rgba(5,17,15,0.96)_100%)] shadow-[0_50px_100px_-40px_rgba(0,0,0,0.8)]">
            <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
              <span className="tag tag-glass">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Live 3D
              </span>
              <span className="tag tag-glass hidden sm:inline-flex">3D-модель · не фото</span>
            </div>
            <div className="absolute right-4 top-4 z-10 flex gap-1.5">
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                aria-pressed={autoRotate}
                aria-label={autoRotate ? 'Остановить автоповорот' : 'Включить автоповорот'}
                className="grid h-10 w-10 place-items-center rounded-full border border-fog/15 bg-abyss/55 text-fog backdrop-blur-md transition-colors hover:bg-abyss/85"
              >
                {autoRotate ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setResetKey((k) => k + 1)}
                aria-label="Сбросить ракурс"
                className="grid h-10 w-10 place-items-center rounded-full border border-fog/15 bg-abyss/55 text-fog backdrop-blur-md transition-colors hover:bg-abyss/85"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="h-[400px] w-full sm:h-[480px] lg:h-[540px]">
              <StageCanvas
                key={`${product.slug}-${resetKey}`}
                model={product.model}
                colorway={colorway}
                interactive
                autoRotate={autoRotate}
                shadow
              />
            </div>

            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2">
              <span className="flex items-center gap-2 rounded-full border border-fog/12 bg-abyss/70 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fog/70 backdrop-blur-md">
                <Move3d size={13} className="text-mint" aria-hidden="true" /> Потяните · колесо — масштаб
              </span>
            </div>
          </div>

          {/* Switcher */}
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {items.map((p) => {
                const active = p.slug === product.slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => selectProduct(p.slug)}
                    aria-pressed={active}
                    className={cn(
                      'flex shrink-0 items-center gap-2.5 rounded-2xl border p-1.5 pr-3.5 text-left transition-colors',
                      active
                        ? 'border-mint/50 bg-mint/10 text-fog'
                        : 'border-fog/10 bg-fog/[0.03] text-fog/65 hover:border-fog/25 hover:text-fog',
                    )}
                  >
                    <span className="relative h-11 w-9 overflow-hidden rounded-xl bg-[#0d2621]">
                      <Image src={p.images[0]} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block whitespace-nowrap font-display text-[12px] tracking-[-0.02em]">{p.name}</span>
                      <span className="mono block text-[10px] text-fog/50">{formatPrice(p.price)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-fog/10 bg-fog/[0.03] px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-fog/45">Цвет</span>
              <div className="flex items-center gap-1.5" role="group" aria-label="Цвет корпуса 3D-модели">
                {product.colorways.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorwayId(c.id)}
                    aria-label={`Цвет: ${c.name}`}
                    aria-pressed={c.id === colorway.id}
                    title={c.name}
                    className={cn(
                      'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                      c.id === colorway.id ? 'border-fog' : 'border-transparent ring-1 ring-fog/25',
                    )}
                    style={{
                      background: c.swatch.length > 1 ? `linear-gradient(135deg, ${c.swatch.join(', ')})` : c.swatch[0],
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="mt-2.5 text-[12px] text-fog/45" aria-live="polite">
            {product.name} · вариант «{colorway.name}»
          </p>
        </div>
      </div>
    </section>
  );
}
