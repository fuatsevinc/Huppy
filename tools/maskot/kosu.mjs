// Koşan maskotun karelerini üretir: public/sprites/kosu-{arka,yan}.webp. Kullanım: node tools/maskot/kosu.mjs
import sharp from 'sharp'; import { open } from './sun.mjs';
const ROOT = new URL('../../', import.meta.url).pathname, { p, close } = await open('kukla.html');
for (const n of ['arka', 'yan']) { const i = await sharp(Buffer.from((await p.evaluate(n => window['koşu'](n), n)).split(',')[1], 'base64')).webp({ quality: 84, alphaQuality: 88, effort: 6 }).toFile(`${ROOT}public/sprites/kosu-${n}.webp`); console.log(n, i.width, i.height, i.size); }
await close();
