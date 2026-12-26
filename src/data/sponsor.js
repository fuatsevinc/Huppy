// Sponsor başvurusunun kuralları. Hem form (sponsorlar.astro) hem sunucu (functions/api/sponsor.js) aynısını kullanır.
import { clean } from './yorum.js';
export const MAX = { marka: 80, site: 200, ad: 80, eposta: 120, metin: 1000 };
export const MAIL = /^[^\s@<>"',;:?&]+@[^\s@<>"',;:?&]+\.[^\s@<>"',;:?&]{2,}$/;

// Adres 'marka.com' diye de yazılabilir. Yalnızca http(s) adresi kabul edilir; değilse ''.
export function address(s) { try { const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') && !u.username ? u.href : ''; } catch { return ''; } }
// Uygun başvuru ya da null. İleti (metin) boş kalabilir, ötekiler zorunludur.
export function application(d) {
  if (!d || typeof d !== 'object') return null; const r = {};
  for (const [k, max] of Object.entries(MAX)) { if (typeof d[k] !== 'string') return null; r[k] = clean(d[k]); if ([...r[k]].length > max) return null; }
  r.site = address(r.site); return r.marka && r.ad && r.site && r.site.length <= MAX.site * 3 && MAIL.test(r.eposta) ? r : null;
}
