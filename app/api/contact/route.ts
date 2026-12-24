import { NextResponse, after } from 'next/server';
import { getCommerce } from '@/lib/commerce';
import { validateContact } from '@/lib/commerce/validate';
import type { ApiResult, ContactMessage } from '@/lib/commerce/types';
import { notifyContactMessage } from '@/lib/telegram/notify';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Leaves room for the post-response Telegram notification scheduled with after().
export const maxDuration = 30;

/** Tiny in-memory rate limiter: demo protection against accidental double-submits. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 500) {
    for (const [k, list] of hits) {
      if (list.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'local';
}

export async function POST(request: Request) {
  const key = clientKey(request);
  if (rateLimited(key)) {
    const body: ApiResult<never> = {
      ok: false,
      error: 'Слишком много сообщений подряд. Подождите несколько минут и попробуйте снова.',
    };
    return NextResponse.json(body, { status: 429 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    const body: ApiResult<never> = { ok: false, error: 'Некорректный JSON в теле запроса.' };
    return NextResponse.json(body, { status: 400 });
  }

  const result = validateContact(raw);
  if (!result.ok) {
    const body: ApiResult<never> = {
      ok: false,
      error: Object.values(result.fields)[0] ?? 'Проверьте поля формы.',
      fields: result.fields,
    };
    return NextResponse.json(body, { status: 422 });
  }

  try {
    const commerce = getCommerce();
    const id = `MSG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const message: ContactMessage = {
      id,
      createdAt: new Date().toISOString(),
      ...result.value,
    };
    const saved = await commerce.messages.create(message);
    // Push the message to the Telegram admin after the response is sent; never fail the form.
    // Return the promise so after() keeps the serverless invocation alive until delivery is done.
    after(async () => {
      try {
        await notifyContactMessage(saved);
      } catch (error) {
        console.error('[telegram] contact notification failed', error);
      }
    });
    const body: ApiResult<{ message: ContactMessage }> = { ok: true, data: { message: saved } };
    return NextResponse.json(body, { status: 201 });
  } catch (error) {
    console.error('[api/contact] failed to save message', error);
    const body: ApiResult<never> = { ok: false, error: 'Не удалось сохранить сообщение. Попробуйте ещё раз.' };
    return NextResponse.json(body, { status: 500 });
  }
}
