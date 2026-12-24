import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { HeroObject } from './HeroObject';
import { DepthScale } from '@/components/ui/Decor';
import { catalogStats } from '@/lib/products';
import { plural } from '@/lib/format';

const heroStats = [
  { value: String(catalogStats.total), label: `${plural(catalogStats.total, ['позиция', 'позиции', 'позиций'])} в каталоге`, note: 'демо-данные' },
  { value: String(catalogStats.models3d), label: '3D-рендера в студии', note: '2 ракурса × 41 товар' },
  { value: '5', label: 'вопросов в подборе', note: 'движок совместимости' },
  { value: '4', label: 'бренда в линейке', note: 'все вымышленные' },
];

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-abyss">
      {/* Editorial background */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/hero/hero-lake.jpg"
          alt="Туман над лесным озером на рассвете"
          fill
          priority
          sizes="100vw"
          className="scale-[1.03] object-cover object-[58%_50%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(92deg,rgba(5,17,15,0.95)_0%,rgba(5,17,15,0.82)_38%,rgba(5,17,15,0.42)_72%,rgba(5,17,15,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,17,15,0.72)_0%,rgba(5,17,15,0)_26%,rgba(5,17,15,0)_58%,rgba(5,17,15,0.96)_100%)]" />
        <div className="dot-grid-dark absolute inset-0 opacity-35 [mask-image:linear-gradient(90deg,#000,transparent_65%)]" />
      </div>

      <div className="wrap relative flex flex-1 flex-col pb-10 pt-[112px] sm:pt-[128px]">
        {/* top meta row */}
        <div className="flex items-start justify-between gap-4">
          <p className="eyebrow text-mint/85">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
            </span>
            Концепт-проект · снасти для тех, кто слышит глубину
          </p>
          <p className="mono hidden text-right text-[10px] uppercase leading-relaxed tracking-[0.2em] text-fog/45 md:block">
            60°02′N · 31°18′E
            <br />
            Глубина 04.2 м · видимость 09 м
          </p>
        </div>

        <div className="grid flex-1 items-center gap-10 pt-10 lg:grid-cols-12 lg:pt-6">
          <div className="lg:col-span-8 xl:col-span-7">
            <h1 className="display-hero text-fog">
              <span className="block">Читай</span>
              <span className="block">
                воду<span className="text-signal">.</span>
              </span>
            </h1>
            <div className="mt-7 grid max-w-[660px] gap-7 md:grid-cols-[1fr_auto] md:items-end">
              <p className="lead text-fog/72">
                Вода не врёт: она рассказывает о рельефе, течении и рыбе — если знать, чем слушать. Мы собрали
                снасти, 3D-лабораторию и инструменты, которые помогают услышать этот разговор.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/selector" className="btn btn-primary btn-lg">
                Собрать снасть <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/catalog" className="btn btn-ghost btn-lg">
                Открыть каталог <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative hidden justify-center lg:col-span-4 lg:flex xl:col-span-5 xl:justify-end">
            <div className="animate-[floaty_8s_ease-in-out_infinite] motion-reduce:animate-none">
              <HeroObject />
            </div>
          </div>
        </div>

        {/* stats bar */}
        <div className="mt-12 border-t border-fog/12 pt-6 lg:mt-8">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
            {heroStats.map((s) => (
              <div key={s.label} className="flex items-start gap-3">
                <span className="font-display text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-none tracking-[-0.05em] text-fog">
                  {s.value}
                </span>
                <span className="pt-0.5">
                  <span className="block text-[12.5px] font-semibold leading-tight text-fog/80">{s.label}</span>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-fog/40">
                    {s.note}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-[196px] right-6 hidden items-center gap-3 lg:flex">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-fog/45">Погружение</span>
          <ArrowDown size={14} className="animate-bounce text-signal" style={{ animationDuration: '2.4s' }} aria-hidden="true" />
        </div>
      </div>

      <DepthScale className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 xl:flex" />
    </section>
  );
}
