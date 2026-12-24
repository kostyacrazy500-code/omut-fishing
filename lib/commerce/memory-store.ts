import 'server-only';
import type {
  CommerceAdapter,
  ContactMessage,
  MessageRepository,
  OrderRecord,
  OrderRepository,
} from './types';
import { DemoPaymentProvider } from './file-store';

interface MemoryState {
  orders: OrderRecord[];
  messages: ContactMessage[];
}

// Survives hot reloads and is shared by all requests handled by the same warm instance.
const globalStore = globalThis as typeof globalThis & { __omutMemoryStore?: MemoryState };

function store(): MemoryState {
  if (!globalStore.__omutMemoryStore) {
    globalStore.__omutMemoryStore = { orders: [], messages: [] };
  }
  return globalStore.__omutMemoryStore;
}

class MemoryOrderRepository implements OrderRepository {
  async create(order: OrderRecord): Promise<OrderRecord> {
    store().orders.unshift(order);
    return order;
  }

  async findById(id: string): Promise<OrderRecord | null> {
    return store().orders.find((o) => o.id === id) ?? null;
  }

  async list(): Promise<OrderRecord[]> {
    return [...store().orders];
  }
}

class MemoryMessageRepository implements MessageRepository {
  async create(message: ContactMessage): Promise<ContactMessage> {
    store().messages.unshift(message);
    return message;
  }

  async list(): Promise<ContactMessage[]> {
    return [...store().messages];
  }
}

/**
 * In-memory demo commerce for read-only/serverless hosting (Vercel).
 * Orders and messages live only for the lifetime of a warm function instance and are
 * never shared between instances — enough for the demo checkout and contact flows.
 */
export const memoryCommerce: CommerceAdapter = {
  orders: new MemoryOrderRepository(),
  messages: new MemoryMessageRepository(),
  payments: new DemoPaymentProvider(),
};
