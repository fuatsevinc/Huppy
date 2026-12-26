// Her oyunda video çekme ve paylaşma: npm run test:video. Önce "npm run build".
// Her oyunda kısa bir video çekilir; görüntüsü, sesi, süresi ve paylaşılan dosya denetlenir. Kamera sahtedir, eller çizilmiştir.
import assert from 'node:assert/strict'; import { preview } from 'astro'; import { chromium } from 'playwright';
import { CATALOG } from '../src/data/catalog.js'; import { handAt } from '../src/engine/hand.js'; import { bodyAt } from '../src/engine/body.js';
const srv = await preview({ root: new URL('..', import.meta.url).pathname, server: { host: 'localhost', port: 4397 }, logLevel: 'error' }), only = process.argv[2]?.split(',');
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
const open = [handAt('open', .35, .7, .3), handAt('open', .65, .8, .3)].map(l => l.map(q => ({ x: q.x, y: q.y, z: 0 }))), body = [{ ar: 20, al: 14 }, { ar: 110, fr: 130, tr: 26, sr: 6 }].map(q => bodyAt(q, 640, 324, 420).map(o => ({ x: o.x / 1280, y: o.y / 720, visibility: 1 })));
async function one(g) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, permissions: ['camera', 'microphone'] }), p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  try {
    await p.goto(`http://localhost:${srv.port}/tr/oyun/${g.slug}/`); await p.click('#go'); await p.waitForFunction(() => window.__app && !document.getElementById('cam').hidden && !window.__app.waiting, null, { timeout: 90000 }); if (await p.isVisible('#pick')) await p.click('#modes button');
    await p.evaluate(([o, b]) => { const a = window.__app; if (a.hands) a.hands.detectForVideo = () => { const s = Math.sin(performance.now() / 170) * .12; return { landmarks: o.map((l, i) => l.map(q => ({ x: q.x, y: q.y + (i ? s : 0), z: 0 }))) }; }; if (a.poser) a.poser.detectForVideo = () => ({ landmarks: [b[(performance.now() / 500 | 0) % 2]] }); }, [open, body]);
    await p.waitForTimeout(700); await p.click('#rec'); await p.waitForSelector('#rec.on'); await p.waitForTimeout(3500); await p.click('#rec'); await p.waitForSelector('#done:not([hidden])'); await p.waitForFunction(() => document.getElementById('play').readyState > 1, null, { timeout: 20000 });
    const r = await p.evaluate(async () => {
      const v = document.getElementById('play'), c = document.createElement('canvas'), x = c.getContext('2d'), look = () => { x.drawImage(v, 0, 0, 64, 36); return [...x.getImageData(0, 0, 64, 36).data]; }; c.width = 64; c.height = 36; v.pause(); const at = t => new Promise(d => { v.onseeked = () => d(look()); v.currentTime = t; }), a = await at(.6), b = await at(2.2);   // oynatma yük altında takılabilir, bu yüzden iki ana atlanır
      navigator.canShare = () => true; navigator.share = async d => { window.sent = d.files[0]; }; const s = document.getElementById('share'); s.hidden = false; s.click(); await new Promise(d => setTimeout(d, 100));
      const buf = await window.sent.arrayBuffer(), A = new OfflineAudioContext(1, 48000, 48000), snd = await A.decodeAudioData(buf.slice(0)).catch(() => null);
      return { w: v.videoWidth, h: v.videoHeight, light: a.reduce((s, q) => s + q, 0) / a.length, moved: a.reduce((s, q, i) => s + Math.abs(q - b[i]), 0) / a.length, name: window.sent.name, type: window.sent.type, size: buf.byteLength, sound: snd ? snd.duration : 0 };
    });
    assert.deepEqual([r.w, r.h], [1280, 720]); assert.ok(r.light > 80, 'görüntü boş'); assert.ok(r.moved > .3, `görüntü donuk: ${r.moved.toFixed(2)}`); assert.ok(r.size > 50000 && r.sound > 1.5, `ses ${r.sound} sn, ${r.size} bayt`); assert.ok(r.name.startsWith(g.id + '-')); assert.match(r.type, /^video\//);
    await p.click('#again'); assert.ok(await p.isHidden('#done')); assert.deepEqual(errors, []); console.log(`✓ ${g.name}: ${r.type}, ${(r.size / 1e6).toFixed(1)} MB, ${r.sound.toFixed(1)} sn ses`);
  } catch (e) { bad++; console.log(`✗ ${g.name}\n  ${e.message.split('\n').slice(0, 4).join('\n  ')} ${errors}`); }
  await ctx.close();
}
const list = CATALOG.filter(g => !only || only.includes(g.id)); await Promise.all([0, 1, 2].map(async () => { while (list.length) await one(list.shift()); }));
await browser.close(); await srv.stop(); process.exit(bad ? 1 : 0);
