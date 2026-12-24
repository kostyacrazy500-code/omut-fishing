import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Info } from 'lucide-react';
import { Hero } from '@/components/home/Hero';
import { LiveStage } from '@/components/home/LiveStage';
import { MethodCards } from '@/components/home/MethodCards';
import { LabShowcase } from '@/components/home/LabShowcase';
import { ToolsSection } from '@/components/home/ToolsSection';
import { JournalTeaser } from '@/components/home/JournalTeaser';
import { HonestSection } from '@/components/home/HonestSection';
import { ProductCard } from '@/components/product/ProductCard';
import { Reveal } from '@/components/ui/Reveal';
import { JsonLd } from '@/components/ui/JsonLd';
import { getProductsWithBadge } from '@/lib/products';
import { ORGANIZATION_JSON_LD, SITE_URL, WEBSITE_JSON_LD } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: 'ОМУТ — снасти, которые читают воду' },
  description:
    'ОМУТ — демонстрационный концепт-магазин рыболовных снастей: 41 позиция каталога, 3D-лаборатория, подбор комплекта за 5 вопросов, конфигуратор спиннинга и журнал о технике ловли.',
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    title: 'ОМУТ — снасти, которые читают воду',
    description:
      'Демонстрационный концепт-магазин рыболовных снастей: спиннинг, фидер и поплавочная ловля, 3D-лаборатория и подбор комплекта.',
  },
};

export default function HomePage() {
  const editorPicks = getProductsWithBadge('editor', 4);

  return (
    <>
      <JsonLd data={[WEBSITE_JSON_LD, ORGANIZATION_JSON_LD]} />
      <Hero />
      <LiveStage />
      <MethodCards />

      {/* Editor picks */}
      <section className="surface-deep relative overflow-hidden">
        <div className="wrap section-y relative">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <p className="eyebrow text-mint/75">02 / Выбор редакции</p>
              <h2 className="display-1 mt-5 max-w-[16ch] text-fog">
                Четыре снасти, с которых проще всего <span className="text-mint">начать</span>
              </h2>
            </Reveal>
            <Reveal className="lg:col-span-5" delay={0.08}>
              <p className="max-w-[46ch] text-[15.5px] leading-relaxed text-fog/65">
                Воблер-суспендер, катушка 2500, универсальный спиннинг и упористый крэнк. Наведите на карточку, чтобы
                увидеть второй ракурс 3D-рендера, или откройте товар и покрутите модель.
              </p>
              <Link href="/catalog" className="link-arrow mt-5 text-fog">
                Смотреть весь каталог <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {editorPicks.map((product, i) => (
              <Reveal key={product.slug} delay={i * 0.06}>
                <ProductCard
                  product={product}
                  dark
                  priority={i < 2}
                  sizes="(min-width: 1280px) 330px, (min-width: 640px) 45vw, 50vw"
                />
              </Reveal>
            ))}
          </div>

          <p className="mt-6 flex items-start gap-2 text-[12.5px] leading-relaxed text-fog/45">
            <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            «Выбор редакции» — субъективная отметка внутри демо-каталога, а не рейтинг покупателей. Цены и характеристики
            тестовые.
          </p>
        </div>
      </section>

      <LabShowcase />
      <ToolsSection />
      <JournalTeaser />
      <HonestSection />

      {/* Organization / site schema for crawlers */}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Выбор редакции ОМУТ',
          url: `${SITE_URL}/catalog`,
          numberOfItems: editorPicks.length,
          itemListElement: editorPicks.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: p.name,
            url: `${SITE_URL}/product/${p.slug}`,
          })),
        }}
      />
    </>
  );
}
