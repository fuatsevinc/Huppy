// Oyuncunun favori yaptığı ve en çok oynadığı oyunlar. Yalnızca bu cihazın yerel deposunda durur, hiçbir yere gönderilmez.
// Favori ancak düğmesine basınca, oynama süresi ancak "Evet, hatırla" deyince yazılır; öncesinde cihaza hiçbir şey yazılmaz (§ 25 TDDDG: ek işlev ancak istenince saklanabilir). Gerekçe: docs/yayin-ve-reklam.md
export const KEY = 'oyunlarim', PINS = 'favorilerim';
const HALF = 30, DAY = 864e5;   // Eski oyunun payı 30 günde yarıya iner: favori, bugün sevilen oyundur

export class Memory {
  constructor(store = () => localStorage, day = () => Math.floor(Date.now() / DAY)) { this.store = store; this.day = day; this.pending = []; }
  // { oyun: [saniye, gün] }. Oyuncu istemediyse ya da depo kapalıysa null.
  read() {
    try {
      const all = JSON.parse(this.store().getItem(KEY)); if (!all || typeof all !== 'object' || Array.isArray(all)) return null;
      return Object.fromEntries(Object.entries(all).filter(([, v]) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)));
    } catch { return null; }
  }
  write(all) { try { this.store().setItem(KEY, JSON.stringify(all)); return true; } catch { return false; } }
  weight([seconds, day]) { return seconds * .5 ** (Math.max(0, this.day() - day) / HALF); }
  get on() { return !!this.read(); }
  // Oynanan süre. Hatırlama kapalıyken yalnızca bu sayfa açık kaldıkça bellekte bekler; true: oyuncuya sorulabilir.
  add(id, seconds) {
    if (!(seconds > 0)) return false; const all = this.read(); if (!all) { this.pending.push([id, seconds]); return true; }
    all[id] = [Math.round((Object.hasOwn(all, id) ? this.weight(all[id]) : 0) + seconds), this.day()]; this.write(all); return false;
  }
  start() { if (!this.on && !this.write({})) return false; for (const p of this.pending.splice(0)) this.add(...p); return true; }
  // "Favori oyunum yap" ile seçilenler, en son seçilen başta. Seçmek oynama süresini hatırlatmaya başlatmaz.
  pins() { try { const list = JSON.parse(this.store().getItem(PINS)); return Array.isArray(list) ? list.filter(id => typeof id === 'string') : []; } catch { return []; } }
  pin(id, on) {
    const list = this.pins().filter(x => x !== id); if (on) list.unshift(id);
    try { if (list.length) this.store().setItem(PINS, JSON.stringify(list)); else this.store().removeItem(PINS); return true; } catch { return false; }
  }
  forget() { this.pending = []; try { this.store().removeItem(KEY); this.store().removeItem(PINS); } catch { /* depo kapalı, zaten bir şey yok */ } }
  // Önce seçilen favoriler, sonra en çok oynananlar.
  top(n = Infinity) { const all = this.read() || {}; const most = Object.keys(all).sort((a, b) => this.weight(all[b]) - this.weight(all[a])); return [...new Set([...this.pins(), ...most])].slice(0, n); }
}
export const memory = new Memory();
export const played = ({ oyun, saniye }) => { if (memory.add(oyun, saniye)) dispatchEvent(new Event('huppio-oynandi')); };
