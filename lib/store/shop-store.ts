'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartItem, KitRole } from '@/lib/types';
import type { ConfigSelection } from '@/lib/configurator';
import { DEFAULT_CONFIG } from '@/lib/configurator';
import { DEFAULT_SELECTOR_ANSWERS, type SelectorAnswers } from '@/lib/selector';
import { MAX_COMPARE, clampQty } from '@/lib/commerce/pricing';
import { getProduct } from '@/lib/products';

export interface LocalReview {
  id: string;
  productSlug: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface AddToCartOptions {
  qty?: number;
  colorwayId?: string;
  bundle?: string;
  silent?: boolean;
}

interface PersistedShopState {
  cart: CartItem[];
  favorites: string[];
  compare: string[];
  promo: string | null;
  recentlyViewed: string[];
  config: ConfigSelection;
  selectorAnswers: SelectorAnswers;
  reviews: LocalReview[];
}

interface UiState {
  hydrated: boolean;
  cartOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  lastAdded: { slug: string; colorwayId?: string; at: number } | null;
}

interface ShopActions {
  setHydrated: (value: boolean) => void;
  addToCart: (slug: string, options?: AddToCartOptions) => boolean;
  addBundle: (items: Array<{ slug: string; role?: KitRole; qty?: number }>, bundle: string, title: string) => number;
  removeFromCart: (slug: string, colorwayId?: string, bundle?: string) => void;
  updateQty: (slug: string, qty: number, colorwayId?: string, bundle?: string) => void;
  clearCart: () => void;
  toggleFavorite: (slug: string) => boolean;
  removeFavorite: (slug: string) => void;
  toggleCompare: (slug: string) => 'added' | 'removed' | 'limit';
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  setPromo: (code: string | null) => void;
  addRecentlyViewed: (slug: string) => void;
  clearRecentlyViewed: () => void;
  setConfig: (patch: Partial<ConfigSelection>) => void;
  resetConfig: () => void;
  setSelectorAnswers: (patch: Partial<SelectorAnswers>) => void;
  resetSelector: () => void;
  addReview: (input: { productSlug: string; author: string; rating: number; text: string }) => LocalReview;
  removeReview: (id: string) => void;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setMenuOpen: (open: boolean) => void;
}

export type ShopStore = PersistedShopState & UiState & ShopActions;

function normalizeColorway(slug: string, colorwayId?: string): string | undefined {
  const product = getProduct(slug);
  if (!product) return colorwayId;
  if (colorwayId && product.colorways.some((c) => c.id === colorwayId)) return colorwayId;
  return product.colorways[0]?.id;
}

function sameLine(item: CartItem, slug: string, colorwayId?: string, bundle?: string): boolean {
  return item.slug === slug && item.colorwayId === colorwayId && (item.bundle ?? '') === (bundle ?? '');
}

const initialPersisted: PersistedShopState = {
  cart: [],
  favorites: [],
  compare: [],
  promo: null,
  recentlyViewed: [],
  config: { ...DEFAULT_CONFIG },
  selectorAnswers: { ...DEFAULT_SELECTOR_ANSWERS },
  reviews: [],
};

export const useShopStore = create<ShopStore>()(
  persist(
    (set, get) => ({
      ...initialPersisted,
      hydrated: false,
      cartOpen: false,
      searchOpen: false,
      menuOpen: false,
      lastAdded: null,

      setHydrated: (value) => set({ hydrated: value }),

      addToCart: (slug, options = {}) => {
        const product = getProduct(slug);
        if (!product) return false;
        const colorwayId = normalizeColorway(slug, options.colorwayId);
        const qty = clampQty(options.qty ?? 1);
        const bundle = options.bundle;
        const cart = [...get().cart];
        const existing = cart.findIndex((item) => sameLine(item, slug, colorwayId, bundle));
        if (existing >= 0) {
          cart[existing] = { ...cart[existing], qty: clampQty(cart[existing].qty + qty) };
        } else {
          cart.push({ slug, colorwayId, qty, bundle });
        }
        set({
          cart,
          lastAdded: options.silent ? get().lastAdded : { slug, colorwayId, at: Date.now() },
        });
        return true;
      },

      addBundle: (items, bundle, title) => {
        const cart = [...get().cart];
        let added = 0;
        for (const item of items) {
          const product = getProduct(item.slug);
          if (!product) continue;
          const colorwayId = product.colorways[0]?.id;
          const qty = clampQty(item.qty ?? 1);
          const label = `${bundle} · ${title}`;
          const existing = cart.findIndex((line) => sameLine(line, item.slug, colorwayId, label));
          if (existing >= 0) {
            cart[existing] = { ...cart[existing], qty: clampQty(cart[existing].qty + qty) };
          } else {
            cart.push({ slug: item.slug, colorwayId, qty, bundle: label });
          }
          added += qty;
        }
        if (added > 0) {
          const first = items[0]?.slug ?? '';
          set({
            cart,
            lastAdded: { slug: first, at: Date.now() },
          });
        }
        return added;
      },

      removeFromCart: (slug, colorwayId, bundle) =>
        set({ cart: get().cart.filter((item) => !sameLine(item, slug, colorwayId, bundle)) }),

      updateQty: (slug, qty, colorwayId, bundle) => {
        if (qty <= 0) {
          set({ cart: get().cart.filter((item) => !sameLine(item, slug, colorwayId, bundle)) });
          return;
        }
        set({
          cart: get().cart.map((item) => (sameLine(item, slug, colorwayId, bundle) ? { ...item, qty: clampQty(qty) } : item)),
        });
      },

      clearCart: () => set({ cart: [], promo: null }),

      toggleFavorite: (slug) => {
        if (!getProduct(slug)) return false;
        const exists = get().favorites.includes(slug);
        set({ favorites: exists ? get().favorites.filter((s) => s !== slug) : [slug, ...get().favorites] });
        return !exists;
      },

      removeFavorite: (slug) => set({ favorites: get().favorites.filter((s) => s !== slug) }),

      toggleCompare: (slug) => {
        if (!getProduct(slug)) return 'removed';
        const current = get().compare;
        if (current.includes(slug)) {
          set({ compare: current.filter((s) => s !== slug) });
          return 'removed';
        }
        if (current.length >= MAX_COMPARE) return 'limit';
        set({ compare: [...current, slug] });
        return 'added';
      },

      removeCompare: (slug) => set({ compare: get().compare.filter((s) => s !== slug) }),
      clearCompare: () => set({ compare: [] }),

      setPromo: (code) => set({ promo: code }),

      addRecentlyViewed: (slug) => {
        if (!getProduct(slug)) return;
        set({ recentlyViewed: [slug, ...get().recentlyViewed.filter((s) => s !== slug)].slice(0, 8) });
      },
      clearRecentlyViewed: () => set({ recentlyViewed: [] }),

      setConfig: (patch) => set({ config: { ...get().config, ...patch } }),
      resetConfig: () => set({ config: { ...DEFAULT_CONFIG } }),

      setSelectorAnswers: (patch) => set({ selectorAnswers: { ...get().selectorAnswers, ...patch } }),
      resetSelector: () => set({ selectorAnswers: { ...DEFAULT_SELECTOR_ANSWERS } }),

      addReview: (input) => {
        const review: LocalReview = {
          id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
          productSlug: input.productSlug,
          author: input.author.trim().slice(0, 60),
          rating: Math.max(1, Math.min(5, Math.round(input.rating))),
          text: input.text.trim().slice(0, 1200),
          createdAt: new Date().toISOString(),
        };
        set({ reviews: [review, ...get().reviews] });
        return review;
      },
      removeReview: (id) => set({ reviews: get().reviews.filter((r) => r.id !== id) }),

      openCart: () => set({ cartOpen: true, menuOpen: false, searchOpen: false }),
      closeCart: () => set({ cartOpen: false }),
      openSearch: () => set({ searchOpen: true, menuOpen: false, cartOpen: false }),
      closeSearch: () => set({ searchOpen: false }),
      setMenuOpen: (open) => set({ menuOpen: open }),
    }),
    {
      name: 'omut-shop-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        cart: state.cart,
        favorites: state.favorites,
        compare: state.compare,
        promo: state.promo,
        recentlyViewed: state.recentlyViewed,
        config: state.config,
        selectorAnswers: state.selectorAnswers,
        reviews: state.reviews,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
