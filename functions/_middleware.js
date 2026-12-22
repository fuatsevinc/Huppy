// Cloudflare'de çalışan tek sunucu kodu: dil yazmayan adresi (/, /tv/, /oyun/…) ziyaretçinin ülkesinin diline yönlendirir.
// Hangi adreslerde çalışacağı public/_routes.json içindedir. Hiçbir bilgi kaydedilmez.
import { pickLang } from '../src/i18n/ulkeler.js';

export function onRequest({ request }) {
  const url = new URL(request.url), h = request.headers;
  const lang = pickLang({ chosen: h.get('cookie')?.match(/(?:^|;\s*)dil=([a-z]{2})(?:;|$)/)?.[1], country: h.get('cf-ipcountry') || request.cf?.country, accept: h.get('accept-language') });
  // Önbelleğe alınmaz: aynı adres her ülkede başka yere gider.
  return new Response(null, { status: 302, headers: { Location: `/${lang}${url.pathname}${url.search}`, 'Cache-Control': 'private, no-store', Vary: 'Cookie, Accept-Language' } });
}
