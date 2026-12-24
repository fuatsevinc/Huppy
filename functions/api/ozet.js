// Günlük toplamlar ve en çok oynanan oyunlar, parolasız. Okuyan: Fuat'ın telefonundaki widget. Kişiye, cihaza ya da kaynağa ait bir şey yoktur.
import { day, games, query } from '../../src/server/sayac.js';

const DAYS = 28, TOP = 10;
export async function onRequestGet({ request, env, waitUntil }) {
  // Adresin sonuna ne eklenirse eklensin aynı kopya verilir; böylece çok istek gelse de veritabanı yorulmaz.
  const store = globalThis.caches?.default, key = new URL('/api/ozet', request.url).href, hit = await store?.match(key); if (hit) return hit;
  try {
    if (!env.DB) throw new Error('veritabanı yok');
    const from = day(DAYS - 1), week = day(6), known = await games(env, request.url);
    const pages = await query(env.DB, 'SELECT gun, acilis FROM sayfa WHERE gun >= ?', from), plays = await query(env.DB, 'SELECT gun, SUM(tur) AS tur, SUM(saniye) AS saniye FROM oynanma WHERE gun >= ? GROUP BY gun', from);
    const top = await query(env.DB, 'SELECT oyun, SUM(tur) AS tur FROM oynanma WHERE gun >= ? GROUP BY oyun ORDER BY tur DESC, SUM(saniye) DESC', week);
    const p = new Map(pages.map(r => [r.gun, r])), o = new Map(plays.map(r => [r.gun, r]));
    const body = { zaman: Date.now(), gunler: Array.from({ length: DAYS }, (_, i) => day(DAYS - 1 - i)).map(gun => ({ gun, sayfa: p.get(gun)?.acilis || 0, tur: o.get(gun)?.tur || 0, saniye: o.get(gun)?.saniye || 0 })),
      oyunlar: top.filter(r => r.tur && Object.hasOwn(known, r.oyun)).slice(0, TOP).map(r => ({ ad: known[r.oyun].name, adres: `/tr/oyun/${known[r.oyun].slug}/`, tur: r.tur })) };
    const res = Response.json(body, { headers: { 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' } });
    if (store) waitUntil(store.put(key, res.clone())); return res;
  } catch (e) { console.error(e); return Response.json({ hata: 'okunamadı' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
