'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  Info,
  Pause,
  Play,
  RotateCcw,
  Rotate3d,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wand2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/lib/types';
import { cn, formatPrice } from '@/lib/format';
import {
  CONFIG_ROLES,
  CONFIG_ROLE_LABELS,
  buildConfiguration,
  getBalancedSelection,
  getConfigOptions,
  type ConfigRole,
  type ConfigSelection,
} from '@/lib/configurator';
import { useShopStore } from '@/lib/store/shop-store';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

const StageCanvas = dynamic(() => import('@/components/three/StageCanvas').then((m) => m.StageCanvas), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <div className="relative grid h-24 w-24 place-items-center rounded-full border border-mint/25">
        <SonarRings className="rounded-full" count={2} />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint/75">3D…</span>
      </div>
    </div>
  ),
});

const ROLE_HINTS: Record<ConfigRole, string> = {
  rod: 'Выберите бланк — от него зависят тест, строй и совместимые катушки.',
  reel: 'Катушка должна совпадать с тестом удилища по размеру, весу и фрикциону.',
  line: 'Плетёный шнур — для спиннинга, монолеска и флюорокарбон — с оговорками в проверках.',
  lure: 'Вес приманки обязан попадать в тест удилища: перегруз грозит поломкой бланка.',
};

function PreviewPanel({ product, role }: { product: Product; role: ConfigRole }) {
  const [colorwayId, setColorwayId] = useState(product.colorways[0]?.id ?? '');
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const colorway = product.colorways.find((c) => c.id === colorwayId) ?? product.colorways[0];

  if (!colorway) return null;

  return (
    <div className="overflow-hidden rounded-[28px] border border-fog/10 bg-[#071713] text-fog">
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/11] lg:aspect-[4/3.4]">
        <div className="absolute inset-0 bg-[radial-gradient(70%_65%_at_50%_42%,rgba(70,130,115,0.5)_0%,rgba(10,28,24,0.78)_56%,rgba(5,17,15,0.98)_100%)]" />
        <StageCanvas
          key={`${role}-${product.slug}-${colorway.id}-${resetKey}`}
          model={product.model}
          colorway={colorway}
          interactive
          autoRotate={autoRotate}
          shadow
        />

        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-1.5">
          <span className="tag tag-glass">
            <Rotate3d size={12} className="text-mint" aria-hidden="true" /> Live 3D · {CONFIG_ROLE_LABELS[role]}
          </span>
        </div>

        <div className="absolute right-4 top-4 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            aria-pressed={autoRotate}
            aria-label={autoRotate ? 'Остановить автоповорот' : 'Включить автоповорот'}
            className="grid h-9 w-9 place-items-center rounded-full border border-fog/15 bg-abyss/60 text-fog backdrop-blur-md transition-colors hover:bg-abyss/90"
          >
            {autoRotate ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            aria-label="Сбросить ракурс 3D-модели"
            className="grid h-9 w-9 place-items-center rounded-full border border-fog/15 bg-abyss/60 text-fog backdrop-blur-md transition-colors hover:bg-abyss/90"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
          <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-fog/12 bg-abyss/70 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-fog/65 backdrop-blur-md">
            Потяните модель · колесо — масштаб
          </span>
        </div>
      </div>

      <div className="border-t border-fog/10 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mint/70">
              {product.brand} · {product.typeLabel}
            </p>
            <h3 className="mt-1 font-display text-[17px] leading-tight tracking-[-0.03em] text-fog">{product.name}</h3>
          </div>
          <Link
            href={`/product/${product.slug}`}
            className="shrink-0 rounded-full border border-fog/15 px-3 py-1.5 text-[12px] font-semibold text-fog/80 transition-colors hover:border-fog/40 hover:text-fog"
          >
            О товаре
          </Link>
        </div>

        {product.colorways.length > 0 && (
          <div className="mt-4">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fog/45">
              Вариант: <span className="text-fog/80">{colorway.name}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Цвет модели в 3D">
              {product.colorways.map((c) => {
                const active = c.id === colorway.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorwayId(c.id)}
                    aria-pressed={active}
                    aria-label={`Показать вариант «${c.name}» в 3D`}
                    title={c.name}
                    className={cn(
                      'grid h-9 w-9 place-items-center rounded-full border-2 transition-all',
                      active ? 'border-mint scale-105' : 'border-transparent hover:scale-105',
                    )}
                  >
                    <span
                      className="block h-6 w-6 rounded-full ring-1 ring-white/20"
                      style={{
                        background: c.swatch.length > 1 ? `linear-gradient(135deg, ${c.swatch.join(', ')})` : c.swatch[0],
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const STATUS_META = {
  ok: { icon: CheckCircle2, label: 'Всё хорошо', className: 'text-[#1b8a6b]', box: 'border-[#1b8a6b]/25 bg-[#1b8a6b]/[0.07]' },
  warn: { icon: AlertTriangle, label: 'Есть замечание', className: 'text-[#b3701a]', box: 'border-[#b3701a]/25 bg-[#b3701a]/[0.07]' },
  bad: { icon: XCircle, label: 'Несовместимо', className: 'text-signal-dark', box: 'border-signal/30 bg-signal/[0.07]' },
} as const;

export function Configurator() {
  const config = useShopStore((s) => s.config);
  const setConfig = useShopStore((s) => s.setConfig);
  const resetConfig = useShopStore((s) => s.resetConfig);
  const addBundle = useShopStore((s) => s.addBundle);
  const openCart = useShopStore((s) => s.openCart);

  const [activeRole, setActiveRole] = useState<ConfigRole>('rod');

  const options = useMemo(() => getConfigOptions(activeRole), [activeRole]);
  const result = useMemo(() => buildConfiguration(config), [config]);

  const activeItem = result.items.find((i) => i.role === activeRole) ?? result.items[0];
  const activeProduct = activeItem.product;
  const selectedSlug = config[activeRole];

  const roleProduct = (role: ConfigRole) => result.items.find((i) => i.role === role)?.product;

  const applyRole = (role: ConfigRole, slug: string) => {
    const patch: Partial<ConfigSelection> =
      role === 'rod'
        ? { rod: slug }
        : role === 'reel'
          ? { reel: slug }
          : role === 'line'
            ? { line: slug }
            : { lure: slug };
    setConfig(patch);
  };

  const pickRole = (role: ConfigRole, slug: string) => {
    applyRole(role, slug);
    const next = getConfigOptions(role).find((p) => p.slug === slug);
    if (next) {
      toast(`Выбрано: ${CONFIG_ROLE_LABELS[role].toLowerCase()}`, { description: `${next.name} · ${formatPrice(next.price)}` });
    }
  };

  const autoBalance = () => {
    const balanced = getBalancedSelection(config.rod);
    setConfig(balanced);
    const fixed = buildConfiguration(balanced);
    toast.success('Собрали сбалансированный комплект', {
      description: `Баланс ${fixed.balance} из 100 · ${formatPrice(fixed.total)}`,
    });
  };

  const addAll = () => {
    const added = addBundle(
      result.items.map((i) => ({ slug: i.product.slug, role: i.role, qty: 1 })),
      'Конфигуратор',
      `${roleProduct('rod')?.name ?? 'Спиннинг'}`,
    );
    if (added <= 0) {
      toast.error('Не удалось добавить конфигурацию');
      return;
    }
    toast.success('Конфигурация добавлена в корзину', {
      description: `${added} поз. · ${formatPrice(result.total)} · баланс ${result.balance}/100`,
      action: { label: 'Открыть корзину', onClick: () => openCart() },
    });
    openCart();
  };

  const badCount = result.checks.filter((c) => c.status === 'bad').length;
  const warnCount = result.checks.filter((c) => c.status === 'warn').length;
  const balanceTone = result.balance >= 88 ? 'text-[#1b8a6b]' : result.balance >= 62 ? 'text-[#b3701a]' : 'text-signal-dark';

  return (
    <>
      {/* Hero */}
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[124px]">
          <Breadcrumbs items={[{ label: 'Конфигуратор спиннинга' }]} />
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">Лаборатория совместимости · live 3D</p>
              <h1 className="display-1 mt-5 text-fog">
                Соберите спиннинг <span className="text-signal">по кусочкам</span>
              </h1>
              <p className="lead mt-6 max-w-[56ch] text-fog/65">
                Четыре роли — удилище, катушка, шнур и приманка. Меняйте любой элемент и смотрите, как алгоритм
                проверяет совместимость по тесту, фрикциону и диаметру, а 3D-модель обновляется мгновенно.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-fog/12 bg-fog/10 lg:col-span-5">
              <div className="bg-abyss/80 p-4">
                <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.05em] text-fog">4</p>
                <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-fog/50">роли в снасти</p>
              </div>
              <div className="bg-abyss/80 p-4">
                <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.05em] text-fog">5</p>
                <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-fog/50">правил проверки</p>
              </div>
              <div className="bg-abyss/80 p-4">
                <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.05em] text-signal">3D</p>
                <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-fog/50">выбранной роли</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="surface-fog relative">
        <div className="wrap py-10 sm:py-14">
          <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left: role picker */}
            <div className="lg:col-span-7">
              {/* Role tabs */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Роли в снасти">
                {CONFIG_ROLES.map((role, i) => {
                  const p = roleProduct(role);
                  const active = activeRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      role="tab"
                      id={`config-tab-${role}`}
                      aria-selected={active}
                      aria-controls={`config-panel-${role}`}
                      onClick={() => setActiveRole(role)}
                      className={cn(
                        'flex items-center gap-2.5 rounded-[20px] border p-2.5 pr-2 text-left transition-all',
                        active
                          ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                          : 'border-ink/10 bg-white text-ink hover:border-ink/35',
                      )}
                    >
                      {p && (
                        <span className="relative h-[52px] w-[42px] shrink-0 overflow-hidden rounded-xl bg-[#0d2621]">
                          <Image src={p.images[0]} alt="" fill sizes="42px" className="object-cover" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className={cn('font-mono block text-[9px] uppercase tracking-[0.14em]', active ? 'text-mint/75' : 'text-ink/45')}>
                          0{i + 1}
                        </span>
                        <span className="mt-0.5 block font-display text-[12.5px] leading-[1.18] tracking-[-0.02em]">
                          {CONFIG_ROLE_LABELS[role]}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Options */}
              <div
                id={`config-panel-${activeRole}`}
                role="tabpanel"
                aria-labelledby={`config-tab-${activeRole}`}
                className="mt-4 rounded-[28px] border border-ink/8 bg-white p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="eyebrow text-ink/45">Выберите: {CONFIG_ROLE_LABELS[activeRole].toLowerCase()}</p>
                    <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-ink/60">{ROLE_HINTS[activeRole]}</p>
                  </div>
                  <span className="mono rounded-full bg-paper px-3 py-1.5 text-[11px] text-ink/55">
                    {options.length} вариантов · демо
                  </span>
                </div>

                <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={`Варианты: ${CONFIG_ROLE_LABELS[activeRole]}`}>
                  {options.map((p) => {
                    const selected = selectedSlug === p.slug;
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => pickRole(activeRole, p.slug)}
                        className={cn(
                          'flex items-start gap-3 rounded-[20px] border p-2.5 pr-3 text-left transition-all',
                          selected
                            ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                            : 'border-ink/10 bg-paper/40 text-ink hover:border-ink/35 hover:bg-paper/80',
                        )}
                      >
                        <span className="relative h-[78px] w-[64px] shrink-0 overflow-hidden rounded-[14px] bg-[#0d2621]">
                          <Image src={p.images[0]} alt="" fill sizes="64px" className="object-cover" />
                          {selected && (
                            <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-signal text-white">
                              <CheckCircle2 size={13} aria-hidden="true" />
                            </span>
                          )}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className={cn('font-mono text-[9px] uppercase tracking-[0.14em]', selected ? 'text-mint/70' : 'text-ink/45')}>
                            {p.brand} · {p.typeLabel}
                          </span>
                          <span className="mt-0.5 font-display text-[14px] leading-tight tracking-[-0.025em]">{p.name}</span>
                          <span className={cn('mt-1 flex flex-wrap gap-1 text-[11px]', selected ? 'text-fog/55' : 'text-ink/50')}>
                            {p.keySpecs.slice(0, 2).map((s) => (
                              <span key={s.label} className={cn('rounded-md px-1.5 py-0.5', selected ? 'bg-fog/10' : 'bg-ink/5')}>
                                {s.value}
                              </span>
                            ))}
                          </span>
                          <span className="mt-1.5 font-display text-[13.5px] font-semibold tracking-[-0.03em]">{formatPrice(p.price)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={autoBalance} className="btn btn-dark">
                  <Wand2 size={16} aria-hidden="true" /> Авто-баланс
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetConfig();
                    toast('Конфигурация сброшена', { description: 'Вернули стартовый набор из каталога.' });
                  }}
                  className="btn btn-ghost-ink"
                >
                  <RotateCcw size={15} aria-hidden="true" /> Сбросить
                </button>
                <p className="text-[12px] leading-relaxed text-ink/45 sm:ml-auto sm:max-w-[260px]">
                  «Авто-баланс» подберёт совместимые катушку, шнур и приманку к выбранному удилищу.
                </p>
              </div>
            </div>

            {/* Right: 3D preview */}
            <div className="lg:sticky lg:top-[92px] lg:col-span-5">
              <PreviewPanel key={`${activeRole}-${activeProduct.slug}`} product={activeProduct} role={activeRole} />
              <p className="mt-3 px-1 text-[12px] leading-relaxed text-ink/45">
                Модель сгенерирована процедурно в этом проекте и не является фотографией реального товара. Цвет
                меняется вместе с выбранным вариантом.
              </p>
            </div>
          </div>

          {/* Checks & result */}
          <div className="mt-12 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-ink/50">
                    <ShieldCheck size={13} aria-hidden="true" /> Проверка совместимости
                  </p>
                  <h2 className="display-2 mt-4 text-ink">Аудит вашей снасти</h2>
                </div>
                <div className="flex gap-1.5">
                  {badCount > 0 && <span className="tag tag-signal">{badCount} конфликт</span>}
                  {warnCount > 0 && <span className="tag tag-outline">{warnCount} замечание</span>}
                  {badCount === 0 && warnCount === 0 && <span className="tag tag-mint">всё согласовано</span>}
                </div>
              </div>

              <ul className="mt-6 space-y-2.5">
                {result.checks.map((check) => {
                  const meta = STATUS_META[check.status];
                  const Icon = meta.icon;
                  return (
                    <li key={check.id} className={cn('flex items-start gap-3.5 rounded-[22px] border p-4 sm:p-5', meta.box)}>
                      <Icon size={20} className={cn('mt-0.5 shrink-0', meta.className)} aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[15px] tracking-[-0.025em] text-ink">{check.label}</h3>
                          <span className={cn('font-mono text-[9.5px] uppercase tracking-[0.14em]', meta.className)}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/68">{check.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside className="lg:sticky lg:top-[92px] lg:col-span-5">
              <div className="rounded-[28px] border border-ink/8 bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">Баланс конфигурации</p>
                    <p className={cn('mt-2 font-display text-[54px] font-semibold leading-none tracking-[-0.06em]', balanceTone)}>
                      {result.balance}
                      <span className="text-[22px] text-ink/30"> / 100</span>
                    </p>
                    <p className="mt-2 max-w-[30ch] text-[13.5px] font-semibold leading-snug text-ink/75">{result.verdict}</p>
                  </div>
                  <span
                    className={cn(
                      'grid h-14 w-14 shrink-0 place-items-center rounded-full',
                      result.balance >= 88
                        ? 'bg-[#1b8a6b]/12 text-[#1b8a6b]'
                        : result.balance >= 62
                          ? 'bg-[#b3701a]/12 text-[#b3701a]'
                          : 'bg-signal/12 text-signal-dark',
                    )}
                  >
                    {result.balance >= 88 ? (
                      <ShieldCheck size={26} aria-hidden="true" />
                    ) : result.balance >= 62 ? (
                      <CircleAlert size={26} aria-hidden="true" />
                    ) : (
                      <XCircle size={26} aria-hidden="true" />
                    )}
                  </span>
                </div>

                <div
                  className="mt-5 h-2 overflow-hidden rounded-full bg-ink/8"
                  role="meter"
                  aria-label="Оценка баланса конфигурации"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={result.balance}
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-[width] duration-500 ease-out',
                      result.balance >= 88 ? 'bg-[#1b8a6b]' : result.balance >= 62 ? 'bg-[#b3701a]' : 'bg-signal',
                    )}
                    style={{ width: `${result.balance}%` }}
                  />
                </div>
                <p className="mt-2.5 text-[12px] leading-relaxed text-ink/45">
                  Оценка формируется из пяти правил: совместимость удилища и катушки, баланс размера, тип шнура, вес
                  приманки и поводок. Это эвристика демо-версии, а не сертификация производителя.
                </p>

                <ul className="mt-5 divide-y divide-ink/8 border-y border-ink/8">
                  {result.items.map((item) => (
                    <li key={item.role} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="min-w-0">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ink/42">
                          {CONFIG_ROLE_LABELS[item.role]}
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] font-semibold text-ink">{item.product.name}</span>
                      </span>
                      <span className="mono shrink-0 text-[13px] text-ink/70">{formatPrice(item.product.price)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <span className="font-display text-[15px] tracking-[-0.025em] text-ink">Итого (демо)</span>
                  <span className="font-display text-[26px] font-semibold leading-none tracking-[-0.045em] text-ink">
                    {formatPrice(result.total)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={addAll}
                  disabled={badCount > 0}
                  className="btn btn-primary btn-lg mt-5 w-full"
                >
                  <ShoppingBag size={18} aria-hidden="true" />
                  {badCount > 0 ? 'Исправьте конфликты, чтобы добавить' : 'Добавить конфигурацию в корзину'}
                </button>
                {badCount > 0 && (
                  <button type="button" onClick={autoBalance} className="btn btn-ghost-ink mt-2.5 w-full">
                    <Sparkles size={15} aria-hidden="true" /> Исправить автоматически
                  </button>
                )}
                <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-ink/50">
                  <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  Конфигурация сохраняется в вашем браузере: можно закрыть страницу и вернуться к выбору позже.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
