import Image from 'next/image';
import Link from 'next/link';
import { Anchor, ArrowUpRight, Crosshair, Waves } from 'lucide-react';
import { collections } from '@/lib/collections';
import { getProductsByCollection } from '@/lib/products';
import { pluralize } from '@/lib/format';
import { Reveal } from '@/components/ui/Reveal';
import { SonarRings } from '@/components/ui/Decor';

const ICONS = { spinning: Waves, feeder: Anchor, float: Crosshair } as const;

const TAGLINES: Record<string, { kicker: string; action: string }> = {
  spinning: { kicker: 'Активный поиск хищника', action: 'Снасти для спиннинга' },
  feeder: { kicker: 'Точная точка на дне', action: 'Снасти для фидера' },
  float: { kicker: 'Тонкая настройка огрузки', action: 'Снасти для поплавка' },
};

export function MethodCards() {
  const methods = collections.filter((c) => c.kind === 'method');
  const [spinning, feeder, float] = methods;

  return (
    <section id="methods" className="surface-fog relative overflow-hidden">
      <div className="wrap section-y">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-ink/55">01 / Направления ловли</p>
            <h2 className="display-1 mt-5 max-w-[15ch] text-ink">
              Три способа <span className="text-signal-dark">читать</span> воду
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <p className="max-w-[46ch] text-[15.5px] leading-relaxed text-ink/65">
              Спиннинг — это язык движения, фидер — язык точности, поплавок — язык паузы. Для каждого направления мы
              собрали снасти и объяснили, как они работают вместе.
            </p>
            <Link href="/selector" className="link-arrow mt-5 text-ink">
              Не знаете, с чего начать? Подбор за 5 вопросов
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {spinning && (
            <MethodCard
              collection={spinning}
              index={0}
              tall
              className="min-h-[460px] lg:col-span-7 lg:row-span-2 lg:min-h-[720px]"
            />
          )}
          <div className="grid gap-4 lg:col-span-5">
            {feeder && <MethodCard collection={feeder} index={1} className="min-h-[360px] lg:min-h-[352px]" />}
            {float && <MethodCard collection={float} index={2} className="min-h-[360px] lg:min-h-[352px]" />}
          </div>
        </div>
      </div>
    </section>
  );
}

function MethodCard({
  collection,
  index,
  className,
  tall = false,
}: {
  collection: (typeof collections)[number];
  index: number;
  className?: string;
  tall?: boolean;
}) {
  const Icon = ICONS[collection.slug as keyof typeof ICONS] ?? Waves;
  const tagline = TAGLINES[collection.slug] ?? { kicker: 'Направление ловли', action: 'Открыть раздел' };
  const count = getProductsByCollection(collection.slug).length;

  return (
    <Reveal className={className} delay={0.06 * index}>
      <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-[28px] bg-pine text-fog">
        <div className="absolute inset-0">
          <Image
            src={collection.image}
            alt={collection.imageAlt}
            fill
            sizes={tall ? '(min-width: 1024px) 720px, 100vw' : '(min-width: 1024px) 520px, 100vw'}
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.055]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,17,15,0.58)_0%,rgba(5,17,15,0.1)_34%,rgba(5,17,15,0.74)_68%,rgba(5,17,15,0.97)_100%)]" />
          {tall && (
            <SonarRings
              className="pointer-events-none absolute left-auto right-[-10%] top-[6%] h-[300px] w-[300px] opacity-70"
              count={3}
            />
          )}
        </div>

        {/* Top meta */}
        <div className="relative z-10 flex items-start justify-between gap-4 p-6 sm:p-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-fog/18 bg-abyss/45 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-fog/80 backdrop-blur-md">
            <Icon size={13} className="text-mint" aria-hidden="true" />
            {tagline.kicker}
          </span>
          <span
            className="text-outline font-display text-[clamp(2.6rem,5vw,4.4rem)] font-bold leading-none tracking-[-0.06em] opacity-80"
            aria-hidden="true"
          >
            0{index + 1}
          </span>
        </div>

        <div className="flex-1" />

        {/* Bottom content */}
        <div className="relative z-10 p-6 pt-8 sm:p-7 sm:pt-10">
          <h3 className={tall ? 'display-2 text-fog' : 'display-3 text-fog'}>{collection.name}</h3>
          <p
            className={
              tall
                ? 'mt-3 max-w-[44ch] text-[15.5px] leading-relaxed text-fog/75'
                : 'mt-2.5 line-clamp-2 max-w-[44ch] text-[13.5px] leading-relaxed text-fog/72'
            }
          >
            {collection.lead}
          </p>

          <dl className="mt-5 flex flex-wrap gap-x-7 gap-y-3 border-t border-fog/14 pt-4">
            {collection.facts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fog/45">{fact.label}</dt>
                <dd className="mt-1 font-display text-[13.5px] tracking-[-0.02em] text-fog">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[13.5px] font-bold text-fog transition-colors group-hover:text-mint">
              {tagline.action}
              <span className="grid h-8 w-8 place-items-center rounded-full bg-signal text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog/50">{pluralize(count, 'позиция', 'позиции', 'позиций')}</span>
          </div>
        </div>

        <Link
          href={`/${collection.slug}`}
          className="absolute inset-0 z-20 rounded-[28px]"
          aria-label={`${collection.name} — открыть раздел`}
        />
      </article>
    </Reveal>
  );
}
