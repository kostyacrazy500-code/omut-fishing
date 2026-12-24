import type { ActiveFacet, Family, FilterSelection, Product, SortKey } from '@/lib/types';
import {
  ACTION_LABELS,
  LINE_KIND_LABELS,
  LURE_TYPE_LABELS,
  REEL_KIND_LABELS,
  ROD_KIND_LABELS,
  TACKLE_KIND_LABELS,
  normalizeText,
} from './format';

export const PRICE_BOUNDS = { min: 0, max: 20000, step: 500 };

export const PURPOSE_OPTIONS = [
  { value: 'spinning', label: 'Спиннинг' },
  { value: 'feeder', label: 'Фидер' },
  { value: 'float', label: 'Поплавок' },
];

export const BRAND_OPTIONS = [
  { value: 'OMUT', label: 'OMUT' },
  { value: 'Северный берег', label: 'Северный берег' },
  { value: 'Глубина', label: 'Глубина' },
  { value: 'Таймень Лаб', label: 'Таймень Лаб' },
];

function options(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

export const familyFacets: Record<Family, ActiveFacet[]> = {
  rods: [
    {
      key: 'length_m',
      label: 'Длина удилища',
      kind: 'range',
      min: 2.2,
      max: 6,
      step: 0.1,
      unit: 'м',
      format: 'decimal',
    },
    {
      key: 'test_g',
      label: 'Тест, верхняя граница',
      kind: 'range',
      min: 10,
      max: 120,
      step: 2,
      unit: 'г',
      format: 'integer',
      hint: 'Верхний тест приманки для спиннинга или кормушки для фидера.',
    },
    {
      key: 'weight_g',
      label: 'Вес удилища',
      kind: 'range',
      min: 100,
      max: 245,
      step: 5,
      unit: 'г',
      format: 'integer',
    },
    { key: 'action', label: 'Строй', kind: 'multi', options: options(ACTION_LABELS) },
    { key: 'rodKind', label: 'Тип удилища', kind: 'multi', options: options(ROD_KIND_LABELS) },
  ],
  reels: [
    {
      key: 'size',
      label: 'Размер шпули',
      kind: 'range',
      min: 2000,
      max: 5000,
      step: 500,
      format: 'integer',
    },
    {
      key: 'gear_ratio',
      label: 'Передаточное число',
      kind: 'range',
      min: 4.5,
      max: 7.5,
      step: 0.1,
      format: 'decimal',
    },
    {
      key: 'drag_kg',
      label: 'Фрикцион',
      kind: 'range',
      min: 4,
      max: 10,
      step: 0.5,
      unit: 'кг',
      format: 'decimal',
    },
    {
      key: 'weight_g',
      label: 'Вес катушки',
      kind: 'range',
      min: 160,
      max: 300,
      step: 5,
      unit: 'г',
      format: 'integer',
    },
    { key: 'reelKind', label: 'Тип катушки', kind: 'multi', options: options(REEL_KIND_LABELS) },
  ],
  lures: [
    { key: 'weight_g', label: 'Вес приманки', kind: 'range', min: 5, max: 20, step: 1, unit: 'г', format: 'integer' },
    { key: 'length_mm', label: 'Длина', kind: 'range', min: 45, max: 120, step: 5, unit: 'мм', format: 'integer' },
    {
      key: 'depth_m',
      label: 'Заглубление',
      kind: 'range',
      min: 0.5,
      max: 2.5,
      step: 0.1,
      unit: 'м',
      format: 'decimal',
    },
    { key: 'lureType', label: 'Тип приманки', kind: 'multi', options: options(LURE_TYPE_LABELS) },
  ],
  lines: [
    {
      key: 'diameter_mm',
      label: 'Диаметр',
      kind: 'range',
      min: 0.14,
      max: 0.3,
      step: 0.01,
      unit: 'мм',
      format: 'decimal',
    },
    {
      key: 'strength_kg',
      label: 'Разрывная нагрузка',
      kind: 'range',
      min: 4,
      max: 9,
      step: 0.1,
      unit: 'кг',
      format: 'decimal',
    },
    {
      key: 'length_m',
      label: 'Длина размотки',
      kind: 'range',
      min: 50,
      max: 150,
      step: 25,
      unit: 'м',
      format: 'integer',
    },
    { key: 'lineKind', label: 'Тип лески', kind: 'multi', options: options(LINE_KIND_LABELS) },
  ],
  tackle: [
    {
      key: 'weight_g',
      label: 'Рабочий вес',
      kind: 'range',
      min: 1,
      max: 60,
      step: 1,
      unit: 'г',
      format: 'integer',
      hint: 'Вес груза, поплавка или кормушки. Позиции без веса (крючки, аксессуары) остаются в выдаче, пока фильтр не задействован.',
    },
    { key: 'pack', label: 'Количество в упаковке', kind: 'range', min: 1, max: 20, step: 1, unit: 'шт.', format: 'integer' },
    { key: 'tackleKind', label: 'Тип оснастки', kind: 'multi', options: options(TACKLE_KIND_LABELS) },
  ],
};

const facetIndex = new Map<string, ActiveFacet>();
for (const list of Object.values(familyFacets)) {
  for (const facet of list) facetIndex.set(`${facet.kind === 'range' ? 'r' : 'm'}:${facet.key}`, facet);
}

export function getFacetDef(family: Family, key: string): ActiveFacet | undefined {
  return familyFacets[family]?.find((f) => f.key === key);
}

export function isRangeActive(facet: Extract<ActiveFacet, { kind: 'range' }>, value: { min?: number; max?: number } | undefined): boolean {
  if (!value) return false;
  if (value.min !== undefined && value.min > facet.min + facet.step / 2) return true;
  if (value.max !== undefined && value.max < facet.max - facet.step / 2) return true;
  return false;
}

export function filterProducts(items: Product[], selection: FilterSelection): Product[] {
  const { priceMin, priceMax, brands, purposes, facets } = selection;
  return items.filter((product) => {
    if (priceMin !== undefined && product.price < priceMin) return false;
    if (priceMax !== undefined && product.price > priceMax) return false;
    if (brands && brands.length > 0 && !brands.includes(product.brand)) return false;
    if (purposes && purposes.length > 0 && !product.purpose.some((p) => purposes.includes(p))) return false;
    if (facets) {
      for (const [key, raw] of Object.entries(facets)) {
        const def = getFacetDef(product.family, key);
        if (!def) continue;
        const value = product.facets[key];
        if (def.kind === 'multi') {
          const selected = raw as string[];
          if (!selected || selected.length === 0) continue;
          if (value === undefined || !selected.includes(String(value))) return false;
        } else {
          const range = raw as { min?: number; max?: number };
          if (!isRangeActive(def, range)) continue;
          if (typeof value !== 'number' || Number.isNaN(value)) return false;
          if (range.min !== undefined && value < range.min - 1e-9) return false;
          if (range.max !== undefined && value > range.max + 1e-9) return false;
        }
      }
    }
    return true;
  });
}

export function sortProducts(items: Product[], sort: SortKey): Product[] {
  const cloned = [...items];
  switch (sort) {
    case 'price-asc':
      return cloned.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name, 'ru'));
    case 'price-desc':
      return cloned.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name, 'ru'));
    case 'new':
      return cloned.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.name.localeCompare(b.name, 'ru'));
    case 'recommended':
    default:
      return cloned.sort((a, b) => {
        const scoreA = (a.badges?.includes('editor') ? 2 : 0) + (a.badges?.includes('new') ? 1 : 0);
        const scoreB = (b.badges?.includes('editor') ? 2 : 0) + (b.badges?.includes('new') ? 1 : 0);
        return scoreB - scoreA || b.publishedAt.localeCompare(a.publishedAt) || a.price - b.price;
      });
  }
}

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'recommended', label: 'Рекомендуемые' },
  { value: 'price-asc', label: 'Сначала недорогие' },
  { value: 'price-desc', label: 'Сначала дорогие' },
  { value: 'new', label: 'Новинки' },
];

export function facetTextSearch(product: Product, query: string): boolean {
  const q = normalizeText(query);
  if (!q) return true;
  const haystack = normalizeText(
    [
      product.name,
      product.brand,
      product.typeLabel,
      product.shortDescription,
      ...product.keySpecs.map((s) => `${s.label} ${s.value}`),
      ...(Object.values(product.facets).map(String) as string[]),
    ].join(' '),
  );
  return q.split(' ').every((token) => haystack.includes(token));
}
