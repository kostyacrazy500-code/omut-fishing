import type { Metadata } from 'next';
import { Configurator } from '@/components/configurator/Configurator';

export const metadata: Metadata = {
  title: 'Конфигуратор спиннинга — совместимость и 3D',
  description:
    'Соберите спиннинг из удилища, катушки, шнура и приманки: алгоритм проверит совместимость по тесту и фрикциону, оценит баланс и покажет выбранную роль в 3D.',
  alternates: { canonical: '/configurator' },
  openGraph: {
    url: '/configurator',
    title: 'Конфигуратор спиннинга — ОМУТ',
    description:
      'Лаборатория совместимости: четыре роли, пять правил проверки, оценка баланса и live 3D-модель выбранного элемента.',
  },
};

export default function ConfiguratorPage() {
  return <Configurator />;
}
