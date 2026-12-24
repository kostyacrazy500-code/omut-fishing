import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';
import type { BotAdmin, BotRequest, BotState } from './types';

const BLOB_PATHNAME = 'bot/state.json';
const LOCAL_FILE = path.join(process.cwd(), '.data', 'telegram-state.json');
const MAX_STORED_REQUESTS = 150;
const MAX_WRITE_ATTEMPTS = 8;

/**
 * State lives in a private Vercel Blob when a Blob store is connected
 * (BLOB_STORE_ID + OIDC token on Vercel, or BLOB_READ_WRITE_TOKEN), and in a local
 * JSON file under .data otherwise (dev and tests).
 */
function hasBlobStore(): boolean {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

export function storageLabel(): 'blob' | 'file' {
  return hasBlobStore() ? 'blob' : 'file';
}

function emptyState(): BotState {
  return { version: 1, admin: null, requests: [], updatedAt: new Date(0).toISOString() };
}

function normalize(raw: unknown): BotState {
  if (!raw || typeof raw !== 'object') return emptyState();
  const value = raw as Partial<BotState>;
  const admin: BotAdmin | null =
    value.admin && typeof value.admin === 'object' && typeof value.admin.id === 'number' ? value.admin : null;
  const requests: BotRequest[] = Array.isArray(value.requests)
    ? value.requests.filter(
        (item): item is BotRequest =>
          Boolean(item) && typeof item === 'object' && typeof (item as BotRequest).id === 'string',
      )
    : [];
  return {
    version: 1,
    admin,
    requests: requests.slice(0, MAX_STORED_REQUESTS),
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date(0).toISOString(),
  };
}

interface LoadedState {
  state: BotState;
  etag?: string;
}

async function loadBlobState(): Promise<LoadedState> {
  const result = await get(BLOB_PATHNAME, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return { state: emptyState() };
  }
  const etag = result.blob.etag || undefined;
  try {
    const text = await new Response(result.stream).text();
    return { state: normalize(JSON.parse(text)), etag };
  } catch (error) {
    console.error('[telegram/store] state blob is not valid JSON; starting from an empty state', error);
    return { state: emptyState(), etag };
  }
}

async function loadFileState(): Promise<BotState> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, 'utf8');
    return normalize(JSON.parse(raw));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return emptyState();
    console.error('[telegram/store] failed to read state file; starting from an empty state', error);
    return emptyState();
  }
}

export async function readBotState(): Promise<BotState> {
  if (hasBlobStore()) return (await loadBlobState()).state;
  return loadFileState();
}

// Local file writes are serialised inside the process so concurrent requests do not clobber each other.
const globalLock = globalThis as typeof globalThis & { __omutTelegramStateLock?: Promise<unknown> };

function withFileLock<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalLock.__omutTelegramStateLock ?? Promise.resolve();
  const next = previous.then(task, task);
  globalLock.__omutTelegramStateLock = next.catch(() => undefined);
  return next;
}

async function writeFileState(state: BotState): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  const tmp = `${LOCAL_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tmp, LOCAL_FILE);
}

function isConflict(error: unknown): boolean {
  if (error instanceof BlobPreconditionFailedError) return true;
  const message = error instanceof Error ? error.message : String(error);
  return /precondition|precondition_failed|conflict|already exists|\b(409|412)\b/i.test(message);
}

/**
 * Read-modify-write the bot state.
 *
 * The mutator receives a private draft and its return value is passed back to the caller.
 * Keep mutators free of side effects: on Blob they may be re-run when another instance
 * wrote the state concurrently (optimistic concurrency via etag / ifMatch).
 * Callers must not send Telegram messages from inside the mutator.
 */
export async function updateBotState<T>(mutator: (draft: BotState) => T | Promise<T>): Promise<{ state: BotState; value: T }> {
  if (!hasBlobStore()) {
    return withFileLock(async () => {
      const state = await loadFileState();
      const value = await mutator(state);
      state.updatedAt = new Date().toISOString();
      await writeFileState(state);
      return { state, value };
    });
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const { state, etag } = await loadBlobState();
    const draft = structuredClone(state);
    const value = await mutator(draft);
    draft.requests = draft.requests.slice(0, MAX_STORED_REQUESTS);
    draft.updatedAt = new Date().toISOString();
    // Vercel Blob returns weak ETags (`W/"…"`) in production, and the Blob API rejects them
    // as `ifMatch` values with "Precondition failed: ETag mismatch." Only send the condition
    // for strong ETags; without one the write is last-write-wins, which is fine for this bot.
    const strongEtag = etag && !etag.startsWith('W/') ? etag : undefined;
    try {
      await put(BLOB_PATHNAME, JSON.stringify(draft), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
        ...(strongEtag ? { ifMatch: strongEtag } : {}),
      });
      return { state: draft, value };
    } catch (error) {
      lastError = error;
      if (!isConflict(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 40 + Math.floor(Math.random() * 120)));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Telegram state update conflicted too many times');
}

export { MAX_STORED_REQUESTS };
