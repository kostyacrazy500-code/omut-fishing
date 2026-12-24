import { getProduct } from '@/lib/products';
import { MAX_ITEM_QTY, clampQty, validatePromo } from './pricing';
import type { CartItem } from '@/lib/types';
import type { CustomerInfo, DeliveryMethod, PaymentMethod } from './types';

export const DELIVERY_METHODS: DeliveryMethod[] = ['courier', 'pickup', 'post'];
export const PAYMENT_METHODS: PaymentMethod[] = ['card-demo', 'cash-demo'];
export const CONTACT_TOPICS = ['Вопрос о товаре', 'Помощь с подбором', 'Заказ и доставка', 'Ошибка на сайте', 'Другое'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; fields: Record<string, string> };

export function validateItems(input: unknown): ValidationResult<CartItem[]> {
  if (!Array.isArray(input)) return { ok: false, fields: { items: 'Список товаров должен быть массивом.' } };
  if (input.length === 0) return { ok: false, fields: { items: 'Корзина пуста — добавьте хотя бы один товар.' } };
  if (input.length > 60) return { ok: false, fields: { items: 'Слишком много строк в заказе (максимум 60).' } };

  const items: CartItem[] = [];
  for (let i = 0; i < input.length; i += 1) {
    const raw = input[i];
    if (!isRecord(raw)) return { ok: false, fields: { items: `Строка ${i + 1}: неверный формат позиции.` } };
    const slug = asString(raw.slug, 120);
    const product = getProduct(slug);
    if (!product) {
      return { ok: false, fields: { items: `Товар «${slug || 'без названия'}» не найден в каталоге.` } };
    }
    const qtyRaw = raw.qty;
    const qty = typeof qtyRaw === 'number' && Number.isFinite(qtyRaw) ? Math.round(qtyRaw) : NaN;
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_ITEM_QTY) {
      return {
        ok: false,
        fields: { items: `«${product.name}»: количество должно быть от 1 до ${MAX_ITEM_QTY} шт.` },
      };
    }
    const colorwayIdRaw = typeof raw.colorwayId === 'string' ? raw.colorwayId.trim() : undefined;
    const colorwayId = product.colorways.some((c) => c.id === colorwayIdRaw) ? colorwayIdRaw : product.colorways[0]?.id;
    const bundle = typeof raw.bundle === 'string' && raw.bundle.trim() ? raw.bundle.trim().slice(0, 140) : undefined;
    items.push({ slug, colorwayId, qty: clampQty(qty), bundle });
  }
  return { ok: true, value: items };
}

export function validatePromoCode(raw: unknown): ValidationResult<string | null> {
  if (raw === null || raw === undefined || raw === '') return { ok: true, value: null };
  if (typeof raw !== 'string') return { ok: false, fields: { promoCode: 'Промокод должен быть строкой.' } };
  const result = validatePromo(raw);
  if (!result.ok) return { ok: false, fields: { promoCode: result.error } };
  return { ok: true, value: result.promo.code };
}

export function validateCustomer(input: unknown): ValidationResult<CustomerInfo> {
  if (!isRecord(input)) return { ok: false, fields: { customer: 'Не переданы данные покупателя.' } };
  const fields: Record<string, string> = {};

  const name = asString(input.name, 80);
  if (name.length < 2) fields.name = 'Укажите имя — минимум 2 символа.';

  const phone = asString(input.phone, 24);
  const digits = phoneDigits(phone);
  if (digits.length < 10 || digits.length > 15) fields.phone = 'Введите телефон в формате +7 900 000-00-00.';

  const email = asString(input.email, 120);
  if (!EMAIL_RE.test(email)) fields.email = 'Проверьте адрес электронной почты.';

  const deliveryRaw = asString(input.deliveryMethod, 20) as DeliveryMethod;
  if (!DELIVERY_METHODS.includes(deliveryRaw)) fields.deliveryMethod = 'Выберите способ доставки.';

  const paymentRaw = asString(input.paymentMethod, 20) as PaymentMethod;
  if (!PAYMENT_METHODS.includes(paymentRaw)) fields.paymentMethod = 'Выберите способ оплаты.';

  const city = asString(input.city, 80);
  if (city.length < 2) fields.city = 'Укажите город.';

  let address = asString(input.address, 160);
  if (deliveryRaw === 'pickup') {
    address = 'Самовывоз со склада (демо)';
  } else if (address.length < 5) {
    fields.address = 'Укажите улицу, дом и квартиру или индекс и отделение (минимум 5 символов).';
  }

  const comment = asString(input.comment, 500);

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    value: {
      name,
      phone,
      email,
      city,
      address,
      comment: comment || undefined,
      deliveryMethod: deliveryRaw,
      paymentMethod: paymentRaw,
    },
  };
}

export interface ContactInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function validateContact(input: unknown): ValidationResult<ContactInput> {
  if (!isRecord(input)) return { ok: false, fields: { form: 'Не удалось прочитать сообщение.' } };
  const fields: Record<string, string> = {};
  const name = asString(input.name, 80);
  if (name.length < 2) fields.name = 'Укажите имя — минимум 2 символа.';
  const email = asString(input.email, 120);
  if (!EMAIL_RE.test(email)) fields.email = 'Проверьте адрес электронной почты.';
  const topic = asString(input.topic, 80) || CONTACT_TOPICS[0];
  if (topic.length < 2) fields.topic = 'Укажите тему обращения.';
  const message = asString(input.message, 3000);
  if (message.length < 15) fields.message = 'Опишите вопрос подробнее — минимум 15 символов.';
  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, value: { name, email, topic, message } };
}
