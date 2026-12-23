// Ziyaretçi hangi bağlantıdan geldi? Cihazda bir şey saklanmaz: ad, sayfadan sayfaya yalnızca adresin sonunda taşınır.
// ?k=tiktok ilk geliş, ?k=tiktok.2 sitede geziyor, ?k=tiktok.3 bir oyuna başladı. Böylece bir geliş ve ilk oyunu bir kez sayılır.
import { SOURCES } from '../data/kaynaklar.js';

export function parse(search) {
  const m = /^([a-z-]+)(?:\.([23]))?$/.exec(new URLSearchParams(search).get('k') || '');
  return m && Object.hasOwn(SOURCES, m[1]) ? { id: m[1], step: +m[2] || 1 } : null;
}
export class Visit {
  constructor(search, show = () => {}) { this.from = parse(search); this.show = show; this.fresh = false; }
  move(step) { this.from.step = step; this.show(this); }
  // Sayfaya bağlantıdan ilk geliş: gönderilecek ileti. Sitede gezerken ya da sayfa yenilenince boş döner.
  arrive() { if (this.from?.step !== 1) return null; this.move(2); return { kaynak: this.from.id, acilis: true }; }
  // Bu gelişte ilk kez bir tur sayıldı.
  began() { if (this.from && this.from.step < 3) { this.fresh = true; this.move(3); } }
  tag(data) { if (!this.from) return data; const basladi = this.fresh; this.fresh = false; return { ...data, kaynak: this.from.id, basladi }; }
  // Sitenin kendi bağlantılarına kaynağı ekler, başka adreslere dokunmaz.
  carry(href, origin) {
    if (!this.from) return href; const u = new URL(href); if (u.origin !== origin || !/^https?:$/.test(u.protocol)) return href;
    u.searchParams.set('k', `${this.from.id}.${Math.max(2, this.from.step)}`); return u.href;
  }
}
const page = typeof location === 'object' && typeof history === 'object';
export const visit = new Visit(page ? location.search : '', v => history.replaceState(history.state, '', v.carry(location.href, location.origin)));
export const carry = href => page ? visit.carry(href, location.origin) : href;
