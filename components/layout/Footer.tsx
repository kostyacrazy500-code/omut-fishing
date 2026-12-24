import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ArrowUp } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { collections } from '@/lib/collections';
import { BRAND_DISCLAIMER, catalogStats } from '@/lib/products';
import { pluralize } from '@/lib/format';

const projectLinks = [
  { href: '/about', label: 'О проекте' },
  { href: '/journal', label: 'Журнал о ловле' },
  { href: '/selector', label: 'Подбор снасти' },
  { href: '/configurator', label: 'Конфигуратор спиннинга' },
  { href: '/compare', label: 'Сравнение товаров' },
  { href: '/favorites', label: 'Избранное' },
  { href: '/contacts', label: 'Контакты' },
];

export function Footer() {
  const methods = collections.filter((c) => c.kind === 'method');
  const categories = collections.filter((c) => c.kind === 'category');

  return (
    <footer className="surface-deep relative overflow-hidden">
      {/* CTA band */}
      <div className="contour-dark relative border-b border-fog/8">
        <div className="wrap grid gap-8 py-16 lg:grid-cols-[1.25fr_auto] lg:items-end lg:py-20">
          <div>
            <p className="eyebrow text-mint/75">Следующий шаг</p>
            <h2 className="display-1 mt-5 max-w-[16ch] text-fog">
              Соберите снасть, которая читает воду вместе с вами
            </h2>
            <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-fog/60">
              Пять вопросов — и алгоритм переберёт реальные позиции каталога, проверит совместимость по тесту,
              фрикциону и диаметру шнура, а затем покажет три лучших комплекта под ваш бюджет.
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

      {/* Link columns */}
      <div className="wrap relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1fr]">
        <div>
          <Link href="/" className="inline-block text-fog" aria-label="ОМУТ — на главную">
            <Logo />
          </Link>
          <p className="mt-5 max-w-[34ch] text-[14px] leading-relaxed text-fog/58">
            Демонстрационный концепт-магазин рыболовных снастей: {pluralize(catalogStats.total, 'позиция', 'позиции', 'позиций')},{' '}
            {catalogStats.models3d} студийных 3D-рендера и интерактивные инструменты подбора.
          </p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            <span className="tag tag-outline-light">Демо-цены</span>
            <span className="tag tag-outline-light">3D без фотосъёмки</span>
            <span className="tag tag-outline-light">Оплата не проводится</span>
          </div>
        </div>

        <nav aria-label="Направления ловли">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/65">Направления</p>
          <ul className="mt-4 space-y-2.5">
            {methods.map((m) => (
              <li key={m.slug}>
                <Link href={`/${m.slug}`} className="text-[14px] font-medium text-fog/78 transition-colors hover:text-fog">
                  {m.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/catalog" className="text-[14px] font-semibold text-signal transition-colors hover:text-fog">
                Весь каталог
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Категории снастей">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/65">Категории</p>
          <ul className="mt-4 space-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="text-[14px] font-medium text-fog/78 transition-colors hover:text-fog">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/65">Проект</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-1">
            {projectLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[14px] font-medium text-fog/78 transition-colors hover:text-fog">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-2xl border border-fog/10 bg-fog/[0.04] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog/45">Связь</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-fog/72">
              Вопросы и пожелания — через форму обратной связи. Адрес{' '}
              <span className="mono text-[12.5px] text-mint">hello@omut.example</span> указан для примера.
            </p>
            <Link href="/contacts" className="link-arrow mt-3 text-[13px] text-fog">
              Написать нам <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Giant wordmark */}
      <div className="relative select-none overflow-hidden" aria-hidden="true">
        <p className="text-outline pointer-events-none whitespace-nowrap text-center font-display text-[clamp(5.4rem,23vw,22rem)] font-bold leading-[0.74] tracking-[-0.07em] opacity-70">
          ОМУТ
        </p>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-abyss to-transparent" />
      </div>

      <div className="relative border-t border-fog/8">
        <div className="wrap flex flex-col gap-4 py-6 text-[11.5px] leading-relaxed text-fog/45 md:flex-row md:items-center md:justify-between">
          <div className="max-w-3xl">
            <p>© 2026 OMUT · демонстрационный концепт. {BRAND_DISCLAIMER}</p>
            <p className="mt-1">
              Товары, цены, наличие и характеристики — тестовые. Заказы сохраняются только в демо-режиме, оплата не
              списывается.
            </p>
          </div>
          <a
            href="#top"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-fog/15 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog/70 transition-colors hover:border-fog/40 hover:text-fog"
          >
            Наверх <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
