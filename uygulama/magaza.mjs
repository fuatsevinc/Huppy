// Mağaza görsellerini uygulamanın gerçek ekranlarından üretir: npm run hazirla, sonra "node magaza.mjs [klasör]"
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../package.json', import.meta.url))('playwright');
const out = resolve(process.argv[2] || 'magaza-gorselleri'), www = new URL('www/', import.meta.url);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const srv = createServer(async (q, r) => { try { const p = new URL(q.url, 'http://x').pathname, b = await readFile(new URL('.' + p, www)); r.setHeader('Content-Type', types[extname(p)] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
await new Promise(r => srv.once('listening', r)); const base = `http://localhost:${srv.address().port}`;

// Ekran boyları: Google Play telefon, App Store 6,9 inç iPhone ve 13 inç iPad.
const SIZES = { 'android-telefon': [360, 640, 3], 'iphone-6.9': [440, 956, 3], 'ipad-13': [1032, 1376, 2] };
const GAMES = ['kayip-oyuncaklar', 'robot-odalari', 'kopuk-patlat', 'boyama-kitabi', 'hava-hokeyi'];
const LANGS = (process.env.DILLER || 'tr,de,en').split(',');
const browser = await chromium.launch(), pages = LANGS.flatMap(l => Object.entries(SIZES).flatMap(([size, dim]) => [null, ...GAMES].map((g, i) => ({ l, size, dim, g, i }))));
async function take({ l, size, dim: [width, height, deviceScaleFactor], g, i }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: true, isMobile: true }), p = await ctx.newPage(); await mkdir(`${out}/${l}/${size}`, { recursive: true });
  await p.goto(`${base}/${l}/${g ? `oyun/${g}/` : ''}index.html`); await p.waitForLoadState('networkidle');
  if (g) {
    await p.click('#go2'); await p.waitForSelector('#cam:not([hidden])'); await p.waitForTimeout(600);
    if (await p.isVisible('#modes button')) await p.click('#modes button');   // tek sürümlü oyunlarda seçim ekranı yok
    await p.waitForTimeout(4500);
    if (g === 'boyama-kitabi' || g === 'kopuk-patlat') for (const [x, y] of [[.5, .45], [.35, .55], [.65, .6], [.5, .7]]) { await p.touchscreen.tap(width * x, height * y); await p.waitForTimeout(350); }
  } else await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/${l}/${size}/${i + 1}-${g || 'ana-sayfa'}.png` }); await ctx.close();
}
await Promise.all([0, 1, 2].map(async () => { for (let j; (j = pages.shift());) await take(j); }));
await browser.close(); srv.close(); console.log(out + ' hazır');
