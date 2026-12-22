// Kapak resimlerini, paylaşım görselini ve simgeleri üretir: npm run thumbs
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const root = new URL('../', import.meta.url), types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = new URL(q.url, 'http://x').pathname; const b = await readFile(new URL('.' + p, root)); r.setHeader('Content-Type', types[p.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise(d => srv.once('listening', d));
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.error(e)); p.on('console', m => m.type() === 'error' && console.error(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/tools/thumbs.html`); await p.waitForFunction('window.run');
const files = await p.evaluate('run()'); await mkdir(new URL('public/thumbs/', root), { recursive: true });
for (const [n, d] of Object.entries(files)) await writeFile(new URL('public/' + n, root), Buffer.from(d.split(',')[1], 'base64'));
console.log(Object.keys(files).length + ' dosya yazıldı'); await b.close(); srv.close();
