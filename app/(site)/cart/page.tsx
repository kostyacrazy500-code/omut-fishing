import type { Metadata } from 'next';
import { CartView } from '@/components/shop/CartView';

export const metadata: Metadata = {
  title: 'Корзина',
  description:
    'Корзина OMUT: измените количество, примените демо-промокод OMUT10 или ЧИТАЙВОДУ и перейдите к оформлению заказа.',
  alternates: { canonical: '/cart' },
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartView />;
}
