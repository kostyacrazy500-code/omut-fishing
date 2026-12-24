import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, Info } from 'lucide-react';
import { catalogStats } from '@/lib/products';
import { articles } from '@/lib/articles';
import { collections } from '@/lib/collections';
import { Reveal } from '@/components/ui/Reveal';

const REAL_FACTS = [
  `${catalogStats.total} позиция в каталоге: ${catalogStats.families} семейств снастей`,
  `${catalogStats.models3d} студийных 3D-рендера — по два ракурса для каждого товара`,
  'Процедурные 3D-модели, которые вращаются прямо в браузере',
  'Подбор комплекта за 5 вопросов и конфигуратор совместимости',
  `${articles.length} статьи журнала о технике ловли`,
  'Корзина, сравнение и избранное сохраняются в вашем браузере',
];

const DEMO_FACTS = [
  `${catalogStats.brands} бренда — OMUT, «Северный берег», «Глубина», «Таймень Лаб» — вымышлены`,
  'Цены, характеристики и наличие — тестовые демо-данные',
  'Отзывы — только те, что вы оставите сами; они хранятся локально',
  'Оплата не проводится: заказ получает статус «demo-created»',
  'Фотографии — редакционные стоки, см. CREDITS.md в проекте',
];

export function HonestSection() {
  return (
    <section className="surface-deep relative overflow-hidden">
      <div className="wrap section-y">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] border border-fog/10">
                <Image
                  src="/images/editorial/about-canoe.jpg"
                  alt="Рыболов в каноэ на туманном лесном озере"
                  fill
                  sizes="(min-width: 1024px) 520px, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/15 to-transparent" />
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/80">Демо-каталог</p>
                    <p className="mt-2 max-w-[22ch] font-display text-[22px] leading-[1.1] tracking-[-0.04em] text-fog">
                      Цифры, которые можно проверить
                    </p>
                  </div>
                  <span className="tag tag-glass">2026</span>
                </div>
              </div>

              <dl className="absolute -bottom-8 -left-3 hidden w-[240px] grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fog/12 bg-fog/10 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:grid sm:-left-6">
                <div className="bg-abyss/85 p-4">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/50">Товаров</dt>
                  <dd className="mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.05em] text-fog">
                    {catalogStats.total}
                  </dd>
                </div>
                <div className="bg-abyss/85 p-4">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/50">3D-рендеров</dt>
                  <dd className="mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.05em] text-fog">
                    {catalogStats.models3d}
                  </dd>
                </div>
                <div className="bg-abyss/85 p-4">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/50">Разделов</dt>
                  <dd className="mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.05em] text-fog">
                    {collections.length}
                  </dd>
                </div>
                <div className="bg-abyss/85 p-4">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/50">Статей</dt>
                  <dd className="mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.05em] text-signal">
                    {articles.length}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>

          <div className="lg:col-span-7 lg:pl-6">
            <Reveal>
              <p className="eyebrow text-mint/75">06 / Честно о проекте</p>
              <h2 className="display-1 mt-5 max-w-[17ch] text-fog">
                Это концепт. И мы говорим об этом <span className="text-signal">прямо</span>
              </h2>
              <p className="lead mt-6 max-w-[58ch] text-fog/68">
                ОМУТ — демонстрационный проект магазина снастей. Здесь всё работает по-настоящему: каталог, 3D,
                корзина и оформление заказа. Но товары, бренды и цены придуманы, чтобы показать, каким может быть
                интерфейс.
              </p>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              <Reveal delay={0.06}>
                <div className="h-full rounded-[24px] border border-mint/20 bg-mint/[0.06] p-6">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mint">
                    <Check size={14} aria-hidden="true" /> Что здесь настоящее
                  </p>
                  <ul className="mt-4 space-y-3">
                    {REAL_FACTS.map((fact) => (
                      <li key={fact} className="flex gap-2.5 text-[13.5px] leading-snug text-fog/80">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint" aria-hidden="true" />
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="h-full rounded-[24px] border border-signal/25 bg-signal/[0.07] p-6">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#ff9c7d]">
                    <Info size={14} aria-hidden="true" /> Что здесь демонстрационное
                  </p>
                  <ul className="mt-4 space-y-3">
                    {DEMO_FACTS.map((fact) => (
                      <li key={fact} className="flex gap-2.5 text-[13.5px] leading-snug text-fog/80">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.16}>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href="/about" className="btn btn-ghost">
                  Подробнее о проекте <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <p className="max-w-[38ch] text-[12.5px] leading-relaxed text-fog/45">
                  Исходники, схема БД и план подключения реальных платежей и авторизации описаны в README.md.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
