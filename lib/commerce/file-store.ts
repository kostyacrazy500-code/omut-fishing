import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type {
  CommerceAdapter,
  ContactMessage,
  MessageRepository,
  OrderRecord,
  OrderRepository,
  PaymentProvider,
} from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, 'utf8');
    return JSON.parse(raw) as T;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') return fallback;
    throw error;
  }
}

async function writeJson<T>(file: string, value: T): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), 'utf8');
  await fs.rename(tmp, file);
}

class FileOrderRepository implements OrderRepository {
  async create(order: OrderRecord): Promise<OrderRecord> {
    return withLock(async () => {
      const orders = await readJson<OrderRecord[]>(ORDERS_FILE, []);
      orders.unshift(order);
      await writeJson(ORDERS_FILE, orders);
      return order;
    });
  }

  async findById(id: string): Promise<OrderRecord | null> {
    const orders = await readJson<OrderRecord[]>(ORDERS_FILE, []);
    return orders.find((o) => o.id === id) ?? null;
  }

  async list(): Promise<OrderRecord[]> {
    return readJson<OrderRecord[]>(ORDERS_FILE, []);
  }
}

class FileMessageRepository implements MessageRepository {
  async create(message: ContactMessage): Promise<ContactMessage> {
    return withLock(async () => {
      const messages = await readJson<ContactMessage[]>(MESSAGES_FILE, []);
      messages.unshift(message);
      await writeJson(MESSAGES_FILE, messages);
      return message;
    });
  }

  async list(): Promise<ContactMessage[]> {
    return readJson<ContactMessage[]>(MESSAGES_FILE, []);
  }
}

/**
 * Demo payment provider. Makes no network calls and charges nothing.
 * Replace with a real provider (Stripe / YooKassa / CloudPayments) behind the same interface.
 */
export class DemoPaymentProvider implements PaymentProvider {
  readonly id = 'demo-noop';
  readonly mode = 'demo' as const;

  async createPayment(order: OrderRecord): Promise<{ status: 'demo-skipped'; message: string }> {
    return {
      status: 'demo-skipped',
      message: `Заказ ${order.id} создан в демо-режиме. Реальное списание не производилось.`,
    };
  }
}

export const fileCommerce: CommerceAdapter = {
  orders: new FileOrderRepository(),
  messages: new FileMessageRepository(),
  payments: new DemoPaymentProvider(),
};
