// Oyun sayacı: tarayıcıdan gelen tek iletiyi günün toplamına ekler. IP adresi, tarayıcı türü ve çerez saklanmaz.
import { add, day, device, games, open, read, robot, visit } from '../../src/server/sayac.js';
import { sweep as offers } from '../../src/server/sponsor.js';
import { sweep as comments } from '../../src/server/yorum.js';
import { sweep as records } from '../../src/server/rekor.js';

// Günün ilk sayfa açılışı, gizlilik metninde süresi yazan eski başvuruları ve bakılmayan yorumları siler, eski rekorların cihazla bağını koparır.
const done = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
export async function onRequestPost({ request, env }) {
  const h = request.headers, ua = h.get('user-agent') || '';
  if (!env.DB || h.get('sec-gpc') === '1' || h.get('dnt') === '1' || robot(ua)) return done();   // izlenmek istemeyen sayılmaz
  if (h.get('origin') !== new URL(request.url).origin || +h.get('content-length') > 300) return done();
  try { const r = read((await request.text()).slice(0, 300), await games(env, request.url)); if (r?.sayfa && await open(env.DB, day())) { await offers(env.DB); await comments(env.DB); await records(env.DB); } if (r?.oyun) await add(env.DB, { ...r, gun: day(), cihaz: device(ua, r.tv) }); if (r?.kaynak) await visit(env.DB, { ...r, gun: day() }); }
  catch (e) { console.error(e); }   // günlük sınır dolduysa da oyuncu bir şey görmez
  return done();
}
