'use client';

import { useEffect } from 'react';
import { useShopStore } from '@/lib/store/shop-store';

/** Rehydrates persisted shop state from localStorage after mount (store uses skipHydration). */
export function StoreHydrator() {
  useEffect(() => {
    const result = useShopStore.persist.rehydrate();
    Promise.resolve(result)
      .catch(() => undefined)
      .finally(() => {
        if (!useShopStore.getState().hydrated) useShopStore.getState().setHydrated(true);
      });
  }, []);
  return null;
}
