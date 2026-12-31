// Maskotun konuşan döngülerini bir kez çizer: node tools/tanitim/maskot.mjs <çıktı> [parça] [kaç parça]. Bütün videolar bu resimleri kullanır.
import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs'; import { serve } from './sunucu.mjs';
const [, , OUT, A = 0, M = 1] = process.argv, srv = await serve(), browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await browser.newPage(); p.on('pageerror', e => console.log('hata', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
await p.goto(srv.url + '/tools/tanitim/maskot.html'); await p.waitForFunction(() => window.hazir); mkdirSync(OUT, { recursive: true }); let k = 0;
for (const [poz, size] of [['merhaba', 640], ['isaret', 320], ['sevinc', 600]]) for (let i = 0; i < 120; i++) for (const a of [0, 1, 2]) if (k++ % M === +A) writeFileSync(`${OUT}/${poz}-${i}-${a}.webp`, Buffer.from((await p.evaluate(x => window.ciz(...x), [poz, i, a, size])).slice(23), 'base64'));
await browser.close(); srv.close(); process.exit(0);
