/**
 * Renders studio packshots for every catalog product via /render/[slug]?view=a|b.
 *
 * Usage:
 *   npm run render:packshots                 # all products, both views, auto-starts `next dev`
 *   npm run render:packshots -- --only=slug1,slug2 --view=a
 *   PACKSHOT_BASE=http://localhost:3000 npm run render:packshots   # use an already running server
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'products');
const TMP_DIR = path.join(ROOT, '.tmp', 'packshots');

const args = process.argv.slice(2);
const flag = (name, fallback = undefined) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const VIEW_W = 900;
const VIEW_H = 1125;
const only = flag('only');
const viewsArg = flag('view');
const views = viewsArg ? viewsArg.split(',').map((v) => v.trim()).filter((v) => v === 'a' || v === 'b') : ['a', 'b'];
const skipSheet = args.includes('--no-sheet');
const explicitBase = flag('base') ?? process.env.PACKSHOT_BASE ?? '';
let base = explicitBase.replace(/\/$/, '');
let port = 3199;

function readSlugs() {
  const files = ['rods', 'reels', 'lures', 'lines', 'tackle'];
  const slugs = [];
  for (const name of files) {
    const src = readFileSync(path.join(ROOT, 'lib', 'data', `${name}.ts`), 'utf8');
    const re = /slug:\s*'([a-z0-9-]+)',\s*\r?\n\s*sku:\s*slugSku\(/g;
    let m;
    while ((m = re.exec(src))) slugs.push(m[1]);
  }
  return slugs;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(c)) return c;
  throw new Error('Chrome/Edge not found. Set CHROME_PATH to a Chromium-based browser executable.');
}

async function reachable(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (base && (await reachable(base))) return { url: base, child: null };
  if (base && explicitBase) throw new Error(`Server at ${base} is not reachable.`);
  base = `http://localhost:${port}`;
  console.log(`[packshots] starting next dev on ${base} …`);
  const child = spawn('npx', ['next', 'dev', '-p', String(port)], {
    cwd: ROOT,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => {
    const line = String(d);
    if (/ready|error|warn/i.test(line)) process.stdout.write(`[next] ${line}`);
  });
  child.stderr.on('data', (d) => process.stderr.write(`[next] ${d}`));
  const deadline = Date.now() + 150_000;
  while (Date.now() < deadline) {
    if (await reachable(`http://localhost:${port}/render/vector-s762ml`)) return { url: base, child };
    await new Promise((r) => setTimeout(r, 1500));
  }
  killTree(child);
  throw new Error('next dev did not start in time');
}

function killTree(child) {
  if (!child) return;
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch {}
}

function buildSheetHtml(slugs, view) {
  const cells = slugs
    .map((slug) => {
      const file = path.join(OUT_DIR, `${slug}-${view}.jpg`);
      const src = pathToFileURL(file).href;
      return `<figure><img src="${src}" alt=""><figcaption>${slug}</figcaption></figure>`;
    })
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;background:#07110f;font-family:monospace;color:#cfe0d9;padding:18px}
    .grid{display:grid;grid-template-columns:repeat(7,1fr);gap:12px}
    figure{margin:0;background:#0c1d19;border:1px solid #1e3832}
    img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover}
    figcaption{font-size:11px;padding:5px 7px;color:#9fdbc9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  </style></head><body><div class="grid">${cells}</div></body></html>`;
}

async function main() {
  const allSlugs = readSlugs();
  if (allSlugs.length === 0) throw new Error('No product slugs found');
  const slugs = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : allSlugs;
  for (const s of slugs) if (!allSlugs.includes(s)) throw new Error(`Unknown slug: ${s}`);
  mkdirSync(OUT_DIR, { recursive: true });
  mkdirSync(TMP_DIR, { recursive: true });

  const { url, child } = await ensureServer();
  const executablePath = findChrome();
  console.log(`[packshots] base=${url} chrome=${executablePath}`);
  console.log(`[packshots] products=${slugs.length} views=${views.join(',')}`);

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--enable-webgl',
      '--hide-scrollbars',
      '--force-color-profile=srgb',
      '--disable-dev-shm-usage',
    ],
  });

  let failed = 0;
  try {
    const context = await browser.newContext({
      viewport: { width: VIEW_W, height: VIEW_H },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    page.on('pageerror', (err) => console.warn(`[pageerror] ${err.message}`));
    let done = 0;
    const total = slugs.length * views.length;
    for (const slug of slugs) {
      for (const view of views) {
        const out = path.join(OUT_DIR, `${slug}-${view}.jpg`);
        const started = Date.now();
        try {
          await page.goto(`${url}/render/${slug}?view=${view}`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
          await page.waitForSelector('[data-render-ready="true"]', { timeout: 90_000 });
          await page.waitForTimeout(220);
          await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
          done += 1;
          console.log(`[packshots] ${String(done).padStart(2, ' ')}/${total} ${slug}-${view}.jpg (${Date.now() - started} ms)`);
        } catch (err) {
          failed += 1;
          console.error(`[packshots] FAILED ${slug}-${view}: ${err.message}`);
          try {
            await page.screenshot({ path: path.join(TMP_DIR, `fail-${slug}-${view}.jpg`), type: 'jpeg', quality: 70 });
          } catch {}
        }
      }
    }
    await context.close();
  } finally {
    await browser.close();
    killTree(child);
  }

  if (failed > 0) {
    console.error(`[packshots] finished with ${failed} failure(s)`);
    process.exitCode = 1;
    return;
  }
  console.log('[packshots] all images rendered');

  if (!skipSheet && !only) {
    const sheetBrowser = await chromium.launch({ executablePath, headless: true });
    const sheetPage = await sheetBrowser.newPage({ viewport: { width: 1760, height: 1000 } });
    for (const view of views) {
      const htmlPath = path.join(TMP_DIR, `sheet-${view}.html`);
      writeFileSync(htmlPath, buildSheetHtml(allSlugs, view), 'utf8');
      await sheetPage.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
      const sheetPath = path.join(ROOT, '.tmp', `packshots-sheet-${view}.jpg`);
      await sheetPage.screenshot({ path: sheetPath, type: 'jpeg', quality: 82, fullPage: true });
      console.log(`[packshots] contact sheet → ${path.relative(ROOT, sheetPath)}`);
    }
    await sheetBrowser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
