'use client';

import Link from 'next/link';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { getProductsBySlugs } from '@/lib/products';
import { formatPrice } from '@/lib/format';
import { useShopStore } from '@/lib/store/shop-store';
import { ProductCard } from '@/components/product/ProductCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';

export function FavoritesView() {
  const hydrated = useShopStore((s) => s.hydrated);
  const favorites = useShopStore((s) => s.favorites);
  const removeFavorite = useShopStore((s) => s.removeFavorite);
  const addToCart = useShopStore((s) => s.addToCart);
  const openCart = useShopStore((s) => s.openCart);

  const items = getProductsBySlugs(favorites);
  const total = items.reduce((sum, p) => sum + p.price, 0);

  const addAll = () => {
    let added = 0;
    for (const p of items) {
      if (addToCart(p.slug, { qty: 1, silent: true })) added += 1;
    }
    if (added === 0) return;
    toast.success(`В корзину добавлено: ${added}`, {
      description: `Сумма товаров — ${formatPrice(total)}. Количество можно изменить в корзине.`,
      action: { label: 'Открыть корзину', onClick: () => openCart() },
    });
    openCart();
  };

  const clearAll = () => {
    for (const p of items) removeFavorite(p.slug);
    toast('Избранное очищено', { description: 'Все позиции убраны из списка.' });
  };

  return (
    <>
      <section className="surface-deep relative overflow-hidden border-b border-fog/8">
        <div className="wrap relative pb-12 pt-[104px] sm:pb-16 sm:pt-[120px]">
          <Breadcrumbs items={[{ label: 'Избранное' }]} />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-mint/75">Личная подборка</p>
              <h1 className="display-1 mt-5 text-fog">
                Избранные <span className="text-signal">снасти</span>
              </h1>
              <p className="lead mt-5 max-w-[54ch] text-fog/65">
                Позиции, которые вы отметили сердцем. Список хранится в вашем браузере и доступен без входа в
                аккаунт.
              </p>
            </div>
            {hydrated && items.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button type="button" onClick={addAll} className="btn btn-primary">
                  <ShoppingBag size={16} aria-hidden="true" /> Добавить всё в корзину
                </button>
                <button type="button" onClick={clearAll} className="btn btn-ghost">
                  <Trash2 size={15} aria-hidden="true" /> Очистить
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="surface-fog min-h-[50vh]">
        <div className="wrap py-10 sm:py-14">
          {!hydrated ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton aspect-[4/5] rounded-[24px]" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-[30px] border border-ink/8 bg-white px-6 py-14 text-center sm:px-10">
              <div className="relative grid h-32 w-32 place-items-center rounded-full border border-ink/10">
                <SonarRings tone="ink" />
                <Heart size={32} className="relative text-ink/70" aria-hidden="true" />
              </div>
              <h2 className="mt-6 font-display text-[24px] tracking-[-0.035em] text-ink">В избранном пока пусто</h2>
              <p className="mt-2.5 max-w-[42ch] text-[14.5px] leading-relaxed text-ink/60">
                Нажмите на сердечко в карточке товара или на его странице — снасть появится здесь, а мы сохраним
                выбор, даже если вы закроете вкладку.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link href="/catalog" className="btn btn-primary">
                  Открыть каталог <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/selector" className="btn btn-ghost-ink">
                  Подобрать снасть
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13.5px] text-ink/60">
                  Сохранено позиций: <span className="font-bold text-ink">{items.length}</span> · сумма без скидок{' '}
                  <span className="mono font-semibold text-ink">{formatPrice(total)}</span>
                </p>
                <Link href="/compare" className="link-arrow text-[13.5px] text-ink">
                  Сравнить выбранное <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((p) => (
                  <ProductCard key={p.slug} product={p} sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, 50vw" />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
