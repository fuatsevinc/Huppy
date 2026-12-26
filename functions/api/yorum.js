// Oyun sayfasındaki yorumlar ve beğeniler. Yorum, istatistik/yorumlar sayfasında onaylanmadan kimseye gösterilmez.
import { day, games, robot } from '../../src/server/sayac.js';
import { published, react, read, report, sweep, write } from '../../src/server/yorum.js';
import { LANGS } from '../../src/i18n/ulkeler.js';

const LIMIT = 3000;
const send = (body, status = 200, cache = 'no-store') => Response.json(body, { status, headers: { 'Cache-Control': cache, 'X-Robots-Tag': 'noindex' } });

export async function onRequestGet({ request, env }) {
  if (!env.DB) return send({ yorumlar: [], deneme: true });   // deneme adreslerinde veritabanı bağlı değildir
  const q = new URL(request.url).searchParams, oyun = q.get('oyun') || '', dil = q.get('dil');
  try { await sweep(env.DB); return Object.hasOwn(await games(env, request.url), oyun) && LANGS.includes(dil) ? send({ yorumlar: await published(env.DB, oyun, dil) }, 200, 'public, max-age=60') : send({ hata: 'gecersiz' }, 400); }
  catch (e) { console.error(e); return send({ hata: 'sunucu' }, 503); }
}

export async function onRequestPost({ request, env }) {
  const h = request.headers;
  if (h.get('origin') !== new URL(request.url).origin || robot(h.get('user-agent') || '')) return send({ hata: 'gecersiz' }, 403);
  if (+h.get('content-length') > LIMIT) return send({ hata: 'uzun' }, 413);
  try {
    const text = await request.text(); if (text.length > LIMIT) return send({ hata: 'uzun' }, 413);
    const r = read(text, await games(env, request.url)); if (!r || r.hata) return send({ hata: r?.hata || 'gecersiz' }, 400);
    if (!env.DB) return send({ tamam: true, deneme: true });
    if (r.tur === 'tepki') await react(env.DB, { ...r, gun: day() });
    if (r.tur === 'sikayet') await report(env.DB, r);
    if (r.tur === 'yorum') await sweep(env.DB);
    if (r.tur === 'yorum' && !await write(env.DB, { ...r, gun: day() })) return send({ hata: 'dolu' }, 503);
    return send({ tamam: true });
  } catch (e) { console.error(e); return send({ hata: 'sunucu' }, 503); }
}
