import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowUpRight,
  Boxes,
  Check,
  Info,
  Layers,
  Lightbulb,
  MessageSquareText,
  Plug,
  ShieldCheck,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/ui/JsonLd';
import { Reveal } from '@/components/ui/Reveal';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductStage } from '@/components/product/ProductStage';
import { ProductReviews } from '@/components/product/ProductReviews';
import { RecentlyViewed } from '@/components/product/RecentlyViewed';
import { collections } from '@/lib/collections';
import { formatPrice } from '@/lib/format';
import {
  getCompatibleProducts,
  getProduct,
  getProductsBySlugs,
  getRelatedProducts,
  products,
} from '@/lib/products';
import { absoluteUrl, breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import type { Product } from '@/lib/types';

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const title = `${product.name} — ${product.typeLabel.toLowerCase()}`;
  const description = `${product.shortDescription} Демо-цена ${formatPrice(product.price)}, характеристики, 3D-модель и совместимость.`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: 'website',
      url: `/product/${product.slug}`,
      title: `${title} — ОМУТ`,
      description,
      images: [{ url: product.images[0], alt: `${product.name} — студийный 3D-рендер` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ОМУТ`,
      description,
      images: [product.images[0]],
    },
  };
}

function sectionLinkFor(product: Product): { href: string; label: string } {
  const first = collections.find((c) => c.kind === 'method' && product.purpose.includes(c.slug as never));
  if (first) return { href: `/${first.slug}`, label: first.name };
  const familyToCollection: Record<Product['family'], string> = {
    rods: 'rods',
    reels: 'reels',
    lures: 'lures',
    lines: 'lines',
    tackle: 'tackle',
  };
  const c = collections.find((x) => x.slug === familyToCollection[product.family]);
  return { href: `/${c?.slug ?? 'catalog'}`, label: c?.name ?? 'Каталог' };
}

function MiniProductList({ items, empty }: { items: Product[]; empty: string }) {
  if (items.length === 0) {
    return <p className="rounded-2xl border border-dashed border-ink/15 px-4 py-5 text-[13.5px] text-ink/55">{empty}</p>;
  }
  return (
    <ul className="divide-y divide-ink/8 overflow-hidden rounded-[22px] border border-ink/8 bg-white">
      {items.map((p) => (
        <li key={p.slug}>
          <Link href={`/product/${p.slug}`} className="group flex items-center gap-3.5 p-3 pr-4 transition-colors hover:bg-paper/60">
            <span className="relative h-[66px] w-[54px] shrink-0 overflow-hidden rounded-xl bg-[#0d2621]">
              <Image src={p.images[0]} alt="" fill sizes="54px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[13.5px] leading-tight tracking-[-0.02em] text-ink">
                {p.name}
              </span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                {p.brand} · {p.typeLabel}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-display text-[13.5px] font-semibold tracking-[-0.03em] text-ink">
                {formatPrice(p.price)}
              </span>
              <ArrowUpRight
                size={14}
                className="ml-auto mt-1 text-ink/35 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                aria-hidden="true"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const compatible = getCompatibleProducts(product);
  const accessories = getProductsBySlugs(product.accessories);
  const related = getRelatedProducts(product, 4);
  const section = sectionLinkFor(product);
  const relatedCollections = collections.filter(
    (c) => c.slug !== section.href.replace('/', '') && (c.kind === 'method' || c.kind === 'category'),
  );

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    image: product.images.map((img) => absoluteUrl(img)),
    brand: { '@type': 'Brand', name: product.brand },
    category: product.typeLabel,
    url: absoluteUrl(`/product/${product.slug}`),
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'RUB',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: absoluteUrl(`/product/${product.slug}`),
    },
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Каталог', path: '/catalog' },
            { name: section.label, path: section.href },
            { name: product.name, path: `/product/${product.slug}` },
          ]),
          productJsonLd,
        ]}
      />

      {/* Dark top strip with breadcrumbs */}
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap pb-15 pt-[96px] sm:pb-16 sm:pt-[108px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Breadcrumbs
              items={[
                { label: 'Каталог', href: '/catalog' },
                { label: section.label, href: section.href },
                { label: product.name },
              ]}
            />
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fog/45">
              <Info size={12} className="text-mint" aria-hidden="true" />
              демо-товар · вымышленный бренд · цены тестовые
            </span>
          </div>
        </div>
      </section>

      {/* Stage + purchase */}
      <section className="surface-fog relative">
        <div className="wrap py-8 sm:py-10 lg:py-12">
          <ProductStage product={product} />
        </div>
      </section>

      {/* Description & compatibility */}
      <section id="about" className="surface-fog scroll-mt border-t border-ink/8">
        <div className="wrap py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-ink/50">01 / Описание</p>
              <h2 className="display-2 mt-4 text-ink">Что это за снасть</h2>
              <div className="mt-6 space-y-4 text-[16px] leading-[1.7] text-ink-soft/85">
                {product.description.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-9 rounded-[26px] border border-ink/8 bg-white p-5 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-fog">
                    <Lightbulb size={16} aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-[18px] tracking-[-0.03em] text-ink">Советы по применению</h3>
                </div>
                <ul className="mt-5 space-y-3.5">
                  {product.usageTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink/75">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint/45 text-[#0e4a3c]">
                        <Check size={12} strokeWidth={3} aria-hidden="true" />
                      </span>
                      {tip}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-ink/8 pt-4 text-[12px] leading-relaxed text-ink/45">
                  Советы носят общий рекомендательный характер и относятся к демонстрационным характеристикам
                  товара. Учитывайте условия конкретного водоёма.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-[92px]">
                <p className="eyebrow text-ink/50">С чем сочетается</p>
                <h2 className="display-3 mt-3 text-ink">Совместимость и аксессуары</h2>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/58">
                  Подобрано по тесту, размеру катушки и диаметру шнура. Проверить весь комплект можно в{' '}
                  <Link href="/configurator" className="font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:text-signal-dark">
                    конфигураторе
                  </Link>
                  .
                </p>

                <div className="mt-6">
                  <p className="mb-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">
                    <Plug size={13} aria-hidden="true" /> Рекомендуемые позиции · {compatible.length}
                  </p>
                  <MiniProductList items={compatible.slice(0, 6)} empty="Для этой позиции нет перекрёстных рекомендаций." />
                </div>

                <div className="mt-6">
                  <p className="mb-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">
                    <Boxes size={13} aria-hidden="true" /> Аксессуары · {accessories.length}
                  </p>
                  <MiniProductList items={accessories.slice(0, 4)} empty="Аксессуары не требуются или не указаны." />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section id="specs" className="surface-deep scroll-mt border-y border-fog/8">
        <div className="wrap py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-mint/75">02 / Характеристики</p>
              <h2 className="display-2 mt-4 text-fog">Технический паспорт</h2>
              <p className="mt-3 max-w-[56ch] text-[14px] leading-relaxed text-fog/55">
                Тестовые характеристики демо-товара {product.name}. Артикул {product.sku}.
              </p>
            </div>
            <span className="tag tag-outline-light">
              <Layers size={12} aria-hidden="true" /> {product.specGroups.length} группы параметров
            </span>
          </div>

          <div className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {product.specGroups.map((group, gi) => (
              <Reveal key={group.title} delay={gi * 0.05}>
                <div className="h-full rounded-[24px] border border-fog/10 bg-fog/[0.035] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-[16px] tracking-[-0.025em] text-fog">{group.title}</h3>
                    <span className="mono text-[10px] text-fog/35">{String(gi + 1).padStart(2, '0')}</span>
                  </div>
                  <dl className="mt-4 divide-y divide-fog/8">
                    {group.items.map((item) => (
                      <div key={item.label} className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
                        <dt className="text-[13px] leading-snug text-fog/50">{item.label}</dt>
                        <dd className="text-right text-[13px] font-semibold leading-snug text-fog/90">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-fog/45">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-mint" aria-hidden="true" /> Гарантия и наличие в демо-режиме не
              рассчитываются
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Info size={14} className="text-mint" aria-hidden="true" /> Изображения — процедурные 3D-рендеры этого
              проекта
            </span>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="surface-fog scroll-mt">
        <div className="wrap py-14 sm:py-20">
          <p className="eyebrow text-ink/50">
            <MessageSquareText size={13} aria-hidden="true" /> 03 / Отзывы
          </p>
          <h2 className="display-2 mt-4 text-ink">Честные отзывы — только ваши</h2>
          <p className="mt-3 max-w-[62ch] text-[14.5px] leading-relaxed text-ink/60">
            В демо-каталоге нет отзывов реальных покупателей, поэтому мы не показываем ни одного выдуманного.
            Записи, которые вы добавите, останутся в localStorage вашего браузера.
          </p>
          <div className="mt-9">
            <ProductReviews productSlug={product.slug} productName={product.name} />
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="surface-deep border-t border-fog/8">
        <div className="wrap py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-mint/75">04 / Смотрите также</p>
              <h2 className="display-2 mt-4 text-fog">Похожие позиции и дополнения</h2>
            </div>
            <Link href={section.href} className="link-arrow text-fog">
              Все {section.label.toLowerCase()} <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} dark sizes="(min-width: 1024px) 25vw, 50vw" />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {relatedCollections.slice(0, 8).map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className="chip chip-dark">
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <RecentlyViewed currentSlug={product.slug} />

      {/* Link back to collection for crawlers & users */}
      <div className="sr-only">
        <Link href={section.href}>Раздел каталога: {section.label}</Link>
        <Link href={`${SITE_URL}/catalog`}>Весь каталог ОМУТ</Link>
      </div>
    </>
  );
}
