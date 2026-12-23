// En çok oynanan oyunların sırası, sayı vermeden. Site derlenirken okunur: src/data/populer.js
import { day, query, rank } from '../../src/server/sayac.js';

export async function onRequestGet({ env }) {
  let ids = [];
  try { if (env.DB) ids = rank(await query(env.DB, 'SELECT oyun, SUM(tur) AS tur, SUM(saniye) AS saniye FROM oynanma WHERE gun >= ? GROUP BY oyun', day(27))); } catch (e) { console.error(e); }
  return Response.json(ids, { headers: { 'Cache-Control': 'public, max-age=600' } });
}
