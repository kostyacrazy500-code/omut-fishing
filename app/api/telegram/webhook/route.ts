import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isTelegramConfigured } from '@/lib/telegram/api';
import { handleTelegramUpdate, type TelegramUpdate } from '@/lib/telegram/handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// /requests may send up to 10 cards in a row; /start flushes pending requests.
export const maxDuration = 30;

/** Constant-time comparison of the webhook secret (header is set by Telegram on every update). */
function secretMatches(provided: string | null): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!expected || !provided) return false;
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

/** Health check: GET /api/telegram/webhook */
export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'omut-telegram-bot',
    configured: isTelegramConfigured(),
  });
}

/** Telegram Bot API webhook: POST /api/telegram/webhook */
export async function POST(request: Request) {
  if (!secretMatches(request.headers.get('x-telegram-bot-api-secret-token'))) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    // Malformed body: acknowledge so Telegram does not retry it forever.
    return NextResponse.json({ ok: true });
  }

  try {
    await handleTelegramUpdate(update);
  } catch (error) {
    console.error('[telegram/webhook] failed to process update', error);
    // 500 makes Telegram retry later (e.g. after a transient Blob failure).
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
