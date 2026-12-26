// Yalnızca site sahibinin gördüğü istatistik sayfası. Parola Cloudflare'de gizli değişkendir (ISTATISTIK_PAROLA), depoda durmaz.
import { day, games, query } from '../../src/server/sayac.js';
import { page, note, PERIODS } from '../../src/server/istatistik.js';
import { guard, send } from '../../src/server/giris.js';
import { count } from '../../src/server/yorum.js';
import { count as offered } from '../../src/server/sponsor.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env); if (no) return no;
  const url = new URL(request.url), n = +(url.searchParams.get('gun') ?? 28), days = PERIODS.some(p => p[0] === n) ? n : 28;
  try {
    // Seçilen dönem ve karşılaştırmak için ondan önceki eşit dönem.
    const from = days ? day(days - 1) : '0000', rows = await query(env.DB, 'SELECT * FROM oynanma WHERE gun >= ?', days ? day(2 * days - 1) : from), visits = await query(env.DB, 'SELECT kaynak, SUM(acilis) AS acilis, SUM(basladi) AS basladi, SUM(tur) AS tur, SUM(saniye) AS saniye FROM ziyaret WHERE gun >= ? GROUP BY kaynak ORDER BY acilis DESC, tur DESC', from), [{ acilis }] = await query(env.DB, 'SELECT COALESCE(SUM(acilis), 0) AS acilis FROM sayfa WHERE gun >= ?', from);
    const moods = await query(env.DB, 'SELECT oyun, tepki, SUM(sayi) AS sayi FROM tepki WHERE gun >= ? GROUP BY oyun, tepki', from), said = await query(env.DB, 'SELECT oyun, COUNT(*) AS sayi FROM yorum WHERE gun >= ? GROUP BY oyun', from), queue = await count(env.DB), offers = await offered(env.DB);
    return send(page({ moods, said, queue, offers, rows: rows.filter(r => r.gun >= from), before: rows.filter(r => r.gun < from), visits, opens: acilis, days, sort: url.searchParams.get('sirala') || 'hepsi', known: await games(env, request.url), today: day() }));
  } catch (e) { console.error(e); return send(note('Veriler okunamadı', 'Biraz sonra yeniden dene. Ücretsiz planın günlük sınırı dolduysa gece yarısından sonra (UTC) açılır.'), 500); }
}
