// Onay bekleyen resim ve videolar; yalnızca istatistik parolasıyla açılır.
import { guard } from '../../src/server/giris.js';
import { serve } from '../../src/server/medya.js';

export async function onRequestGet({ request, env }) {
  const no = await guard(request, env); if (no) return no;
  try { return await serve(env.DB, request, false); } catch (e) { console.error(e); return new Response(null, { status: 503 }); }
}
