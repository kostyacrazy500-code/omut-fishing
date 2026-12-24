import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ОМУТ — снасти, которые читают воду',
    short_name: 'ОМУТ',
    description:
      'Демонстрационный концепт-магазин рыболовных снастей: каталог, 3D-лаборатория, подбор комплекта и конфигуратор совместимости.',
    lang: 'ru',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#05110f',
    theme_color: '#05110f',
    categories: ['shopping', 'sports', 'lifestyle'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
