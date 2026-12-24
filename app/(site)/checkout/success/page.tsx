import { Suspense } from 'react';
import type { Metadata } from 'next';
import { OrderSuccess } from '@/components/shop/OrderSuccess';

export const metadata: Metadata = {
  title: 'Заказ оформлен',
  description: 'Подтверждение демонстрационного заказа OMUT: состав, сумма и номер заказа.',
  alternates: { canonical: '/checkout/success' },
  robots: { index: false, follow: false },
};

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-fog flex min-h-[70vh] items-center justify-center pt-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45" role="status">
            Загружаем подтверждение…
          </p>
        </div>
      }
    >
      <OrderSuccess />
    </Suspense>
  );
}
