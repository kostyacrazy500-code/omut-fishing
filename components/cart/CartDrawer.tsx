'use client';

import { useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useShopStore } from '@/lib/store/shop-store';
import { priceCart, FREE_SHIPPING_THRESHOLD } from '@/lib/commerce/pricing';
import { formatPrice } from '@/lib/format';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { SonarRings } from '@/components/ui/Decor';

export function CartDrawer() {
  const pathname = usePathname();
  const open = useShopStore((s) => s.cartOpen);
  const closeCart = useShopStore((s) => s.closeCart);
  const cart = useShopStore((s) => s.cart);
  const promo = useShopStore((s) => s.promo);
  const updateQty = useShopStore((s) => s.updateQty);
  const removeFromCart = useShopStore((s) => s.removeFromCart);

  const priced = useMemo(() => priceCart(cart, promo), [cart, promo]);
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const payable = priced.totals.subtotal - priced.totals.discount;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - payable);
  const progress = Math.min(100, Math.round((payable / FREE_SHIPPING_THRESHOLD) * 100));

  useEffect(() => {
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeCart]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90]" role="presentation">
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Корзина"
            className="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={19} aria-hidden="true" />
                <h2 className="font-display text-[19px] tracking-[-0.035em] text-ink">Корзина</h2>
                {count > 0 && (
                  <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10.5px] font-semibold text-fog">
                    {count}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Закрыть корзину"
                className="icon-btn h-9 w-9 text-ink"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="relative mb-6 grid h-32 w-32 place-items-center rounded-full border border-ink/10">
                  <SonarRings tone="ink" />
                  <ShoppingBag size={30} className="relative text-ink/70" aria-hidden="true" />
                </div>
                <p className="font-display text-[21px] tracking-[-0.035em] text-ink">В корзине пока тихо</p>
                <p className="mt-2 max-w-[280px] text-[14px] leading-relaxed text-ink/60">
                  Загляните в каталог или соберите готовый комплект в подборе — мы сохраним выбор, даже если вы
                  закроете вкладку.
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Link href="/catalog" onClick={closeCart} className="btn btn-primary">
                    В каталог <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href="/selector" onClick={closeCart} className="btn btn-ghost-ink">
                    Подобрать снасть
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-ink/8 px-5 py-3.5 sm:px-6">
                  <div className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-ink/80">
                    <span className="flex items-center gap-1.5">
                      <Truck size={15} aria-hidden="true" className={remaining === 0 ? 'text-[#1b8a6b]' : 'text-ink/55'} />
                      {remaining === 0 ? (
                        <>Доставка бесплатно</>
                      ) : (
                        <>
                          До бесплатной доставки — <span className="mono">{formatPrice(remaining)}</span>
                        </>
                      )}
                    </span>
                    <span className="mono text-[10px] text-ink/45">от {formatPrice(FREE_SHIPPING_THRESHOLD)}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/8">
                    <div
                      className="h-full rounded-full bg-signal transition-[width] duration-500 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <ul className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6" data-lenis-prevent>
                  {priced.lines.map((line) => (
                    <li
                      key={`${line.slug}-${line.colorwayId ?? ''}-${line.bundle ?? ''}`}
                      className="flex gap-3.5 border-b border-ink/7 py-4 first:pt-1 last:border-b-0"
                    >
                      <Link
                        href={`/product/${line.slug}`}
                        onClick={closeCart}
                        className="relative h-[92px] w-[74px] shrink-0 overflow-hidden rounded-[14px] bg-[#0d2621]"
                      >
                        <Image src={line.image} alt={line.name} fill sizes="74px" className="object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${line.slug}`}
                              onClick={closeCart}
                              className="line-clamp-2 font-display text-[13.5px] leading-[1.2] tracking-[-0.02em] text-ink transition-colors hover:text-signal-dark"
                            >
                              {line.name}
                            </Link>
                            {line.bundle && (
                              <span className="mt-1 inline-block rounded-md bg-mint/45 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#0e4a3c]">
                                {line.bundle}
                              </span>
                            )}
                            {line.colorwayName && (
                              <p className="mt-1 text-[12px] text-ink/55">Вариант: {line.colorwayName}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(line.slug, line.colorwayId, line.bundle)}
                            aria-label={`Удалить ${line.name} из корзины`}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/40 transition-colors hover:bg-signal/10 hover:text-signal-dark"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                          <QtyStepper
                            size="sm"
                            value={line.qty}
                            onChange={(qty) => updateQty(line.slug, qty, line.colorwayId, line.bundle)}
                            label={`Количество: ${line.name}`}
                          />
                          <span className="font-display text-[14.5px] font-semibold tracking-[-0.03em] text-ink">
                            {formatPrice(line.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-ink/8 bg-white px-5 pb-5 pt-4 sm:px-6">
                  <dl className="space-y-1.5 text-[13.5px]">
                    <div className="flex justify-between text-ink/65">
                      <dt>Товары</dt>
                      <dd className="mono">{formatPrice(priced.totals.subtotal)}</dd>
                    </div>
                    {priced.totals.discount > 0 && (
                      <div className="flex justify-between font-semibold text-signal-dark">
                        <dt>Скидка {priced.totals.promoCode ? `· ${priced.totals.promoCode}` : ''}</dt>
                        <dd className="mono">−{formatPrice(priced.totals.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-ink/65">
                      <dt>Доставка</dt>
                      <dd className="mono">
                        {priced.totals.shipping === 0 ? 'бесплатно' : formatPrice(priced.totals.shipping)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-ink/8 pt-2.5 text-ink">
                      <dt className="font-display text-[15px] tracking-[-0.02em]">Итого</dt>
                      <dd className="font-display text-[22px] font-semibold tracking-[-0.04em]">
                        {formatPrice(priced.totals.total)}
                      </dd>
                    </div>
                  </dl>
                  {!promo && (
                    <p className="mt-2 rounded-lg bg-ink/[0.035] px-2.5 py-1.5 font-mono text-[10.5px] leading-relaxed text-ink/55">
                      Промокод вводится в корзине · демо-коды OMUT10 и ЧИТАЙВОДУ
                    </p>
                  )}
                  <Link href="/checkout" onClick={closeCart} className="btn btn-primary btn-lg mt-3.5 w-full">
                    Оформить заказ <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="mt-2 block text-center text-[13px] font-semibold text-ink/65 underline-offset-4 transition-colors hover:text-ink hover:underline"
                  >
                    Перейти в корзину
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
