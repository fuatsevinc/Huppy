// Yayındaki yorumun resmi ya da videosu. Onaylanmamış, bildirilmiş ve silinmiş olanlar 404 verir.
import { serve } from '../../src/server/medya.js';

export async function onRequestGet({ request, env }) {
  if (!env.DB) return new Response(null, { status: 404 });
  try { return await serve(env.DB, request, true); } catch (e) { console.error(e); return new Response(null, { status: 503 }); }
}
