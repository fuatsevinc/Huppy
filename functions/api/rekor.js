// Rekor tablosu: puanın dünya, ülke ve şehir sırası. Puan ancak oyuncu tabloya katıldıysa (no varsa) yazılır.
import { games, robot } from '../../src/server/sayac.js';
import { board, forget, place, read, save, who } from '../../src/server/rekor.js';

const LIMIT = 400, send = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
export async function onRequestPost({ request, env }) {
  const h = request.headers;
  if (h.get('origin') !== new URL(request.url).origin || robot(h.get('user-agent') || '')) return send({ hata: 'gecersiz' }, 403);
  if (+h.get('content-length') > LIMIT) return send({ hata: 'uzun' }, 413);
  try {
    const text = await request.text(); if (text.length > LIMIT) return send({ hata: 'uzun' }, 413);
    const r = read(text, await games(env, request.url)); if (!r) return send({ hata: 'gecersiz' }, 400);
    const at = place(request);
    if (!env.DB) return send(r.sil ? { tamam: true, deneme: true } : { ...sample(r, at), deneme: true });
    const kim = r.no ? await who(r.no) : ''; if (r.sil) { await forget(env.DB, kim); return send({ tamam: true }); }
    const dolu = !!kim && r.puan > 0 && !await save(env.DB, r, kim, at);
    return send({ ...await board(env.DB, r, kim, at), ...(dolu && { dolu }) });
  } catch (e) { console.error(e); return send({ hata: 'sunucu' }, 503); }
}
// Deneme adreslerinde veritabanı bağlı değildir: tabloda yalnızca bakan kişinin kendi turu görünür, uydurma rakip konmaz.
function sample(r, { ulke, sehir }) {
  const part = ad => ({ ad, toplam: r.puan ? 1 : 0, sira: r.puan ? 1 : 0, liste: r.puan && r.no ? [{ sira: 1, yuz: r.yuz, sayi: r.sayi, ulke, puan: r.puan, ben: true }] : [] });
  return { yerler: { dunya: part(''), ...(ulke && { ulke: part(ulke) }), ...(sehir && { sehir: part(sehir) }) }, enIyi: r.no ? r.puan : 0 };
}
