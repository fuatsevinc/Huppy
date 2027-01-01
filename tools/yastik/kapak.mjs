// Yastık Fırtınası'nın kapaklarını oyunun kendi üç boyutlu odasından çeker. Kullanım: npx astro dev --port 4555, sonra node tools/yastik/kapak.mjs [http://localhost:4555]
// Sahneyi burada dizeriz: önde robot yastıkla donmuş, yataklarda saklananlar, kapıda büyük robot. Yazı yoktur, bu yüzden bütün dillerde aynıdır.
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
const host = process.argv[2] || 'http://localhost:4555', b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 300 } });
await p.goto(`${host}/tr/oyun/yastik-firtinasi/`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#go2'); await p.waitForTimeout(2500); await p.click('#go2'); await p.waitForTimeout(1500); await p.evaluate(() => [...document.querySelectorAll('[data-v=klasik]')].find(e => e.offsetParent)?.click()); await p.waitForFunction(() => window.__app?.game?.deep_, null, { timeout: 60000 });
const shoot = (W, H, C) => p.evaluate(({ W, H, C }) => {
  const g = window.__app.game, s = g.view.scene, beds = [-18.5, -12.3, -6.1, 6.1, 12.3, 18.5].map((x, no) => ({ x, y: -11.6, head: -1, no, w: 1.75, h: 2.9 })), man = (id, x, z, ang, o = {}) => ({ id, x, z, ang, v: 0, step: 0, ammo: 0, look: '', bot: true, bed: null, ...o }), hide = (id, n, dx = 0) => man(id, beds[n].x + dx, -11.4, 1.57, { bed: beds[n], tuck: true });
  const Q = { t: 1, phase: 2, left: 2, warn: 3, who: 2, look: { x: 0, z: 0 }, poof: [{ x: -4.3, z: 1.4, fresh: true }, { x: 4.4, z: .6, fresh: true }, { x: -1.8, z: -3, fresh: true }], me: man(99, -.5, 1.9, 1.45, { bot: false, ammo: 1, toss: true }), men: [man(1, -4.6, .2, .9, { ammo: 1 }), man(4, 4.7, -.6, 2.2, { ammo: 1 }), hide(3, 2), hide(6, 3), hide(2, 1), hide(5, 4)], food: [[-2.4, 4.9], [2.9, 3.9], [-7.4, -4], [7.6, -4.4], [1.6, -5.6], [-3.1, -6.4], [6.6, 2.2], [-6.9, 3.6]].map(([x, y], id) => ({ id: id + 2, x, y })), fly: [] };
  s.scale = 1; s.ring3.material.visible = s.hint3.material.visible = false; let out; s.lit = 1; for (let i = 0; i < 26; i++) { out = s.render({ Q, C, W, H, t: 2.05 + i * .03, dt: .03 }); } return out.toDataURL('image/png');
}, { W, H, C });
await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); await p.waitForTimeout(500);
for (const [end, W, H, C, w, h] of [['', 1440, 960, { x: 0, y: 5.6, z: 11.6, tx: 0, tz: -9.5, view: 17 }, 720, 480], ['-kare', 1120, 1120, { x: 0, y: 6.2, z: 12.6, tx: 0, tz: -9.5, view: 18 }, 640, 640]]) { const d = await shoot(W, H, C); await writeFile(new URL(`../../public/kapaklar/yastik-firtinasi${end}.webp`, import.meta.url), await sharp(Buffer.from(d.split(',')[1], 'base64')).resize(w, h).webp({ quality: 86 }).toBuffer()); }
await b.close();
