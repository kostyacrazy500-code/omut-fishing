import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Boxes, Layers, Rotate3d, Tags } from 'lucide-react';
import { CatalogBrowser } from '@/components/catalog/CatalogBrowser';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/ui/JsonLd';
import { DepthScale } from '@/components/ui/Decor';
import { collections } from '@/lib/collections';
import { brands, catalogStats, getProductsByCollection, products } from '@/lib/products';
import { breadcrumbJsonLd, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Каталог снастей — 41 позиция',
  description:
    'Весь демо-каталог ОМУТ: спиннинговые и фидерные удилища, катушки, приманки, шнуры, лески и оснастки. Фильтры по цене, бренду, назначению и характеристикам, сортировка и два вида списка.',
  alternates: { canonical: '/catalog' },
  openGraph: {
    url: '/catalog',
    title: 'Каталог снастей — ОМУТ',
    description: '41 позиция демо-каталога: удилища, катушки, приманки, лески и оснастки с 3D-рендерами.',
  },
};

const STATS = [
  { icon: Boxes, value: String(catalogStats.total), label: 'позиций', note: 'демо-каталог' },
  { icon: Layers, value: String(collections.length), label: 'разделов', note: '3 направления, 5 категорий' },
  { icon: Tags, value: String(brands.length), label: 'бренда', note: 'все вымышленные' },
  { icon: Rotate3d, value: String(catalogStats.models3d), label: '3D-рендера', note: '2 ракурса × 41 товар' },
];

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const sp = await searchParams;
  const initialQuery = typeof sp.q === 'string' ? sp.q.slice(0, 80) : '';

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Каталог', path: '/catalog' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Каталог снастей ОМУТ',
            url: `${SITE_URL}/catalog`,
            inLanguage: 'ru-RU',
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: products.length,
              itemListElement: products.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: p.name,
                url: `${SITE_URL}/product/${p.slug}`,
              })),
            },
          },
        ]}
      />

      {/* Hero */}
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[108px] sm:pb-14 sm:pt-[124px]">
          <Breadcrumbs items={[{ label: 'Каталог' }]} />
          <div className="mt-8 grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">Каталог · честные демо-данные</p>
              <h1 className="display-1 mt-5 max-w-[13ch] text-fog">
                Весь каталог <span className="text-signal">снастей</span>
              </h1>
              <p className="lead mt-6 max-w-[54ch] text-fog/65">
                Сорок одна позиция: удилища, катушки, приманки, лески и оснастки. Ищите по названию, фильтруйте по цене,
                бренду, назначению и техническим характеристикам.
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                {collections.slice(0, 3).map((c) => (
                  <Link key={c.slug} href={`/${c.slug}`} className="chip chip-dark">
                    {c.name}
                    <span className="mono text-[10px] opacity-55">{getProductsByCollection(c.slug).length}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-fog/12 bg-fog/10 lg:col-span-5">
              {STATS.map((s) => (
                <div key={s.label} className="bg-deep/80 p-5">
                  <s.icon size={16} className="text-mint" aria-hidden="true" />
                  <p className="mt-3 font-display text-[30px] font-semibold leading-none tracking-[-0.05em] text-fog">
                    {s.value}
                  </p>
                  <p className="mt-1.5 text-[13px] font-semibold text-fog/80">{s.label}</p>
                  <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-fog/40">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
          <DepthScale className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 xl:flex" />
        </div>
      </section>

      {/* Catalog */}
      <section className="surface-fog relative">
        <div className="wrap py-9 sm:py-12">
          <CatalogBrowser initialProducts={products} initialQuery={initialQuery} />
        </div>
      </section>

      {/* Collections index */}
      <section className="surface-deep border-t border-fog/8">
        <div className="wrap section-y">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-mint/75">Разделы каталога</p>
              <h2 className="display-2 mt-4 text-fog">Не знаете, где искать?</h2>
            </div>
            <Link href="/selector" className="btn btn-primary">
              Подобрать снасть <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((c, i) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-fog/10 bg-fog/[0.03] px-5 py-4 transition-colors hover:border-fog/25 hover:bg-fog/[0.06]"
              >
                <span>
                  <span className="mono block text-[10px] uppercase tracking-[0.16em] text-fog/40">0{i + 1}</span>
                  <span className="mt-1 block font-display text-[15px] tracking-[-0.03em] text-fog">{c.name}</span>
                </span>
                <span className="flex items-center gap-2 font-mono text-[11px] text-fog/50">
                  {getProductsByCollection(c.slug).length}
                  <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
