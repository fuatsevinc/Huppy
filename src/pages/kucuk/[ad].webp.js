// Büyük resimlerin küçük boyları (/kucuk/kaleci-kare-240.webp). Derlemede asıl resimden üretilir, kapak değişince kendiliğinden yenilenir.
import sharp from 'sharp';
import { CATALOG } from '../../data/catalog.js';
import { HERO_SIZES, SQUARE_SIZES } from '../../data/resimler.js';

export const getStaticPaths = () => [
  ...CATALOG.flatMap(g => SQUARE_SIZES.map(w => [`${g.slug}-kare-${w}`, `kapaklar/${g.slug}-kare.webp`, w])),
  ...HERO_SIZES.map(w => [`hero-${w}`, 'huppio/hero.webp', w]),
].map(([ad, file, width]) => ({ params: { ad }, props: { file, width } }));

export const GET = async ({ props: { file, width } }) => new Response(await sharp(`public/${file}`).resize({ width }).webp({ quality: 80 }).toBuffer(), { headers: { 'Content-Type': 'image/webp' } });
