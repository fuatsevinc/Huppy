// Yorumları okuma, yayınlama ve silme sayfası. İstatistik sayfasıyla aynı parola.
import { games } from '../../src/server/sayac.js';
import { FORM, guard, send } from '../../src/server/giris.js';
import { decide, live, sweep, waiting } from '../../src/server/yorum.js';
import { note } from '../../src/server/istatistik.js';
import { desk } from '../../src/server/yorumlar.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env); if (no) return no;
  try { await sweep(env.DB); return send(desk({ wait: await waiting(env.DB), shown: await live(env.DB), known: await games(env, request.url) }), 200, FORM); }
  catch (e) { console.error(e); return send(note('Yorumlar okunamadı', 'Biraz sonra yeniden dene.'), 500); }
}
export async function onRequestPost({ request, env }) {
  const no = await guard(request, env); if (no) return no;
  // Tarayıcı parolayı kendiliğinden ekler; başka siteden gönderilen form bu yüzden reddedilir.
  if (request.headers.get('origin') !== new URL(request.url).origin) return send(note('İşlem yapılmadı', 'Sayfayı yeniden açıp düğmeye bas.'), 403);
  try { const f = new URLSearchParams(await request.text()); await decide(env.DB, f.get('is'), +f.get('id')); return new Response(null, { status: 303, headers: { Location: '/istatistik/yorumlar', 'Cache-Control': 'no-store' } }); }
  catch (e) { console.error(e); return send(note('İşlem yapılamadı', 'Biraz sonra yeniden dene.'), 500); }
}
