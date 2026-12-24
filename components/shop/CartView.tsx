'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BadgePercent,
  Check,
  Info,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/format';
import {
  FREE_SHIPPING_THRESHOLD,
  MAX_ITEM_QTY,
  PROMOS,
  priceCart,
  validatePromo,
} from '@/lib/commerce/pricing';
import { useShopStore } from '@/lib/store/shop-store';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

function lineKey(slug: string, colorwayId?: string, bundle?: string): string {
  return `${slug}::${colorwayId ?? ''}::${bundle ?? ''}`;
}

export function CartView() {
  const hydrated = useShopStore((s) => s.hydrated);
  const cart = useShopStore((s) => s.cart);
  const promo = useShopStore((s) => s.promo);
  const updateQty = useShopStore((s) => s.updateQty);
  const removeFromCart = useShopStore((s) => s.removeFromCart);
  const clearCart = useShopStore((s) => s.clearCart);
  const setPromo = useShopStore((s) => s.setPromo);

  const [code, setCode] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  const priced = useMemo(() => priceCart(cart, promo), [cart, promo]);
  const payable = priced.totals.subtotal - priced.totals.discount;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - payable);
  const progress = Math.min(100, Math.round((payable / FREE_SHIPPING_THRESHOLD) * 100));
  const count = cart.reduce((n, i) => n + i.qty, 0);

  const applyPromo = (raw: string) => {
    const res = validatePromo(raw);
    if (!res.ok) {
      setPromoError(res.error);
      return;
    }
    setPromo(res.promo.code);
    setCode('');
    setPromoError(null);
    toast.success(`Промокод ${res.promo.code} применён`, { description: res.promo.label });
  };

  const removePromo = () => {
    setPromo(null);
    toast('Промокод убран', { description: 'Скидка больше не учитывается в расчёте.' });
  };

  return (
    <>
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Корзина' }]} />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-mint/75">Заказ без регистрации</p>
              <h1 className="display-1 mt-5 text-fog">
                Корзина <span className="text-signal">{hydrated && count > 0 ? `· ${count}` : ''}</span>
              </h1>
              <p className="lead mt-5 max-w-[54ch] text-fog/65">
                Проверьте состав, количество и промокод. До бесплатной доставки — от{' '}
                <span className="mono text-fog">{formatPrice(FREE_SHIPPING_THRESHOLD)}</span>.
              </p>
            </div>
            <div className="hidden items-center gap-2 rounded-2xl border border-fog/12 bg-fog/[0.04] px-4 py-3 text-[12.5px] text-fog/60 sm:flex">
              <ShieldCheck size={17} className="text-mint" aria-hidden="true" />
              Демо-режим: оплата не списывается
            </div>
          </div>
        </div>
      </section>

      <section className="surface-fog min-h-[50vh]">
        <div className="wrap py-10 sm:py-14">
          {!hydrated ? (
            <div className="grid gap-6 lg:grid-cols-12" aria-hidden="true">
              <div className="space-y-3 lg:col-span-8">
                <div className="skeleton h-36 rounded-[24px]" />
                <div className="skeleton h-36 rounded-[24px]" />
              </div>
              <div className="skeleton h-96 rounded-[26px] lg:col-span-4" />
            </div>
          ) : priced.lines.length === 0 ? (
            <div className="mx-auto flex max-w-[580px] flex-col items-center rounded-[30px] border border-ink/8 bg-white px-6 py-14 text-center sm:px-10">
              <div className="relative grid h-32 w-32 place-items-center rounded-full border border-ink/10">
                <SonarRings tone="ink" />
                <ShoppingBag size={34} className="relative text-ink/70" aria-hidden="true" />
              </div>
              <h2 className="mt-6 font-display text-[25px] tracking-[-0.035em] text-ink">В корзине пока тихо</h2>
              <p className="mt-2.5 max-w-[44ch] text-[14.5px] leading-relaxed text-ink/60">
                Загляните в каталог или соберите готовый комплект под вашу рыбу и водоём — алгоритм проверит
                совместимость удилища, катушки и шнура.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link href="/catalog" className="btn btn-primary">
                  В каталог <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/selector" className="btn btn-ghost-ink">
                  Подобрать комплект
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Lines */}
              <div className="lg:col-span-8">
                <div className="overflow-hidden rounded-[26px] border border-ink/8 bg-white">
                  <div className="flex items-center justify-between gap-3 border-b border-ink/8 px-4 py-4 sm:px-6">
                    <h2 className="font-display text-[18px] tracking-[-0.03em] text-ink">
                      Товары <span className="font-mono text-[12px] font-medium text-ink/45">· {count} шт.</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        toast('Корзина очищена', { description: 'Все товары и промокод удалены.' });
                      }}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink/50 transition-colors hover:text-signal-dark"
                    >
                      <Trash2 size={14} aria-hidden="true" /> Очистить
                    </button>
                  </div>

                  <ul className="divide-y divide-ink/8">
                    {priced.lines.map((line) => {
                      const key = lineKey(line.slug, line.colorwayId, line.bundle);
                      return (
                        <li key={key} className="flex gap-3.5 p-4 sm:gap-5 sm:p-6">
                          <Link
                            href={`/product/${line.slug}`}
                            className="relative h-[118px] w-[94px] shrink-0 overflow-hidden rounded-[18px] bg-[#0d2621] sm:h-[136px] sm:w-[109px]"
                            aria-label={line.name}
                          >
                            <Image src={line.image} alt={line.name} fill sizes="110px" className="object-cover" />
                          </Link>

                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                {line.bundle && (
                                  <span className="mb-1.5 inline-block rounded-md bg-mint/45 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#0e4a3c]">
                                    {line.bundle}
                                  </span>
                                )}
                                <h3 className="font-display text-[15px] leading-[1.2] tracking-[-0.025em] text-ink sm:text-[17px]">
                                  <Link href={`/product/${line.slug}`} className="transition-colors hover:text-signal-dark">
                                    {line.name}
                                  </Link>
                                </h3>
                                <p className="mt-1.5 text-[12.5px] text-ink/55">
                                  {line.colorwayName ? `Вариант: ${line.colorwayName} · ` : ''}
                                  <span className="mono">{formatPrice(line.price)}</span> / шт.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  removeFromCart(line.slug, line.colorwayId, line.bundle);
                                  toast('Товар удалён из корзины', { description: line.name });
                                }}
                                aria-label={`Удалить ${line.name} из корзины`}
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink/40 transition-colors hover:bg-signal/10 hover:text-signal-dark"
                              >
                                <Trash2 size={16} aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                              <QtyStepper
                                value={line.qty}
                                min={1}
                                max={MAX_ITEM_QTY}
                                onChange={(qty) => updateQty(line.slug, qty, line.colorwayId, line.bundle)}
                                label={`Количество: ${line.name}`}
                              />
                              <span className="font-display text-[18px] font-semibold tracking-[-0.035em] text-ink sm:text-[20px]">
                                {formatPrice(line.lineTotal)}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-ink/8 bg-white/60 px-5 py-4">
                  <Link href="/catalog" className="link-arrow text-[13.5px] text-ink">
                    Продолжить покупки
                  </Link>
                  <Link href="/selector" className="link-arrow text-[13.5px] text-ink">
                    Собрать комплект под условия
                  </Link>
                </div>
              </div>

              {/* Summary */}
              <aside className="space-y-4 lg:sticky lg:top-[92px] lg:col-span-4">
                {/* Free shipping progress */}
                <div className="rounded-[24px] border border-ink/8 bg-white p-5">
                  <div className="flex items-center justify-between gap-3 text-[13.5px] font-semibold text-ink">
                    <span className="flex items-center gap-2">
                      <Truck size={17} className={remaining === 0 ? 'text-[#1b8a6b]' : 'text-signal-dark'} aria-hidden="true" />
                      {remaining === 0 ? 'Доставка бесплатная' : 'До бесплатной доставки'}
                    </span>
                    {remaining > 0 && <span className="mono text-[14px]">{formatPrice(remaining)}</span>}
                  </div>
                  <div
                    className="mt-3 h-2 overflow-hidden rounded-full bg-ink/8"
                    role="progressbar"
                    aria-label="Прогресс до бесплатной доставки"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  >
                    <div
                      className="h-full rounded-full bg-signal transition-[width] duration-500 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-[12px] leading-relaxed text-ink/50">
                    {remaining === 0
                      ? 'Порог 8 000 ₽ после скидки пройден — доставка по демо-тарифу 0 ₽.'
                      : `Добавьте товаров ещё на ${formatPrice(remaining)}, чтобы доставка стала бесплатной (порог 8 000 ₽ после скидки).`}
                  </p>
                </div>

                {/* Promo */}
                <div className="rounded-[24px] border border-ink/8 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <BadgePercent size={17} className="text-signal-dark" aria-hidden="true" />
                    <h2 className="font-display text-[16px] tracking-[-0.025em] text-ink">Промокод</h2>
                  </div>
                  {promo ? (
                    <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-[#1b8a6b]/25 bg-[#1b8a6b]/8 px-3.5 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#1b8a6b] text-white">
                          <Check size={14} strokeWidth={3} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="mono truncate text-[13px] font-bold text-ink">{promo}</p>
                          <p className="truncate text-[12px] text-ink/55">{priced.totals.promoLabel ?? 'Скидка применена'}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removePromo}
                        aria-label="Убрать промокод"
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/45 transition-colors hover:bg-ink/6 hover:text-ink"
                      >
                        <X size={15} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <form
                        className="mt-3.5 flex gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          applyPromo(code);
                        }}
                      >
                        <label htmlFor="promo-code" className="sr-only">
                          Промокод
                        </label>
                        <input
                          id="promo-code"
                          name="promo"
                          value={code}
                          onChange={(e) => {
                            setCode(e.target.value);
                            if (promoError) setPromoError(null);
                          }}
                          placeholder="Например, OMUT10"
                          autoComplete="off"
                          maxLength={32}
                          aria-invalid={promoError ? 'true' : undefined}
                          aria-describedby={promoError ? 'promo-error' : 'promo-hint'}
                          className="field min-h-[46px] flex-1 uppercase placeholder:normal-case"
                        />
                        <button type="submit" className="btn btn-dark btn-sm h-[46px] px-5">
                          Применить
                        </button>
                      </form>
                      {promoError ? (
                        <p id="promo-error" className="field-error" role="alert">
                          {promoError}
                        </p>
                      ) : (
                        <p id="promo-hint" className="mt-2 text-[12px] leading-relaxed text-ink/50">
                          Демо-промокоды:
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {PROMOS.map((p) => (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => applyPromo(p.code)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-2.5 py-1 font-mono text-[10.5px] font-semibold text-ink/75 transition-colors hover:border-ink/35 hover:text-ink"
                          >
                            <Tag size={11} aria-hidden="true" /> {p.code} · {p.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Totals */}
                <div className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-6">
                  <h2 className="font-display text-[18px] tracking-[-0.03em] text-ink">Итог заказа</h2>
                  <dl className="mt-4 space-y-2.5 text-[14px]">
                    <div className="flex justify-between text-ink/65">
                      <dt>Товары ({count} шт.)</dt>
                      <dd className="mono">{formatPrice(priced.totals.subtotal)}</dd>
                    </div>
                    {priced.totals.discount > 0 && (
                      <div className="flex justify-between font-semibold text-signal-dark">
                        <dt>Скидка по промокоду {priced.totals.promoCode}</dt>
                        <dd className="mono">−{formatPrice(priced.totals.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-ink/65">
                      <dt>Доставка (демо)</dt>
                      <dd className="mono">
                        {priced.totals.shipping === 0 ? 'бесплатно' : formatPrice(priced.totals.shipping)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-ink/10 pt-3 text-ink">
                      <dt className="font-display text-[16px] tracking-[-0.025em]">К оплате</dt>
                      <dd className="font-display text-[28px] font-semibold leading-none tracking-[-0.045em]">
                        {formatPrice(priced.totals.total)}
                      </dd>
                    </div>
                  </dl>

                  <Link href="/checkout" className="btn btn-primary btn-lg mt-5 w-full">
                    Перейти к оформлению <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-ink/50">
                    <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    Оформление занимает минуту и не требует регистрации. Оплата в демо-режиме не проводится — заказ
                    сохраняется со статусом «demo-created».
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
