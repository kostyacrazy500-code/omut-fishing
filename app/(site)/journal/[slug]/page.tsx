import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Info,
  Quote,
  SlidersHorizontal,
  Waves,
} from 'lucide-react';
import { ArticleCard } from '@/components/journal/ArticleCard';
import { ArticleTools } from '@/components/journal/ArticleTools';
import { ProductCard } from '@/components/product/ProductCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/ui/JsonLd';
import { Reveal } from '@/components/ui/Reveal';
import { articles, getArticle, getRelatedArticles } from '@/lib/articles';
import { getCollection } from '@/lib/collections';
import { getProductsBySlugs } from '@/lib/products';
import { pluralize } from '@/lib/format';
import { absoluteUrl, breadcrumbJsonLd } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const path = `/journal/${article.slug}`;
  return {
    title: article.title,
    description: article.lead,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title: `${article.title} — ОМУТ`,
      description: article.lead,
      publishedTime: article.publishedAt,
      authors: [article.author],
      section: article.category,
      images: [{ url: article.cover, alt: article.coverAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${article.title} — ОМУТ`,
      description: article.lead,
      images: [article.cover],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const index = articles.findIndex((a) => a.slug === article.slug);
  const articleProducts = getProductsBySlugs(article.productSlugs);
  const relatedArticles = getRelatedArticles(article.slug, 3);
  const method = article.relatedMethod ? getCollection(article.relatedMethod) : undefined;
  const minutes = Number.parseInt(article.readingTime, 10);
  const path = `/journal/${article.slug}`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.lead,
    image: [absoluteUrl(article.cover)],
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: 'ru-RU',
    articleSection: article.category,
    ...(Number.isFinite(minutes) ? { timeRequired: `PT${minutes}M` } : {}),
    author: { '@type': 'Organization', name: article.author },
    publisher: {
      '@type': 'Organization',
      name: 'ОМУТ',
      logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.svg') },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(path) },
    url: absoluteUrl(path),
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Журнал', path: '/journal' },
            { name: article.title, path },
          ]),
          articleJsonLd,
        ]}
      />

      {/* Article hero */}
      <section className="surface-deep relative isolate overflow-hidden">
        <div className="contour-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-40 top-0 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(159,219,201,0.16)_0%,rgba(159,219,201,0)_65%)]"
          aria-hidden="true"
        />
        <div className="wrap relative pb-14 pt-[104px] sm:pb-20 sm:pt-[124px]">
          <Breadcrumbs
            items={[
              { label: 'Журнал', href: '/journal' },
              { label: article.category, href: '/journal' },
              { label: article.title },
            ]}
          />

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-mint/80">
                <span className="tag tag-signal">{article.category}</span>
                <span className="inline-flex items-center gap-1.5 text-fog/55">
                  <Clock size={12} aria-hidden="true" /> {article.readingTime} чтения
                </span>
                <span className="text-fog/35" aria-hidden="true">
                  ·
                </span>
                <span className="text-fog/55">Выпуск {String(index + 1).padStart(2, '0')}</span>
              </p>

              <h1 className="display-1 mt-6 max-w-[17ch] text-fog">{article.title}</h1>
              <p className="lead mt-6 max-w-[54ch] text-fog/70">{article.lead}</p>

              <dl className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-fog/10 pt-6">
                <div>
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-fog/40">Автор</dt>
                  <dd className="mt-1 text-[13.5px] font-semibold text-fog/90">{article.author}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-fog/40">Опубликовано</dt>
                  <dd className="mt-1 text-[13.5px] font-semibold text-fog/90">
                    <time dateTime={article.publishedAt}>{article.publishedLabel}</time>
                  </dd>
                </div>
                {method ? (
                  <div>
                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-fog/40">Направление</dt>
                    <dd className="mt-1">
                      <Link
                        href={`/${method.slug}`}
                        className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-mint transition-colors hover:text-fog"
                      >
                        {method.name} <ArrowUpRight size={13} aria-hidden="true" />
                      </Link>
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="lg:col-span-5">
              <figure className="relative">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[30px] border border-fog/12 shadow-[0_40px_80px_-32px_rgba(0,0,0,0.75)]">
                  <Image
                    src={article.cover}
                    alt={article.coverAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 520px, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-abyss/75 via-abyss/5 to-abyss/15" />
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                    <p className="max-w-[30ch] text-[12.5px] leading-snug text-fog/80">{article.coverAlt}</p>
                    <span className="tag tag-glass shrink-0">
                      <BookOpen size={11} aria-hidden="true" /> OMUT Journal
                    </span>
                  </div>
                </div>
                <span
                  className="pointer-events-none absolute -left-4 -top-5 hidden font-display text-[clamp(3rem,5vw,4.6rem)] font-bold leading-none tracking-[-0.06em] text-outline sm:block"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Article body + sticky tools */}
      <section className="surface-fog relative">
        <div className="wrap py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <article className="lg:col-span-8">
              {article.sections.map((section, si) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt border-b border-ink/8 pb-10 [&:not(:first-child)]:pt-10 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-3" aria-hidden="true">
                    <span className="mono text-[11px] font-semibold tracking-[0.18em] text-signal-dark">
                      {String(si + 1).padStart(2, '0')}
                    </span>
                    <span className="h-px w-9 bg-ink/15" />
                  </div>
                  <h2 className="mt-3.5 max-w-[22ch] font-display text-[clamp(1.55rem,2.7vw,2.25rem)] leading-[1.08] tracking-[-0.045em] text-ink">
                    {section.title}
                  </h2>

                  <div className="article-body mt-5 max-w-[68ch]">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                    ))}
                  </div>

                  {section.callout ? (
                    <aside className="mt-7 flex max-w-[68ch] gap-4 rounded-[22px] border border-signal/25 bg-signal/[0.07] p-5 sm:p-6">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-signal text-white">
                        <Quote size={15} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-signal-dark">
                          Заметка на полях
                        </p>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-ink/85">{section.callout}</p>
                      </div>
                    </aside>
                  ) : null}

                  {section.list ? (
                    <ul className="mt-7 max-w-[68ch] space-y-2.5">
                      {section.list.map((item, li) => (
                        <li
                          key={item}
                          className="flex items-start gap-3.5 rounded-2xl border border-ink/8 bg-white px-4 py-3.5 text-[14.5px] leading-snug text-ink/80"
                        >
                          <span className="mono mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-fog">
                            {String(li + 1).padStart(2, '0')}
                          </span>
                          <span className="pt-0.5">{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

              {/* Takeaway */}
              <div className="surface-pine relative mt-12 overflow-hidden rounded-[30px] p-6 text-fog sm:p-8">
                <div className="dot-grid-dark pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
                <div className="relative">
                  <p className="eyebrow text-mint/80">
                    <Check size={13} aria-hidden="true" /> Коротко о главном
                  </p>
                  <h2 className="display-3 mt-4 max-w-[20ch] text-fog">Забрать с собой на водоём</h2>
                  <ul className="mt-6 space-y-3.5">
                    {article.takeaway.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-fog/85">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-signal text-white">
                          <Check size={11} strokeWidth={3} aria-hidden="true" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 flex items-start gap-2 border-t border-fog/10 pt-4 text-[12px] leading-relaxed text-fog/45">
                    <Info size={13} className="mt-0.5 shrink-0 text-mint" aria-hidden="true" />
                    Материал носит общий рекомендательный характер и не учитывает все условия конкретного водоёма.
                    Упоминания снастей относятся к демонстрационному каталогу проекта.
                  </p>
                </div>
              </div>
            </article>

            <aside className="lg:col-span-4">
              <div className="space-y-4 lg:sticky lg:top-[92px]">
                <ArticleTools
                  sections={article.sections.map((s) => ({ id: s.id, title: s.title }))}
                  title={article.title}
                />

                <div className="relative overflow-hidden rounded-[24px] bg-ink p-5 text-fog">
                  <Waves size={18} className="text-mint" aria-hidden="true" />
                  <p className="mt-3 font-display text-[17px] leading-[1.15] tracking-[-0.03em]">
                    Соберите снасть под свою воду
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-fog/60">
                    Пять вопросов — и подбор покажет до трёх совместимых комплектов. Без регистрации и оплаты.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    <Link href="/selector" className="btn btn-primary btn-sm">
                      Подобрать снасть <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    <Link href="/configurator" className="btn btn-ghost btn-sm">
                      <SlidersHorizontal size={14} aria-hidden="true" /> Конфигуратор спиннинга
                    </Link>
                  </div>
                </div>

                <Link
                  href="/journal"
                  className="group flex items-center justify-between gap-3 rounded-[24px] border border-ink/8 bg-white p-5 transition-colors hover:border-ink/20"
                >
                  <span>
                    <span className="mono block text-[9.5px] uppercase tracking-[0.18em] text-ink/45">
                      Все материалы
                    </span>
                    <span className="mt-1 block font-display text-[16px] tracking-[-0.03em] text-ink">
                      Журнал о ловле
                    </span>
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper text-ink transition-all duration-300 group-hover:bg-ink group-hover:text-fog">
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Products from the article */}
      {articleProducts.length > 0 ? (
        <section className="surface-fog border-t border-ink/8">
          <div className="wrap py-14 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="eyebrow text-ink/50">Снасти из статьи</p>
                <h2 className="display-2 mt-4 max-w-[18ch] text-ink">
                  Чем ловить из того, о чём читали
                </h2>
                <p className="mt-4 max-w-[58ch] text-[14.5px] leading-relaxed text-ink/60">
                  {pluralize(articleProducts.length, 'позиция', 'позиции', 'позиций')} демо-каталога — всё, что
                  упомянуто в материале. Цены тестовые, наличие не резервируется.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {method ? (
                  <Link href={`/${method.slug}`} className="btn btn-ghost-ink btn-sm">
                    Все снасти: {method.name} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ) : null}
                <Link href="/catalog" className="btn btn-ghost-ink btn-sm">
                  Каталог <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {articleProducts.map((product, pi) => (
                <Reveal key={product.slug} delay={pi * 0.05}>
                  <ProductCard
                    product={product}
                    sizes="(min-width: 1024px) 30vw, 50vw"
                    className="h-full"
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* CTA band */}
      <section className="surface-fog pb-4 sm:pb-6">
        <div className="wrap">
          <div className="surface-deep relative overflow-hidden rounded-[32px] border border-fog/10 px-6 py-10 sm:px-10 sm:py-12">
            <div className="contour-dark pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
            <div className="relative grid gap-8 lg:grid-cols-[1.3fr_auto] lg:items-end">
              <div>
                <p className="eyebrow text-mint/75">Практика после теории</p>
                <h2 className="display-2 mt-4 max-w-[19ch] text-fog">
                  Подберите снасть под свою воду за 5 вопросов
                </h2>
                <p className="mt-4 max-w-[54ch] text-[14.5px] leading-relaxed text-fog/60">
                  Укажите способ ловли, рыбу, водоём, бюджет и приоритет — алгоритм проверит совместимость
                  удилища, катушки, шнура и приманки по демо-каталогу.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link href="/selector" className="btn btn-primary btn-lg">
                  Подобрать комплект <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/configurator" className="btn btn-ghost btn-lg">
                  Собрать спиннинг в 3D <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related articles */}
      <section className="surface-fog">
        <div className="wrap py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-ink/50">Читайте также</p>
              <h2 className="display-2 mt-4 text-ink">Другие материалы журнала</h2>
            </div>
            <Link href="/journal" className="link-arrow text-ink">
              Весь журнал <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {relatedArticles.map((item, ri) => (
              <Reveal key={item.slug} delay={ri * 0.06}>
                <ArticleCard article={item} className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
