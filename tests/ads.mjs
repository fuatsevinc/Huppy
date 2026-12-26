// Reklam yerleri: npm run test:reklam. Örnek kutularla ayrı bir klasöre derler, yayınlanacak dist/ klasörüne dokunmaz.
import assert from 'node:assert/strict'; import { mkdtemp, rm } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
process.env.PUBLIC_REKLAM_ONIZLEME = '1';
const { build, preview } = await import('astro'), { chromium } = await import('playwright');
const outDir = await mkdtemp(join(tmpdir(), 'reklam-')), quiet = { outDir, logLevel: 'error' };
await build(quiet);
const srv = await preview({ ...quiet, server: { port: 4398 } }), url = `http://localhost:${srv.port}`;
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
let bad = 0;
const check = async (name, fn) => { try { await fn(); console.log('✓ ' + name); } catch (e) { bad++; console.log(`✗ ${name}\n  ${e.message}`); } };
const open = async (path, width = 1440) => { const p = await browser.newPage({ viewport: { width, height: 900 } }); await p.goto(url + path); await p.click('#izin button[value=hayir]').catch(() => {}); return p; };

for (const width of [1440, 900, 390]) await check(`oyun düğmesine en az 150 px (${width})`, async () => {
  const p = await open('/tr/oyun/kaleci/', width), gaps = await p.evaluate(() => { const go = document.getElementById('go').getBoundingClientRect(); return [...document.querySelectorAll('.reklam')].map(a => a.getBoundingClientRect().top - go.bottom); });
  assert.equal(gaps.length, 2); assert.ok(gaps.every(g => g >= 150), gaps.join()); await p.close();
});
await check('ana sayfada iki, hukuki sayfalarda ve televizyonda hiç yok', async () => {
  for (const [path, n] of [['/tr/', 2], ['/tr/nasil-calisir/', 1], ['/de/impressum/', 0], ['/en/gizlilik/', 0], ['/fr/cerezler/', 0], ['/es/kosullar/', 0]]) { const p = await open(path); assert.equal(await p.locator('.reklam').count(), n, path); await p.close(); }
  const p = await browser.newPage(); await p.goto(url + '/tr/tv/'); assert.equal(await p.locator('.reklam').count(), 0); await p.click('#go'); await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 }); await p.click('#g-pop'); await p.waitForTimeout(500); assert.equal(await p.locator('.reklam-ornek').count(), 0, 'televizyonda oyun arası reklam'); await p.close();
});
await check('tam ekran reklam yalnızca oyun değişirken çıkar, sonra oyun başlar', async () => {
  const p = await open('/tr/oyun/balon-patlat/'); await p.click('#go'); await p.waitForFunction(() => document.getElementById('wait').hidden && !document.getElementById('cam').hidden, null, { timeout: 60000 });
  assert.equal(await p.locator('.reklam-ornek').count(), 0, 'ilk oyundan önce reklam'); await p.click('#games'); await p.click('#g-slice'); await p.waitForSelector('.reklam-ornek');
  await p.click('.reklam-ornek button'); assert.equal(await p.locator('.reklam-ornek').count(), 0); await p.waitForFunction(() => document.getElementById('g-slice').getAttribute('aria-current') || document.getElementById('menu').hidden); await p.close();
});
await browser.close(); await srv.stop(); await rm(outDir, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
