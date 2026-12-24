#!/usr/bin/env node
/**
 * OMUT smoke test.
 *
 * Runs against a production (or dev) server:
 *   npm run build
 *   npm run start -- -p 3100
 *   set BASE_URL=http://localhost:3100 && npm run test:smoke   (PowerShell: $env:BASE_URL="http://localhost:3100")
 *
 * Zero dependencies — uses Node's built-in fetch (Node 18+).
 * Note: creating orders writes demo records into .data/orders.json, sending the
 * contact form writes into .data/messages.json. That is expected for a demo.
 */

const BASE = (process.env.BASE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

const results = [];
let currentSection = '';

function section(name) {
  currentSection = name;
  console.log(`\n— ${name}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function check(name, fn) {
  const started = Date.now();
  try {
    await fn();
    results.push({ section: currentSection, name, ok: true, ms: Date.now() - started });
    console.log(`  ✓ ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    results.push({ section: currentSection, name, ok: false, ms: Date.now() - started, error: message });
    console.log(`  ✗ ${name}\n      ${message}`);
  }
}

async function request(path, init = {}) {
  const response = await fetch(`${BASE}${path}`, { redirect: 'manual', ...init });
  const text = await response.text();
  return { response, text };
}

async function jsonRequest(path, init = {}) {
  const { response, text } = await request(path, init);
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = null;
  }
  return { response, body, text };
}

const postJson = (path, data, headers = {}) =>
  jsonRequest(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(data),
  });

const CUSTOMER = {
  name: 'Тестовый Покупатель',
  phone: '+7 900 000-00-00',
  email: 'smoke@example.com',
  city: 'Тестоград',
  address: 'ул. Проверочная, д. 1, кв. 1',
  deliveryMethod: 'courier',
  paymentMethod: 'card-demo',
  comment: 'Smoke-тест, заказ демонстрационный.',
};

function round(value) {
  return Math.round(value * 100) / 100;
}

async function main() {
  console.log(`OMUT smoke → ${BASE}`);

  /* ------------------------------------------------------------------ */
  section('Страницы и sitemap');

  let sitemapPaths = [];

  await check('GET / — 200, ключевой контент и lang="ru"', async () => {
    const { response, text } = await request('/');
    assert(response.status === 200, `status ${response.status}`);
    assert(text.includes('lang="ru"'), 'нет lang="ru"');
    assert(text.includes('Читай'), 'нет заголовка «Читай»');
    assert(text.toLowerCase().includes('омут'), 'нет названия бренда');
  });

  await check('GET /sitemap.xml — 200, 60 URL (7 статических + 8 разделов + 41 товар + 4 статьи)', async () => {
    const { response, text } = await request('/sitemap.xml');
    assert(response.status === 200, `status ${response.status}`);
    const locs = [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert(locs.length === 60, `ожидалось 60 URL, получено ${locs.length}`);
    sitemapPaths = locs.map((loc) => {
      const url = new URL(loc);
      return url.pathname;
    });
    assert(sitemapPaths.includes('/'), 'нет главной');
    assert(sitemapPaths.includes('/catalog'), 'нет /catalog');
    assert(sitemapPaths.includes('/product/vector-s762ml'), 'нет товара');
    assert(sitemapPaths.includes('/journal/chitat-vodu-spinning'), 'нет статьи');
    assert(sitemapPaths.filter((p) => p.startsWith('/product/')).length === 41, 'товаров в sitemap не 41');
    assert(sitemapPaths.filter((p) => p.startsWith('/journal/')).length === 4, 'статей в sitemap не 4');
  });

  await check('Все URL из sitemap отвечают 200', async () => {
    assert(sitemapPaths.length > 0, 'sitemap не разобран');
    const failures = [];
    const queue = [...sitemapPaths];
    const workers = Array.from({ length: 6 }, async () => {
      while (queue.length > 0) {
        const path = queue.shift();
        const { response, text } = await request(path);
        if (response.status !== 200) failures.push(`${path} → ${response.status}`);
        else if (!/<html[^>]+lang="ru"/i.test(text)) failures.push(`${path} → нет lang="ru"`);
        else if (/name="robots" content="noindex"/i.test(text)) failures.push(`${path} → неожиданный noindex`);
      }
    });
    await Promise.all(workers);
    assert(failures.length === 0, failures.slice(0, 6).join('; '));
  });

  const KEY_PAGES = [
    ['/catalog', ['Каталог']],
    ['/catalog?q=%D0%B2%D0%BE%D0%B1%D0%BB%D0%B5%D1%80', ['воблер']],
    ['/spinning', ['Спиннинг']],
    ['/feeder', ['Фидер']],
    ['/float', ['Поплавочная']],
    ['/lures', ['Приманки']],
    ['/reels', ['Катушки']],
    ['/rods', ['Удилища']],
    ['/lines', ['Лески']],
    ['/tackle', ['Оснастки']],
    ['/journal', ['Журнал']],
    ['/journal/chitat-vodu-spinning', ['Читать воду']],
    ['/product/vector-s762ml', ['Vector', 'Технический паспорт']],
    ['/selector', ['Подбор']],
    ['/configurator', ['Конфигуратор']],
    ['/about', ['Что здесь настоящее']],
    ['/contacts', ['Форма обратной связи']],
    ['/compare', ['Сравнение']],
    ['/favorites', ['Избранное']],
    ['/cart', ['Корзина']],
    ['/checkout', ['Оформление']],
    ['/checkout/success', ['Заказ']],
    ['/manifest.webmanifest', ['ОМУТ']],
  ];

  for (const [path, markers] of KEY_PAGES) {
    await check(`GET ${path} — 200 и маркеры`, async () => {
      const { response, text } = await request(path);
      assert(response.status === 200, `status ${response.status}`);
      for (const marker of markers) {
        assert(text.includes(marker), `нет текста «${marker}»`);
      }
    });
  }

  await check('JSON-LD присутствует на главной, товаре и статье', async () => {
    for (const path of ['/', '/product/vector-s762ml', '/journal/chitat-vodu-spinning']) {
      const { text } = await request(path);
      assert(text.includes('application/ld+json'), `${path}: нет JSON-LD`);
    }
    const { text: article } = await request('/journal/chitat-vodu-spinning');
    assert(article.includes('"@type":"Article"'), 'нет Article JSON-LD');
    assert(article.includes('"@type":"BreadcrumbList"'), 'нет BreadcrumbList JSON-LD');
  });

  await check('GET /robots.txt — правила и sitemap', async () => {
    const { response, text } = await request('/robots.txt');
    assert(response.status === 200, `status ${response.status}`);
    assert(/sitemap:\s*https?:\/\/\S+\/sitemap\.xml/i.test(text), 'нет строки Sitemap');
    for (const rule of ['/api/', '/cart', '/checkout', '/compare', '/favorites', '/render/']) {
      assert(new RegExp(`Disallow:\\s*${rule.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(text), `нет Disallow ${rule}`);
    }
    assert(/User-Agent:\s*\*/i.test(text), 'нет User-Agent: *');
  });

  await check('Манифест — валидный JSON с именем и иконкой', async () => {
    const { response, body } = await jsonRequest('/manifest.webmanifest');
    assert(response.status === 200, `status ${response.status}`);
    assert(body && typeof body === 'object', 'не JSON');
    assert(body.name && body.short_name, 'нет name/short_name');
    assert(Array.isArray(body.icons) && body.icons.length > 0, 'нет icons');
    assert(body.theme_color === '#05110f', 'неожиданный theme_color');
  });

  await check('404 — неизвестная страница, товар и статья', async () => {
    for (const path of ['/definitely-not-a-page-omut', '/product/not-a-real-product', '/journal/not-a-real-article']) {
      const { response, text } = await request(path);
      assert(response.status === 404, `${path}: status ${response.status}`);
      assert(text.includes('На этой глубине ничего нет'), `${path}: нет текста 404-страницы`);
    }
  });

  await check('Заголовки безопасности и отсутствие X-Powered-By', async () => {
    const { response } = await request('/');
    assert(response.headers.get('x-content-type-options') === 'nosniff', 'нет X-Content-Type-Options');
    assert(response.headers.get('referrer-policy') === 'strict-origin-when-cross-origin', 'нет Referrer-Policy');
    assert(response.headers.get('x-frame-options') === 'SAMEORIGIN', 'нет X-Frame-Options');
    assert(response.headers.get('x-powered-by') === null, 'присутствует X-Powered-By');
  });

  /* ------------------------------------------------------------------ */
  section('API заказов');

  let orderId = '';
  let orderTotals = null;

  await check('POST /api/orders — битый JSON → 400', async () => {
    const { response, body } = await jsonRequest('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-json',
    });
    assert(response.status === 400, `status ${response.status}`);
    assert(body && body.ok === false && typeof body.error === 'string', 'неверный формат ошибки');
  });

  await check('POST /api/orders — пустое тело → 422 с полями items и customer', async () => {
    const { response, body } = await postJson('/api/orders', {});
    assert(response.status === 422, `status ${response.status}`);
    assert(body && body.ok === false, 'ok должен быть false');
    assert(body.fields && body.fields.items, 'нет fields.items');
    assert(body.fields && body.fields.customer, 'нет fields.customer');
  });

  await check('POST /api/orders — неизвестный товар → 422 fields.items', async () => {
    const { response, body } = await postJson('/api/orders', {
      items: [{ slug: 'unknown-product-xyz', qty: 1 }],
      customer: CUSTOMER,
    });
    assert(response.status === 422, `status ${response.status}`);
    assert(body && body.fields && body.fields.items, 'нет fields.items');
  });

  await check('POST /api/orders — количество 0 и 25 → 422 fields.items', async () => {
    for (const qty of [0, 25]) {
      const { response, body } = await postJson('/api/orders', {
        items: [{ slug: 'vector-s762ml', qty }],
        customer: CUSTOMER,
      });
      assert(response.status === 422, `qty ${qty}: status ${response.status}`);
      assert(body && body.fields && body.fields.items, `qty ${qty}: нет fields.items`);
    }
  });

  await check('POST /api/orders — неверный промокод → 422 fields.promoCode', async () => {
    const { response, body } = await postJson('/api/orders', {
      items: [{ slug: 'vector-s762ml', qty: 1 }],
      promoCode: 'NOT-A-CODE',
      customer: CUSTOMER,
    });
    assert(response.status === 422, `status ${response.status}`);
    assert(body && body.fields && body.fields.promoCode, 'нет fields.promoCode');
  });

  await check('POST /api/orders — валидный заказ с OMUT10 → 201 и пересчёт цен сервером', async () => {
    const { response, body } = await postJson('/api/orders', {
      items: [
        // price/lineTotal подложены намеренно: сервер обязан их игнорировать.
        { slug: 'vector-s762ml', qty: 2, colorwayId: 'first', bundle: 'Smoke-тест', price: 1, lineTotal: 1 },
        { slug: 'shad-pulse-90sp', qty: 1 },
      ],
      promoCode: 'OMUT10',
      customer: CUSTOMER,
    });
    assert(response.status === 201, `status ${response.status}: ${body && body.error}`);
    assert(body && body.ok === true, 'ok должен быть true');
    const { order, payment } = body.data;
    assert(/^OM-\d{6}-[A-Z0-9]{4}$/.test(order.id), `неверный формат номера: ${order.id}`);
    assert(order.status === 'demo-created' && order.demo === true, 'неверный статус заказа');
    assert(payment && payment.status === 'demo-skipped' && typeof payment.message === 'string', 'неверный ответ оплаты');
    assert(order.items.length === 2, 'в заказе должно быть 2 строки');
    for (const line of order.items) {
      assert(typeof line.price === 'number' && line.price > 1, `цена не пересчитана: ${line.price}`);
      assert(line.lineTotal === line.price * line.qty, `lineTotal ${line.lineTotal} != price*qty`);
    }
    const subtotal = order.items.reduce((sum, l) => sum + l.lineTotal, 0);
    const t = order.totals;
    assert(t.subtotal === subtotal, `subtotal ${t.subtotal} != ${subtotal}`);
    assert(t.discount === Math.round((subtotal * 10) / 100), `discount ${t.discount}`);
    const payable = subtotal - t.discount;
    assert(t.shipping === (payable >= 8000 ? 0 : 490), `shipping ${t.shipping}`);
    assert(t.total === payable + t.shipping, `total ${t.total} != ${payable + t.shipping}`);
    assert(t.promoCode === 'OMUT10', 'промокод не применён');
    assert(order.customer.address === CUSTOMER.address, 'адрес курьера изменён');
    orderId = order.id;
    orderTotals = t;
  });

  await check('GET /api/orders/[id] — заказ находится и совпадает с созданным', async () => {
    assert(orderId, 'нет orderId');
    const { response, body } = await jsonRequest(`/api/orders/${orderId}`);
    assert(response.status === 200, `status ${response.status}`);
    assert(body && body.ok === true && body.data.order.id === orderId, 'id не совпал');
    assert(body.data.order.totals.total === orderTotals.total, 'сумма не совпала');
    assert(body.data.payment && body.data.payment.status === 'demo-skipped', 'нет данных демо-оплаты');
  });

  await check('GET /api/orders/[id] — неизвестный номер → 404', async () => {
    const { response, body } = await jsonRequest('/api/orders/OM-000000-ZZZZ');
    assert(response.status === 404, `status ${response.status}`);
    assert(body && body.ok === false, 'ok должен быть false');
  });

  await check('POST /api/orders — самовывоз подменяет адрес, дешёвый заказ получает доставку 490 ₽', async () => {
    const { response, body } = await postJson('/api/orders', {
      items: [{ slug: 'split-shot', qty: 1 }],
      customer: { ...CUSTOMER, deliveryMethod: 'pickup', paymentMethod: 'cash-demo', address: 'что угодно' },
    });
    assert(response.status === 201, `status ${response.status}: ${body && body.error}`);
    const { order } = body.data;
    assert(order.customer.address === 'Самовывоз со склада (демо)', `адрес: ${order.customer.address}`);
    assert(order.totals.discount === 0, 'скидка без промокода');
    assert(order.totals.subtotal < 8000, 'ожидался дешёвый заказ');
    assert(order.totals.shipping === 490, `shipping ${order.totals.shipping}`);
    assert(order.totals.total === order.totals.subtotal + 490, 'total не совпал');
  });

  await check('POST /api/orders — ошибки валидации контактов → 422 с полями', async () => {
    const { response, body } = await postJson('/api/orders', {
      items: [{ slug: 'vector-s762ml', qty: 1 }],
      customer: { ...CUSTOMER, name: 'А', phone: '123', email: 'nope', city: '', address: 'x' },
    });
    assert(response.status === 422, `status ${response.status}`);
    for (const field of ['name', 'phone', 'email', 'city', 'address']) {
      assert(body && body.fields && body.fields[field], `нет fields.${field}`);
    }
  });

  /* ------------------------------------------------------------------ */
  section('API обратной связи');

  // Unique test IP per run keeps the in-memory rate limiter from blocking repeat runs.
  const testIp = `198.51.100.${1 + Math.floor(Math.random() * 250)}`;

  await check('POST /api/contact — невалидные поля → 422 с fields.name/email/message', async () => {
    const { response, body } = await postJson(
      '/api/contact',
      { name: 'A', email: 'bad', topic: 'Другое', message: 'коротко' },
      { 'x-forwarded-for': testIp },
    );
    assert(response.status === 422, `status ${response.status}`);
    assert(body && body.ok === false, 'ok должен быть false');
    for (const field of ['name', 'email', 'message']) {
      assert(body.fields && body.fields[field], `нет fields.${field}`);
    }
  });

  await check('POST /api/contact — валидное сообщение → 201 и номер MSG-…', async () => {
    const { response, body } = await postJson(
      '/api/contact',
      {
        name: '  Smoke Тест  ',
        email: 'smoke@example.com',
        topic: 'Ошибка на сайте',
        message: 'Проверка формы обратной связи: это автоматическое тестовое сообщение smoke-теста.',
      },
      { 'x-forwarded-for': testIp },
    );
    assert(response.status === 201, `status ${response.status}: ${body && body.error}`);
    assert(body && body.ok === true, 'ok должен быть true');
    const message = body.data.message;
    assert(/^MSG-[A-Z0-9]+-[A-Z0-9]+$/.test(message.id), `неверный номер: ${message.id}`);
    assert(message.name === 'Smoke Тест', `имя не обрезано: «${message.name}»`);
    assert(message.topic === 'Ошибка на сайте', 'тема не совпала');
    assert(typeof message.createdAt === 'string' && !Number.isNaN(Date.parse(message.createdAt)), 'нет createdAt');
  });

  /* ------------------------------------------------------------------ */
  const failed = results.filter((r) => !r.ok);
  const passed = results.length - failed.length;
  const totalMs = results.reduce((sum, r) => sum + r.ms, 0);

  console.log(`\nИтог: ${passed}/${results.length} проверок пройдено (${totalMs} мс)`);
  if (failed.length > 0) {
    console.log('\nПроваленные проверки:');
    for (const f of failed) console.log(`  ✗ [${f.section}] ${f.name}\n      ${f.error}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('\nSmoke test упал до завершения:', error);
  process.exitCode = 1;
});
