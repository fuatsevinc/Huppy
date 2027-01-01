// Oyun sayfasındaki yorumlar ve beğeniler. Yorum, istatistik/yorumlar sayfasında onaylanmadan kimseye gösterilmez.
import { day, games, robot } from '../../src/server/sayac.js';
import { published, react, read, report, sweep, write } from '../../src/server/yorum.js';
import { take } from '../../src/server/medya.js';
import { CLIP, PHOTO } from '../../src/data/yorum.js';
import { LANGS } from '../../src/i18n/ulkeler.js';

const LIMIT = 3000, HEAVY = CLIP.bytes + PHOTO.bytes + LIMIT;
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
  const files = (h.get('content-type') || '').startsWith('multipart/form-data'), size = h.get('content-length');
  if (files ? !(+size > 0 && +size <= HEAVY) : +size > LIMIT) return send({ hata: 'uzun' }, 413);
  try {
    const form = files ? await request.formData() : null, text = form ? String(form.get('veri')) : await request.text(); if (text.length > LIMIT) return send({ hata: 'uzun' }, 413);
    const r = read(text, await games(env, request.url)); if (!r || r.hata) return send({ hata: r?.hata || 'gecersiz' }, 400);
    if (form) { if (r.tur !== 'yorum') return send({ hata: 'gecersiz' }, 400); r.medya = await take(form); if (!r.medya) return send({ hata: 'resim' }, 400); }
    if (!env.DB) return send({ tamam: true, deneme: true });
    if (r.tur === 'tepki') await react(env.DB, { ...r, gun: day() });
    if (r.tur === 'sikayet') await report(env.DB, r);
    if (r.tur === 'yorum') await sweep(env.DB);
    const full = r.tur === 'yorum' && await write(env.DB, { ...r, gun: day() }); if (full) return send({ hata: full }, 503);
    return send({ tamam: true });
  } catch (e) { console.error(e); return send({ hata: 'sunucu' }, 503); }
}
