import type { Metadata } from 'next';
import { SelectorWizard } from '@/components/selector/SelectorWizard';

export const metadata: Metadata = {
  title: 'Подбор снасти за 5 вопросов',
  description:
    'Подберите спиннинг, фидер или поплавочную снасть под рыбу, водоём, бюджет и приоритет. Алгоритм проверит совместимость удилища, катушки, шнура и приманки.',
  alternates: { canonical: '/selector' },
  openGraph: {
    url: '/selector',
    title: 'Подбор снасти за 5 вопросов — ОМУТ',
    description:
      'Пять вопросов о ловле — и до трёх совместимых комплектов в рамках бюджета. Подбор работает в браузере по демо-каталогу.',
  },
};

export default function SelectorPage() {
  return <SelectorWizard />;
}
