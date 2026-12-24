import Link from 'next/link';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { articles } from '@/lib/articles';
import { ArticleCard } from '@/components/journal/ArticleCard';
import { Reveal } from '@/components/ui/Reveal';

export function JournalTeaser() {
  const [feature, ...rest] = articles;

  return (
    <section id="journal" className="bg-paper text-ink">
      <div className="wrap section-y">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-ink/55">05 / Журнал о ловле</p>
            <h2 className="display-1 mt-5 max-w-[17ch] text-ink">
              Читать воду — <span className="text-signal-dark">буквально</span>
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <p className="max-w-[46ch] text-[15.5px] leading-relaxed text-ink/65">
              Четыре материала редакции о том, как искать рыбу, подбирать вес кормушки, огружать поплавок и ухаживать
              за снастями. Без обещаний улова — только логика и практика.
            </p>
            <Link href="/journal" className="link-arrow mt-5 text-ink">
              Все статьи журнала <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <ArticleCard article={feature} variant="feature" />
          </Reveal>

          <Reveal className="flex flex-col lg:col-span-5" delay={0.1}>
            <div className="mb-5 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45">
              <BookOpen size={14} aria-hidden="true" /> Ещё в номере
            </div>
            <div className="flex flex-1 flex-col justify-between gap-5">
              {rest.map((article) => (
                <ArticleCard key={article.slug} article={article} variant="compact" />
              ))}
            </div>
            <Link
              href="/journal"
              className="mt-7 inline-flex items-center justify-between gap-3 rounded-2xl border border-ink/12 bg-white/60 px-5 py-4 text-[13.5px] font-bold text-ink transition-colors hover:border-ink/30 hover:bg-white"
            >
              Открыть журнал целиком
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-fog">
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
