// Kapak resimlerini, paylaşım görselini ve simgeleri üretir: npm run thumbs (hepsi) ya da npm run thumbs -- kick,elma
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const root = new URL('../', import.meta.url), types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = new URL(q.url, 'http://x').pathname; const b = await readFile(new URL('.' + p, root)); r.setHeader('Content-Type', types[p.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise(d => srv.once('listening', d));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error(e)); p.on('console', m => m.type() === 'error' && console.error(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/tools/thumbs.html`); await p.waitForFunction('window.run');
for (const d of ['kapaklar', 'sprites', 'og']) await mkdir(new URL(`public/${d}/`, root), { recursive: true });
const names = process.argv[2]?.split(',') || await p.evaluate('names'); let n = 0;
for (const name of names) for (const [f, d] of Object.entries(await p.evaluate(a => window.run([a]), name))) { await writeFile(new URL('public/' + f, root), Buffer.from(d.split(',')[1], 'base64')); n++; }
console.log(n + ' dosya yazıldı'); await b.close(); srv.close();
