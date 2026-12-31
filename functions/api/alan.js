// Çevrimiçi oyun alanına giriş. Bağlantıyı oda sunucusuna (cevrimici/oda.js) geçirir; oyuncunun IP adresi ve tarayıcı bilgisi aktarılmaz.
// Oda bağlı değilse (deneme adresi, kurulum yapılmamış site) 503 döner ve oyun aynı alanı cihazda robotlarla kurar.
export async function onRequestGet({ request, env }) {
  const h = request.headers, no = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  if (h.get('upgrade') !== 'websocket') return no(426);
  if (h.get('origin') !== new URL(request.url).origin) return no(403);
  if (!env.ALAN) return no(503);
  // Paylaşılan bağlantıyla gelen, tanıdığının odasını (oda) ve yanını (yan) ister. Ortak alanda (alan), online yarışta (yaris) ve bire bir maçta (esles) oyunun kimliği de geçer. Başka hiçbir şey geçmez.
  const q = new URL(request.url).searchParams, game = k => /^[a-z]{2,12}$/.exec(q.get(k) || ''), alan = game('alan'), yaris = game('yaris'), esles = !yaris && game('esles'), oda = (esles ? /^[1-9]\d?$/ : /^[1-8]$/).exec(q.get('oda') || ''), yan = oda && !yaris && !esles && /^\d{1,2}$/.exec(q.get('yan') || '');
  const to = new URLSearchParams({ ...(alan && !yaris && !esles && { alan: alan[0] }), ...(yaris && { yaris: yaris[0] }), ...(esles && { esles: esles[0] }), ...(oda && { oda: oda[0] }), ...(yan && { yan: yan[0] }) }).toString();
  try { return await env.ALAN.fetch(`https://oda/${to && '?' + to}`, { headers: { Upgrade: 'websocket' } }); } catch (e) { console.error(e); return no(503); }
}
