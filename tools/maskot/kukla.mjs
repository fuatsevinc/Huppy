// Oyunlardaki maskot oyuncunun parçalarını üretir: public/sprites/maskot-{cocuk,buyuk}.webp, tek başına el, eldiven ve poz resimleri, src/engine/kukla-data.js. Kullanım: node tools/maskot/kukla.mjs
import { writeFileSync } from 'node:fs'; import sharp from 'sharp'; import { open } from './sun.mjs';
const ROOT = new URL('../../', import.meta.url).pathname, { p, close } = await open('kukla.html'), out = {};
for (const n of ['cocuk', 'buyuk']) { const { png, ...d } = await p.evaluate(n => window.sheet(n), n); const i = await sharp(Buffer.from(png.split(',')[1], 'base64')).webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(`${ROOT}public/sprites/maskot-${n}.webp`); console.log(n, i.width, i.height, (i.size / 1024).toFixed(0) + ' KB'); out[n] = d; }
writeFileSync(ROOT + 'src/engine/kukla-data.js', `// tools/maskot/kukla.mjs üretir, elle değiştirme. at: parça → [x, y, en, boy, eklem x, eklem y] piksel. pts: elin 21 noktası, birimi boyun onda biri.\nexport const SHEETS = ${JSON.stringify(out)};\n`);
// Poz simgesi yeni parçalarla çizilsin diye sayfa, veriler yazıldıktan sonra yeniden açılır.
await p.reload(); await p.waitForFunction(() => window.ready); for (const n of ['el', 'eldiven', 'poz']) await sharp(Buffer.from((await p.evaluate(n => window.single(n), n)).split(',')[1], 'base64')).webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(`${ROOT}public/sprites/${n}.webp`);
await close();
