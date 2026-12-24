'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Anchor,
  ArrowUpRight,
  ChevronDown,
  Crosshair,
  GitCompareArrows,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Waves,
  X,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useShopStore } from '@/lib/store/shop-store';
import { collections } from '@/lib/collections';
import { catalogStats, getProductsByCollection, getProduct } from '@/lib/products';
import { formatPrice, cn, pluralize } from '@/lib/format';

const METHOD_ICONS: Record<string, typeof Waves> = {
  spinning: Waves,
  feeder: Anchor,
  float: Crosshair,
};

const TOP_LINKS = [
  { href: '/spinning', label: 'Спиннинг' },
  { href: '/feeder', label: 'Фидер' },
  { href: '/float', label: 'Поплавок' },
  { href: '/selector', label: 'Подбор' },
  { href: '/configurator', label: 'Конфигуратор' },
  { href: '/journal', label: 'Журнал' },
];

const methodCollections = collections.filter((c) => c.kind === 'method');
const categoryCollections = collections.filter((c) => c.kind === 'category');

function isActive(pathname: string, href: string): boolean {
  if (href === '/catalog') {
    return pathname === '/catalog' || categoryCollections.some((c) => pathname.startsWith(`/${c.slug}`));
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const catalogWrapRef = useRef<HTMLDivElement>(null);

  const favoritesCount = useShopStore((s) => s.favorites.length);
  const compareCount = useShopStore((s) => s.compare.length);
  const cartCount = useShopStore((s) => s.cart.reduce((n, item) => n + item.qty, 0));
  const openCart = useShopStore((s) => s.openCart);
  const openSearch = useShopStore((s) => s.openSearch);
  const menuOpen = useShopStore((s) => s.menuOpen);
  const setMenuOpen = useShopStore((s) => s.setMenuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    const close = () => {
      setCatalogOpen(false);
      setMenuOpen(false);
    };
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, [setMenuOpen]);

  useEffect(() => {
    if (!catalogOpen) return;
    const onDown = (e: MouseEvent) => {
      if (catalogWrapRef.current && !catalogWrapRef.current.contains(e.target as Node)) setCatalogOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCatalogOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [catalogOpen]);

  const featured = getProduct('shad-pulse-90sp')!;
  const solid = pathname !== '/' || scrolled;
  const closeAll = () => {
    setCatalogOpen(false);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="site-header" data-scrolled={scrolled ? 'true' : 'false'} data-solid={solid ? 'true' : 'false'}>
        <div className="wrap">
          <div ref={catalogWrapRef} className="relative flex h-[72px] items-center gap-3">
            <Link href="/" aria-label="ОМУТ — на главную" className="shrink-0 text-fog" onClick={closeAll}>
              <Logo />
            </Link>

            <nav aria-label="Основная навигация" className="ml-3 hidden items-center gap-0.5 xl:flex">
              <button
                type="button"
                className="nav-link"
                aria-expanded={catalogOpen}
                aria-controls="mega-catalog"
                aria-haspopup="true"
                data-active={isActive(pathname, '/catalog') ? 'true' : 'false'}
                onClick={() => setCatalogOpen((v) => !v)}
              >
                Каталог
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={cn('transition-transform duration-300', catalogOpen && 'rotate-180')}
                />
              </button>
              {TOP_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="nav-link"
                  data-active={isActive(pathname, link.href) ? 'true' : 'false'}
                  aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                  onClick={closeAll}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={openSearch}
                aria-label="Поиск по сайту"
                className="flex h-10 items-center gap-2 rounded-full px-2.5 text-fog/80 transition-colors hover:bg-fog/8 hover:text-fog sm:px-3"
              >
                <Search size={18} aria-hidden="true" />
                <span className="hidden text-[13px] font-semibold lg:inline">Поиск</span>
                <kbd className="hidden rounded-md border border-fog/15 bg-fog/6 px-1.5 py-0.5 font-mono text-[10px] text-fog/55 lg:inline">
                  Ctrl K
                </kbd>
              </button>

              <Link
                href="/compare"
                aria-label={`Сравнение: ${compareCount} из 4`}
                className="relative hidden h-10 w-10 place-items-center rounded-full text-fog/80 transition-colors hover:bg-fog/8 hover:text-fog sm:grid"
              >
                <GitCompareArrows size={18} aria-hidden="true" />
                {compareCount > 0 && <span className="header-count">{compareCount}</span>}
              </Link>

              <Link
                href="/favorites"
                aria-label={`Избранное: ${favoritesCount}`}
                className="relative hidden h-10 w-10 place-items-center rounded-full text-fog/80 transition-colors hover:bg-fog/8 hover:text-fog sm:grid"
              >
                <Heart size={18} aria-hidden="true" />
                {favoritesCount > 0 && <span className="header-count">{favoritesCount}</span>}
              </Link>

              <button
                type="button"
                onClick={openCart}
                aria-label={`Открыть корзину: ${cartCount}`}
                className="relative grid h-10 w-10 place-items-center rounded-full text-fog transition-colors hover:bg-fog/8"
              >
                <ShoppingBag size={19} aria-hidden="true" />
                {cartCount > 0 && <span className="header-count">{cartCount}</span>}
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="ml-0.5 grid h-10 w-10 place-items-center rounded-full border border-fog/15 text-fog transition-colors hover:bg-fog/8 xl:hidden"
              >
                {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
              </button>
            </div>

            <AnimatePresence>
              {catalogOpen && (
                <motion.div
                  id="mega-catalog"
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.99 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-1/2 top-full z-50 hidden w-[min(1140px,calc(100vw-40px))] -translate-x-1/2 pt-2 xl:block"
                >
                  <div className="mega-panel grid grid-cols-12">
                    <div className="col-span-8 p-6">
                      <div className="flex items-center justify-between">
                        <p className="eyebrow text-mint/70">Каталог</p>
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog/45">
                          {pluralize(catalogStats.total, 'позиция', 'позиции', 'позиций')} · {catalogStats.brands} бренда · демо-данные
                        </span>
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-1">
                        <p className="col-span-1 mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-fog/40">
                          Направления ловли
                        </p>
                        <p className="col-span-1 mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-fog/40">
                          Категории снастей
                        </p>
                        <div className="flex flex-col gap-1">
                          {methodCollections.map((c) => {
                            const Icon = METHOD_ICONS[c.slug] ?? Waves;
                            return (
                              <Link key={c.slug} href={`/${c.slug}`} className="mega-link group" onClick={closeAll}>
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint">
                                  <Icon size={18} aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-display text-[14px] tracking-[-0.02em]">{c.name}</span>
                                  <span className="block truncate text-[12px] text-fog/50">{c.bullets[0]}</span>
                                </span>
                                <span className="font-mono text-[10.5px] text-fog/40">
                                  {getProductsByCollection(c.slug).length}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                        <div className="flex flex-col">
                          {categoryCollections.map((c) => (
                            <Link
                              key={c.slug}
                              href={`/${c.slug}`}
                              className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-semibold text-fog/85 transition-colors hover:bg-fog/6 hover:text-fog"
                              onClick={closeAll}
                            >
                              <span>{c.name}</span>
                              <span className="flex items-center gap-2 font-mono text-[10.5px] text-fog/40">
                                {getProductsByCollection(c.slug).length}
                                <ArrowUpRight
                                  size={14}
                                  aria-hidden="true"
                                  className="opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                                />
                              </span>
                            </Link>
                          ))}
                          <Link
                            href="/catalog"
                            className="mt-2 inline-flex items-center gap-2 px-3 text-[12.5px] font-semibold text-mint transition-colors hover:text-fog"
                            onClick={closeAll}
                          >
                            Весь каталог <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                    <div className="col-span-4 flex flex-col gap-3 border-l border-fog/8 bg-fog/[0.03] p-5">
                      <Link
                        href={`/product/${featured.slug}`}
                        className="group flex items-center gap-3 rounded-2xl border border-fog/8 bg-abyss/50 p-3 transition-colors hover:border-fog/20"
                        onClick={closeAll}
                      >
                        <span className="relative h-[84px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-[#0d2621]">
                          <Image
                            src={featured.images[0]}
                            alt=""
                            fill
                            sizes="70px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="tag tag-signal mb-1.5">Выбор редакции</span>
                          <span className="block truncate font-display text-[14px] tracking-[-0.02em]">
                            {featured.name}
                          </span>
                          <span className="mt-1 block font-mono text-[11.5px] text-mint">
                            {formatPrice(featured.price)}
                          </span>
                        </span>
                      </Link>
                      <Link
                        href="/selector"
                        className="group relative flex-1 overflow-hidden rounded-2xl bg-signal p-4 text-white transition-colors hover:bg-[#ff6b3e]"
                        onClick={closeAll}
                      >
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">
                          Не знаете, что выбрать?
                        </span>
                        <span className="mt-1.5 block font-display text-[17px] leading-tight tracking-[-0.03em]">
                          Подбор снасти за 5 вопросов
                        </span>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold">
                          Собрать комплект <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                        <span className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full border border-white/25" />
                        <span className="pointer-events-none absolute -right-2 -top-2 h-16 w-16 rounded-full border border-white/20" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mobile-menu fixed inset-x-0 bottom-0 top-[72px] z-50 overflow-y-auto xl:hidden"
            data-lenis-prevent
          >
            <div className="wrap flex min-h-full flex-col pb-10 pt-6">
              <nav aria-label="Мобильная навигация" className="flex flex-col">
                <Link
                  href="/catalog"
                  className="flex items-center justify-between border-b border-fog/10 py-4 font-display text-[26px] tracking-[-0.04em]"
                  onClick={closeAll}
                >
                  Каталог <span className="font-mono text-[11px] text-mint">{catalogStats.total}</span>
                </Link>
                {methodCollections.map((c, i) => (
                  <Link
                    key={c.slug}
                    href={`/${c.slug}`}
                    className="flex items-center justify-between border-b border-fog/10 py-4 font-display text-[26px] tracking-[-0.04em]"
                    onClick={closeAll}
                  >
                    {c.name}
                    <span className="font-mono text-[11px] text-fog/35">0{i + 1}</span>
                  </Link>
                ))}
                {TOP_LINKS.slice(3).map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="flex items-center justify-between border-b border-fog/10 py-4 font-display text-[26px] tracking-[-0.04em]"
                    onClick={closeAll}
                  >
                    {l.label}
                    <ArrowUpRight size={20} className="text-mint" aria-hidden="true" />
                  </Link>
                ))}
              </nav>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                {categoryCollections.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/${c.slug}`}
                    className="rounded-2xl border border-fog/10 bg-fog/[0.04] px-4 py-3 text-[13.5px] font-semibold"
                    onClick={closeAll}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5">
                <Link
                  href="/favorites"
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-fog/10 py-3 text-[12px] font-semibold"
                  onClick={closeAll}
                >
                  <Heart size={17} aria-hidden="true" /> Избранное{favoritesCount > 0 ? ` · ${favoritesCount}` : ''}
                </Link>
                <Link
                  href="/compare"
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-fog/10 py-3 text-[12px] font-semibold"
                  onClick={closeAll}
                >
                  <GitCompareArrows size={17} aria-hidden="true" /> Сравнение{compareCount > 0 ? ` · ${compareCount}` : ''}
                </Link>
                <Link
                  href="/about"
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-fog/10 py-3 text-[12px] font-semibold"
                  onClick={closeAll}
                >
                  <Waves size={17} aria-hidden="true" /> О проекте
                </Link>
              </div>

              <div className="mt-auto pt-8">
                <Link href="/selector" className="btn btn-primary btn-lg w-full" onClick={closeAll}>
                  Подобрать снасть <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-fog/40">
                  Демо-проект · цены и бренды тестовые
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
