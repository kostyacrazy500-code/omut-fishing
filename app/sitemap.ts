import type { MetadataRoute } from 'next';
import { articles } from '@/lib/articles';
import { collections } from '@/lib/collections';
import { products } from '@/lib/products';
import { absoluteUrl } from '@/lib/seo';

/** Most recent content date across the demo catalog and journal. */
const LATEST_PRODUCT_DATE = products
  .map((p) => p.publishedAt)
  .filter(Boolean)
  .sort()
  .at(-1);
const LATEST_ARTICLE_DATE = articles
  .map((a) => a.publishedAt)
  .sort()
  .at(-1);
const CONTENT_DATE = new Date(
  [LATEST_PRODUCT_DATE, LATEST_ARTICLE_DATE].filter(Boolean).sort().at(-1) ?? '2026-10-01',
);
const SITE_UPDATED = new Date('2026-10-12');

function date(value: string | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: CONTENT_DATE, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/catalog'), lastModified: CONTENT_DATE, changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/selector'), lastModified: SITE_UPDATED, changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/configurator'), lastModified: SITE_UPDATED, changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/journal'), lastModified: date(LATEST_ARTICLE_DATE, SITE_UPDATED), changeFrequency: 'weekly', priority: 0.7 },
    { url: absoluteUrl('/about'), lastModified: SITE_UPDATED, changeFrequency: 'monthly', priority: 0.5 },
    { url: absoluteUrl('/contacts'), lastModified: SITE_UPDATED, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const collectionPages: MetadataRoute.Sitemap = collections.map((c) => ({
    url: absoluteUrl(`/${c.slug}`),
    lastModified: CONTENT_DATE,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: absoluteUrl(`/product/${p.slug}`),
    lastModified: date(p.publishedAt, CONTENT_DATE),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: absoluteUrl(`/journal/${a.slug}`),
    lastModified: date(a.publishedAt, SITE_UPDATED),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...staticPages, ...collectionPages, ...productPages, ...articlePages];
}
