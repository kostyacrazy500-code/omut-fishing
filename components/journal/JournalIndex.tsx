'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { articles } from '@/lib/articles';
import { ArticleCard } from '@/components/journal/ArticleCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const CATEGORIES = ['Все', 'Спиннинг', 'Фидер', 'Поплавок', 'Снаряжение'] as const;

export function JournalIndex() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Все');

  const filtered = useMemo(
    () => (category === 'Все' ? articles : articles.filter((a) => a.category === category)),
    [category],
  );
  const [lead, ...rest] = filtered;

  const countFor = (c: (typeof CATEGORIES)[number]) =>
    c === 'Все' ? articles.length : articles.filter((a) => a.category === c).length;

  return (
    <>
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Журнал' }]} />
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">Журнал о ловле · {articles.length} материала</p>
              <h1 className="display-1 mt-5 text-fog">
                Читать воду: <span className="text-signal">журнал</span> о снастях и технике
              </h1>
              <p className="lead mt-6 max-w-[56ch] text-fog/65">
                Рельеф, течение, вес кормушки и огрузка поплавка. Разбираем практические вещи, которые помогают
                понимать водоём и собирать снасть осознанно.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-[24px] border border-fog/12 bg-fog/[0.04] p-5">
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mint/75">
                  <BookOpen size={13} aria-hidden="true" /> Как устроен журнал
                </p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-fog/60">
                  Автор материалов — редакция вымышленного бренда OMUT. Статьи написаны для демонстрации контентной
                  части проекта; в каждой — оглавление, ключевые выводы и товары по теме.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {CATEGORIES.slice(1).map((c) => (
                    <span key={c} className="tag tag-outline-light">
                      {c} · {countFor(c)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-fog">
        <div className="wrap py-10 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Фильтр статей по категории">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className="chip"
                >
                  {c}
                  <span className="mono text-[10px] opacity-55">{countFor(c)}</span>
                </button>
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">
              Показано {filtered.length} из {articles.length}
            </p>
          </div>

          {lead ? (
            <>
              <div className="mt-6 grid gap-4 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <ArticleCard key={lead.slug} article={lead} variant="feature" priority />
                </div>
                <aside className="flex flex-col gap-4 lg:col-span-4">
                  <div className="surface-pine relative flex-1 overflow-hidden rounded-[28px] p-6 text-fog">
                    <p className="eyebrow text-mint/75">Практика вместо теории</p>
                    <h2 className="mt-4 font-display text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.08] tracking-[-0.04em]">
                      Не знаете, с какой снасти начать?
                    </h2>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-fog/60">
                      Пять вопросов о водоёме и рыбе — и алгоритм соберёт совместимые комплекты под ваш бюджет.
                    </p>
                    <Link href="/selector" className="btn btn-primary mt-5">
                      Подобрать снасть <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                    <Link href="/configurator" className="btn btn-ghost mt-2.5">
                      Открыть конфигуратор
                    </Link>
                  </div>
                </aside>
              </div>

              {rest.length > 0 && (
                <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((a) => (
                    <ArticleCard key={a.slug} article={a} variant="grid" />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="mt-8 rounded-[28px] border border-dashed border-ink/15 p-10 text-center">
              <p className="font-display text-[19px] text-ink">В этой категории пока нет статей</p>
              <p className="mt-2 text-[13.5px] text-ink/55">Выберите другую категорию или сбросьте фильтр.</p>
              <button type="button" onClick={() => setCategory('Все')} className="btn btn-ghost-ink btn-sm mt-4">
                Показать все статьи
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
