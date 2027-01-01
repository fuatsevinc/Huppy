// Oyunların sitedeki sırası (Fuat, 2027-01-01): yeni, tutan ve çok oyunculu oyunlar hep önde, birer birer karışık.
// Tutanlar: site Cloudflare'de derlenirken yayındaki siteden okunan en çok oynananlar, sonra bizim seçimimiz (FEATURED).
// Yerelde ve testlerde istek atılmaz.
import { SITE } from '../config/site.js';
import { FEATURED } from './catalog.js';
import { fresh } from './yeni.js';
import { online } from './online.js';

const EACH = 12;   // her kümeden en çok bu kadar oyun öne karışır; kalan popülerler arkalarından, ötekiler kendi sırasıyla gelir
export function order(games, popular) {
  const hits = [...new Set([...popular, ...FEATURED])].map(id => games.find(g => g.id === id)).filter(Boolean), multi = online([...new Set([...hits, ...games])]);
  // Yenilerden önce online, sonra tutan başa: ana sayfadaki en büyük kare onundur.
  const might = g => multi.includes(g) ? 2 : hits.includes(g) ? 1 : 0, news = fresh(games).sort((a, b) => might(b) - might(a));
  const left = [news, hits, multi].map(l => l.slice(0, EACH)), out = new Set();
  while (left.some(l => l.length)) for (const l of left) { let g; do g = l.shift(); while (g && out.has(g)); if (g) out.add(g); }
  return [...new Set([...out, ...hits, ...games])];
}

async function load() {
  if (!process.env.CF_PAGES) return [];
  try { const r = await fetch(`${SITE.url}/api/populer`, { signal: AbortSignal.timeout(8000) }), ids = r.ok ? await r.json() : []; return Array.isArray(ids) ? ids : []; }
  catch (e) { console.warn('Popüler oyunlar okunamadı, sıra değişmedi:', e.message); return []; }
}
let once; export const popular = () => once ??= load();
