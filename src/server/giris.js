// Yalnızca site sahibinin açtığı sayfaların ortak kapısı. Parola Cloudflare'de gizli değişkendir (ISTATISTIK_PAROLA), depoda durmaz.
import { note } from './istatistik.js';

const HEAD = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; media-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", 'Referrer-Policy': 'no-referrer' };
export const send = (html, status = 200, more) => new Response(html, { status, headers: { ...HEAD, ...more } });
// Düğmesi olan sayfa: form yalnızca kendi sitemize gider ve tarayıcı gönderenin adresini (Origin) bildirir.
export const FORM = { 'Content-Security-Policy': HEAD['Content-Security-Policy'].replace("form-action 'none'", "form-action 'self'"), 'Referrer-Policy': 'same-origin' };

// Özetler karşılaştırılır; böylece süre, parolanın ne kadarının tuttuğunu ele vermez.
const digest = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export async function allowed(header, password) {
  let given = ''; try { given = new TextDecoder().decode(Uint8Array.from(atob((header || '').replace(/^Basic /i, '')), c => c.charCodeAt(0))); } catch { /* bozuk başlık */ }
  const [a, b] = await Promise.all([digest(given.slice(given.indexOf(':') + 1)), digest(password)]);
  return a.reduce((d, v, i) => d | v ^ b[i], 0) === 0;
}
// Girilemiyorsa gösterilecek cevap, girilebiliyorsa null.
export async function guard(request, env) {
  if (!env.ISTATISTIK_PAROLA) return send(note('Parola henüz konmamış', 'Cloudflare’de ISTATISTIK_PAROLA adlı gizli değişken eklenince bu sayfa açılır.'), 503);
  if (!await allowed(request.headers.get('authorization'), env.ISTATISTIK_PAROLA)) return send(note('Parola gerekli', 'Sayfayı yenileyip parolayı yaz. Kullanıcı adı boş kalabilir.'), 401, { 'WWW-Authenticate': 'Basic realm="Huppio istatistik", charset="UTF-8"' });
  return env.DB ? null : send(note('Veritabanı henüz bağlanmamış', 'Cloudflare’de D1 veritabanı DB adıyla bağlanınca sayım başlar.'), 503);
}
