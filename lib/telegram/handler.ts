import 'server-only';
import {
  answerCallbackQuery,
  clearInlineKeyboard,
  editMessageText,
  sendMessage,
  TelegramApiError,
  type SendMessageOptions,
} from './api';
import { doneKeyboard, escapeHtml, formatDateTime } from './format';
import { readBotState, storageLabel, updateBotState } from './store';
import type { BotAdmin, BotRequest } from './types';

export interface TelegramUser {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  last_name?: string;
  username?: string;
}

export interface TelegramChat {
  id: number;
  type: string;
}

export interface TelegramMessage {
  message_id: number;
  from?: TelegramUser;
  chat: TelegramChat;
  date?: number;
  text?: string;
}

export interface TelegramCallbackQuery {
  id: string;
  from: TelegramUser;
  message?: {
    message_id: number;
    chat: TelegramChat;
    text?: string;
  };
  data?: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
}

const MAX_REQUESTS_SHOWN = 10;

const HELP_TEXT = [
  '🎣 <b>OMUT · бот заявок</b>',
  '',
  'Сюда приходят заказы и обращения с сайта OMUT.',
  '',
  '<b>Команды</b>',
  '/start — подключить бота и стать администратором (только при первом запуске)',
  '/requests — показать новые заявки',
  '/status — сводка по заявкам',
  '/help — эта справка',
  '',
  'Под каждой заявкой есть кнопка «✅ Обработано» — она убирает заявку из очереди.',
].join('\n');

const NOT_ADMIN_TEXT =
  '🔒 Этот бот принимает заявки сайта OMUT. Он уже настроен, и доступ к заявкам есть только у администратора.';

function displayName(user: { first_name?: string; username?: string }): string {
  const name = user.first_name?.trim();
  if (name) return name;
  if (user.username) return `@${user.username}`;
  return 'Администратор';
}

function adminMention(admin: BotAdmin | null): string {
  if (!admin) return '—';
  const name = admin.firstName || 'Администратор';
  return admin.username ? `${name} (@${admin.username})` : name;
}

async function trySend(chatId: number, html: string, options?: SendMessageOptions): Promise<boolean> {
  try {
    await sendMessage(chatId, html, options);
    return true;
  } catch (error) {
    console.error('[telegram] sendMessage failed', error);
    return false;
  }
}

async function safeAnswer(callbackQueryId: string, text?: string, showAlert = false): Promise<void> {
  try {
    await answerCallbackQuery(callbackQueryId, text, { show_alert: showAlert });
  } catch (error) {
    console.error('[telegram] answerCallbackQuery failed', error);
  }
}

async function safeClearKeyboard(chatId: number, messageId: number): Promise<void> {
  try {
    await clearInlineKeyboard(chatId, messageId);
  } catch (error) {
    console.error('[telegram] clearInlineKeyboard failed', error);
  }
}

/**
 * Sends a header and up to `limit` request cards (newest first) with "Обработано" buttons.
 * Sequential on purpose so the cards keep their order; send failures are logged, not thrown.
 */
async function deliverRequests(chatId: number, pending: BotRequest[], limit = MAX_REQUESTS_SHOWN): Promise<void> {
  if (pending.length === 0) return;
  const shown = pending.slice(0, limit);
  const rest = pending.length - shown.length;
  const header =
    rest > 0
      ? `📥 <b>Новые заявки</b> — ${pending.length}\nПоказываю ${shown.length}; остальные появятся здесь после отметки «Обработано».`
      : `📥 <b>Новые заявки</b> — ${pending.length}`;
  await trySend(chatId, header);
  for (const request of shown) {
    await trySend(chatId, request.html, { reply_markup: doneKeyboard(request.id) });
  }
}

/**
 * First private message (or /start) claims admin when nobody has yet; afterwards only the admin
 * is recognised. Pending requests are flushed to the new admin right away.
 */
async function claimOrGreet(from: TelegramUser, chatId: number): Promise<void> {
  const { state, value: becameAdmin } = await updateBotState((draft) => {
    if (draft.admin) return false;
    draft.admin = {
      id: from.id,
      firstName: displayName(from),
      ...(from.username ? { username: from.username } : {}),
      assignedAt: new Date().toISOString(),
    };
    return true;
  });

  const admin = state.admin;
  if (becameAdmin && admin) {
    const pending = state.requests.filter((r) => r.status === 'new');
    const intro = [
      `✅ <b>Готово, ${escapeHtml(admin.firstName)}!</b>`,
      '',
      'Вы — администратор заявок OMUT. Заказы и обращения с сайта теперь приходят в этот чат.',
      pending.length > 0
        ? `\n📥 В очереди уже ${pending.length} — отправляю их ниже.`
        : '\nНовых заявок пока нет.',
      '',
      '<b>Команды</b>',
      '/requests — новые заявки · /status — сводка · /help — помощь',
      '',
      'Под каждой заявкой есть кнопка «✅ Обработано».',
    ].join('\n');
    await trySend(chatId, intro);
    await deliverRequests(chatId, pending);
    return;
  }

  if (admin && admin.id === from.id) {
    const pending = state.requests.filter((r) => r.status === 'new');
    await trySend(
      chatId,
      [
        `👋 <b>С возвращением, ${escapeHtml(admin.firstName)}!</b>`,
        '',
        'Вы уже администратор этого бота. Заявки с сайта приходят сюда автоматически.',
        '/requests — новые заявки · /status — сводка · /help — помощь',
      ].join('\n'),
    );
    await deliverRequests(chatId, pending);
    return;
  }

  await trySend(chatId, NOT_ADMIN_TEXT);
}

async function handleRequests(from: TelegramUser, chatId: number): Promise<void> {
  const state = await readBotState();
  if (state.admin?.id !== from.id) {
    await trySend(chatId, NOT_ADMIN_TEXT);
    return;
  }
  const pending = state.requests.filter((r) => r.status === 'new');
  if (pending.length === 0) {
    await trySend(chatId, '✅ Новых заявок нет.');
    return;
  }
  await deliverRequests(chatId, pending);
}

async function handleStatus(from: TelegramUser, chatId: number): Promise<void> {
  const state = await readBotState();
  if (state.admin?.id !== from.id) {
    await trySend(chatId, NOT_ADMIN_TEXT);
    return;
  }
  const pending = state.requests.filter((r) => r.status === 'new').length;
  const done = state.requests.filter((r) => r.status === 'done').length;
  const orders = state.requests.filter((r) => r.kind === 'order').length;
  const messages = state.requests.filter((r) => r.kind === 'message').length;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://omut.example').replace(/\/$/, '');
  const lines = [
    '📊 <b>Статус бота OMUT</b>',
    '',
    `👤 Администратор: ${escapeHtml(adminMention(state.admin))}`,
    `📥 Новых заявок: <b>${pending}</b>`,
    `✅ Обработано: ${done}`,
    `🗂 Всего сохранено: ${state.requests.length} (заказы: ${orders}, обращения: ${messages})`,
    `🌐 Сайт: ${escapeHtml(siteUrl)}`,
    `💾 Состояние: ${storageLabel() === 'blob' ? 'Vercel Blob' : 'локальный файл'}`,
    `🕒 Обновлено: ${escapeHtml(formatDateTime(state.updatedAt))}`,
  ];
  await trySend(chatId, lines.join('\n'));
}

interface ParsedCommand {
  command: string;
  args: string;
}

function parseCommand(text: string): ParsedCommand | null {
  const match = /^\/([A-Za-z0-9_]+)(?:@[A-Za-z0-9_]+)?(?:\s+([\s\S]*))?$/.exec(text.trim());
  if (!match) return null;
  return { command: match[1].toLowerCase(), args: (match[2] ?? '').trim() };
}

async function handleMessage(message: TelegramMessage): Promise<void> {
  const from = message.from;
  if (!from || from.is_bot) return;
  // Only private chats can claim admin: a group member must not hijack requests via a group /start.
  if (message.chat.type !== 'private') return;
  const chatId = message.chat.id;
  const text = (message.text ?? '').trim();

  if (text.startsWith('/')) {
    const parsed = parseCommand(text);
    if (!parsed) {
      await trySend(chatId, 'Неизвестная команда. Список команд — /help.');
      return;
    }
    switch (parsed.command) {
      case 'start':
        await claimOrGreet(from, chatId);
        return;
      case 'help':
        await trySend(chatId, HELP_TEXT);
        return;
      case 'requests':
        await handleRequests(from, chatId);
        return;
      case 'status':
        await handleStatus(from, chatId);
        return;
      default:
        await trySend(chatId, 'Неизвестная команда. Список команд — /help.');
        return;
    }
  }

  // Any other private message also counts as the first launch if nobody has claimed the bot yet.
  const state = await readBotState();
  if (!state.admin) {
    await claimOrGreet(from, chatId);
    return;
  }
  if (state.admin.id === from.id) {
    await trySend(
      chatId,
      'Я на связи. Заявки с сайта приходят сюда автоматически.\n/requests — новые заявки · /status — сводка · /help — помощь',
    );
    return;
  }
  await trySend(chatId, NOT_ADMIN_TEXT);
}

async function handleCallback(callback: TelegramCallbackQuery): Promise<void> {
  const data = callback.data ?? '';
  if (!data.startsWith('done:')) {
    await safeAnswer(callback.id);
    return;
  }

  const state = await readBotState();
  if (!state.admin || callback.from.id !== state.admin.id) {
    await safeAnswer(callback.id, 'Отмечать заявки может только администратор.', true);
    return;
  }

  const requestId = data.slice('done:'.length);
  const { state: nextState, value: outcome } = await updateBotState((draft) => {
    const item = draft.requests.find((r) => r.id === requestId);
    if (!item) return 'missing' as const;
    if (item.status === 'done') return 'already' as const;
    item.status = 'done';
    item.doneAt = new Date().toISOString();
    return 'done' as const;
  });

  if (outcome === 'missing') {
    await safeAnswer(callback.id, 'Заявка не найдена — возможно, она устарела.', true);
    return;
  }
  if (outcome === 'already') {
    await safeAnswer(callback.id, 'Заявка уже обработана');
    if (callback.message) {
      await safeClearKeyboard(callback.message.chat.id, callback.message.message_id);
    }
    return;
  }

  await safeAnswer(callback.id, '✅ Отмечено как обработано');
  if (!callback.message) return;

  const item = nextState.requests.find((r) => r.id === requestId);
  const html = item
    ? `${item.html}\n\n✅ <b>Обработано</b> · ${escapeHtml(formatDateTime(item.doneAt ?? new Date().toISOString()))}`
    : '✅ <b>Обработано</b>';
  try {
    await editMessageText(callback.message.chat.id, callback.message.message_id, html);
  } catch (error) {
    if (error instanceof TelegramApiError && /not modified/i.test(error.description)) return;
    console.error('[telegram] editMessageText failed; clearing the keyboard instead', error);
    await safeClearKeyboard(callback.message.chat.id, callback.message.message_id);
  }
}

export async function handleTelegramUpdate(update: TelegramUpdate): Promise<void> {
  if (update.callback_query) {
    await handleCallback(update.callback_query);
    return;
  }
  if (update.message) {
    await handleMessage(update.message);
  }
}
