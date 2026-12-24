-- ============================================================================
-- OMUT · схема базы данных для PostgreSQL 15+ / Supabase
-- ============================================================================
-- Статус: АРХИТЕКТУРНЫЙ ЧЕРНОВИК (дорожная карта).
-- Сейчас сайт работает без БД: каталог лежит в `lib/data/*.ts`, заказы и
-- сообщения — в файлах `.data/*.json` (см. `lib/commerce/file-store.ts`),
-- отзывы — только в localStorage браузера. Этот файл описывает целевую схему,
-- к которой переходит проект при подключении Supabase.
--
-- Соответствие коду:
--   products     ← Product            (lib/types.ts)
--   orders       ← OrderRecord        (lib/commerce/types.ts) без items
--   order_items  ← PricedLine[]       (lib/commerce/types.ts)
--   messages     ← ContactMessage     (lib/commerce/types.ts)
--   reviews      ← LocalReview        (lib/store/shop-store.ts) + модерация
--   promo_codes  ← PROMOS             (lib/commerce/pricing.ts)
--
-- Деньги — целые числа в рублях (копеек в демо-каталоге нет).
-- Все JSONB-поля намеренно денормализованы: каталог читается целиком и
-- фильтруется в приложении, поэтому раскладывать facets/specs по таблицам
-- ради демо-проекта не нужно. Если фильтры переедут в SQL — понадобятся
-- отдельные таблицы/индексы, см. комментарий у products.facets.
--
-- Запуск: Supabase → SQL Editor → вставить файл целиком → Run.
-- Идемпотентности нет (create table без if not exists) — файл рассчитан
-- на чистую базу. Нужны роли Supabase (anon, authenticated, service_role)
-- и схема auth (auth.users) — в обычном PostgreSQL их надо создать заранее.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 0. Общая функция для updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. products — каталог
-- ----------------------------------------------------------------------------
create table public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  sku               text not null unique,
  name              text not null,
  brand             text not null,
  family            text not null check (family in ('rods', 'reels', 'lures', 'lines', 'tackle')),
  type              text not null check (type in (
                      'spinning-rod', 'feeder-rod', 'float-rod',
                      'spinning-reel', 'baitcaster-reel', 'feeder-reel', 'float-reel',
                      'wobbler', 'soft-lure', 'spoon', 'spinner',
                      'braid', 'fluoro', 'mono',
                      'jighead', 'hook', 'leader', 'feeder', 'rig', 'float', 'sinker', 'accessory'
                    )),
  type_label        text not null,
  purpose           text[] not null default '{}',      -- spinning / feeder / float / universal
  price             integer not null check (price >= 0),
  currency          char(3) not null default 'RUB',
  short_description text not null,
  description       text[] not null default '{}',
  highlights        text[] not null default '{}',
  key_specs         jsonb not null default '[]'::jsonb, -- SpecItem[]
  spec_groups       jsonb not null default '[]'::jsonb, -- SpecGroup[]
  facets            jsonb not null default '{}'::jsonb, -- Record<string, string | number>
  images            text[] not null default '{}',       -- ['/images/products/<slug>-a.jpg', ...]
  model             jsonb not null default '{}'::jsonb, -- ModelSpec (тип и вариант 3D-модели)
  colorways         jsonb not null default '[]'::jsonb, -- Colorway[]
  badges            text[] not null default '{}',       -- 'new' | 'editor'
  compatibility     text[] not null default '{}',       -- slug'и совместимых товаров
  accessories       text[] not null default '{}',
  related           text[] not null default '{}',
  usage_tips        text[] not null default '{}',
  selector          jsonb,                              -- SelectorMeta | null
  published_at      date not null default current_date,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table  public.products is 'Каталог OMUT. Источник истины до миграции — lib/data/*.ts (41 демо-товар).';
comment on column public.products.facets is 'Нормализованные значения для фильтров каталога (например {"lengthM": 2.4, "testMaxG": 42}). Для SQL-фильтрации нужны отдельные колонки или индексы выражений.';
comment on column public.products.model is 'ModelSpec: какой процедурной 3D-моделью рендерить товар (type/variant/scale).';
comment on column public.products.images is 'Пути к пак-шотам в /public; 2 ракурса на товар.';
comment on column public.products.purpose is 'Массив назначений: spinning, feeder, float, universal.';

create index products_family_idx        on public.products (family);
create index products_type_idx          on public.products (type);
create index products_brand_idx         on public.products (brand);
create index products_price_idx         on public.products (price);
create index products_published_idx     on public.products (published_at desc);
create index products_active_idx        on public.products (is_active) where is_active;
create index products_purpose_gin_idx   on public.products using gin (purpose);
create index products_facets_gin_idx    on public.products using gin (facets jsonb_path_ops);
-- Поиск по названию в SQL (опционально, нужен pg_trgm):
--   create extension if not exists pg_trgm;
--   create index products_name_trgm_idx on public.products using gin (name gin_trgm_ops);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. orders — заказы (шапка)
-- ----------------------------------------------------------------------------
create table public.orders (
  id                       uuid primary key default gen_random_uuid(),
  number                   text not null unique,          -- «OM-261223-AB12», генератор — app/api/orders/route.ts
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  status                   text not null default 'created'
                             check (status in ('created', 'awaiting_payment', 'paid', 'fulfilling', 'shipped', 'completed', 'cancelled', 'refunded')),
  is_demo                  boolean not null default true,
  currency                 char(3) not null default 'RUB',
  subtotal                 integer not null check (subtotal >= 0),
  discount                 integer not null default 0 check (discount >= 0 and discount <= subtotal),
  shipping                 integer not null default 0 check (shipping >= 0),
  total                    integer not null check (total >= 0),
  promo_code               text,
  promo_label              text,
  free_shipping_threshold  integer not null default 8000,
  customer_name            text not null,
  customer_phone           text not null,
  customer_email           text not null,
  delivery_method          text not null check (delivery_method in ('courier', 'pickup', 'post')),
  city                     text not null,
  address                  text not null,
  comment                  text,
  payment_method           text not null check (payment_method in ('card-demo', 'cash-demo', 'card', 'sbp')),
  payment_provider         text,                          -- 'demo-noop' | 'stripe' | 'yookassa' | ...
  payment_ref              text,                          -- id платежа у провайдера
  payment_status           text not null default 'pending'
                             check (payment_status in ('pending', 'demo-skipped', 'authorized', 'paid', 'failed', 'refunded')),
  paid_at                  timestamptz,
  constraint orders_total_matches_parts check (total = subtotal - discount + shipping),
  constraint orders_number_format check (number ~ '^OM-[0-9]{6}-[A-Z0-9]{4}$')
);

comment on table  public.orders is 'Заказы. Демо-запись OrderRecord (status: "demo-created", payment.status: "demo-skipped") маппится в status = ''awaiting_payment'' / ''created'' + payment_status = ''demo-skipped'' + is_demo = true.';
comment on column public.orders.total is 'subtotal − discount + shipping. Считается на сервере (priceCart), клиентским ценам не доверяем.';
comment on column public.orders.customer_phone is 'Строка как её ввёл пользователь; нормализация — в приложении.';
comment on column public.orders.number is 'Публичный номер заказа. Используется в /api/orders/[id] и на /checkout/success.';

create index orders_created_idx   on public.orders (created_at desc);
create index orders_status_idx    on public.orders (status);
create index orders_email_idx     on public.orders (lower(customer_email));
create index orders_promo_idx     on public.orders (promo_code) where promo_code is not null;
create index orders_demo_idx      on public.orders (is_demo);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. order_items — позиции заказа (снимок цены и названия на момент покупки)
-- ----------------------------------------------------------------------------
create table public.order_items (
  id            bigint generated always as identity primary key,
  order_id      uuid not null references public.orders (id) on delete cascade,
  position      integer not null default 0 check (position >= 0),
  product_id    uuid references public.products (id) on delete set null,
  slug          text not null,                 -- слаг товара на момент заказа (остаётся, даже если товар удалён)
  name          text not null,                 -- снимок названия
  image         text,                          -- снимок главного изображения
  colorway_id   text,
  colorway_name text,
  bundle        text,                          -- метка комплекта из подбора/конфигуратора
  unit_price    integer not null check (unit_price >= 0),
  qty           smallint not null check (qty between 1 and 20), -- MAX_ITEM_QTY = 20
  line_total    integer generated always as (unit_price * qty) stored,
  unique (order_id, position)
);

comment on table public.order_items is 'Строки заказа. Цена и название фиксируются снимком, чтобы история заказов не менялась при правке каталога.';

create index order_items_order_idx   on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index order_items_slug_idx    on public.order_items (slug);

-- ----------------------------------------------------------------------------
-- 4. messages — обращения из формы /contacts
-- ----------------------------------------------------------------------------
create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  public_id   text not null unique,            -- «MSG-…», который видит пользователь после отправки
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(btrim(name)) between 2 and 80),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  topic       text not null check (char_length(btrim(topic)) between 2 and 80),
  message     text not null check (char_length(message) between 15 and 3000),
  status      text not null default 'new' check (status in ('new', 'in_progress', 'closed', 'spam')),
  ip_hash     text,                            -- sha256(ip + соль) для антиспама; сырой IP не храним
  user_agent  text,
  handled_at  timestamptz,
  handled_by  uuid references auth.users (id) on delete set null
);

comment on table  public.messages is 'Обращения с /contacts. Лимит 6 сообщений / 10 минут сейчас в памяти процесса (app/api/contact/route.ts); в продакшене — по ip_hash в БД или на edge.';
comment on column public.messages.ip_hash is 'Хэш IP для rate limit и разбора спама. Сам IP-адрес не сохраняется.';

create index messages_created_idx on public.messages (created_at desc);
create index messages_status_idx  on public.messages (status) where status = 'new';
create index messages_ip_hash_idx on public.messages (ip_hash, created_at desc);

-- ----------------------------------------------------------------------------
-- 5. reviews — отзывы (сейчас только localStorage, здесь — целевое хранилище)
-- ----------------------------------------------------------------------------
create table public.reviews (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  product_slug  text not null,
  author_name   text not null check (char_length(btrim(author_name)) between 2 and 60),
  rating        smallint not null check (rating between 1 and 5),
  body          text not null check (char_length(btrim(body)) between 15 and 1500),
  status        text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  is_demo       boolean not null default false,
  author_id     uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table  public.reviews is 'Отзывы с модерацией. На сайте показываются только отзывы, сохранённые пользователем локально (LocalReview); вымышленных отзывов и рейтингов нет.';
comment on column public.reviews.is_demo is 'Служебный флаг для тестовых записей при разработке: политика публичного чтения исключает их с витрины.';

create index reviews_product_idx on public.reviews (product_id, created_at desc);
create index reviews_public_idx  on public.reviews (status, created_at desc) where status = 'published';
create unique index reviews_one_per_author_idx on public.reviews (product_id, author_id) where author_id is not null; -- один отзыв на товар от авторизованного пользователя

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. promo_codes — промокоды (сейчас PROMOS в lib/commerce/pricing.ts)
-- ----------------------------------------------------------------------------
create table public.promo_codes (
  code         text primary key check (code = upper(code)),  -- нормализуем в верхний регистр
  type         text not null default 'percent' check (type in ('percent')),
  value        integer not null check (value between 1 and 100), -- процент скидки
  label        text not null,                                   -- «−10% на заказ»
  is_active    boolean not null default true,
  starts_at    timestamptz,
  ends_at      timestamptz,
  usage_limit  integer check (usage_limit is null or usage_limit > 0),
  used_count   integer not null default 0 check (used_count >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.promo_codes is 'Промокоды. Скидка округляется до целого рубля: round(subtotal * value / 100). Доставка бесплатна, если subtotal − discount >= 8000.';

insert into public.promo_codes (code, type, value, label) values
  ('OMUT10',     'percent', 10, '−10% на заказ'),
  ('ЧИТАЙВОДУ',  'percent', 5,  '−5% на первый заказ');

create trigger promo_codes_set_updated_at
  before update on public.promo_codes
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. RLS и права доступа
-- ----------------------------------------------------------------------------
-- Модель:
--   • anon / authenticated читают только витрину: активные товары и опубликованные отзывы.
--   • Заказы, позиции заказов, сообщения и промокоды доступны только роли service_role
--     (серверные Route Handlers). Клиент к ним напрямую не ходит.
--   • Запись отзывов/заказов/сообщений — через серверные обработчики или будущие RPC.
-- ----------------------------------------------------------------------------
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.messages    enable row level security;
alter table public.reviews     enable row level security;
alter table public.promo_codes enable row level security;

revoke all on public.products, public.orders, public.order_items, public.messages, public.reviews, public.promo_codes from anon, authenticated;
revoke all on sequence public.order_items_id_seq from anon, authenticated;

grant select on public.products to anon, authenticated;
grant select on public.reviews  to anon, authenticated;

create policy products_public_read
  on public.products for select
  to anon, authenticated
  using (is_active);

create policy reviews_public_read
  on public.reviews for select
  to anon, authenticated
  using (status = 'published' and not is_demo);

-- Политик для orders / order_items / messages / promo_codes нет:
-- при включённом RLS это означает «запрещено всё» для anon и authenticated.
-- service_role обходит RLS (bypassrls), поэтому серверные обработчики работают.

-- Будущее (когда появится авторизация покупателей): пример политики «мои заказы».
-- create policy orders_select_own
--   on public.orders for select
--   to authenticated
--   using (customer_user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 8. Заметки по миграции
-- ----------------------------------------------------------------------------
-- 1) Поиск по названию в SQL: при желании включите pg_trgm
--    (Supabase → Database → Extensions) и создайте индекс из комментария
--    к products_facets_gin_idx. Сейчас поиск работает в приложении (lib/search.ts).
-- 2) Сиды каталога: 41 товар из lib/data/*.ts → products; колонки 1:1 совпадают
--    с полями Product. Скрипт импорта появится вместе с адаптером
--    COMMERCE_DRIVER=supabase (lib/commerce/index.ts).
-- 3) Демо-заказ с status 'demo-created' из файлового хранилища маппится так:
--    status → 'created', payment_status → 'demo-skipped', is_demo → true.
-- 4) Промокоды из PROMOS уже засеяны (шаг 6). При переносе логики в БД
--    normalizePromo() = btrim + upper, как в lib/commerce/pricing.ts.
-- 5) Для реальных платежей добавьте таблицу payment_events (журнал вебхуков
--    провайдера с идемпотентностью по event_id) — в этот черновик не входит.

commit;
