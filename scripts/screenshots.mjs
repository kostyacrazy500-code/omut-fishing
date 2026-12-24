/**
 * Визуальная проверка OMUT: скриншоты ключевых страниц + интерактивные проверки.
 * Требует запущенный сервер:
 *   npm run build && npm start
 *   BASE_URL=http://localhost:3100 npm run screenshots
 *
 * Используется установленный Chrome (playwright-core без скачанных браузеров).
 * Путь можно переопределить переменной CHROME_PATH.
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const BASE = (process.env.BASE_URL ?? 'http://localhost:3100').replace(/\/+$/, '');
const OUT = path.resolve(import.meta.dirname, '..', 'docs', 'screenshots');
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
mkdirSync(OUT, { recursive: true });

/** Демо-состояние для скриншотов: корзина с промокодом, избранное и сравнение. */
const SEED = JSON.stringify({
  state: {
    cart: [
      { slug: 'vector-s762ml', qty: 1, colorwayId: 'fog' },
      { slug: 'shad-pulse-90sp', qty: 1 },
    ],
    favorites: ['vector-s762ml', 'minnow-drift-110f'],
    compare: ['vector-s762ml', 'shad-pulse-90sp', 'micro-bug-45f'],
    promo: 'OMUT10',
    recentlyViewed: ['vector-s762ml', 'helix-4000'],
    reviews: [],
  },
  version: 1,
});

const results = [];
const consoleErrors = [];
let failed = 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function check(name, fn) {
  const started = Date.now();
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  OK  ${name}  (${Date.now() - started} ms)`);
  } catch (error) {
    failed += 1;
    results.push({ name, ok: false, error: String(error?.message ?? error) });
    console.log(`  FAIL ${name}\n       ${String(error?.message ?? error).split('\n').slice(0, 4).join('\n       ')}`);
  }
}

async function newPage(context, label) {
  const page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`[${label}] console.error: ${m.text().slice(0, 300)}`);
  });
  page.on('pageerror', (e) => consoleErrors.push(`[${label}] pageerror: ${String(e).slice(0, 300)}`));
  return page;
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const step = Math.round(window.innerHeight * 0.7);
    const max = () => document.documentElement.scrollHeight - window.innerHeight;
    for (let y = 0; y <= max(); y += step) {
      window.scrollTo(0, y);
      await sleep(120);
    }
    window.scrollTo(0, max());
    await sleep(200);
    window.scrollTo(0, 0);
    await sleep(400);
  });
}

async function capture(page, file, { fullPage = false } = {}) {
  await autoScroll(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, file), fullPage, type: 'jpeg', quality: 88 });
  console.log(`       сохранено docs/screenshots/${file}`);
}

async function captureAt(page, file, locator) {
  await autoScroll(page);
  await locator.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.evaluate(() => window.scrollBy(0, -150));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 88 });
  console.log(`       сохранено docs/screenshots/${file}`);
}

async function cartCount(page) {
  const label = await page.locator('button[aria-label^="Открыть корзину:"]').first().getAttribute('aria-label');
  return Number(label?.match(/: (\d+)/)?.[1] ?? -1);
}

async function noOverflow(page, label) {
  const info = await page.evaluate(() => ({ w: window.innerWidth, docW: document.documentElement.scrollWidth }));
  assert(info.docW <= info.w + 1, `${label}: горизонтальный скролл ${info.docW} > ${info.w}`);
}

const browser = await chromium.launch({ executablePath: CHROME });

// ---------------------------------------------------------------------------
// Desktop: скриншоты и проверки с демо-состоянием
// ---------------------------------------------------------------------------
console.log('\n— Desktop 1440×900');

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU' });
await desktop.addInitScript((seed) => {
  try {
    localStorage.setItem('omut-shop-v1', seed);
  } catch {
    /* about:blank */
  }
}, SEED);
const page = await newPage(desktop, 'desktop');

await check('Главная: hero и секции отрисованы', async () => {
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(900);
  assert(await page.locator('h1').first().isVisible(), 'h1 не виден');
  await noOverflow(page, '/');
  await capture(page, 'home-desktop.jpg');
});

await check('Главная: Live 3D-акватория — модели плавают, ловятся кликом и попадают в корзину', async () => {
  await autoScroll(page);
  const live = page.locator('#live');
  await live.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const canvas = live.locator('canvas');
  await canvas.waitFor({ state: 'visible', timeout: 25000 });
  await page.waitForTimeout(1800);
  const box = await canvas.boundingBox();
  assert(box && box.width >= 1200 && box.height >= 760, `canvas акватории не на весь экран: ${JSON.stringify(box)}`);
  const gl = await canvas.evaluate((c) => {
    const ctx = c.getContext('webgl2') || c.getContext('webgl');
    return ctx ? ctx.getParameter(ctx.VERSION) : null;
  });
  assert(gl, 'WebGL-контекст акватории не создан');

  // Модели движутся по экрану: сравниваем композитные кадры canvas (toDataURL у WebGL без
  // preserveDrawingBuffer всегда возвращает пустой буфер, поэтому снимаем элемент целиком).
  const grab = () => canvas.screenshot({ type: 'png' });
  let a = Buffer.alloc(0);
  let b = Buffer.alloc(0);
  let tries = 0;
  do {
    a = await grab();
    await page.waitForTimeout(500);
    b = await grab();
    tries += 1;
  } while (a.equals(b) && tries < 8);
  assert(!a.equals(b), 'модели в акватории не двигаются');

  // Режим «Приманивать» переключается и притягивает модели к курсору
  const lure = live.getByRole('button', { name: 'Приманивать' });
  await lure.click();
  assert((await lure.getAttribute('aria-pressed')) === 'true', 'режим «Приманивать» не включился');

  // Ловим модель прямым кликом по сцене: сканируем сетку точек, пока не попадём в hit-proxy
  const card = live.locator('.live-card');
  let caught = false;
  outer: for (let gy = 0; gy < 5; gy += 1) {
    for (let gx = 0; gx < 8; gx += 1) {
      const x = box.x + 110 + gx * ((box.width - 220) / 7);
      const y = box.y + 170 + gy * ((box.height - 400) / 4);
      await page.mouse.click(x, y);
      await page.waitForTimeout(130);
      if (await card.isVisible()) {
        caught = true;
        break outer;
      }
    }
  }
  assert(caught, 'не удалось поймать модель кликом по сцене');
  const firstCatch = (await card.innerText()).replace(/\s+/g, ' ');
  assert(/₽/.test(firstCatch) && /В корзину/i.test(firstCatch), 'карточка улова без цены или кнопки: ' + firstCatch.slice(0, 120));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'live-3d-desktop.jpg'), type: 'jpeg', quality: 88 });
  console.log('       сохранено docs/screenshots/live-3d-desktop.jpg');

  // Чип выбирает конкретный товар, кнопка в карточке кладёт его в корзину
  await live.getByRole('button', { name: /Shad Pulse 90 SP/ }).click();
  await page.waitForTimeout(300);
  const cardText = (await card.innerText()).replace(/\s+/g, ' ');
  assert(cardText.includes('Shad Pulse 90 SP') && cardText.includes('1 690 ₽'), 'карточка чипа: ' + cardText.slice(0, 160));
  const before = await cartCount(page);
  await card.getByRole('button', { name: /В корзину/ }).click();
  await page.getByText('Добавлено в корзину').first().waitFor({ state: 'visible', timeout: 5000 });
  assert((await cartCount(page)) === before + 1, 'счётчик корзины не увеличился после улова');
  await live.getByRole('button', { name: 'Закрыть карточку улова' }).click();
  await card.waitFor({ state: 'hidden', timeout: 4000 });
  await noOverflow(page, '/ (live)');
});

await check('Каталог: фильтры и сетка товаров', async () => {
  await page.goto(`${BASE}/catalog`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByRole('tab', { name: /^Все/ }).waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(700);
  await noOverflow(page, '/catalog');
  await capture(page, 'catalog-desktop.jpg');
});

await check('Карточка: 3D-сцена рендерится, автоповорот останавливается', async () => {
  await page.goto(`${BASE}/product/vector-s762ml`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: '3D', exact: true }).click();
  const canvas = page.locator('canvas').first();
  await canvas.waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(2200);
  const info = await canvas.evaluate((c) => {
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    return { w: c.width, h: c.height, gl: gl ? gl.getParameter(gl.VERSION) : null };
  });
  assert(info.w > 200 && info.h > 200, `canvas слишком мал: ${JSON.stringify(info)}`);
  assert(info.gl, 'WebGL-контекст не создан');

  const grab = () => canvas.evaluate((c) => c.toDataURL('image/png'));
  let a = '';
  let b = '';
  let tries = 0;
  do {
    a = await grab();
    await page.waitForTimeout(650);
    b = await grab();
    tries += 1;
  } while (a === b && tries < 8);
  assert(a !== b, 'автоповорот не работает');

  await page.getByRole('button', { name: 'Остановить автоповорот' }).click();
  await page.waitForTimeout(2200);
  const stoppedA = await grab();
  await page.waitForTimeout(900);
  const stoppedB = await grab();
  assert(stoppedA === stoppedB, 'после остановки кадры продолжают меняться');

  await capture(page, 'product-desktop.jpg');
});

await check('Конфигуратор: проверки совместимости и оценка баланса', async () => {
  await page.goto(`${BASE}/configurator`, { waitUntil: 'networkidle', timeout: 90000 });
  const meter = page.getByRole('meter', { name: 'Оценка баланса конфигурации' });
  await meter.waitFor({ state: 'visible', timeout: 15000 });
  const balance = Number(await meter.getAttribute('aria-valuenow'));
  assert(balance > 0 && balance <= 100, `некорректный баланс: ${balance}`);
  await captureAt(page, 'configurator-desktop.jpg', page.getByRole('heading', { name: 'Аудит вашей снасти' }));
});

await check('Подбор снасти: мастер из 5 шагов', async () => {
  await page.goto(`${BASE}/selector`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(900);
  assert(/шаг 1 из 5/i.test(await page.locator('body').innerText()), 'нет шага 1 из 5');
  await capture(page, 'selector-desktop.jpg');
});

await check('Сравнение: три товара в таблице', async () => {
  await page.goto(`${BASE}/compare`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(900);
  const body = await page.locator('body').innerText();
  assert(body.includes('Vector S 762 ML'), 'нет Vector S 762 ML');
  assert(body.includes('Shad Pulse 90 SP'), 'нет Shad Pulse 90 SP');
  await capture(page, 'compare-desktop.jpg', { fullPage: true });
});

await check('Корзина: промокод OMUT10, скидка и итог сходятся', async () => {
  await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.locator('button[aria-label="Убрать промокод"]').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(600);
  const rows = await page.evaluate(() => {
    const dl = document.querySelector('aside dl');
    const out = {};
    for (const row of dl.querySelectorAll(':scope > div')) {
      out[row.querySelector('dt')?.textContent?.trim() ?? '?'] = row.querySelector('dd')?.textContent?.trim() ?? '';
    }
    return out;
  });
  const money = (text) => Number(String(text).replace(/[^\d]/g, ''));
  const subtotalKey = Object.keys(rows).find((key) => key.startsWith('Товары'));
  const discountKey = Object.keys(rows).find((key) => key.startsWith('Скидка по промокоду OMUT10'));
  assert(subtotalKey && discountKey && rows['К оплате'], 'нет строк итога: ' + Object.keys(rows).join(' | '));
  assert(money(rows[subtotalKey]) === 14590, 'subtotal: ' + rows[subtotalKey]);
  assert(money(rows[discountKey]) === 1459, 'скидка: ' + rows[discountKey]);
  assert(money(rows['К оплате']) === 13131, 'итог: ' + rows['К оплате']);
  await capture(page, 'cart-desktop.jpg', { fullPage: true });
});

await check('Статья журнала: hero и текст', async () => {
  await page.goto(`${BASE}/journal/chitat-vodu-spinning`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(900);
  assert(await page.locator('h1').first().isVisible(), 'h1 не виден');
  await capture(page, 'article-desktop.jpg');
});

await check('Поиск: Ctrl+K, запрос «воблер», Escape закрывает', async () => {
  await page.goto(`${BASE}/journal`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(700);
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Поиск по сайту' });
  await dialog.waitFor({ state: 'visible', timeout: 6000 });
  await dialog.locator('input').first().fill('воблер');
  await dialog.locator('[role="option"]').first().waitFor({ state: 'visible', timeout: 6000 });
  const options = await dialog.locator('[role="option"]').count();
  assert(options > 0, 'поиск не нашёл результатов');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden', timeout: 5000 });
});

await check('Каталог: вкладка «Катушки» оставляет 5 позиций', async () => {
  await page.goto(`${BASE}/catalog`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByRole('tab', { name: /^Катушки/ }).click();
  await page.waitForTimeout(500);
  const countText = (await page.locator('p[aria-live="polite"]').first().innerText()).replace(/\s+/g, ' ').trim();
  assert(/^5 позиц/i.test(countText), 'счётчик: ' + countText);
});

// ---------------------------------------------------------------------------
// Desktop без демо-состояния: добавление в корзину
// ---------------------------------------------------------------------------
console.log('\n— Интерактив без предзаполненного состояния');

const clean = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU' });
const cleanPage = await newPage(clean, 'clean');

await check('«В корзину»: товар добавлен, drawer открыт, счётчик = 1', async () => {
  await cleanPage.goto(`${BASE}/product/shad-pulse-90sp`, { waitUntil: 'networkidle', timeout: 90000 });
  await cleanPage.waitForTimeout(700);
  assert((await cartCount(cleanPage)) === 0, 'корзина должна быть пуста');
  await cleanPage.getByRole('button', { name: /^В корзину · / }).click();
  const drawer = cleanPage.getByRole('dialog', { name: 'Корзина' });
  await drawer.waitFor({ state: 'visible', timeout: 6000 });
  await cleanPage.getByText('Добавлено в корзину').first().waitFor({ state: 'visible', timeout: 6000 });
  assert((await cartCount(cleanPage)) === 1, 'счётчик корзины не равен 1');
  await drawer.getByRole('button', { name: 'Закрыть корзину' }).click();
  await drawer.waitFor({ state: 'hidden', timeout: 5000 });
});

// ---------------------------------------------------------------------------
// Mobile 390×844
// ---------------------------------------------------------------------------
console.log('\n— Mobile 390×844');

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  locale: 'ru-RU',
  isMobile: true,
  hasTouch: true,
});
await mobile.addInitScript((seed) => {
  try {
    localStorage.setItem('omut-shop-v1', seed);
  } catch {
    /* about:blank */
  }
}, SEED);
const mpage = await newPage(mobile, 'mobile');

await check('Мобильная главная: нет горизонтального скролла', async () => {
  await mpage.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 90000 });
  await mpage.waitForTimeout(900);
  await noOverflow(mpage, '/');
  await capture(mpage, 'home-mobile.jpg');
});

await check('Мобильная Live 3D-акватория: canvas на весь экран, чип открывает карточку', async () => {
  const live = mpage.locator('#live');
  await live.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const canvas = live.locator('canvas');
  await canvas.waitFor({ state: 'visible', timeout: 25000 });
  await mpage.waitForTimeout(1800);
  const box = await canvas.boundingBox();
  assert(box && box.width >= 380 && box.height >= 780, `canvas на mobile: ${JSON.stringify(box)}`);
  await noOverflow(mpage, '/ (live)');
  await live.getByRole('button', { name: /Helix 4000/ }).click();
  const card = mpage.locator('.live-card');
  await card.waitFor({ state: 'visible', timeout: 5000 });
  assert((await card.innerText()).includes('Helix 4000'), 'карточка улова на mobile без Helix 4000');
  await mpage.waitForTimeout(700);
  await mpage.screenshot({ path: path.join(OUT, 'live-3d-mobile.jpg'), type: 'jpeg', quality: 88 });
  console.log('       сохранено docs/screenshots/live-3d-mobile.jpg');
  await noOverflow(mpage, '/ (live, карточка)');
  await live.getByRole('button', { name: 'Закрыть карточку улова' }).click();
  await card.waitFor({ state: 'hidden', timeout: 4000 });
});

await check('Мобильное меню: открывается и ведёт в каталог', async () => {
  await mpage.getByRole('button', { name: 'Открыть меню' }).click();
  const menu = mpage.locator('#mobile-menu');
  await menu.waitFor({ state: 'visible', timeout: 5000 });
  await mpage.waitForTimeout(700);
  await mpage.screenshot({ path: path.join(OUT, 'menu-mobile.jpg'), type: 'jpeg', quality: 88 });
  console.log('       сохранено docs/screenshots/menu-mobile.jpg');
  await menu.locator('a[href="/catalog"]').first().click();
  await mpage.waitForURL(/\/catalog$/, { timeout: 10000 });
  await menu.waitFor({ state: 'hidden', timeout: 5000 });
  await mpage.waitForTimeout(700);
  await noOverflow(mpage, '/catalog');
});

await check('Мобильная карточка: 3D-сцена запускается', async () => {
  await mpage.goto(`${BASE}/product/vector-s762ml`, { waitUntil: 'networkidle', timeout: 90000 });
  await mpage.waitForTimeout(900);
  await mpage.getByRole('button', { name: '3D', exact: true }).click();
  await mpage.locator('canvas').first().waitFor({ state: 'visible', timeout: 20000 });
  await mpage.waitForTimeout(2200);
  await noOverflow(mpage, '/product (3D)');
  const box = await mpage.locator('canvas').first().boundingBox();
  assert(box && box.width > 250 && box.height > 250, 'canvas на mobile слишком мал');
  await mpage.screenshot({ path: path.join(OUT, 'product-mobile.jpg'), type: 'jpeg', quality: 88 });
  console.log('       сохранено docs/screenshots/product-mobile.jpg');
});

// ---------------------------------------------------------------------------
// Reduced motion
// ---------------------------------------------------------------------------
console.log('\n— prefers-reduced-motion');

const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU', reducedMotion: 'reduce' });
const rpage = await newPage(reduced, 'reduced-motion');

await check('reduced-motion: без Lenis и скрытых Reveal-блоков', async () => {
  await rpage.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 90000 });
  await rpage.waitForTimeout(1500);
  const info = await rpage.evaluate(() => ({
    lenis: document.documentElement.classList.contains('lenis'),
    hidden: [...document.querySelectorAll('main *')].filter((el) => {
      const style = getComputedStyle(el);
      return style.opacity === '0' && el.getBoundingClientRect().height > 20 && !el.closest('[aria-hidden="true"]');
    }).length,
  }));
  assert(!info.lenis, 'Lenis запущен при reduced-motion');
  assert(info.hidden === 0, `скрытых блоков: ${info.hidden}`);
});

await check('reduced-motion: Live 3D-акватория статична, но товар поймать можно', async () => {
  const live = rpage.locator('#live');
  await live.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const canvas = live.locator('canvas');
  await canvas.waitFor({ state: 'visible', timeout: 25000 });
  await rpage.waitForTimeout(1500);
  const grab = () => canvas.screenshot({ type: 'png' });
  const a = await grab();
  await rpage.waitForTimeout(700);
  const b = await grab();
  assert(a.equals(b), 'при reduced-motion модели продолжают двигаться');
  assert((await live.locator('.live-sweep').count()) === 0, 'декоративный луч остался при reduced-motion');
  await live.getByRole('button', { name: /Cyclone 12/ }).click();
  const card = live.locator('.live-card');
  await card.waitFor({ state: 'visible', timeout: 5000 });
  assert((await card.innerText()).includes('Cyclone 12'), 'карточка улова при reduced-motion без Cyclone 12');
  await live.getByRole('button', { name: 'Закрыть карточку улова' }).click();
});

await Promise.all([desktop.close(), clean.close(), mobile.close(), reduced.close()]);
await browser.close();

// ---------------------------------------------------------------------------
// Итоги
// ---------------------------------------------------------------------------
console.log('\n================ ИТОГ ================');
const passed = results.filter((r) => r.ok).length;
console.log(`Проверок: ${results.length}, успешно: ${passed}, провалено: ${failed}`);
if (failed) {
  for (const r of results.filter((x) => !x.ok)) console.log(`  FAIL: ${r.name} — ${r.error}`);
}
const uniqueErrors = [...new Set(consoleErrors)];
console.log(`Ошибок в консоли: ${uniqueErrors.length}`);
for (const error of uniqueErrors) console.log('  -', error);
process.exitCode = failed || uniqueErrors.length ? 1 : 0;
