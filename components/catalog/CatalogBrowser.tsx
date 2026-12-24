'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Waves,
  X,
} from 'lucide-react';
import type { ActiveFacet, Family, FilterSelection, Product, SortKey } from '@/lib/types';
import { cn, formatNumber, formatPrice, pluralize } from '@/lib/format';
import {
  BRAND_OPTIONS,
  PURPOSE_OPTIONS,
  SORT_OPTIONS,
  familyFacets,
  filterProducts,
  isRangeActive,
  sortProducts,
  facetTextSearch,
} from '@/lib/filter-config';
import { familyLabels, familyShortLabels } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';
import { SonarRings } from '@/components/ui/Decor';

type FacetValue = { min?: number; max?: number } | string[];
type FacetState = Record<string, FacetValue>;
type FamilyFacetMap = Partial<Record<Family, FacetState>>;

const FAMILY_ORDER: Family[] = ['rods', 'reels', 'lures', 'lines', 'tackle'];

export interface CatalogBrowserProps {
  initialProducts: Product[];
  /** Pre-selected family tab ('all' shows every family in the list). */
  initialFamily?: Family | 'all';
  initialQuery?: string;
}

function uniqueFamilies(items: Product[]): Family[] {
  const set = new Set(items.map((p) => p.family));
  return FAMILY_ORDER.filter((f) => set.has(f));
}

function priceRangeOf(items: Product[]): { min: number; max: number; step: number } {
  if (items.length === 0) return { min: 0, max: 10000, step: 100 };
  const prices = items.map((p) => p.price);
  const step = 100;
  const min = Math.floor(Math.min(...prices) / step) * step;
  const max = Math.ceil(Math.max(...prices) / step) * step;
  return { min, max: max === min ? min + step : max, step };
}

function countBy<T extends string>(items: Product[], get: (p: Product) => T[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of items) {
    for (const key of get(p)) counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

function facetNumber(value: FacetValue | undefined, bound: 'min' | 'max', def: Extract<ActiveFacet, { kind: 'range' }>): number {
  if (!value || Array.isArray(value)) return bound === 'min' ? def.min : def.max;
  if (bound === 'min') return value.min ?? def.min;
  return value.max ?? def.max;
}

export function CatalogBrowser({ initialProducts, initialFamily = 'all', initialQuery = '' }: CatalogBrowserProps) {
  const families = useMemo(() => uniqueFamilies(initialProducts), [initialProducts]);
  const singleFamily = families.length === 1 ? families[0] : null;

  const bounds = useMemo(() => priceRangeOf(initialProducts), [initialProducts]);

  const [family, setFamily] = useState<Family | 'all'>(() => {
    if (singleFamily) return singleFamily;
    return initialFamily !== 'all' && families.includes(initialFamily) ? initialFamily : 'all';
  });
  const [query, setQuery] = useState(initialQuery);
  const [priceMin, setPriceMin] = useState(bounds.min);
  const [priceMax, setPriceMax] = useState(bounds.max);
  const [brands, setBrands] = useState<string[]>([]);
  const [purposes, setPurposes] = useState<string[]>([]);
  const [facets, setFacets] = useState<FamilyFacetMap>({});
  const [sort, setSort] = useState<SortKey>('recommended');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sheetOpen, setSheetOpen] = useState(false);

  const effectiveFamily: Family | 'all' = singleFamily ?? family;

  // Close the mobile filter sheet on Escape.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const familyScoped = useMemo(
    () => (effectiveFamily === 'all' ? initialProducts : initialProducts.filter((p) => p.family === effectiveFamily)),
    [initialProducts, effectiveFamily],
  );

  const brandCounts = useMemo(() => countBy(familyScoped, (p) => [p.brand]), [familyScoped]);
  const purposeCounts = useMemo(() => countBy(familyScoped, (p) => p.purpose), [familyScoped]);
  const tabCounts = useMemo(() => countBy(initialProducts, (p) => [p.family]), [initialProducts]);

  const activeFacets = effectiveFamily === 'all' ? undefined : facets[effectiveFamily];
  const hasPriceFilter = priceMin > bounds.min || priceMax < bounds.max;
  const priceFilter = { min: hasPriceFilter ? priceMin : undefined, max: hasPriceFilter ? priceMax : undefined };
  const priceActive = hasPriceFilter;

  const results = useMemo(() => {
    const textScoped = query.trim() ? familyScoped.filter((p) => facetTextSearch(p, query)) : familyScoped;
    const selection: FilterSelection = {
      priceMin: priceActive ? priceFilter.min : undefined,
      priceMax: priceActive ? priceFilter.max : undefined,
      brands: brands.length ? brands : undefined,
      purposes: purposes.length ? purposes : undefined,
      facets: activeFacets,
    };
    return sortProducts(filterProducts(textScoped, selection), sort);
  }, [familyScoped, query, priceActive, priceFilter.min, priceFilter.max, brands, purposes, activeFacets, sort]);

  const activeFacetCount = useMemo(() => {
    if (effectiveFamily === 'all' || !activeFacets) return 0;
    const defs = familyFacets[effectiveFamily];
    let count = 0;
    for (const def of defs) {
      const value = activeFacets[def.key];
      if (!value) continue;
      if (def.kind === 'range') {
        if (isRangeActive(def, value as { min?: number; max?: number })) count += 1;
      } else if (Array.isArray(value) && value.length > 0) {
        count += 1;
      }
    }
    return count;
  }, [effectiveFamily, activeFacets]);

  const activeFilterCount =
    activeFacetCount + brands.length + purposes.length + (priceActive ? 1 : 0) + (query.trim() ? 1 : 0);

  const toggleInArray = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const setFacetValue = (fam: Family, key: string, value: FacetValue | null) => {
    setFacets((prev) => {
      const current = { ...(prev[fam] ?? {}) };
      if (value === null) delete current[key];
      else current[key] = value;
      return { ...prev, [fam]: current };
    });
  };

  const resetAll = () => {
    setQuery('');
    setPriceMin(bounds.min);
    setPriceMax(bounds.max);
    setBrands([]);
    setPurposes([]);
    setFacets({});
  };

  const resetFamilyFacets = () => {
    if (effectiveFamily === 'all') return;
    setFacets((prev) => ({ ...prev, [effectiveFamily]: {} }));
  };

  const changePriceMin = (value: number) => {
    setPriceMin(Math.min(value, priceMax - bounds.step));
  };
  const changePriceMax = (value: number) => {
    setPriceMax(Math.max(value, priceMin + bounds.step));
  };

  const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (query.trim()) chips.push({ key: 'q', label: `Поиск: «${query.trim()}»`, onRemove: () => setQuery('') });
  if (priceActive) {
    chips.push({
      key: 'price',
      label: `Цена: ${formatNumber(priceMin)} – ${formatNumber(priceMax)} ₽`,
      onRemove: () => {
        setPriceMin(bounds.min);
        setPriceMax(bounds.max);
      },
    });
  }
  for (const b of brands) {
    chips.push({ key: `brand-${b}`, label: `Бренд: ${b}`, onRemove: () => setBrands((prev) => prev.filter((v) => v !== b)) });
  }
  for (const p of purposes) {
    const label = PURPOSE_OPTIONS.find((o) => o.value === p)?.label ?? p;
    chips.push({ key: `purpose-${p}`, label: `Назначение: ${label}`, onRemove: () => setPurposes((prev) => prev.filter((v) => v !== p)) });
  }
  if (effectiveFamily !== 'all' && activeFacets) {
    for (const def of familyFacets[effectiveFamily]) {
      const value = activeFacets[def.key];
      if (!value) continue;
      if (def.kind === 'range') {
        const range = value as { min?: number; max?: number };
        if (!isRangeActive(def, range)) continue;
        const lo = range.min ?? def.min;
        const hi = range.max ?? def.max;
        chips.push({
          key: `facet-${def.key}`,
          label: `${def.label}: ${formatNumber(lo, 2)} – ${formatNumber(hi, 2)}${def.unit ? ` ${def.unit}` : ''}`,
          onRemove: () => setFacetValue(effectiveFamily, def.key, null),
        });
      } else if (Array.isArray(value)) {
        for (const v of value) {
          const optionLabel = def.options.find((o) => o.value === v)?.label ?? v;
          chips.push({
            key: `facet-${def.key}-${v}`,
            label: `${def.label}: ${optionLabel}`,
            onRemove: () =>
              setFacetValue(
                effectiveFamily,
                def.key,
                value.filter((x) => x !== v).length ? value.filter((x) => x !== v) : null,
              ),
          });
        }
      }
    }
  }

  const panel = (
    <div className="flex flex-col gap-7">
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="field-label mb-0">Поиск по разделу</p>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[11.5px] font-semibold text-ink/45 underline-offset-2 hover:text-ink hover:underline"
            >
              очистить
            </button>
          )}
        </div>
        <div className="relative mt-2.5">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Например, «воблер 90» или «шнур»"
            aria-label="Поиск по разделу каталога"
            autoComplete="off"
            spellCheck={false}
            className="h-11 w-full rounded-full border border-ink/12 bg-white pl-10 pr-3 text-[13.5px] font-medium text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-ink"
          />
        </div>
      </div>

      {/* Price */}
      <fieldset>
        <legend className="field-label">Цена, ₽</legend>
        <div className="space-y-4 pt-1">
          <div>
            <div className="mb-2 flex items-center justify-between text-[12.5px] text-ink/60">
              <span>от</span>
              <span className="mono text-[12.5px] font-semibold text-ink">{formatNumber(priceMin)} ₽</span>
            </div>
            <input
              type="range"
              className="range-input"
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              value={priceMin}
              onChange={(e) => changePriceMin(Number(e.target.value))}
              aria-label="Минимальная цена"
            />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-[12.5px] text-ink/60">
              <span>до</span>
              <span className="mono text-[12.5px] font-semibold text-ink">{formatNumber(priceMax)} ₽</span>
            </div>
            <input
              type="range"
              className="range-input"
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              value={priceMax}
              onChange={(e) => changePriceMax(Number(e.target.value))}
              aria-label="Максимальная цена"
            />
          </div>
        </div>
      </fieldset>

      {/* Brand */}
      <fieldset>
        <legend className="field-label">Бренд</legend>
        <div className="mt-1 flex flex-col">
          {BRAND_OPTIONS.map((b) => {
            const count = brandCounts[b.value] ?? 0;
            const checked = brands.includes(b.value);
            return (
              <label key={b.value} className={cn('check-row', count === 0 && 'opacity-45')}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => setBrands((prev) => toggleInArray(prev, b.value))}
                />
                <span className="check-box">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="flex-1">{b.label}</span>
                <span className="mono text-[11px] text-ink/40">{count}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Purpose */}
      <fieldset>
        <legend className="field-label">Назначение</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PURPOSE_OPTIONS.map((p) => {
            const count = purposeCounts[p.value] ?? 0;
            const active = purposes.includes(p.value);
            return (
              <button
                key={p.value}
                type="button"
                className="chip h-9"
                data-active={active}
                aria-pressed={active}
                disabled={count === 0 && !active}
                onClick={() => setPurposes((prev) => toggleInArray(prev, p.value))}
              >
                {p.label}
                <span className={cn('mono text-[10px]', active ? 'text-fog/60' : 'text-ink/40')}>{count}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Family facets */}
      {effectiveFamily !== 'all' ? (
        <div className="border-t border-ink/8 pt-6">
          <div className="flex items-center justify-between gap-3">
            <p className="field-label mb-0">Характеристики · {familyShortLabels[effectiveFamily]}</p>
            {activeFacetCount > 0 && (
              <button
                type="button"
                onClick={resetFamilyFacets}
                className="text-[11.5px] font-semibold text-ink/45 underline-offset-2 hover:text-ink hover:underline"
              >
                сбросить
              </button>
            )}
          </div>
          <div className="mt-1 divide-y divide-ink/7">
            {familyFacets[effectiveFamily].map((def) => (
              <FacetControl
                key={def.key}
                def={def}
                value={activeFacets?.[def.key]}
                familyScoped={familyScoped.filter((p) => p.family === effectiveFamily)}
                onChange={(value) => setFacetValue(effectiveFamily, def.key, value)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-ink/[0.025] p-4">
          <p className="text-[12.5px] font-semibold text-ink/75">Характеристики по категориям</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-ink/52">
            Выберите категорию выше — удилища, катушки, приманки, лески или оснастки, — чтобы открыть фильтры по длине,
            тесту, весу, заглублению и другим параметрам.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {families.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFamily(f)}
                className="rounded-full border border-ink/12 bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink/75 transition-colors hover:border-ink/35 hover:text-ink"
              >
                {familyShortLabels[f]}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeFilterCount > 0 && (
        <button type="button" onClick={resetAll} className="btn btn-ghost-ink btn-sm w-full">
          <RotateCcw size={14} aria-hidden="true" /> Сбросить все фильтры
        </button>
      )}
    </div>
  );

  return (
    <div className="grid items-start gap-7 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[292px_minmax(0,1fr)]">
      {/* Desktop filter panel */}
      <aside className="sticky top-[92px] hidden max-h-[calc(100svh-112px)] overflow-y-auto rounded-[24px] p-5 thin-scroll filter-panel lg:block" aria-label="Фильтры каталога">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal size={15} aria-hidden="true" />
          <span className="font-display text-[15px] tracking-[-0.03em] text-ink">Фильтры</span>
          {activeFilterCount > 0 && (
            <span className="ml-auto rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-semibold text-fog">
              {activeFilterCount}
            </span>
          )}
        </div>
        {panel}
      </aside>

      <div className="min-w-0">
        {/* Family tabs */}
        {families.length > 1 && (
          <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Категории снастей">
            <button
              type="button"
              role="tab"
              aria-selected={effectiveFamily === 'all'}
              className="chip shrink-0"
              data-active={effectiveFamily === 'all'}
              onClick={() => setFamily('all')}
            >
              Все <span className="mono text-[10px] opacity-55">{initialProducts.length}</span>
            </button>
            {families.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={effectiveFamily === f}
                className="chip shrink-0"
                data-active={effectiveFamily === f}
                onClick={() => setFamily(f)}
              >
                {familyLabels[f]} <span className="mono text-[10px] opacity-55">{tabCounts[f] ?? 0}</span>
              </button>
            ))}
          </div>
        )}

        {effectiveFamily === 'all' && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-ink/8 bg-white/70 px-4 py-3 text-[12.5px] text-ink/58">
            <Waves size={15} className="shrink-0 text-signal-dark" aria-hidden="true" />
            Показаны все категории. Выберите категорию, чтобы фильтровать по характеристикам: длине, тесту, весу и
            заглублению.
          </div>
        )}

        {/* Toolbar */}
        <div className="sticky top-[72px] z-30 -mx-1 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-ink/8 bg-mist/92 px-3 py-2.5 backdrop-blur-md sm:px-4">
          <p className="text-[13px] font-semibold text-ink" aria-live="polite">
            {pluralize(results.length, 'позиция', 'позиции', 'позиций')}
            {results.length !== familyScoped.length && (
              <span className="font-normal text-ink/48"> из {familyScoped.length}</span>
            )}
            {query.trim() && results.length !== familyScoped.length && (
              <span className="font-normal text-ink/48"> по запросу</span>
            )}
          </p>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="btn btn-dark btn-sm lg:hidden"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal size={14} aria-hidden="true" /> Фильтры
              {activeFilterCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1 font-mono text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <label className="relative">
              <span className="sr-only">Сортировка</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-10 cursor-pointer appearance-none rounded-full border border-ink/12 bg-white pl-4 pr-9 text-[12.5px] font-semibold text-ink outline-none transition-colors hover:border-ink/35 focus:border-ink"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/45" aria-hidden="true" />
            </label>

            <div className="hidden items-center rounded-full border border-ink/12 bg-white p-1 sm:flex" role="group" aria-label="Вид списка">
              <button
                type="button"
                onClick={() => setView('grid')}
                aria-pressed={view === 'grid'}
                aria-label="Сеткой"
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-full transition-colors',
                  view === 'grid' ? 'bg-ink text-fog' : 'text-ink/55 hover:text-ink',
                )}
              >
                <LayoutGrid size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                aria-pressed={view === 'list'}
                aria-label="Списком"
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-full transition-colors',
                  view === 'list' ? 'bg-ink text-fog' : 'text-ink/55 hover:text-ink',
                )}
              >
                <List size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Active chips */}
        {chips.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/15 bg-white pl-3 pr-2 text-[12px] font-semibold text-ink/80 transition-colors hover:border-ink/40 hover:text-ink"
                aria-label={`Убрать фильтр: ${chip.label}`}
              >
                {chip.label}
                <span className="grid h-5 w-5 place-items-center rounded-full bg-ink/6">
                  <X size={11} aria-hidden="true" />
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={resetAll}
              className="text-[12px] font-semibold text-signal-dark underline-offset-2 hover:underline"
            >
              Сбросить всё
            </button>
          </div>
        )}

        {/* Results */}
        {results.length === 0 ? (
          <div className="rounded-[28px] border border-ink/8 bg-white px-6 py-16 text-center sm:py-20">
            <div className="relative mx-auto grid h-28 w-28 place-items-center rounded-full border border-ink/10">
              <SonarRings tone="ink" count={3} />
              <Search size={26} className="relative text-ink/60" aria-hidden="true" />
            </div>
            <h3 className="mt-6 font-display text-[24px] tracking-[-0.04em] text-ink">Здесь пока тихо</h3>
            <p className="mx-auto mt-2.5 max-w-md text-[14px] leading-relaxed text-ink/58">
              {query.trim()
                ? `По запросу «${query.trim()}» ничего не нашлось. Попробуйте изменить формулировку или сбросить фильтры.`
                : 'С такими фильтрами товаров нет. Попробуйте расширить диапазон цены или снять часть условий.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={resetAll} className="btn btn-dark btn-sm">
                <RotateCcw size={14} aria-hidden="true" /> Сбросить фильтры
              </button>
              {effectiveFamily !== 'all' && families.length > 1 && (
                <button type="button" onClick={() => setFamily('all')} className="btn btn-ghost-ink btn-sm">
                  Показать все категории
                </button>
              )}
            </div>
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
            {results.map((product, i) => (
              <ProductCard
                key={product.slug}
                product={product}
                priority={i < 3}
                sizes="(min-width: 1536px) 280px, (min-width: 1280px) 30vw, (min-width: 640px) 45vw, 50vw"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {results.map((product) => (
              <ProductCard key={product.slug} product={product} variant="list" />
            ))}
          </div>
        )}

        <p className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-relaxed text-ink/45">
          <span>Все позиции и цены — демонстрационные.</span>
          <span aria-hidden="true">·</span>
          <span>Рендеры товаров созданы процедурными 3D-моделями проекта.</span>
          {results.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>Средняя цена в подборке: {formatPrice(results.reduce((s, p) => s + p.price, 0) / results.length)}</span>
            </>
          )}
        </p>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden" role="presentation">
            <motion.div
              className="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSheetOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Фильтры каталога"
              className="fixed inset-x-0 bottom-0 z-[85] flex max-h-[88svh] flex-col rounded-t-[28px] bg-mist text-ink shadow-[0_-30px_80px_-30px_rgba(0,0,0,0.5)]"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between gap-3 border-b border-ink/8 px-5 py-4">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  <h2 className="font-display text-[18px] tracking-[-0.03em] text-ink">Фильтры</h2>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-semibold text-fog">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Закрыть фильтры"
                  className="icon-btn h-9 w-9 text-ink"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
              <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5" data-lenis-prevent>
                {panel}
              </div>
              <div className="border-t border-ink/8 bg-white px-5 py-4">
                <button type="button" onClick={() => setSheetOpen(false)} className="btn btn-primary w-full">
                  Показать {pluralize(results.length, 'позицию', 'позиции', 'позиций')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FacetControl({
  def,
  value,
  familyScoped,
  onChange,
}: {
  def: ActiveFacet;
  value: FacetValue | undefined;
  familyScoped: Product[];
  onChange: (value: FacetValue | null) => void;
}) {
  const [open, setOpen] = useState<boolean>(() => Array.isArray(value) && value.length > 0);

  if (def.kind === 'range') {
    const lo = facetNumber(value, 'min', def);
    const hi = facetNumber(value, 'max', def);
    const active = isRangeActive(def, { min: lo, max: hi });
    const decimals = def.format === 'decimal' ? (def.step < 0.1 ? 2 : 1) : 0;

    const update = (nextMin: number, nextMax: number) => {
      if (nextMin <= def.min + 1e-9 && nextMax >= def.max - 1e-9) onChange(null);
      else onChange({ min: nextMin > def.min ? nextMin : undefined, max: nextMax < def.max ? nextMax : undefined });
    };

    return (
      <div className="py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13.5px] font-bold text-ink">{def.label}</p>
          {active && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-[11px] font-semibold text-ink/40 underline-offset-2 hover:text-ink hover:underline"
            >
              сброс
            </button>
          )}
        </div>
        <p className="mono mt-1 text-[11.5px] text-ink/55">
          {formatNumber(lo, decimals)} – {formatNumber(hi, decimals)} {def.unit ?? ''}
        </p>
        <div className="mt-3 space-y-2.5">
          <input
            type="range"
            className="range-input"
            min={def.min}
            max={def.max}
            step={def.step}
            value={lo}
            onChange={(e) => update(Math.min(Number(e.target.value), hi - def.step / 2), hi)}
            aria-label={`${def.label}: минимум`}
          />
          <input
            type="range"
            className="range-input"
            min={def.min}
            max={def.max}
            step={def.step}
            value={hi}
            onChange={(e) => update(lo, Math.max(Number(e.target.value), lo + def.step / 2))}
            aria-label={`${def.label}: максимум`}
          />
        </div>
        {def.hint && <p className="mt-2.5 text-[11.5px] leading-snug text-ink/45">{def.hint}</p>}
      </div>
    );
  }

  const selected = Array.isArray(value) ? value : [];
  const toggle = (opt: string) => {
    const next = selected.includes(opt) ? selected.filter((v) => v !== opt) : [...selected, opt];
    if (next.length > 0) setOpen(true);
    onChange(next.length ? next : null);
  };

  const counts: Record<string, number> = {};
  for (const p of familyScoped) {
    const raw = p.facets[def.key];
    if (raw !== undefined) counts[String(raw)] = (counts[String(raw)] ?? 0) + 1;
  }

  return (
    <div className="py-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="text-[13.5px] font-bold text-ink">
          {def.label}
          {selected.length > 0 && (
            <span className="ml-2 rounded-full bg-ink px-1.5 py-0.5 font-mono text-[10px] font-semibold text-fog">
              {selected.length}
            </span>
          )}
        </span>
        <ChevronDown
          size={15}
          className={cn('shrink-0 text-ink/45 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="mt-2 flex flex-col">
          {def.options.map((opt) => {
            const checked = selected.includes(opt.value);
            const count = counts[opt.value] ?? 0;
            return (
              <label key={opt.value} className={cn('check-row', count === 0 && !checked && 'opacity-45')}>
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(opt.value)} />
                <span className="check-box">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="flex-1">{opt.label}</span>
                <span className="mono text-[11px] text-ink/40">{count}</span>
              </label>
            );
          })}
        </div>
      )}
      {def.hint && <p className="mt-2 text-[11.5px] leading-snug text-ink/45">{def.hint}</p>}
    </div>
  );
}
