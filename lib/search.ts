import { articles } from './articles';
import { collections } from './collections';
import { normalizeText } from './format';
import { products } from './products';

export type SearchResultType = 'product' | 'article' | 'collection';

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image?: string;
  price?: number;
  meta?: string;
  score: number;
}

function scoreField(haystack: string, token: string, weight: number): number {
  if (!haystack || !token) return 0;
  const idx = haystack.indexOf(token);
  if (idx === -1) return 0;
  let score = weight;
  if (idx === 0 || /[\s\-/(]/.test(haystack[idx - 1] ?? ' ')) score += weight * 0.35;
  return score;
}

function tokenMatchScore(tokens: string[], fields: Array<[string, number]>): number {
  let total = 0;
  for (const token of tokens) {
    let tokenScore = 0;
    for (const [text, weight] of fields) tokenScore += scoreField(normalizeText(text), token, weight);
    if (tokenScore === 0) return 0;
    total += tokenScore;
  }
  return total;
}

export function searchSite(rawQuery: string, limit = 12): SearchResult[] {
  const query = normalizeText(rawQuery);
  if (!query) return [];
  const tokens = query.split(' ').filter(Boolean);
  const results: SearchResult[] = [];

  for (const p of products) {
    const fields: Array<[string, number]> = [
      [p.name, 12],
      [p.brand, 5],
      [p.typeLabel, 6],
      [p.shortDescription, 2.5],
      [p.slug, 4],
      ...p.keySpecs.map((s) => [`${s.label} ${s.value}`, 2] as [string, number]),
      ...(p.badges?.includes('new') ? [['новинка', 2] as [string, number]] : []),
    ];
    const score = tokenMatchScore(tokens, fields);
    if (score > 0) {
      results.push({
        type: 'product',
        id: p.slug,
        title: p.name,
        subtitle: `${p.typeLabel} · ${p.brand}`,
        href: `/product/${p.slug}`,
        image: p.images[0],
        price: p.price,
        meta: p.keySpecs.slice(0, 2).map((s) => s.value).join(' · '),
        score: score * 1.2,
      });
    }
  }

  for (const a of articles) {
    const fields: Array<[string, number]> = [
      [a.title, 9],
      [a.category, 4],
      [a.lead, 2],
      ...a.sections.map((s) => [s.title, 1.5] as [string, number]),
    ];
    const score = tokenMatchScore(tokens, fields);
    if (score > 0) {
      results.push({
        type: 'article',
        id: a.slug,
        title: a.title,
        subtitle: `Журнал · ${a.category}`,
        href: `/journal/${a.slug}`,
        image: a.cover,
        meta: a.readingTime,
        score,
      });
    }
  }

  for (const c of collections) {
    const fields: Array<[string, number]> = [
      [c.name, 8],
      [c.navLabel, 6],
      [c.headline, 3],
      [c.description, 1.5],
      ...c.families.map((f) => [f, 1] as [string, number]),
    ];
    const score = tokenMatchScore(tokens, fields);
    if (score > 0) {
      results.push({
        type: 'collection',
        id: c.slug,
        title: c.name,
        subtitle: c.kind === 'method' ? 'Направление ловли' : 'Категория снастей',
        href: `/${c.slug}`,
        image: c.image,
        meta: c.headline,
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'ru')).slice(0, limit);
}

export const POPULAR_QUERIES = ['воблер', 'фидер', 'катушка 2500', 'плетёнка', 'поплавок', 'щука'];
