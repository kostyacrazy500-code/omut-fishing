'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Check,
  GitCompareArrows,
  Heart,
  Move3d,
  Pause,
  Play,
  Rotate3d,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/lib/types';
import { cn, formatPrice } from '@/lib/format';
import { MAX_COMPARE } from '@/lib/commerce/pricing';
import { useShopStore } from '@/lib/store/shop-store';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { SonarRings } from '@/components/ui/Decor';

const StageCanvas = dynamic(() => import('@/components/three/StageCanvas').then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <div className="relative grid h-28 w-28 place-items-center rounded-full border border-mint/25">
        <SonarRings className="rounded-full" count={2} />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/75">3D…</span>
      </div>
    </div>
  ),
});

type ViewerMode = 'photo' | '3d';

export function ProductStage({ product }: { product: Product }) {
  const router = useRouter();
  const [colorwayId, setColorwayId] = useState(product.colorways[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState<ViewerMode>('photo');
  const [photoIndex, setPhotoIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  const addToCart = useShopStore((s) => s.addToCart);
  const openCart = useShopStore((s) => s.openCart);
  const favorites = useShopStore((s) => s.favorites);
  const compare = useShopStore((s) => s.compare);
  const toggleFavorite = useShopStore((s) => s.toggleFavorite);
  const toggleCompare = useShopStore((s) => s.toggleCompare);

  const colorway = useMemo(
    () => product.colorways.find((c) => c.id === colorwayId) ?? product.colorways[0],
    [product.colorways, colorwayId],
  );
  const isFav = favorites.includes(product.slug);
  const inCompare = compare.includes(product.slug);

  const handleAdd = () => {
    const ok = addToCart(product.slug, { qty, colorwayId: colorway?.id });
    if (!ok) return;
    toast.success('Добавлено в корзину', {
      description: `${product.name} · ${colorway?.name ?? ''} · ${qty} шт. · ${formatPrice(product.price * qty)}`,
      action: { label: 'Открыть корзину', onClick: () => openCart() },
    });
    openCart();
  };

  const handleBuyNow = () => {
    addToCart(product.slug, { qty, colorwayId: colorway?.id });
    router.push('/checkout');
  };

  const handleFavorite = () => {
    const added = toggleFavorite(product.slug);
    if (added) toast.success('Добавлено в избранное', { description: product.name });
    else toast('Убрано из избранного', { description: product.name });
  };

  const handleCompare = () => {
    const result = toggleCompare(product.slug);
    if (result === 'added') {
      toast.success('Добавлено к сравнению', {
        description: `${product.name} · ${useShopStore.getState().compare.length} из ${MAX_COMPARE}`,
        action: { label: 'Открыть сравнение', onClick: () => router.push('/compare') },
      });
    } else if (result === 'limit') {
      toast.error(`В сравнении уже ${MAX_COMPARE} товара`, {
        description: 'Уберите одну позицию на странице сравнения, чтобы добавить новую.',
        action: { label: 'К сравнению', onClick: () => router.push('/compare') },
      });
    } else {
      toast('Убрано из сравнения', { description: product.name });
    }
  };

  return (
    <div className="grid items-start gap-7 lg:grid-cols-12 lg:gap-10">
      {/* Viewer */}
      <div className="lg:sticky lg:top-[92px] lg:col-span-7">
        <div className="overflow-hidden rounded-[30px] border border-ink/8 bg-white p-2.5 shadow-[0_30px_70px_-45px_rgba(7,19,15,0.4)]">
          <div className="relative overflow-hidden rounded-[22px] bg-[#0a1a17]">
            {mode === 'photo' ? (
              <button
                type="button"
                onClick={() => setZoomed((v) => !v)}
                aria-pressed={zoomed}
                aria-label={zoomed ? 'Уменьшить изображение' : 'Приблизить изображение'}
                className={cn(
                  'group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden sm:aspect-[5/5]',
                  zoomed && 'cursor-zoom-out',
                )}
              >
                {product.images.map((img, i) => (
                  <Image
                    key={img}
                    src={img}
                    alt={
                      i === 0
                        ? `${product.name} — студийный 3D-рендер, ракурс A`
                        : `${product.name} — студийный 3D-рендер, ракурс B`
                    }
                    fill
                    priority={i === 0}
                    sizes="(min-width: 1024px) 760px, 100vw"
                    className={cn(
                      'object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      i === photoIndex ? 'opacity-100' : 'opacity-0',
                      zoomed ? 'scale-[1.65]' : 'scale-100 group-hover:scale-[1.03]',
                    )}
                  />
                ))}
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss/35 via-transparent to-abyss/25" />
              </button>
            ) : (
              <div className="relative aspect-[4/5] w-full sm:aspect-[5/5]">
                <div className="absolute inset-0 bg-[radial-gradient(75%_65%_at_50%_42%,rgba(70,130,115,0.5)_0%,rgba(10,28,24,0.72)_56%,rgba(5,17,15,0.97)_100%)]" />
                <StageCanvas
                  key={`${product.slug}-${colorway?.id ?? 'default'}-${resetKey}`}
                  model={product.model}
                  colorway={colorway}
                  interactive
                  autoRotate={autoRotate}
                  shadow
                />
                <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
                  <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-fog/12 bg-abyss/70 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fog/70 backdrop-blur-md">
                    <Move3d size={13} className="text-mint" aria-hidden="true" /> Потяните · колесо — масштаб
                  </span>
                </div>
              </div>
            )}

            {/* Top badges */}
            <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-wrap gap-1.5">
              {product.badges?.includes('editor') && <span className="tag tag-signal">Выбор редакции</span>}
              {product.badges?.includes('new') && <span className="tag tag-mint">Новинка</span>}
              <span className="tag tag-glass hidden sm:inline-flex">{mode === '3d' ? 'Live 3D' : '3D-рендер студии'}</span>
            </div>

            {/* Mode toggle */}
            <div
              className="absolute right-4 top-4 z-10 flex rounded-full border border-fog/15 bg-abyss/65 p-1 backdrop-blur-md"
              role="group"
              aria-label="Вид товара"
            >
              <button
                type="button"
                onClick={() => setMode('photo')}
                aria-pressed={mode === 'photo'}
                className={cn(
                  'flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold transition-colors',
                  mode === 'photo' ? 'bg-fog text-ink' : 'text-fog/70 hover:text-fog',
                )}
              >
                Фото
              </button>
              <button
                type="button"
                onClick={() => setMode('3d')}
                aria-pressed={mode === '3d'}
                className={cn(
                  'flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold transition-colors',
                  mode === '3d' ? 'bg-fog text-ink' : 'text-fog/70 hover:text-fog',
                )}
              >
                <Rotate3d size={14} aria-hidden="true" /> 3D
              </button>
            </div>

            {/* 3D controls */}
            {mode === '3d' && (
              <div className="absolute right-4 top-16 z-10 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  aria-pressed={autoRotate}
                  aria-label={autoRotate ? 'Остановить автоповорот' : 'Включить автоповорот'}
                  className="grid h-9 w-9 place-items-center rounded-full border border-fog/15 bg-abyss/60 text-fog backdrop-blur-md transition-colors hover:bg-abyss/90"
                >
                  {autoRotate ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => setResetKey((k) => k + 1)}
                  aria-label="Сбросить ракурс 3D-модели"
                  className="grid h-9 w-9 place-items-center rounded-full border border-fog/15 bg-abyss/60 text-fog backdrop-blur-md transition-colors hover:bg-abyss/90"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Bottom caption */}
            <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden sm:block">
              {mode === 'photo' ? (
                <span className="flex items-center gap-2 rounded-full border border-fog/12 bg-abyss/65 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fog/70 backdrop-blur-md">
                  {zoomed ? <ZoomOut size={13} className="text-mint" aria-hidden="true" /> : <ZoomIn size={13} className="text-mint" aria-hidden="true" />}
                  {zoomed ? 'Нажмите, чтобы вернуть масштаб' : 'Нажмите на фото, чтобы приблизить'} · ракурс {photoIndex === 0 ? 'A' : 'B'}
                </span>
              ) : (
                <span className="flex items-center gap-2 rounded-full border border-fog/12 bg-abyss/65 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fog/70 backdrop-blur-md">
                  Цвет модели: {colorway?.name}
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          <div className="mt-2.5 flex items-center gap-2">
            {product.images.map((img, i) => {
              const active = mode === 'photo' && photoIndex === i;
              return (
                <button
                  key={img}
                  type="button"
                  onClick={() => {
                    setMode('photo');
                    setPhotoIndex(i);
                    setZoomed(false);
                  }}
                  aria-pressed={active}
                  aria-label={`Показать ракурс ${i === 0 ? 'A' : 'B'}`}
                  className={cn(
                    'relative h-[74px] w-[60px] shrink-0 overflow-hidden rounded-[14px] border-2 bg-[#0d2621] transition-all',
                    active ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100',
                  )}
                >
                  <Image src={img} alt="" fill sizes="60px" className="object-cover" />
                  <span className="absolute bottom-1 left-1 rounded bg-abyss/75 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-fog/80">
                    {i === 0 ? 'A' : 'B'}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMode('3d')}
              aria-pressed={mode === '3d'}
              className={cn(
                'flex h-[74px] flex-1 items-center justify-center gap-2 rounded-[14px] border-2 text-[12.5px] font-bold transition-all sm:flex-none sm:px-4',
                mode === '3d'
                  ? 'border-ink bg-ink text-fog'
                  : 'border-ink/10 bg-paper text-ink/75 hover:border-ink/30 hover:text-ink',
              )}
            >
              <Rotate3d size={17} aria-hidden="true" /> 3D-модель
            </button>
            <span className="ml-auto hidden text-right font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.14em] text-ink/38 md:block">
              {product.sku}
              <br />
              рендер проекта
            </span>
          </div>
        </div>

        <p className="mt-3 hidden px-1 text-[12px] leading-relaxed text-ink/45 lg:block">
          Изображения и 3D-модель созданы процедурно в этом проекте и не являются фотографиями реального товара.
        </p>
      </div>

      {/* Purchase panel */}
      <div className="lg:col-span-5">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink/50">
          {product.brand} · {product.typeLabel}
        </p>
        <h1 className="display-2 mt-3 text-ink">{product.name}</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-ink/68">{product.shortDescription}</p>

        <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
          <span className="font-display text-[clamp(2rem,3.4vw,2.6rem)] font-semibold leading-none tracking-[-0.05em] text-ink">
            {formatPrice(product.price)}
          </span>
          <span className="pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/42">
            демо-цена · артикул {product.sku}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/8 bg-ink/8 sm:grid-cols-4">
          {product.keySpecs.map((spec) => (
            <div key={spec.label} className="bg-white px-3.5 py-3">
              <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/42">{spec.label}</dt>
              <dd className="mt-1 font-display text-[13.5px] leading-tight tracking-[-0.02em] text-ink">{spec.value}</dd>
            </div>
          ))}
        </dl>

        {/* Colorway */}
        {product.colorways.length > 0 && (
          <div className="mt-6">
            <div className="flex items-baseline justify-between gap-3">
              <p className="field-label mb-0">Вариант</p>
              <p className="text-[13px] font-semibold text-ink" aria-live="polite">
                {colorway?.name}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5" role="group" aria-label="Выбор варианта товара">
              {product.colorways.map((c) => {
                const active = c.id === colorway?.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorwayId(c.id)}
                    aria-pressed={active}
                    aria-label={`Вариант: ${c.name}`}
                    title={c.name}
                    className={cn(
                      'relative grid h-11 w-11 place-items-center rounded-full border-2 transition-all',
                      active ? 'border-ink scale-105' : 'border-transparent hover:scale-105',
                    )}
                  >
                    <span
                      className="block h-8 w-8 rounded-full ring-1 ring-ink/10"
                      style={{
                        background: c.swatch.length > 1 ? `linear-gradient(135deg, ${c.swatch.join(', ')})` : c.swatch[0],
                      }}
                    />
                    {active && (
                      <span className="absolute -bottom-0.5 -right-0.5 grid h-4.5 w-4.5 place-items-center rounded-full bg-ink text-fog ring-2 ring-mist">
                        <Check size={10} strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Purchase controls */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <QtyStepper value={qty} onChange={setQty} max={20} label={`Количество: ${product.name}`} />
          <button type="button" onClick={handleAdd} className="btn btn-primary btn-lg min-w-[210px] flex-1">
            <ShoppingBag size={18} aria-hidden="true" /> В корзину · {formatPrice(product.price * qty)}
          </button>
          <button
            type="button"
            onClick={handleFavorite}
            aria-pressed={isFav}
            aria-label={isFav ? 'Убрать из избранного' : 'Добавить в избранное'}
            className="icon-btn h-[56px] w-[56px] text-ink"
            data-active={isFav}
          >
            <Heart size={19} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            aria-pressed={inCompare}
            aria-label={inCompare ? 'Убрать из сравнения' : 'Добавить к сравнению'}
            className="icon-btn h-[56px] w-[56px] text-ink"
            data-active={inCompare}
          >
            <GitCompareArrows size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={handleBuyNow}
            className="text-[13.5px] font-bold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-signal-dark hover:decoration-signal"
          >
            Купить сразу — перейти к оформлению
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40">оплата не списывается</span>
        </div>

        <ul className="mt-7 space-y-2.5 border-t border-ink/10 pt-6">
          {product.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2.5 text-[14px] leading-snug text-ink/80">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-fog">
                <Check size={12} strokeWidth={3} aria-hidden="true" />
              </span>
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-7 grid gap-2.5 rounded-[22px] border border-ink/8 bg-white p-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <Truck size={18} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
            <p className="text-[12.5px] leading-relaxed text-ink/65">
              <span className="font-bold text-ink">Доставка (демо).</span> Бесплатно от 8 000 ₽, иначе 490 ₽. Способ
              выбирается при оформлении.
            </p>
          </div>
          <div className="flex gap-3">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
            <p className="text-[12.5px] leading-relaxed text-ink/65">
              <span className="font-bold text-ink">Демо-режим.</span> Цены, наличие и характеристики тестовые, заказ
              сохраняется без реальной оплаты.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
