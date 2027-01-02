// Oyuncu kartları: takma ad, resim, puan, yıldız ve geçilen bölümler. Yalnızca bu cihazın yerel deposunda durur. Tek istisna: bir büyük izin verirse takma ad çevrimiçi oyunda görünür (docs/cevrimici.md).
// Kart açılmadan cihaza hiçbir şey yazılmaz: o ana kadar kazanılanlar sayfa açık kaldıkça bellekte bekler, kart açılınca ona geçer. Kurallar: docs/oyuncu.md
import { targets, staged } from '../data/hedefler.js'; import { valid, known, read as look, missing, PARTS, WORN, itemId } from '../data/kostum.js';
export const KEY = 'oyuncular', MAX = 6, NAME = 16;
export const FACES = ['robot-merhaba', 'robot-sevinc', 'sincap', 'tilki', 'tavsan', 'kirpi', 'ayi', 'ordek'];
export const OWN = 'robotum';   // kart resmi: oyuncunun tasarladığı robot (resmi src/scripts/robotum.js saklar)
export const PAY = { play: 5, star: 10, first: 20, stage: 30 };   // tur, turdaki her yıldız, ilk kez alınan her yıldız, geçilen her bölüm

// Seviye n için gereken toplam puan: 0, 100, 300, 600, 1000…
export const need = n => 50 * n * (n - 1);
export const levelOf = points => { let n = 1; while (points >= need(n + 1)) n++; return n; };
export const clean = name => [...String(name ?? '').replace(/\s+/g, ' ').trim()].slice(0, NAME).join('').trim();
const count = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
const empty = () => ({ id: '', ad: '', yuz: FACES[0], puan: 0, yildiz: {}, bolum: {}, robot: '', dolap: [], harcanan: 0 });
const table = (o, max) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).map(([k, v]) => [k, Math.min(max, count(v))]));
const card = c => c && typeof c === 'object' && typeof c.id === 'string' && c.id ? { id: c.id, ad: clean(c.ad), yuz: FACES.includes(c.yuz) || c.yuz === OWN && valid(c.robot) ? c.yuz : FACES[0], puan: count(c.puan), yildiz: table(c.yildiz, 3), bolum: table(c.bolum, 10), robot: valid(c.robot), dolap: [...new Set(Array.isArray(c.dolap) ? c.dolap : [])].filter(known), harcanan: Math.min(count(c.harcanan), count(c.puan)), ...((c.acik === true || c.acik === 2) && { acik: c.acik }) } : null;
// Kostüme harcanabilen puan. Seviye ve rozetler toplam puana bakar, alışverişle düşmez.
export const purse = c => c.puan - c.harcanan;
// Son kazanılan puanla (gained) alınabilir hale gelen yeni bir parça var mı? Oyun sonunda yalnızca o zaman söylenir.
export const fresh = (c, gained) => { const can = (left, lv) => WORN.reduce((s, p) => s + PARTS[p].filter(([, cost, at], i) => cost && cost <= left && at <= lv && !c.dolap.includes(itemId(p, i))).length, 0); return can(purse(c), levelOf(c.puan)) > can(purse(c) - gained, levelOf(c.puan - gained)); };

export class Players {
  constructor(store = () => localStorage) { this.store = store; this.guest = empty(); }
  read() { try { const d = JSON.parse(this.store().getItem(KEY)), kartlar = (Array.isArray(d?.kartlar) ? d.kartlar : []).map(card).filter(Boolean).slice(0, MAX); return { kartlar, secili: kartlar.some(c => c.id === d?.secili) ? d.secili : kartlar[0]?.id || '' }; } catch { return { kartlar: [], secili: '' }; } }
  write(d) { try { if (d.kartlar.length) this.store().setItem(KEY, JSON.stringify(d)); else this.store().removeItem(KEY); return true; } catch { return false; } }
  get list() { return this.read().kartlar; }
  get mine() { const d = this.read(); return d.kartlar.find(c => c.id === d.secili) || null; }
  get card() { return this.mine || this.guest; }
  // Yeni kart. Kartsız kazanılanlar ilk açılan karta geçer.
  create(ad, yuz) {
    const d = this.read(); if (d.kartlar.length >= MAX) return null; let n = 1; while (d.kartlar.some(c => c.id === 'k' + n)) n++;
    const c = card({ ...this.guest, id: 'k' + n, ad, yuz }); d.kartlar.push(c); d.secili = c.id; if (!this.write(d)) return null; this.guest = empty(); return c;
  }
  choose(id) { const d = this.read(); if (!d.kartlar.some(c => c.id === id)) return false; d.secili = id; return this.write(d); }
  edit(id, ad, yuz) { const d = this.read(), c = d.kartlar.find(c => c.id === id); if (!c) return false; const was = c.ad; c.ad = clean(ad) || c.ad; if (c.ad !== was) delete c.acik; if (FACES.includes(yuz) || yuz === OWN && c.robot) c.yuz = yuz; return this.write(d); }
  // Bir büyüğün izni: takma ad çevrimiçi oyunda öbür oyunculara görünsün. İzin o ad içindir, ad değişirse yeniden sorulur.
  // on: true yalnızca Robot Konvoyu alanı, 2 bütün online oyunlar için verilen izindir.
  reveal(id, on) { const d = this.read(), c = d.kartlar.find(c => c.id === id); if (!c) return false; if (on) c.acik = on === 2 ? 2 : true; else delete c.acik; return this.write(d); }
  // Robotu giydirir; alınmamış parçaların puanını düşer. Puan ya da seviye yetmezse, kart yoksa hiçbir şey değişmez ve false döner.
  dress(id, code) {
    const d = this.read(), c = d.kartlar.find(c => c.id === id); if (!c) return false; const buy = missing(look(code), c.dolap); if (buy.cost > purse(c) || buy.level > levelOf(c.puan)) return false;
    c.dolap.push(...buy.ids); c.harcanan += buy.cost; c.robot = valid(code); if (c.robot) c.yuz = OWN; else if (c.yuz === OWN) c.yuz = FACES[0]; return this.write(d);
  }
  remove(id) { const d = this.read(); d.kartlar = d.kartlar.filter(c => c.id !== id); if (d.secili === id) d.secili = d.kartlar[0]?.id || ''; return this.write(d); }
  // Sıradaki bölüm: { no, goal }. Bölümü olmayan oyunda ya da hepsi geçilince null.
  next(id, mode, stars) { if (!stars || !staged(id, mode)) return null; const no = (this.card.bolum[`${id}-${mode}`] || 0) + 1, goal = targets(stars)[no - 1]; return goal ? { no, goal } : null; }
  // Biten tur. Döner: kazanılan puan, geçilen son bölüm (0: yok), sıradaki bölüm, seviye atladıysa yeni seviye.
  finish(id, mode, score, stars) {
    if (!stars || !(score > 0)) return null; const d = this.read(), c = d.kartlar.find(c => c.id === d.secili) || this.guest, key = [id, mode].filter(Boolean).join('-'), was = levelOf(c.puan);
    const n = stars.filter(v => score >= v).length, fresh = Math.max(0, n - (c.yildiz[key] || 0)); c.yildiz[key] = Math.max(n, c.yildiz[key] || 0);
    let passed = 0, stages = 0; if (staged(id, mode)) { const got = targets(stars).filter(v => score >= v).length, old = c.bolum[key] || 0; if (got > old) { passed = got; stages = got - old; c.bolum[key] = got; } }
    const points = PAY.play + n * PAY.star + fresh * PAY.first + stages * PAY.stage; c.puan += points; const level = levelOf(c.puan), saved = c !== this.guest && this.write(d);
    return { points, passed, next: this.next(id, mode, stars), level: level > was ? level : 0, saved };
  }
}
export const players = new Players();

// Rozetler: ilerleme karttaki kayıttan hesaplanır, ayrıca saklanmaz. Süresi ve gün serisi yoktur.
export function badges(c) {
  const games = new Set(Object.keys(c.yildiz).map(k => k.split('-')[0])).size, stars = Object.values(c.yildiz), sum = stars.reduce((a, b) => a + b, 0), stages = Object.values(c.bolum);
  return [['ilk', games, 1], ['bes', games, 5], ['yirmi', games, 20], ['yildiz', sum, 10], ['cok', sum, 60], ['uc', stars.filter(v => v === 3).length, 1], ['bolum', stages.reduce((a, b) => a + b, 0), 10], ['son', stages.filter(v => v === 10).length, 1]].map(([id, now, goal]) => ({ id, now: Math.min(now, goal), goal, done: now >= goal }));
}
