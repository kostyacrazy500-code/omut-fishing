import type { CollectionSlug, Family, Product } from '@/lib/types';
import { rods } from './data/rods';
import { reels } from './data/reels';
import { lures } from './data/lures';
import { lines } from './data/lines';
import { tackle } from './data/tackle';

export const products: Product[] = [...rods, ...reels, ...lures, ...lines, ...tackle];

const bySlug = new Map(products.map((p) => [p.slug, p]));

export const BRAND_DISCLAIMER =
  'OMUT, «Северный берег», «Глубина» и «Таймень Лаб» — вымышленные демонстрационные бренды, созданные для этого концепт-проекта.';

export const brands = ['OMUT', 'Северный берег', 'Глубина', 'Таймень Лаб'];

export const familyLabels: Record<Family, string> = {
  rods: 'Удилища',
  reels: 'Катушки',
  lures: 'Приманки',
  lines: 'Лески и шнуры',
  tackle: 'Оснастки и аксессуары',
};

export const familyShortLabels: Record<Family, string> = {
  rods: 'Удилища',
  reels: 'Катушки',
  lures: 'Приманки',
  lines: 'Лески',
  tackle: 'Оснастка',
};

export function getProduct(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function requireProduct(slug: string): Product {
  const product = bySlug.get(slug);
  if (!product) throw new Error(`Unknown product: ${slug}`);
  return product;
}

const methodCollections = new Set<CollectionSlug>(['spinning', 'feeder', 'float']);
const categoryFamilies: Partial<Record<CollectionSlug, Family>> = {
  lures: 'lures',
  reels: 'reels',
  rods: 'rods',
  lines: 'lines',
  tackle: 'tackle',
};

export function getProductsByCollection(collection: CollectionSlug): Product[] {
  if (methodCollections.has(collection)) {
    const method = collection as 'spinning' | 'feeder' | 'float';
    return products.filter((p) => p.purpose.includes(method));
  }
  const family = categoryFamilies[collection];
  return family ? products.filter((p) => p.family === family) : [];
}

export function getProductsByFamily(family: Family): Product[] {
  return products.filter((p) => p.family === family);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const explicit = (product.related ?? []).map((slug) => bySlug.get(slug)).filter(Boolean) as Product[];
  if (explicit.length >= limit) return explicit.slice(0, limit);
  const excluded = new Set([product.slug, ...explicit.map((p) => p.slug)]);
  const sameFamily = products.filter((p) => !excluded.has(p.slug) && p.family === product.family);
  return [...explicit, ...sameFamily].slice(0, limit);
}

export function getCompatibleProducts(product: Product): Product[] {
  return product.compatibility.map((slug) => bySlug.get(slug)).filter(Boolean) as Product[];
}

export function getProductsBySlugs(slugs: string[]): Product[] {
  return slugs.map((slug) => bySlug.get(slug)).filter(Boolean) as Product[];
}

export function priceBounds(list: Product[] = products): [number, number] {
  const prices = list.map((p) => p.price);
  return [Math.min(...prices), Math.max(...prices)];
}

export function getProductsWithBadge(badge: 'new' | 'editor', limit = 4): Product[] {
  return products.filter((p) => p.badges?.includes(badge)).slice(0, limit);
}

export const catalogStats = {
  total: products.length,
  brands: brands.length,
  families: 5,
  models3d: products.length * 2,
};
