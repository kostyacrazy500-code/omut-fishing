'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpRight, History, Trash2 } from 'lucide-react';
import { getProductsBySlugs } from '@/lib/products';
import { useShopStore } from '@/lib/store/shop-store';
import { ProductCard } from '@/components/product/ProductCard';

/**
 * Запоминает просмотренный товар в localStorage и показывает недавние просмотры
 * (без текущей позиции). Полностью клиентский — до гидрации ничего не рендерит.
 */
export function RecentlyViewed({ currentSlug, limit = 4 }: { currentSlug: string; limit?: number }) {
  const hydrated = useShopStore((s) => s.hydrated);
  const recentlyViewed = useShopStore((s) => s.recentlyViewed);
  const addRecentlyViewed = useShopStore((s) => s.addRecentlyViewed);
  const clearRecentlyViewed = useShopStore((s) => s.clearRecentlyViewed);

  useEffect(() => {
    addRecentlyViewed(currentSlug);
  }, [currentSlug, addRecentlyViewed]);

  const items = useMemo(
    () => getProductsBySlugs(recentlyViewed.filter((slug) => slug !== currentSlug)).slice(0, limit),
    [recentlyViewed, currentSlug, limit],
  );

  if (!hydrated || items.length === 0) return null;

  return (
    <section className="surface-fog border-t border-ink/8">
      <div className="wrap py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-ink/50">
              <History size={13} aria-hidden="true" /> Недавно смотрели
            </p>
            <h2 className="display-2 mt-4 text-ink">Вы уже присматривались</h2>
            <p className="mt-3 max-w-[58ch] text-[14px] leading-relaxed text-ink/58">
              История просмотров хранится только в вашем браузере — её можно очистить в любой момент.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                clearRecentlyViewed();
              }}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink/55 transition-colors hover:text-signal-dark"
            >
              <Trash2 size={14} aria-hidden="true" /> Очистить историю
            </button>
            <Link href="/catalog" className="link-arrow text-ink">
              В каталог <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} sizes="(min-width: 1024px) 25vw, 50vw" />
          ))}
        </div>
      </div>
    </section>
  );
}
