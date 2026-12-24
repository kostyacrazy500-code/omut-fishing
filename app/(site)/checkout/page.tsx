import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/shop/CheckoutForm';

export const metadata: Metadata = {
  title: 'Оформление заказа',
  description: 'Оформление демо-заказа OMUT без регистрации: контакты, доставка, оплата в демо-режиме без списания.',
  alternates: { canonical: '/checkout' },
  robots: { index: false, follow: true },
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
