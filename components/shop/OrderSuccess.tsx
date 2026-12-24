'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Copy,
  CreditCard,
  Info,
  Loader2,
  MapPin,
  Printer,
  ShoppingBag,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDate, formatPrice } from '@/lib/format';
import { deliveryLabel, paymentLabel } from '@/lib/commerce/pricing';
import type { ApiResult, OrderRecord } from '@/lib/commerce/types';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

type LoadedState =
  | { status: 'error'; message: string }
  | { status: 'ready'; order: OrderRecord; paymentMessage?: string };

type State = { status: 'loading' } | LoadedState;

export function OrderSuccess() {
  const searchParams = useSearchParams();
  const orderId = (searchParams.get('order') ?? '').trim();
  const [loaded, setLoaded] = useState<{ orderId: string; value: LoadedState } | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const controller = new AbortController();
    // Use the order returned by POST /api/orders in this tab when available.
    let cached: { order?: OrderRecord; payment?: { message?: string } } | null = null;
    try {
      const raw = sessionStorage.getItem('omut-last-order');
      if (raw) cached = JSON.parse(raw) as { order?: OrderRecord; payment?: { message?: string } };
    } catch {
      /* ignore malformed or unavailable sessionStorage and ask the API */
    }
    if (cached?.order?.id === orderId) {
      const cachedOrder = cached.order;
      const paymentMessage = cached.payment?.message;
      const timer = window.setTimeout(() => {
        setLoaded({ orderId, value: { status: 'ready', order: cachedOrder, paymentMessage } });
      }, 0);
      return () => window.clearTimeout(timer);
    }
    fetch(`/api/orders/${encodeURIComponent(orderId)}`, { signal: controller.signal, cache: 'no-store' })
      .then(async (res) => {
        const payload = (await res.json().catch(() => null)) as
          | ApiResult<{ order: OrderRecord; payment?: { message?: string } }>
          | null;
        if (!res.ok || !payload || !payload.ok) {
          const message = payload && !payload.ok ? payload.error : 'Заказ не найден.';
          throw new Error(message);
        }
        setLoaded({
          orderId,
          value: { status: 'ready', order: payload.data.order, paymentMessage: payload.data.payment?.message },
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Не удалось загрузить заказ.';
        setLoaded({ orderId, value: { status: 'error', message } });
      });
    return () => controller.abort();
  }, [orderId]);

  const state: State = !orderId
    ? { status: 'error', message: 'В ссылке нет номера заказа. Оформите заказ заново или вернитесь в каталог.' }
    : loaded && loaded.orderId === orderId
      ? loaded.value
      : { status: 'loading' };

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success('Номер заказа скопирован', { description: id });
    } catch {
      toast('Не удалось скопировать автоматически', { description: `Номер заказа: ${id}` });
    }
  };

  return (
    <>
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Оформление', href: '/checkout' }, { label: 'Заказ оформлен' }]} />
          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow text-mint/75">Демо-заказ · шаг 2 из 2</p>
              <h1 className="display-1 mt-5 text-fog">
                {state.status === 'ready' ? (
                  <>
                    Спасибо! Заказ <span className="text-signal">создан</span>
                  </>
                ) : state.status === 'error' ? (
                  <>
                    Заказ <span className="text-signal">не найден</span>
                  </>
                ) : (
                  'Загружаем заказ…'
                )}
              </h1>
              <p className="lead mt-5 max-w-[58ch] text-fog/65">
                {state.status === 'ready'
                  ? 'Запись сохранена в демо-хранилище. Реальная оплата не проводилась, доставка не назначена — это концепт-проект.'
                  : 'Проверяем номер заказа в локальном демо-хранилище.'}
              </p>
            </div>
            {state.status === 'ready' && (
              <div className="lg:col-span-4">
                <div className="rounded-[24px] border border-mint/25 bg-mint/[0.07] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-mint/80">Номер заказа</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="mono break-all font-display text-[22px] font-semibold tracking-[-0.03em] text-fog">
                      {state.order.id}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyId(state.order.id)}
                      aria-label="Скопировать номер заказа"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-fog/15 text-fog transition-colors hover:bg-fog/10"
                    >
                      <Copy size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-fog/55">
                    Сохраните номер: по нему заказ открывается по адресу{' '}
                    <span className="mono text-[11.5px] text-mint">/checkout/success?order=…</span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="surface-fog min-h-[50vh]">
        <div className="wrap py-10 sm:py-14">
          {state.status === 'loading' && (
            <div className="mx-auto flex max-w-[520px] flex-col items-center rounded-[30px] border border-ink/8 bg-white px-6 py-16 text-center">
              <div className="relative grid h-28 w-28 place-items-center rounded-full border border-ink/10">
                <SonarRings tone="ink" />
                <Loader2 size={28} className="relative animate-spin text-ink/70" aria-hidden="true" />
              </div>
              <p className="mt-6 font-display text-[20px] tracking-[-0.03em] text-ink" role="status">
                Ищем заказ {orderId || '…'}
              </p>
            </div>
          )}

          {state.status === 'error' && (
            <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-[30px] border border-ink/8 bg-white px-6 py-14 text-center sm:px-10">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-signal/12 text-signal-dark">
                <CircleAlert size={28} aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-[24px] tracking-[-0.035em] text-ink">Не получилось открыть заказ</h2>
              <p className="mt-2.5 max-w-[46ch] text-[14.5px] leading-relaxed text-ink/60" role="alert">
                {state.message}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link href="/checkout" className="btn btn-primary">
                  К оформлению <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/catalog" className="btn btn-ghost-ink">
                  В каталог
                </Link>
              </div>
            </div>
          )}

          {state.status === 'ready' && (
            <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="space-y-4 lg:col-span-8">
                {/* Status strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#1b8a6b]/25 bg-[#1b8a6b]/8 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1b8a6b] text-white">
                      <Check size={18} strokeWidth={3} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-[15px] tracking-[-0.025em] text-ink">
                        Статус: <span className="mono text-[13px]">demo-created</span>
                      </p>
                      <p className="text-[12.5px] text-ink/55">Создан {formatDate(state.order.createdAt)}</p>
                    </div>
                  </div>
                  <span className="tag tag-mint">оплата не проводилась</span>
                </div>

                {/* Items */}
                <div className="overflow-hidden rounded-[26px] border border-ink/8 bg-white">
                  <div className="flex items-center justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
                    <h2 className="font-display text-[18px] tracking-[-0.03em] text-ink">Состав заказа</h2>
                    <span className="font-mono text-[11px] text-ink/45">
                      {state.order.items.reduce((n, i) => n + i.qty, 0)} шт.
                    </span>
                  </div>
                  <ul className="divide-y divide-ink/8">
                    {state.order.items.map((line) => (
                      <li key={`${line.slug}-${line.colorwayId ?? ''}-${line.bundle ?? ''}`} className="flex gap-4 p-4 sm:p-5">
                        <Link
                          href={`/product/${line.slug}`}
                          className="relative h-[98px] w-[78px] shrink-0 overflow-hidden rounded-[16px] bg-[#0d2621]"
                        >
                          <Image src={line.image} alt={line.name} fill sizes="78px" className="object-cover" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              {line.bundle && (
                                <span className="mb-1 inline-block rounded-md bg-mint/45 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#0e4a3c]">
                                  {line.bundle}
                                </span>
                              )}
                              <Link
                                href={`/product/${line.slug}`}
                                className="block font-display text-[14.5px] leading-tight tracking-[-0.025em] text-ink transition-colors hover:text-signal-dark"
                              >
                                {line.name}
                              </Link>
                              <p className="mt-1 text-[12.5px] text-ink/55">
                                {line.colorwayName ? `Вариант: ${line.colorwayName} · ` : ''}
                                {line.qty} шт. × {formatPrice(line.price)}
                              </p>
                            </div>
                            <span className="mono shrink-0 text-[14px] font-semibold text-ink">
                              {formatPrice(line.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Payment note */}
                <div className="flex items-start gap-3 rounded-[24px] border border-ink/8 bg-white p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-fog">
                    <CreditCard size={17} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] tracking-[-0.025em] text-ink">Оплата: {paymentLabel(state.order.customer.paymentMethod)}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink/60">
                      {state.paymentMessage ??
                        'Демо-провайдер оплаты не делает сетевых запросов и не списывает средства. В продакшене здесь появится ссылка на платёжную форму.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <aside className="space-y-4 lg:sticky lg:top-[92px] lg:col-span-4">
                <div className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-6">
                  <h2 className="font-display text-[18px] tracking-[-0.03em] text-ink">Итого по заказу</h2>
                  <dl className="mt-4 space-y-2.5 text-[14px]">
                    <div className="flex justify-between text-ink/65">
                      <dt>Товары</dt>
                      <dd className="mono">{formatPrice(state.order.totals.subtotal)}</dd>
                    </div>
                    {state.order.totals.discount > 0 && (
                      <div className="flex justify-between font-semibold text-signal-dark">
                        <dt>Скидка · {state.order.totals.promoCode}</dt>
                        <dd className="mono">−{formatPrice(state.order.totals.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-ink/65">
                      <dt>Доставка (демо)</dt>
                      <dd className="mono">
                        {state.order.totals.shipping === 0 ? 'бесплатно' : formatPrice(state.order.totals.shipping)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-ink/10 pt-3 text-ink">
                      <dt className="font-display text-[16px] tracking-[-0.025em]">Сумма заказа</dt>
                      <dd className="font-display text-[27px] font-semibold leading-none tracking-[-0.045em]">
                        {formatPrice(state.order.totals.total)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 space-y-3 border-t border-ink/8 pt-4 text-[13.5px] leading-relaxed">
                    <div className="flex gap-2.5">
                      <MapPin size={16} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
                      <p className="text-ink/70">
                        <span className="font-semibold text-ink">{deliveryLabel(state.order.customer.deliveryMethod)}</span>
                        <br />
                        {state.order.customer.city}, {state.order.customer.address}
                      </p>
                    </div>
                    <div className="flex gap-2.5">
                      <User size={16} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
                      <p className="text-ink/70">
                        <span className="font-semibold text-ink">{state.order.customer.name}</span>
                        <br />
                        {state.order.customer.phone}
                        <br />
                        {state.order.customer.email}
                      </p>
                    </div>
                    {state.order.customer.comment && (
                      <div className="flex gap-2.5">
                        <Info size={16} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
                        <p className="text-ink/70">«{state.order.customer.comment}»</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-2.5">
                  <Link href="/catalog" className="btn btn-primary w-full">
                    <ShoppingBag size={16} aria-hidden="true" /> Продолжить покупки
                  </Link>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button type="button" onClick={() => window.print()} className="btn btn-ghost-ink btn-sm">
                      <Printer size={14} aria-hidden="true" /> Распечатать
                    </button>
                    <Link href="/" className="btn btn-ghost-ink btn-sm">
                      <ArrowLeft size={14} aria-hidden="true" /> На главную
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
