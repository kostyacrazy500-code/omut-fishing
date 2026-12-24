# Источники изображений, шрифтов и данных

В проекте **OMUT** нет фотографий, сгенерированных ИИ, и нет заимствованных фото товаров.
Все изображения делятся на две группы:

1. **Пак-шоты товаров (82 файла)** — собственные 3D-рендеры, снятые с процедурных Three.js-моделей этого же проекта.
2. **Редакционные фотографии (14 файлов)** — стоковые снимки с Pexels и Unsplash, скачанные для оформления редакционных блоков.

Ниже — соответствие файлов исходникам. Для каждого файла указана точная ссылка, по которой он был загружен; файлы уменьшены и пересжаты для веба.

---

## 1. Редакционные фотографии

| Файл в проекте | Где используется | Источник | Ссылка на исходник |
| --- | --- | --- | --- |
| `public/images/hero/hero-lake.jpg` | Hero главной страницы, OG-изображение сайта по умолчанию (`app/layout.tsx`) | Unsplash · `us-lake-mist` | <https://images.unsplash.com/photo-1779378027650-3930e4d9f429> |
| `public/images/editorial/about-canoe.jpg` | Главная, блок «Честно о проекте» (`components/home/HonestSection.tsx`) | Pexels · фото №4160530 | <https://images.pexels.com/photos/4160530/pexels-photo-4160530.jpeg> |
| `public/images/editorial/angler-river.jpg` | Коллекция «Оснастки и аксессуары» | Pexels · фото №14848553 | <https://images.pexels.com/photos/14848553/pexels-photo-14848553.jpeg> |
| `public/images/editorial/boat-mist.jpg` | Страница «О проекте»: hero и OG-обложка | Unsplash · `us-boat-mist` | <https://images.unsplash.com/photo-1745205311777-82888bb1f691> |
| `public/images/editorial/float-detail.jpg` | Обложка статьи «Огрузка поплавка: почему антенна должна быть над водой» | Pexels · фото №32065952 | <https://images.pexels.com/photos/32065952/pexels-photo-32065952.jpeg> |
| `public/images/editorial/fog-angler.jpg` | Страница «О проекте»: hero-фон | Pexels · фото №14853049 | <https://images.pexels.com/photos/14853049/pexels-photo-14853049.jpeg> |
| `public/images/editorial/method-feeder.jpg` | Коллекция «Фидер», подбор снасти, обложка статьи «Вес кормушки на фидере» | Pexels · фото №14195460 | <https://images.pexels.com/photos/14195460/pexels-photo-14195460.jpeg> |
| `public/images/editorial/method-float.jpg` | Коллекция «Поплавочная ловля», подбор снасти | Pexels · фото №10418936 | <https://images.pexels.com/photos/10418936/pexels-photo-10418936.jpeg> |
| `public/images/editorial/method-spinning.jpg` | Коллекция «Спиннинг», подбор снасти | Pexels · фото №8566157 | <https://images.pexels.com/photos/8566157/pexels-photo-8566157.jpeg> |
| `public/images/editorial/reel-macro.jpg` | Обложка статьи «Уход за снастями: что продлевает жизнь удилищу и катушке» | Unsplash · `us-reel-black` | <https://images.unsplash.com/photo-1564760582908-ce835ea7ed53> |
| `public/images/editorial/rod-dawn.jpg` | Коллекция «Удилища», обложка статьи «Читать воду: где спиннингист ищет рыбу» | Pexels · фото №28530017 | <https://images.pexels.com/photos/28530017/pexels-photo-28530017.jpeg> |
| `public/images/editorial/rod-dock.jpg` | Коллекция «Катушки» | Unsplash · `us-rod-dock` | <https://images.unsplash.com/photo-1637875702031-660145218281> |
| `public/images/editorial/rod-dusk.jpg` | Коллекция «Лески и шнуры» | Pexels · фото №12493869 | <https://images.pexels.com/photos/12493869/pexels-photo-12493869.jpeg> |
| `public/images/editorial/spin-hands.jpg` | Коллекция «Приманки» | Pexels · фото №39854 | <https://images.pexels.com/photos/39854/fisherman-fishing-reel-river-39854.jpeg> |

Страницы авторов на Pexels/Unsplash при подготовке не сохранялись, поэтому здесь не приводятся: указаны только проверенные ссылки на сами файлы и идентификаторы.

### Что сделано с исходниками

Файлы уменьшены и пересжаты для веба, часть — обрезана под нужные пропорции карточек и обложек (например, `rod-dusk.jpg`: 1400×2100 → 1200×1800, `fog-angler.jpg`: 1800×1013 → 1600×900). Содержимое снимков не изменялось: нет дорисовки, замены объектов или генерации.

### Лицензии

- **Pexels License** — <https://www.pexels.com/license/>: бесплатное использование, в том числе коммерческое, без обязательной атрибуции; запрещена перепродажа копий как самостоятельного товара и создание порочащих изображений.
- **Unsplash License** — <https://unsplash.com/license>: бесплатное использование, в том числе коммерческое, без обязательного указания автора; запрещена продажа немодифицированных копий и сборка конкурирующего сервиса.

Атрибуция в этом файле приведена добровольно — чтобы источник каждого кадра был прослеживаем.

### Что рассматривалось, но не вошло

При подборе обложек просматривались и другие кадры Pexels и Unsplash, но в проект они не попали и в `public/` отсутствуют. В сборке используются только 14 файлов из таблицы выше.

---

## 2. Пак-шоты товаров — собственные рендеры

`public/images/products/<slug>-a.jpg` и `<slug>-b.jpg` — **82 файла** (41 товар × 2 ракурса), 900×1125 px, JPEG q90.

- Сняты скриптом `scripts/render-packshots.mjs` (Playwright + headless Chrome) со служебного маршрута `/render/[slug]?view=a|b`.
- В основе — процедурные 3D-модели из `components/three/` (Three.js 0.188, `@react-three/fiber`, `@react-three/drei`): 16 типов моделей, собранных из примитивов кодом.
- Это не фотографии реальных товаров: все товары, бренды, цены и характеристики в каталоге — **вымышленные, демонстрационные**.
- Перерендер: `npm run render:packshots` (см. `README.md`, раздел «Скрипты»).

---

## 3. Шрифты

Подключены локально через `@fontsource-variable` (файлы шрифтов лежат в `node_modules` и попадают в сборку; внешние CDN не используются).

| Шрифт | Роль | Лицензия | Пакет |
| --- | --- | --- | --- |
| Unbounded (variable) | Дисплейный: заголовки, логотип, цифры | SIL Open Font License 1.1 | `@fontsource-variable/unbounded` |
| Manrope (variable) | Текстовый: интерфейс и основной текст | SIL Open Font License 1.1 | `@fontsource-variable/manrope` |
| JetBrains Mono (variable) | Моноширинный: метки, артикулы, технические подписи | SIL Open Font License 1.1 | `@fontsource-variable/jetbrains-mono` |

---

## 4. Иконки и графика

- **UI-иконки** — [Lucide](https://lucide.dev) (`lucide-react`), лицензия ISC.
- **Логотип, фавиконка** (`app/icon.svg`), декоративные подложки, шкалы и схемы — нарисованы в проекте средствами SVG/CSS/Canvas.

---

## 5. Данные

Товары, коллекции, статьи, бренды, отзывы, промокоды, адреса и контакты — **демонстрационные**. Совпадения с реальными компаниями, моделями и людьми случайны. Единственный e-mail `hello@omut.example` зарезервирован стандартом RFC 2606 для примеров и не является реальным ящиком. Подробнее — в `README.md`, раздел «Демо-данные и ограничения».
