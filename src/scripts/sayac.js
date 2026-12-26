// Oyun sayacı: hangi oyun kaç tur, kaç saniye oynandı. Çerez, kimlik ve cihaz bilgisi okunmaz; gönderilenlerin hepsi aşağıdaki flush ile kaynak.js içindeki arrive ve tag'dedir.
// Karşılığı: functions/api/sayac.js. Gizlilik metni: src/i18n/diller/ içinde "privacy".
import { visit } from './kaynak.js';
import { played } from './hatirla.js';

export const MIN_ROUND = 5;   // Bundan kısa süren tur sayılmaz: yanlışlıkla açılan oyun popüler görünmesin

export class Counter {
  constructor(post, began = () => {}) { this.post = post; this.began = began; this.id = ''; this.clear(); }
  clear() { this.plays = 0; this.seconds = 0; }
  // Yeni tur. Oyun değiştiyse önce eskisi gönderilir.
  start(id, how) { if (id !== this.id) this.flush(); this.id = id; this.how = how; this.round = 0; }
  // Yalnızca gerçekten oynanan süre eklenir; menü, geri sayım ve bekleme sayılmaz.
  add(dt) {
    if (!(dt > 0)) return; const was = this.round; this.round += dt;
    if (was >= MIN_ROUND) this.seconds += dt; else if (this.round >= MIN_ROUND) { this.plays++; this.seconds += this.round; this.began(); }
  }
  flush() { const s = Math.round(this.seconds); if (this.plays || s) this.post({ oyun: this.id, tur: this.plays, saniye: s, ...this.how }); this.clear(); }
}

// Yalnızca yayındaki sitede ve deneme adreslerinde sayar; geliştirme, test ve telefon uygulaması (PUBLIC_UYGULAMA) saymaz.
export const counts = host => host === 'huppio.com' || host === 'huppio.pages.dev' || host.endsWith('.huppio.pages.dev');
const live = !import.meta.env?.PUBLIC_UYGULAMA && typeof location === 'object' && counts(location.hostname);
export const send = data => { if (live) try { navigator.sendBeacon('/api/sayac', JSON.stringify(data)); } catch { /* sayılamadı, oyun sürer */ } };
export const counter = new Counter(data => { send(visit.tag(data)); played(data); }, () => visit.began());
