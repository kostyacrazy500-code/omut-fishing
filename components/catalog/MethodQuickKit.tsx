'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { buildKits, ROLE_LABELS, SELECTOR_FISH, type SelectorMethod } from '@/lib/selector';
import { FISH_LABELS, WATER_LABELS, formatPrice, pluralize } from '@/lib/format';
import { useShopStore } from '@/lib/store/shop-store';

const WATER_OPTIONS = ['river', 'lake', 'reservoir', 'pond'] as const;

const METHOD_LABELS: Record<SelectorMethod, string> = {
  spinning: 'Спиннинг',
  feeder: 'Фидер',
  float: 'Поплавок',
};

export function MethodQuickKit({ method }: { method: SelectorMethod }) {
  const fishOptions = SELECTOR_FISH[method];
  const [fish, setFish] = useState(fishOptions[0]);
  const [water, setWater] = useState<(typeof WATER_OPTIONS)[number]>('river');

  const addBundle = useShopStore((s) => s.addBundle);
  const openCart = useShopStore((s) => s.openCart);

  const kit = useMemo(() => {
    const kits = buildKits({ method, fish, water, budget: 100000, priority: 'universal' });
    return kits[0];
  }, [method, fish, water]);

  const onAdd = () => {
    if (!kit) return;
    const added = addBundle(
      kit.items.map((item) => ({ slug: item.product.slug, role: item.role, qty: item.qty })),
      `Комплект · ${METHOD_LABELS[method]}`,
      `${FISH_LABELS[fish]} · ${WATER_LABELS[water]}`,
    );
    if (added > 0) {
      toast.success('Комплект добавлен в корзину', {
        description: `${pluralize(kit.items.length, 'позиция', 'позиции', 'позиций')} · ${formatPrice(kit.total)} · ${FISH_LABELS[fish]} / ${WATER_LABELS[water]}`,
        action: { label: 'Открыть корзину', onClick: () => openCart() },
      });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/70">Быстрый старт</p>
        <h3 className="display-2 mt-3 text-fog">Готовый комплект под вашу рыбу</h3>
        <p className="mt-4 max-w-[42ch] text-[14.5px] leading-relaxed text-fog/65">
          Выберите рыбу и тип водоёма — алгоритм подбора соберёт комплект из каталога и проверит совместимость по тесту,
          фрикциону и диаметру шнура. Бюджет здесь не ограничен, а полный подбор с бюджетом — на отдельной странице.
        </p>

        <div className="mt-7">
          <p className="field-label text-fog/60">Рыба</p>
          <div className="flex flex-wrap gap-2">
            {fishOptions.map((f) => (
              <button
                key={f}
                type="button"
                className="chip chip-dark"
                data-active={fish === f}
                aria-pressed={fish === f}
                onClick={() => setFish(f)}
              >
                {FISH_LABELS[f]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="field-label text-fog/60">Водоём</p>
          <div className="flex flex-wrap gap-2">
            {WATER_OPTIONS.map((w) => (
              <button
                key={w}
                type="button"
                className="chip chip-dark"
                data-active={water === w}
                aria-pressed={water === w}
                onClick={() => setWater(w)}
              >
                {WATER_LABELS[w]}
              </button>
            ))}
          </div>
        </div>

        <Link href="/selector" className="link-arrow mt-8 text-fog">
          Подбор с бюджетом за 5 вопросов <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="lg:col-span-7">
        {kit ? (
          <div className="overflow-hidden rounded-[28px] border border-fog/12 bg-abyss/55 backdrop-blur-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-fog/10 p-5 sm:p-6">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mint/75">
                  <Sparkles size={13} aria-hidden="true" /> Комплект · {METHOD_LABELS[method]}
                </p>
                <h4 className="mt-2 font-display text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.12] tracking-[-0.035em] text-fog">
                  {kit.title}
                </h4>
                <p className="mt-1.5 text-[13px] text-fog/55">
                  {FISH_LABELS[fish]} · {WATER_LABELS[water]} · {pluralize(kit.items.length, 'позиция', 'позиции', 'позиций')}
                </p>
              </div>
              <div className="rounded-2xl border border-mint/25 bg-mint/10 px-4 py-2.5 text-center">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mint/75">Совместимость</p>
                <p className="mt-0.5 font-display text-[22px] font-semibold leading-none tracking-[-0.04em] text-mint">
                  {kit.match}%
                </p>
              </div>
            </div>

            <ul className="divide-y divide-fog/8 px-5 sm:px-6">
              {kit.items.map((item) => (
                <li key={`${item.role}-${item.product.slug}`} className="flex items-center gap-3.5 py-3">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="relative h-[58px] w-[46px] shrink-0 overflow-hidden rounded-xl bg-[#0d2621]"
                  >
                    <Image src={item.product.images[0]} alt="" fill sizes="46px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/42">{ROLE_LABELS[item.role]}</p>
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="mt-0.5 block truncate font-display text-[13.5px] tracking-[-0.02em] text-fog transition-colors hover:text-mint"
                    >
                      {item.product.name}
                    </Link>
                  </div>
                  <span className="mono shrink-0 text-[12.5px] font-semibold text-fog/85">
                    {formatPrice(item.product.price)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-t border-fog/10 px-5 py-5 sm:px-6">
              <ul className="space-y-2">
                {kit.reasons.slice(0, 3).map((reason) => (
                  <li key={reason} className="flex gap-2.5 text-[12.5px] leading-relaxed text-fog/65">
                    <Check size={14} className="mt-0.5 shrink-0 text-mint" aria-hidden="true" />
                    {reason}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/42">Стоимость комплекта</p>
                  <p className="mt-0.5 font-display text-[24px] font-semibold tracking-[-0.045em] text-fog">
                    {formatPrice(kit.total)}
                  </p>
                </div>
                <button type="button" onClick={onAdd} className="btn btn-primary">
                  <ShoppingBag size={16} aria-hidden="true" /> Добавить комплект
                </button>
              </div>
              <p className="mt-4 text-[11.5px] leading-relaxed text-fog/40">
                Подбор основан на демо-характеристиках каталога и не заменяет консультацию продавца. Цены тестовые.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid min-h-[320px] place-items-center rounded-[28px] border border-dashed border-fog/15 p-8 text-center">
            <div>
              <Plus size={24} className="mx-auto text-fog/40" aria-hidden="true" />
              <p className="mt-3 font-display text-[18px] tracking-[-0.03em] text-fog">Комплект не собрался</p>
              <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-fog/55">
                Для этой комбинации не хватило совместимых позиций. Попробуйте другую рыбу или водоём.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
