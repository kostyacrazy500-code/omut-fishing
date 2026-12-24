import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Crosshair,
  Home,
  Search,
  SlidersHorizontal,
  Waves,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { SearchDialog } from '@/components/layout/SearchDialog';
import { ContourLines, SonarRings } from '@/components/ui/Decor';
import { collections } from '@/lib/collections';

const ROUTES = [
  {
    href: '/catalog',
    icon: Search,
    title: 'Каталог с фильтрами',
    text: '41 демо-товар: удилища, катушки, приманки, лески и оснастки.',
  },
  {
    href: '/selector',
    icon: Compass,
    title: 'Подбор снасти за 5 вопросов',
    text: 'Способ ловли, рыба, водоём, бюджет и приоритет — до трёх комплектов.',
  },
  {
    href: '/configurator',
    icon: SlidersHorizontal,
    title: 'Конфигуратор спиннинга',
    text: 'Совместимость удилища, катушки, шнура и приманки с 3D-превью.',
  },
  {
    href: '/journal',
    icon: BookOpen,
    title: 'Журнал о ловле',
    text: '4 статьи о технике ловли и уходе за снастями.',
  },
];

export default function NotFound() {
  return (
    <div id="top">
      <Header />
      <main id="main">
        <section className="surface-deep relative isolate flex min-h-[calc(100svh-72px)] items-center overflow-hidden">
          <ContourLines tone="light" className="opacity-60" />
          <div
            className="pointer-events-none absolute -left-48 top-1/2 h-[560px] w-[560px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,90,42,0.16)_0%,rgba(255,90,42,0)_66%)]"
            aria-hidden="true"
          />
          <SonarRings
            className="left-[-40px] top-1/2 hidden h-[420px] w-[420px] -translate-y-1/2 opacity-70 lg:block"
            tone="mint"
            count={4}
          />

          <div className="wrap relative py-16 pt-[104px] sm:py-20 sm:pt-[120px]">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="lg:col-span-7">
                <p className="eyebrow text-mint/80">
                  <Crosshair size={13} aria-hidden="true" /> Ошибка 404 · координаты потеряны
                </p>

                <p
                  className="mt-6 select-none font-display text-[clamp(6.5rem,20vw,14rem)] font-bold leading-[0.78] tracking-[-0.08em]"
                  aria-hidden="true"
                >
                  <span className="text-outline">40</span>
                  <span className="text-signal">4</span>
                </p>

                <h1 className="display-2 mt-7 max-w-[15ch] text-fog">
                  На этой глубине ничего нет
                </h1>
                <p className="lead mt-5 max-w-[52ch] text-fog/65">
                  Страница не найдена: возможно, адрес изменился, в ссылке опечатка или эхолот просто показал
                  пустоту. Проверьте координаты или начните с одного из проверенных маршрутов ниже.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/" className="btn btn-primary btn-lg">
                    <Home size={17} aria-hidden="true" /> На главную
                  </Link>
                  <Link href="/catalog" className="btn btn-ghost btn-lg">
                    Открыть каталог <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-9">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-fog/40">
                    Или перейдите в раздел
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {collections.map((c) => (
                      <Link key={c.slug} href={`/${c.slug}`} className="chip chip-dark">
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-[28px] border border-fog/10 bg-abyss/60 p-5 backdrop-blur-sm sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint/75">
                      <Waves size={13} className="mr-1.5 inline" aria-hidden="true" />
                      Проверенные маршруты
                    </p>
                    <span className="tag tag-outline-light">вместо 404</span>
                  </div>

                  <ul className="mt-4 divide-y divide-fog/8">
                    {ROUTES.map((route) => {
                      const Icon = route.icon;
                      return (
                        <li key={route.href}>
                          <Link
                            href={route.href}
                            className="group flex items-start gap-4 py-4 transition-colors first:pt-2 last:pb-1"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-fog/10 bg-fog/[0.05] text-mint transition-colors duration-300 group-hover:border-mint/40 group-hover:bg-mint/10">
                              <Icon size={17} aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-3 font-display text-[15.5px] leading-tight tracking-[-0.03em] text-fog">
                                {route.title}
                                <ArrowRight
                                  size={15}
                                  className="shrink-0 text-fog/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-signal"
                                  aria-hidden="true"
                                />
                              </span>
                              <span className="mt-1 block text-[12.5px] leading-relaxed text-fog/50">
                                {route.text}
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <p className="mt-4 flex items-start gap-2 border-t border-fog/10 pt-4 text-[12px] leading-relaxed text-fog/45">
                    <Search size={13} className="mt-0.5 shrink-0 text-mint" aria-hidden="true" />
                    Нужен конкретный товар? Нажмите «/» или Ctrl/⌘ + K — откроется поиск по каталогу.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
      <SearchDialog />
    </div>
  );
}
