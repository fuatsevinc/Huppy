// Kuş uçuşu'nun kapağı, simgesi ve kart resimleri: oyunun kendi üç boyutlu sahnesinden çekilir. Çalıştırma: node tools/ucus/kapak.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
const root = new URL('../../', import.meta.url), types = { js: 'text/javascript', webp: 'image/webp' };
const page = `<html lang="tr"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script><canvas></canvas><script type="module">
import tr from '/src/i18n/diller/tr.js'; import { setTexts } from '/src/i18n/oyun.js'; setTexts(tr.play); import { Game } from '/src/engine/games.js'; import '/src/engine/flight.js'; import { open } from '/src/engine/flight3d.js'; window.Game = Game; window.scene = await open('/public/'); window.ok = 1;</script></html>`;
const srv = createServer(async (q, r) => { const p = new URL(q.url, 'http://x').pathname; if (p === '/') return r.writeHead(200, { 'Content-Type': 'text/html' }).end(page); try { const b = await readFile(new URL('.' + p, root)); r.writeHead(200, { 'Content-Type': types[p.split('.').pop()] || 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } }).listen(0); await new Promise(d => srv.once('listening', d));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e)); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.ok', null, { timeout: 60000 });
// o: kuş, ölçü, kaç saniye uçtuğu, son kaç saniye döndüğü (turn), elin yeri (x, y), kamera uzaklığı (near), kanadın yeri (wing), yalnız kuş (only) ya da yalnız yer (empty).
const shot = async o => Buffer.from((await p.evaluate(o => {
  const { W, H } = o, g = new Game('flight', W, H, null, { touch: true, kind: o.kind, mode: 'serbest' }), S = window.scene, c = document.querySelector('canvas'), x = c.getContext('2d'); Object.assign(c, { width: W, height: H }); g.view = { scene: S }; g.wait = 0; g.flightEnter(); const Q = g.flight_; for (let i = 0; i < o.sec * 60; i++) g.flightFly(1 / 60, i > (o.sec - (o.turn ?? 99)) * 60 ? { x: o.x || 0, y: o.y || 0 } : { x: 0, y: 0 }); Q.targets = [];
  if (o.wing != null) { Q.flap = 1; Q.beat = o.wing; } if (o.fold != null) Q.fold = o.fold; if (o.near) { const C = Q.cam, k = o.near; C.x = Q.x + (C.x - Q.x) * k; C.y = Q.y + (C.y - Q.y) * k + (o.up || 0); C.z = Q.z + (C.z - Q.z) * k; }
  const draw = () => S.render({ g, Q, W, H, t: Q.t, dt: 1 / 60 }); draw(); draw(); if (o.empty) { S.solo.visible = false; draw(); S.solo.visible = true; }
  if (o.only) { S.r.setClearColor(0, 0); S.r.clear(); S.r.render(S.solo, S.cam); S.r.setClearColor(0, 1); } x.drawImage(S.r.domElement, 0, 0, W, H); return c.toDataURL('image/png').split(',')[1];
}, o)), 'base64');
const save = async (img, name, q = 86) => { await img.webp({ quality: q, alphaQuality: 90 }).toFile(new URL('public/' + name, root).pathname); console.log(name); };
await save(sharp(await shot({ kind: 'kartal', W: 1440, H: 960, sec: 3, turn: .42, x: -.75, y: 0, near: .7, up: .16 })).resize(720, 480), 'kapaklar/kus-ucusu.webp');
await save(sharp(await shot({ kind: 'kartal', W: 1280, H: 1280, sec: 3, turn: .42, x: -.75, y: 0, near: .82, up: .16 })).resize(640, 640), 'kapaklar/kus-ucusu-kare.webp');
for (const [name, wing] of [['kanat-duz', 0], ['kanat-ust', 1.5], ['kanat-alt', 4.6]]) await save(sharp(await shot({ kind: 'kartal', W: 800, H: 800, sec: 3, wing, only: true })).extract({ left: 90, top: 150, width: 620, height: 620 }).resize(320, 320), `sprites/${name}.webp`);
await save(sharp(await sharp(await shot({ kind: 'kartal', W: 800, H: 800, sec: 3, wing: .75, only: true })).trim().toBuffer()).resize(400, 400, { fit: 'contain', background: '#0000' }), 'sprites/kanat.webp');
await save(sharp(await shot({ kind: 'kartal', W: 900, H: 900, sec: 5, empty: true })).resize(400, 400), 'sprites/kus-vadi.webp', 80);
await b.close(); srv.close();
