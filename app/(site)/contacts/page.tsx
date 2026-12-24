import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Compass,
  Info,
  Mail,
  MessageSquareText,
  ServerCog,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ContactForm } from '@/components/contact/ContactForm';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SonarRings } from '@/components/ui/Decor';
import { JsonLd } from '@/components/ui/JsonLd';
import { breadcrumbJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Контакты и обратная связь',
  description:
    'Форма обратной связи концепт-проекта ОМУТ: вопросы о демо-товарах, помощь с подбором, сообщения об ошибках на сайте. Демо-режим без реальной почтовой рассылки.',
  alternates: { canonical: '/contacts' },
  openGraph: {
    url: '/contacts',
    title: 'Контакты и обратная связь — ОМУТ',
    description:
      'Напишите нам через форму обратной связи: сообщение проверит сервер и сохранит в демо-хранилище проекта.',
  },
};

const STEPS = [
  {
    icon: MessageSquareText,
    title: 'Заполняете форму',
    text: 'Имя, почта, тема и сообщение от 15 до 3 000 символов. Поля проверяются в браузере до отправки.',
  },
  {
    icon: ServerCog,
    title: 'Сервер проверяет ещё раз',
    text: 'Маршрут POST /api/contact повторно валидирует поля и ограничивает частоту: не более 6 сообщений за 10 минут с одного адреса.',
  },
  {
    icon: ShieldCheck,
    title: 'Сообщение сохраняется в демо-хранилище',
    text: 'Обращение с номером MSG-… записывается в файл .data/messages.json. Реальная почта не отправляется — это концепт.',
  },
];

const FAQ = [
  {
    q: 'Это настоящий магазин?',
    a: 'Нет. ОМУТ — демонстрационный концепт-магазин: товары, бренды, цены и характеристики придуманы для показа интерфейса. При этом каталог, корзина, оформление заказа и API работают по-настоящему — в пределах демо-режима.',
  },
  {
    q: 'Можно ли что-то купить или заказать доставку?',
    a: 'Оформить демо-заказ можно: он получит номер вида OM-YYMMDD-XXXX и сохранится на сервере проекта. Но оплата не проводится, курьер не приедет, а «склад» существует только в описании.',
  },
  {
    q: 'Что будет с моим сообщением?',
    a: 'Оно сохранится в файле .data/messages.json на сервере запущенного демо-проекта и будет доступно разработчику. Не отправляйте личные данные, которые не хотели бы оставлять в демо-хранилище.',
  },
  {
    q: 'Где почитать о том, как всё устроено?',
    a: 'На странице «О проекте» собраны факты о каталоге, 3D-рендерах и границах демо-режима. Технические детали, схема базы данных и план подключения платежей описаны в README.md и supabase/schema.sql в репозитории.',
  },
  {
    q: 'Почему форма не даёт отправить сообщение?',
    a: 'Проверьте, что имя не короче 2 символов, почта указана в формате name@example.com, а в сообщении не менее 15 символов. Если сработал лимит частоты, подождите несколько минут.',
  },
];

export default function ContactsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Главная', path: '/' },
          { name: 'Контакты', path: '/contacts' },
        ])}
      />

      {/* Dark hero */}
      <section className="surface-deep relative overflow-hidden">
        <SonarRings className="right-[-160px] top-[-80px] h-[520px] w-[520px] opacity-70" tone="mint" />
        <div className="wrap relative pb-14 pt-[108px] sm:pb-20 sm:pt-[128px]">
          <Breadcrumbs items={[{ label: 'Контакты' }]} />

          <div className="mt-9 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/80">
                <MessageSquareText size={13} aria-hidden="true" /> Обратная связь
              </p>
              <h1 className="display-1 mt-5 max-w-[12ch] text-fog">
                Напишите нам<span className="text-signal">.</span>
              </h1>
              <p className="lead mt-6 max-w-[54ch] text-fog/68">
                Нашли неточность, хотите предложить улучшение или не сработал какой-то элемент? Форма ниже —
                рабочий канал связи с демо-проектом. Сообщение проверит сервер и сохранит в файловом хранилище.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[26px] border border-fog/10 bg-abyss/55 p-5 backdrop-blur-sm sm:p-6">
                <dl className="space-y-4">
                  <div className="flex gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-mint/12 text-mint">
                      <Mail size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-fog/45">
                        Почта для примера
                      </dt>
                      <dd className="mono mt-1 break-all text-[14.5px] text-fog">hello@omut.example</dd>
                      <dd className="mt-1 text-[12px] leading-relaxed text-fog/45">
                        Адрес и домен .example зарезервированы для примеров и не принимают письма.
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3.5 border-t border-fog/10 pt-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-signal/15 text-[#ff9c7d]">
                      <Clock3 size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <dt className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-fog/45">
                        Режим работы
                      </dt>
                      <dd className="mt-1 text-[14px] leading-relaxed text-fog/80">
                        Демо-проект без операторов и телефона. Ответы не гарантируются: это концепт, а не сервис.
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form + sidebar */}
      <section className="surface-fog">
        <div className="wrap py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            <aside className="space-y-4 lg:col-span-5">
              <div className="rounded-[28px] border border-ink/8 bg-white p-6 sm:p-7">
                <p className="eyebrow text-ink/45">Что происходит после отправки</p>
                <h2 className="display-3 mt-3 text-ink">Три шага обращения</h2>
                <ol className="mt-6 space-y-5">
                  {STEPS.map((step, i) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.title} className="flex gap-4">
                        <span className="relative flex flex-col items-center">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-ink text-fog">
                            <Icon size={17} aria-hidden="true" />
                          </span>
                          {i < STEPS.length - 1 ? (
                            <span className="mt-1.5 w-px flex-1 bg-ink/10" aria-hidden="true" />
                          ) : null}
                        </span>
                        <div className="pb-1">
                          <p className="flex items-baseline gap-2 font-display text-[16.5px] leading-tight tracking-[-0.03em] text-ink">
                            <span className="mono text-[10px] font-semibold text-signal-dark">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            {step.title}
                          </p>
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/60">{step.text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="rounded-[28px] border border-ink/8 bg-paper/60 p-6 sm:p-7">
                <p className="eyebrow text-ink/45">Частые вопросы</p>
                <h2 className="display-3 mt-3 text-ink">Коротко о главном</h2>
                <div className="mt-5 divide-y divide-ink/8 border-t border-ink/8">
                  {FAQ.map((item) => (
                    <details key={item.q} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[14.5px] font-bold leading-snug text-ink [&::-webkit-details-marker]:hidden">
                        {item.q}
                        <ChevronDown
                          size={17}
                          className="mt-0.5 shrink-0 text-ink/40 transition-transform duration-300 group-open:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/62">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-fog sm:p-7">
                <div className="dot-grid-dark pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
                <div className="relative">
                  <Sparkles size={18} className="text-mint" aria-hidden="true" />
                  <p className="mt-3 font-display text-[19px] leading-[1.15] tracking-[-0.035em]">
                    Может быть, ответ уже есть на сайте
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href="/about" className="chip chip-dark">
                      О проекте <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                    <Link href="/selector" className="chip chip-dark">
                      <Compass size={13} aria-hidden="true" /> Подбор снасти
                    </Link>
                    <Link href="/journal" className="chip chip-dark">
                      Журнал
                    </Link>
                    <Link href="/catalog" className="chip chip-dark">
                      Каталог
                    </Link>
                  </div>
                  <p className="mt-5 flex items-start gap-2 border-t border-fog/10 pt-4 text-[12px] leading-relaxed text-fog/45">
                    <Info size={13} className="mt-0.5 shrink-0 text-mint" aria-hidden="true" />
                    Товары, бренды, цены и адреса в проекте — демонстрационные. Реальные заказы и платежи не
                    проводятся.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
