// Sitedeki oyunların gerçek görüntüsünü kare kare çeker. Önce "npm run build". Kullanım: node tools/maskot/cek.mjs <çıktı klasörü> [oyunlar]
import { preview } from 'astro'; import { chromium } from 'playwright'; import { rolldown } from 'rolldown'; import { mkdirSync, writeFileSync } from 'node:fs'; import { CATALOG } from '../../src/data/catalog.js'; import { strokes } from '../../src/engine/trace.js';
const HERE = new URL('.', import.meta.url).pathname, ROOT = new URL('../../', import.meta.url).pathname, OUT = process.argv[2], only = process.argv[3]?.split(','), FPS = 30;
const b = await rolldown({ input: HERE + 'kamera.js' }), code = (await b.generate({ format: 'iife', name: 'K' })).output[0].code;
// Oyunlar: skip saniye oynanır ama kaydedilmez, sec saniye kaydedilir.
const JOBS = { pop: { cam: 1, skip: 7.5, sec: 7 }, slice: { cam: 1, skip: 11.6, sec: 5 }, drums: { cam: 1, skip: 4.5, sec: 6 }, keeper: { skip: 5, sec: 5 }, seek: { skip: 3.8, sec: 5, seed: 5 }, trace: { skip: 3.6, sec: 5, mode: 'buyuk' }, slime: { skip: 1.2, sec: 5 }, pairs: { skip: 5.6, sec: 6.5 } };
const srv = await preview({ root: ROOT, server: { host: 'localhost', port: 4391 }, logLevel: 'error' }), browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function one(id) {
  const J = JOBS[id], g = CATALOG.find(g => g.id === id), ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, permissions: ['camera', 'microphone'] }), p = await ctx.newPage(); p.on('pageerror', e => console.log(id, 'hata', e.message));
  await p.goto(`http://localhost:${srv.port}/tr/oyun/${g.slug}/`); if (J.cam) await p.addScriptTag({ content: code });
  await p.click(J.cam ? '#go' : '#go2'); await p.waitForSelector('#cam:not([hidden])', { timeout: 120000 });
  // Saat elle ilerletilir: her kare tam 1/30 saniyedir.
  await p.evaluate(seed => {
    let now = performance.now(), q = seed, cur = 1; const raf = []; performance.now = () => now; window.requestAnimationFrame = f => raf.push(f); Math.random = () => (q = q * 48271 % 2147483647) / 2147483647; window.logs = []; window.T0 = null;
    const v = document.getElementById('src'); if (window.maskot) { Object.defineProperty(v, 'currentTime', { get: () => cur }); Object.defineProperty(v, 'readyState', { get: () => 4 }); const d = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (i, ...a) { if (i !== v) return d.call(this, i, ...a); this.save(); this.setTransform(1, 0, 0, 1, 0, 0); d.call(this, window.maskot.cv, 0, 0, this.canvas.width, this.canvas.height); this.restore(); }; }
    window.step = (ms = 1000 / 30) => { const app = window.__app; if (window.maskot) { const L = window.maskot.draw(app.game, ms / 1000); app.hands.detectForVideo = () => ({ landmarks: L }); } now += ms; cur += ms / 1000; const l = raf.splice(0); for (const f of l) f(now); };
    // Bekleyen gerçek kare varsa yenisiyle değiştirilsin diye bir kare gerçek zamanda beklenir.
  }, J.seed || 11); await p.waitForTimeout(400);
  await p.evaluate(([id, mode, seed]) => { const a = window.__app; if (mode) document.querySelector(`#modes [data-v=${mode}]`)?.click(); else a.play(id); const g = window.__app.game, say = g.say.bind(g); g.say = (n, v) => { window.logs.push([g.clock, n, v]); say(n, v); }; if (id === 'keeper' || id === 'pairs' || id === 'seek') g.wait = Math.min(g.wait, 3.2); }, [id, J.mode, J.seed]);
  for (let i = 0; i < 400 && !(await p.evaluate(() => { window.step(); return window.__app.game.clock > 0; })); i++) await p.waitForTimeout(50);
  const letters = Object.fromEntries('ABC'.split('').map(c => [c, strokes(c)])); await p.evaluate(l => { window.letters = l; window.ai = { x: 640, y: 420, down: false, t: 0 }; }, letters);
  mkdirSync(`${OUT}/${id}`, { recursive: true }); const n0 = Math.round(J.skip * FPS), n = n0 + Math.round(J.sec * FPS), log = [];
  for (let i = 0; i < n; i++) {
    const r = await p.evaluate(([id, save]) => {
      const a = window.__app, g = a.game, t = a.touch, A = window.ai, dt = 1 / 30; A.t += dt;
      const go = (x, y, k = .22) => { A.x += (x - A.x) * k; A.y += (y - A.y) * k; }, near = (x, y, d = 24) => Math.hypot(A.x - x, A.y - y) < d;
      if (t && g && g.wait <= 0) {
        if (id === 'keeper') { const b = (g.shots || []).toSorted((p, q) => (p.T - p.t) - (q.T - q.t))[0]; if (b) go(b.x, b.y, .28); t.move(1, A.x, A.y, true); }
        if (id === 'seek' || id === 'pairs') { let s; if (id === 'seek') { const S = g.seek_; s = !S?.fly && g.seekSpots().find(q => q.t.kind === S.target && !q.t.gone); } else { const Q = g.pairs_, L = g.pairsSpots(), free = L.filter(q => !q.c.won && !q.c.open); if (Q && !(Q.peek > 0) && !(Q.wait > 0) && free.length) { const up = L.find(q => q.c.open && !q.c.won); s = up ? free.find(q => q.c.k === up.c.k) : free[(free.length * 2) % free.length]; } }
          if (s) { go(s.x, s.y, .2); if (A.hold > 0) A.hold -= dt; else if (near(s.x, s.y)) { t.press(1, s.x, s.y, true); t.release(1); A.hold = .45; A.want = null; } } }
        if (id === 'trace') { const Q = g.trace_; if (Q && !Q.done) { const { S, x, y } = g.tracePlace(), P = window.letters[Q.c][Q.s]; if (A.s !== Q.c + Q.s) { A.s = Q.c + Q.s; A.k = 0; A.on = false; t.release(1); } const f = P[Math.min(P.length - 1, Math.round(A.k))], X = x + f.x * S, Y = y + f.y * S; if (!A.on) { go(X, Y, .45); if (near(X, Y, 14)) { A.on = true; t.press(1, X, Y); } } else { A.k += 3.6; A.x = X; A.y = Y; t.move(1, X, Y); } } else if (A.on) { A.on = false; t.release(1); } }
        if (id === 'slime') { const T = A.t, X = 640 + Math.sin(T * 2.1) * 300, Y = 380 + Math.sin(T * 3.3) * 170; if (!A.on) { A.on = true; t.press(1, X, Y); t.press(2, 1280 - X, Y + 40); } t.move(1, X, Y); t.move(2, 1280 - X, 760 - Y); }
      }
      window.step(); const l = window.logs.splice(0); return { img: save ? document.getElementById('out').toDataURL('image/jpeg', .93) : null, l: l.map(q => q.slice(1)), hits: g?.id === 'drums' ? g.set?.filter(d => d.hit > .85).map(d => d.n) : null, score: g?.score, c: g?.clock };
    }, [id, i >= n0]);
    if (i >= n0) { const k = i - n0; writeFileSync(`${OUT}/${id}/${String(k).padStart(4, '0')}.jpg`, Buffer.from(r.img.split(',')[1], 'base64')); for (const q of r.l) log.push([k / FPS, ...q]); for (const h of r.hits || []) log.push([k / FPS, h]); if (k === 0 || i === n - 1) console.log(id, 'puan', r.score, 'saat', r.c?.toFixed(2)); }
  }
  writeFileSync(`${OUT}/${id}/ses.json`, JSON.stringify(log)); const dbg = await p.evaluate(() => window.kb || window.pq); if (dbg && process.env.DBG) console.log(dbg); console.log(id, n - n0, 'kare', log.length, 'ses'); await ctx.close();
}
const list = Object.keys(JOBS).filter(i => !only || only.includes(i)); await Promise.all([0, 1, 2, 3].map(async () => { while (list.length) { const i = list.shift(); await one(i).catch(e => console.log(i, 'olmadı', e.message.slice(0, 300))); } })); await browser.close(); await srv.stop(); process.exit(0);
