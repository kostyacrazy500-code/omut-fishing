'use client';

import Image from 'next/image';
import Link from 'next/link';
import { GitCompareArrows, Heart, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/lib/types';
import { cn, formatPrice } from '@/lib/format';
import { MAX_COMPARE } from '@/lib/commerce/pricing';
import { useShopStore } from '@/lib/store/shop-store';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list';
  dark?: boolean;
  priority?: boolean;
  className?: string;
  sizes?: string;
}

function useCardActions(product: Product) {
  const favorites = useShopStore((s) => s.favorites);
  const compare = useShopStore((s) => s.compare);
  const toggleFavorite = useShopStore((s) => s.toggleFavorite);
  const toggleCompare = useShopStore((s) => s.toggleCompare);
  const addToCart = useShopStore((s) => s.addToCart);
  const openCart = useShopStore((s) => s.openCart);
  const isFav = favorites.includes(product.slug);
  const inCompare = compare.includes(product.slug);

  const onFavorite = () => {
    const added = toggleFavorite(product.slug);
    if (added) toast.success('Добавлено в избранное', { description: product.name });
    else toast('Убрано из избранного', { description: product.name });
  };

  const onCompare = () => {
    const result = toggleCompare(product.slug);
    if (result === 'added') {
      toast.success('Добавлено к сравнению', {
        description: `${product.name} · ${useShopStore.getState().compare.length} из ${MAX_COMPARE}`,
      });
    } else if (result === 'limit') {
      toast.error(`В сравнении уже ${MAX_COMPARE} товара`, {
        description: 'Уберите одну позицию на странице сравнения, чтобы добавить новую.',
      });
    } else {
      toast('Убрано из сравнения', { description: product.name });
    }
  };

  const onQuickAdd = () => {
    addToCart(product.slug, { qty: 1 });
    toast.success('Добавлено в корзину', {
      description: `${product.name} · ${formatPrice(product.price)}`,
      action: { label: 'Открыть корзину', onClick: () => openCart() },
    });
  };

  return { isFav, inCompare, onFavorite, onCompare, onQuickAdd };
}

function Badges({ product }: { product: Product }) {
  if (!product.badges?.length) return null;
  return (
    <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
      {product.badges.includes('new') && <span className="tag tag-mint">Новинка</span>}
      {product.badges.includes('editor') && <span className="tag tag-signal">Выбор редакции</span>}
    </div>
  );
}

function Swatches({ product }: { product: Product }) {
  if (product.colorways.length < 1) return null;
  return (
    <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
      {product.colorways.slice(0, 4).map((c) => (
        <span
          key={c.id}
          title={c.name}
          className="h-3.5 w-3.5 rounded-full ring-1 ring-white/70 shadow-sm"
          style={{ background: c.swatch.length > 1 ? `linear-gradient(135deg, ${c.swatch.join(', ')})` : c.swatch[0] }}
        />
      ))}
    </div>
  );
}

export function ProductCard({
  product,
  variant = 'grid',
  dark = false,
  priority = false,
  className,
  sizes = '(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw',
}: ProductCardProps) {
  const { isFav, inCompare, onFavorite, onCompare, onQuickAdd } = useCardActions(product);
  const href = `/product/${product.slug}`;
  const imageA = product.images[0];
  const imageB = product.images[1] ?? product.images[0];

  if (variant === 'list') {
    return (
      <article className={cn('product-row', dark && 'bg-pine border-fog/10 text-fog', className)}>
        <Link
          href={href}
          className="relative block aspect-[4/5] overflow-hidden rounded-[18px] bg-[#0d2621]"
          aria-label={product.name}
        >
          <Image
            src={imageA}
            alt={`${product.name} — упаковочный рендер`}
            fill
            sizes="200px"
            className="object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
          />
          <Badges product={product} />
        </Link>
        <div className="flex min-w-0 flex-col gap-2 py-1 pr-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={cn('font-mono text-[10px] uppercase tracking-[0.16em]', dark ? 'text-mint/70' : 'text-ink/50')}>
                {product.brand} · {product.typeLabel}
              </p>
              <h3 className="mt-1.5 font-display text-[16px] leading-[1.15] tracking-[-0.03em] sm:text-[18px]">
                <Link href={href} className="transition-colors hover:text-signal">
                  {product.name}
                </Link>
              </h3>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={onFavorite}
                aria-pressed={isFav}
                aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
                className={cn('icon-btn h-9 w-9', dark && 'icon-btn-dark')}
                data-active={isFav}
              >
                <Heart size={15} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onCompare}
                aria-pressed={inCompare}
                aria-label={inCompare ? 'Убрать из сравнения' : 'Добавить к сравнению'}
                className={cn('icon-btn h-9 w-9', dark && 'icon-btn-dark')}
                data-active={inCompare}
              >
                <GitCompareArrows size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className={cn('hidden text-[13.5px] leading-relaxed sm:line-clamp-2', dark ? 'text-fog/65' : 'text-ink/64')}>
            {product.shortDescription}
          </p>
          <div className="hidden flex-wrap gap-1.5 md:flex">
            {product.keySpecs.slice(0, 3).map((s) => (
              <span
                key={s.label}
                className={cn(
                  'rounded-full px-2.5 py-1 font-mono text-[10.5px]',
                  dark ? 'bg-fog/8 text-fog/75' : 'bg-ink/5 text-ink/70',
                )}
              >
                {s.label}: {s.value}
              </span>
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between gap-3 pt-2">
            <span className="font-display text-[18px] font-semibold tracking-[-0.04em]">{formatPrice(product.price)}</span>
            <button type="button" onClick={onQuickAdd} className="btn btn-primary btn-sm">
              <Plus size={15} aria-hidden="true" /> В корзину
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn('product-card', dark && 'product-card-dark', className)}>
      <div className="relative">
        <Link href={href} className="product-card-media block" aria-label={`${product.name} — открыть карточку`}>
          <Image
            src={imageA}
            alt={`${product.name} — 3D-рендер, ракурс A`}
            fill
            priority={priority}
            sizes={sizes}
            className="media-a object-cover"
          />
          <Image
            src={imageB}
            alt=""
            aria-hidden="true"
            fill
            sizes={sizes}
            className="media-b object-cover"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60" />
        </Link>
        <Badges product={product} />
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={onFavorite}
            aria-pressed={isFav}
            aria-label={isFav ? `Убрать ${product.name} из избранного` : `Добавить ${product.name} в избранное`}
            className="card-action"
            data-active={isFav}
          >
            <Heart size={15} fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onCompare}
            aria-pressed={inCompare}
            aria-label={inCompare ? `Убрать ${product.name} из сравнения` : `Добавить ${product.name} к сравнению`}
            className="card-action"
            data-active={inCompare}
          >
            <GitCompareArrows size={15} aria-hidden="true" />
          </button>
        </div>
        <Swatches product={product} />
      </div>
      <div className="product-card-body">
        <p className={cn('font-mono text-[10px] uppercase tracking-[0.16em]', dark ? 'text-mint/65' : 'text-ink/48')}>
          {product.brand} · {product.typeLabel}
        </p>
        <h3 className="font-display text-[15.5px] leading-[1.2] tracking-[-0.03em]">
          <Link href={href} className="transition-colors hover:text-signal">
            {product.name}
          </Link>
        </h3>
        <p className={cn('text-[12.5px] leading-snug', dark ? 'text-fog/58' : 'text-ink/58')}>
          {product.keySpecs.slice(0, 2).map((s) => s.value).join(' · ')}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <span className="font-display text-[16.5px] font-semibold tracking-[-0.04em]">{formatPrice(product.price)}</span>
          <button
            type="button"
            onClick={onQuickAdd}
            className="add-fab"
            aria-label={`Добавить ${product.name} в корзину`}
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
