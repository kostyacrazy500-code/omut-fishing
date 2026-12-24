import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Clock } from 'lucide-react';
import type { Article } from '@/lib/types';
import { cn } from '@/lib/format';

export function ArticleCard({
  article,
  variant = 'grid',
  className,
  priority = false,
}: {
  article: Article;
  variant?: 'feature' | 'grid' | 'compact';
  className?: string;
  priority?: boolean;
}) {
  if (variant === 'compact') {
    return (
      <article className={cn('group flex gap-4 border-b border-ink/8 pb-5 last:border-b-0 last:pb-0', className)}>
        <Link
          href={`/journal/${article.slug}`}
          className="relative block h-[92px] w-[92px] shrink-0 overflow-hidden rounded-2xl bg-pine sm:h-[112px] sm:w-[124px]"
        >
          <Image
            src={article.cover}
            alt={article.coverAlt}
            fill
            sizes="124px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/48">
            <span className="text-signal-dark">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock size={11} aria-hidden="true" /> {article.readingTime}
            </span>
          </p>
          <h3 className="mt-1.5 font-display text-[15.5px] leading-[1.22] tracking-[-0.03em] text-ink">
            <Link href={`/journal/${article.slug}`} className="transition-colors group-hover:text-signal-dark">
              {article.title}
            </Link>
          </h3>
          <p className="mt-1.5 hidden text-[13px] leading-relaxed text-ink/58 sm:line-clamp-2">{article.lead}</p>
        </div>
      </article>
    );
  }

  if (variant === 'feature') {
    return (
      <article className={cn('group relative overflow-hidden rounded-[28px] bg-pine text-fog', className)}>
        <Link href={`/journal/${article.slug}`} className="block">
          <div className="relative aspect-[16/11] overflow-hidden sm:aspect-[16/9]">
            <Image
              src={article.cover}
              alt={article.coverAlt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.045]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/25 to-transparent" />
            <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2">
              <span className="tag tag-signal">{article.category}</span>
              <span className="tag tag-glass">
                <Clock size={11} aria-hidden="true" /> {article.readingTime}
              </span>
            </div>
            <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
              <h3 className="max-w-[22ch] font-display text-[clamp(1.35rem,2.5vw,2.05rem)] leading-[1.08] tracking-[-0.04em]">
                {article.title}
              </h3>
              <p className="mt-3 hidden max-w-[54ch] text-[14px] leading-relaxed text-fog/72 sm:line-clamp-2">
                {article.lead}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-[13px] font-bold text-fog">
                Читать статью
                <span className="grid h-7 w-7 place-items-center rounded-full bg-signal text-white transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className={cn('group flex h-full flex-col', className)}>
      <Link href={`/journal/${article.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-[24px] bg-pine">
        <Image
          src={article.cover}
          alt={article.coverAlt}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.05]"
        />
        <span className="tag tag-glass absolute left-4 top-4">{article.category}</span>
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
          <span>{article.publishedLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock size={11} aria-hidden="true" /> {article.readingTime}
          </span>
        </p>
        <h3 className="mt-2 font-display text-[clamp(1.1rem,1.5vw,1.35rem)] leading-[1.14] tracking-[-0.035em] text-ink">
          <Link href={`/journal/${article.slug}`} className="transition-colors hover:text-signal-dark">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-ink/62">{article.lead}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-ink">
          Читать <ArrowUpRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </article>
  );
}
