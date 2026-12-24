import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { StoreHydrator } from '@/components/layout/StoreHydrator';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { ToastProvider } from '@/components/layout/ToastProvider';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://omut.example';
const description =
  'ОМУТ — демонстрационный концепт-магазин рыболовных снастей: спиннинг, фидер и поплавочная ловля, 3D-лаборатория, подбор комплекта за 5 вопросов и конфигуратор спиннинга.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ОМУТ — снасти, которые читают воду',
    template: '%s — ОМУТ',
  },
  description,
  applicationName: 'ОМУТ',
  keywords: [
    'рыболовные снасти',
    'спиннинг',
    'фидер',
    'поплавочная ловля',
    'воблеры',
    'катушки',
    'подбор снастей',
    '3D-конфигуратор',
    'OMUT',
  ],
  authors: [{ name: 'OMUT — концепт-проект' }],
  creator: 'OMUT',
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: '/',
    siteName: 'ОМУТ',
    title: 'ОМУТ — снасти, которые читают воду',
    description,
    images: [
      {
        url: '/images/hero/hero-lake.jpg',
        width: 1800,
        height: 1204,
        alt: 'Туманное озеро на рассвете — обложка концепт-проекта ОМУТ',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ОМУТ — снасти, которые читают воду',
    description,
    images: ['/images/hero/hero-lake.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
};

export const viewport: Viewport = {
  themeColor: '#05110f',
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <a href="#main" className="skip-link">
          Перейти к содержанию
        </a>
        <StoreHydrator />
        <SmoothScroll />
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
