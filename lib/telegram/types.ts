export type BotRequestKind = 'order' | 'message';
export type BotRequestStatus = 'new' | 'done';

/** One request from the website (an order or a contact message) as shown to the admin in Telegram. */
export interface BotRequest {
  /** Short unique id used in callback_data: "o:OM-..." for orders, "m:MSG-..." for messages. */
  id: string;
  kind: BotRequestKind;
  /** Human-readable summary for logs and lists. */
  title: string;
  createdAt: string;
  status: BotRequestStatus;
  doneAt?: string;
  /** Pre-rendered Telegram HTML (always under the 4096-character message limit). */
  html: string;
}

export interface BotAdmin {
  id: number;
  firstName: string;
  username?: string;
  assignedAt: string;
}

export interface BotState {
  version: 1;
  admin: BotAdmin | null;
  /** Newest first. Bounded by MAX_STORED_REQUESTS in store.ts. */
  requests: BotRequest[];
  updatedAt: string;
}

export interface InlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface InlineKeyboardMarkup {
  inline_keyboard: InlineKeyboardButton[][];
}
