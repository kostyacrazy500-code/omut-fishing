'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, GitCompareArrows, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { getProductsBySlugs } from '@/lib/products';
import { formatPrice } from '@/lib/format';
import { MAX_COMPARE } from '@/lib/commerce/pricing';
import { useShopStore } from '@/lib/store/shop-store';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

interface SpecRow {
  group: string;
  label: string;
}

function buildRows(items: ReturnType<typeof getProductsBySlugs>): SpecRow[] {
  const seen = new Set<string>();
  const rows: SpecRow[] = [];
  for (const p of items) {
    for (const g of p.specGroups) {
      for (const it of g.items) {
        const key = `${g.title}||${it.label}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push({ group: g.title, label: it.label });
      }
    }
  }
  // Group consecutive rows so headers render once.
  const order = new Map<string, number>();
  rows.forEach((r) => {
    if (!order.has(r.group)) order.set(r.group, order.size);
  });
  return rows.sort((a, b) => (order.get(a.group) ?? 0) - (order.get(b.group) ?? 0));
}

function specValue(product: ReturnType<typeof getProductsBySlugs>[number], row: SpecRow): string | null {
  const g = product.specGroups.find((x) => x.title === row.group);
  const it = g?.items.find((x) => x.label === row.label);
  return it?.value ?? null;
}

export function CompareView() {
  const router = useRouter();
  const hydrated = useShopStore((s) => s.hydrated);
  const compare = useShopStore((s) => s.compare);
  const removeCompare = useShopStore((s) => s.removeCompare);
  const clearCompare = useShopStore((s) => s.clearCompare);
  const addToCart = useShopStore((s) => s.addToCart);
  const openCart = useShopStore((s) => s.openCart);

  const items = getProductsBySlugs(compare);
  const rows = buildRows(items);

  const onAdd = (slug: string, name: string, price: number) => {
    addToCart(slug, { qty: 1 });
    toast.success('Добавлено в корзину', {
      description: `${name} · ${formatPrice(price)}`,
      action: { label: 'Открыть корзину', onClick: () => openCart() },
    });
  };

  const onClear = () => {
    clearCompare();
    toast('Сравнение очищено', { description: 'Все позиции убраны из таблицы.' });
  };

  return (
    <>
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Сравнение' }]} />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-mint/75">Инструмент выбора</p>
              <h1 className="display-1 mt-5 text-fog">
                Сравнение <span className="text-signal">снастей</span>
              </h1>
              <p className="lead mt-5 max-w-[54ch] text-fog/65">
                До {MAX_COMPARE} позиций рядом: характеристики, цена и совместимость. Пропуски честно отмечены
                прочерком — мы не додумываем параметры за производителя.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-fog/12 bg-fog/[0.04] px-4 py-3">
              <GitCompareArrows size={18} className="text-mint" aria-hidden="true" />
              <div>
                <p className="font-display text-[24px] font-semibold leading-none tracking-[-0.04em] text-fog">
                  {hydrated ? items.length : '—'}
                  <span className="text-fog/35"> / {MAX_COMPARE}</span>
                </p>
                <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/45">позиций в сравнении</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-fog min-h-[50vh]">
        <div className="wrap py-10 sm:py-14">
          {!hydrated ? (
            <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
              <div className="skeleton h-80 rounded-[26px]" />
              <div className="skeleton h-80 rounded-[26px]" />
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-[30px] border border-ink/8 bg-white px-6 py-14 text-center sm:px-10">
              <div className="relative grid h-32 w-32 place-items-center rounded-full border border-ink/10">
                <SonarRings tone="ink" />
                <GitCompareArrows size={32} className="relative text-ink/70" aria-hidden="true" />
              </div>
              <h2 className="mt-6 font-display text-[24px] tracking-[-0.035em] text-ink">Сравнивать пока нечего</h2>
              <p className="mt-2.5 max-w-[42ch] text-[14.5px] leading-relaxed text-ink/60">
                Нажмите на значок сравнения в карточке любого товара — он появится здесь. Можно добавить до{' '}
                {MAX_COMPARE} позиций и сопоставить характеристики построчно.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link href="/catalog" className="btn btn-primary">
                  Открыть каталог <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/rods" className="btn btn-ghost-ink">
                  К удилищам
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13.5px] text-ink/60">
                  {items.length < MAX_COMPARE ? (
                    <>
                      Можно добавить ещё{' '}
                      <span className="font-bold text-ink">{MAX_COMPARE - items.length}</span>{' '}
                      {MAX_COMPARE - items.length === 1 ? 'позицию' : 'позиции'} из каталога.
                    </>
                  ) : (
                    <>Лимит сравнения достигнут — {MAX_COMPARE} позиции.</>
                  )}
                </p>
                <div className="flex items-center gap-2.5">
                  <Link href="/catalog" className="btn btn-ghost-ink btn-sm">
                    <Plus size={15} aria-hidden="true" /> Добавить из каталога
                  </Link>
                  <button type="button" onClick={onClear} className="btn btn-ghost-ink btn-sm">
                    <Trash2 size={14} aria-hidden="true" /> Очистить
                  </button>
                </div>
              </div>

              <div className="thin-scroll overflow-x-auto rounded-[26px] border border-ink/8 bg-white">
                <table className="w-full min-w-[760px] border-collapse text-left align-top">
                  <caption className="sr-only">
                    Таблица сравнения выбранных товаров: характеристики, цены и действия
                  </caption>
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="sticky left-0 z-20 w-[168px] min-w-[150px] border-b border-ink/8 bg-white px-4 py-5 align-bottom text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/45 sm:w-[200px] sm:px-5"
                      >
                        Параметр
                      </th>
                      {items.map((p) => (
                        <th
                          key={p.slug}
                          scope="col"
                          className="min-w-[210px] border-b border-l border-ink/8 px-4 py-5 align-top font-normal sm:px-5"
                        >
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => {
                                removeCompare(p.slug);
                                toast('Убрано из сравнения', { description: p.name });
                              }}
                              aria-label={`Убрать ${p.name} из сравнения`}
                              className="absolute -right-1 -top-1 z-10 grid h-8 w-8 place-items-center rounded-full bg-white text-ink/45 ring-1 ring-ink/10 transition-colors hover:bg-signal hover:text-white"
                            >
                              <X size={15} aria-hidden="true" />
                            </button>
                            <Link
                              href={`/product/${p.slug}`}
                              className="group block overflow-hidden rounded-[18px] bg-[#0d2621]"
                            >
                              <span className="relative block aspect-[4/5]">
                                <Image
                                  src={p.images[0]}
                                  alt={p.name}
                                  fill
                                  sizes="200px"
                                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              </span>
                            </Link>
                            <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/45">
                              {p.brand} · {p.typeLabel}
                            </p>
                            <h2 className="mt-1.5 pr-6 font-display text-[16px] leading-[1.18] tracking-[-0.03em] text-ink">
                              <Link href={`/product/${p.slug}`} className="transition-colors hover:text-signal-dark">
                                {p.name}
                              </Link>
                            </h2>
                            <p className="mt-2.5 font-display text-[19px] font-semibold tracking-[-0.04em] text-ink">
                              {formatPrice(p.price)}
                            </p>
                            <button
                              type="button"
                              onClick={() => onAdd(p.slug, p.name, p.price)}
                              className="btn btn-primary btn-sm mt-3 w-full"
                            >
                              <ShoppingBag size={14} aria-hidden="true" /> В корзину
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => {
                      const prev = rows[idx - 1];
                      const newGroup = !prev || prev.group !== row.group;
                      const values = items.map((p) => specValue(p, row));
                      const allSame = values.every((v) => v === values[0]);
                      return (
                        <tr
                          key={`${row.group}-${row.label}`}
                          className={newGroup ? 'border-t-2 border-ink/10' : 'border-t border-ink/6'}
                        >
                          <th
                            scope="row"
                            className="sticky left-0 z-10 bg-white px-4 py-3.5 align-top text-left font-normal sm:px-5"
                          >
                            {newGroup && (
                              <span className="mb-1.5 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-signal-dark">
                                {row.group}
                              </span>
                            )}
                            <span className="text-[13px] font-semibold leading-snug text-ink/70">{row.label}</span>
                          </th>
                          {values.map((v, i) => (
                            <td
                              key={items[i].slug}
                              className={
                                'border-l border-ink/8 px-4 py-3.5 align-top text-[13.5px] leading-snug sm:px-5 ' +
                                (v === null
                                  ? 'text-ink/28'
                                  : allSame
                                    ? 'text-ink/60'
                                    : 'font-semibold text-ink')
                              }
                            >
                              {v ?? '—'}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                    <tr className="border-t-2 border-ink/10">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-white px-4 py-4 align-top text-left text-[13px] font-semibold text-ink/70 sm:px-5"
                      >
                        Ключевые особенности
                      </th>
                      {items.map((p) => (
                        <td key={p.slug} className="border-l border-ink/8 px-4 py-4 align-top sm:px-5">
                          <ul className="space-y-2">
                            {p.highlights.slice(0, 3).map((h) => (
                              <li key={h} className="flex gap-2 text-[13px] leading-snug text-ink/72">
                                <Check size={14} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
                                {h}
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-ink/8 bg-white px-5 py-4">
                <p className="text-[13px] leading-relaxed text-ink/58">
                  Характеристики — тестовые демо-данные. Строки, которых нет у товара, отмечены «—».
                </p>
                <button
                  type="button"
                  onClick={() => {
                    router.push('/selector');
                  }}
                  className="link-arrow text-[13.5px] text-ink"
                >
                  Не можете выбрать? Подбор за 5 вопросов <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
