'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, BookOpen, CornerDownLeft, Layers, Search, X } from 'lucide-react';
import { POPULAR_QUERIES, searchSite, type SearchResult } from '@/lib/search';
import { formatPrice } from '@/lib/format';
import { useShopStore } from '@/lib/store/shop-store';

const TYPE_LABEL: Record<SearchResult['type'], string> = {
  product: 'Товар',
  article: 'Статья',
  collection: 'Раздел',
};

const TYPE_ICON = {
  product: Layers,
  article: BookOpen,
  collection: ArrowUpRight,
} as const;

export function SearchDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const open = useShopStore((s) => s.searchOpen);
  const openSearch = useShopStore((s) => s.openSearch);
  const closeSearch = useShopStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => searchSite(query, 14), [query]);

  const updateQuery = (value: string) => {
    setQuery(value);
    setActive(0);
  };

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 60);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    closeSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const go = useCallback(
    (href: string) => {
      closeSearch();
      router.push(href);
    },
    [closeSearch, router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !useShopStore.getState().searchOpen)) {
        e.preventDefault();
        openSearch();
        return;
      }
      const state = useShopStore.getState();
      if (!state.searchOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        state.closeSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch]);

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && results.length > 0) {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length > 0) {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active].href);
    }
  };

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90]" role="presentation">
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSearch}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Поиск по сайту"
            className="dialog-panel"
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
              <Search size={20} className="shrink-0 text-ink/45" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                onKeyDown={onInputKey}
                placeholder="Воблер, катушка 2500, фидер, статья…"
                aria-label="Поисковый запрос"
                aria-controls="search-results"
                aria-activedescendant={results[active] ? `search-result-${results[active].id}` : undefined}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent py-1 text-[16px] font-medium text-ink outline-none placeholder:text-ink/38 sm:text-[18px]"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Закрыть поиск"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/10 text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4" data-lenis-prevent>
              {!query.trim() && (
                <div className="px-2 py-2 sm:px-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45">Часто ищут</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {POPULAR_QUERIES.map((q) => (
                      <button key={q} type="button" className="chip" onClick={() => updateQuery(q)}>
                        {q}
                      </button>
                    ))}
                  </div>
                  <div className="mt-6 grid gap-2 rounded-2xl bg-ink/[0.035] p-4 text-[13px] leading-relaxed text-ink/65 sm:grid-cols-2">
                    <p>
                      <span className="font-semibold text-ink">Товары</span> — 41 демо-позиция: удилища, катушки, приманки, лески и оснастки.
                    </p>
                    <p>
                      <span className="font-semibold text-ink">Статьи и разделы</span> — журнал о технике ловли и 8 разделов каталога.
                    </p>
                  </div>
                </div>
              )}

              {query.trim() && results.length === 0 && (
                <div className="px-3 py-10 text-center">
                  <p className="font-display text-[19px] tracking-[-0.03em] text-ink">Ничего не нашлось</p>
                  <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink/60">
                    Попробуйте более короткий запрос — например, «воблер», «фидер» или «шнур». Или начните с
                    популярных запросов:
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {POPULAR_QUERIES.slice(0, 4).map((q) => (
                      <button key={q} type="button" className="chip" onClick={() => updateQuery(q)}>
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {query.trim() && results.length > 0 && (
                <>
                  <p className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45 sm:px-3">
                    Найдено: {results.length}
                  </p>
                  <ul id="search-results" role="listbox" aria-label="Результаты поиска" ref={listRef} className="flex flex-col">
                    {results.map((r, i) => {
                      const Icon = TYPE_ICON[r.type];
                      const activeRow = i === active;
                      return (
                        <li key={`${r.type}-${r.id}`} role="none">
                          <Link
                            id={`search-result-${r.id}`}
                            data-idx={i}
                            role="option"
                            aria-selected={activeRow}
                            href={r.href}
                            onMouseEnter={() => setActive(i)}
                            onClick={(e) => {
                              e.preventDefault();
                              go(r.href);
                            }}
                            className={`flex items-center gap-3.5 rounded-2xl px-2.5 py-2.5 transition-colors sm:px-3 ${
                              activeRow ? 'bg-ink/[0.055]' : ''
                            }`}
                          >
                            <span className="relative h-[54px] w-[44px] shrink-0 overflow-hidden rounded-[10px] bg-[#0d2621]">
                              {r.image ? (
                                <Image src={r.image} alt="" fill sizes="44px" className="object-cover" />
                              ) : (
                                <span className="grid h-full w-full place-items-center text-mint">
                                  <Icon size={16} aria-hidden="true" />
                                </span>
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/45">
                                  {TYPE_LABEL[r.type]}
                                </span>
                                {r.meta && (
                                  <span className="truncate font-mono text-[10px] text-ink/40">{r.meta}</span>
                                )}
                              </span>
                              <span className="mt-0.5 block truncate font-display text-[14px] tracking-[-0.02em] text-ink">
                                {r.title}
                              </span>
                              <span className="block truncate text-[12px] text-ink/55">{r.subtitle}</span>
                            </span>
                            {typeof r.price === 'number' ? (
                              <span className="shrink-0 font-display text-[13.5px] font-semibold tracking-[-0.03em] text-ink">
                                {formatPrice(r.price)}
                              </span>
                            ) : (
                              <ArrowUpRight size={16} className="shrink-0 text-ink/35" aria-hidden="true" />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </div>

            <div className="hidden items-center justify-between gap-4 border-t border-ink/8 bg-ink/[0.025] px-6 py-3 font-mono text-[10.5px] text-ink/50 sm:flex">
              <span className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded border border-ink/15 bg-white px-1.5 py-0.5">↑</kbd>
                  <kbd className="rounded border border-ink/15 bg-white px-1.5 py-0.5">↓</kbd>
                  выбрать
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded border border-ink/15 bg-white px-1.5 py-0.5">
                    <CornerDownLeft size={10} aria-hidden="true" />
                  </kbd>
                  открыть
                </span>
              </span>
              <span>Esc — закрыть</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
