// Parmak Yayı'nın kapaklarını ve simgesini oyunun kendi sahnesinden çeker. Yazı yoktur, bu yüzden bütün dillerde aynıdır.
// Kullanım: npx astro dev --port 4555 açıkken node tools/parmak-yayi/kapak.mjs
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { handAt } from '../../src/engine/hand.js';
const out = f => new URL('../../public/' + f, import.meta.url), png = d => Buffer.from(d.split(',')[1], 'base64'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 400, height: 300 } }); await p.goto('http://localhost:4555/tr/oyun/parmak-yayi/', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#go2'); await p.waitForTimeout(2000); await p.click('#go2'); await p.click('#modes [data-v=yolculuk]'); await p.waitForFunction(() => window.__app.game?.twang_ && window.__app.game.view.scene?.baked, null, { timeout: 60000 });
const shoot = (o) => p.evaluate(async ({ W, H, cx, cy, d, pitch, size, M, P, left, right }) => {
  const { drawGlove } = await import('/src/engine/glove.js'), g = window.__app.game, s = g.view.scene, Q = g.twang_; window.__app.game = null; g.twangDeal(Q, 5); const w = Q.wells[0], put = (c, u, v, m = {}) => { return g.twangSpawn(Q, c, w, { u, v, h: 0, s: 'yuru', a: Math.PI, phase: u * 3, go: 1, ...m }); }, sky = (c, u, v, m) => put(c, u, v, { s: 'kanat', h: 2.1, ...m }); Q.foes = [];
  { put('c', 1.2, 1.9); put('h', .2, -2.2); put('z', .9, .2); put('c', 3.3, -1.7); sky('u', 1.3, -3.1, { phase: .9, h: 1.9 }); sky('E', 2.9, .1, { h: 1.25, phase: 1.2 }); sky('u', 1.0, 3.3, { phase: .9, h: 1.9 }); Q.bolts = [{ from: { u: -7, v: 2, h: 1.5 }, p: { u: 1.2, v: 1.9, h: .6 }, t: .62, T: 1, gold: true }]; for (const q of Q.wells) q.hot = 1; }
  const V = { ...g.twangView(), s: Math.sin(pitch), c: Math.cos(pitch), d, cx: W * cx, cy: H * cy, fov: 32, k: H / 2 / Math.tan(32 * Math.PI / 360) }; s.scale = 1; s.w = 0; s.slow = 0; let c; for (let i = 0; i < 12; i++) { Q.puffs = []; c = s.render({ Q, V, W, H, t: 2 + i * .03, dt: .03, end: false, touch: true, frame: null, won: 0 }); }
  const v = document.createElement('canvas'), x = v.getContext('2d'); v.width = W; v.height = H; x.drawImage(c, 0, 0, W, H);
  { const at = (l, q) => { const X = (l[4].x + l[8].x) / 2, Y = (l[4].y + l[8].y) / 2; return l.map(a => ({ x: a.x * size - X * size + q.x * W, y: a.y * size - Y * size + q.y * H })); }, A = at(left, M), B = at(right, P), hs = l => Math.hypot(l[9].x - l[0].x, l[9].y - l[0].y); g.U = Math.min(W, H); g.clock = .4; drawGlove(x, [{ l: A, hs: hs(A) }, { l: B, hs: hs(B) }], W, H, { clock: .5 }); x.lineCap = x.lineJoin = 'round'; g.twangStrings(x, { draws: new Map([[0, { x: P.x * W, y: P.y * H, M: { x: (A[4].x + A[8].x) / 2, y: (A[4].y + A[8].y) / 2 }, a: A[4], b: A[8], full: 1, ready: true }]]) }); }
  const u = v.toDataURL('image/png'); window.__app.game = g; return u;
}, o);
const left = handAt('open', 0, 0, 1, -.35, false), right = handAt('pinch', 0, 0, 1, .55, true);
for (const [end, W, H, cx, cy, d, pitch, w, h, size, M, P] of [['', 1440, 960, .5, .55, 19, .5, 720, 480, 330, { x: .37, y: .60 }, { x: .30, y: .80 }], ['-kare', 1280, 1280, .5, .53, 20, .6, 640, 640, 370, { x: .40, y: .66 }, { x: .33, y: .84 }]]) await writeFile(out(`kapaklar/parmak-yayi${end}.webp`), await sharp(png(await shoot({ W, H, cx, cy, d, pitch, size, M, P, left, right }))).resize(w, h).webp({ quality: 86 }).toBuffer());
// Simge: kanatlı yaratığın saydam resmi, sahnenin parçalarından ayrı çizilir.
const icon = await p.evaluate(() => window.__app.game.view.scene.portrait(640)); const i = await sharp(png(icon)).trim().toBuffer(); await writeFile(out('sprites/parmak-yayi.webp'), await sharp(i).resize(240, 240, { fit: 'contain', background: '#0000' }).extend({ top: 8, bottom: 8, left: 8, right: 8, background: '#0000' }).webp({ quality: 88 }).toBuffer());
await b.close();
