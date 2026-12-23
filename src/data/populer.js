// Ana sayfanın sırası. Site Cloudflare'de derlenirken yayındaki siteden en çok oynananlar okunur; yeterli veri yoksa bizim seçimimiz (FEATURED) kalır.
// Yerelde ve testlerde istek atılmaz.
import { SITE } from '../config/site.js';
import { FEATURED } from './catalog.js';

// Popülerler öne geçer, ötekiler kendi sırasıyla arkadan gelir.
export const order = (games, popular) => { const at = g => { const i = popular.indexOf(g.id); return i < 0 ? popular.length : i; }; return games.toSorted((a, b) => at(a) - at(b)); };
export const front = (games, popular) => [...new Set([...popular, ...FEATURED])].map(id => games.find(g => g.id === id)).filter(Boolean).slice(0, FEATURED.length);

async function load() {
  if (!process.env.CF_PAGES) return [];
  try { const r = await fetch(`${SITE.url}/api/populer`, { signal: AbortSignal.timeout(8000) }), ids = r.ok ? await r.json() : []; return Array.isArray(ids) ? ids : []; }
  catch (e) { console.warn('Popüler oyunlar okunamadı, sıra değişmedi:', e.message); return []; }
}
let once; export const popular = () => once ??= load();
