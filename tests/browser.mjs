// Gerçek tarayıcı denemesi: sahte kamera, gerçek el takibi dosyaları, sonra çizilmiş eller.
// Önce "npm run build". Çalıştırma: npm run test:tarayici
import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright';
import { CATALOG } from '../src/data/catalog.js';
import { handAt } from '../src/engine/hand.js';
import { bodyAt } from '../src/engine/body.js';

const srv = await preview({ root: new URL('..', import.meta.url).pathname, server: { host: 'localhost', port: 4399 }, logLevel: 'error' });
const URL_ = `http://localhost:${srv.port}`, SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
async function open(path, size = { width: 1280, height: 720 }) {
  const ctx = await browser.newContext({ viewport: size, permissions: ['camera', 'microphone'] }), p = await ctx.newPage(); p.outside = [];
  p.on('pageerror', e => errors.push(path + ' ' + e.message)); p.on('request', r => { if (/^http/.test(r.url()) && !r.url().startsWith(URL_)) p.outside.push(r.url()); });
  await p.goto(URL_ + path); return p;
}
const start = async p => { await p.click('#go'); await p.waitForSelector('#cam:not([hidden])', { timeout: 60000 }); };
const hands = (p, pose = 'open') => p.evaluate(([l]) => { window.__app.hands.detectForVideo = () => { const t = performance.now() / 400, dx = Math.sin(t) * .25; return { landmarks: [l.map(q => ({ x: q.x + dx, y: q.y }))] }; }; }, [handAt(pose, .5, .85, .35).map(q => ({ x: q.x, y: q.y }))]);
const person = p => p.evaluate(([a, b]) => { window.__app.poser.detectForVideo = () => ({ landmarks: [(performance.now() / 500 | 0) % 2 ? a : b] }); }, [{ ar: 20, al: 14 }, { ar: 110, fr: 130, tr: 26, sr: 6 }].map(q => bodyAt(q, .5 * 1280, .45 * 720, 420).map(o => ({ x: o.x / 1280, y: o.y / 720, visibility: 1 }))));
const shot = (p, n) => SHOTS && p.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 80 });

const jobs = {
  async 'sayfalar açılır ve bağlantılar sağlam'() {
    const p = await open('/'), seen = new Set(['/']), queue = ['/'];
    while (queue.length) { const u = queue.pop(), r = await p.request.get(URL_ + u); assert.equal(r.status(), 200, u); for (const [, h] of (await r.text()).matchAll(/(?:href|src)="(\/[^"#]*)/g)) if (!seen.has(h)) { seen.add(h); if (h.endsWith('/')) queue.push(h); else assert.equal((await p.request.get(URL_ + h)).status(), 200, h); } }
    assert.ok(seen.size > CATALOG.length + 8);
  },
  async 'oyun başlar, menüden geçilir, çıkınca yeni oyunun sayfası açılır'() {
    const p = await open('/oyun/balon-patlat/'); await start(p); await hands(p);
    assert.equal(await p.evaluate(() => window.__app.game.id), 'pop');
    await p.waitForFunction(() => window.__app.game.t > 6, null, { timeout: 60000 }); await shot(p, 'oyun');
    assert.ok(await p.evaluate(() => window.__app.game.score > 0 || window.__app.game.items.length > 0));
    assert.ok(!(await p.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('magic_touch')))), 'nesne modeli gereksiz indi');
    await p.click('#games'); await p.waitForTimeout(300); await p.keyboard.press('ArrowLeft'); await shot(p, 'menu');
    const id = await p.evaluate(() => document.activeElement.id); assert.match(id, /^g-/); assert.notEqual(id, 'g-pop'); await p.keyboard.press('Enter'); await p.waitForFunction(i => window.__app.game?.id === i, id.slice(2));
    const slug = CATALOG.find(g => g.id === id.slice(2)).slug; await p.keyboard.press('Escape'); await p.keyboard.press('Escape').catch(() => {}); await p.waitForURL('**/oyun/' + slug + '/');
    assert.deepEqual(p.outside, [], 'dış adrese istek gitti');
  },
  async 'tel ve boya nesne tanımayı yükler'() {
    const p = await open('/oyun/tel-ve-boya/', { width: 390, height: 844 }); await start(p); await hands(p, 'point');
    await p.waitForFunction(() => window.__app.segReady, null, { timeout: 60000 }); await p.waitForTimeout(800); await shot(p, 'boya');
  },
  async 'video kaydedilir'() {
    const p = await open('/oyun/bateri/'); await start(p); await hands(p); await p.click('#rec'); await p.waitForSelector('#rec.on'); await p.waitForTimeout(2500); await shot(p, 'kayit'); await p.click('#rec');
    await p.waitForSelector('#done:not([hidden])'); await p.waitForFunction(() => document.getElementById('play').readyState > 1, null, { timeout: 20000 }); await p.click('#again'); assert.ok(await p.isHidden('#done'));
    await p.click('#exit'); assert.ok(await p.isHidden('#cam')); await start(p); assert.ok(await p.isVisible('#stage'), 'ikinci açılış');
  },
  async 'vücut oyunları başlar ve çizilir'() {
    const p = await open('/oyun/ayakla-top-sektir/'); await start(p); await p.waitForTimeout(500); await shot(p, 'vucut-bekle'); await person(p);
    for (const id of ['kick', 'keeper', 'dodge', 'fight', 'pose']) { await p.evaluate(i => window.__app.play(i), id); await p.waitForFunction(() => window.__app.game.t > 2.2 || window.__app.game.over, null, { timeout: 40000 }); await shot(p, 'vucut-' + id); }
    assert.ok(!(await p.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('hand_landmarker')))), 'el modeli gereksiz indi');
    await p.click('#games'); await p.click('#g-pop'); await p.waitForFunction(() => window.__app.hands, null, { timeout: 40000 }); assert.equal(await p.evaluate(() => window.__app.game.id), 'pop');
  },
  async 'televizyon kumandayla kullanılır'() {
    const p = await open('/tv/', { width: 1920, height: 1080 }); await p.keyboard.press('Enter'); await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 }); await person(p); await p.waitForTimeout(400); await shot(p, 'tv'); assert.ok(await p.isHidden('#g-rps'));
    await p.keyboard.press('ArrowDown'); const id = await p.evaluate(() => document.activeElement.id); await p.keyboard.press('Enter'); await p.waitForFunction(i => window.__app.game?.id === i || i === 'free', id.slice(2));
    await p.keyboard.press('Escape'); await p.waitForSelector('#menu:not([hidden])'); await p.keyboard.press('Escape'); assert.ok(await p.isHidden('#cam'));
  },
};
let bad = 0;
await Promise.all(Object.entries(jobs).map(async ([n, f]) => { try { await f(); console.log('✓ ' + n); } catch (e) { bad++; console.log('✗ ' + n + '\n  ' + e.message.split('\n').slice(0, 6).join('\n  ')); } }));
if (errors.length) { bad++; console.log('Sayfa hataları:\n' + [...new Set(errors)].join('\n')); }
await browser.close(); await srv.stop(); process.exit(bad ? 1 : 0);
