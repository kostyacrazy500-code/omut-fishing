import { NextResponse, after } from 'next/server';
import { getCommerce } from '@/lib/commerce';
import { priceCart } from '@/lib/commerce/pricing';
import {
  isRecord,
  validateCustomer,
  validateItems,
  validatePromoCode,
} from '@/lib/commerce/validate';
import type { ApiResult, OrderRecord } from '@/lib/commerce/types';
import { notifyOrderCreated } from '@/lib/telegram/notify';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Leaves room for the post-response Telegram notification scheduled with after().
export const maxDuration = 30;

function generateOrderId(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  for (const b of bytes) suffix += alphabet[b % alphabet.length];
  return `OM-${y}${m}${d}-${suffix}`;
}

function fail(error: string, status: number, fields?: Record<string, string>) {
  const body: ApiResult<never> = { ok: false, error, ...(fields ? { fields } : {}) };
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail('Некорректный JSON в теле запроса.', 400);
  }
  if (!isRecord(raw)) return fail('Ожидался объект заказа.', 400);

  const itemsResult = validateItems(raw.items);
  const itemsFields = itemsResult.ok ? {} : itemsResult.fields;
  const customerResult = validateCustomer(raw.customer);
  const customerFields = customerResult.ok ? {} : customerResult.fields;
  const promoResult = validatePromoCode(raw.promoCode);
  const promoFields = promoResult.ok ? {} : promoResult.fields;

  const fields: Record<string, string> = { ...itemsFields, ...customerFields, ...promoFields };
  if (Object.keys(fields).length > 0 || !itemsResult.ok || !customerResult.ok || !promoResult.ok) {
    const first = Object.values(fields)[0] ?? 'Проверьте данные заказа.';
    return fail(first, 422, fields);
  }

  try {
    const commerce = getCommerce();
    // Never trust client-side prices: the cart is re-priced from the catalog here.
    const priced = priceCart(itemsResult.value, promoResult.value);

    let id = generateOrderId();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const existing = await commerce.orders.findById(id);
      if (!existing) break;
      id = generateOrderId();
    }

    const order: OrderRecord = {
      id,
      createdAt: new Date().toISOString(),
      status: 'demo-created',
      demo: true,
      items: priced.lines,
      totals: priced.totals,
      customer: customerResult.value,
    };

    const saved = await commerce.orders.create(order);
    const payment = await commerce.payments.createPayment(saved);
    // Push the order to the Telegram admin after the response is sent; never fail checkout.
    // Return the promise so after() keeps the serverless invocation alive until delivery is done.
    after(async () => {
      try {
        await notifyOrderCreated(saved);
      } catch (error) {
        console.error('[telegram] order notification failed', error);
      }
    });

    return NextResponse.json(
      { ok: true, data: { order: saved, payment } } satisfies ApiResult<{ order: OrderRecord; payment: typeof payment }>,
      { status: 201 },
    );
  } catch (error) {
    console.error('[api/orders] failed to create order', error);
    return fail('Не удалось сохранить заказ в демо-хранилище. Попробуйте ещё раз.', 500);
  }
}
