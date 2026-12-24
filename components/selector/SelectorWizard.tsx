'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleCheck,
  Info,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, FISH_LABELS, WATER_LABELS, formatPrice, pluralize } from '@/lib/format';
import {
  ROLE_LABELS,
  SELECTOR_BUDGETS,
  SELECTOR_FISH,
  SELECTOR_METHODS,
  SELECTOR_PRIORITIES,
  SELECTOR_WATERS,
  buildKits,
  type Kit,
  type SelectorMethod,
} from '@/lib/selector';
import type { FishId, TraitId, WaterId } from '@/lib/types';
import { useShopStore } from '@/lib/store/shop-store';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

const STEP_TITLES = ['Способ ловли', 'Рыба', 'Водоём', 'Бюджет', 'Приоритет'] as const;

const FISH_NOTES: Record<FishId, string> = {
  pike: 'Активный хищник травы и бровок',
  perch: 'Стайный хищник, любит лёгкие приманки',
  zander: 'Донный хищник течения и свалов',
  trout: 'Холодная вода, течение и прозрачность',
  bream: 'Осторожная донная рыба, ценит точность',
  carp: 'Сильный боец, нужен запас прочности',
  crucian: 'Тёплый пруд и неторопливая поклёвка',
  roach: 'Самая чуткая к огрузке рыба',
};

function MatchRing({ value, dark }: { value: number; dark?: boolean }) {
  return (
    <div
      className={cn(
        'relative grid h-[84px] w-[84px] shrink-0 place-items-center rounded-full',
        dark ? 'bg-abyss/70' : 'bg-paper',
      )}
      role="img"
      aria-label={`Совпадение с запросом: ${value} из 100`}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(var(--color-signal) ${value * 3.6}deg, ${
            dark ? 'rgba(231,237,232,0.12)' : 'rgba(7,19,15,0.08)'
          } 0deg)`,
        }}
        aria-hidden="true"
      />
      <div
        className={cn(
          'absolute inset-[6px] grid place-items-center rounded-full',
          dark ? 'bg-[#0c241f]' : 'bg-white',
        )}
        aria-hidden="true"
      >
        <span className="text-center">
          <span
            className={cn(
              'block font-display text-[24px] font-semibold leading-none tracking-[-0.05em]',
              dark ? 'text-fog' : 'text-ink',
            )}
          >
            {value}
          </span>
          <span
            className={cn(
              'mt-0.5 block font-mono text-[8px] uppercase tracking-[0.14em]',
              dark ? 'text-fog/45' : 'text-ink/45',
            )}
          >
            из 100
          </span>
        </span>
      </div>
    </div>
  );
}

function KitCard({
  kit,
  index,
  onAdd,
}: {
  kit: Kit;
  index: number;
  onAdd: (kit: Kit) => void;
}) {
  const dark = index === 0;
  const [open, setOpen] = useState(index === 0);
  const roles = kit.items.map((i) => ROLE_LABELS[i.role]);
  const left = Math.max(0, kit.budget - kit.total);

  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-[30px] border',
        dark
          ? 'surface-pine border-fog/12 text-fog shadow-[0_40px_90px_-50px_rgba(5,17,15,0.9)]'
          : 'border-ink/8 bg-white text-ink',
      )}
    >
      {dark && (
        <div className="pointer-events-none absolute -right-24 -top-24 opacity-40" aria-hidden="true">
          <div className="relative h-[340px] w-[340px]">
            <SonarRings count={4} />
          </div>
        </div>
      )}

      <div className="relative grid grid-cols-1 gap-7 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-8">
        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            {dark ? (
              <span className="tag tag-signal">
                <Sparkles size={12} aria-hidden="true" /> Лучшее совпадение
              </span>
            ) : (
              <span className={cn('tag', dark ? 'tag-outline-light' : 'tag-outline')}>Вариант {index + 1}</span>
            )}
            <span
              className={cn(
                'font-mono text-[10px] uppercase tracking-[0.16em]',
                dark ? 'text-fog/45' : 'text-ink/45',
              )}
            >
              {pluralize(kit.items.length, 'позиция', 'позиции', 'позиций')} · {roles.slice(0, 3).join(' · ')}
            </span>
          </div>

          <div className="mt-5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className={cn('font-display text-[clamp(1.3rem,2.1vw,1.75rem)] leading-[1.08] tracking-[-0.04em]', dark ? 'text-fog' : 'text-ink')}>
                {kit.title}
              </h3>
              <p className={cn('mt-2 text-[13px] leading-relaxed', dark ? 'text-fog/58' : 'text-ink/55')}>
                {kit.subtitle}
              </p>
            </div>
            <MatchRing value={kit.match} dark={dark} />
          </div>

          <div className={cn('mt-5 rounded-2xl border p-4', dark ? 'border-fog/10 bg-abyss/40' : 'border-ink/8 bg-paper/60')}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className={cn('font-mono text-[9.5px] uppercase tracking-[0.14em]', dark ? 'text-fog/45' : 'text-ink/45')}>
                  Стоимость комплекта · демо
                </p>
                <p className={cn('mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.05em]', dark ? 'text-fog' : 'text-ink')}>
                  {formatPrice(kit.total)}
                </p>
              </div>
              <div className="text-right">
                <p className={cn('font-mono text-[9.5px] uppercase tracking-[0.14em]', dark ? 'text-mint/75' : 'text-[#1b7a5f]')}>
                  {left === 0 ? 'Бюджет использован полностью' : 'Остаток бюджета'}
                </p>
                <p className={cn('mt-1 font-display text-[16px] font-semibold tracking-[-0.03em]', dark ? 'text-mint' : 'text-[#1b7a5f]')}>
                  {formatPrice(left)}
                </p>
              </div>
            </div>
            <div className={cn('mt-3 h-1.5 overflow-hidden rounded-full', dark ? 'bg-fog/10' : 'bg-ink/8')}>
              <div
                className={cn('h-full rounded-full', dark ? 'bg-mint' : 'bg-ink')}
                style={{ width: `${Math.min(100, Math.round((kit.total / kit.budget) * 100))}%` }}
              />
            </div>
            <div className={cn('mt-2 flex justify-between font-mono text-[10px]', dark ? 'text-fog/45' : 'text-ink/45')}>
              <span>0 ₽</span>
              <span>лимит {formatPrice(kit.budget)}</span>
            </div>
          </div>

          <ul className="mt-5 space-y-2.5">
            {kit.reasons.map((r) => (
              <li
                key={r}
                className={cn('flex items-start gap-2.5 text-[13.5px] leading-snug', dark ? 'text-fog/78' : 'text-ink/72')}
              >
                <Check size={15} className={cn('mt-0.5 shrink-0', dark ? 'text-mint' : 'text-signal-dark')} aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onAdd(kit)}
              className={cn('btn btn-lg flex-1 min-w-[220px]', dark ? 'btn-primary' : 'btn-dark')}
            >
              <ShoppingBag size={17} aria-hidden="true" /> Добавить комплект в корзину
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={`kit-items-${kit.id}`}
              className={cn('btn btn-lg', dark ? 'btn-ghost' : 'btn-ghost-ink')}
            >
              Состав <ChevronDown size={16} className={cn('transition-transform', open && 'rotate-180')} aria-hidden="true" />
            </button>
          </div>
          <p className={cn('mt-3 text-[12px] leading-relaxed', dark ? 'text-fog/42' : 'text-ink/45')}>
            Комплект добавится в корзину одной группой — количество каждого товара можно изменить.
          </p>
        </div>

        {/* Items */}
        <div className="lg:col-span-7">
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={`kit-items-${kit.id}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <ul className={cn('grid gap-2.5 sm:grid-cols-2', dark ? '' : 'pt-1')}>
                  {kit.items.map((item) => (
                    <li
                      key={`${item.role}-${item.product.slug}`}
                      className={cn(
                        'flex gap-3 rounded-[20px] border p-2.5 pr-3.5',
                        dark ? 'border-fog/10 bg-fog/[0.045]' : 'border-ink/8 bg-paper/45',
                      )}
                    >
                      <Link
                        href={`/product/${item.product.slug}`}
                        className="relative h-[76px] w-[62px] shrink-0 overflow-hidden rounded-[14px] bg-[#0d2621]"
                        aria-label={item.product.name}
                      >
                        <Image src={item.product.images[0]} alt="" fill sizes="62px" className="object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span
                          className={cn(
                            'font-mono text-[9px] uppercase tracking-[0.14em]',
                            dark ? 'text-mint/70' : 'text-signal-dark',
                          )}
                        >
                          {ROLE_LABELS[item.role]}
                        </span>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className={cn(
                            'mt-0.5 line-clamp-2 font-display text-[13px] leading-[1.22] tracking-[-0.02em] transition-colors',
                            dark ? 'text-fog hover:text-mint' : 'text-ink hover:text-signal-dark',
                          )}
                        >
                          {item.product.name}
                        </Link>
                        <span className={cn('mt-auto pt-1 text-[11.5px]', dark ? 'text-fog/50' : 'text-ink/50')}>
                          {item.qty} шт. · {formatPrice(item.product.price)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
          {!open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={cn(
                'flex h-full min-h-[180px] w-full flex-col items-center justify-center rounded-[24px] border border-dashed p-6 text-center transition-colors',
                dark
                  ? 'border-fog/15 text-fog/55 hover:border-fog/30 hover:text-fog/80'
                  : 'border-ink/15 text-ink/50 hover:border-ink/30 hover:text-ink/75',
              )}
            >
              <span className="flex -space-x-2.5" aria-hidden="true">
                {kit.items.slice(0, 4).map((item) => (
                  <span
                    key={item.product.slug}
                    className="relative h-11 w-9 overflow-hidden rounded-lg border-2 border-white bg-[#0d2621]"
                  >
                    <Image src={item.product.images[0]} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                ))}
              </span>
              <span className="mt-3 font-display text-[14px] tracking-[-0.02em]">
                {pluralize(kit.items.length, 'позиция', 'позиции', 'позиций')} в комплекте
              </span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em]">
                нажмите, чтобы раскрыть состав
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function SelectorWizard() {
  const reduce = useReducedMotion();
  const answers = useShopStore((s) => s.selectorAnswers);
  const setSelectorAnswers = useShopStore((s) => s.setSelectorAnswers);
  const resetSelector = useShopStore((s) => s.resetSelector);
  const addBundle = useShopStore((s) => s.addBundle);
  const openCart = useShopStore((s) => s.openCart);

  const [step, setStep] = useState(0); // 0..4 вопросы, 5 — результаты
  const [showAll, setShowAll] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const kits = useMemo(() => buildKits(answers), [answers]);
  const method = SELECTOR_METHODS.find((m) => m.id === answers.method) ?? SELECTOR_METHODS[0];
  const fishOptions = SELECTOR_FISH[answers.method];

  const goTo = useCallback(
    (next: number) => {
      setStep(Math.max(0, Math.min(5, next)));
      if (next === 5) {
        setShowAll(false);
        requestAnimationFrame(() => {
          resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        });
      } else {
        requestAnimationFrame(() => {
          document.getElementById('selector-panel')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        });
      }
    },
    [reduce],
  );

  const pickMethod = (id: SelectorMethod) => {
    const allowed = SELECTOR_FISH[id];
    const fish = allowed.includes(answers.fish) ? answers.fish : allowed[0];
    setSelectorAnswers({ method: id, fish });
  };

  const onAdd = (kit: Kit) => {
    const added = addBundle(
      kit.items.map((i) => ({ slug: i.product.slug, role: i.role, qty: i.qty })),
      'Подбор',
      kit.title,
    );
    if (added <= 0) {
      toast.error('Не удалось добавить комплект', { description: 'Попробуйте обновить страницу.' });
      return;
    }
    toast.success('Комплект добавлен в корзину', {
      description: `${kit.title} · ${kit.items.length} поз. · ${formatPrice(kit.total)}`,
      action: { label: 'Открыть корзину', onClick: () => openCart() },
    });
    openCart();
  };

  const visibleKits = showAll ? kits : kits.slice(0, 1);

  const summaryRows: Array<{ label: string; value: string; stepIndex: number }> = [
    { label: 'Способ', value: method.label, stepIndex: 0 },
    { label: 'Рыба', value: FISH_LABELS[answers.fish], stepIndex: 1 },
    { label: 'Водоём', value: WATER_LABELS[answers.water], stepIndex: 2 },
    { label: 'Бюджет', value: SELECTOR_BUDGETS.find((b) => b.value === answers.budget)?.label ?? formatPrice(answers.budget), stepIndex: 3 },
    {
      label: 'Приоритет',
      value: SELECTOR_PRIORITIES.find((p) => p.id === answers.priority)?.label ?? answers.priority,
      stepIndex: 4,
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[124px]">
          <Breadcrumbs items={[{ label: 'Подбор снасти' }]} />
          <div className="mt-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">5 вопросов · 41 позиция каталога</p>
              <h1 className="display-1 mt-5 text-fog">
                Подбор снасти <span className="text-signal">под вашу воду</span>
              </h1>
              <p className="lead mt-6 max-w-[56ch] text-fog/65">
                Ответьте на пять вопросов о ловле — алгоритм переберёт совместимые удилища, катушки, шнуры, приманки
                и оснастки, проверит тест и фрикцион и соберёт до трёх комплектов в рамках бюджета.
              </p>
            </div>
            <div className="lg:col-span-5">
              <ol className="grid grid-cols-5 gap-px overflow-hidden rounded-2xl border border-fog/12 bg-fog/10">
                {STEP_TITLES.map((title, i) => {
                  const done = i < step;
                  const active = i === step;
                  return (
                    <li key={title} className={cn('px-2 py-3.5 text-center sm:px-3', active ? 'bg-fog text-ink' : 'bg-abyss/80 text-fog/60')}>
                      <span className={cn('mono block text-[10px]', active ? 'text-signal-dark' : done ? 'text-mint' : 'text-fog/40')}>
                        {done ? <Check size={12} className="mx-auto" aria-hidden="true" /> : `0${i + 1}`}
                      </span>
                      <span className="mt-1.5 hidden font-mono text-[9px] uppercase leading-tight tracking-[0.1em] sm:block">{title}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Wizard */}
      <section className="surface-fog relative">
        <div className="wrap py-10 sm:py-14">
          <div id="selector-panel" className="grid scroll-mt-24 grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              {/* Mobile step tabs */}
              <div className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden">
                {STEP_TITLES.map((title, i) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => goTo(i)}
                    className={cn(
                      'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition-colors',
                      i === step
                        ? 'border-ink bg-ink text-fog'
                        : 'border-ink/12 bg-white text-ink/65',
                    )}
                  >
                    <span className="mono text-[10px] opacity-60">{i + 1}</span>
                    {title}
                  </button>
                ))}
              </div>

              <div className="rounded-[30px] border border-ink/8 bg-white p-5 shadow-[0_30px_70px_-50px_rgba(7,19,15,0.4)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="eyebrow text-ink/45">Шаг {step + 1} из 5</p>
                  <button
                    type="button"
                    onClick={() => {
                      resetSelector();
                      toast('Ответы сброшены', { description: 'Вернули значения по умолчанию.' });
                      setStep(0);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink/50 transition-colors hover:text-signal-dark"
                  >
                    <RotateCcw size={13} aria-hidden="true" /> Сбросить ответы
                  </button>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={reduce ? false : { opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? undefined : { opacity: 0, x: -18 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* Step 0: method */}
                    {step === 0 && (
                      <div className="mt-5">
                        <h2 className="display-3 text-ink">Как вы ловите?</h2>
                        <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-ink/58">
                          От способа зависит набор удилищ, катушек, лесок и оснасток. Его всегда можно поменять.
                        </p>
                        <div className="mt-6 grid gap-3 md:grid-cols-3" role="radiogroup" aria-label="Способ ловли">
                          {SELECTOR_METHODS.map((m) => {
                            const active = answers.method === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => pickMethod(m.id)}
                                className={cn(
                                  'group relative overflow-hidden rounded-[24px] border text-left transition-all duration-300',
                                  active
                                    ? 'border-ink shadow-[0_24px_50px_-30px_rgba(7,19,15,0.6)] ring-2 ring-ink'
                                    : 'border-ink/10 hover:border-ink/35',
                                )}
                              >
                                <span className="relative block aspect-[16/10] overflow-hidden bg-pine">
                                  <Image
                                    src={m.image}
                                    alt=""
                                    fill
                                    sizes="(min-width: 768px) 260px, 100vw"
                                    className={cn(
                                      'object-cover transition-all duration-700',
                                      active ? 'opacity-100' : 'opacity-70 group-hover:scale-105 group-hover:opacity-90',
                                    )}
                                  />
                                  <span className="absolute inset-0 bg-gradient-to-t from-abyss/85 via-abyss/10 to-transparent" />
                                  <span
                                    className={cn(
                                      'absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border-2 transition-colors',
                                      active ? 'border-signal bg-signal text-white' : 'border-white/60 bg-abyss/30 text-transparent',
                                    )}
                                    aria-hidden="true"
                                  >
                                    <Check size={14} strokeWidth={3} />
                                  </span>
                                  <span className="absolute bottom-3 left-3.5 font-display text-[20px] tracking-[-0.035em] text-fog">
                                    {m.label}
                                  </span>
                                </span>
                                <span className={cn('block px-4 py-3.5 text-[13px] leading-snug', active ? 'bg-ink text-fog/75' : 'bg-white text-ink/60')}>
                                  {m.description}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Step 1: fish */}
                    {step === 1 && (
                      <div className="mt-5">
                        <h2 className="display-3 text-ink">На кого охотимся?</h2>
                        <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-ink/58">
                          Для способа «{method.label.toLowerCase()}» доступны {fishOptions.length} цели. Алгоритм учтёт
                          предпочтения рыбы по водоёмам и весу приманок.
                        </p>
                        <div className="mt-6 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Рыба">
                          {fishOptions.map((f) => {
                            const active = answers.fish === f;
                            return (
                              <button
                                key={f}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setSelectorAnswers({ fish: f })}
                                className={cn(
                                  'flex items-center justify-between gap-3 rounded-[20px] border px-4 py-4 text-left transition-all',
                                  active
                                    ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                                    : 'border-ink/12 bg-paper/40 text-ink hover:border-ink/35',
                                )}
                              >
                                <span>
                                  <span className="block font-display text-[17px] tracking-[-0.03em]">{FISH_LABELS[f]}</span>
                                  <span className={cn('mt-1 block text-[12.5px]', active ? 'text-fog/60' : 'text-ink/55')}>
                                    {FISH_NOTES[f]}
                                  </span>
                                </span>
                                <span
                                  className={cn(
                                    'grid h-6 w-6 shrink-0 place-items-center rounded-full border',
                                    active ? 'border-mint bg-mint text-ink' : 'border-ink/20 text-transparent',
                                  )}
                                  aria-hidden="true"
                                >
                                  <Check size={13} strokeWidth={3} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-ink/50">
                          <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                          Нет вашей рыбы в списке? Выберите ближайшую по условиям ловли — снасть всё равно можно уточнить
                          в{' '}
                          <Link href="/configurator" className="font-semibold text-ink underline decoration-ink/25 underline-offset-2">
                            конфигураторе
                          </Link>
                          .
                        </p>
                      </div>
                    )}

                    {/* Step 2: water */}
                    {step === 2 && (
                      <div className="mt-5">
                        <h2 className="display-3 text-ink">Где будете ловить?</h2>
                        <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-ink/58">
                          Водоём определяет тест удилища, дальность и выбор оснастки: от компактного пруда до большой
                          воды.
                        </p>
                        <div className="mt-6 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Водоём">
                          {SELECTOR_WATERS.map((w) => {
                            const active = answers.water === w.id;
                            return (
                              <button
                                key={w.id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setSelectorAnswers({ water: w.id as WaterId })}
                                className={cn(
                                  'relative flex flex-col rounded-[20px] border px-4 py-4 text-left transition-all',
                                  active
                                    ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                                    : 'border-ink/12 bg-paper/40 text-ink hover:border-ink/35',
                                )}
                              >
                                <span className="flex items-center justify-between gap-2">
                                  <span className="font-display text-[17px] tracking-[-0.03em]">{w.label}</span>
                                  <span
                                    className={cn(
                                      'grid h-6 w-6 shrink-0 place-items-center rounded-full border',
                                      active ? 'border-mint bg-mint text-ink' : 'border-ink/20 text-transparent',
                                    )}
                                    aria-hidden="true"
                                  >
                                    <Check size={13} strokeWidth={3} />
                                  </span>
                                </span>
                                <span className={cn('mt-1.5 text-[12.5px]', active ? 'text-fog/60' : 'text-ink/55')}>
                                  {w.note}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Step 3: budget */}
                    {step === 3 && (
                      <div className="mt-5">
                        <h2 className="display-3 text-ink">Какой бюджет на комплект?</h2>
                        <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-ink/58">
                          В бюджет входят удилище, катушка, шнур или леска, приманка и оснастка. Алгоритм не выйдет за
                          лимит.
                        </p>
                        <div className="mt-6 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Бюджет">
                          {SELECTOR_BUDGETS.map((b) => {
                            const active = answers.budget === b.value;
                            return (
                              <button
                                key={b.value}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setSelectorAnswers({ budget: b.value })}
                                className={cn(
                                  'flex items-center justify-between gap-3 rounded-[20px] border px-4 py-4 text-left transition-all',
                                  active
                                    ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                                    : 'border-ink/12 bg-paper/40 text-ink hover:border-ink/35',
                                )}
                              >
                                <span>
                                  <span className="block font-display text-[19px] tracking-[-0.035em]">{b.label}</span>
                                  <span className={cn('mt-1 block text-[12.5px]', active ? 'text-fog/60' : 'text-ink/55')}>
                                    {b.note}
                                  </span>
                                </span>
                                <Wallet size={18} className={cn('shrink-0', active ? 'text-mint' : 'text-ink/35')} aria-hidden="true" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Step 4: priority */}
                    {step === 4 && (
                      <div className="mt-5">
                        <h2 className="display-3 text-ink">Что важнее всего в снасти?</h2>
                        <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-ink/58">
                          Приоритет расставит акценты между стройностью, мощью, дальностью и весом — и повлияет на
                          итоговый рейтинг комплектов.
                        </p>
                        <div className="mt-6 grid gap-2.5" role="radiogroup" aria-label="Приоритет">
                          {SELECTOR_PRIORITIES.map((p) => {
                            const active = answers.priority === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setSelectorAnswers({ priority: p.id as TraitId })}
                                className={cn(
                                  'flex items-center justify-between gap-3 rounded-[20px] border px-4 py-3.5 text-left transition-all',
                                  active
                                    ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                                    : 'border-ink/12 bg-paper/40 text-ink hover:border-ink/35',
                                )}
                              >
                                <span className="flex items-center gap-3">
                                  <Target size={18} className={cn('shrink-0', active ? 'text-mint' : 'text-signal-dark')} aria-hidden="true" />
                                  <span>
                                    <span className="block font-display text-[16px] tracking-[-0.025em]">{p.label}</span>
                                    <span className={cn('mt-0.5 block text-[12.5px]', active ? 'text-fog/60' : 'text-ink/55')}>
                                      {p.description}
                                    </span>
                                  </span>
                                </span>
                                <span
                                  className={cn(
                                    'grid h-6 w-6 shrink-0 place-items-center rounded-full border',
                                    active ? 'border-mint bg-mint text-ink' : 'border-ink/20 text-transparent',
                                  )}
                                  aria-hidden="true"
                                >
                                  <Check size={13} strokeWidth={3} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Nav */}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-5">
                  <button
                    type="button"
                    onClick={() => goTo(step - 1)}
                    disabled={step === 0}
                    className="btn btn-ghost-ink disabled:opacity-40"
                  >
                    <ArrowLeft size={16} aria-hidden="true" /> Назад
                  </button>
                  <span className="mono hidden text-[10px] uppercase tracking-[0.16em] text-ink/40 sm:block">
                    {step + 1} / 5
                  </span>
                  {step < 4 ? (
                    <button type="button" onClick={() => goTo(step + 1)} className="btn btn-primary">
                      Далее <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  ) : (
                    <button type="button" onClick={() => goTo(5)} className="btn btn-primary btn-lg">
                      Показать комплекты <Sparkles size={17} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Summary aside */}
            <aside className="lg:sticky lg:top-[92px] lg:col-span-4">
              <div className="surface-pine relative overflow-hidden rounded-[26px] border border-fog/10 p-5 text-fog sm:p-6">
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 opacity-50" aria-hidden="true">
                  <SonarRings count={3} />
                </div>
                <p className="eyebrow relative text-mint/75">Ваш запрос</p>
                <dl className="relative mt-4 divide-y divide-fog/8">
                  {summaryRows.map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-fog/45">{row.label}</dt>
                      <dd className="flex items-center gap-2 text-right">
                        <span className="text-[13.5px] font-semibold text-fog">{row.value}</span>
                        <button
                          type="button"
                          onClick={() => goTo(row.stepIndex)}
                          aria-label={`Изменить: ${row.label}`}
                          className="text-[11px] font-semibold text-mint/80 underline decoration-mint/30 underline-offset-2 transition-colors hover:text-mint"
                        >
                          изм.
                        </button>
                      </dd>
                    </div>
                  ))}
                </dl>

                <button
                  type="button"
                  onClick={() => goTo(5)}
                  className="btn btn-primary relative mt-5 w-full"
                >
                  Подобрать комплекты <ArrowRight size={16} aria-hidden="true" />
                </button>

                <p className="relative mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-fog/50">
                  <Info size={14} className="mt-0.5 shrink-0 text-mint/70" aria-hidden="true" />
                  Алгоритм работает прямо в браузере по демо-каталогу: проверяет совместимость из списков рекомендаций
                  и соответствие веса приманки тесту удилища.
                </p>
              </div>
            </aside>
          </div>

          {/* Results */}
          <div ref={resultsRef} className="mt-14 scroll-mt-24 sm:mt-20" aria-live="polite">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-ink/50">
                  <CircleCheck size={13} aria-hidden="true" /> Результат подбора
                </p>
                <h2 className="display-2 mt-4 text-ink">
                  {kits.length > 0 ? `Комплекты под ваши условия` : 'Под эти условия комплект не собрался'}
                </h2>
                <p className="mt-3 max-w-[64ch] text-[14px] leading-relaxed text-ink/60">
                  {method.label} · {FISH_LABELS[answers.fish]} · {WATER_LABELS[answers.water]} · бюджет{' '}
                  {formatPrice(answers.budget)} · приоритет «
                  {SELECTOR_PRIORITIES.find((p) => p.id === answers.priority)?.label.toLowerCase()}». Процент
                  совпадения — это относительный рейтинг вариантов внутри вашего запроса, а не оценка покупателей.
                </p>
              </div>
              <button type="button" onClick={() => goTo(0)} className="btn btn-ghost-ink">
                <RotateCcw size={15} aria-hidden="true" /> Изменить ответы
              </button>
            </div>

            {kits.length === 0 ? (
              <div className="mt-8 rounded-[28px] border border-ink/8 bg-white p-6 sm:p-9">
                <p className="font-display text-[20px] tracking-[-0.03em] text-ink">
                  В выбранный бюджет не помещается ни один совместимый набор.
                </p>
                <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink/60">
                  Попробуйте увеличить бюджет или сменить приоритет: например, комплект для дальнего фидера с
                  несколькими оснастками обычно дороже базового спиннинга.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {SELECTOR_BUDGETS.filter((b) => b.value > answers.budget).map((b) => (
                    <button
                      key={b.value}
                      type="button"
                      onClick={() => setSelectorAnswers({ budget: b.value })}
                      className="chip"
                    >
                      Поднять до {b.label}
                    </button>
                  ))}
                  {answers.budget >= 100000 && (
                    <button type="button" onClick={() => setSelectorAnswers({ priority: 'universal', method: 'spinning', fish: 'pike' })} className="chip">
                      Сбросить к спиннингу
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="mt-8 space-y-4">
                  {visibleKits.map((kit, i) => (
                    <KitCard key={`${kit.id}-${answers.fish}-${answers.water}-${answers.budget}-${answers.priority}`} kit={kit} index={i} onAdd={onAdd} />
                  ))}
                </div>
                {kits.length > 1 && (
                  <div className="mt-5 flex justify-center">
                    <button type="button" onClick={() => setShowAll((v) => !v)} className="btn btn-ghost-ink">
                      {showAll ? 'Свернуть варианты' : `Показать ещё ${kits.length - 1} ${kits.length - 1 === 1 ? 'вариант' : 'варианта'}`}
                      <ChevronDown size={16} className={cn('transition-transform', showAll && 'rotate-180')} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="mt-8 grid gap-3 rounded-[24px] border border-ink/8 bg-white p-5 sm:grid-cols-3 sm:p-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">Хотите точнее?</p>
                <Link href="/configurator" className="link-arrow mt-2 text-[13.5px] text-ink">
                  Конфигуратор совместимости
                </Link>
              </div>
              <p className="text-[13px] leading-relaxed text-ink/58 sm:col-span-2">
                Подбор опирается на демо-характеристики каталога и рекомендации совместимости. Если вы меняете
                удилище на другое или хотите проверить конкретную приманку — откройте конфигуратор: там видно каждое
                правило и оценку баланса снасти.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
