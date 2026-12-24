import type { Colorway, Product } from '@/lib/types';

export type DraftProduct = Omit<Product, 'images'>;

/** Finalizes a catalog entry: packshots are deterministic per slug. */
export function finalizeProduct(p: DraftProduct): Product {
  return {
    ...p,
    images: [`/images/products/${p.slug}-a.jpg`, `/images/products/${p.slug}-b.jpg`],
  };
}

export function cw(
  id: string,
  name: string,
  body: string,
  extra: Partial<Colorway> = {},
): Colorway {
  const back = extra.back ?? body;
  const accent = extra.accent ?? '#ff5a2a';
  return {
    id,
    name,
    body,
    back,
    accent,
    lip: extra.lip ?? '#dbe7e0',
    detail: extra.detail ?? '#16211f',
    swatch: extra.swatch ?? [body, back, accent],
    ...extra,
  };
}

export const LURE_COLORWAYS = {
  perch: cw('perch', 'Окунёвый закат', '#ff6a32', {
    back: '#1d5a45',
    belly: '#f2cf65',
    stripe: '#0f2a24',
    accent: '#ff9d4a',
    swatch: ['#1d5a45', '#f2cf65', '#ff6a32'],
  }),
  bleak: cw('bleak', 'Холодная уклейка', '#d6e2dd', {
    back: '#39585a',
    belly: '#f7f8f3',
    stripe: '#7ea7a0',
    accent: '#9fdbc9',
    swatch: ['#39585a', '#f7f8f3', '#9fdbc9'],
  }),
  acid: cw('acid', 'Кислотный сигнал', '#d8f25c', {
    back: '#173f34',
    belly: '#eef4de',
    stripe: '#ff5a2a',
    accent: '#ff5a2a',
    swatch: ['#173f34', '#d8f25c', '#ff5a2a'],
  }),
  night: cw('night', 'Ночной хищник', '#20383a', {
    back: '#0d1a1c',
    belly: '#44625f',
    stripe: '#2c4e4a',
    accent: '#ff5a2a',
    swatch: ['#0d1a1c', '#44625f', '#ff5a2a'],
  }),
  gold: cw('gold', 'Тёмная латунь', '#d8a744', {
    back: '#6e4c18',
    belly: '#f6dfa2',
    stripe: '#8f5f1c',
    accent: '#ff7a33',
    swatch: ['#6e4c18', '#d8a744', '#ff7a33'],
  }),
  copper: cw('copper', 'Красная медь', '#d8693d', {
    back: '#71301a',
    belly: '#f4bf8d',
    stripe: '#5e2410',
    accent: '#ffe0b0',
    swatch: ['#71301a', '#d8693d', '#f4bf8d'],
  }),
  ice: cw('ice', 'Северный лёд', '#bfe3e0', {
    back: '#4f7f87',
    belly: '#f6fbf9',
    stripe: '#8ec4c2',
    accent: '#ff5a2a',
    swatch: ['#4f7f87', '#f6fbf9', '#bfe3e0'],
  }),
  black: cw('black', 'Матовый чёрный', '#1c2726', {
    back: '#0b1212',
    belly: '#2c3b39',
    accent: '#ff5a2a',
    swatch: ['#0b1212', '#2c3b39', '#ff5a2a'],
  }),
  motor: cw('motor', 'Моторный ойл', '#7c5d3a', {
    back: '#2e2b1e',
    belly: '#e6c56b',
    stripe: '#3a3524',
    accent: '#ff5a2a',
    swatch: ['#2e2b1e', '#e6c56b', '#7c5d3a'],
  }),
  shrimp: cw('shrimp', 'Креветка', '#f19a82', {
    back: '#b14a3e',
    belly: '#fbdccd',
    stripe: '#d36a55',
    accent: '#ffe6c7',
    swatch: ['#b14a3e', '#f19a82', '#fbdccd'],
  }),
};

export const REEL_COLORWAYS = {
  graphite: cw('graphite', 'Графит / сигнал', '#131d1c', {
    back: '#0a1110',
    accent: '#ff5a2a',
    detail: '#2c3a37',
    swatch: ['#0a1110', '#2c3a37', '#ff5a2a'],
  }),
  graphiteSilver: cw('graphite-silver', 'Графит / туман', '#1a2524', {
    back: '#0c1312',
    accent: '#9fdbc9',
    detail: '#c5d2cd',
    swatch: ['#0c1312', '#9fdbc9', '#c5d2cd'],
  }),
  brass: cw('brass', 'Хвойный / латунь', '#152b25', {
    back: '#0a1714',
    accent: '#d9a743',
    detail: '#caa25a',
    swatch: ['#0a1714', '#152b25', '#d9a743'],
  }),
  ice: cw('ice', 'Туман / мята', '#d5ded9', {
    back: '#8ea39d',
    accent: '#1d6a59',
    detail: '#25312f',
    swatch: ['#d5ded9', '#8ea39d', '#1d6a59'],
  }),
};

export const ROD_COLORWAYS = {
  signal: cw('signal', 'Графит / оранжевый комель', '#1a2322', {
    back: '#0c1211',
    accent: '#ff5a2a',
    detail: '#33413e',
    swatch: ['#0c1211', '#33413e', '#ff5a2a'],
  }),
  fog: cw('fog', 'Туман / мята', '#202d2b', {
    back: '#0f1817',
    accent: '#9fdbc9',
    detail: '#c6d2ce',
    swatch: ['#0f1817', '#9fdbc9', '#c6d2ce'],
  }),
  amber: cw('amber', 'Хвоя / янтарь', '#1b2a25', {
    back: '#0e1714',
    accent: '#e0a94a',
    detail: '#b9893e',
    swatch: ['#0e1714', '#1b2a25', '#e0a94a'],
  }),
};

export const SPOOL_COLORWAYS = {
  braid: cw('sonar-mint', 'Мятный сонар', '#9fdbc9', {
    back: '#21483f',
    accent: '#ff5a2a',
    swatch: ['#9fdbc9', '#21483f', '#ff5a2a'],
  }),
  acid: cw('acid-lime', 'Кислотный лайм', '#d5ed62', {
    back: '#263d20',
    accent: '#0c1714',
    swatch: ['#d5ed62', '#263d20', '#0c1714'],
  }),
  orange: cw('signal-orange', 'Сигнальный оранжевый', '#ff6a32', {
    back: '#3b1d11',
    accent: '#f5f1e6',
    swatch: ['#ff6a32', '#3b1d11', '#f5f1e6'],
  }),
  clear: cw('fog-clear', 'Туманная прозрачность', '#dfeae4', {
    back: '#8fa8a0',
    accent: '#ff5a2a',
    swatch: ['#dfeae4', '#8fa8a0', '#ff5a2a'],
  }),
  mono: cw('lake-green', 'Озёрный зелёный', '#a9c7a4', {
    back: '#3c5a45',
    accent: '#ff5a2a',
    swatch: ['#a9c7a4', '#3c5a45', '#ff5a2a'],
  }),
};

export function slugSku(prefix: string, index: number): string {
  return `OM-${prefix}-${String(index).padStart(3, '0')}`;
}

export function specs(record: Record<string, string>) {
  return Object.entries(record).map(([label, value]) => ({ label, value }));
}

/** Deterministic mock reviews are NOT generated — real user reviews live in localStorage only. */
export const REVIEW_DISCLAIMER =
  'На странице пока нет опубликованных отзывов покупателей. Вы можете оставить собственный отзыв — он сохранится только в вашем браузере.';
