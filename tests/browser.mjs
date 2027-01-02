// Gerçek tarayıcı denemesi: sahte kamera, gerçek el takibi dosyaları, sonra çizilmiş eller.
// Önce "npm run build". Çalıştırma: npm run test:tarayici. Tek deneme: node tests/browser.mjs kumanda
import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { preview } from 'astro';
import { chromium } from 'playwright';
import { CATALOG } from '../src/data/catalog.js';
import { LANGS, texts } from '../src/i18n/index.js';
import { handAt } from '../src/engine/hand.js';
import { bodyAt } from '../src/engine/body.js';
import { FACE, faceAt } from '../src/engine/face.js';
import { TOUCH } from '../src/engine/touch.js';
import { PLAYER_TEXTS } from '../src/i18n/oyuncu.js'; import { ROBOT_TEXTS } from '../src/i18n/kostum.js'; import { SETS, missing, setLevel, write } from '../src/data/kostum.js';
import { DatabaseSync } from 'node:sqlite';
import { COMMENTS } from '../src/i18n/yorumlar.js';
import * as rekor from '../functions/api/rekor.js';
import { RECORDS } from '../src/i18n/rekorlar.js';
import * as yorum from '../functions/api/yorum.js';
import { SPONSOR_TEXTS } from '../src/i18n/sponsorlar.js';
import * as sponsor from '../functions/api/sponsor.js';
import * as basvuru from '../functions/istatistik/sponsorlar.js';
import * as onay from '../functions/istatistik/yorumlar.js';
import * as medya from '../functions/api/medya.js';
import * as onayMedya from '../functions/istatistik/medya.js';
import { MEDIA } from '../src/i18n/yorum-medya.js';

const srv = await preview({ root: new URL('..', import.meta.url).pathname, server: { host: 'localhost', port: 4399 }, logLevel: 'error' });
const URL_ = `http://localhost:${srv.port}`, SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const errors = [];
// Oyun, sesin hatasını yakalayıp uyarı olarak yazar ki oyun durmasın. Kod hatasıysa deneme kalmalı. Sayfadan çıkınca yarıda kesilen indirme (Failed to fetch) kod hatası değildir.
const watch = (p, name) => { p.on('pageerror', e => errors.push(name + ' ' + e.message)); p.on('console', m => { if (/\b(Reference|Type|Range)Error\b(?!: Failed to fetch)/.test(m.text())) errors.push(name + ' yutulan hata: ' + m.text().slice(0, 300)); }); };
// Her deneme açtığı sayfaları bitince bırakır. Açık kalan bir oyun sayfası çizmeyi ve el takibini sürdürür, sonraki denemeleri yavaşlatır.
const mine = new AsyncLocalStorage(), newContext = browser.newContext.bind(browser);
browser.newContext = async o => { const ctx = await newContext(o); mine.getStore()?.push(ctx); return ctx; };
// Online'a girerken açılan isim penceresi kendiliğinden geçilir; onu deneyen `isim: true` verir.
async function open(path, size = { width: 1280, height: 720 }, isim = false) {
  const ctx = await browser.newContext({ viewport: size, permissions: ['camera', 'microphone'] }), p = await ctx.newPage(); p.outside = []; await ctx.route(u => /^http/.test(u.href) && !u.href.startsWith(URL_), r => r.fulfill({ body: '' }));
  watch(p, path); p.on('request', r => { if (/^http/.test(r.url()) && !r.url().startsWith(URL_)) p.outside.push(r.url()); });
  if (!isim) await p.addInitScript(() => setInterval(() => { if (document.getElementById('isim')?.hidden === false) document.getElementById('isimgec').click(); }, 100));
  await p.goto(URL_ + path); return p;
}
// Oyun ekranı takip hazır olmadan açılır; denemeler takibin de hazır olmasını bekler.
const ready = p => p.waitForFunction(() => window.__app && !document.getElementById('cam').hidden && !window.__app.waiting, null, { timeout: 60000 });
const start = async p => { await p.click('#go'); await ready(p); };
const hands = (p, pose = 'open', sway = .25, side = 0) => p.evaluate(([l, sway, side]) => { window.__app.hands.detectForVideo = () => { const t = performance.now() / 400, dx = side + Math.sin(t) * sway; return { landmarks: [l.map(q => ({ x: q.x + dx, y: q.y }))] }; }; }, [handAt(pose, .5, .85, .35).map(q => ({ x: q.x, y: q.y })), sway, side]);
const person = p => p.evaluate(([a, b]) => { window.__app.poser.detectForVideo = () => ({ landmarks: [(performance.now() / 500 | 0) % 2 ? a : b] }); }, [{ ar: 20, al: 14 }, { ar: 110, fr: 130, tr: 26, sr: 6 }].map(q => bodyAt(q, .5 * 1280, .45 * 720, 420).map(o => ({ x: o.x / 1280, y: o.y / 720, visibility: 1 }))));
// Oyun dokunuşu bir sonraki karede işler. Yavaş makinede kare seyrek çizilir, bu yüzden süreyle birlikte kare de beklenir.
const settle = async (p, ms) => { await p.waitForTimeout(ms); await p.evaluate(() => new Promise(done => { let n = 3; const f = () => n-- ? requestAnimationFrame(f) : done(); f(); })); };
// Üç boyutlu çizimi durdurur: görüntüsü denetlenmeyen denemede sayfa tıklamalara hemen cevap versin.
const still = p => p.waitForFunction(() => { const s = window.__app.game?.view?.scene; if (!s?.r) return false; s.r.render = () => {}; return true; }, null, { timeout: 90000 });
const shot = (p, n) => SHOTS && p.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 80 });

const jobs = {
  async 'terazi üç boyutlu açılır, gerçek el biçimiyle ağırlık kefeye konur'() {
    const p = await open('/tr/oyun/terazi/'); await start(p); await p.click('#modes [data-v=kolay]'); const pose = (name, at) => p.evaluate(([l, at]) => { const g = window.__app.game, x = at.x - (l[4].x + l[8].x) / 2, y = at.y - (l[4].y + l[8].y) / 2, list = [l.map(q => ({ x: (q.x + x) / g.W, y: (q.y + y) / g.H, z: 0 }))]; window.__app.hands.detectForVideo = () => ({ landmarks: list }); }, [handAt(name, 0, 0, 190), at]);
    await pose('open', { x: 200, y: 200 }); await p.evaluate(() => { window.__app.game.wait = .1; }); await p.waitForFunction(() => window.__app.game.scale_?.t > 1.5); assert.ok(await p.evaluate(() => !!window.__app.game.view.scene), 'sahne açılmadı');
    const at = await p.evaluate(() => { const w = window.__app.game.scale_.things[0]; return { x: w.x, y: w.y }; }), to = await p.evaluate(() => { const g = window.__app.game, q = g.scalePans()[1]; return { x: q.x, y: q.y - g.U * .1 }; }); await pose('open', at); await settle(p, 300); await pose('pinch', at); await p.waitForFunction(() => window.__app.game.carried(window.__app.game.scale_.things[0])); await shot(p, 'terazi-tutuyor');
    for (let i = 1; i <= 6; i++) { await pose('pinch', { x: at.x + (to.x - at.x) * i / 6, y: at.y + (to.y - at.y) * i / 6 }); await settle(p, 60); } await settle(p, 400); await shot(p, 'terazi-tasiyor'); await pose('open', to); await p.waitForFunction(() => window.__app.game.scale_.things[0].side === 1); await settle(p, 600); await shot(p, 'terazi-kefede');
  },
  async 'ana sayfa kartları hareket eder, durur ve hareket azaltma ayarını izler'() {
    const p = await open('/tr/', {width: 1200, height: 1100});
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.waitForSelector('#motion:visible');
    assert.equal(await p.locator('.wall canvas').count(), CATALOG.length);
    await p.locator('.vitrin').scrollIntoViewIfNeeded();
    const card = p.locator('.vitrin [data-scene="slice"]');
    await p.waitForFunction(() => document.querySelector('.vitrin [data-scene="slice"]').getContext('2d').getImageData(1,1,1,1).data[3] > 0);
    const frame = () => card.evaluate(c => c.toDataURL());
    const before = await frame();
    await p.waitForFunction(old => document.querySelector('.vitrin [data-scene="slice"]').toDataURL() !== old, before);
    await p.click('#motion');
    assert.equal(await p.locator('[data-scene]:visible').count(), 0);
    await p.click('#motion');
    assert.equal(await card.isVisible(), true);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await card.waitFor({state:'hidden'});
    assert.deepEqual(p.outside, []);
    await p.context().close();
  },
  async 'dilsiz adres tarayıcının diline gider, elle seçilen dil hatırlanır, oyun o dilde oynanır'() {
    const p = await open('/'); await p.waitForURL('**/en/');   // yedek yol: burada sunucu kodu yok
    await p.click('.diller summary'); await p.click('[data-dil=de]'); await p.waitForURL('**/de/'); assert.equal(await p.getAttribute('html', 'lang'), 'de');
    await p.goto(URL_ + '/'); await p.waitForURL('**/de/');
    await p.goto(URL_ + '/de/oyun/kaleci/'); await start(p); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(t => window.__app.game.ask === t, texts('de').play.bodyFront);
    await p.click('#games'); assert.equal(await p.textContent('#g-pop b'), texts('de').games.pop.name); await p.click('#g-pop'); await p.waitForFunction(() => window.__app.game.id === 'pop'); await p.click('#exit'); await p.waitForURL('**/de/oyun/balon-patlat/');
  },
  async 'kaynak adı adreste taşınır, cihazda saklanmaz'() {
    const p = await open('/tr/?k=tiktok'); await p.waitForURL('**/tr/?k=tiktok.2'); await p.click('nav a[href*="nasil-calisir"]'); await p.waitForURL('**/tr/nasil-calisir/?k=tiktok.2');
    await p.goto(URL_ + '/tr/oyun/balon-patlat/?k=tiktok.2'); await p.click('#go2'); await p.click('#modes [data-v=klasik]'); await p.waitForURL('**/balon-patlat/?k=tiktok.3', { timeout: 40000 });
    assert.deepEqual(await p.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, '']); assert.deepEqual(p.outside, []);
    await p.goto(URL_ + '/tr/?k=bilinmeyen'); await p.click('nav a[href*="nasil-calisir"]'); await p.waitForURL('**/tr/nasil-calisir/'); await p.context().close();
  },
  async 'en çok oynanan oyun ancak istenince hatırlanır, ana sayfada öne geçer ve unutulur'() {
    const p = await open('/tr/oyun/balon-patlat/'), stored = () => p.evaluate(() => Object.keys(localStorage)); await p.click('#go2'); await p.click('#modes [data-v=klasik]');
    await p.waitForFunction(() => window.__app.game.t > 6, null, { timeout: 60000 }); assert.deepEqual(await stored(), []); await p.click('#exit'); await p.waitForSelector('#hatirla:visible'); assert.deepEqual(await stored(), []);
    await p.click('#evet'); assert.deepEqual(await stored(), ['oyunlarim']); assert.ok(await p.evaluate(() => JSON.parse(localStorage.oyunlarim).pop[0] >= 5));
    await p.goto(URL_ + '/tr/'); await p.waitForSelector('#benim li'); assert.equal(await p.locator('#benim li').count(), 1); assert.match(await p.getAttribute('#ilk', 'href'), /balon-patlat/); assert.ok(await p.isHidden('#hatirla')); await shot(p, 'favori');
    await p.click('#unut2'); assert.deepEqual(await stored(), []); assert.ok(await p.isHidden('#benim') && await p.isVisible('#evet')); assert.ok((await p.getAttribute('#ilk', 'href')) === await p.locator('.vitrin a').first().getAttribute('href')); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'ekran kartı görüntüyü kapatınca oyun düz çizimle sürer, üç boyut geri gelir'() {
    const p = await open('/tr/', { width: 390, height: 844 }); await p.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; window.kartlar = new Set(); HTMLCanvasElement.prototype.getContext = function (...a) { const x = get.apply(this, a); if (x && /webgl/.test(a[0])) window.kartlar.add(x); return x; }; });
    await p.goto(URL_ + '/tr/oyun/robot-konvoyu/'); await p.click('#go2'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => window.kartlar.size === 1 && document.getElementById('wait').hidden, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    // Kar açık ve mavimsidir; düz çizimin zemini geri sayarken koyu mor, oyunda yeşildir.
    const snow = () => p.evaluate(() => { const c = document.getElementById('out'), d = c.getContext('2d').getImageData(c.width * .2 | 0, c.height * .6 | 0, 40, 40).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } return b > g && r / (d.length / 4) > 130; });
    for (let i = 0; i < 60 && !await snow(); i++) await p.waitForTimeout(500);
    assert.equal(await snow(), true);
    // Düz çizim kısa sürer; kaçmasın diye sayfa her karede kendisi bakar.
    await p.evaluate(() => { window.duz = false; const look = () => { const c = document.getElementById('out'), d = c.getContext('2d').getImageData(c.width * .2 | 0, c.height * .6 | 0, 1, 1).data; if (d[2] < d[1] || d[0] < 130) window.duz = true; requestAnimationFrame(look); }; look(); for (const g of window.kartlar) g.getExtension('WEBGL_lose_context').loseContext(); });
    await p.waitForFunction(() => window.duz, null, { timeout: 60000 }); await p.waitForFunction(() => window.kartlar.size === 2, null, { timeout: 60000 }); for (let i = 0; i < 40 && !await snow(); i++) await p.waitForTimeout(500); assert.equal(await snow(), true); await p.context().close();
  },
  async 'çoklu oyun düğmesi yarışa sokar, yarış bitince sıra ve yeni yarış gelir'() {
    const p = await open('/tr/oyun/meyve-kes/', { width: 390, height: 844 }); await p.click('#go3'); await p.waitForSelector('#yaris:not([hidden])'); assert.ok(await p.locator('#yarliste li').count() >= 8); assert.equal(await p.locator('#pick').isVisible(), false); await shot(p, 'yaris-bekle');
    await p.waitForSelector('#yaris', { state: 'hidden', timeout: 60000 }); await p.waitForFunction(() => /sıra/.test(document.getElementById('ver').textContent), null, { timeout: 60000 }); await p.click('#ver'); await p.waitForSelector('#modes [data-v=yaris][aria-current]'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => /Klasik/.test(document.getElementById('ver').textContent)); assert.equal(await p.locator('#yaris').isVisible(), false); await p.context().close();
    const h = await open('/tr/'); assert.ok(await h.locator('.party li i.on').count() > 4); assert.equal(await h.locator('.party li').first().locator('b').textContent(), 'Robot Konvoyu'); await h.context().close();
  },
  async 'çoklu oyun düğmesi masa oyununda rakip arar, bağlantı yoksa robotla başlar'() {
    const p = await open('/tr/oyun/uclu-sira/?masa=7', { width: 390, height: 844 }); assert.match(await p.textContent('#msg'), /maça çağırdı/); await p.click('#go3'); await p.waitForFunction(() => window.__app?.game?.duel?.robot && /Robot/.test(document.getElementById('ver').textContent), null, { timeout: 60000 }); assert.equal(await p.locator('#yaris').isVisible(), false);
    await p.click('#ver'); await p.waitForSelector('#modes [data-v=yaris][aria-current]'); await p.click('#modes [data-v=kolay]'); await p.waitForFunction(() => !/Rakip/.test(document.getElementById('ver').textContent)); assert.equal(await p.evaluate(() => window.__app.game.duel), undefined); await p.context().close();
  },
  async 'büyüyen damla çoklu oyunda ortak yaprağı açar, ekran dönünce sürer, sürüm değişince kapanır'() {
    const p = await open('/tr/oyun/buyuyen-damla/', { width: 390, height: 844 }); await p.click('#go3'); await p.waitForFunction(() => window.__app?.game?.arena_?.t > 0 && window.__app.game.dew_?.drops.length, null, { timeout: 90000 }); assert.equal(await p.evaluate(() => window.__app.game.arena_.total), 40); assert.ok(await p.isVisible('#cagir')); await shot(p, 'damla-alan');
    await p.evaluate(() => { window.once = window.__app.game.arena_.link; }); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForFunction(() => window.__app.game.W > window.__app.game.H && window.__app.game.arena_?.me, null, { timeout: 60000 }); assert.ok(await p.evaluate(() => window.__app.game.arena_.link === window.once)); await shot(p, 'damla-alan-yan');
    await p.click('#ver'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => !window.__app.game.arena_ && window.once.shut, null, { timeout: 60000 }); assert.ok(await p.isHidden('#cagir')); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'mamut vadisi: ok atılır, hayvan uyuyunca ikinci bölüm gelir, ekran dönünce ve yeniden başlayınca bölüm sürer'() {
    const p = await open('/tr/oyun/mamut-vadisi/', { width: 390, height: 844 }); await p.click('#go2'); await p.click('#modes [data-v=vadi]'); await p.waitForFunction(() => window.__app?.game?.mammoth_ && window.__app.game.deep_, null, { timeout: 90000 });
    const skip = s => p.evaluate(s => { const g = window.__app.game; g.wait = 0; for (let i = 0; i < s * 30; i++) g.mammoth(1 / 30, []); }, s); await skip(6); assert.equal(await p.evaluate(() => window.__app.game.mammoth_.phase), 'oyna'); await p.mouse.move(200, 440); await p.mouse.down(); await settle(p, 900); await shot(p, 'mamut-nisan'); await p.mouse.up(); await p.waitForFunction(() => window.__app.game.mammoth_.fired > 0, null, { timeout: 30000 });
    // Ok ve mızrak hayvana değince çizim sürmeli: sıradaki kareler de çizilir, ok hayvanın üstünde görünür.
    for (const arm of ['ok', 'mizrak']) { await skip(1); await p.evaluate(arm => { const g = window.__app.game, Q = g.mammoth_, o = Q.herd[0]; o.hp = o.max = 99; Q.stuck.push({ id: 900 + (arm === 'ok'), arm, o, p: [o.x, 2, o.z + .6], v: [0, 0, -20], t: 0 }); }, arm); await settle(p, 700); assert.ok(await p.evaluate(arm => { const S = window.__app.game.view.scene; return S.stick[arm].some(o => o.parent && (o.visible || arm === 'mizrak')) && [...S.stuckSeen.values()].length > 0; }, arm), arm); await shot(p, 'mamut-' + arm); }
    const down = () => p.evaluate(() => { const g = window.__app.game, Q = g.mammoth_; for (const o of Q.herd) { o.hp = 0; g.mammothFaint(Q, o); } }); await down(); await skip(3); assert.equal(await p.evaluate(() => window.__app.game.mammoth_.phase), 'uyudu'); 
    // Yatan hayvanın kapanan gözü dik ekranda da görünür.
    const eye = await p.evaluate(async () => { const frame = () => new Promise(r => requestAnimationFrame(r)); window.__app.game.mammoth_.at = 3.2; for (let i = 0; i < 3; i++) await frame(); const c = window.__app.game.view.scene, v = c.herd3[0].eye(c.cam.position.clone()).project(c.cam); return [v.x, v.y]; }); assert.ok(Math.abs(eye[0]) < .3 && Math.abs(eye[1]) < .3, 'göz ekran dışında ' + eye); await shot(p, 'mamut-uyku'); await skip(4); assert.equal(await p.evaluate(() => window.__app.game.mammoth_.n), 1);
    await p.setViewportSize({ width: 844, height: 390 }); await p.waitForFunction(() => window.__app.game.W > window.__app.game.H && window.__app.game.deep_ && window.__app.game.mammoth_?.n === 1, null, { timeout: 60000 }); await shot(p, 'mamut-yan'); await p.evaluate(() => window.__app.play('mammoth')); await p.waitForFunction(() => window.__app.game.mammoth_?.n === 1 && window.__app.game.deep_ && window.__app.game.mammoth_.fired === 0, null, { timeout: 60000 }); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'yoğun ekranlı telefonda mamut vadisi ince çizilir, kayıtta ve öbür oyunda ölçü eskisidir'() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }), p = await ctx.newPage(); watch(p, 'keskin'); await p.goto(URL_ + '/tr/oyun/mamut-vadisi/'); await p.click('#go2'); await p.click('#modes [data-v=vadi]'); await p.waitForFunction(() => window.__app?.game?.mammoth_, null, { timeout: 60000 }); const size = () => p.evaluate(() => { const o = document.getElementById('out'), g = window.__app.game; return [o.width / g.W, o.height / g.H]; });
    assert.deepEqual(await size(), [1.5, 1.5]); await p.click('#rec'); await p.waitForFunction(() => document.getElementById('rec').classList.contains('on')); assert.deepEqual(await size(), [1, 1]); await settle(p, 600); await p.click('#rec'); await p.waitForSelector('#done:not([hidden])'); assert.deepEqual(await size(), [1.5, 1.5]); await p.evaluate(() => window.__app.play('archer')); assert.deepEqual(await size(), [1, 1]); await ctx.close();
  },
  async 'yastık fırtınası çoklu oyunda açılır: ışıkta duran kurtulur, hareket eden yanar'() {
    const p = await open('/tr/oyun/yastik-firtinasi/', { width: 844, height: 390 }); await p.click('#go3'); await p.waitForFunction(() => window.__app?.game?.arena_?.me && window.__app.game.deep_, null, { timeout: 90000 }); assert.ok(await p.evaluate(() => window.__app.game.den_.men.length > 0)); await shot(p, 'yastik-alan');
    await p.click('#ver'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => window.__app.game.mode?.id === 'klasik' && window.__app.game.deep_ && window.__app.game.arena_?.me, null, { timeout: 90000 }); await shot(p, 'yastik-tek'); await still(p); await p.evaluate(() => { window.__app.game.wait = 0; }); const light = () => p.evaluate(() => { const F = window.__app.game.arena_.link.field; F.phase = 1; F.left = .3; }), lives = () => p.evaluate(() => window.__app.game.lives), dark = () => p.waitForFunction(() => window.__app.game.arena_.link.field.phase === 0, null, { timeout: 60000 }); const full = await lives();
    await light(); await p.waitForFunction(() => window.__app.game.arena_.link.field.phase === 2, null, { timeout: 60000 }); await dark(); assert.equal(await lives(), full, 'duran yandı'); const key = await p.evaluate(() => window.__app.game.arena_.me.y < 0 ? 'ArrowDown' : 'ArrowUp'); await p.keyboard.down(key); await light(); await p.waitForFunction(n => window.__app.game.lives < n, full, { timeout: 60000 }); await p.keyboard.up(key); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'boya bölgesi çoklu oyunda ortak tuvali açar, sürüm değişince tek kişilik tuvale döner'() {
    const p = await open('/tr/oyun/boya-bolgesi/', { width: 844, height: 390 }); await p.click('#go3'); await p.waitForFunction(() => window.__app?.game?.arena_?.t > 0 && window.__app.game.area_?.men.length, null, { timeout: 90000 }); assert.deepEqual(await p.evaluate(() => { const g = window.__app.game, Q = g.area_; return [g.arena_.total, Q.own.includes(1), Q.vast.x > 40]; }), [40, true, true]); await shot(p, 'boya-alan');
    await p.click('#ver'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => { const g = window.__app.game; return !g.arena_ && g.area_ && !g.area_.vast && g.area_.men.length > 1; }, null, { timeout: 60000 }); await settle(p, 900); await shot(p, 'boya-tek'); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'aç delik çoklu oyunda büyük kasabayı açar, sürüm değişince tek kişilik kasabaya döner'() {
    const p = await open('/tr/oyun/ac-delik/', { width: 844, height: 390 }); await p.click('#go3'); await p.waitForFunction(() => window.__app?.game?.arena_?.t > 0 && window.__app.game.hole_?.items.length, null, { timeout: 180000 }); assert.deepEqual(await p.evaluate(() => { const g = window.__app.game, Q = g.hole_; return [g.arena_.total, Q.items.length > 10, Q.vast[0] > 50, g.arena_.town.list.length > 2000]; }), [40, true, true, true]); await shot(p, 'delik-alan');
    await p.click('#ver'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => { const g = window.__app.game; return !g.arena_ && g.hole_ && !g.hole_.vast && g.hole_.holes.length > 1; }, null, { timeout: 60000 }); await settle(p, 900); await shot(p, 'delik-tek'); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'şişme parkur çoklu oyunda üç kulvarlı halkayı açar, sürüm değişince tek kişilik parkura döner'() {
    const p = await open('/tr/oyun/sisme-parkur/', { width: 844, height: 390 }); await p.click('#go3'); await p.waitForFunction(() => window.__app?.game?.arena_?.t > 0 && window.__app.game.park_?.slots && window.__app.game.deep_, null, { timeout: 90000 }); assert.deepEqual(await p.evaluate(() => { const g = window.__app.game, Q = g.park_, s = g.view.scene, at = g.lapSee({ x: 3, y: -Q.me.n - 5 }), b = s.spot3(at, g.W, g.H); return [g.arena_.total, Q.slots.length, s.rows3.some(r => r.R.visible) && s.rows3.some(r => !r.R.visible), Math.hypot(b.x - 3, b.n - Q.me.n - 5) < .2]; }), [40, 16, true, true]); await shot(p, 'parkur-alan');
    await p.click('#ver'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => { const g = window.__app.game; return !g.arena_ && g.park_ && !g.park_.vast && g.park_.foes.length === 9; }, null, { timeout: 60000 }); await settle(p, 900); await shot(p, 'parkur-tek'); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'paylaşılan bağlantı alanı doğrudan açar, takma ad ancak çarpma sorusundan sonra gösterilir'() {
    const p = await open('/tr/oyun/robot-konvoyu/?alan=2-5', { width: 390, height: 844 }); await p.evaluate(() => localStorage.setItem('oyuncular', JSON.stringify({ kartlar: [{ id: 'k1', ad: 'Kaptan', yuz: 'tilki' }], secili: 'k1' }))); assert.match(await p.textContent('#msg'), /çağırdı/); await p.click('#go2');
    await p.waitForFunction(() => window.__app?.game?.arena_?.me, null, { timeout: 180000 }); assert.ok(await p.isHidden('#pick')); p.setDefaultTimeout(90000); await still(p); await p.click('#cagir'); await p.click('#birgor'); const allowed = () => p.evaluate(() => JSON.parse(localStorage.oyuncular).kartlar[0].acik);
    await p.fill('#birsay', '5'); await p.click('#birizin button'); assert.equal(await allowed(), undefined); const [a, b] = (await p.textContent('#bircarp')).match(/\d+/g); await p.fill('#birsay', String(a * b)); await p.click('#birizin button'); assert.equal(await allowed(), true); await p.waitForFunction(() => /Kaptan/.test(document.getElementById('birad').textContent)); await shot(p, 'birlikte');
    await p.click('#birgor'); assert.equal(await allowed(), undefined); await p.click('#birkapat'); assert.ok(await p.isHidden('#birlikte')); await p.click('#ver'); await p.click('#modes [data-v=klasik]'); assert.ok(await p.isHidden('#cagir')); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'online girişte isim bir kez sorulur, izinle görünür, videoya girmez'() {
    for (const [path, size, mode] of [['dalga-kupasi', { width: 390, height: 844 }, 'arena'], ['meyve-kes', { width: 844, height: 390 }, 'yaris']]) {
      const p = await open(`/tr/oyun/${path}/`, size, true); p.setDefaultTimeout(90000); await p.click('#go3'); await p.waitForSelector('#isim:visible'); await shot(p, 'isim-' + mode); const card = () => p.evaluate(() => JSON.parse(localStorage.oyuncular || 'null')?.kartlar[0]), go = () => p.click('#isim footer button:first-child');
      await go(); assert.match(await p.textContent('#isimyan'), /isim/); await p.fill('#isimad', 'Kaptan'); await p.fill('#isimsay', '5'); await go(); assert.equal(await card(), undefined); const [a, b] = (await p.textContent('#isimcarp')).match(/\d+/g); await p.fill('#isimsay', String(a * b)); await go();
      assert.ok(await p.isHidden('#isim')); const c = await card(); assert.deepEqual([c.ad, c.acik], ['Kaptan', 2]);
      if (mode === 'arena') {
        await p.waitForFunction(() => window.__app.game?.arena_?.me && window.__app.game.surf_?.net && window.__app.game.arena_.order?.length); assert.equal(await p.evaluate(() => window.__app.game.arena_.name), 'Kaptan');
        const ink = () => p.evaluate(() => { const c = document.getElementById('adlar'); if (!c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }); await p.waitForTimeout(500); assert.ok(!await p.evaluate(() => document.getElementById('cam').classList.contains('kayit')));
        await p.evaluate(() => document.getElementById('cam').classList.add('kayit')); await p.waitForFunction(() => document.getElementById('adlar').width === document.getElementById('out').width); await p.waitForTimeout(1500); assert.ok(await ink() > 50, 'çekimde isim ekranda durmalı'); await shot(p, 'isim-cekim');
        await p.evaluate(() => document.getElementById('cam').classList.remove('kayit')); await p.waitForTimeout(1500); assert.equal(await ink(), 0);
      }
      assert.deepEqual(p.outside, []); await p.context().close();
    }
  },
  async 'oyuncu kartı oyun sonunda açılır, puan birikir, bölüm geçilir, sayfada görünür ve silinir'() {
    const w = PLAYER_TEXTS.tr.end, stored = q => q.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('rekor'))), p = await open('/tr/oyun/balon-patlat/', { width: 390, height: 844 }), end = async n => { await p.waitForFunction(() => window.__app.game.t > .3, null, { timeout: 60000 }); await p.evaluate(n => { const g = window.__app.game; g.score = n; g.finish(); }, n); await p.waitForSelector('#kazanc:visible', { timeout: 30000 }); };
    assert.equal(await p.locator('#bolumler li').count(), 10); await shot(p, 'kart-oyun-sayfasi'); await p.click('#go2'); await p.click('#modes [data-v=klasik]'); assert.equal(await p.evaluate(() => window.__app.game.target), 10); await end(22);
    assert.match(await p.textContent('#kazanc'), new RegExp(w.ask.slice(0, 12))); assert.deepEqual(await stored(p), []); await shot(p, 'kart-kazanc'); await p.setViewportSize({ width: 844, height: 390 }); await settle(p, 900); assert.ok(await p.isVisible('#kartac')); await shot(p, 'kart-kazanc-yatay0'); await p.setViewportSize({ width: 390, height: 844 }); await settle(p, 900); await p.click('#kartac'); assert.deepEqual(await stored(p), ['oyuncular']); assert.equal(await p.textContent('#kazanc small'), w.saved);
    // Aynı tur ekran dönünce ikinci kez sayılmaz.
    const saved = () => p.evaluate(() => JSON.parse(localStorage.oyuncular).kartlar[0]), first = await saved(); assert.equal(first.bolum['pop-klasik'], 2); await p.setViewportSize({ width: 844, height: 390 }); await settle(p, 900); assert.equal((await saved()).puan, first.puan); await shot(p, 'kart-kazanc-yatay'); await p.setViewportSize({ width: 390, height: 844 }); await settle(p, 900);
    await p.click('#replay'); if (await p.isVisible('#pick')) await p.click('#modes [data-v=klasik]'); assert.ok(await p.isHidden('#kazanc')); assert.equal(await p.evaluate(() => window.__app.game.target), 30); await end(35); assert.ok((await saved()).puan > first.puan); await p.click('#exit'); assert.equal(await p.locator('#bolumler .gecti').count(), 3);
    await p.goto(URL_ + '/tr/oyuncu/'); assert.ok(await p.isVisible('#kart')); assert.equal(await p.textContent('#gecilen'), '3'); assert.equal(await p.locator('#hedefler li:visible').count(), 6); assert.equal(await p.getAttribute('#hedefler li >> nth=0', 'data-key'), 'pop-klasik'); await shot(p, 'kart-sayfa-telefon'); await p.setViewportSize({ width: 1280, height: 900 }); await shot(p, 'kart-sayfa');
    await p.click('#duzenle'); await p.fill('#ad', '<b>Ayı</b>'); await p.click('#ac .btn >> nth=0'); assert.equal(await p.textContent('#adi'), '<b>Ayı</b>'); await p.click('#ekle'); await p.fill('#ad', 'Tilki'); await p.click('#ac input[value=tilki]'); await p.click('#ac .btn >> nth=0'); assert.equal(await p.textContent('#puan'), '0'); assert.equal(await p.locator('.list button').count(), 2);
    for (let i = 0; i < 2; i++) { await p.click('#sil'); await p.click('#evetsil'); } assert.ok(await p.isVisible('#ac') && await p.isHidden('#kart')); assert.deepEqual(await stored(p), []); await shot(p, 'kart-ac'); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'oyuncu robotunu tasarlar, puanla kostüm alır, robot kartta ve oyunlarda görünür, kart silinince gider'() {
    const w = ROBOT_TEXTS.tr, p = await open('/tr/oyuncu/', { width: 390, height: 844 }), saved = () => p.evaluate(() => JSON.parse(localStorage.oyuncular).kartlar[0]), kept = () => p.evaluate(async () => (await caches.has('robotum')) ? (await (await caches.open('robotum')).keys()).length : 0);
    await p.fill('#ad', 'Tilki'); await p.click('#ac .btn >> nth=0'); await p.evaluate(() => { const d = JSON.parse(localStorage.oyuncular); d.kartlar[0].puan = 1450; localStorage.oyuncular = JSON.stringify(d); }); await p.reload(); assert.equal(await kept(), 0);
    assert.equal(await p.locator('#magaza [data-kostum]').count(), SETS.length); assert.equal(await p.locator('#magaza .alinir').count(), SETS.filter(s => missing(s.look, []).cost <= 1450 && setLevel(s.look) <= 5).length); await p.click(`#magaza [data-kostum]:has-text("${w.sets.ari}")`); assert.equal(await p.textContent('#giydir'), w.buy.replace('{n}', '100')); assert.ok(await p.isHidden('#magaza')); await p.click('#kapat'); assert.ok(await p.isVisible('#magaza')); await shot(p, 'robot-magaza');   // kartın altındaki mağaza
    await p.click('#tasarla'); await p.waitForFunction(() => [...document.querySelectorAll('[data-raf=hazir] canvas')].at(-1).dataset.ok, null, { timeout: 60000 }); await shot(p, 'robot-telefon'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const pick = n => p.click(`[data-hazir]:has-text("${w.sets[n]}")`), says = () => p.textContent('#giydir'); await pick('dinozor'); assert.equal(await says(), w.buy.replace('{n}', '1.100')); await pick('altin'); assert.ok(await p.isDisabled('#giydir')); assert.equal(await says(), w.lock.replace('{n}', '10'));   // 1.450 puan: 5. seviye
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('[data-raf=hazir] h3')].map(h => [+h.dataset.seviye, h.classList.contains('kilitli')])), [[2, false], [3, false], [4, false], [5, false], [6, true], [7, true], [9, true], [10, true]]);
    await pick('dinozor'); await settle(p, 1500); await shot(p, 'robot-dinozor'); await p.click('#giydir'); await p.waitForSelector('#atolye', { state: 'hidden', timeout: 60000 }); assert.equal(await p.textContent('#hazirim'), w.saved);
    const c = await saved(); assert.deepEqual([c.robot, c.yuz, c.harcanan, c.puan, c.dolap.length], [write(SETS[7].look), 'robotum', 1100, 1450, 3]); assert.equal(await kept(), 8); await p.waitForFunction(() => ['#yuz', '#kartim img'].every(q => document.querySelector(q).src.startsWith('blob:'))); await shot(p, 'robot-kart');
    await p.click('#tasarla'); await pick('kahraman'); assert.equal(await says(), w.short.replace('{n}', '650')); await p.click('#kapat');   // seviyesi yeter, kalan 350 puanı yetmez
    await p.setViewportSize({ width: 1280, height: 900 }); await p.click('#tasarla'); for (const k of ['renk', 'bas', 'kiyafet', 'sirt']) { await p.click(`[data-sekme=${k}]`); await settle(p, 2500); await shot(p, 'robot-' + k); } await p.click('#kapat');
    await p.goto(URL_ + '/tr/oyun/kaleci/'); await p.click('#go2'); await p.waitForFunction(() => window.__app?.game, null, { timeout: 60000 }); if (await p.isVisible('#modes [data-v=klasik]')) await p.click('#modes [data-v=klasik]'); await settle(p, 2500); await shot(p, 'robot-kaleci'); assert.ok(await p.evaluate(() => performance.getEntriesByType('resource').every(e => !e.name.includes('maskot-cocuk'))), 'kendi robotu yerine maskot indi');
    await p.goto(URL_ + '/tr/oyuncu/'); await p.click('#sil'); await p.click('#evetsil'); await p.waitForFunction(async () => !(await caches.has('robotum'))); assert.deepEqual(await p.evaluate(() => Object.keys(localStorage)), []); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'favori düğmesi oyunu ana sayfanın başına koyar, ikinci basış çıkarır'() {
    const p = await open('/tr/oyun/terazi/', { width: 390, height: 844 }), stored = () => p.evaluate(() => Object.keys(localStorage)); assert.deepEqual(await stored(), []); await p.click('#favori'); assert.equal(await p.textContent('#favori span'), texts('tr').ui.favRemove); assert.deepEqual(await stored(), ['favorilerim']); await shot(p, 'favori-dugme');
    await p.goto(URL_ + '/tr/'); await p.waitForSelector('#benim li[data-id=scale]'); assert.match(await p.getAttribute('#ilk', 'href'), /terazi/); assert.ok(await p.isVisible('#hatirla')); await shot(p, 'favori-ana');
    await p.goto(URL_ + '/tr/oyun/terazi/'); await p.click('#favori.secili'); assert.deepEqual(await stored(), []); await p.goto(URL_ + '/tr/'); assert.ok(await p.isHidden('#benim')); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'arama oyunu aksansız da bulur, bulamayınca söyler'() {
    const p = await open('/tr/', { width: 390, height: 844 }), seen = p.locator('#hepsi li:visible'); await p.fill('#ara', 'kopuk'); assert.equal(await seen.count(), 1); assert.ok(await p.isHidden('.band >> nth=0') && await p.isHidden('.say')); assert.match(await p.textContent('#bulunan'), /1/);
    await p.fill('#ara', 'qqq'); assert.equal(await seen.count(), 0); assert.equal(await p.textContent('#bulunan'), texts('tr').ui.none); await p.press('#ara', 'Escape'); assert.ok(await p.isVisible('.say'));
    assert.ok(await seen.count() < CATALOG.length); await p.click('#goster'); assert.equal(await seen.count(), CATALOG.length); await p.context().close();
  },
  async 'uzun dillerde sayfa yana taşmaz'() {
    const bad = [];
    await Promise.all([320, 390, 600, 768, 1440].map(async width => {
      const p = await open('/en/', { width, height: 800 });
      for (const l of LANGS) for (const path of ['', 'oyun/tas-kagit-makas/', 'oyunlar/sinifta-hareket-molasi/', 'aileler/', 'ilkeler/', 'sponsorlar/', 'oyuncu/', 'tv/', 'gizlilik/']) {
        await p.goto(`${URL_}/${l}/${path}`, { waitUntil: 'domcontentloaded' }); await p.click('.diller summary');
        const over = await p.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('header *,main *,footer *')].filter(e => !e.closest('.band ul,.party ul,.find ul,.mine ul,.askilar,.skip')).map(e => [e.getBoundingClientRect(), e]).filter(([r]) => r.width && (r.right > W + 1 || r.left < -1)).map(([r, e]) => `${e.tagName}.${e.className} ${Math.round(r.right - W)}`)
          .concat(document.documentElement.scrollWidth > W ? `sayfa ${document.documentElement.scrollWidth - W}` : []).slice(0, 3); });
        if (over.length) bad.push(`${l}/${path} ${width}: ${over.join(', ')}`);
      }
      await p.context().close();
    }));
    assert.deepEqual(bad, []);
  },
  async 'site yazı tipi inmeden de sayfa yana taşmaz'() {
    // Yedek yazı tipi Rubik'ten geniş olabilir; en genişiyle denenir (GitHub makinesindeki DejaVu Sans).
    const p = await open('/nl/', { width: 320, height: 800 }); await p.route('**/*.woff2', r => r.abort());
    for (const l of LANGS) { await p.goto(`${URL_}/${l}/oyun/tas-kagit-makas/`); await p.addStyleTag({ content: '*{font-family:"DejaVu Sans"!important}' }); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, l); }
    await p.context().close();
  },
  async 'sayfalar açılır ve bağlantılar sağlam'() {
    const p = await open('/'), seen = new Set(['/']), queue = ['/'];
    while (queue.length) { const u = queue.pop(), r = await p.request.get(URL_ + u); assert.equal(r.status(), 200, u); for (const [, h] of (await r.text()).matchAll(/(?:href|src)="(\/[^"#]*)/g)) if (!seen.has(h)) { seen.add(h); if (h.endsWith('/')) queue.push(h); else assert.equal((await p.request.get(URL_ + h)).status(), 200, h); } }
    assert.ok(seen.size > (CATALOG.length + 8) * LANGS.length);
  },
  async 'oyun başlar, menüden geçilir, çıkınca yeni oyunun sayfası açılır'() {
    const p = await open('/tr/oyun/balon-patlat/'); await start(p); await hands(p); await p.click('#modes [data-v=klasik]');
    assert.equal(await p.evaluate(() => window.__app.game.id), 'pop');
    await p.waitForFunction(() => window.__app.game.t > 6, null, { timeout: 60000 }); await shot(p, 'oyun');
    assert.ok(await p.evaluate(() => window.__app.game.score > 0 || window.__app.game.items.length > 0));
    assert.ok(!(await p.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('magic_touch')))), 'nesne modeli gereksiz indi');
    await p.click('#games'); await p.waitForFunction(() => document.activeElement.id === 'g-pop'); await p.keyboard.press('ArrowLeft'); await shot(p, 'menu');
    const id = await p.evaluate(() => document.activeElement.id); assert.match(id, /^g-/); assert.notEqual(id, 'g-pop'); await p.keyboard.press('Enter'); await p.waitForFunction(i => window.__app.game?.id === i, id.slice(2));
    const slug = CATALOG.find(g => g.id === id.slice(2)).slug; await p.keyboard.press('Escape'); await p.keyboard.press('Escape').catch(() => {}); await p.waitForURL('**/tr/oyun/' + slug + '/');
    assert.deepEqual(p.outside, [], 'dış adrese istek gitti');
  },
  async 'el bir an kaybolunca eski yerinde çizilmez'() {
    const p = await open('/tr/oyun/robot-odalari/', { width: 390, height: 844 }); await start(p);
    const r = await p.evaluate(async ([l]) => {
      const a = window.__app; let k = 0; a.hands.detectForVideo = () => ({ landmarks: k++ % 2 ? [] : [l] }); document.querySelector('#modes [data-v=usta]').click();
      const hud = document.getElementById('hud'), ink = () => hud.getContext('2d').getImageData(0, 0, hud.width, hud.height).data.some(v => v), out = { drawn: 0, clear: 0, ghost: 0 };
      for (let i = 0; i < 400 && (out.drawn < 3 || out.clear < 3); i++) { await new Promise(requestAnimationFrame); const t = a.tracks[0]; if (!t || a.game.id !== 'rooms') continue; if (!t.lost) out.drawn += ink(); else if (ink()) out.ghost++; else out.clear++; } return out;
    }, [handAt('open', .5, .85, .35).map(q => ({ x: q.x, y: q.y }))]);
    assert.ok(r.drawn >= 3 && r.clear >= 3 && !r.ghost, JSON.stringify(r)); await p.context().close();
  },
  async 'tel ve boya nesne tanımayı yükler'() {
    const p = await open('/tr/oyun/tel-ve-boya/', { width: 390, height: 844 }); await start(p); await hands(p, 'point');
    await p.waitForFunction(() => window.__app.segReady, null, { timeout: 60000 }); await p.waitForTimeout(800); await shot(p, 'boya');
  },
  async 'röntgen merceği: yüz ve el modeli iner, aile izlenir, çimdikle pencere açılır, başka oyuna dönünce iki ele inilir'() {
    const p = await open('/tr/oyun/rontgen-mercegi/'); await start(p); assert.ok(await p.evaluate(() => !!(window.__app.hands && window.__app.facer)));
    await p.evaluate(([face, open_, pinch]) => {
      window.at = { x: .3, y: .3, shut: false }; const a = window.__app; a.facer.detectForVideo = () => ({ faceLandmarks: [.35, .65].map(x => { const l = Array.from({ length: 478 }, () => ({ x: 0, y: 0 })); face.forEach(([i, u, v]) => { l[i] = { x: x + u, y: .4 + v }; }); return l; }) });
      a.hands.detectForVideo = () => { const l = at.shut ? pinch : open_, dx = at.x - (l[4].x + l[8].x) / 2, dy = at.y - (l[4].y + l[8].y) / 2; return { landmarks: [l.map(q => ({ x: q.x + dx, y: q.y + dy }))] }; };
    }, [FACE.map((i, k) => { const q = faceAt(0, 0, 240)[k]; return [i, q.x / 1280, q.y / 720]; }), ...['open', 'pinch'].map(k => handAt(k, 0, 0, 220).map(q => ({ x: q.x / 1280, y: q.y / 720 })))]);
    await p.click('#modes button[data-v=serbest]'); await p.waitForFunction(() => window.__app.faces.length === 2 && window.__app.tracks.length === 1, null, { timeout: 30000 });
    const go = o => p.evaluate(o => Object.assign(window.at, o), o); await settle(p, 300); await go({ shut: true }); await p.waitForFunction(() => window.__app.game.windows.some(w => w.by != null), null, { timeout: 15000 }); for (let i = 1; i <= 5; i++) { await go({ x: .3 + i * .09, y: .3 + i * .09 }); await settle(p, 150); } await settle(p, 500); await go({ shut: false });
    await p.waitForFunction(() => window.__app.game.windows.length === 1 && window.__app.game.windows[0].by == null, null, { timeout: 15000 }); await settle(p, 200); await shot(p, 'rontgen'); assert.ok(await p.evaluate(() => { const w = window.__app.game.windows[0]; return Math.abs(w.a.x - w.b.x) > 300 && Math.abs(w.a.y - w.b.y) > 150; }));
    await go({ x: .1, y: .9 }); await p.click('#clear'); assert.equal(await p.evaluate(() => window.__app.game.windows.length), 0);
    await p.click('#games'); await p.click('#g-pop'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => window.__app.game.id === 'pop' && window.__app.game.t > .5, null, { timeout: 60000 }); assert.deepEqual(p.outside, []);
  },
  async 'hayvan hikâyesi: üç boyutlu orman açılır, el sincabı yürütür, sıradaki hikâyeye geçilir'() {
    const p = await open('/tr/oyun/sincabin-hikayeleri/'); await start(p); await p.click('#modes [data-v="1-1"]'); await hands(p, 'open', 0, .3); await p.waitForFunction(() => window.__app.game.view.scene?.now?.name === 'guz' && window.__app.game.wild_, null, { timeout: 60000 });
    await p.evaluate(() => { const g = window.__app.game; g.wait = 0; g.wild_.phase = 'oyna'; g.wild_.t = 0; }); await p.waitForFunction(() => Math.abs(window.__app.game.wild_.px) > .5 && window.__app.game.wild_.s > 1, null, { timeout: 20000 }); await shot(p, 'yaban-kamera');
    assert.ok(await p.evaluate(() => { const c = window.__app.game.view.scene.r.domElement, t = document.createElement('canvas'); t.width = 64; t.height = 36; const x = t.getContext('2d'); x.drawImage(document.getElementById('out'), 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } return c.width > 0 && hi - lo > 80; }), 'orman çizilmedi');
    await p.evaluate(() => { const g = window.__app.game; g.wildWin(); g.wildNext(); }); await p.waitForFunction(() => document.getElementById('ver').textContent.includes('1-2'));
    // Koşan hayvan sıradaki hikâyede ve yeniden başlayınca da ekrandadır.
    const seen = () => p.waitForFunction(() => { const g = window.__app.game, S = g.view.scene, run = Object.keys(S.tex).filter(k => k.startsWith('kos-')).map(k => S.tex[k]); return g.wild_.phase === 'oyna' && g.wild_.s > 1 && S.things.some(k => k.c.visible && run.includes(k.pic.value)); }, null, { timeout: 20000 });
    await settle(p, 300); await p.evaluate(() => { const g = window.__app.game; g.wild_.phase = 'oyna'; g.wild_.t = 0; }); await seen(); await p.evaluate(() => { const g = window.__app.game; g.wild_.phase = 'yeniden'; g.wild_.t = 2.2; }); await p.waitForFunction(() => window.__app.game.wild_.s < 1); await seen();
    // Yerinde durulan hikâyede de hayvanın kendisi iki yavrusunun önünde oturur.
    await p.evaluate(() => { const g = window.__app.game; g.mode = g.def.modes.find(m => m.id === '1-5'); }); await p.waitForFunction(() => window.__app.game.wild_.id === '1-5'); await p.evaluate(() => { const g = window.__app.game; g.wait = 0; g.wild_.phase = 'oyna'; g.wild_.t = 0; }); await p.waitForFunction(() => { const g = window.__app.game, S = g.view.scene; return S.things.filter(k => k.c.visible && k.pic.value === S.tex[S.A.behind]).length === 3; }, null, { timeout: 20000 }); await p.evaluate(() => { const g = window.__app.game; g.mode = g.def.modes.find(m => m.id === '1-1'); }); await p.waitForFunction(() => window.__app.game.wild_.id === '1-1'); assert.deepEqual(p.outside, []); await p.context().close();
    // Dik telefonda sayaç, sağdaki sürüm düğmesinin altında kalmaz.
    const d = await open('/tr/oyun/sincabin-hikayeleri/', { width: 390, height: 844 }); await d.click('#go2'); await d.click('#modes [data-v="1-1"]'); await d.waitForFunction(() => window.__app.game?.wild_ && window.__app.H > window.__app.W, null, { timeout: 30000 }); await d.evaluate(() => { const g = window.__app.game; g.wild_.phase = 'oyna'; g.wild_.t = 0; }); await settle(d, 400); await shot(d, 'yaban-dik');
    assert.ok(await d.evaluate(() => { const g = window.__app.game, r = document.getElementById('out').getBoundingClientRect(), v = document.getElementById('ver').getBoundingClientRect(), t = g.wildBarAt().text, k = r.width / g.W; return v.width > 0 && (r.left + (t.x + g.U * .28) * k < v.left || r.top + (t.y - g.U * .025) * k > v.bottom); }), 'sayaç sürüm düğmesinin altında'); await d.context().close();
  },
  async 'kuş uçuşu: üç boyutlu gökyüzü açılır, el aşağı ve yana gidince kuş süzülüp döner, kamerasız da uçar'() {
    const p = await open('/tr/oyun/kus-ucusu/'); await start(p); await p.evaluate(() => window.__app.play('flight', { kind: 'kartal', mode: 'serbest' })); await hands(p, 'open', 0, 0); await p.waitForFunction(() => { const g = window.__app.game; return g.view.scene?.world && g.flight_?.land === g.view.scene.world('kartal'); }, null, { timeout: 60000 });
    await p.evaluate(() => { window.__app.game.wait = 0; }); const now = () => p.evaluate(() => { const Q = window.__app.game.flight_; return { a: Q.a, y: Q.y, v: Q.v }; }); await settle(p, 300); const a = await now(); await p.evaluate(l => { window.__app.hands.detectForVideo = () => ({ landmarks: [l.map(q => ({ x: q.x, y: q.y, z: 0 }))] }); }, handAt('open', .16, .98, .3).map(q => ({ x: q.x, y: q.y })));
    await p.waitForFunction(a => { const Q = window.__app.game.flight_; return Math.abs(Q.a - a.a) > .3 && Q.y < a.y - 5; }, a, { timeout: 30000 }); await shot(p, 'kus-kamera');
    // Kaçan av: önüne konur, kuş yaklaşınca kaçmaya başlar. Üç kuşta denenir.
    for (const [kind, prey] of [['kartal', 'tavsan'], ['sahin', 'guvercin'], ['papagan', 'kelebek']]) { await p.evaluate(kind => { const g = window.__app.game; g.kind = g.def.kinds.find(k => k.id === kind); g.wait = 0; }, kind); await p.waitForFunction(k => window.__app.game.flight_?.land === window.__app.game.view.scene?.world(k), kind, { timeout: 60000 }); await p.evaluate(() => { const g = window.__app.game, Q = g.flight_; for (let i = 0; i < 40 && !Q.targets[0].prey; i++) { Q.targets = []; g.flightAim(); } const o = Q.targets[0]; Q.x = o.x - Math.sin(Q.a) * 40; Q.z = o.z + Math.cos(Q.a) * 40; Q.y = o.y + 14; }); await p.waitForFunction(k => { const o = window.__app.game.flight_.targets[0]; return o.prey?.kind === k && o.run > .1; }, prey, { timeout: 30000 }); await shot(p, 'kus-av-' + prey); }
    assert.ok(await p.evaluate(() => { const t = document.createElement('canvas'); t.width = 64; t.height = 36; const x = t.getContext('2d'); x.drawImage(document.getElementById('out'), 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); } return hi - lo > 80; }), 'gökyüzü çizilmedi'); assert.deepEqual(p.outside, []); await p.context().close();
    const d = await open('/tr/oyun/kus-ucusu/', { width: 390, height: 844 }); await d.click('#go2'); await d.waitForSelector('#modes button'); await shot(d, 'kus-secim'); await d.evaluate(() => window.__app.play('flight', { kind: 'marti', mode: 'gorev' })); await d.waitForFunction(() => window.__app.game?.view.scene?.world && window.__app.H > window.__app.W, null, { timeout: 40000 }); await d.evaluate(() => { window.__app.game.wait = 0; }); await d.mouse.move(60, 640); await d.mouse.down();
    await d.waitForFunction(() => window.__app.game.flight_.bank < -.4, null, { timeout: 20000 }); await shot(d, 'kus-dik'); await d.mouse.up(); await d.context().close();
  },
  async 'yakından bak: gezegen büyür, elle ve parmakla döner, yaklaşır, oyun bekler'() {
    const p = await open('/tr/oyun/gunes-sistemi/', { width: 390, height: 844 }); await p.click('#go2'); await p.click('#modes [data-v=kolay]'); await p.waitForSelector('#near:not([hidden])', { timeout: 30000 });
    await p.click('#near'); await p.waitForFunction(() => window.__app.viewing, null, { timeout: 60000 }); const t = await p.evaluate(() => window.__app.game.t), look = k => p.evaluate(k => window.__app.look?.[k], k);
    await p.mouse.move(150, 420); await p.mouse.down(); for (let i = 1; i <= 6; i++) { await p.mouse.move(150 + i * 15, 420); await settle(p, 60); } await p.mouse.up(); assert.ok(await look('yaw') > .4); await p.mouse.wheel(0, -200); await settle(p, 100); assert.ok(await look('want') > 1.2); await p.click('#lout'); await p.click('#lout'); await settle(p, 100); assert.ok(await look('want') < 1.1);
    const name = await p.evaluate(() => window.__app.look.item.name); await p.click('#lnext'); assert.notEqual(await p.evaluate(() => window.__app.look.item.name), name); await p.waitForFunction(() => window.__app.viewing, null, { timeout: 60000 }); await shot(p, 'yakindan'); assert.equal(await p.evaluate(() => window.__app.game.t), t, 'oyun beklemedi');
    await p.keyboard.press('Escape'); assert.ok(await p.isHidden('#look')); await p.waitForFunction(t => window.__app.game.t > t, t, { timeout: 20000 }); assert.deepEqual(p.outside, []); await p.context().close();
    const c = await open('/tr/oyun/gunes-sistemi/'); await start(c); await c.evaluate(l => { window.at = [[.5, .6]]; window.__app.hands.detectForVideo = () => ({ landmarks: window.at.map(([x, y]) => l.map(q => ({ x: q.x + x, y: q.y + y }))) }); }, handAt('open', 0, 0, 200).map(q => ({ x: q.x / 1280, y: q.y / 720 })));
    await c.click('#modes [data-v=kolay]'); await c.waitForSelector('#near:not([hidden])', { timeout: 60000 }); await c.click('#near'); await c.waitForFunction(() => window.__app.viewing, null, { timeout: 60000 }); const to = async (...a) => { await c.evaluate(a => { window.at = a; }, a); await settle(c, 150); };
    await to([.45, .7]); const yaw = await c.evaluate(() => window.__app.look.yaw); for (let i = 1; i <= 5; i++) await to([.45 + i * .02, .7]); assert.ok(await c.evaluate(() => window.__app.look.yaw) > yaw + .15, 'el çevirmedi'); await to([.4, .7], [.6, .7]); await to([.3, .7], [.7, .7]); assert.ok(await c.evaluate(() => window.__app.look.want) > 1.5, 'iki el yaklaştırmadı'); await shot(c, 'yakindan-el');
  },
  async 'video kaydedilir'() {
    const p = await open('/tr/oyun/bateri/'); await start(p); await hands(p); await p.click('#rec'); await p.waitForSelector('#rec.on'); await p.waitForTimeout(2500); await shot(p, 'kayit'); await p.click('#rec');
    await p.waitForSelector('#done:not([hidden])'); await p.waitForFunction(() => document.getElementById('play').readyState > 1, null, { timeout: 20000 }); 
    // Paylaşma önce kapalıdır: yanlış cevap açmaz, doğru cevap açar.
    assert.ok(await p.isHidden('#social') && await p.isHidden('#share') && await p.isVisible('#save')); const reply = async wrong => { const [a, b] = (await p.textContent('#gsum')).match(/\d+/g); await p.fill('#gnum', String(a * b + wrong)); await p.press('#gnum', 'Enter'); };
    await p.click('#adult'); assert.ok(await p.isHidden('#play')); const ask = await p.textContent('#gsum'); await reply(1); assert.ok(await p.isVisible('#gate') && await p.isHidden('#social')); assert.equal(await p.textContent('#gsum'), ask, 'yanlış cevapta soru değişmez'); assert.match(await p.textContent('#gmsg'), /doğru değil/); await shot(p, 'kapi');
    await p.click('#gback'); assert.ok(await p.isVisible('#play') && await p.isHidden('#share')); await p.click('#adult'); await reply(0); assert.ok(await p.isVisible('#social'));
    const [file, tab] = await Promise.all([p.waitForEvent('download'), p.waitForEvent('popup'), p.click('#social a:has-text("TikTok")')]); assert.match(file.suggestedFilename(), /^drums-.*\.(mp4|webm)$/); await tab.close(); assert.match(await p.textContent('#smsg'), /TikTok yeni sekmede/);
    await Promise.all([p.waitForEvent('download'), p.click('#save')]); assert.match(await p.textContent('#smsg'), /İndirilenler/);
    await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async d => { window.shared = d.files[0].size; }; document.getElementById('share').hidden = false; }); await p.click('#share'); assert.ok(await p.evaluate(() => window.shared > 1000)); await shot(p, 'paylas');
    await p.click('#again'); assert.ok(await p.isHidden('#done'));
    await p.click('#exit'); assert.ok(await p.isHidden('#cam')); await start(p); assert.ok(await p.isVisible('#stage'), 'ikinci açılış');
  },
  async 'vücut oyunları başlar ve çizilir'() {
    const p = await open('/tr/oyun/ayakla-top-sektir/'); await start(p); await p.waitForTimeout(500); await shot(p, 'vucut-bekle'); await person(p);
    for (const id of ['kick', 'keeper', 'dodge', 'fight', 'pose']) { await p.evaluate(i => window.__app.play(i), id); await p.waitForFunction(() => window.__app.game.t > 2.2 || window.__app.game.over, null, { timeout: 40000 }); await shot(p, 'vucut-' + id); }
    assert.ok(!(await p.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('hand_landmarker')))), 'el modeli gereksiz indi');
    // Kişi çekilir: yavaş makinede havada duran eli menüdeki başka oyunu seçiyordu.
    await p.evaluate(() => { window.__app.poser.detectForVideo = () => ({ landmarks: [] }); });
    await p.click('#games'); await p.click('#g-pop'); await p.waitForFunction(() => window.__app.hands, null, { timeout: 40000 }); assert.equal(await p.evaluate(() => window.__app.game.id), 'pop');
  },
  async 'televizyon sayfasında bütün oyunlar var, resme basınca o oyun başlar'() {
    const p = await open('/tr/tv/', { width: 1440, height: 780 }); assert.equal(await p.locator('.wall li').count(), CATALOG.length);
    await p.click('[data-oyun=slice]'); await p.waitForSelector('#cam:not([hidden])', { timeout: 60000 }); assert.equal(await p.evaluate(() => window.__app.game.id), 'slice'); assert.ok(await p.isHidden('#menu')); if (await p.isVisible('#pick')) await p.click('#modes [data-v=klasik]', { timeout: 120000 });   // takip açılırken yandaki üç boyutlu sahne işlemciyi doldurabilir, basış gecikir
    await p.keyboard.press('Escape'); await p.waitForSelector('#menu:not([hidden])'); await p.keyboard.press('Escape'); await p.click('#go'); await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 }); await ready(p);
  },
  async 'telefonda dik ve yatay ekranda bütün oyunlara ve sürümlere ulaşılır'() {
    const p = await open('/tr/oyun/balon-patlat/', { width: 844, height: 390 }), bad = []; await start(p); await p.evaluate(() => { window.__app.hands.detectForVideo = () => ({ landmarks: [] }); });
    // Kaydırınca ekrana gelmeyen ya da başka bir düğmenin altında kalan düğmeler
    const hidden = list => p.evaluate(sel => [...document.querySelectorAll(sel)].filter(b => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top < 0 || r.bottom > innerHeight || !b.contains(e); }).map(b => b.textContent), list);
    for (const [width, height] of [[667, 375], [844, 390], [390, 844]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
      await p.evaluate(() => window.__app.play('pop')); await p.click('#games'); await p.waitForTimeout(200); assert.equal(await p.locator('#list button').count(), CATALOG.length); assert.ok(await p.isHidden('#ver'), 'sürüm düğmesi menünün üstünde kaldı');
      for (const t of await hidden('#menu h2,#list button')) bad.push(`menü ${width}x${height}: ${t}`); await shot(p, `menu-${width}`); await p.click('#games');
      await p.evaluate(() => window.__app.play('beat')); await p.click('#ver'); await p.waitForTimeout(200); for (const t of await hidden('#ptitle,#pick button')) bad.push(`sürüm ${width}x${height}: ${t}`); await shot(p, `surum-${width}`);
    }
    assert.deepEqual(bad, []); await p.context().close();
  },
  // Bütün oyunları açtığı için en uzun denemedir; telefon ve bilgisayar ayrı bölümlerde aynı anda çalışsın diye ikiye ayrılır.
  ...Object.fromEntries([['telefon', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['bilgisayar', { viewport: { width: 1280, height: 720 } }]].map(([name, opt]) => [`kamerasız ${name}: izin istenmez, model inmez, dokunarak, fareyle ve klavyeyle oynanır`, async () => {
      const ctx = await browser.newContext(opt), p = await ctx.newPage(), got = []; watch(p, 'kamerasız'); p.on('request', r => got.push(r.url()));
      await p.addInitScript(() => { window.asked = 0; navigator.mediaDevices.getUserMedia = () => { window.asked++; return Promise.reject(new DOMException('', 'NotAllowedError')); }; });
      await p.goto(URL_ + '/tr/oyun/tel-ve-boya/'); assert.equal(await p.locator('#go2').count(), 1, 'her oyunda düğme olur');
      await p.goto(URL_ + '/tr/oyun/balon-patlat/'); await shot(p, `dokun-sayfa-${name}`); await p.click('#go2'); await p.waitForSelector('#cam:not([hidden])'); await p.click('#modes [data-v=klasik]');
      const hit = (x, y) => name === 'telefon' ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
      await p.waitForFunction(() => window.__app.game.items.some(i => i.y < window.__app.H * .8), null, { timeout: 20000 });
      // Ekran kartı olmayan makinede kareler yavaştır: yeri okunan balon dokunana kadar yükselmesin.
      for (let i = 0; i < 12 && !(await p.evaluate(() => window.__app.game.score)); i++) { const b = await p.evaluate(() => { const g = window.__app.game, r = document.getElementById('out').getBoundingClientRect(), i = g.items.toSorted((a, b) => a.y - b.y)[0]; if (i) i.vy = 0; return i && { x: r.left + i.x / g.W * r.width, y: r.top + i.y / g.H * r.height }; }); if (b) await hit(b.x, b.y); await p.waitForTimeout(120); }
      assert.ok(await p.evaluate(() => window.__app.game.score > 0), name + ': balon patlamadı');
      for (const id of ['squirrel', 'fox', 'rabbit', 'hedgehog', 'bear', 'wolf', 'deer', 'lion', 'elephant', 'kangaroo', 'penguin', 'turtle', 'dolphin', 'octopus', 'eagle', 'owl', 'duck', 'cat', 'ant', 'bee', 'sketch', 'crawl', 'aim', 'quiz', 'trace', 'seek', 'pairs', 'row', 'hockey', 'color', 'rooms', 'count', 'circuit', 'differ', 'beam', 'scale', 'pizza', 'hours', 'train', 'float', 'molecule', 'homes', 'recycle', 'words', 'sea', 'shade', 'maze', 'brick', 'runner', 'harvest', 'four', 'sudoku', 'blocks', 'cargo', 'tower', 'merge', 'pour', 'vines', 'hoses', 'hogs', 'lantern', 'yarn', 'panes', 'iq', 'nosay', 'decoy', 'jigsaw', 'tiles', 'seasons', 'parade', 'quay', 'nook', 'lido', 'posy', 'rill', 'clover', 'cirrus', 'fog', 'daynight', 'gelato', 'brew', 'homeward', 'boing', 'catwalk', 'floe', 'sow', 'whirl', 'globe', 'stitch', 'ladybug', 'cookie', 'chick', 'frogs', 'copter', 'isles', 'hedge', 'strider', 'racer', 'hopper', 'helix', 'climber', 'meteor', 'swing', 'jetpack', 'rhythm', 'leap', 'bowling', 'hoops', 'golf', 'penalty', 'sled', 'soar', 'dash', 'barrel', 'trial', 'park', 'escort', 'hole', 'dew', 'area', 'patrol', 'lander', 'angler', 'archer', 'billiard', 'pinball', 'clump', 'marble', 'shield', 'bike', 'sprinkler', 'halo', 'voxel', 'beacon', 'glimmer', 'orchard', 'cottage', 'bistro', 'pamper', 'hilltop', 'caravan', 'warden', 'compass', 'puppet', 'route', 'cashier', 'treasure', 'tug', 'prism', 'gears', 'atom', 'acid', 'split', 'echo', 'chain', 'solar', 'atlas', 'grow', 'weather', 'onset', 'lingo', 'sleuth', 'dig', 'lamp', 'boxes', 'facts', 'mask', 'statue', 'angles', 'graph', 'lever', 'orbit', 'bridge', 'magnet', 'periodic', 'equation', 'matter', 'germs', 'organs', 'syllables', 'story', 'typo', 'station', 'timetrip', 'eyes', 'checkers', 'chess', 'depot', 'snake', 'cubes', 'flight', 'sling', 'xray', 'catch', 'slice', 'ball', 'mole', 'pong', 'simon', 'rps', 'beat', 'drums', 'piano', 'wave', 'kick', 'keeper', 'dodge', 'fight', 'slime', 'mammoth', 'hamlet', 'twang']) { await p.evaluate(i => { window.__app.play(i); window.__app.game.wait = 0; }, id); await p.mouse.move(200, 420); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(700); await p.keyboard.up('ArrowRight'); await hit(230, 400); await p.waitForTimeout(500); await shot(p, `dokun-${id}-${name}`); }
      // Mikrop avının üç boyutlu sahnesi açılır, mercek çizilir, düğmesi büyütür.
      await p.click('#games'); await p.click('#g-germs'); await p.waitForFunction(() => window.__app.game.id === 'germs' && window.__app.game.view.scene?.parts[0], null, { timeout: 30000 }); await p.click('#modes button >> nth=0'); await p.evaluate(() => { window.__app.game.wait = 0; }); await p.waitForFunction(() => window.__app.game.germs_);
      { const at = f => p.evaluate(f => { const q = Function('g', 'return ' + f)(window.__app.game), r = document.getElementById('out').getBoundingClientRect(); return [r.left + q.x / window.__app.W * r.width, r.top + q.y / window.__app.H * r.height]; }, f); await p.mouse.move(...await at('({ x: g.W * .6, y: g.H * .8 })')); await p.mouse.down(); await settle(p, 300); await p.mouse.up(); const wide = await p.evaluate(() => window.__app.game.germs_.lens.R); await p.mouse.move(...await at('g.germsPads().find(b => b.s > 0)')); await p.mouse.down(); await settle(p, 900); await p.mouse.up(); assert.ok(await p.evaluate(R => window.__app.game.germs_.lens.R > R * 1.05, wide), name + ': mercek büyümedi'); await shot(p, `dokun-mercek-${name}`); }
      // Elde tutulan çalgılar, poz ve boyama.
      const spot = f => p.evaluate(f => { const q = Function('a', 'return ' + f)(window.__app), r = document.getElementById('out').getBoundingClientRect(); return [r.left + q.x / window.__app.W * r.width, r.top + q.y / window.__app.H * r.height]; }, f), hold = async (from, to) => { await p.mouse.move(...from); await p.mouse.down(); await settle(p, 250); if (to) await p.mouse.move(...to, { steps: 4 }); await settle(p, 250); };
      for (const id of ['sax', 'trumpet', 'guitar', 'violin']) { await p.click('#games'); await p.click('#g-' + id); await p.click('#modes button >> nth=0'); await p.waitForFunction(() => window.__app.game.view.stage && window.__app.game.held?.A, null, { timeout: 20000 }); await hold(await spot('a.game.touchKeys()[1]')); assert.ok(await p.evaluate(() => { const g = window.__app.game; return g.padsOn[1] && (g.playing != null || g.buzz > 0 || g.power > .1); }), `${name}: ${id} ses vermedi`); await shot(p, `dokun-${id}-${name}`); await p.mouse.up(); }
      await p.evaluate(() => { window.__app.play('pose'); window.__app.game.wait = 0; }); await p.waitForFunction(() => window.__app.game.want); await settle(p, 300); const wrist = await spot('a.game.body.p[19]'), to = [wrist[0] + 10, wrist[1] - 120]; await hold(wrist, to); const tip = await spot('a.game.body.p[19]'); assert.ok(Math.hypot(tip[0] - to[0], tip[1] - to[1]) < 50, name + ': el parmağı izlemedi'); await shot(p, `dokun-pose-${name}`); await p.mouse.up();
      await p.evaluate(() => window.__app.play('free')); await settle(p, 300); await hold(await spot('({ x: a.W * .3, y: a.H * .3 })')); await p.mouse.up(); await settle(p, 700); await hold(await spot('({ x: a.W - Math.min(a.W, a.H) * .09, y: a.H * .5 })')); await p.mouse.up(); assert.ok(await p.evaluate(() => window.__app.active?.css), name + ': resim boyanmadı');
      await hold(await spot('({ x: a.W * .25, y: a.H * .86 })'), await spot('({ x: a.W * .6, y: a.H * .88 })')); await p.mouse.up(); await settle(p, 200); assert.equal(await p.evaluate(() => window.__app.strs.list.length), 1, name + ': tel gerilmedi'); await shot(p, `dokun-free-${name}`);
      await p.evaluate(() => window.__app.play('pose')); if (await p.isVisible('#pick')) await p.click('#modes button >> nth=0'); await p.keyboard.press('Escape'); await p.waitForURL('**/oyun/poz-ver/');
      await p.click('#go2'); await p.click('#games'); await shot(p, `dokun-menu-${name}`); assert.equal(await p.locator('#list button').count(), TOUCH.size);
      assert.equal(await p.evaluate(() => window.asked), 0, 'kamera istendi'); assert.deepEqual(got.filter(u => /\.task|vision_|wasm/.test(u) || /^http/.test(u) && !u.startsWith(URL_)), []); await ctx.close();
  }])),
  async 'maskotun sesi: oyun cümleyi kayıttan okur, cihaz sesine düşmez'() {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), got = []; watch(p, 'maskotun sesi'); p.on('response', r => { if (r.url().includes('/ses/')) got.push(r.status() + ' ' + r.url()); });
    await p.addInitScript(() => { window.read = []; const old = speechSynthesis.speak; SpeechSynthesis.prototype.speak = function (u) { if (u.text.trim()) window.read.push(u.text); return old.call(this, u); }; });
    await p.goto(URL_ + '/tr/oyun/hava-nasil/'); await p.click('#go2'); await p.waitForSelector('#modes button'); await p.click('#modes button >> nth=0'); await p.waitForFunction(() => window.__app.game.sound?.ctx.state === 'running' && window.__app.game.weather_);
    const loud = await p.evaluate(async text => {
      const g = window.__app.game, c = g.sound.ctx, made = c.createBufferSource.bind(c), wait = ms => new Promise(r => setTimeout(r, ms)); let long = 0, peak = 0;
      c.createBufferSource = () => { const s = made(), start = s.start.bind(s); s.start = (...a) => { if (s.buffer?.duration > .5) { const d = s.buffer.getChannelData(0); long = s.buffer.duration; peak = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0); } return start(...a); }; return s; };
      window.read.length = 0; g.weatherSay(text, text); for (let i = 0; i < 100 && !long; i++) await wait(100); return { long, peak, read: window.read };
    }, 'Yağmur yağıyor! Ne giyelim?');
    assert.ok(loud.long > .8 && loud.long < 6, 'kayıt çalmadı: ' + JSON.stringify([loud, got])); assert.ok(loud.peak > .1, 'kayıt sessiz'); assert.deepEqual(loud.read, []); await ctx.close();
  },
  async 'kaleci yan duran telefonda ayaklar görünmeden ellerle oynanır, robot kayıttan konuşur'() {
    const p = await open('/tr/oyun/kaleci/', { width: 844, height: 390 }), got = []; p.on('response', r => { if (r.url().includes('/ses/')) got.push(r.status()); }); await start(p); await p.click('#modes [data-v=klasik]');
    await p.evaluate(l => { window.__app.poser.detectForVideo = () => ({ landmarks: [l] }); }, bodyAt({ ar: 60, fr: 120, al: 50, fl: 100 }, .5 * 1280, .25 * 720 + 500, 1100).map(o => ({ x: o.x / 1280, y: o.y / 720, visibility: o.y > 720 ? .1 : 1 })));
    await p.waitForFunction(() => window.__app.game.shots?.[0]?.t > -1.8, null, { timeout: 40000 }); const W = texts('tr').play.keeperSay; assert.deepEqual(await p.evaluate(() => [window.__app.game.half, window.__app.game.keeper_.talk.words[0]]), [true, W.ready[0]]); await shot(p, 'kaleci-yan');
    await p.waitForFunction(() => window.__app.game.keeper_.marks.length, null, { timeout: 20000 }); assert.equal(got.filter(c => c === 200).length, Object.values(W).flat().length, 'kayıtlar inmedi: ' + got); assert.deepEqual(p.outside, []); await p.context().close();
  },
  // Sahte kamera hep yatay görüntü verir; dik telefonun kamerası burada bir tuvalden gelir.
  async 'kaleci dik telefonda ayaklar kenardayken başlar, telefon dönünce sürer'() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['camera', 'microphone'] }), p = await ctx.newPage(); watch(p, 'kaleci dik');
    await p.addInitScript(() => { const c = window.cam = document.createElement('canvas'), x = c.getContext('2d'); c.width = 720; c.height = 1280; setInterval(() => { x.fillStyle = '#7d8b95'; x.fillRect(0, 0, c.width, c.height); }, 33); navigator.mediaDevices.getUserMedia = async () => c.captureStream(30); });
    const stand = (w, h, S, hip) => p.evaluate(([w, h, l]) => { window.cam.width = w; window.cam.height = h; window.__app.poser.detectForVideo = () => ({ landmarks: [l] }); }, [w, h, bodyAt({ ar: 60, fr: 120, al: 50, fl: 100 }, w / 2, hip, S).map(o => ({ x: o.x / w, y: o.y / h, visibility: o.y > h * 1.02 ? .1 : 1 }))]), flying = () => p.waitForFunction(() => window.__app.game.shots?.[0]?.t > .3, null, { timeout: 40000 });
    await p.goto(URL_ + '/tr/oyun/kaleci/'); await start(p); await p.click('#modes [data-v=klasik]'); await stand(720, 1280, 1000, 730); await flying(); assert.deepEqual(await p.evaluate(() => [window.__app.game.W, window.__app.game.H]), [720, 1280]); await shot(p, 'kaleci-dik');
    await stand(1280, 720, 1100, 700); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForFunction(() => window.__app.game.W === 1280); await flying(); await shot(p, 'kaleci-dondu'); await ctx.close();
  },
  // Kural testleri sahte ses kullanır ve oyun ses hatasını yutar; bu yüzden sesler burada gerçek motorla çalınıp ölçülür.
  async 'sesler: her çalgı gerçek ses motorunda hatasız çalar ve duyulur'() {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(); watch(p, 'sesler'); await p.goto(URL_ + '/tr/oyun/hava-gitari/'); await p.click('#go2'); await p.waitForSelector('#modes button'); await p.click('#modes [data-v=serbest]'); await p.waitForFunction(() => window.__app.game.sound?.ctx.state === 'running');
    const heard = await p.evaluate(async () => {
      const Sound = window.__app.game.sound.constructor, wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
      // Ölçer yalnızca son 0,7 saniyeyi görür. Yavaş makinede sayfa daha uzun donarsa ya da ses saati ilerlemezse ölçüm geçersizdir ve yinelenir; geçerli ölçümde sessiz kalan çalgı hatadır.
      const test = async (name, play) => {
        for (let turn = 1; ; turn++) {
          const s = new Sound(); await s.awake(); const a = s.ctx.createAnalyser(), d = new Float32Array(a.fftSize = 32768); s.bus.connect(a); let top = 0, stop, err = '', gap = 0;
          const from = s.ctx.currentTime;
          try { let last = performance.now(); stop = play(s); for (let i = 0; i < 40 && top < .003; i++) { await wait(25); gap = Math.max(gap, performance.now() - last); last = performance.now(); a.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); } } catch (e) { err = String(e); }
          stop?.(); const ran = s.ctx.currentTime - from, state = s.ctx.state; await s.ctx.close();
          if (!err && top <= .003 && turn < 6 && (gap > 600 || ran < .8)) { await wait(500); continue; }
          out[name] = err || top > .003 || `sessiz: ses saati ${ran.toFixed(2)} sn, en uzun donma ${gap | 0} ms, ${state}, ${turn}. ölçüm`; return;
        }
      };
      const jobs = [];
      for (const kind of ['akustik', 'elektro', 'baglama', 'ukulele']) jobs.push([`tel ${kind}`, s => { s.wire(kind, 60, .5); }], [`tel ${kind}, aynı telde ikinci vuruş`, s => { s.wire(kind, 60, .5, 0, 0); s.wire(kind, 64, .5, .02, 0); }]);
      for (const kind of ['alto', 'soprano', 'bariton', 'altin', 'gumus', 'kirmizi', 'klasik', 'elektro', 'cocuk']) jobs.push([`nefes ve yay ${kind}`, s => { const v = s.breath(kind); v.set(67, .3); return () => v.end(); }]);
      for (const kind of ['piyano', 'kutu', 'org', 'marimba']) jobs.push([`nota ${kind}`, s => { s.note(440, .6, 1, 0, kind); }]);
      for (const kit of ['rock', 'elektronik', 'dunya']) for (const n of ['kick', 'snare', 'hat']) jobs.push([`davul ${kit} ${n}`, s => { s.drum(n, .6, kit); }]);
      for (const kind of ['sihir', 'flut', 'uzay', 'koro']) jobs.push([`ses ${kind}`, s => { const v = s.voice(kind); v.set(440, .4); return () => v.end(); }]);
      for (const [n, f] of jobs) await test(n, f);
      // Aynı tele yeniden vurulunca eski ses susar, yenisi sürer.
      const s = new Sound(); await s.awake(); s.wire('akustik', 60, .5, 0, 3); const old = s.plucked[3]; s.wire('akustik', 64, .5, 0, 3); await wait(250); out['eski tel susar'] = old.gain.value < .05 && s.plucked[3].gain.value > .9; await s.ctx.close(); return out;
    });
    assert.deepEqual(Object.entries(heard).filter(([, v]) => v !== true), []);
    // Gitarın her sürümünde tuşa basınca hoparlöre giden ses ölçülür.
    for (const mode of ['serbest', 'ogren', 'yanki', 'grup', 'tek', 'nese']) {
      if (await p.locator('#pick').isHidden()) await p.click('#ver'); await p.click(`#modes [data-v=${mode}]`); await p.waitForFunction(m => window.__app.game.mode.id === m && window.__app.game.held?.B && window.__app.game.clock > .3, mode);
      const q = await p.evaluate(() => { const g = window.__app.game, s = g.sound, wire = s.wire, k = g.touchKeys()[0] || g.held.B, r = document.getElementById('out').getBoundingClientRect(); window.rang = 0; s.wire = function (...a) { wire.apply(this, a); window.rang++; }; return [r.left + k.x / g.W * r.width, r.top + k.y / g.H * r.height]; });
      await p.mouse.move(...q); await p.mouse.down(); await settle(p, 200); await p.mouse.up(); assert.ok(await p.evaluate(() => { delete window.__app.game.sound.wire; return window.rang > 0; }), mode + ': gitar ses vermedi');
    }
    // Ezgi sürümünde ilk notadan sonra da ekran çizilmeyi sürdürür.
    for (const [slug, mode] of [['saksafon', 'jingle'], ['trompet', 'saints'], ['hava-gitari', 'jacques'], ['keman', 'yildiz']]) {
      await p.goto(URL_ + `/tr/oyun/${slug}/`); await p.click('#go2'); await p.waitForSelector('#modes button'); await p.click(`#modes [data-v=${mode}]`); await p.waitForFunction(() => window.__app.game.held?.B && window.__app.game.clock > .3);
      const q = await p.evaluate(() => { const g = window.__app.game, k = g.touchKeys()[0] || g.held.B, r = document.getElementById('out').getBoundingClientRect(); return [r.left + k.x / g.W * r.width, r.top + k.y / g.H * r.height]; }); await p.mouse.move(...q); await p.mouse.down(); await settle(p, 300); await p.mouse.up();
      assert.ok(await p.evaluate(() => { const g = window.__app.game, draw = g.draw; window.drawn = 0; g.draw = function (...a) { draw.apply(this, a); window.drawn++; }; return g.tune?.i > 0; }), slug + ': ezgi başlamadı'); await settle(p, 300); assert.ok(await p.evaluate(() => window.drawn > 1), slug + ': ilk notadan sonra ekran dondu');
    }
    await ctx.close();
  },
  async 'şekil yerleştir: gerçek sürüklemeyle dört sürüm de oynanır'() {
    for (const [name, viewport] of [['dikey', { width: 390, height: 844 }], ['yatay', { width: 844, height: 390 }], ['genis', { width: 1280, height: 720 }]]) {
      const ctx = await browser.newContext({ viewport }), p = await ctx.newPage(); p.on('pageerror', e => errors.push('şekil ' + e.message)); await p.goto(URL_ + '/tr/oyun/sekil-yerlestir/'); await p.click('#go2'); await p.waitForSelector('#cam:not([hidden])');
      for (const mode of ['ilk', 'karisik', 'benzer', 'alan']) {
        if (await p.locator('#pick').isHidden()) await p.click('#ver'); await shot(p, `sekil-secim-${name}`); await p.click(`#modes [data-v="${mode}"]`); await p.waitForFunction(m => window.__app.game.mode.id === m && window.__app.game.board && window.__app.game.clock > .3, mode); await shot(p, `sekil-${name}-${mode}-bas`);
        const plan = await p.evaluate(() => { const g = window.__app.game, B = g.board, r = document.getElementById('out').getBoundingClientRect(), at = q => [r.left + q.x / g.W * r.width, r.top + q.y / g.H * r.height]; if (!B.slots) { const o = g.ropeSpot(), w = [1, 2, 3, 4, 5].find(w => w * (B.S - w) === B.goals[0]); return [[at(B.knob), at({ x: o.x + w * o.c, y: o.y - (B.S - w) * o.c })]]; } return B.pieces.map(q => [at(q), at(B.slots.find(s => s.s === q.s))]); });
        for (const [i, [a, b]] of plan.entries()) {
          const top = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.id, a); assert.equal(top, undefined, `${name} ${mode}: parçanın üstünde ${top} düğmesi var`);
          await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); if (!i) { await settle(p, 150); await shot(p, `sekil-${name}-${mode}-orta`); } await p.mouse.move(...b, { steps: 4 }); await settle(p, 250); await p.mouse.up(); await settle(p, 120);
        }
        assert.ok(await p.evaluate(() => { const B = window.__app.game.board; return B.slots ? B.pieces.every(q => q.fixed) : B.found.length === 1; }), `${name} ${mode} bitmedi`); if (mode === 'ilk') await settle(p, 1000); await shot(p, `sekil-${name}-${mode}-son`);
      }
      await ctx.close();
    }
  },
  async 'mevsim merdiveni: sayfanın düğmeleri kartların üst şeridini örtmez'() {
    for (const [width, height] of [[667, 375], [740, 360], [844, 390], [390, 844], [1280, 720]]) {
      const ctx = await browser.newContext({ viewport: { width, height } }), p = await ctx.newPage(); watch(p, `mevsim ${width}`); await p.goto(URL_ + '/de/oyun/mevsim-merdiveni/'); await p.click('#go2'); await p.waitForSelector('#modes button');
      for (const mode of ['kolay', 'klasik', 'usta']) {
        if (await p.locator('#pick').isHidden()) await p.click('#ver'); await p.click(`#modes [data-v=${mode}]`);
        // Yalnızca yerleşim denetlenir: ekran kartı olmayan makinede üç boyutlu çizim testi bekletmesin.
        await p.waitForFunction(() => { const S = window.__app.game.view?.scene; if (S?.cards) S.render = () => S.r.domElement; return S?.cards; }, null, { timeout: 90000 }); await p.waitForFunction(m => { const g = window.__app.game; return g.mode.id === m && g.seasons_?.L.top === { kolay: 6, klasik: 10, usta: 13 }[m] && g.wait <= 0; }, mode, { timeout: 90000 });
        // Kartların sayısı üstteki şerittedir; yuvalar, deste ve oyunun düğmeleri de açıkta kalmalı.
        const over = await p.evaluate(() => { const g = window.__app.game, P = g.seasonsPlace(), r = document.getElementById('out').getBoundingClientRect(), strip = q => [-.4, 0, .4].map(u => ({ x: q.x + u * P.w, y: q.y - P.h * .42 })), piles = [...P.home, ...P.cols, ...(P.L.deck ? [P.deck, P.open] : [])]; g.seasonsLay(P); return [...[...g.seasons_.all.values()].map(m => ({ x: m.hx, y: m.hy })), ...piles].flatMap(strip).concat(P.keys).map(q => document.elementFromPoint(r.left + q.x / g.W * r.width, r.top + q.y / g.H * r.height)?.closest('button,a')).filter(Boolean).map(b => b.id || b.textContent); });
        assert.deepEqual([...new Set(over)], [], `${width}x${height} ${mode}`); await shot(p, `mevsim-${width}-${mode}`);
      }
      await ctx.close();
    }
  },
  async 'bitiş ekranında düğmeler puanı ve yazıları örtmez'() {
    for (const lang of ['tr', 'de', 'vi']) {
      const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } }), p = await ctx.newPage(); watch(p, 'bitiş ' + lang); await p.goto(URL_ + `/${lang}/oyun/balon-patlat/`); await p.click('#go2'); await p.waitForSelector('#modes button'); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => window.__app.game.t > .2);
      // Ekrana yazılan her yazının yeri çizilirken not edilir.
      await p.evaluate(() => { const g = window.__app.game, P = Object.getPrototypeOf(g), draw = P.result; P.result = function (x, text) { window.texts = []; draw.call(this, x, (t, X, Y, size, c) => { text(t, X, Y, size, c); x.save(); x.font = `600 ${size}px Rubik, sans-serif`; const w = x.measureText(t).width; x.restore(); window.texts.push([String(t), X - w / 2, Y - size * .4, X + w / 2, Y + size * .4]); }); }; g.score = 57; g.best = 80; g.bestSeries = 12; g.finish(); });
      for (const [width, height] of [[667, 375], [844, 390], [932, 430], [390, 844], [1180, 620], [1280, 720], [1920, 1080]]) {
        await p.setViewportSize({ width, height }); await p.waitForSelector('#replay', { state: 'visible' }); await settle(p, 400);
        const bad = await p.evaluate(() => { const g = window.__app.game, o = document.getElementById('out').getBoundingClientRect(), k = o.width / g.W, B = [...document.querySelectorAll('#again2 button')].map(b => [b.textContent, b.getBoundingClientRect()]), out = []; if (window.texts.length < 3) out.push('yazı yok');
          for (const [n, b] of B) { if (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) out.push(n + ' taşıyor'); for (const [t, l, u, r, d] of window.texts) if (b.left < o.left + r * k && b.right > o.left + l * k && b.top < o.top + d * k && b.bottom > o.top + u * k) out.push(`${n} / ${t}`); } return out; });
        assert.deepEqual(bad, [], `${lang} ${width}x${height}`);
      }
      await ctx.close();
    }
  },
  async 'telefon dönünce puan korunur'() {
    const p = await open('/tr/oyun/balon-patlat/'); await start(p); await hands(p); await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => window.__app.game.t > 1, null, { timeout: 60000 });
    const [t, left] = await p.evaluate(() => { const g = window.__app.game, v = document.getElementById('src'), [w, h] = [v.videoWidth, v.videoHeight]; g.score = 37; Object.defineProperty(v, 'videoWidth', { get: () => h }); Object.defineProperty(v, 'videoHeight', { get: () => w }); return [g.t, g.left]; });
    await p.waitForFunction(() => window.__app.H > window.__app.W); const g = await p.evaluate(() => { const { score, t, left } = window.__app.game; return { score, t, left }; }); assert.ok(g.score >= 37, `puan ${g.score}`); assert.ok(g.t >= t && g.left <= left); await shot(p, 'dondu');
    await p.waitForFunction(x => window.__app.game.t > x + .5, g.t, { timeout: 60000 }); await p.context().close();
  },
  async 'kamera kesilince söylenir, yeniden açılınca puanla sürer'() {
    const p = await open('/tr/oyun/balon-patlat/', { width: 390, height: 844 }); await start(p); await hands(p, 'open', .04, -.3); await p.click('#modes [data-v=klasik]');   // el solda durur: dar ekranda ortadaki el sürüm düğmesini seçiyordu
    await p.waitForFunction(() => window.__app.game.t > 1, null, { timeout: 60000 });
    const cut = () => p.evaluate(() => { const t = document.getElementById('src').srcObject.getVideoTracks()[0]; t.stop(); t.dispatchEvent(new Event('ended')); window.__app.game.score = 21; });
    await cut(); await p.waitForSelector('#fault:not([hidden])'); assert.equal(await p.textContent('#ftitle'), 'Kamera kapandı'); await shot(p, 'kamera-yok'); const t = await p.evaluate(() => window.__app.game.t); await p.waitForTimeout(800); assert.equal(await p.evaluate(() => window.__app.game.t), t, 'oyun durmalı');
    await p.evaluate(() => { const m = navigator.mediaDevices, real = m.getUserMedia.bind(m); let n = 0; m.getUserMedia = o => n++ ? real(o) : Promise.reject(new DOMException('', 'NotReadableError')); });
    await p.click('#fix'); await p.waitForFunction(() => /başka bir uygulama kullanıyor/.test(document.getElementById('fnote').textContent)); await p.click('#fix'); await p.waitForSelector('#fault', { state: 'hidden' });
    await p.waitForFunction(x => window.__app.game.t > x + .5, t, { timeout: 60000 }); assert.ok(await p.evaluate(() => window.__app.game.score >= 21)); await cut(); await p.click('#fother'); assert.ok(await p.isHidden('#cam')); await p.context().close();
  },
  async 'iPhone: kaydetme büyük sorusundan sonra paylaşma ekranını açar, video ekranı düğmeleri örtmez'() {
    // Chromium iPhone gibi tanıtılır; "Videoyu Kaydet" seçeneği iPhone'un kendi ekranındadır, burada denenemez.
    const ctx = await browser.newContext({ viewport: { width: 393, height: 660 }, permissions: ['camera', 'microphone'], hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1' }), p = await ctx.newPage(); p.on('pageerror', e => errors.push('iPhone ' + e.message));
    await p.addInitScript(() => { window.shares = []; navigator.canShare = () => true; navigator.share = async d => { window.shares.push([d.files[0].size, navigator.userActivation.isActive && !d.text]); }; });
    await p.goto(URL_ + '/tr/oyun/balon-patlat/'); await start(p); await hands(p); await p.click('#modes [data-v=klasik]'); await p.click('#rec'); await p.waitForSelector('#rec.on'); await p.waitForTimeout(1500); await p.click('#rec'); await p.waitForSelector('#done:not([hidden])');
    assert.equal(await p.textContent('#save'), 'Fotoğraflar’a kaydet'); assert.match(await p.textContent('#smsg'), /Videoyu Kaydet/); const box = s => p.locator(s).boundingBox(), v = await box('#play'); for (const s of ['#save', '#link', '#again', '#adult', '#smsg']) { const b = await box(s); assert.ok(b.y >= v.y + v.height && b.y + b.height <= 660, s); } await shot(p, 'iphone-kayit');
    await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.copied = t; } } }); }); await p.click('#link'); assert.match(await p.textContent('#smsg'), /^Bağlantı kopyalandı/); assert.equal(await p.evaluate(() => window.copied), 'https://huppio.com/tr/oyun/balon-patlat/');
    await p.click('#save'); assert.equal(await p.evaluate(() => window.shares.length), 0); const [a, b] = (await p.textContent('#gsum')).match(/\d+/g); await p.fill('#gnum', '25'); await p.click('#gate button:not([type])'); assert.match(await p.textContent('#gmsg'), /^25 doğru değil/); await shot(p, 'iphone-soru');
    await p.fill('#gnum', String(a * b)); await p.click('#gate button:not([type])'); await p.waitForFunction(() => window.shares.length === 1); await p.click('#save'); await p.waitForFunction(() => window.shares.length === 2); const sent = await p.evaluate(() => window.shares); assert.ok(sent.every(([n, active]) => n > 1000 && active)); await shot(p, 'iphone-paylas');
    await p.click('#again'); assert.ok(await p.isHidden('#done'));
  },
  async 'oyun ekranı takip inerken açılır, beklerken kamerasız oynanır, dosyalar bir kez iner'() {
    const p = await open('/tr/oyun/balon-patlat/', { width: 390, height: 844 }); let release; const gate = new Promise(done => { release = done; }); await p.route('**/hand_landmarker*', async r => { await gate; await r.continue(); });
    const seen = []; p.on('request', r => seen.push(r.url().split('/').pop().split('?')[0]));
    await p.click('#go'); await p.waitForSelector('#modes button'); assert.ok(await p.evaluate(() => window.__app.waiting && !window.__app.hands)); await p.waitForTimeout(900); await shot(p, 'bekle-secim');
    assert.equal(await p.textContent('#wmsg'), texts('tr').play.trackFirst); await p.click('#modes [data-v=sakin]'); const clock = await p.evaluate(() => window.__app.game.clock); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => window.__app.game.clock), clock, 'takip yokken oyun sürüyor'); await shot(p, 'bekle-oyun');
    await p.click('#nocam'); await p.waitForFunction(() => window.__app.touch && window.__app.game.t > .3, null, { timeout: 30000 }); assert.ok(await p.isHidden('#wait') && await p.evaluate(() => window.__app.game.mode.id === 'sakin' && !document.getElementById('src').srcObject)); release();
    await p.waitForFunction(() => window.__app.hands, null, { timeout: 60000 }); assert.ok(await p.evaluate(() => !!window.__app.touch && !window.__app.waiting)); await p.click('#exit'); await start(p); assert.ok(await p.evaluate(() => !window.__app.touch && !!window.__app.hands));
    for (const f of ['vision_wasm_internal.wasm', 'hand_landmarker.task.sik']) assert.equal(seen.filter(n => n === f).length, 1, f); assert.ok(!seen.includes('hand_landmarker.task') && !seen.includes('sapan.webp'), 'başka oyunun resmi ya da büyük dosya indi'); assert.deepEqual(p.outside, []); await p.context().close();
  },
  async 'kamerasız oyunda takip inmez; sıkıştırılmış takip dosyası yoksa asıl dosya iner'() {
    const p = await open('/tr/oyun/balon-patlat/'); await p.click('#go2'); await ready(p); assert.ok(!(await p.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('/mp/')))), 'takip gereksiz indi'); await p.click('#exit'); await p.route('**/*.sik', r => r.fulfill({ status: 404, body: '' })); const full = p.waitForRequest('**/hand_landmarker.task'); await start(p); await full; assert.ok(await p.evaluate(() => !!window.__app.hands)); await p.context().close();
  },
  async 'oyunun dosyası inmezse söylenir, yeniden denenir'() {
    const p = await open('/tr/oyun/balon-patlat/'); await start(p); await p.evaluate(() => { window.__app.hands.detectForVideo = () => ({ landmarks: [] }); }); let cut = true;   // gerçek model yavaş makinede sayfayı kilitler
    await p.route('**/pose_landmarker_lite*', r => cut ? r.abort() : r.continue()); const pick = async () => { await p.click('#games'); await p.click('#g-kick'); await p.waitForSelector('#fault:not([hidden])', { timeout: 30000 }); };
    await pick(); assert.equal(await p.textContent('#ftitle'), 'Oyun yüklenemedi'); await shot(p, 'dosya-yok'); const again = p.waitForRequest('**/pose_landmarker_lite*'); await p.click('#fix'); await again; await p.waitForFunction(() => !document.getElementById('fault').hidden && !document.getElementById('fix').disabled, null, { timeout: 30000 });
    await p.click('#fother'); await p.waitForSelector('#menu:not([hidden])'); await p.click('#games'); await p.waitForSelector('#fault:not([hidden])', { timeout: 30000 });   // menüyü seçim yapmadan kapatmak da boş ekranda bırakmaz
    cut = false; await p.click('#fix'); await p.waitForFunction(() => window.__app.poser, null, { timeout: 60000 }); assert.ok(await p.isHidden('#fault')); if (await p.isVisible('#pick')) await p.click('#modes [data-v=klasik]'); await p.waitForFunction(() => window.__app.game.ask, null, { timeout: 30000 }); await p.context().close();
  },
  async 'ses: iPhone sessizdeyken de duyulacak türde açılır, kesilince geri gelir, çıkınca kapanır'() {
    // Chromium'da navigator.audioSession yoktur; yerine değeri saklayan bir nesne konur. Gerçek iPhone'un sessiz düğmesi burada denenemez.
    const p = await open('/tr/oyun/yakala/'), type = () => p.evaluate(() => navigator.audioSession.type), state = s => p.waitForFunction(s => window.snd.ctx.state === s, s, { timeout: 5000 });
    await p.evaluate(() => { Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } }); });
    const hide = on => p.evaluate(on => { Object.defineProperty(document, 'hidden', { configurable: true, value: on }); document.dispatchEvent(new Event('visibilitychange')); }, on);
    await start(p); const choose = async () => { if (await p.isVisible('#pick')) await p.click('#modes [data-v=klasik]'); }; await choose(); await p.evaluate(() => { window.snd = window.__app.sound; }); assert.equal(await type(), 'playback'); await state('running');
    await hide(true); await state('suspended'); await hide(false); await state('running');
    await p.evaluate(() => window.snd.ctx.suspend()); await state('running');   // telefon araması gibi dışarıdan gelen kesinti
    // Fon müziği oyunla başlar, listede susar, çalgılarda hiç çalmaz.
    await p.waitForFunction(() => window.snd.bed?.step > 2, null, { timeout: 15000 }); await p.click('#games'); await p.waitForFunction(() => !window.snd.bed); await p.click('#games'); await p.waitForFunction(() => window.snd.bed);
    await p.evaluate(() => window.__app.play('drums')); await p.waitForFunction(() => !window.snd.bed); await p.evaluate(() => window.__app.play('catch')); await choose(); await p.waitForFunction(() => window.snd.bed);
    await p.evaluate(() => { const c = window.snd.ctx, stop = c.suspend.bind(c); window.kicks = 0; Object.defineProperty(c, 'currentTime', { configurable: true, value: 7 }); c.suspend = () => { window.kicks++; delete c.currentTime; return stop(); }; });
    await p.waitForFunction(() => window.kicks === 1, null, { timeout: 9000 }); await state('running');   // saati duran ses kapatılıp açılır
    // Ses ayarı: çubuk yalnızca hoparlörü değiştirir, sıfır sesi kapatır, seçim sonraki girişte de geçerlidir.
    const vol = v => p.evaluate(v => { const e = document.getElementById('vol'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v), gain = (a, b) => p.waitForFunction(([a, b]) => { const g = window.snd.speaker.gain.value; return g >= a && g <= b; }, [a, b], { timeout: 5000 });
    await gain(.7, .8); await p.click('#mute'); await p.waitForSelector('#volbox:not([hidden])'); await shot(p, 'ses-ayari'); await vol(30); await gain(.18, .24); assert.equal(await type(), 'playback');
    await vol(0); assert.equal(await type(), 'ambient'); assert.equal(await p.evaluate(() => window.snd.bus.gain.value), 0); await p.click('#hush'); assert.equal(await type(), 'playback'); assert.equal(await p.inputValue('#vol'), '30');
    await vol(80); await p.mouse.click(300, 400); await p.waitForSelector('#volbox', { state: 'hidden' });
    await p.click('#rec'); await p.waitForSelector('#rec.on'); assert.equal(await type(), 'play-and-record', 'kayıtta mikrofon kesilir'); await p.waitForTimeout(1200); await p.click('#rec'); await p.waitForSelector('#done:not([hidden])'); assert.equal(await type(), 'playback', 'mikrofon kayıttan sonra kapanır'); await p.click('#again'); await state('running');
    await p.click('#exit'); assert.equal(await type(), 'auto'); await state('suspended');
    await start(p); assert.equal(await type(), 'playback'); await state('running'); await p.context().close();
  },
  async 'ses: iPhone ve iPad videosunda ortam sesi de olur, oyun sesi yükseltilir, mikrofon kayıtla kapanır'() {
    for (const [ua, platform, touches] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', 'iPhone', 5], ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', 'MacIntel', 5]]) {
      const ctx = await browser.newContext({ userAgent: ua, viewport: { width: 1280, height: 720 }, permissions: ['camera', 'microphone'] }), p = await ctx.newPage(); p.on('pageerror', e => errors.push('iPhone ' + e.message));
      await p.addInitScript(([platform, touches]) => {
        for (const [k, value] of Object.entries({ platform, maxTouchPoints: touches, audioSession: { type: 'auto' } })) Object.defineProperty(navigator, k, { value });
        window.mic = 0; const md = navigator.mediaDevices, real = md.getUserMedia.bind(md); md.getUserMedia = c => { const r = real(c); if (c.audio) { window.mic++; window.ask = c.audio; r.then(s => { window.track = s.getAudioTracks()[0]; }); } return r; };
      }, [platform, touches]);
      await p.goto(URL_ + '/tr/oyun/kaleci/'); await start(p); await p.click('#modes [data-v=klasik]'); await p.click('#rec'); await p.waitForSelector('#rec.on'); assert.equal(await p.evaluate(() => navigator.audioSession.type), 'play-and-record', platform); assert.equal(await p.evaluate(() => window.__app.sound.ctx.state), 'running');
      assert.deepEqual(await p.evaluate(() => [window.ask.echoCancellation, window.track.readyState]), [true, 'live']); assert.equal(await p.evaluate(async () => (await fetch('/huppio/logo.webp')).ok && performance.getEntriesByType('resource').some(r => r.initiatorType === 'img' && new URL(r.name).pathname === '/huppio/logo.webp')), true, 'videoda logo yok'); await p.waitForFunction(() => window.__app.sound.speaker.gain.value > 1.2);   // yankı engelleme kapalıyken iPhone sesi kulaklığa verir
      const beep = setInterval(() => p.evaluate(() => window.__app.sound.fx('star')).catch(() => {}), 300); await p.waitForTimeout(2500); clearInterval(beep); await p.click('#rec'); await p.waitForSelector('#done:not([hidden])');
      const peak = await p.evaluate(async () => { const b = await (await fetch(document.getElementById('play').src)).arrayBuffer(), a = await new OfflineAudioContext(1, 48000, 48000).decodeAudioData(b); return a.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0); });
      assert.ok(peak > .05, `${platform}: videoda oyun sesi yok (${peak})`); assert.deepEqual(await p.evaluate(() => [window.mic, window.track.readyState, navigator.audioSession.type]), [1, 'ended', 'playback'], platform); await p.waitForFunction(() => window.__app.sound.speaker.gain.value < 1);
      assert.ok(await p.evaluate(() => { const b = document.getElementById('topbar').getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(), c = document.getElementById('out'); return window.__app.badgeTop >= (b.bottom - s.top) * c.width / s.width - 1; }), 'logo düğmelerin arkasında'); await shot(p, 'video-logo'); await ctx.close();
    }
  },
  async 'sponsor başvurusu: form, parolalı sayfa, silme'() {
    // Site deneme adresindeymiş gibi açılır; sunucu kodu burada, SQLite ile çalışır.
    const HOST = 'https://deneme.huppio.pages.dev', sql = new DatabaseSync(':memory:'), prepare = q => { let v = []; const s = { bind: (...a) => { v = a; return s; }, all: async () => ({ results: sql.prepare(q).all(...v) }), run: async () => sql.prepare(q).run(...v) }; return s; };
    const env = { DB: { prepare }, ISTATISTIK_PAROLA: 'deneme', ASSETS: { fetch: () => fetch(URL_ + '/oyunlar.json') } }, ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone)', httpCredentials: { username: '', password: 'deneme' }, extraHTTPHeaders: { authorization: 'Basic ' + Buffer.from(':deneme').toString('base64') } }), p = await ctx.newPage();
    p.on('pageerror', e => errors.push('sponsor ' + e.message));
    await ctx.route(HOST + '/**', async r => {
      const q = r.request(), u = new URL(q.url()), code = u.pathname === '/api/sponsor' ? sponsor : u.pathname === '/istatistik/sponsorlar' ? basvuru : null;
      const x = code ? await code[q.method() === 'POST' ? 'onRequestPost' : 'onRequestGet']({ env, request: new Request(q.url(), { method: q.method(), headers: await q.allHeaders(), body: q.postData() || undefined }) }) : u.pathname.startsWith('/api/') ? new Response(null, { status: 204 }) : await fetch(URL_ + u.pathname + u.search);
      const headers = Object.fromEntries(x.headers); delete headers['content-encoding']; delete headers['content-length'];
      if (x.status === 303) return r.fulfill({ status: 200, contentType: 'text/html', body: `<meta http-equiv="refresh" content="0;url=${headers.location}">` });   // Playwright yönlendirmeyi doldurulmuş cevaptan izlemez
      return r.fulfill({ status: x.status, headers, body: Buffer.from(await x.arrayBuffer()) });
    });
    const f = SPONSOR_TEXTS.tr.form, rows = () => sql.prepare('SELECT marka, site, eposta FROM basvuru').all().map(r => ({ ...r })), wrong = () => p.evaluate(() => document.querySelector('#basvuru-form :invalid')?.name);
    await p.goto(HOST + '/tr/sponsorlar/'); await p.click('.head a[href="#basvuru"]'); await p.fill('[name=marka]', 'Örnek <b>Oyuncak</b>'); await p.fill('[name=site]', 'ornek'); await p.fill('[name=ad]', 'Ayşe Yılmaz'); await p.fill('[name=eposta]', 'ayse@ornek.com');
    await p.click('#basvuru-form .btn'); assert.equal(await wrong(), 'site'); await p.fill('[name=site]', 'www.ornek.com'); await shot(p, 'sponsor-form'); await p.click('#basvuru-form .btn');
    await p.waitForFunction(x => document.getElementById('basvuru-durum').textContent === x, f.sent); assert.deepEqual(rows(), [{ marka: 'Örnek <b>Oyuncak</b>', site: 'https://www.ornek.com/', eposta: 'ayse@ornek.com' }]); assert.equal(await p.inputValue('[name=marka]'), '');
    await p.goto(HOST + '/istatistik/sponsorlar'); assert.equal(await p.textContent('.said-list h3'), 'Örnek <b>Oyuncak</b>'); await shot(p, 'sponsor-basvuru'); await p.click('button.no'); await p.waitForFunction(() => document.body.textContent.includes('Henüz başvuru yok')); assert.deepEqual(rows(), []); await ctx.close();
  },
  async 'sponsor videosu: listedeki marka için çekilir, iner, yarıda kesilirse verilmez'() {
    const p = await open('/tr/sponsorlar/'), t = SPONSOR_TEXTS.tr.video, said = s => p.waitForFunction(s => document.getElementById('film-durum').textContent.startsWith(s), s, { timeout: 40000 }), pixels = () => p.evaluate(() => { const c = document.getElementById('film'), d = c.getContext('2d').getImageData(0, 700, c.width, 500).data; let n = 0; for (let i = 0; i < d.length; i += 4) n = (n * 31 + d[i] + d[i + 1] * 3) % 1000003; return n; });
    await p.locator('#video').scrollIntoViewIfNeeded(); await p.waitForFunction(() => !document.getElementById('film-yap').disabled && document.getElementById('film').width === 1080); await p.waitForTimeout(1500); const a = await pixels(); await p.check('#video input[value="1"]'); await p.waitForTimeout(1500); assert.notEqual(await pixels(), a, 'marka değişince resim değişmedi');
    await p.click('#film-yap'); await said(t.busy); await p.waitForFunction(() => document.getElementById('film-sure').value > .05); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await said(t.stopped); assert.ok(await p.isHidden('#film-indir'));
    await p.click('#film-yap'); await said(t.ready); await p.waitForFunction(() => document.getElementById('film-video').readyState > 1); await shot(p, 'sponsor-video'); const [file] = await Promise.all([p.waitForEvent('download'), p.click('#film-indir')]); assert.match(file.suggestedFilename(), /^huppio-emir-motors\.(mp4|webm)$/);
    const size = await p.evaluate(async () => { const v = document.getElementById('film-video'); return { w: v.videoWidth, h: v.videoHeight, bytes: (await (await fetch(v.src)).blob()).size }; }); assert.deepEqual([size.w, size.h], [1080, 1920]); assert.ok(size.bytes > 5e5, `${size.bytes}`); assert.deepEqual(p.outside, []);
  },
  async 'yorumlar: beğeni, büyüklere soru, yazma, onay sayfası, bildirme'() {
    // Site deneme adresindeymiş gibi açılır; sunucu kodu burada, SQLite ile çalışır.
    const HOST = 'https://deneme.huppio.pages.dev', sql = new DatabaseSync(':memory:'), prepare = q => { let v = []; const s = { bind: (...a) => { v = a; return s; }, all: async () => ({ results: sql.prepare(q).all(...v) }), run: async () => sql.prepare(q).run(...v) }; return s; };
    const env = { DB: { prepare }, ISTATISTIK_PAROLA: 'deneme', ASSETS: { fetch: () => fetch(URL_ + '/oyunlar.json') } }, t = COMMENTS.tr, ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone)', httpCredentials: { username: '', password: 'deneme' }, extraHTTPHeaders: { authorization: 'Basic ' + Buffer.from(':deneme').toString('base64') } }), p = await ctx.newPage();
    p.on('pageerror', e => errors.push('yorum ' + e.message));
    // Playwright, içinde dosya olan isteğin gövdesini vermez; form burada bayta çevrilip öyle gönderilir.
    await ctx.addInitScript(() => { const send = fetch; window.fetch = async (u, o) => { if (!(o?.body instanceof FormData)) return send(u, o); const r = new Response(o.body); return send(u, { ...o, headers: { 'content-type': r.headers.get('content-type') }, body: await r.arrayBuffer() }); }; });
    await ctx.route(HOST + '/**', async r => {
      const q = r.request(), u = new URL(q.url()), code = u.pathname === '/api/yorum' ? yorum : u.pathname === '/istatistik/yorumlar' ? onay : u.pathname === '/api/medya' ? medya : u.pathname === '/istatistik/medya' ? onayMedya : null;
      const x = code ? await code[q.method() === 'POST' ? 'onRequestPost' : 'onRequestGet']({ env, request: new Request(q.url(), { method: q.method(), headers: { ...await q.allHeaders(), ...(q.postDataBuffer() && { 'content-length': String(q.postDataBuffer().length) }) }, body: q.postDataBuffer() || undefined }) }) : u.pathname.startsWith('/api/') ? new Response(null, { status: 204 }) : await fetch(URL_ + u.pathname + u.search);
      const headers = Object.fromEntries(x.headers); delete headers['content-encoding']; delete headers['content-length'];
      if (x.status === 303) return r.fulfill({ status: 200, contentType: 'text/html', body: `<meta http-equiv="refresh" content="0;url=${headers.location}">` });   // Playwright yönlendirmeyi doldurulmuş cevaptan izlemez
      return r.fulfill({ status: x.status, headers, body: Buffer.from(await x.arrayBuffer()) });
    });
    const page = '/tr/oyun/balon-patlat/', rows = () => sql.prepare('SELECT metin, durum FROM yorum').all().map(r => ({ ...r }));
    await p.goto(HOST + page); await p.locator('#yorumlar').scrollIntoViewIfNeeded(); assert.ok(await p.isVisible('#yorum-bos')); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'yatay taşma');
    await p.click('[data-tepki=bayildim]'); await p.waitForFunction(x => document.getElementById('yuz-durum').textContent === x, t.thanks); assert.ok(await p.isDisabled('[data-tepki=guzel]')); assert.equal(sql.prepare('SELECT sayi FROM tepki').get().sayi, 1);
    await p.click('#yorum-ac'); assert.ok(await p.isHidden('#yorum-form')); await p.fill('#yorum-sonuc', '1'); await p.keyboard.press('Enter'); assert.ok(await p.isHidden('#yorum-form'), 'yanlış cevap formu açtı');
    const [a, b] = (await p.textContent('#yorum-islem')).match(/\d+/g); await p.fill('#yorum-sonuc', String(a * b)); await p.keyboard.press('Enter'); await p.waitForSelector('#yorum-form:not([hidden])');
    await p.fill('#yorum-metin', 'ara: 0171 234 56 78'); await p.click('#yorum-form .btn'); assert.equal(await p.textContent('#yorum-durum'), t.contact); assert.equal(await p.inputValue('#yorum-metin'), 'ara: 0171 234 56 78');
    await shot(p, 'yorum-form');
    const text = 'Beş yaşındaki <b>oğlum</b> bayıldı, birlikte oynadık.'; await p.fill('#yorum-metin', text); await p.click('#yorum-form .btn'); await p.waitForFunction(x => document.getElementById('yorum-durum').textContent === x, t.sent); assert.deepEqual(rows(), [{ metin: text, durum: 'bekliyor' }]);
    await p.goto(HOST + '/istatistik/yorumlar'); assert.equal(await p.textContent('.said'), text); await shot(p, 'yorum-onay'); await p.click('button.yes'); await p.waitForFunction(() => document.body.textContent.includes('Bekleyen yorum yok')); assert.equal(rows()[0].durum, 'yayinda', 'düğme çalışmadı');
    await p.goto(HOST + page); await p.locator('#yorumlar').scrollIntoViewIfNeeded(); await p.waitForSelector('#yorum-liste li'); assert.equal(await p.textContent('#yorum-liste .metin'), text); await shot(p, 'yorum-yayinda');
    await p.click('.bildir'); await shot(p, 'yorum-bildir'); await p.click('.sikayet [value=kisisel]'); await p.waitForSelector('#yorum-bos:not([hidden])'); assert.equal(await p.textContent('#yorum-durum'), t.reported); assert.equal(rows()[0].durum, 'gizli');
    await p.goto(HOST + page); await p.locator('#yorumlar').scrollIntoViewIfNeeded(); await p.waitForTimeout(500); assert.equal(await p.locator('#yorum-liste li').count(), 0);
    // Resim ve video: cihazda hazırlanır, onay sayfasında görünür, onaydan sonra oyun sayfasına gelir.
    const M = MEDIA.tr, made = await p.evaluate(async () => {
      const c = document.createElement('canvas'), x = c.getContext('2d'), paint = n => { x.fillStyle = '#39c'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#e33'; x.fillRect(n * 9 % 500, 90, 200, 200); }, b64 = async b => { let s = ''; for (const v of new Uint8Array(await b.arrayBuffer())) s += String.fromCharCode(v); return btoa(s); };
      c.width = 1600; c.height = 1200; paint(0); const resim = await b64(await new Promise(ok => c.toBlob(ok, 'image/png'))); c.width = 640; c.height = 480; paint(0);
      const a = new AudioContext(), o = a.createOscillator(), d = a.createMediaStreamDestination(); o.connect(d); o.start(); const m = new MediaRecorder(new MediaStream([...c.captureStream(20).getTracks(), ...d.stream.getTracks()]), { mimeType: 'video/webm' }), parts = []; m.ondataavailable = e => parts.push(e.data);
      const end = new Promise(ok => { m.onstop = ok; }); m.start(); for (let i = 0; i < 30; i++) { paint(i); await new Promise(ok => setTimeout(ok, 50)); } m.stop(); await end; return { resim, video: await b64(new Blob(parts)) };
    });
    const write = async () => { await p.goto(HOST + page); await p.locator('#yorumlar').scrollIntoViewIfNeeded(); await p.click('#yorum-ac'); const [a, b] = (await p.textContent('#yorum-islem')).match(/\d+/g); await p.fill('#yorum-sonuc', String(a * b)); await p.keyboard.press('Enter'); }, choose = (name, mimeType, buffer) => p.setInputFiles('#yorum-dosya', { name, mimeType, buffer });
    await write(); await choose('bozuk.png', 'image/png', Buffer.from('bozuk')); await p.waitForFunction(x => document.getElementById('yorum-dosya-durum').textContent === x, M.bad); assert.ok(await p.isEnabled('#yorum-form .btn'));
    for (const [name, type, data, text] of [['resim.png', 'image/png', made.resim, 'Resimli yorum'], ['video.webm', 'video/webm', made.video, 'Videolu yorum']]) {
      await write(); await p.fill('#yorum-metin', text); await choose(name, type, Buffer.from(data, 'base64')); await p.waitForFunction(() => !document.getElementById('yorum-on').hidden || document.querySelector('#yorum-dosya-durum.hata'), null, { timeout: 90000 }); assert.equal(await p.textContent('#yorum-dosya-durum'), M.ready);
      await p.click('#yorum-form .btn'); assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM yorum WHERE metin = ?').get(text).n, 0, 'söz verilmeden gönderildi'); await p.check('#yorum-soz'); await shot(p, 'yorum-' + name); await p.click('#yorum-form .btn'); await p.waitForFunction(x => document.getElementById('yorum-durum').textContent === x, t.sent); assert.ok(await p.isHidden('#yorum-on'));
    }
    await p.goto(HOST + '/istatistik/yorumlar'); await p.waitForFunction(() => document.querySelector('.said-list img')?.naturalWidth === 1280); await p.evaluate(() => { const v = document.querySelector('.said-list video'); v.muted = true; return v.play(); }); await p.waitForFunction(() => document.querySelector('.said-list video').currentTime > .3); await shot(p, 'yorum-onay-resim');
    for (const n of [1, 0]) { await p.click('button.yes'); await p.waitForFunction(n => document.querySelectorAll('button.yes').length === n, n); }
    await p.goto(HOST + page); await p.locator('#yorumlar').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelectorAll('#yorum-liste .ek').length === 2); await p.locator('#yorum-liste img.ek').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('#yorum-liste img.ek').naturalWidth === 1280); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'yatay taşma'); await shot(p, 'yorum-resimli'); await ctx.close();
  },
  async 'rekor tablosu: oyun sonunda sıra, katılma, paylaşma, oyun sayfası, çıkma'() {
    const HOST = 'https://deneme.huppio.pages.dev', sql = new DatabaseSync(':memory:'), prepare = q => { let v = []; const s = { bind: (...a) => { v = a; return s; }, all: async () => ({ results: sql.prepare(q).all(...v) }), run: async () => sql.prepare(q).run(...v) }; return s; };
    const env = { DB: { prepare }, ASSETS: { fetch: () => fetch(URL_ + '/oyunlar.json') } }, t = RECORDS.tr, rows = () => sql.prepare('SELECT puan, ulke, sehir FROM rekor WHERE kim NOT LIKE \'r%\'').all().map(r => ({ ...r })), call = async (body, headers, cf = { country: 'DE', city: 'Hamburg' }) => { const request = new Request(HOST + '/api/rekor', { method: 'POST', body, headers }); Object.defineProperty(request, 'cf', { value: cf }); return rekor.onRequestPost({ env, request }); };
    await call(JSON.stringify({ oyun: 'pop', surum: 'klasik', puan: 0 }), { origin: HOST, 'user-agent': 'x' }); [['sincap', 482, 'TR', 'İzmir', 71], ['ayi', 77, 'DE', 'Berlin', 58], ['ordek', 1204, 'JP', 'Osaka', 44], ['kirpi', 35, 'DE', 'Hamburg', 31], ['tavsan', 903, 'FR', 'Lyon', 12]].forEach(([yuz, sayi, ulke, sehir, puan], i) => sql.prepare("INSERT INTO rekor VALUES ('pop', 'klasik', 1, ?, ?, ?, ?, ?, ?, '2026-12-30')").run('r' + i, yuz, sayi, ulke, sehir, puan));
    for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      const tag = size.width > 500 ? 'yan' : 'dik', ctx = await browser.newContext({ viewport: size, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone)', permissions: ['clipboard-read', 'clipboard-write'] }), p = await ctx.newPage(); p.setDefaultTimeout(20000); watch(p, 'rekor');
      await ctx.route(HOST + '/**', async r => {
        const q = r.request(), u = new URL(q.url()), x = u.pathname === '/api/rekor' ? await call(q.postData(), await q.allHeaders()) : u.pathname.startsWith('/api/') ? new Response(null, { status: 204 }) : await fetch(URL_ + u.pathname + u.search), headers = Object.fromEntries(x.headers); delete headers['content-encoding']; delete headers['content-length'];
        let body = Buffer.from(await x.arrayBuffer()); if (u.pathname.startsWith('/assets/') && u.pathname.endsWith('.js')) body = body.toString().replace(/location\.hostname===(["'`])localhost\1/, 'true');   // denemenin kullandığı __app yalnızca localhost'ta açılır
        await r.fulfill({ status: x.status, headers, body }).catch(() => {});
      });
      const page = HOST + '/tr/oyun/balon-patlat/', finish = async n => { await p.evaluate(n => { const g = window.__app.game; g.wait = 0; g.score = n; g.finish(); }, n); await p.waitForSelector('#siralar:visible', { timeout: 20000 }); await p.waitForSelector('#siram:visible'); };
      await p.goto(page); await p.click('#go2'); await ready(p); await p.click('#modes [data-v=klasik]'); await finish(50); assert.equal(await p.textContent('#siram'), 'Dünya #3 · Almanya #2 · Hamburg #1'); assert.deepEqual(rows(), [], 'katılmadan yazıldı'); await shot(p, `rekor-son-${tag}`);
      const over = await p.evaluate(() => { const b = [...document.querySelectorAll('#again2 button,#kazanc')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return b.some((r, i) => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight || b.some((q, j) => j > i && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1)); }); assert.ok(!over, tag + ' düğmeler üst üste');
      await p.click('#siralar'); const box = p.locator('#siralama'); assert.equal(await box.locator('.r-sira').textContent(), '#3'); assert.equal(await box.locator('.r-liste li').count(), 5); assert.ok(await box.evaluate(e => e.scrollWidth <= e.clientWidth), 'yatay taşma'); await shot(p, `rekor-misafir-${tag}`);
      await box.locator('.r-katil').click(); await box.locator('.r-sonuc').fill('1'); await box.locator('.r-form .ana').click(); assert.match(await box.locator('.r-durum').textContent(), /1/); assert.deepEqual(rows(), []); await shot(p, `rekor-katil-${tag}`);
      const [a, b] = (await box.locator('.r-islem').textContent()).match(/\d+/g).map(Number); await box.locator('.r-sonuc').fill(String(a * b)); await box.locator('.r-form .ana').click(); await p.waitForFunction(s => document.querySelector('#siralama .r-durum').textContent === s, t.saved); assert.deepEqual(rows(), [{ puan: 50, ulke: 'DE', sehir: 'Hamburg' }]); assert.equal(await box.locator('.ben').count(), 1); await shot(p, `rekor-dunya-${tag}`);
      await box.locator('[data-yer=ulke]').click(); assert.equal(await box.locator('.r-liste li').count(), 3); await box.locator('[data-yer=sehir]').click(); assert.equal(await box.locator('.r-liste li').count(), 2);
      await p.evaluate(() => { window.gone = null; navigator.canShare = () => true; navigator.share = async d => { if (d.files?.length) window.gone ||= { text: d.text, file: d.files[0] }; }; }); await p.waitForFunction(() => { if (!window.gone) document.querySelector('#siralama .r-paylas').click(); return !!window.gone; }, null, { polling: 300 });
      const card = await p.evaluate(async () => { const i = await createImageBitmap(window.gone.file), u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(window.gone.file); }); return { w: i.width, h: i.height, u }; }); assert.deepEqual([card.w, card.h], [1080, 1350]); if (SHOTS) (await import('node:fs')).writeFileSync(`${SHOTS}/rekor-paylas.png`, Buffer.from(card.u.split(',')[1], 'base64'));
      await p.keyboard.press('Escape'); assert.ok(await box.isHidden()); assert.ok(await p.isVisible('#cam')); await p.click('#replay'); await p.waitForFunction(() => !window.__app.game.over); assert.ok(await p.isHidden('#siralar')); await finish(20); assert.match(await p.textContent('#siram'), /Dünya #3/, 'en iyi puan geçerli'); assert.equal(rows()[0].puan, 50);
      await p.goto(page); const part = p.locator('#rekorlar'); await part.scrollIntoViewIfNeeded(); await part.locator('[data-dokunma="1"]').click(); await part.locator('.ben').waitFor(); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'yatay taşma'); await shot(p, `rekor-sayfa-${tag}`);
      await part.locator('.r-cik').click(); await part.locator('.r-evet').click(); await p.waitForFunction(s => document.querySelector('#rekorlar .r-durum').textContent === s, t.left); assert.deepEqual(rows(), []); assert.equal(await p.evaluate(() => localStorage.getItem('siralama')), null); await ctx.close();
    }
  },
  async 'televizyon kumandayla kullanılır'() {
    // Kimse görünmez: havada bekleyen bir el, kumandadan önce başka oyun seçmesin.
    const p = await open('/tr/tv/', { width: 1920, height: 1080 }); await p.keyboard.press('Enter'); await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 }); await ready(p); await p.evaluate(() => { window.__app.poser.detectForVideo = () => ({ landmarks: [] }); }); await p.waitForTimeout(400); await shot(p, 'tv'); assert.ok(await p.isHidden('#g-rps'));
    await p.keyboard.press('ArrowDown'); const id = await p.evaluate(() => document.activeElement.id); await p.keyboard.press('Enter'); await p.waitForFunction(i => window.__app.game?.id === i || i === 'free', id.slice(2));
    // Sürümü olan oyunda ilk Geri sürüm seçimini kapatır, oyun açık kalır; sonraki Geri menüyü açar.
    if (await p.isVisible('#pick')) { await p.keyboard.press('Escape'); await p.waitForSelector('#pick', { state: 'hidden' }); assert.ok(await p.isHidden('#menu')); }
    await p.keyboard.press('Escape'); await p.waitForSelector('#menu:not([hidden])'); await p.keyboard.press('Escape'); assert.ok(await p.isHidden('#cam'));
  },
  async 'yan tutulan strateji oyunları: dik telefonda uyarı çıkar ve oyun bekler, yan dönünce sürer, kol robotu yürütür'() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(); watch(p, 'yan'); const time = () => p.evaluate(() => window.__app.game.t);
    for (const [slug, id] of [['isik-tepeleri', 'hilltop'], ['pil-kervani', 'caravan'], ['vadi-bekcisi', 'warden']]) {
      await p.setViewportSize({ width: 390, height: 844 }); await p.goto(URL_ + `/tr/oyun/${slug}/`); await p.click('#go2'); await p.click('#modes [data-v=klasik]'); await p.waitForSelector('#yan:not([hidden])', { timeout: 60000 }); if (id === 'hilltop') { await settle(p, 500); await shot(p, 'yan-uyari'); }
      const a = await time(); await p.waitForTimeout(700); assert.equal(await time(), a, 'uyarı açıkken oyun ilerledi'); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForSelector('#yan', { state: 'hidden' }); await p.waitForFunction(i => window.__app.game.id === i && window.__app.game.view.scene?.map3 && window.__app.game.view.scene.r.info.render.frame > 0, id, { timeout: 90000 });
      // Sahne çizildikten sonra ekran kartı işi durur, oyun kodu sürer: ekran kartı olmayan GitHub makinesinde üç sahne 7 dakika alıyordu. Görüntü isteniyorsa çizim sürer.
      if (!SHOTS) await still(p); await p.waitForFunction(() => window.__app.game.t > .5, null, { timeout: 90000 });
      const at = await p.evaluate(() => { const m = window.__app.game.vale_.me; return [m.x, m.z]; }); await p.keyboard.down('ArrowUp'); await p.waitForFunction(([x, z]) => { const m = window.__app.game.vale_.me; return Math.hypot(m.x - x, m.z - z) > 1.5; }, at, { timeout: 60000 }); await p.keyboard.up('ArrowUp'); await shot(p, `yan-${id}`);
      // Sayfanın kendi düğmeleri oyunun düğmelerini örtmez.
      assert.deepEqual(await p.evaluate(() => { const g = window.__app.game, r = document.getElementById('out').getBoundingClientRect(), k = r.width / window.__app.W; return g.valeButtons().filter(b => { const e = document.elementFromPoint(r.left + b.x * k, r.top + b.y * k); return e?.closest('button'); }).map(b => b.id); }), [], id);
      // Küçük yan telefonda puan göstergesi sayfanın sağ üst düğmelerinden önce biter.
      for (const [width, height] of [[667, 375], [740, 360]]) { await p.setViewportSize({ width, height }); await settle(p, 700); assert.ok(await p.evaluate(() => { const g = window.__app.game, r = document.getElementById('out').getBoundingClientRect(); return r.left + (g.valeMid() + g.U * .215) * r.width / window.__app.W <= document.getElementById('topbar').getBoundingClientRect().left; }), `${id} ${width}`); await shot(p, `yan-${id}-${width}`); } await p.setViewportSize({ width: 844, height: 390 }); await settle(p, 300);
    }
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForSelector('#yan:not([hidden])'); await p.click('#yangec'); await p.waitForSelector('#yan', { state: 'hidden' }); const b = await time(); await p.waitForFunction(b => window.__app.game.t > b + .2, b, { timeout: 60000 }); await shot(p, 'yan-dik'); await ctx.close();
  },
  async 'dünya küresi (ekran kartı): meydan okuma bağlantısı açılır, küre parmakla çevrilir ve büyür, harita kendi sitemizden iner'() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(); watch(p, 'küre'); const out = [], maps = []; p.on('request', r => { const u = r.url(); if (/^http/.test(u) && !u.startsWith(URL_)) out.push(u); if (u.includes('/dunya/')) maps.push(u); });
    const { Atlas } = await import('../src/engine/globe-data.js'), { readFile } = await import('node:fs/promises'), A = await new Atlas('/', 'tr', async u => { const b = await readFile(new URL('../public' + u.split('?')[0], import.meta.url)); return { ok: true, json: async () => JSON.parse(b), body: new Blob([b]).stream() }; }).open();
    const jp = A.lands.find(l => l.cc === 'JP'), T = await A.need(A.seen([8.83, 48.29, 8.85, 48.31], true)[0]), o = T.places.find(q => q.name === 'Ostdorf'), code = A.pack([{ type: 'ulke', x: jp.x, y: jp.y }, { type: 'koy', x: o.x, y: o.y }], 42), g = f => p.evaluate(f);
    await p.goto(URL_ + '/tr/oyun/dunya-kuresi/?meydan=' + code); await p.click('#go2'); await p.click('#modes [data-v=sampiyona]'); await p.waitForFunction(() => window.__app.game?.globe_?.phase === 'sor', null, { timeout: 90000 }); assert.deepEqual(await g(() => { const Q = window.__app.game.globe_; return [Q.q.name, Q.rival, Q.total]; }), [jp.name, 42, 2]); await settle(p, 900); await shot(p, 'kure-soru');
    const box = await p.locator('#out').boundingBox(), X = box.x + box.width / 2, Y = box.y + box.height * .56, was = await g(() => ({ ...window.__app.game.globe_.v })); await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X - 90, Y, { steps: 8 }); await p.mouse.up(); await p.waitForFunction(l => window.__app.game.globe_.v.lon > l + 10, was.lon); assert.equal(await g(() => window.__app.game.globe_.tries), 0);
    await p.mouse.wheel(0, -500); await p.waitForFunction(z => window.__app.game.globe_.v.z > z * 1.5, was.z);
    // Doğru yere gidip dokunmak: ülke, sonra köy.
    for (const z of [3, 300]) {
      await p.waitForFunction(() => window.__app.game.globe_.phase === 'sor', null, { timeout: 60000 }); await p.evaluate(z => { const Q = window.__app.game.globe_; Q.fly = null; Q.vx = Q.vy = 0; Object.assign(Q.v, { lon: Q.q.x, lat: Q.q.y, z }); }, z); await settle(p, 2500); await shot(p, 'kure-' + z);
      const c = await g(() => { const G = window.__app.game, P = G.globePlace(), r = document.getElementById('out').getBoundingClientRect(); return [r.left + P.X * r.width / G.W, r.top + P.Y * r.height / G.H]; }); await p.mouse.click(...c); await p.waitForFunction(() => ['bildi', 'yukle'].includes(window.__app.game.globe_.phase) || window.__app.game.over, null, { timeout: 30000 }); await settle(p, 900); await shot(p, 'kure-bildi-' + z);
    }
    await p.waitForSelector('#meydan:not([hidden])', { timeout: 60000 }); assert.ok(await g(() => window.__app.game.score > 42)); await shot(p, 'kure-son'); assert.ok(maps.some(u => /\/k\/y/.test(u)) && maps.some(u => /\/f\/f-/.test(u))); assert.deepEqual(out, []);
    for (const [width, height] of [[844, 390], [390, 844]]) { await p.setViewportSize({ width, height }); await settle(p, 600); assert.ok(await g(() => { const G = window.__app.game, r = document.getElementById('out').getBoundingClientRect(), k = r.width / G.W; return G.globePlace().plus.every(b => !document.elementFromPoint(r.left + b.x * k, r.top + b.y * k)?.closest('#rec,#topbar button')); }), width + ' düğme üst üste'); } await ctx.close();
  },
  async 'masamdaki köy: kamerada iki parmakla, kamerasızda sürükleyerek köylü ağaca taşınır'() {
    const spot = p => p.evaluate(() => { const g = window.__app.game, Q = g.hamlet_, f = Q.folk[0], o = Q.nodes[0]; return [g.hamletPoint(f.u, f.v, .55), g.hamletPoint(o.u, o.v, 1.2)]; }), deep = p => p.waitForFunction(() => window.__app.game?.hamlet_ && window.__app.game.view.scene?.baked, null, { timeout: 90000 }).then(() => SHOTS || still(p));
    const p = await open('/tr/oyun/masamdaki-koy/'); await start(p); await p.click('#modes [data-v=yolculuk]'); const pose = (name, at) => p.evaluate(([l, at]) => { const g = window.__app.game, x = at.x - (l[4].x + l[8].x) / 2, y = at.y - (l[4].y + l[8].y) / 2, list = [l.map(q => ({ x: (q.x + x) / g.W, y: (q.y + y) / g.H, z: 0 }))]; window.__app.hands.detectForVideo = () => ({ landmarks: list }); }, [handAt(name, 0, 0, 170), at]);
    await pose('open', { x: 640, y: 420 }); await p.evaluate(() => { window.__app.game.wait = .1; }); await deep(p); await settle(p, 300); const [a, b] = await spot(p); await pose('open', a); await settle(p, 400); await pose('pinch', a); await p.waitForFunction(() => window.__app.game.hamlet_.folk[0].held, null, { timeout: 30000 });
    for (let i = 1; i <= 6; i++) { await pose('pinch', { x: a.x + (b.x - a.x) * i / 6, y: a.y + (b.y - a.y) * i / 6 }); await settle(p, 60); } await settle(p, 300); await shot(p, 'koy-kamera'); await pose('open', b); await p.waitForFunction(() => window.__app.game.hamlet_.folk[0].job?.type === 'topla', null, { timeout: 30000 }); assert.ok(await p.evaluate(() => window.__app.game.view.scene.seen.on.value === 1 && !window.__app.game.view.scene.wood.visible), 'oda görüntüsü yok'); assert.deepEqual(p.outside, []); await p.context().close();
    const q = await open('/tr/oyun/masamdaki-koy/', { width: 390, height: 844 }); await q.click('#go2'); await q.click('#modes [data-v=yolculuk]'); await deep(q); await q.evaluate(() => { window.__app.game.wait = 0; }); await settle(q, 300); const [c, d] = await spot(q), px = o => q.evaluate(o => { const g = window.__app.game, r = document.getElementById('cam').getBoundingClientRect(); return [r.x + o.x / g.W * r.width, r.y + o.y / g.H * r.height]; }, o);
    await q.mouse.move(...await px(c)); await q.mouse.down(); await settle(q, 150); await q.mouse.move(...await px(d), { steps: 6 }); await settle(q, 150); await q.mouse.up(); await q.waitForFunction(() => window.__app.game.hamlet_.folk[0].job?.type === 'topla', null, { timeout: 30000 }); const skip = s => q.evaluate(s => { const g = window.__app.game; for (let i = 0; i < s * 30; i++) g.hamlet(1 / 30, []); }, s); await skip(14); assert.ok(await q.evaluate(() => window.__app.game.hamlet_.got.odun > 0), 'odun gelmedi'); await shot(q, 'koy-dokun');
    // Yan çevirince bölüm sürer, son diyar ve gece de çizilir.
    await q.setViewportSize({ width: 844, height: 390 }); await q.waitForFunction(() => window.__app.game.W > window.__app.game.H && window.__app.game.view.scene?.baked && window.__app.game.hamlet_, null, { timeout: 60000 }); await q.evaluate(() => { const g = window.__app.game; g.hamletDeal(g.hamlet_, 24); }); await skip(75); await settle(q, 400); assert.ok(await q.evaluate(() => window.__app.game.hamlet_.foes.length + window.__app.game.hamlet_.lost > 0)); await shot(q, 'koy-gece'); assert.deepEqual(q.outside, []); await q.context().close();
  },
  async 'parmak yayı: kamerada iki elle, kamerasızda sürükleyerek ok atılır, kanatlı vurulur'() {
    const deep = p => p.waitForFunction(() => window.__app.game?.twang_ && window.__app.game.view.scene?.baked, null, { timeout: 90000 }).then(() => SHOTS || still(p)), stage = (p, n) => p.evaluate(n => { const g = window.__app.game, Q = g.twang_; g.wait = 0; g.twangDeal(Q, n); Q.next = 1e9; Q.queue = [{ c: 'c', at: 1e9, w: 0 }]; g.twangSpawn(Q, 'u', Q.wells[0], { u: 3, v: 1.5, h: 2, s: 'sersem', dizzy: 1e4 }); return g.twangSee(Q.foes[0]); }, n), hit = p => p.waitForFunction(() => window.__app.game.twang_.hits > 0, null, { timeout: 30000 });
    const p = await open('/tr/oyun/parmak-yayi/'); await start(p); await p.click('#modes [data-v=yolculuk]'); const M = { x: 590, y: 475 }, pose = (name, at) => p.evaluate(([a, b, M, at]) => { const g = window.__app.game, put = (l, q) => { const x = q.x - (l[4].x + l[8].x) / 2, y = q.y - (l[4].y + l[8].y) / 2; return l.map(q => ({ x: (q.x + x) / g.W, y: (q.y + y) / g.H, z: 0 })); }, list = [put(a, M), put(b, at)]; window.__app.hands.detectForVideo = () => ({ landmarks: list }); }, [handAt('open', 0, 0, 180, -.5, false), handAt(name, 0, 0, 180, .5, true), M, at]);
    await pose('open', { x: 600, y: 485 }); await p.evaluate(() => { window.__app.game.wait = .1; }); await deep(p); const A = await stage(p, 4), P = { x: M.x - (A.x - M.x) / 2.6, y: M.y - (A.y - M.y) / 2.6 }; await settle(p, 400); await pose('pinch', { x: 600, y: 485 }); await p.waitForFunction(() => [...window.__app.game.twang_.draws.values()][0]?.bow !== undefined, null, { timeout: 30000 });
    for (let i = 1; i <= 6; i++) { await pose('pinch', { x: 600 + (P.x - 600) * i / 6, y: 485 + (P.y - 485) * i / 6 }); await settle(p, 60); } await p.waitForFunction(() => [...window.__app.game.twang_.draws.values()][0]?.lock, null, { timeout: 30000 }); await shot(p, 'yay-kamera'); await pose('open', P); await hit(p); assert.deepEqual(p.outside, []); await p.context().close();
    const q = await open('/tr/oyun/parmak-yayi/', { width: 390, height: 844 }); await q.click('#go2'); await q.click('#modes [data-v=yolculuk]'); await deep(q); await q.evaluate(() => { window.__app.game.wait = 0; }); const px = o => q.evaluate(o => { const g = window.__app.game, r = document.getElementById('cam').getBoundingClientRect(); return [r.x + o.x / g.W * r.width, r.y + o.y / g.H * r.height]; }, o);
    for (const [size, n] of [[null, 2], [{ width: 844, height: 390 }, 19]]) { if (size) { await q.setViewportSize(size); await q.waitForFunction(() => window.__app.game.W > window.__app.game.H && window.__app.game.view.scene?.baked && window.__app.game.twang_, null, { timeout: 60000 }); } const B = await stage(q, n), N = await q.evaluate(() => ({ x: window.__app.game.W * .5, y: window.__app.game.H * .7 })); await q.mouse.move(...await px(N)); await q.mouse.down(); await settle(q, 200); await q.mouse.move(...await px({ x: N.x - (B.x - N.x) / 2.6, y: N.y - (B.y - N.y) / 2.6 }), { steps: 5 }); await q.waitForFunction(() => [...window.__app.game.twang_.draws.values()][0]?.lock, null, { timeout: 30000 }); await shot(q, 'yay-' + (size ? 'yan' : 'dik')); await q.mouse.up(); await hit(q); } assert.deepEqual(q.outside, []); await q.context().close();
  },
};
let bad = 0;
// Ortak alanların büyük üç boyutlu sahneleri ve tüylü mamut (HEAVY) önce ve tek başına açılır: yanında başka deneme olursa ekran kartı olmayan makine dolar, sayfalar tıklamaya cevap veremez.
// Aynı anda en çok iki sahne: el ve beden takibi işlemciyi doldurur, yavaş makinede oyun saati ilerleyemez ve süre dolar.
// PARCA=1/4: denemelerin yalnızca bir bölümü çalışır. GitHub'da parçalar aynı anda çalışır, birlikte hepsini kapsar.
const [part, parts] = (process.env.PARCA || '1/1').split('/').map(Number);
if (!(part >= 1 && part <= parts)) throw new Error('PARCA 1/4 gibi olmalı');
const queue = Object.entries(jobs).filter(([n], i) => n.includes(process.argv[2] || '') && i % parts === part - 1);
const HEAVY = /yan tutulan|mamut vadisi|çoklu oyun|online girişte|paylaşılan bağlantı|ekran kartı/, heavy = queue.filter(([n]) => HEAVY.test(n)), light = queue.filter(([n]) => !HEAVY.test(n));
const run = async list => {
  for (let job; (job = list.shift());) {
    const [n, f] = job;
    const opened = [];
    try { await mine.run(opened, f); console.log('✓ ' + n); } catch (e) { bad++; console.log('✗ ' + n + '\n  ' + e.message.split('\n').slice(0, 20).join('\n  ')); }
    await Promise.all(opened.map(c => c.close().catch(() => {})));
  }
};
await run(heavy); await Promise.all([run(light), run(light)]);
if (errors.length) { bad++; console.log('Sayfa hataları:\n' + [...new Set(errors)].join('\n')); }
await browser.close(); await srv.stop(); process.exit(bad ? 1 : 0);
