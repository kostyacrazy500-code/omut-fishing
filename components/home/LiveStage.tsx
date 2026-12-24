'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Fish, Plus, RotateCcw, Waves, X } from 'lucide-react';
import { toast } from 'sonner';
import { getProduct, requireProduct } from '@/lib/products';
import { cn, formatPrice } from '@/lib/format';
import { useShopStore } from '@/lib/store/shop-store';
import type { LiveMode } from '@/components/three/LiveScene';

const LiveCanvas = dynamic(() => import('@/components/three/LiveScene').then((m) => m.LiveScene), {
  ssr: false,
  loading: () => <div className="stage-loading" aria-hidden="true" />,
});

const LIVE_SLUGS = [
  'shad-pulse-90sp',
  'minnow-drift-110f',
  'cyclone-12',
  'vereteno-7',
  'pulse-shad-45',
  'helix-4000',
  'vector-s802mh',
  'micro-bug-45f',
];
const LIVE_ITEMS = LIVE_SLUGS.map((slug) => requireProduct(slug));
const MOUNT_MARGIN = '420px 0px';

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Full-screen interactive 3D "акватория": eight realistic models swim across the whole viewport,
 * flee from (or drift toward) the cursor, and can be caught with a click or chip to reveal a product card.
 */
export function LiveStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const [mode, setMode] = useState<LiveMode>('scare');
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [caught, setCaught] = useState<string[]>([]);

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const compact = useMediaQuery('(max-width: 767px)');
  const addToCart = useShopStore((s) => s.addToCart);
  const openCart = useShopStore((s) => s.openCart);

  // Lazy-mount WebGL slightly before the section scrolls into view.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timer = window.setTimeout(() => setMounted(true), 0);
      return () => window.clearTimeout(timer);
    }
    let cancelled = false;
    let idleId: number | undefined;
    let timerId: number | undefined;
    const schedule = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(() => {
          if (!cancelled) setMounted(true);
        }, { timeout: 700 });
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) setMounted(true);
        }, 140);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          schedule();
        }
      },
      { rootMargin: MOUNT_MARGIN },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (idleId !== undefined) {
        const win = window as Window & { cancelIdleCallback?: (id: number) => void };
        win.cancelIdleCallback?.(idleId);
      }
    };
  }, []);

  // Pause the render loop whenever the section leaves the viewport.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timer = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(timer);
    }
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleHover = useCallback((slug: string | null) => setHovered(slug), []);

  const handleCatch = useCallback((slug: string) => {
    setSelected(slug);
    setCaught((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  }, []);

  const handleReset = () => {
    setCaught([]);
    setSelected(null);
    setHovered(null);
  };

  const selectedProduct = selected ? getProduct(selected) : undefined;

  const handleAdd = () => {
    if (!selectedProduct) return;
    const added = addToCart(selectedProduct.slug, { qty: 1 });
    if (added) {
      toast.success('Добавлено в корзину', {
        description: `${selectedProduct.name} · ${formatPrice(selectedProduct.price)}`,
        action: { label: 'Открыть корзину', onClick: () => openCart() },
      });
    }
  };

  const scaleMarks = LIVE_ITEMS.length;

  return (
    <section
      ref={sectionRef}
      id="live"
      aria-labelledby="live-title"
      className="relative isolate flex h-[100svh] min-h-[660px] flex-col overflow-hidden bg-abyss text-fog"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Depth backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_38%,#123a32_0%,#0a201c_44%,#05110f_80%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_48%_at_80%_16%,rgba(255,90,42,0.16)_0%,rgba(255,90,42,0)_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(52%_42%_at_14%_84%,rgba(159,219,201,0.14)_0%,rgba(159,219,201,0)_72%)]" />
        <div className="dot-grid-dark absolute inset-0 opacity-25 [mask-image:radial-gradient(75%_65%_at_50%_50%,#000_20%,transparent_100%)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgba(5,17,15,0.92)_0%,rgba(5,17,15,0)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-[linear-gradient(0deg,rgba(5,17,15,0.94)_0%,rgba(5,17,15,0)_100%)]" />
        {/* Legibility scrim behind the headline so passing models never fight the text */}
        <div className="absolute inset-0 bg-[radial-gradient(72%_46%_at_18%_20%,rgba(5,17,15,0.86)_0%,rgba(5,17,15,0.56)_46%,rgba(5,17,15,0)_80%)] sm:bg-[radial-gradient(50%_44%_at_20%_26%,rgba(5,17,15,0.8)_0%,rgba(5,17,15,0.44)_48%,rgba(5,17,15,0)_82%)]" />
        {!reduceMotion && <div className="live-sweep" />}
      </div>

      {/* Live WebGL layer */}
      {mounted ? (
        <div className="absolute inset-0" style={{ touchAction: 'pan-y' }}>
          <LiveCanvas
            items={LIVE_ITEMS}
            still={reduceMotion}
            compact={compact}
            active={inView}
            mode={mode}
            selected={selected}
            hovered={hovered}
            caught={caught}
            onHover={handleHover}
            onCatch={handleCatch}
          />
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute left-[14%] top-[40%] h-44 w-44 rounded-full bg-mint/10 blur-3xl" />
          <div className="absolute right-[16%] top-[46%] h-56 w-56 rounded-full bg-signal/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-mint/10" />
        </div>
      )}

      {/* Overlay UI */}
      <div className="wrap pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col pb-5 pt-[92px] sm:pb-8 sm:pt-[122px]">
        <div className="flex items-start justify-between gap-4">
          <div className="max-w-[640px]">
            <p className="eyebrow text-mint/80">01 / Гидролокатор · Live 3D</p>
            <h2
              id="live-title"
              className="mt-4 font-display text-[clamp(1.9rem,4.2vw,3.9rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fog"
            >
              Восемь моделей.
              <br className="hidden sm:block" /> <span className="text-mint">Одна акватория.</span>
            </h2>
            <p className="mt-4 hidden max-w-[48ch] text-[14.5px] leading-relaxed text-fog/65 md:block">
              Ведите курсором по экрану: в режиме «Отпугивать» модели разбегаются от него, в режиме «Приманивать» —
              подплывают ближе. Кликните по модели, чтобы поймать её и открыть карточку.
            </p>
            <p className="mt-3 max-w-[38ch] text-[13px] leading-relaxed text-fog/60 md:hidden">
              Коснитесь модели или чипа внизу, чтобы поймать её и открыть карточку.
            </p>
          </div>

          <div className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fog/45">Улов</span>
            <span className="font-display text-[clamp(1.4rem,2.4vw,2.1rem)] font-semibold leading-none tracking-[-0.04em] text-fog tabular">
              {caught.length}
              <span className="text-fog/35"> / {scaleMarks}</span>
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {LIVE_ITEMS.map((p) => (
                <span
                  key={p.slug}
                  className={cn(
                    'h-1.5 w-4 rounded-full transition-colors duration-300',
                    caught.includes(p.slug) ? 'bg-signal' : 'bg-fog/15',
                  )}
                />
              ))}
            </div>
            {caught.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="pointer-events-auto mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fog/45 underline decoration-fog/25 underline-offset-4 transition-colors hover:text-fog"
              >
                <RotateCcw size={11} aria-hidden="true" /> Сбросить улов
              </button>
            )}
          </div>
        </div>

        {/* Mode switch + compact counter */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Поведение моделей у курсора"
            className="pointer-events-auto inline-flex rounded-full border border-fog/15 bg-abyss/60 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              aria-pressed={mode === 'scare'}
              onClick={() => setMode('scare')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-200',
                mode === 'scare' ? 'bg-signal text-white shadow-[0_8px_22px_-8px_rgba(255,90,42,0.9)]' : 'text-fog/60 hover:text-fog',
              )}
            >
              <Waves size={13} aria-hidden="true" /> Отпугивать
            </button>
            <button
              type="button"
              aria-pressed={mode === 'lure'}
              onClick={() => setMode('lure')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-200',
                mode === 'lure' ? 'bg-mint text-ink shadow-[0_8px_22px_-8px_rgba(159,219,201,0.9)]' : 'text-fog/60 hover:text-fog',
              )}
            >
              <Fish size={13} aria-hidden="true" /> Приманивать
            </button>
          </div>
          <span className="ml-auto inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fog/55 sm:hidden">
            Поймано {caught.length} / {scaleMarks}
          </span>
          <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fog/40 lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
            Модели процедурные · данные демо
          </span>
        </div>

        {/* Catch card + product chips */}
        <div className="mt-auto flex flex-col gap-3 pt-4">
          <p className="sr-only" aria-live="polite">
            {selectedProduct ? `Поймано: ${selectedProduct.name}` : ''}
          </p>

          {selectedProduct && (
            <div
              key={selectedProduct.slug}
              className="live-card pointer-events-auto relative flex w-full max-w-[490px] items-center gap-3.5 rounded-[22px] border border-fog/15 bg-abyss/85 p-3 pr-11 shadow-[0_30px_70px_-24px_rgba(0,0,0,0.92)] backdrop-blur-xl sm:gap-4 sm:p-4 sm:pr-12"
            >
              <Image
                src={selectedProduct.images[0]}
                alt=""
                width={96}
                height={96}
                className="hidden h-[80px] w-[80px] shrink-0 rounded-2xl border border-fog/10 bg-deep object-cover sm:block"
              />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-mint/85">
                  <span>Улов · {selectedProduct.brand}</span>
                  <span className="text-fog/30">/</span>
                  <span className="text-fog/55">{selectedProduct.typeLabel}</span>
                </p>
                <p className="mt-1 truncate font-display text-[17px] font-semibold leading-tight tracking-[-0.02em] text-fog sm:text-[19px]">
                  {selectedProduct.name}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="font-display text-[17px] font-semibold tabular text-fog">
                    {formatPrice(selectedProduct.price)}
                  </span>
                  <Link href={`/product/${selectedProduct.slug}`} className="btn btn-ghost btn-sm">
                    Открыть товар <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  <button type="button" onClick={handleAdd} className="btn btn-primary btn-sm">
                    <Plus size={15} aria-hidden="true" /> В корзину
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Закрыть карточку улова"
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-fog/15 text-fog/60 transition-colors hover:border-fog/40 hover:text-fog"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Товары в акватории"
            className="no-scrollbar pointer-events-auto -mx-[clamp(18px,4vw,60px)] flex gap-2 overflow-x-auto px-[clamp(18px,4vw,60px)] pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {LIVE_ITEMS.map((p, i) => {
              const isCaught = caught.includes(p.slug);
              const isSelected = selected === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => handleCatch(p.slug)}
                  aria-pressed={isSelected}
                  className={cn(
                    'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-[0.1em] backdrop-blur-md transition-all duration-200',
                    isSelected
                      ? 'border-mint bg-mint text-ink shadow-[0_0_26px_-6px_rgba(159,219,201,0.7)]'
                      : isCaught
                        ? 'border-mint/35 bg-mint/10 text-mint hover:border-mint/70'
                        : 'border-fog/15 bg-abyss/60 text-fog/70 hover:border-fog/40 hover:text-fog',
                  )}
                >
                  <span
                    className={cn(
                      'font-display text-[11px] font-semibold tabular',
                      isSelected ? 'text-ink/60' : 'text-fog/35',
                    )}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vertical telemetry caption */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 rotate-90 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.4em] text-fog/25 xl:block"
      >
        Эхолот · 200 кГц · Глубина 04.2 м
      </span>
    </section>
  );
}
