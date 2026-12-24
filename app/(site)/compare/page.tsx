import type { Metadata } from 'next';
import { CompareView } from '@/components/shop/CompareView';

export const metadata: Metadata = {
  title: 'Сравнение товаров',
  description:
    'Сравните до четырёх снастей OMUT рядом: характеристики, цена и ключевые особенности. Список сравнения хранится в вашем браузере.',
  alternates: { canonical: '/compare' },
};

export default function ComparePage() {
  return <CompareView />;
}
