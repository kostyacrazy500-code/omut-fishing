export type DeliveryMethod = 'courier' | 'pickup' | 'post';
export type PaymentMethod = 'card-demo' | 'cash-demo';

export interface Promo {
  code: string;
  type: 'percent';
  value: number;
  label: string;
}

export interface PricedLine {
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  colorwayId?: string;
  colorwayName?: string;
  bundle?: string;
  lineTotal: number;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string;
  promoLabel?: string;
  freeShippingThreshold: number;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  deliveryMethod: DeliveryMethod;
  city: string;
  address: string;
  comment?: string;
  paymentMethod: PaymentMethod;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: 'demo-created';
  demo: true;
  items: PricedLine[];
  totals: OrderTotals;
  customer: CustomerInfo;
}

export interface ContactMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface CreateOrderInput {
  items: Array<{ slug: string; colorwayId?: string; qty: number; bundle?: string }>;
  promoCode?: string | null;
  customer: CustomerInfo;
}

export interface OrderRepository {
  create(order: OrderRecord): Promise<OrderRecord>;
  findById(id: string): Promise<OrderRecord | null>;
  list(): Promise<OrderRecord[]>;
}

export interface MessageRepository {
  create(message: ContactMessage): Promise<ContactMessage>;
  list(): Promise<ContactMessage[]>;
}

export interface PaymentProvider {
  readonly id: string;
  readonly mode: 'demo' | 'live';
  createPayment(order: OrderRecord): Promise<{ status: 'demo-skipped'; message: string }>;
}

export interface CommerceAdapter {
  orders: OrderRepository;
  messages: MessageRepository;
  payments: PaymentProvider;
}

export type ApiError = { ok: false; error: string; fields?: Record<string, string> };
export type ApiSuccess<T> = { ok: true; data: T };
export type ApiResult<T> = ApiSuccess<T> | ApiError;
