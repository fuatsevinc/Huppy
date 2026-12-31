// Dil yazmayan adresi (/, /tv/, /oyun/…) ziyaretçinin ülkesinin diline yönlendirir.
// Hangi adreslerde çalışacağı public/_routes.json içindedir. Hiçbir bilgi kaydedilmez.
import { pickLang } from '../src/i18n/ulkeler.js';

// Sitenin tek adresi. Dal denemeleri (ör. claude-deneme.huppio.pages.dev) kendi adresinde kalır.
const HOME = 'https://huppio.com', OTHER = new Set(['www.huppio.com', 'huppio.pages.dev']);

export function onRequest({ request, next }) {
  const url = new URL(request.url), h = request.headers;
  if (/^\/(api|istatistik|tanitim)(\/|$)/.test(url.pathname)) return next();   // sayaç, istatistik sayfası ve tanıtım videoları: functions/api, functions/istatistik, functions/tanitim
  const lang = pickLang({ chosen: h.get('cookie')?.match(/(?:^|;\s*)dil=([a-z]{2})(?:;|$)/)?.[1], country: h.get('cf-ipcountry') || request.cf?.country, accept: h.get('accept-language') });
  // Önbelleğe alınmaz: aynı adres her ülkede başka yere gider.
  // Ana sayfa dışında 301: 302'de Google dilsiz adresi asıl sayfa sayıyor, İngilizce sayfayı dizine almıyordu. no-store olduğu için tarayıcı 301'i saklamaz.
  return new Response(null, { status: url.pathname === '/' ? 302 : 301, headers: { Location: `${OTHER.has(url.hostname) ? HOME : ''}/${lang}${url.pathname}${url.search}`, 'Cache-Control': 'private, no-store', Vary: 'Cookie, Accept-Language' } });
}
