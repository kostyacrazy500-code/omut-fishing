import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  Code2,
  Compass,
  CreditCard,
  Database,
  Eye,
  FileCode2,
  GitCompareArrows,
  Heart,
  Info,
  Layers,
  ListChecks,
  Ruler,
  Scan,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  UserRound,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ContourLines, SonarRings } from '@/components/ui/Decor';
import { JsonLd } from '@/components/ui/JsonLd';
import { Reveal } from '@/components/ui/Reveal';
import { articles } from '@/lib/articles';
import { collections } from '@/lib/collections';
import { CONFIG_ROLES, CONFIG_ROLE_LABELS } from '@/lib/configurator';
import { SELECTOR_BUDGETS, SELECTOR_PRIORITIES, SELECTOR_WATERS } from '@/lib/selector';
import { catalogStats, familyLabels, products } from '@/lib/products';
import { pluralize } from '@/lib/format';
import { breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import type { Family } from '@/lib/types';

export const metadata: Metadata = {
  title: 'О проекте',
  description:
    'ОМУТ — демонстрационный концепт-магазин рыболовных снастей: зачем он создан, как устроены 3D-рендеры, что здесь настоящее, а что демонстрационное, и какая архитектура заложена для продакшена.',
  alternates: { canonical: '/about' },
  openGraph: {
    url: '/about',
    title: 'О проекте ОМУТ — как устроен концепт-магазин снастей',
    description:
      'Идея «читать воду», 41 демо-товар, 82 студийных 3D-рендера, честные границы демо-режима и дорожная карта до продакшена.',
    images: [{ url: '/images/editorial/boat-mist.jpg', alt: 'Лодка в камышах у туманного озера' }],
  },
};

const FAMILY_ORDER: Family[] = ['rods', 'reels', 'lures', 'lines', 'tackle'];

const FAMILY_COUNTS = FAMILY_ORDER.map((family) => ({
  family,
  label: familyLabels[family],
  count: products.filter((p) => p.family === family).length,
}));

const HERO_STATS = [
  { value: catalogStats.total, label: 'товаров в каталоге', note: 'демо-данные' },
  { value: catalogStats.models3d, label: 'студийных 3D-рендера', note: '2 ракурса × 41' },
  { value: collections.length, label: 'разделов каталога', note: '3 направления + 5 категорий' },
  { value: articles.length, label: 'статьи журнала', note: 'редакционные разборы' },
];

const PRINCIPLES = [
  {
    icon: Compass,
    title: 'Сначала вопрос, потом товар',
    text: 'Каталог из 41 позиции — это много для новичка. Поэтому подбор начинается не с сетки карточек, а с пяти вопросов: способ ловли, рыба, водоём, бюджет и приоритет. И только потом показывает до трёх совместимых комплектов.',
  },
  {
    icon: Layers,
    title: 'Снасть — это система',
    text: 'Удилище, катушка, шнур и приманка связаны тестом, размером шпули и диаметром. Конфигуратор спиннинга проверяет до пяти связей и объясняет каждое замечание словами, а не красным крестиком без причины.',
  },
  {
    icon: Eye,
    title: 'Честность важнее витрины',
    text: 'Мы не придумывали отзывы, рейтинги и «тысячи довольных клиентов». В демо-каталоге нет ни одного выдуманного отзыва: раздел отзывов заполняется только вашими локальными записями.',
  },
];

const STORAGE_ROWS = [
  {
    icon: ShoppingBag,
    title: 'Корзина, избранное, сравнение, отзывы',
    where: 'localStorage браузера',
    detail: 'Хранилище Zustand с ключом omut-shop-v1 и версией схемы 1. До 20 шт. одной позиции, до 4 товаров в сравнении.',
    status: 'Работает на клиенте',
  },
  {
    icon: Truck,
    title: 'Заказы',
    where: '.data/orders.json на сервере',
    detail: 'API принимает состав корзины, заново пересчитывает цены, скидку и доставку по каталогу. Номер заказа в формате OM-YYMMDD-XXXX.',
    status: 'Демо-хранилище',
  },
  {
    icon: CreditCard,
    title: 'Оплата',
    where: 'DemoPaymentProvider',
    detail: 'Заказ получает статус demo-created, платёж — demo-skipped. Данные карты не запрашиваются и не сохраняются. Подключение эквайринга описано в README.md.',
    status: 'Не проводится',
  },
  {
    icon: Info,
    title: 'Сообщения обратной связи',
    where: '.data/messages.json на сервере',
    detail: 'Форма контактов валидирует поля и сохраняет обращение. Встроен простой лимит: не более 6 сообщений за 10 минут с одного адреса.',
    status: 'Демо-хранилище',
  },
];

const PIPELINE = [
  {
    step: '01',
    title: 'Данные',
    text: '41 товар описан типизированными объектами: характеристики, цветоходы, совместимость, аксессуары, советы и 3D-модель. Те же поля лягут в таблицу products из supabase/schema.sql.',
    meta: 'lib/data/*.ts · TypeScript strict',
  },
  {
    step: '02',
    title: 'Процедурная 3D-модель',
    text: '16 типов моделей собираются из примитивов Three.js: воблеры и блёсны, катушки, удилища, кормушки, крючки, поплавки, род-под. Цветоходы меняют материалы, не требуя новых файлов.',
    meta: 'Three.js · @react-three/fiber · drei',
  },
  {
    step: '03',
    title: 'Студийный рендер',
    text: 'Playwright открывает служебный маршрут /render/[slug]?view=a|b и снимает кадр 900×1125: два ракурса для каждого товара — 82 packshot-изображения в JPEG q90.',
    meta: 'scripts/render-packshots.mjs · Playwright',
  },
  {
    step: '04',
    title: 'Витрина',
    text: 'На странице товара — галерея из двух ракурсов и запасной live-режим 3D: ту же модель можно вращать прямо в браузере. Карточки отдают изображения через next/image в AVIF и WebP.',
    meta: 'Next.js Image · /product/[slug]',
  },
];

const TOOL_CARDS = [
  {
    href: '/catalog',
    icon: Boxes,
    title: 'Каталог',
    note: '41 товар · фильтры, сортировка, поиск',
    text: 'Фасетные фильтры по цене, брендам, назначению и характеристикам. Строка запроса, фильтры и сортировка синхронизируются с адресом страницы.',
  },
  {
    href: '/selector',
    icon: Compass,
    title: 'Подбор снасти',
    note: '5 вопросов · до 3 комплектов',
    text: 'Алгоритм перебирает позиции каталога, проверяет совместимость и считает процент соответствия запросу. Комплект добавляется в корзину одной кнопкой.',
  },
  {
    href: '/configurator',
    icon: SlidersHorizontal,
    title: 'Конфигуратор спиннинга',
    note: '4 роли · до 5 проверок',
    text: 'Удилище, катушка, шнур и приманка. Шкала баланса, понятные вердикты и кнопка автоисправления подбирают рабочую комбинацию, которую можно вращать в 3D.',
  },
  {
    href: '/compare',
    icon: GitCompareArrows,
    title: 'Сравнение',
    note: 'до 4 товаров',
    text: 'Таблица сопоставляет характеристики из всех групп параметров. Позиции добавляются в корзину прямо из таблицы.',
  },
  {
    href: '/favorites',
    icon: Heart,
    title: 'Избранное',
    note: 'локальные записи',
    text: 'Список отложенных товаров с возможностью добавить всё в корзину одним действием.',
  },
  {
    href: '/cart',
    icon: ShoppingBag,
    title: 'Корзина и заказ',
    note: '2 промокода · демо-оплата',
    text: 'Промокоды OMUT10 и ЧИТАЙВОДУ, бесплатная доставка от 8 000 ₽, оформление без регистрации и страница заказа с номером.',
  },
  {
    href: '/journal',
    icon: FileCode2,
    title: 'Журнал',
    note: '4 статьи · оглавление и прогресс',
    text: 'Редакционные разборы техники ловли и ухода за снастями. Внутри — прогресс чтения, липкое оглавление и связанные товары.',
  },
  {
    href: '/product/vector-s762ml',
    icon: Scan,
    title: 'Страница товара',
    note: 'галерея A/B · live 3D · отзывы',
    text: 'Характеристики, советы, совместимость, локальные отзывы и похожие позиции. Наглядный пример того, как выглядит карточка товара целиком.',
  },
];

const STACK = [
  'Next.js 16 · App Router',
  'React 19',
  'TypeScript strict',
  'Tailwind CSS v4',
  'Three.js 0.188',
  '@react-three/fiber 9',
  '@react-three/drei 10',
  'Motion',
  'Lenis',
  'Zustand 5',
  'Sonner',
  'lucide-react',
];

const ROADMAP = [
  {
    icon: Database,
    title: 'База данных',
    text: 'PostgreSQL / Supabase: таблицы products, orders, order_items, messages, reviews. Схема уже описана в supabase/schema.sql, а слой доступа в lib/commerce за интерфейсом CommerceAdapter.',
    tag: 'Готово к подключению',
  },
  {
    icon: UserRound,
    title: 'Авторизация и кабинет',
    text: 'Вход по e-mail, история заказов, синхронизация избранного и сравнения между устройствами, а также персональные подборки.',
    tag: 'Следующий этап',
  },
  {
    icon: CreditCard,
    title: 'Реальные платежи',
    text: 'Эквайринг с вебхуками и идемпотентностью, статусы оплаты и возвраты. Сейчас работает DemoPaymentProvider, который ничего не списывает.',
    tag: 'Следующий этап',
  },
  {
    icon: Truck,
    title: 'Доставка, наличие, уведомления',
    text: 'Интеграция со службой доставки и складским учётом, письма и уведомления о статусе заказа, антиспам для форм.',
    tag: 'После запуска БД',
  },
];

const DEMO_LIMITS = [
  '4 бренда — OMUT, «Северный берег», «Глубина» и «Таймень Лаб» — вымышлены для концепта.',
  'Цены, характеристики, наличие и советы по товарам — тестовые демо-данные.',
  'Отзывов реальных покупателей нет: раздел отзывов хранит только ваши локальные записи.',
  'Оплата не проводится: заказ получает статус demo-created, платёж — demo-skipped.',
  'Адрес hello@omut.example и домен omut.example указаны для примера.',
  'Фотографии — редакционные материалы Pexels и Unsplash, источники перечислены в CREDITS.md.',
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Главная', path: '/' },
          { name: 'О проекте', path: '/about' },
        ])}
      />

      {/* Hero */}
      <section className="surface-deep relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/editorial/fog-angler.jpg"
            alt="Рыболов с собакой идёт по туманному берегу на рассвете"
            fill
            priority
            sizes="100vw"
            className="object-cover object-left opacity-85"
          />
          <div className="absolute inset-0 bg-[linear-gradient(94deg,rgba(5,17,15,0.95)_0%,rgba(5,17,15,0.86)_34%,rgba(5,17,15,0.4)_58%,rgba(5,17,15,0.16)_82%,rgba(5,17,15,0.42)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,17,15,0.78)_0%,rgba(5,17,15,0)_26%,rgba(5,17,15,0.4)_64%,rgba(5,17,15,0.96)_94%)]" />
        </div>

        <div className="wrap relative pb-14 pt-[108px] sm:pb-20 sm:pt-[128px]">
          <Breadcrumbs items={[{ label: 'О проекте' }]} />

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow text-mint/85">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                </span>
                Концепт-проект · 2026
              </p>
              <h1 className="display-hero mt-6 max-w-[15ch] text-fog">
                Вода не врёт<span className="text-signal">.</span>
                <br />
                И витрина не должна
              </h1>
              <p className="lead mt-7 max-w-[60ch] text-fog/72">
                ОМУТ — демонстрационный магазин рыболовных снастей, собранный вокруг одной идеи: сначала понять
                водоём и задачу, а уже потом выбирать удилище, катушку и приманку. Здесь по-настоящему работают
                каталог, 3D-лаборатория, подбор, корзина и оформление заказа — но товары и цены придуманы, чтобы
                показать, каким может быть интерфейс.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/selector" className="btn btn-primary btn-lg">
                  Пройти подбор <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/catalog" className="btn btn-ghost btn-lg">
                  Открыть каталог <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="hidden justify-end lg:col-span-4 lg:flex">
              <div className="relative overflow-hidden rounded-[26px] border border-fog/12 bg-abyss/70 p-5 backdrop-blur-md">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-mint/80">Навигация по проекту</p>
                <ul className="mt-4 space-y-2.5 text-[13.5px] text-fog/75">
                  <li>
                    <a href="#idea" className="inline-flex items-center gap-2 transition-colors hover:text-fog">
                      <span className="mono text-[10px] text-fog/40">01</span> Идея
                    </a>
                  </li>
                  <li>
                    <a href="#honest" className="inline-flex items-center gap-2 transition-colors hover:text-fog">
                      <span className="mono text-[10px] text-fog/40">02</span> Настоящее и демо
                    </a>
                  </li>
                  <li>
                    <a href="#pipeline" className="inline-flex items-center gap-2 transition-colors hover:text-fog">
                      <span className="mono text-[10px] text-fog/40">03</span> Как сделан 3D
                    </a>
                  </li>
                  <li>
                    <a href="#tools" className="inline-flex items-center gap-2 transition-colors hover:text-fog">
                      <span className="mono text-[10px] text-fog/40">04</span> Что внутри
                    </a>
                  </li>
                  <li>
                    <a href="#roadmap" className="inline-flex items-center gap-2 transition-colors hover:text-fog">
                      <span className="mono text-[10px] text-fog/40">05</span> Дорожная карта
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[26px] border border-fog/10 bg-fog/10 sm:mt-14 lg:grid-cols-4">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="bg-abyss/80 p-5 backdrop-blur-sm sm:p-6">
                <dd className="font-display text-[clamp(2.1rem,4vw,3rem)] font-semibold leading-none tracking-[-0.06em] text-fog">
                  {stat.value}
                </dd>
                <dt className="mt-2 text-[13px] leading-snug text-fog/70">{stat.label}</dt>
                <p className="mono mt-1 text-[9.5px] uppercase tracking-[0.16em] text-fog/38">{stat.note}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Idea */}
      <section id="idea" className="surface-fog scroll-mt">
        <div className="wrap py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-ink/50">01 / Идея</p>
              <h2 className="display-1 mt-5 max-w-[13ch] text-ink">
                Читать воду — значит понимать, что происходит под поверхностью
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[18px] leading-[1.65] text-ink-soft/85">
                Рыбалка начинается не с покупки. Она начинается с вопроса: где стоит рыба, какое здесь течение,
                какой рельеф и что я вообще хочу сделать этим забросом. Снасть — инструмент для ответа, а не
                самоцель.
              </p>
              <p className="mt-5 text-[15.5px] leading-[1.75] text-ink/62">
                Поэтому визуальный язык ОМУТ — гидролокация и батиметрия: контурные линии глубин, сонарные кольца,
                координаты и сетки. Это не декорация, а напоминание, что у выбора есть логика. Каждый инструмент
                проекта — каталог, подбор, конфигуратор, сравнение — старается эту логику показать.
              </p>

              <figure className="mt-8 border-l-2 border-signal pl-5 sm:pl-6">
                <blockquote className="font-display text-[clamp(1.25rem,2vw,1.65rem)] leading-[1.2] tracking-[-0.035em] text-ink">
                  «Хорошая снасть не делает рыбалку проще. Она делает её понятнее».
                </blockquote>
                <figcaption className="mono mt-3 text-[10px] uppercase tracking-[0.18em] text-ink/45">
                  Принцип концепции ОМУТ
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.title} delay={i * 0.06}>
                  <div className="flex h-full flex-col rounded-[26px] border border-ink/8 bg-white p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-fog">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <span className="mono text-[10px] tracking-[0.18em] text-ink/35">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-[19px] leading-[1.15] tracking-[-0.035em] text-ink">
                      {p.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-relaxed text-ink/62">{p.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Honest: real vs demo */}
      <section id="honest" className="surface-fog scroll-mt border-t border-ink/8">
        <div className="wrap py-16 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow text-ink/50">02 / Границы честности</p>
              <h2 className="display-1 mt-5 max-w-[15ch] text-ink">
                Что здесь настоящее, а что — демонстрация
              </h2>
            </div>
            <p className="max-w-[42ch] text-[14.5px] leading-relaxed text-ink/60">
              Мы разделили это явно, чтобы вы точно понимали, какие данные можно считать фактами о проекте, а какие
              — только тестовым наполнением.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col rounded-[28px] border border-mint-deep/25 bg-mint/25 p-6 sm:p-8">
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#155446]">
                  <Check size={14} aria-hidden="true" /> Настоящее — работает в браузере
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {FAMILY_COUNTS.map((row) => (
                    <li
                      key={row.family}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#155446]/10 bg-white/70 px-4 py-3"
                    >
                      <span className="text-[13.5px] font-semibold text-ink">{row.label}</span>
                      <span className="font-display text-[19px] font-semibold tracking-[-0.04em] text-[#155446]">
                        {row.count}
                      </span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-3 rounded-2xl border border-[#155446]/10 bg-ink px-4 py-3 text-fog">
                    <span className="text-[13.5px] font-semibold">Всего товаров</span>
                    <span className="font-display text-[19px] font-semibold tracking-[-0.04em] text-mint">
                      {catalogStats.total}
                    </span>
                  </li>
                </ul>
                <ul className="mt-6 space-y-3 border-t border-[#155446]/12 pt-5 text-[14px] leading-relaxed text-ink/78">
                  <li className="flex gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#155446]" aria-hidden="true" />
                    {catalogStats.models3d} студийных рендеров: по два ракурса для каждого из {catalogStats.total}{' '}
                    товаров, снятых процедурной 3D-сценой этого проекта.
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#155446]" aria-hidden="true" />
                    Подбор комплекта: 5 вопросов, {SELECTOR_BUDGETS.length} бюджета, {SELECTOR_PRIORITIES.length}{' '}
                    приоритетов и {SELECTOR_WATERS.length} типа водоёмов.
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#155446]" aria-hidden="true" />
                    Конфигуратор спиннинга: {CONFIG_ROLES.length} роли (
                    {CONFIG_ROLES.map((r) => CONFIG_ROLE_LABELS[r].toLowerCase()).join(', ')}) и до 5 проверок
                    совместимости.
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#155446]" aria-hidden="true" />
                    Корзина, промокоды, сравнение до 4 товаров, избранное, отзывы и история просмотров сохраняются в
                    вашем браузере.
                  </li>
                  <li className="flex gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-[#155446]" aria-hidden="true" />
                    Серверные маршруты заказов и обратной связи, страница заказа и {articles.length} статьи журнала.
                  </li>
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="flex h-full flex-col rounded-[28px] border border-signal/25 bg-signal/[0.07] p-6 sm:p-8">
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-signal-dark">
                  <X size={14} aria-hidden="true" /> Демонстрационное — не принимайте за реальные данные
                </p>
                <ul className="mt-6 space-y-3">
                  {DEMO_LIMITS.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 rounded-2xl border border-signal/15 bg-white/55 px-4 py-3.5 text-[14px] leading-relaxed text-ink/78"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-2xl border border-ink/10 bg-white/70 p-5">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/50">
                    <ShieldCheck size={14} aria-hidden="true" /> Где хранятся данные
                  </p>
                  <dl className="mt-4 space-y-3.5">
                    {STORAGE_ROWS.map((row) => {
                      const Icon = row.icon;
                      return (
                        <div key={row.title} className="flex gap-3">
                          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-paper text-ink">
                            <Icon size={15} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <dt className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px] font-semibold text-ink">
                              {row.title}
                              <span className="tag tag-outline">{row.status}</span>
                            </dt>
                            <dd className="mono mt-0.5 text-[10.5px] uppercase tracking-[0.12em] text-ink/45">
                              {row.where}
                            </dd>
                            <dd className="mt-1 text-[12.5px] leading-relaxed text-ink/58">{row.detail}</dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3D pipeline */}
      <section id="pipeline" className="surface-deep scroll-mt relative overflow-hidden">
        <ContourLines tone="light" className="opacity-60" />
        <div className="wrap relative py-16 sm:py-24">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">03 / Производство изображений</p>
              <h2 className="display-1 mt-5 max-w-[16ch] text-fog">
                Ни одной фотосессии: как товар попадает на витрину
              </h2>
            </div>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-fog/60 lg:col-span-5">
              Все изображения товаров — собственные рендеры проекта. Один и тот же процедурный объект становится
              студийным кадром для каталога и интерактивной 3D-моделью на странице товара.
            </p>
          </div>

          <ol className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {PIPELINE.map((stage, i) => (
              <li key={stage.step} className="relative">
                <Reveal delay={i * 0.06} className="h-full">
                  <div className="relative h-full overflow-hidden rounded-[26px] border border-fog/10 bg-fog/[0.04] p-6">
                    <span
                      className="pointer-events-none absolute -right-2 -top-4 font-display text-[74px] font-bold leading-none tracking-[-0.06em] text-fog/[0.06]"
                      aria-hidden="true"
                    >
                      {stage.step}
                    </span>
                    <span className="mono relative inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-mint">
                      Шаг {stage.step}
                    </span>
                    <h3 className="relative mt-5 font-display text-[20px] leading-[1.12] tracking-[-0.035em] text-fog">
                      {stage.title}
                    </h3>
                    <p className="relative mt-3 text-[13.5px] leading-relaxed text-fog/62">{stage.text}</p>
                    <p className="mono relative mt-5 border-t border-fog/10 pt-3 text-[10px] uppercase leading-relaxed tracking-[0.14em] text-fog/42">
                      {stage.meta}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-[24px] border border-fog/10 bg-abyss/50 px-5 py-4 sm:px-6">
            <p className="flex items-center gap-2.5 text-[13px] leading-snug text-fog/62">
              <Sparkles size={15} className="shrink-0 text-mint" aria-hidden="true" />
              16 процедурных типов 3D-моделей: воблеры и блёсны, силикон, катушки, удилища, шпули, крючки и
              джиг-головки, кормушки, оснастки, поплавки, дробинки, род-под и держатели.
            </p>
            <Link href="/configurator" className="btn btn-ghost btn-sm shrink-0">
              Покрутить 3D в конфигураторе <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tools */}
      <section id="tools" className="surface-fog scroll-mt">
        <div className="wrap py-16 sm:py-24">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-ink/50">04 / Что внутри</p>
              <h2 className="display-1 mt-5 max-w-[15ch] text-ink">
                Не заглушки: каждый экран можно открыть и проверить
              </h2>
            </div>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-ink/60 lg:col-span-5">
              Восемь основных сценариев проекта. Все данные — из одного типизированного каталога, поэтому
              результаты подбора, конфигуратора, сравнения и корзины согласованы между собой.
            </p>
          </div>

          <div className="mt-11 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {TOOL_CARDS.map((card, i) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.href} delay={(i % 4) * 0.05} className="h-full">
                  <Link
                    href={card.href}
                    className="group flex h-full flex-col rounded-[26px] border border-ink/8 bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_28px_60px_-32px_rgba(7,19,15,0.35)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-paper text-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-fog">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <ArrowUpRight
                        size={17}
                        className="text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-5 font-display text-[19px] leading-[1.15] tracking-[-0.035em] text-ink">
                      {card.title}
                    </h3>
                    <p className="mono mt-1.5 text-[9.5px] uppercase tracking-[0.14em] text-signal-dark">
                      {card.note}
                    </p>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-ink/60">{card.text}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stack */}
      <section className="surface-fog border-t border-ink/8">
        <div className="wrap py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="eyebrow text-ink/50">Технологический стек</p>
              <h2 className="display-2 mt-4 text-ink">Собрано на современном фронтенд-стеке</h2>
              <p className="mt-4 max-w-[48ch] text-[14.5px] leading-relaxed text-ink/60">
                Next.js App Router с серверным рендерингом и статической генерацией страниц каталога, React 19,
                строгий TypeScript, Tailwind CSS v4 и Three.js для 3D. Анимации учитывают настройку
                reduced-motion.
              </p>
            </div>
            <div className="lg:col-span-7">
              <ul className="flex flex-wrap gap-2">
                {STACK.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-ink/10 bg-white px-4 py-2 font-mono text-[11.5px] tracking-[0.02em] text-ink/75"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-ink/55">
                <span className="inline-flex items-center gap-2">
                  <Code2 size={15} className="text-signal-dark" aria-hidden="true" /> SEO: metadata, sitemap, robots,
                  JSON-LD
                </span>
                <span className="inline-flex items-center gap-2">
                  <Ruler size={15} className="text-signal-dark" aria-hidden="true" /> Адаптив от 360 px до широких
                  экранов
                </span>
                <span className="inline-flex items-center gap-2">
                  <ListChecks size={15} className="text-signal-dark" aria-hidden="true" /> Smoke-тесты API и
                  маршрутов
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="surface-deep scroll-mt relative overflow-hidden">
        <SonarRings className="left-[-140px] top-1/2 h-[440px] w-[440px] -translate-y-1/2 opacity-60" tone="mint" />
        <div className="wrap relative py-16 sm:py-24">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-mint/75">05 / Что дальше</p>
              <h2 className="display-1 mt-5 max-w-[15ch] text-fog">
                От демо-режима к полноценному магазину
              </h2>
            </div>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-fog/60 lg:col-span-5">
              Проект уже разделяет данные, правила ценообразования, хранилище и платёжный провайдер. Это позволяет
              заменить файловое демо-хранилище на базу данных и эквайринг без переписывания интерфейса.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {ROADMAP.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={i * 0.06}>
                  <div className="flex h-full gap-5 rounded-[26px] border border-fog/10 bg-fog/[0.04] p-6">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mint/12 text-mint">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-[19px] tracking-[-0.035em] text-fog">{item.title}</h3>
                        <span className="tag tag-outline-light">{item.tag}</span>
                      </div>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-fog/62">{item.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-9 flex flex-col gap-4 rounded-[26px] border border-mint/20 bg-mint/[0.06] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-[18px] leading-snug tracking-[-0.03em] text-fog">
                Документация — в репозитории проекта
              </p>
              <p className="mt-1.5 max-w-[64ch] text-[13.5px] leading-relaxed text-fog/58">
                README.md описывает запуск, архитектуру и контракты API; supabase/schema.sql — схему базы данных;
                CREDITS.md — источники редакционных фотографий. Ссылка ведёт на канонический адрес сайта:{' '}
                <span className="mono text-[12.5px] text-mint">{SITE_URL.replace(/^https?:\/\//, '')}</span>.
              </p>
            </div>
            <Link href="/contacts" className="btn btn-ghost shrink-0">
              Задать вопрос <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="surface-fog">
        <div className="wrap py-16 sm:py-20">
          <div className="grid gap-8 rounded-[32px] border border-ink/8 bg-white p-7 sm:p-10 lg:grid-cols-[1.35fr_auto] lg:items-center">
            <div>
              <p className="eyebrow text-ink/50">Проверьте сами</p>
              <h2 className="display-2 mt-4 max-w-[18ch] text-ink">
                Начните с подбора — или сразу откройте каталог
              </h2>
              <p className="mt-4 max-w-[56ch] text-[14.5px] leading-relaxed text-ink/60">
                Подбор задаст пять вопросов и соберёт до трёх совместимых комплектов. В каталоге —{' '}
                {pluralize(catalogStats.total, 'позиция', 'позиции', 'позиций')} с фильтрами по характеристикам. Выбор
                сохранится в вашем браузере.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/selector" className="btn btn-primary btn-lg">
                Подобрать снасть <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/catalog" className="btn btn-ghost-ink btn-lg">
                В каталог <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
