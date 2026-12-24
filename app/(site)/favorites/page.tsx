import type { Metadata } from 'next';
import { FavoritesView } from '@/components/shop/FavoritesView';

export const metadata: Metadata = {
  title: 'Избранное',
  description:
    'Сохранённые снасти OMUT: добавьте понравившиеся товары в избранное и вернитесь к ним позже. Список хранится локально в браузере.',
  alternates: { canonical: '/favorites' },
};

export default function FavoritesPage() {
  return <FavoritesView />;
}
