'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, List, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/format';

/**
 * Прогресс чтения, липкое оглавление с активным разделом и кнопка «поделиться».
 * Всё клиентское — на серверном рендере показывает нейтральное состояние.
 */
export function ArticleTools({
  sections,
  title,
}: {
  sections: Array<{ id: string; title: string }>;
  title: string;
}) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(value);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-110px 0px -65% 0px', threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const share = async () => {
    const url = window.location.href;
    const payload = { title: `${title} — журнал ОМУТ`, text: title, url };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success('Ссылка на статью скопирована', { description: url });
    } catch (error) {
      if ((error as DOMException)?.name === 'AbortError') return;
      toast('Не удалось поделиться автоматически', { description: 'Скопируйте адрес из строки браузера.' });
    }
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]" aria-hidden="true">
        <div
          className="h-full origin-left bg-signal transition-[width] duration-150 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <nav aria-label="Содержание статьи" className="rounded-[24px] border border-ink/8 bg-white p-5">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">
          <List size={13} aria-hidden="true" /> В статье · {Math.round(progress * 100)}%
        </p>
        <ol className="mt-4 space-y-1">
          {sections.map((s, i) => {
            const active = activeId === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active ? 'location' : undefined}
                  className={cn(
                    'flex items-baseline gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] leading-snug transition-colors',
                    active ? 'bg-ink text-fog' : 'text-ink/65 hover:bg-paper hover:text-ink',
                  )}
                >
                  <span className={cn('mono text-[10px]', active ? 'text-mint' : 'text-ink/35')}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {s.title}
                </a>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex items-center gap-2 border-t border-ink/8 pt-4">
          <button type="button" onClick={share} className="btn btn-ghost-ink btn-sm flex-1">
            <Share2 size={14} aria-hidden="true" /> Поделиться
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Наверх"
            className="icon-btn h-9 w-9"
          >
            <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </nav>
    </>
  );
}
