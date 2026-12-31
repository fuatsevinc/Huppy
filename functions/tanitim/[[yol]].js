// Oyunların 30 saniyelik tanıtım videoları: /tanitim/tr/pop.mp4. Dosyalar depoyu şişirmesin diye Cloudflare'ın video deposunda (R2, bağlantı adı VIDEOLAR) durur.
// Hiçbir bilgi kaydedilmez. Video değişince adresteki ?v= artar, dosya bu yüzden uzun saklanır.
import { FILMS } from '../../src/data/tanitim.js';

export async function onRequestGet({ params, env }) {
  const [lang, file = '', more] = params.yol || [], id = file.replace(/\.mp4$/, '');
  if (more || !file.endsWith('.mp4') || !Array.isArray(FILMS[lang]) || !FILMS[lang].includes(id)) return new Response('Yok', { status: 404 });
  const got = await env.VIDEOLAR?.get(`${lang}/${id}.mp4`);
  if (!got) return new Response('Video şu an alınamadı', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  return new Response(got.body, { headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(got.size), 'Cache-Control': 'public, max-age=2592000', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
}
