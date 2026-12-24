import { NextResponse } from 'next/server';
import { getCommerce } from '@/lib/commerce';
import type { ApiResult, OrderRecord } from '@/lib/commerce/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ID_RE = /^OM-\d{6}-[A-Z0-9]{4}$/;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const normalized = decodeURIComponent(id).trim().toUpperCase();

  if (!ID_RE.test(normalized)) {
    const body: ApiResult<never> = { ok: false, error: 'Заказ с таким номером не найден. Проверьте номер.' };
    return NextResponse.json(body, { status: 404 });
  }

  try {
    const commerce = getCommerce();
    const order = await commerce.orders.findById(normalized);
    if (!order) {
      const body: ApiResult<never> = { ok: false, error: `Заказ ${normalized} не найден в демо-хранилище.` };
      return NextResponse.json(body, { status: 404 });
    }
    const body: ApiResult<{ order: OrderRecord; payment: { status: string; message: string } }> = {
      ok: true,
      data: {
        order,
        payment: {
          status: 'demo-skipped',
          message: `Заказ ${order.id} создан в демо-режиме. Реальное списание не производилось.`,
        },
      },
    };
    return NextResponse.json(body, { status: 200 });
  } catch (error) {
    console.error('[api/orders/[id]] failed to read order', error);
    const body: ApiResult<never> = { ok: false, error: 'Не удалось прочитать заказ из демо-хранилища.' };
    return NextResponse.json(body, { status: 500 });
  }
}
