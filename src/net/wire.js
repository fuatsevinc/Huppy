// Alandaki iletiler. Sunucudan oyuncuya ikili ileti gider: saniyede 15 kez, yalnızca oyuncunun çevresindekiler.
// Oyuncudan sunucuya giden her şey: [1, yön] (robotun döneceği açı), [3, yön] (o yöne turboyla), [2] (dur) bir büyük izin verdiyse [4, takma ad] ve oyuncu robotunu tasarladıysa [5, altı karakterlik tasarım kodu]. Başka hiçbir bilgi gönderilmez.
// Site ile sunucu aynı anda yenilenmez, eski sayfa da açık kalabilir. Bu yüzden eskisinin bilmediği bilgi iletinin sonuna ya da boş bitlere yazılır; turbo ve ad ancak sunucu [3] iletisiyle bildiğini söyleyince gönderilir.
import { valid } from '../data/kostum.js';
import { SEATS, SIZE, VIEW, WARN } from './field.js';
const K = 65535 / SIZE, A = 65535 / (Math.PI * 2), TOP = 5;

export const say = (a, turbo = false) => { if (a == null) return new Uint8Array([2]); const v = Math.round((a + Math.PI) * A) & 65535; return new Uint8Array([turbo ? 3 : 1, v >> 8, v & 255]); };
export function hear(b) { if (b?.length === 3 && (b[0] === 1 || b[0] === 3)) return { a: (b[1] << 8 | b[2]) / A - Math.PI, turbo: b[0] === 3 }; if (b?.length === 1 && b[0] === 2) return { a: null, turbo: false }; return null; }

// Takma ad: boş ad, adı geri alır.
const WORDS = new TextEncoder(), READ = new TextDecoder();
export const NAMED = 65;   // ad iletisinin en çok uzunluğu
export const call = name => new Uint8Array([4, ...WORDS.encode(name || '').slice(0, NAMED - 1)]);
export const called = b => b?.length >= 1 && b.length <= NAMED && b[0] === 4 ? READ.decode(b.slice(1)) : null;
// Odadaki bütün adlar: [4, kaç kişi, (numara, uzunluk, ad)…]
export const names = all => { const w = new Pen(256).u8(4).u8(all.size); for (const [id, name] of all) { const b = WORDS.encode(name).slice(0, NAMED - 1); w.u8(id).u8(b.length).raw(b); } return w.end(); };

// Robot tasarımı (src/data/kostum.js): boş kod, bildiğimiz maskottur. Geçersiz kod boş sayılır. İnsan ve hayvan karakterin kodu dokuz karakterdir; onu bilmeyen sunucuya (who: false) yalnızca kıyafeti gider.
export const wear = (code, who = true) => new Uint8Array([5, ...WORDS.encode(valid(who ? code : String(code || '').slice(0, 6)))]);
export const worn = b => b?.[0] === 5 && (b.length === 1 || b.length === 7 || b.length === 10) ? valid(READ.decode(b.slice(1))) : null;
// Odadaki bütün tasarımlar: [5, kaç kişi, (numara, altı karakter)…, kaç karakter, (numara, üç karakter)…]. Sondaki bölümü eski sayfa okumaz, robotu giyinik görür.
export const looks = all => { const w = new Pen(256).u8(5).u8(all.size); for (const [id, code] of all) w.u8(id).raw(WORDS.encode(code.slice(0, 6))); const who = [...all].filter(([, c]) => c.length > 6); w.u8(who.length); for (const [id, code] of who) w.u8(id).raw(WORDS.encode(code.slice(6))); return w.end(); };

export class Pen { constructor(n = 1024) { this.b = new Uint8Array(n); this.i = 0; } room(n) { if (this.i + n > this.b.length) { const b = new Uint8Array(Math.max(this.b.length * 2, this.i + n)); b.set(this.b); this.b = b; } } u8(v) { this.room(1); this.b[this.i++] = v; return this; } u16(v) { this.room(2); this.b[this.i++] = v >> 8 & 255; this.b[this.i++] = v & 255; return this; } raw(b) { this.room(b.length); this.b.set(b, this.i); this.i += b.length; return this; } end() { return this.b.slice(0, this.i); } }
export class Eye { constructor(b) { this.b = b; this.i = 0; } u8() { if (this.i >= this.b.length) throw new RangeError('ileti kısa'); return this.b[this.i++]; } u16() { return this.u8() << 8 | this.u8(); } }
const xy = (w, p) => w.u16(Math.round(p.x * K)).u16(Math.round(p.y * K));

const foods = (w, l) => { w.u16(l.length); for (const f of l) xy(w.u16(f.id), f).u8(f.c | (f.v > 1 ? 8 : 0) | (f.ride || 0) << 4); return w; };
// Bir konvoy: numara, durum (1 robot, 2 çarptı, 4 korunuyor ya da uyuyor, 8 turboda, 16 ve 32 bineği, 64 bineği bitiyor), uzunluk, yön, yer, görünen robotlar.
const convoy = p => { const w = new Pen(300), c = p.state === 'yuru' ? p.cars || [] : []; xy(w.u8(p.id).u8((p.bot ? 1 : 0) | (p.state === 'carpti' ? 2 : 0) | (p.safe > 0 || p.still > 5 ? 4 : 0) | (p.turbo && (p.n > 0 || p.ride === 2) && p.v > 0 ? 8 : 0) | (p.ride || 0) << 4 | (p.ride && p.left < WARN ? 64 : 0)).u16(p.n).u16(Math.round((p.ang + Math.PI) * A)), p).u8(c.length); for (const q of c) xy(w, q); return w.end(); };
const seen = (me, p) => { const near = q => Math.abs(q.x - me.x) < VIEW && Math.abs(q.y - me.y) < VIEW; return p === me || near(p) || p.state === 'yuru' && (p.cars || []).some(near); };

// Alana giren oyuncuya önce sunucunun ne bildiği ve hangi oda olduğu söylenir; oda numarası paylaşılan bağlantıya yazılır.
// KIND: alanın türü. Ova büyüyünce değişti: eski sunucuya bağlanan yeni sayfa bunu görüp alanı cihazda kurar.
export const KIND = 7, rules = (room = 0) => new Uint8Array([3, KIND, room]);
// Sonra gelen ileti: kendi numarası ve bütün küçük robotlar.
export function hello(field, id) { return foods(new Pen(4096).u8(1).u8(id), [...field.food.values()]).end(); }
// Her adımda bir kez çağrılır; dönen işlev her oyuncunun iletisini kurar.
export function pack(field) {
  const all = field.players, order = field.order(), rank = new Map(order.map((p, i) => [p.id, i + 1])), one = new Map(all.map(p => [p.id, convoy(p)])), add = field.news.filter(n => n.add && field.food.has(n.add.id)).map(n => n.add), del = field.news.filter(n => n.del);
  const w = foods(new Pen(2048), add).u16(del.length); for (const d of del) w.u16(d.del);
  w.u8(field.people).u8(all.length); for (const p of order.slice(0, TOP)) w.u8(p.id).u8(p.bot ? 1 : 0).u16(p.n); for (let i = order.length; i < TOP; i++) w.u8(255).u8(0).u16(0);
  w.u8(all.length); for (const p of all) w.u8(p.id).u8(p.bot ? 1 : 0).u8(p.x / SIZE * 255).u8(p.y / SIZE * 255); const shared = w.end(), ms = Math.round(field.time * 1000) & 65535;
  return id => { const me = field.seats[id]; if (!me) return null; const near = all.filter(p => seen(me, p)); const q = new Pen(4096).u8(2).u16(ms).u16(me.got).u8(me.falls || 0).u8(rank.get(id)).raw(shared).u8(near.length); for (const p of near) q.raw(one.get(p.id)); return q.end(); };
}
export function unpack(b) {
  const r = new Eye(b), kind = r.u8(), at = () => ({ x: r.u16() / K, y: r.u16() / K }), list = () => Array.from({ length: r.u16() }, () => { const id = r.u16(); const p = at(), c = r.u8(); return { id, ...p, c: c & 7, v: c & 8 ? 2 : 1, ride: c >> 4 & 3 }; });
  if (kind === 1) return { kind: 'hello', id: r.u8(), food: list() }; if (kind === 3) { const v = r.u8(); return { kind: 'rules', turbo: v > 0, v, room: r.u8() }; } if (kind === 4) return { kind: 'names', names: new Map(Array.from({ length: r.u8() }, () => [r.u8(), READ.decode(new Uint8Array(Array.from({ length: r.u8() }, () => r.u8())))])) }; if (kind === 5) { const text = n => READ.decode(new Uint8Array(Array.from({ length: n }, () => r.u8()))), all = new Map(Array.from({ length: r.u8() }, () => [r.u8(), text(6)])); if (r.i < b.length) for (let n = r.u8(); n--;) { const id = r.u8(), c = text(3); if (all.has(id)) all.set(id, all.get(id) + c); } return { kind: 'looks', looks: new Map([...all].map(([id, c]) => [id, valid(c)])) }; } if (kind !== 2) return null;
  const o = { kind: 'step', ms: r.u16(), got: r.u16(), falls: r.u8(), rank: r.u8(), add: list(), del: Array.from({ length: r.u16() }, () => r.u16()), people: r.u8(), total: r.u8(), top: [], map: [], near: [] };
  for (let i = 0; i < TOP; i++) { const t = { id: r.u8(), bot: r.u8() === 1, n: r.u16() }; if (t.id < SEATS) o.top.push(t); } for (let n = r.u8(); n--;) o.map.push({ id: r.u8(), bot: r.u8() === 1, x: r.u8() / 255 * SIZE, y: r.u8() / 255 * SIZE });
  for (let n = r.u8(); n--;) { const id = r.u8(), f = r.u8(), p = { id, bot: !!(f & 1), down: !!(f & 2), soft: !!(f & 4), turbo: !!(f & 8), ride: f >> 4 & 3, ends: !!(f & 64), n: r.u16(), ang: r.u16() / A - Math.PI, ...at(), cars: [] }; for (let k = r.u8(); k--;) p.cars.push(at()); o.near.push(p); } return o;
}
