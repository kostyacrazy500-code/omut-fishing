import 'server-only';
import type { InlineKeyboardMarkup } from './types';

const TELEGRAM_API = 'https://api.telegram.org';
const MAX_TEXT = 4096;
const REQUEST_TIMEOUT_MS = 9000;

export class TelegramApiError extends Error {
  readonly code: number;
  readonly description: string;

  constructor(description: string, code: number) {
    super(`Telegram API error (${code}): ${description}`);
    this.name = 'TelegramApiError';
    this.code = code;
    this.description = description;
  }
}

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim());
}

export async function callTelegram<T = unknown>(method: string, payload: Record<string, unknown>): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) throw new TelegramApiError('TELEGRAM_BOT_TOKEN is not configured', 0);

  const response = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const data = (await response.json().catch(() => null)) as
    | { ok?: boolean; result?: T; description?: string; error_code?: number }
    | null;
  if (!response.ok || !data?.ok) {
    throw new TelegramApiError(
      data?.description ?? `HTTP ${response.status}`,
      data?.error_code ?? response.status,
    );
  }
  return data.result as T;
}

export interface SendMessageOptions {
  reply_markup?: InlineKeyboardMarkup;
  disable_notification?: boolean;
}

function clampHtml(html: string): string {
  if (html.length <= MAX_TEXT) return html;
  // Cut at a complete tag boundary so Telegram never receives broken HTML.
  return `${html.slice(0, MAX_TEXT - 200).replace(/<[^>]*$/, '')}…`;
}

function plainTextFromHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

export async function sendMessage(
  chatId: number,
  html: string,
  options: SendMessageOptions = {},
): Promise<{ message_id: number }> {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: clampHtml(html),
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
    ...(options.reply_markup ? { reply_markup: options.reply_markup } : {}),
    ...(options.disable_notification ? { disable_notification: true } : {}),
  };
  try {
    return await callTelegram<{ message_id: number }>('sendMessage', payload);
  } catch (error) {
    // Malformed entities should never make us lose a request: retry as readable plain text.
    if (
      error instanceof TelegramApiError &&
      error.code === 400 &&
      /entit|parse|tag|html/i.test(error.description)
    ) {
      const fallback: Record<string, unknown> = {
        ...payload,
        text: plainTextFromHtml(String(payload.text)).slice(0, MAX_TEXT),
      };
      delete fallback.parse_mode;
      return await callTelegram<{ message_id: number }>('sendMessage', fallback);
    }
    throw error;
  }
}

export async function editMessageText(
  chatId: number,
  messageId: number,
  html: string,
  replyMarkup: InlineKeyboardMarkup = { inline_keyboard: [] },
): Promise<void> {
  await callTelegram('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text: clampHtml(html),
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
    reply_markup: replyMarkup,
  });
}

export async function clearInlineKeyboard(chatId: number, messageId: number): Promise<void> {
  await callTelegram('editMessageReplyMarkup', {
    chat_id: chatId,
    message_id: messageId,
    reply_markup: { inline_keyboard: [] },
  });
}

export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string,
  options: { show_alert?: boolean } = {},
): Promise<void> {
  await callTelegram('answerCallbackQuery', {
    callback_query_id: callbackQueryId,
    ...(text ? { text } : {}),
    ...(options.show_alert ? { show_alert: true } : {}),
  });
}
