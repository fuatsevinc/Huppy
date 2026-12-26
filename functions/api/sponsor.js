// Sponsor sayfasındaki başvuru formu. Başvuruyu yalnızca site sahibi, istatistik/sponsorlar sayfasında görür.
import { robot } from '../../src/server/sayac.js';
import { read, write } from '../../src/server/sponsor.js';

const LIMIT = 8000, send = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
export async function onRequestPost({ request, env }) {
  const h = request.headers;
  if (h.get('origin') !== new URL(request.url).origin || robot(h.get('user-agent') || '')) return send({ hata: 'gecersiz' }, 403);
  if (+h.get('content-length') > LIMIT) return send({ hata: 'uzun' }, 413);
  try {
    const text = await request.text(); if (text.length > LIMIT) return send({ hata: 'uzun' }, 413);
    const r = read(text); if (!r) return send({ hata: 'gecersiz' }, 400);
    if (!env.DB) return send({ tamam: true, deneme: true });   // deneme adreslerinde veritabanı bağlı değildir
    return await write(env.DB, r) ? send({ tamam: true }) : send({ hata: 'dolu' }, 503);
  } catch (e) { console.error(e); return send({ hata: 'sunucu' }, 503); }
}
