// Yalnızca site sahibinin gördüğü istatistik sayfası. Parola Cloudflare'de gizli değişkendir (ISTATISTIK_PAROLA), depoda durmaz.
import { day, games, query } from '../../src/server/sayac.js';
import { page, note, PERIODS } from '../../src/server/istatistik.js';

const HEAD = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", 'Referrer-Policy': 'no-referrer' };
const send = (html, status = 200, more) => new Response(html, { status, headers: { ...HEAD, ...more } });

// Özetler karşılaştırılır; böylece süre, parolanın ne kadarının tuttuğunu ele vermez.
const digest = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export async function allowed(header, password) {
  let given = ''; try { given = new TextDecoder().decode(Uint8Array.from(atob((header || '').replace(/^Basic /i, '')), c => c.charCodeAt(0))); } catch { /* bozuk başlık */ }
  const [a, b] = await Promise.all([digest(given.slice(given.indexOf(':') + 1)), digest(password)]);
  return a.reduce((d, v, i) => d | v ^ b[i], 0) === 0;
}

export async function onRequestGet({ request, env }) {
  if (!env.ISTATISTIK_PAROLA) return send(note('Parola henüz konmamış', 'Cloudflare’de ISTATISTIK_PAROLA adlı gizli değişken eklenince bu sayfa açılır.'), 503);
  if (!await allowed(request.headers.get('authorization'), env.ISTATISTIK_PAROLA)) return send(note('Parola gerekli', 'Sayfayı yenileyip parolayı yaz. Kullanıcı adı boş kalabilir.'), 401, { 'WWW-Authenticate': 'Basic realm="Huppio istatistik", charset="UTF-8"' });
  if (!env.DB) return send(note('Veritabanı henüz bağlanmamış', 'Cloudflare’de D1 veritabanı DB adıyla bağlanınca sayım başlar.'), 503);
  const url = new URL(request.url), n = +(url.searchParams.get('gun') ?? 28), days = PERIODS.some(p => p[0] === n) ? n : 28;
  try {
    // Seçilen dönem ve karşılaştırmak için ondan önceki eşit dönem.
    const from = days ? day(days - 1) : '0000', rows = await query(env.DB, 'SELECT * FROM oynanma WHERE gun >= ?', days ? day(2 * days - 1) : from), visits = await query(env.DB, 'SELECT kaynak, SUM(acilis) AS acilis, SUM(basladi) AS basladi, SUM(tur) AS tur, SUM(saniye) AS saniye FROM ziyaret WHERE gun >= ? GROUP BY kaynak ORDER BY acilis DESC, tur DESC', from), [{ acilis }] = await query(env.DB, 'SELECT COALESCE(SUM(acilis), 0) AS acilis FROM sayfa WHERE gun >= ?', from);
    return send(page({ rows: rows.filter(r => r.gun >= from), before: rows.filter(r => r.gun < from), visits, opens: acilis, days, sort: url.searchParams.get('sirala') || 'hepsi', known: await games(env, request.url), today: day() }));
  } catch (e) { console.error(e); return send(note('Veriler okunamadı', 'Biraz sonra yeniden dene. Ücretsiz planın günlük sınırı dolduysa gece yarısından sonra (UTC) açılır.'), 500); }
}
