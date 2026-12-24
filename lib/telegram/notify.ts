import 'server-only';
import type { ContactMessage, OrderRecord } from '@/lib/commerce/types';
import { isTelegramConfigured, sendMessage } from './api';
import { buildContactRequest, buildOrderRequest, doneKeyboard } from './format';
import { MAX_STORED_REQUESTS, updateBotState } from './store';
import type { BotRequest } from './types';

/**
 * Stores the request in the bot queue and, if an admin has already claimed the bot,
 * pushes it to the admin's private chat. Failures never propagate to the website API.
 */
async function enqueueRequest(request: BotRequest): Promise<void> {
  const { state, value: added } = await updateBotState((draft) => {
    if (draft.requests.some((item) => item.id === request.id)) return false;
    draft.requests.unshift(request);
    if (draft.requests.length > MAX_STORED_REQUESTS) draft.requests.length = MAX_STORED_REQUESTS;
    return true;
  });
  if (!added) return;

  const admin = state.admin;
  if (!admin) {
    console.info(`[telegram] ${request.title} queued: no admin yet, waiting for the first /start`);
    return;
  }
  try {
    await sendMessage(admin.id, request.html, { reply_markup: doneKeyboard(request.id) });
  } catch (error) {
    // The request stays in state as "new", so /requests will show it again.
    console.error(`[telegram] failed to push ${request.title} to admin; kept in /requests queue`, error);
  }
}

export async function notifyOrderCreated(order: OrderRecord): Promise<void> {
  if (!isTelegramConfigured()) return;
  await enqueueRequest(buildOrderRequest(order));
}

export async function notifyContactMessage(message: ContactMessage): Promise<void> {
  if (!isTelegramConfigured()) return;
  await enqueueRequest(buildContactRequest(message));
}
