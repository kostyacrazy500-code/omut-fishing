'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Info,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, formatPrice } from '@/lib/format';
import { priceCart, FREE_SHIPPING_THRESHOLD } from '@/lib/commerce/pricing';
import type { ApiResult, CustomerInfo, DeliveryMethod, OrderRecord, PaymentMethod } from '@/lib/commerce/types';
import { useShopStore } from '@/lib/store/shop-store';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

type FormState = {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  consent: boolean;
};

type FieldKey = keyof FormState;
type Errors = Partial<Record<FieldKey | 'form', string>>;

const DELIVERY_OPTIONS: Array<{
  id: DeliveryMethod;
  title: string;
  note: string;
  icon: typeof Truck;
}> = [
  { id: 'courier', title: 'Курьер по городу', note: 'Демо-доставка до двери: 1–3 дня условно', icon: Truck },
  { id: 'pickup', title: 'Самовывоз со склада', note: 'Демо-склад: приготовим в течение дня', icon: Store },
  { id: 'post', title: 'Почтовая отправка', note: 'Демо-отправление в любой город', icon: Package },
];

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  note: string;
  icon: typeof CreditCard;
}> = [
  {
    id: 'card-demo',
    title: 'Банковская карта',
    note: 'Демо-режим: платёж не проводится, данные карты не запрашиваются',
    icon: CreditCard,
  },
  {
    id: 'cash-demo',
    title: 'При получении',
    note: 'Оплата при получении (демо) — реальных денег никто не возьмёт',
    icon: Banknote,
  },
];

const INITIAL: FormState = {
  name: '',
  phone: '',
  email: '',
  city: '',
  address: '',
  comment: '',
  deliveryMethod: 'courier',
  paymentMethod: 'card-demo',
  consent: false,
};

function validate(form: FormState): Errors {
  const e: Errors = {};
  if (form.name.trim().length < 2) e.name = 'Укажите имя — минимум 2 символа.';
  const digits = form.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) e.phone = 'Введите телефон в формате +7 900 000-00-00.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = 'Проверьте адрес электронной почты.';
  if (form.city.trim().length < 2) e.city = 'Укажите город.';
  if (form.deliveryMethod !== 'pickup' && form.address.trim().length < 5) {
    e.address = 'Укажите улицу, дом и квартиру (или индекс и отделение) — минимум 5 символов.';
  }
  if (!form.consent) e.consent = 'Подтвердите, что понимаете: это демонстрационный заказ.';
  return e;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  );
}

export function CheckoutForm() {
  const router = useRouter();
  const hydrated = useShopStore((s) => s.hydrated);
  const cart = useShopStore((s) => s.cart);
  const promo = useShopStore((s) => s.promo);
  const clearCart = useShopStore((s) => s.clearCart);

  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const priced = useMemo(() => priceCart(cart, promo), [cart, promo]);
  const count = cart.reduce((n, i) => n + i.qty, 0);

  const set = <K extends FieldKey>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key] && !prev.form) return prev;
      const next = { ...prev };
      delete next[key];
      delete next.form;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`checkout-${first}`)?.focus();
      toast.error('Проверьте поля формы', { description: 'Некоторые данные заполнены неверно или не указаны.' });
      return;
    }
    if (cart.length === 0) {
      setErrors({ form: 'Корзина пуста — добавьте товары перед оформлением.' });
      return;
    }
    setSubmitting(true);
    const customer: CustomerInfo = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      address: form.deliveryMethod === 'pickup' ? 'Самовывоз со склада (демо)' : form.address.trim(),
      comment: form.comment.trim() || undefined,
      deliveryMethod: form.deliveryMethod,
      paymentMethod: form.paymentMethod,
    };
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ slug: i.slug, colorwayId: i.colorwayId, qty: i.qty, bundle: i.bundle })),
          promoCode: promo,
          customer,
        }),
      });
      const payload = (await res.json().catch(() => null)) as
        | ApiResult<{ order: OrderRecord; payment: { status: string; message: string } }>
        | null;
      if (!res.ok || !payload || !payload.ok) {
        const message = payload && !payload.ok ? payload.error : 'Не удалось оформить заказ. Попробуйте ещё раз.';
        const fields = payload && !payload.ok ? payload.fields : undefined;
        setErrors({ ...(fields as Errors | undefined), form: message });
        toast.error('Заказ не оформлен', { description: message });
        setSubmitting(false);
        return;
      }
      clearCart();
      // Keep the just-created order for the success screen: serverless demo storage may not
      // be reachable from another function instance on the next request.
      try {
        sessionStorage.setItem('omut-last-order', JSON.stringify(payload.data));
      } catch {
        /* private mode / storage disabled — the success page will fall back to the API */
      }
      toast.success('Демо-заказ создан', {
        description: `Номер ${payload.data.order.id}. Оплата не проводилась.`,
      });
      router.push(`/checkout/success?order=${encodeURIComponent(payload.data.order.id)}`);
    } catch {
      setErrors({ form: 'Сеть недоступна или сервер не ответил. Проверьте подключение и повторите попытку.' });
      toast.error('Ошибка соединения', { description: 'Не удалось отправить заказ на сервер.' });
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Корзина', href: '/cart' }, { label: 'Оформление заказа' }]} />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-mint/75">Шаг 2 из 2 · без регистрации</p>
              <h1 className="display-1 mt-5 text-fog">
                Оформление <span className="text-signal">заказа</span>
              </h1>
              <p className="lead mt-5 max-w-[56ch] text-fog/65">
                Заполните контакты и выберите способ доставки. Заказ сохранится в демо-хранилище, а оплата не будет
                списана.
              </p>
            </div>
            <ol className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fog/50 sm:flex">
              <li className="flex items-center gap-2 text-mint">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-mint/15 text-mint">1</span> Корзина
              </li>
              <li className="h-px w-8 bg-fog/20" aria-hidden="true" />
              <li className="flex items-center gap-2 text-fog">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-fog text-ink">2</span> Оформление
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="surface-fog min-h-[50vh]">
        <div className="wrap py-10 sm:py-14">
          {!hydrated ? (
            <div className="grid gap-6 lg:grid-cols-12" aria-hidden="true">
              <div className="skeleton h-[560px] rounded-[26px] lg:col-span-7" />
              <div className="skeleton h-[420px] rounded-[26px] lg:col-span-5" />
            </div>
          ) : priced.lines.length === 0 ? (
            <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-[30px] border border-ink/8 bg-white px-6 py-14 text-center sm:px-10">
              <div className="relative grid h-32 w-32 place-items-center rounded-full border border-ink/10">
                <SonarRings tone="ink" />
                <ShoppingBag size={32} className="relative text-ink/70" aria-hidden="true" />
              </div>
              <h2 className="mt-6 font-display text-[24px] tracking-[-0.035em] text-ink">Оформлять пока нечего</h2>
              <p className="mt-2.5 max-w-[44ch] text-[14.5px] leading-relaxed text-ink/60">
                Корзина пуста. Добавьте снасти из каталога или соберите комплект в подборе — и возвращайтесь к
                оформлению.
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
            <form onSubmit={handleSubmit} noValidate className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Form fields */}
              <div className="space-y-5 lg:col-span-7">
                {/* Contacts */}
                <fieldset className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-7">
                  <legend className="sr-only">Контактные данные</legend>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2.5 font-display text-[19px] tracking-[-0.03em] text-ink">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[12px] text-fog">
                        1
                      </span>
                      Контакты
                    </h2>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40">для связи по заказу</span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="checkout-name" className="field-label">
                        Имя и фамилия <span className="text-signal">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        name="name"
                        value={form.name}
                        onChange={(e) => set('name', e.target.value)}
                        autoComplete="name"
                        maxLength={80}
                        placeholder="Как к вам обращаться"
                        aria-required="true"
                        aria-invalid={errors.name ? 'true' : undefined}
                        aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                        className="field"
                      />
                      <FieldError id="checkout-name-error" message={errors.name} />
                    </div>
                    <div>
                      <label htmlFor="checkout-phone" className="field-label">
                        Телефон <span className="text-signal">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        value={form.phone}
                        onChange={(e) => set('phone', e.target.value)}
                        autoComplete="tel"
                        maxLength={24}
                        placeholder="+7 900 000-00-00"
                        aria-required="true"
                        aria-invalid={errors.phone ? 'true' : undefined}
                        aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                        className="field"
                      />
                      <FieldError id="checkout-phone-error" message={errors.phone} />
                    </div>
                    <div>
                      <label htmlFor="checkout-email" className="field-label">
                        Электронная почта <span className="text-signal">*</span>
                      </label>
                      <input
                        id="checkout-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        value={form.email}
                        onChange={(e) => set('email', e.target.value)}
                        autoComplete="email"
                        maxLength={120}
                        placeholder="you@example.com"
                        aria-required="true"
                        aria-invalid={errors.email ? 'true' : undefined}
                        aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                        className="field"
                      />
                      <FieldError id="checkout-email-error" message={errors.email} />
                    </div>
                  </div>
                </fieldset>

                {/* Delivery */}
                <fieldset className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-7">
                  <legend className="sr-only">Доставка</legend>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2.5 font-display text-[19px] tracking-[-0.03em] text-ink">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[12px] text-fog">
                        2
                      </span>
                      Доставка
                    </h2>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40">демо-тарифы</span>
                  </div>

                  <div className="mt-5 grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Способ доставки">
                    {DELIVERY_OPTIONS.map((opt) => {
                      const active = form.deliveryMethod === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={cn(
                            'relative flex cursor-pointer flex-col gap-1.5 rounded-2xl border p-4 transition-all',
                            active
                              ? 'border-ink bg-ink text-fog shadow-[0_18px_40px_-24px_rgba(7,19,15,0.7)]'
                              : 'border-ink/12 bg-paper/50 text-ink hover:border-ink/35',
                          )}
                        >
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value={opt.id}
                            checked={active}
                            onChange={() => set('deliveryMethod', opt.id)}
                            className="sr-only"
                          />
                          <span className="flex items-center justify-between gap-2">
                            <opt.icon size={18} className={active ? 'text-mint' : 'text-signal-dark'} aria-hidden="true" />
                            <span
                              className={cn(
                                'grid h-5 w-5 place-items-center rounded-full border',
                                active ? 'border-mint bg-mint text-ink' : 'border-ink/25 text-transparent',
                              )}
                              aria-hidden="true"
                            >
                              <Check size={12} strokeWidth={3} />
                            </span>
                          </span>
                          <span className="mt-1 font-display text-[14px] leading-tight tracking-[-0.02em]">{opt.title}</span>
                          <span className={cn('text-[12px] leading-snug', active ? 'text-fog/60' : 'text-ink/55')}>
                            {opt.note}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="checkout-city" className="field-label">
                        Город <span className="text-signal">*</span>
                      </label>
                      <input
                        id="checkout-city"
                        name="city"
                        value={form.city}
                        onChange={(e) => set('city', e.target.value)}
                        autoComplete="address-level2"
                        maxLength={80}
                        placeholder="Например, Москва"
                        aria-required="true"
                        aria-invalid={errors.city ? 'true' : undefined}
                        aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                        className="field"
                      />
                      <FieldError id="checkout-city-error" message={errors.city} />
                    </div>
                    {form.deliveryMethod === 'pickup' ? (
                      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-paper/60 p-4 text-[13px] leading-relaxed text-ink/65 sm:col-span-1">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
                        <span>
                          Адрес демо-склада: <span className="font-semibold text-ink">укажем при подтверждении</span>. Это
                          концепт-проект, реального пункта выдачи нет.
                        </span>
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="checkout-address" className="field-label">
                          {form.deliveryMethod === 'post' ? 'Индекс и отделение' : 'Адрес доставки'}{' '}
                          <span className="text-signal">*</span>
                        </label>
                        <input
                          id="checkout-address"
                          name="address"
                          value={form.address}
                          onChange={(e) => set('address', e.target.value)}
                          autoComplete="street-address"
                          maxLength={160}
                          placeholder={
                            form.deliveryMethod === 'post' ? '142000, отделение связи №…' : 'Улица, дом, квартира'
                          }
                          aria-required="true"
                          aria-invalid={errors.address ? 'true' : undefined}
                          aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                          className="field"
                        />
                        <FieldError id="checkout-address-error" message={errors.address} />
                      </div>
                    )}
                  </div>

                  <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-ink/50">
                    <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    Стоимость доставки не зависит от выбранного способа: 490 ₽, а от{' '}
                    {formatPrice(FREE_SHIPPING_THRESHOLD)} — бесплатно. Это упрощение демо-версии.
                  </p>
                </fieldset>

                {/* Payment */}
                <fieldset className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-7">
                  <legend className="sr-only">Оплата</legend>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2.5 font-display text-[19px] tracking-[-0.03em] text-ink">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-ink font-mono text-[12px] text-fog">
                        3
                      </span>
                      Оплата
                    </h2>
                    <span className="tag tag-mint">демо · без списания</span>
                  </div>

                  <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Способ оплаты">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = form.paymentMethod === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={cn(
                            'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all',
                            active ? 'border-ink bg-ink text-fog' : 'border-ink/12 bg-paper/50 text-ink hover:border-ink/35',
                          )}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={opt.id}
                            checked={active}
                            onChange={() => set('paymentMethod', opt.id)}
                            className="sr-only"
                          />
                          <span
                            className={cn(
                              'mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full',
                              active ? 'bg-fog/12 text-mint' : 'bg-ink/6 text-ink/70',
                            )}
                          >
                            <opt.icon size={17} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-display text-[14px] leading-tight tracking-[-0.02em]">{opt.title}</span>
                              <span
                                className={cn(
                                  'grid h-5 w-5 shrink-0 place-items-center rounded-full border',
                                  active ? 'border-mint bg-mint text-ink' : 'border-ink/25 text-transparent',
                                )}
                                aria-hidden="true"
                              >
                                <Check size={12} strokeWidth={3} />
                              </span>
                            </span>
                            <span className={cn('mt-1.5 block text-[12px] leading-snug', active ? 'text-fog/60' : 'text-ink/55')}>
                              {opt.note}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-5">
                    <label htmlFor="checkout-comment" className="field-label">
                      Комментарий к заказу <span className="normal-case opacity-60">(необязательно)</span>
                    </label>
                    <textarea
                      id="checkout-comment"
                      name="comment"
                      value={form.comment}
                      onChange={(e) => set('comment', e.target.value)}
                      maxLength={500}
                      rows={3}
                      placeholder="Пожелания по доставке или сборке комплекта"
                      className="field min-h-[96px]"
                    />
                  </div>
                </fieldset>

                {/* Consent + submit */}
                <div className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-7">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      id="checkout-consent"
                      name="consent"
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => set('consent', e.target.checked)}
                      aria-invalid={errors.consent ? 'true' : undefined}
                      aria-describedby={errors.consent ? 'checkout-consent-error' : undefined}
                      className="peer sr-only"
                    />
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-[1.5px] border-ink/28 bg-white text-transparent transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span className="text-[13.5px] leading-relaxed text-ink/70">
                      Я понимаю, что это демонстрационный магазин: товары, цены и бренды вымышлены, заказ получает
                      статус <span className="mono text-[12.5px] text-ink">demo-created</span>, а оплата не проводится.
                      Контактные данные сохраняются в локальном файле демо-хранилища.
                    </span>
                  </label>
                  <FieldError id="checkout-consent-error" message={errors.consent} />

                  {errors.form && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 rounded-2xl border border-signal/30 bg-signal/8 px-4 py-3 text-[13.5px] font-semibold leading-snug text-signal-dark"
                    >
                      <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      {errors.form}
                    </div>
                  )}

                  <button type="submit" disabled={submitting} className="btn btn-primary btn-lg mt-5 w-full">
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Оформляем заказ…
                      </>
                    ) : (
                      <>
                        Подтвердить демо-заказ · {formatPrice(priced.totals.total)}
                        <ArrowRight size={18} aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <p className="mt-3 text-center text-[12px] leading-relaxed text-ink/45">
                    Нажимая кнопку, вы не платите и не заключаете договор — только создаёте тестовую запись заказа.
                  </p>
                </div>
              </div>

              {/* Summary */}
              <aside className="lg:sticky lg:top-[92px] lg:col-span-5">
                <div className="rounded-[26px] border border-ink/8 bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-[18px] tracking-[-0.03em] text-ink">Ваш заказ</h2>
                    <Link href="/cart" className="text-[12.5px] font-semibold text-ink/55 underline decoration-ink/20 underline-offset-4 hover:text-ink">
                      Изменить
                    </Link>
                  </div>

                  <ul className="thin-scroll mt-4 max-h-[300px] space-y-3 overflow-y-auto pr-1">
                    {priced.lines.map((line) => (
                      <li key={`${line.slug}-${line.colorwayId ?? ''}-${line.bundle ?? ''}`} className="flex gap-3">
                        <span className="relative h-[64px] w-[52px] shrink-0 overflow-hidden rounded-xl bg-[#0d2621]">
                          <Image src={line.image} alt="" fill sizes="52px" className="object-cover" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-semibold text-ink">{line.name}</span>
                          {line.bundle && (
                            <span className="mt-0.5 block truncate font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#0e4a3c]">
                              {line.bundle}
                            </span>
                          )}
                          <span className="mt-0.5 block text-[12px] text-ink/50">
                            {line.qty} шт. × {formatPrice(line.price)}
                          </span>
                        </span>
                        <span className="mono shrink-0 text-[13px] font-semibold text-ink">{formatPrice(line.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-4 space-y-2 border-t border-ink/8 pt-4 text-[13.5px]">
                    <div className="flex justify-between text-ink/65">
                      <dt>Товары ({count} шт.)</dt>
                      <dd className="mono">{formatPrice(priced.totals.subtotal)}</dd>
                    </div>
                    {priced.totals.discount > 0 && (
                      <div className="flex justify-between font-semibold text-signal-dark">
                        <dt>Скидка · {priced.totals.promoCode}</dt>
                        <dd className="mono">−{formatPrice(priced.totals.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-ink/65">
                      <dt>Доставка (демо)</dt>
                      <dd className="mono">
                        {priced.totals.shipping === 0 ? 'бесплатно' : formatPrice(priced.totals.shipping)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-ink/8 pt-3 text-ink">
                      <dt className="font-display text-[15.5px] tracking-[-0.025em]">Итого</dt>
                      <dd className="font-display text-[25px] font-semibold leading-none tracking-[-0.045em]">
                        {formatPrice(priced.totals.total)}
                      </dd>
                    </div>
                  </dl>

                  {!promo && (
                    <p className="mt-3 rounded-xl bg-paper px-3 py-2 text-[12px] leading-relaxed text-ink/55">
                      Есть промокод? Введите его в{' '}
                      <Link href="/cart" className="font-semibold text-ink underline decoration-ink/25 underline-offset-2">
                        корзине
                      </Link>{' '}
                      — демо-коды OMUT10 и ЧИТАЙВОДУ.
                    </p>
                  )}
                </div>

                <div className="mt-4 grid gap-2.5 rounded-[22px] border border-ink/8 bg-white/60 p-4 text-[12.5px] leading-relaxed text-ink/60">
                  <p className="flex items-start gap-2">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#1b8a6b]" aria-hidden="true" />
                    Сервер заново пересчитывает цены по каталогу: подменить стоимость в запросе нельзя.
                  </p>
                  <p className="flex items-start gap-2">
                    <Package size={16} className="mt-0.5 shrink-0 text-signal-dark" aria-hidden="true" />
                    Номер заказа появится на следующем шаге. Его можно использовать для демо-проверки статуса.
                  </p>
                </div>
              </aside>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
