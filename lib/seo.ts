export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://omut.example').replace(/\/+$/, '');

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export interface CrumbInput {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: CrumbInput[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ОМУТ',
  url: SITE_URL,
  logo: absoluteUrl('/icon.svg'),
  description:
    'Демонстрационный концепт-магазин рыболовных снастей: каталог, 3D-лаборатория, подбор комплекта и конфигуратор совместимости.',
  email: 'hello@omut.example',
  knowsAbout: ['Спиннинг', 'Фидер', 'Поплавочная ловля', 'Рыболовные снасти'],
};

export const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'ОМУТ',
  alternateName: 'OMUT',
  url: SITE_URL,
  inLanguage: 'ru-RU',
  description: 'Демонстрационный концепт-магазин рыболовных снастей «ОМУТ»: читай воду.',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}/catalog?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};
