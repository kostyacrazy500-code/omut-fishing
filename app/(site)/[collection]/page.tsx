import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Check, Info } from 'lucide-react';
import { CatalogBrowser } from '@/components/catalog/CatalogBrowser';
import { MethodQuickKit } from '@/components/catalog/MethodQuickKit';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/ui/JsonLd';
import { Reveal } from '@/components/ui/Reveal';
import { collections, getCollection, isCollectionSlug } from '@/lib/collections';
import { getProductsByCollection } from '@/lib/products';
import { pluralize } from '@/lib/format';
import { breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import type { SelectorMethod } from '@/lib/selector';

export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map((c) => ({ collection: c.slug }));
}

type PageProps = { params: Promise<{ collection: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { collection: slug } = await params;
  if (!isCollectionSlug(slug)) return {};
  const c = getCollection(slug);
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    alternates: { canonical: `/${c.slug}` },
    openGraph: {
      url: `/${c.slug}`,
      title: `${c.seoTitle} — ОМУТ`,
      description: c.seoDescription,
      images: [{ url: c.image, alt: c.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${c.seoTitle} — ОМУТ`,
      description: c.seoDescription,
      images: [c.image],
    },
  };
}

const METHOD_SLUGS = new Set(['spinning', 'feeder', 'float']);

export default async function CollectionPage({ params }: PageProps) {
  const { collection: slug } = await params;
  if (!isCollectionSlug(slug)) notFound();
  const c = getCollection(slug);
  const items = getProductsByCollection(c.slug);
  const isMethod = METHOD_SLUGS.has(c.slug);
  const related = collections.filter((x) => x.slug !== c.slug && x.kind === (isMethod ? 'category' : 'method')).slice(0, 4);
  const index = collections.findIndex((x) => x.slug === c.slug) + 1;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Каталог', path: '/catalog' },
            { name: c.name, path: `/${c.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: c.seoTitle,
            description: c.seoDescription,
            url: `${SITE_URL}/${c.slug}`,
            inLanguage: 'ru-RU',
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: items.length,
              itemListElement: items.map((p, i) => ({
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
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Каталог', href: '/catalog' }, { label: c.navLabel }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">
                {c.kind === 'method' ? 'Направление ловли' : 'Категория снастей'} · {String(index).padStart(2, '0')} / 08
              </p>
              <h1 className="display-1 mt-5 max-w-[18ch] text-fog">{c.headline}</h1>
              <p className="lead mt-6 max-w-[56ch] text-fog/68">{c.lead}</p>

              <ul className="mt-7 flex flex-col gap-2.5">
                {c.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-[14.5px] text-fog/80">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
                      <Check size={12} aria-hidden="true" />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#collection-catalog" className="btn btn-primary">
                  Смотреть {pluralize(items.length, 'позиция', 'позиции', 'позиций')}
                </a>
                <Link href="/selector" className="btn btn-ghost">
                  Подобрать под условия <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-[30px] border border-fog/12 bg-pine">
                <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5]">
                  <Image
                    src={c.image}
                    alt={c.imageAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 520px, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/15 to-transparent" />
                  <span className="tag tag-glass absolute left-4 top-4">
                    <Info size={12} className="text-mint" aria-hidden="true" /> {pluralize(items.length, 'позиция', 'позиции', 'позиций')} · демо
                  </span>
                  <dl className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-fog/12 bg-fog/12 backdrop-blur-md">
                    {c.facts.map((fact) => (
                      <div key={fact.label} className="min-w-0 bg-abyss/80 px-3 py-3 sm:px-3.5">
                        <dt className="truncate font-mono text-[8.5px] uppercase tracking-[0.13em] text-fog/50 sm:text-[9.5px]">
                          {fact.label}
                        </dt>
                        <dd className="mt-1 font-display text-[12.5px] leading-tight tracking-[-0.02em] text-fog sm:text-[14px]">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-fog/40">
                {isMethod ? `Подборка: ${c.description}` : c.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick kit for method pages */}
      {isMethod && (
        <section className="surface-pine border-b border-fog/8">
          <div className="wrap py-12 sm:py-16">
            <MethodQuickKit method={c.slug as SelectorMethod} />
          </div>
        </section>
      )}

      {/* Catalog */}
      <section id="collection-catalog" className="surface-fog relative scroll-mt-20">
        <div className="wrap py-10 sm:py-14">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-ink/50">{c.kind === 'method' ? 'Снасти направления' : 'Категория'} · {pluralize(items.length, 'позиция', 'позиции', 'позиций')}</p>
              <h2 className="display-2 mt-4 text-ink">{c.catalogTitle}</h2>
              <p className="mt-3 max-w-[64ch] text-[14.5px] leading-relaxed text-ink/60">{c.catalogNote}</p>
            </div>
          </div>
          <CatalogBrowser initialProducts={items} />
        </div>
      </section>

      {/* Related collections */}
      <section className="surface-deep border-t border-fog/8">
        <div className="wrap py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-mint/75">Смотрите также</p>
              <h2 className="display-2 mt-4 text-fog">
                {isMethod ? 'Снасти по категориям' : 'Другие направления и разделы'}
              </h2>
            </div>
            <Link href="/catalog" className="link-arrow text-fog">
              Весь каталог <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r, i) => (
              <Reveal key={r.slug} delay={i * 0.05}>
                <Link
                  href={`/${r.slug}`}
                  className="group relative flex h-full min-h-[200px] flex-col justify-end overflow-hidden rounded-[24px] border border-fog/10 p-5 text-fog"
                >
                  <Image
                    src={r.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 320px, 100vw"
                    className="object-cover opacity-55 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/55 to-abyss/10" />
                  <div className="relative">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/75">
                      {r.kind === 'method' ? 'Направление' : 'Категория'} · {getProductsByCollection(r.slug).length}
                    </p>
                    <p className="mt-1.5 font-display text-[19px] leading-tight tracking-[-0.035em]">{r.name}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-fog/80">
                      Открыть раздел <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
