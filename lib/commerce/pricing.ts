import type { CartItem } from '@/lib/types';
import { getProduct } from '../products';
import type { OrderTotals, PricedLine, Promo } from './types';

export const FREE_SHIPPING_THRESHOLD = 8000;
export const SHIPPING_COST = 490;
export const MAX_ITEM_QTY = 20;
export const MAX_COMPARE = 4;

export const PROMOS: Promo[] = [
  { code: 'OMUT10', type: 'percent', value: 10, label: '−10% на заказ' },
  { code: 'ЧИТАЙВОДУ', type: 'percent', value: 5, label: '−5% на первый заказ' },
];

export const DEMO_PROMO_HINT = 'Демо-промокоды: OMUT10 (−10%) и ЧИТАЙВОДУ (−5%)';

export function normalizePromo(code: string): string {
  return code.trim().toUpperCase();
}

export function validatePromo(raw: string | null | undefined): { ok: true; promo: Promo } | { ok: false; error: string } {
  if (!raw || !raw.trim()) return { ok: false, error: 'Введите промокод' };
  const code = normalizePromo(raw);
  const promo = PROMOS.find((p) => normalizePromo(p.code) === code);
  if (!promo) return { ok: false, error: 'Такого промокода нет. Проверьте написание или попробуйте OMUT10.' };
  return { ok: true, promo };
}

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(MAX_ITEM_QTY, Math.round(qty)));
}

/** Recalculates a cart from trusted catalog prices. Used on both client (display) and server (orders). */
export function priceCart(items: CartItem[], promoCode?: string | null): { lines: PricedLine[]; totals: OrderTotals } {
  const lines: PricedLine[] = [];
  for (const item of items) {
    const product = getProduct(item.slug);
    if (!product) continue;
    const colorway =
      product.colorways.find((c) => c.id === item.colorwayId) ?? product.colorways[0];
    const qty = clampQty(item.qty);
    lines.push({
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: product.price,
      qty,
      colorwayId: colorway?.id,
      colorwayName: colorway?.name,
      bundle: item.bundle,
      lineTotal: product.price * qty,
    });
  }
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  let promo: Promo | null = null;
  if (promoCode) {
    const result = validatePromo(promoCode);
    if (result.ok) promo = result.promo;
  }
  const discount = promo ? Math.round((subtotal * promo.value) / 100) : 0;
  const payable = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || payable >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const totals: OrderTotals = {
    subtotal,
    discount,
    shipping,
    total: payable + shipping,
    promoCode: promo?.code,
    promoLabel: promo?.label,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
  return { lines, totals };
}

export function cartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function deliveryLabel(method: string): string {
  switch (method) {
    case 'courier':
      return 'Курьер по городу (демо)';
    case 'pickup':
      return 'Самовывоз со склада (демо)';
    case 'post':
      return 'Почтовая отправка (демо)';
    default:
      return 'Доставка (демо)';
  }
}

export function paymentLabel(method: string): string {
  if (method === 'cash-demo') return 'Оплата при получении (демо)';
  return 'Банковская карта (демо-режим, без списания)';
}
