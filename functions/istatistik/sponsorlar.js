// Sponsor başvurularını okuma ve silme sayfası. İstatistik sayfasıyla aynı parola.
import { FORM, guard, send } from '../../src/server/giris.js';
import { all, desk, drop, sweep } from '../../src/server/sponsor.js';
import { note } from '../../src/server/istatistik.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env); if (no) return no;
  try { await sweep(env.DB); return send(desk(await all(env.DB)), 200, FORM); } catch (e) { console.error(e); return send(note('Başvurular okunamadı', 'Biraz sonra yeniden dene.'), 500); }
}
export async function onRequestPost({ request, env }) {
  const no = await guard(request, env); if (no) return no;
  if (request.headers.get('origin') !== new URL(request.url).origin) return send(note('İşlem yapılmadı', 'Sayfayı yeniden açıp düğmeye bas.'), 403);
  try { await drop(env.DB, +new URLSearchParams(await request.text()).get('sil')); return new Response(null, { status: 303, headers: { Location: '/istatistik/sponsorlar', 'Cache-Control': 'no-store' } }); }
  catch (e) { console.error(e); return send(note('İşlem yapılamadı', 'Biraz sonra yeniden dene.'), 500); }
}
