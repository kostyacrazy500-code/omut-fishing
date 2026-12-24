import 'server-only';
import { formatPrice } from '@/lib/format';
import { deliveryLabel, paymentLabel } from '@/lib/commerce/pricing';
import type { ContactMessage, OrderRecord } from '@/lib/commerce/types';
import type { BotRequest, InlineKeyboardMarkup } from './types';

const MAX_MESSAGE_CHARS = 3800;
const MAX_ORDER_ITEMS_SHOWN = 10;

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function clip(value: string, max: number): string {
  const trimmed = value.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max - 1).trimEnd()}…` : trimmed;
}

/**
 * Joins complete lines while the result stays under Telegram's 4096-character limit.
 * Never cuts inside a line so every HTML tag stays balanced.
 */
function joinLimited(lines: string[], max = MAX_MESSAGE_CHARS): string {
  const kept: string[] = [];
  let length = 0;
  for (const line of lines) {
    if (length + line.length + 1 > max) {
      kept.push('…');
      break;
    }
    kept.push(line);
    length += line.length + 1;
  }
  return kept.join('\n');
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    const formatted = new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Moscow',
    }).format(date);
    return `${formatted} МСК`;
  } catch {
    return date.toISOString();
  }
}

export function doneKeyboard(requestId: string): InlineKeyboardMarkup {
  return {
    inline_keyboard: [[{ text: '✅ Обработано', callback_data: `done:${requestId}` }]],
  };
}

export function buildOrderRequest(order: OrderRecord): BotRequest {
  const c = order.customer;
  const lines: string[] = [];

  lines.push(`🧾 <b>Новый заказ</b> <code>${escapeHtml(order.id)}</code>`);
  lines.push(`🕒 ${escapeHtml(formatDateTime(order.createdAt))}`);
  lines.push('');
  lines.push(`👤 ${escapeHtml(clip(c.name, 120))}`);
  lines.push(`📞 ${escapeHtml(clip(c.phone, 60))}`);
  lines.push(`✉️ ${escapeHtml(clip(c.email, 140))}`);
  lines.push(`🚚 ${escapeHtml(deliveryLabel(c.deliveryMethod))}`);
  lines.push(`📍 ${escapeHtml(clip(c.city, 120))}, ${escapeHtml(clip(c.address, 260))}`);
  lines.push(`💳 ${escapeHtml(paymentLabel(c.paymentMethod))}`);
  if (c.comment?.trim()) lines.push(`💬 ${escapeHtml(clip(c.comment, 400))}`);
  lines.push('');
  lines.push('<b>Состав заказа</b>');

  for (const item of order.items.slice(0, MAX_ORDER_ITEMS_SHOWN)) {
    const variant = item.colorwayName ? ` · ${escapeHtml(clip(item.colorwayName, 60))}` : '';
    lines.push(
      `• ${escapeHtml(clip(item.name, 100))}${variant} × ${item.qty} — ${formatPrice(item.lineTotal)}`,
    );
  }
  if (order.items.length > MAX_ORDER_ITEMS_SHOWN) {
    lines.push(`…и ещё ${order.items.length - MAX_ORDER_ITEMS_SHOWN} поз.`);
  }

  lines.push('');
  lines.push(`Подытог: ${formatPrice(order.totals.subtotal)}`);
  if (order.totals.discount > 0) {
    const promo = order.totals.promoCode ? ` (${escapeHtml(clip(order.totals.promoCode, 40))})` : '';
    lines.push(`Скидка${promo}: −${formatPrice(order.totals.discount)}`);
  }
  lines.push(`Доставка: ${order.totals.shipping > 0 ? formatPrice(order.totals.shipping) : 'бесплатно'}`);
  lines.push(`<b>Итого: ${formatPrice(order.totals.total)}</b>`);
  lines.push('');
  lines.push('<i>Демо-заказ с сайта · оплата не проводилась</i>');

  return {
    id: `o:${order.id}`,
    kind: 'order',
    title: `Заказ ${order.id}`,
    createdAt: order.createdAt,
    status: 'new',
    html: joinLimited(lines),
  };
}

export function buildContactRequest(message: ContactMessage): BotRequest {
  const lines: string[] = [];

  lines.push(`✉️ <b>Новое обращение</b> <code>${escapeHtml(message.id)}</code>`);
  lines.push(`🕒 ${escapeHtml(formatDateTime(message.createdAt))}`);
  lines.push('');
  lines.push(`👤 ${escapeHtml(clip(message.name, 120))}`);
  lines.push(`✉️ ${escapeHtml(clip(message.email, 140))}`);
  lines.push(`🏷 Тема: ${escapeHtml(clip(message.topic, 160))}`);
  lines.push('');
  lines.push('<b>Сообщение</b>');
  lines.push(escapeHtml(clip(message.message, 1500)));

  return {
    id: `m:${message.id}`,
    kind: 'message',
    title: `Обращение ${message.id}`,
    createdAt: message.createdAt,
    status: 'new',
    html: joinLimited(lines),
  };
}
