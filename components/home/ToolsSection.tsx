import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, CircleAlert, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { collections } from '@/lib/collections';
import { getProductsByCollection } from '@/lib/products';
import { pluralize } from '@/lib/format';
import { Reveal } from '@/components/ui/Reveal';
import { ContourLines, SonarRings } from '@/components/ui/Decor';

const SELECTOR_STEPS = [
  { label: 'Направление', value: 'спиннинг, фидер или поплавок' },
  { label: 'Рыба', value: 'щука, лещ, плотва, форель…' },
  { label: 'Водоём', value: 'река, озеро, водохранилище, пруд' },
  { label: 'Бюджет', value: 'от 30 000 до 100 000 ₽' },
  { label: 'Приоритет', value: 'сила, чувствительность, дальность…' },
];

const EXAMPLE_CHECKS = [
  { tone: 'ok' as const, label: 'Удилище + катушка', detail: 'Vector S 802 MH + Helix 4000 — в списке совместимых' },
  { tone: 'ok' as const, label: 'Приманка и тест', detail: 'Shad Pulse 90SP, 14 г — в пределах теста 6–28 г' },
  { tone: 'ok' as const, label: 'Шнур', detail: 'Braid X8 #1.0 — диаметр подходит снасти' },
  { tone: 'warn' as const, label: 'Пример предупреждения', detail: 'Слишком тонкий шнур для силового джига' },
];

export function ToolsSection() {
  const categories = collections.filter((c) => c.kind === 'category');

  return (
    <section id="tools" className="surface-fog relative">
      <div className="wrap section-y">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-ink/55">04 / Инструменты</p>
            <h2 className="display-1 mt-5 max-w-[16ch] text-ink">
              Не угадывайте — <span className="text-signal-dark">считайте</span>
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <p className="max-w-[46ch] text-[15.5px] leading-relaxed text-ink/65">
              Два инструмента работают на данных каталога: подбор перебирает комплекты под ваш бюджет, а конфигуратор
              проверяет, сочетаются ли удилище, катушка, шнур и приманка.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          {/* Selector card */}
          <Reveal>
            <article className="surface-pine relative isolate flex h-full flex-col overflow-hidden rounded-[30px] p-7 text-fog sm:p-9">
              <ContourLines className="opacity-80" />
              <div className="relative flex items-center justify-between gap-3">
                <span className="tag tag-glass">
                  <Sparkles size={12} className="text-mint" aria-hidden="true" /> Инструмент 01
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-fog/45">5 вопросов · 3 комплекта</span>
              </div>

              <div className="relative mt-7 grid gap-8 sm:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <h3 className="display-2 text-fog">Подбор снасти под вашу рыбу и водоём</h3>
                  <p className="mt-4 text-[14.5px] leading-relaxed text-fog/68">
                    Ответьте на пять вопросов — движок переберёт комбинации из каталога, проверит тест, фрикцион и
                    диаметр шнура и покажет три лучших комплекта в рамках бюджета.
                  </p>
                  <Link href="/selector" className="btn btn-primary mt-7">
                    Пройти подбор <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>

                <div className="relative hidden sm:block">
                  <div className="relative mx-auto grid h-[220px] w-[220px] place-items-center rounded-full border border-mint/20 bg-abyss/40">
                    <SonarRings className="rounded-full opacity-80" count={3} />
                    <div className="relative text-center">
                      <span className="block font-display text-[64px] font-semibold leading-none tracking-[-0.06em] text-fog">
                        5
                      </span>
                      <span className="mt-1 block font-mono text-[9.5px] uppercase tracking-[0.2em] text-mint/80">
                        вопросов
                      </span>
                    </div>
                  </div>
                  <span className="pointer-events-none absolute -right-2 top-0 font-display text-[11px] font-semibold tracking-[-0.04em] text-fog/50">
                    → 3 комплекта
                  </span>
                </div>
              </div>

              <ol className="relative mt-8 grid gap-0 border-t border-fog/10">
                {SELECTOR_STEPS.map((step, i) => (
                  <li
                    key={step.label}
                    className="flex items-baseline gap-4 border-b border-fog/8 py-2.5 text-[13.5px] last:border-b-0"
                  >
                    <span className="mono w-6 shrink-0 text-[11px] text-signal">0{i + 1}</span>
                    <span className="w-[112px] shrink-0 font-semibold text-fog">{step.label}</span>
                    <span className="min-w-0 truncate text-fog/55">{step.value}</span>
                  </li>
                ))}
              </ol>
            </article>
          </Reveal>

          {/* Configurator card */}
          <Reveal delay={0.08}>
            <article className="relative isolate flex h-full flex-col overflow-hidden rounded-[30px] border border-ink/8 bg-white p-7 text-ink sm:p-9">
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(159,219,201,0.35)_0%,rgba(159,219,201,0)_68%)]"
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between gap-3">
                <span className="tag tag-dark">
                  <Layers size={12} aria-hidden="true" /> Инструмент 02
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/45">3D + проверка совместимости</span>
              </div>

              <div className="relative mt-7 grid gap-8 sm:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <h3 className="display-2 text-ink">Конфигуратор: соберите спиннинг и проверьте баланс</h3>
                  <p className="mt-4 text-[14.5px] leading-relaxed text-ink/65">
                    Меняйте удилище, катушку, шнур и приманку — конфигуратор мгновенно покажет совместимость, оценит
                    баланс снасти и позволит рассмотреть каждый элемент в 3D.
                  </p>
                  <Link href="/configurator" className="btn btn-dark mt-7">
                    Открыть конфигуратор <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>

                <div className="relative mx-auto hidden w-full max-w-[210px] sm:block">
                  <div className="relative overflow-hidden rounded-[24px] border border-ink/8 bg-[#0d2621] p-3 shadow-[0_28px_60px_-30px_rgba(7,19,15,0.5)]">
                    <Image
                      src="/images/products/helix-4000-a.jpg"
                      alt="3D-рендер катушки Helix 4000 в конфигураторе"
                      width={360}
                      height={450}
                      sizes="190px"
                      className="aspect-[4/5] w-full rounded-[16px] object-cover"
                    />
                    <div className="mt-2.5 flex items-center justify-between rounded-full bg-white/8 px-3 py-1.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fog/70">Helix 4000</span>
                      <span className="font-mono text-[10px] font-semibold text-mint">3D</span>
                    </div>
                  </div>
                  <div className="absolute -left-6 bottom-10 flex items-center gap-2 rounded-full border border-ink/8 bg-white px-3 py-2 text-[11.5px] font-bold shadow-lg">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-[#dff3ec] text-[#14664f]">
                      <Check size={12} aria-hidden="true" />
                    </span>
                    Баланс 92 / 100
                  </div>
                </div>
              </div>

              <ul className="relative mt-8 border-t border-ink/8">
                {EXAMPLE_CHECKS.map((check) => (
                  <li key={check.label} className="flex items-start gap-3 border-b border-ink/7 py-3 last:border-b-0">
                    <span
                      className={
                        check.tone === 'ok'
                          ? 'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#dff3ec] text-[#14664f]'
                          : 'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-signal/12 text-signal-dark'
                      }
                    >
                      {check.tone === 'ok' ? (
                        <Check size={13} aria-hidden="true" />
                      ) : (
                        <CircleAlert size={13} aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-bold leading-tight text-ink">{check.label}</span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-ink/58">{check.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="relative mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/42">
                <ShieldCheck size={13} aria-hidden="true" /> Пример проверки · расчёт идёт по демо-каталогу
              </p>
            </article>
          </Reveal>
        </div>

        {/* Category strip */}
        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="display-3 max-w-[24ch] text-ink">Или сразу к полке — пять категорий снастей</h3>
            <Link href="/catalog" className="link-arrow text-ink">
              Весь каталог <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((c, i) => {
              const items = getProductsByCollection(c.slug);
              const cover = items.find((p) => p.badges?.includes('editor')) ?? items[0];
              return (
                <Reveal key={c.slug} delay={i * 0.05}>
                  <Link
                    href={`/${c.slug}`}
                    className="group relative flex h-full min-h-[196px] flex-col overflow-hidden rounded-[24px] border border-ink/8 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_24px_50px_-30px_rgba(7,19,15,0.4)]"
                  >
                    <span className="mono text-[10px] uppercase tracking-[0.18em] text-ink/38">0{i + 1}</span>
                    <span className="mt-2 pr-24 font-display text-[19px] leading-[1.08] tracking-[-0.035em] text-ink transition-colors group-hover:text-signal-dark">
                      {c.name}
                    </span>
                    <span className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
                      {pluralize(items.length, 'позиция', 'позиции', 'позиций')}
                    </span>
                    <span className="pointer-events-none absolute bottom-0 right-0 h-[132px] w-[104px] overflow-hidden rounded-tl-[22px] bg-[#0d2621]">
                      {cover && (
                        <Image
                          src={cover.images[0]}
                          alt=""
                          fill
                          sizes="110px"
                          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                        />
                      )}
                    </span>
                    <span className="absolute bottom-4 right-[112px] grid h-8 w-8 place-items-center rounded-full border border-ink/12 text-ink transition-all duration-300 group-hover:border-transparent group-hover:bg-signal group-hover:text-white">
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
