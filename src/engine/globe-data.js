// Dünya Küresi'nin verisi: vektör kareler, şehir adları, sokaklar ve sorular. Hepsi kendi sitemizden iner (public/dunya), dışarıya istek gitmez.
// Dosyaları tools/dunya üretir. Ülke ve şehir adları oyunun dilindedir; köyler ve sokaklar haritadaki adlarıyla yazılır.
const RAD = Math.PI / 180, V = '?v=1', KM = 6371, QUANT = 8192;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// İki nokta arası (km) ve yön (radyan, kuzeyden saat yönünde).
export function far(a, b, c, d) { const p = b * RAD, q = d * RAD, l = (c - a) * RAD, h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin(l / 2) ** 2; return 2 * KM * Math.asin(Math.min(1, Math.sqrt(h))); }
export function heading(a, b, c, d) { const p = b * RAD, q = d * RAD, l = (c - a) * RAD; return Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)); }
export const inside = (R, x, y) => { let c = false; for (const r of R) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };

// ---- kare dosyası: [sayıların uzunluğu][zigzag varint sayılar][satır satır adlar]
export class Ints {
  constructor(buf) { const n = new DataView(buf).getUint32(0, true); this.a = new Uint8Array(buf, 4, n); this.i = 0; const s = new TextDecoder().decode(new Uint8Array(buf, 4 + n)); this.words = s ? s.split('\n') : []; this.w = 0; }
  next() { let v = 0, k = 1, b; do { b = this.a[this.i++]; v += (b & 127) * k; k *= 128; } while (b > 127); return v % 2 ? -(v + 1) / 2 : v / 2; }
  // Çizgiler: her biri boylam, enlem dizisi ve kapladığı yer.
  lines(x0, y0, w, h) { const n = this.next(), out = []; let x = 0, y = 0; for (let i = 0; i < n; i++) { const m = this.next(), p = new Float64Array(m * 2); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let j = 0; j < m; j++) { x += this.next(); y += this.next(); const X = p[j * 2] = x0 + x * w / QUANT, Y = p[j * 2 + 1] = y0 + y * h / QUANT; if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y; } out.push({ p, box: [a, b, c, d] }); } return out; }
}
export function readTile(buf, [k, c, r]) {
  const d = 180 / 2 ** k, x0 = c * d - 180, y0 = r * d - 90, f = new Ints(buf), L = () => f.lines(x0, y0, d, d), T = { box: [x0, y0, x0 + d, y0 + d], water: L(), roads: [L(), L(), L(), L()], borders: [L(), L(), L()], places: [] };
  const nr = f.next(), n = f.next(), R = f.words.slice(0, nr).map(s => s.split('|')); let x = 0, y = 0;
  for (let i = 0; i < n; i++) { x += f.next(); y += f.next(); const v = f.next(), g = R[f.next()]; T.places.push({ name: f.words[nr + i], x: x0 + x * d / QUANT, y: y0 + y * d / QUANT, kind: v & 3, ask: !!(v & 4), pop: v >> 3, cc: g[0], region: g[1] }); }
  T.top = [...T.places].sort((a, b) => a.kind - b.kind || b.pop - a.pop); return T;
}
export function readCity(buf, [x0, y0, w, h]) {
  const f = new Ints(buf), L = () => f.lines(x0, y0, w, h), T = { box: [x0, y0, x0 + w, y0 + h], water: L(), green: L(), plain: Array.from({ length: 7 }, L), streets: [] }, n = f.next();
  for (let i = 0; i < n; i++) { const v = f.next(); T.streets.push({ name: f.words[i], rank: v >> 1, ask: !!(v & 1), lines: L() }); } return T;
}

// ---- sorular. Her soru: { type, name, x, y, cc, region?, city?, lines?, rings? }
export const TYPES = { ulke: { base: 10, time: 45, cap: 0 }, sehir: { base: 15, time: 60, cap: 70 }, koy: { base: 25, time: 90, cap: 6 }, sokak: { base: 25, time: 100, cap: .12 } };
export const PLANS = {
  sampiyona: ['ulke', 'sehir', 'ulke', 'sehir', 'koy', 'sehir', 'sokak', 'koy', 'sehir', 'koy'], ulke: Array(8).fill('ulke'), sehir: Array(8).fill('sehir'), koy: Array(6).fill('koy'), sokak: Array(6).fill('sokak'),
  sure: ['ulke', 'ulke', 'sehir'],   // süreli sürümde bu sıra baştan döner
};
// Oyunun dilinin konuşulduğu ülkeler ve sokakları bulunan şehirleri: üç köyden biri, iki sokaktan biri buradan gelir. Gerisi bütün dünyadır.
export const HOME = { tr: ['TR'], de: ['DE', 'AT', 'CH'], en: ['GB', 'US', 'IE', 'AU', 'CA', 'NZ'], fr: ['FR', 'BE', 'CH', 'CA', 'SN'], es: ['ES', 'MX', 'AR', 'CO', 'PE', 'CL'], it: ['IT'], nl: ['NL', 'BE'], pt: ['BR', 'PT', 'AO', 'MZ'], vi: ['VN'], ja: ['JP'] };
export const TOWNS = {
  tr: ['istanbul', 'ankara', 'izmir', 'antalya', 'bursa'], de: ['hamburg', 'berlin', 'munih', 'koln', 'frankfurt', 'viyana', 'zurih', 'balingen'], en: ['londra', 'newyork', 'washington', 'sanfrancisco', 'sydney', 'dublin', 'edinburgh'], fr: ['paris', 'lyon', 'marsilya', 'bruksel'],
  es: ['madrid', 'barselona', 'meksiko', 'buenosaires', 'sevilla'], it: ['roma', 'milano', 'floransa', 'napoli'], nl: ['amsterdam', 'rotterdam', 'utrecht'], pt: ['lizbon', 'porto', 'rio', 'saopaulo'], vi: ['hanoi', 'hochiminh', 'danang'], ja: ['tokyo', 'kyoto', 'osaka'], '': ['stockholm', 'prag'],
};
const LATIN = /^[\p{Script=Latin}\p{P}\p{Zs}\p{M}\d]+$/u, pick = (a, rnd) => a[Math.min(a.length - 1, rnd() * a.length | 0)];
const unpack = async r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();

export class Atlas {
  constructor(root, lang, get = u => fetch(u)) { this.root = root + 'dunya/'; this.lang = lang; this.get = get; this.tiles = new Map(); this.cities = new Map(); this.busy = 0; this.stamp = 0; }
  async json(n) { const r = await this.get(this.root + n + V); if (!r.ok) throw Error(n + ' ' + r.status); return r.json(); }
  async open() {
    const [lands, towns, index, streets] = await Promise.all([this.json('ulkeler.json'), this.json(`sehir-${this.lang}.json`), this.json('dizin.json'), this.json('sokak.json')]), say = new Intl.DisplayNames(this.lang, { type: 'region' });
    this.lands = lands.map(([cc, x, y, min, ask, R]) => { const rings = R.map(d => { const o = new Float64Array(d.length); let a = 0, b = 0; for (let i = 0; i < d.length; i += 2) { o[i] = (a += d[i]) / 100; o[i + 1] = (b += d[i + 1]) / 100; } return o; }), X = rings.map(r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]); } return [a, b, c, d]; }); return { cc, name: say.of(cc), x, y, min, ask: !!ask, rings, boxes: X }; });
    // Adı denizin üstüne düşen ada ülkelerinde soru yeri kıyıya alınır.
    for (const l of this.lands) if (!inside(l.rings, l.x, l.y)) { let d = 1e9, x = l.x, y = l.y; for (const r of l.rings) for (let i = 0; i < r.length; i += 2) { const k = far(l.x, l.y, r[i], r[i + 1]); if (k < d) { d = k; x = r[i]; y = r[i + 1]; } } l.x = x; l.y = y; }
    this.towns = towns.map(([name, x, y, cc, rank, ask]) => ({ name, x, y, cc, rank, ask: !!ask, kind: 0 })); this.index = index; this.streets = streets; this.name = cc => { try { return say.of(cc); } catch { return cc; } };
    this.leaves = index.yaprak.map(s => s.split('-').map(Number)); this.mids = new Set(index.orta); this.leafAt = new Map(this.leaves.map((a, i) => [a.join('-'), i])); return this;
  }
  // Kare yoksa iner; inene kadar boş döner. Kullanılmayanlar atılır, telefonun belleği dolmasın.
  tile(key) {
    const t = this.tiles.get(key); if (t) { t.used = ++this.stamp; return t.data; } const o = { used: ++this.stamp, data: null }; this.tiles.set(key, o); this.busy++;
    o.wait = this.get(`${this.root}k/${key}.sik${V}`).then(async r => { if (!r.ok) throw Error(key + ' ' + r.status); o.data = readTile(await unpack(r), key.slice(1).split('-').map(Number)); this.fresh = true; return o.data; }).catch(e => { console.warn('harita karesi inmedi', e); o.failed = true; setTimeout(() => this.tiles.delete(key), 4000); return null; }).finally(() => { this.busy--; });
    if (this.tiles.size > 48) { const old = [...this.tiles].filter(([, v]) => v.data && !v.keep).sort((a, b) => a[1].used - b[1].used).slice(0, 12); for (const [k] of old) this.tiles.delete(k); } return null;
  }
  async need(key) { const d = this.tile(key); return d || this.tiles.get(key)?.wait; }
  // Görünen kutunun kareleri. Yapraklar değişik boydadır, ağaçta yukarıdan aşağı aranır.
  seen([a, b, c, d], deep) {
    const out = []; if (!deep) { const s = 11.25; for (let r = Math.max(0, Math.floor((b + 90) / s)); r <= Math.min(15, (d + 90) / s); r++) for (let q = Math.floor((a + 180) / s); q <= (c + 180) / s; q++) { const k = `4-${(q + 32) % 32}-${r}`; if (this.mids.has(k)) out.push('o' + k); } return out; }
    const go = (k, q, r) => { const s = 180 / 2 ** k, x = q * s - 180, y = r * s - 90; if (!(y < d && y + s > b && (x < c && x + s > a || x + 360 < c && x + 360 + s > a || x - 360 < c && x - 360 + s > a))) return; const key = `${k}-${q}-${r}`; if (this.leafAt.has(key)) { out.push('y' + key); return; } if (k < 8) for (let i = 0; i < 4; i++) go(k + 1, q * 2 + i % 2, r * 2 + (i >> 1)); };
    go(0, 0, 0); go(0, 1, 0); return out;
  }
  city(id) { const c = this.cities.get(id); if (c) return c.data; const o = { data: null }; this.cities.set(id, o); o.wait = this.get(`${this.root}s/${id}.sik${V}`).then(async r => { if (!r.ok) throw Error(id + ' ' + r.status); o.data = readCity(await unpack(r), this.streets[id]); this.fresh = true; return o.data; }).catch(e => { console.warn('sokaklar inmedi', e); setTimeout(() => this.cities.delete(id), 4000); return null; }); return null; }
  async needCity(id) { return this.city(id) || this.cities.get(id)?.wait; }
  cityAt(x, y) { for (const [id, [a, b, w, h]] of Object.entries(this.streets)) if (x > a && x < a + w && y > b && y < b + h) return id; return null; }
  // Kutusunun biraz dışına taşan sokağın şehri de bulunur (0,02 derece, yaklaşık iki kilometre).
  cityNear(x, y) { const off = ([a, b, w, h]) => Math.max(a - x, x - a - w, b - y, y - b - h), l = Object.entries(this.streets).map(([id, box]) => [off(box), id]).sort((p, q) => p[0] - q[0])[0]; return l?.[0] < .02 ? l[1] : null; }
  cityName(id) { const [a, b, w, h] = this.streets[id], t = id === 'balingen' ? null : this.towns.filter(t => Math.abs(t.x - a - w / 2) < w * .8 && Math.abs(t.y - b - h / 2) < h * .8).sort((p, q) => p.rank - q.rank)[0]; return t?.name || 'Balingen'; }
  cityLand(id) { const [a, b, w, h] = this.streets[id], x = a + w / 2, y = b + h / 2; return this.landAt(x, y)?.cc || this.towns.map(t => [far(x, y, t.x, t.y), t.cc]).sort((p, q) => p[0] - q[0])[0][1]; }
  landAt(x, y) { return this.lands.find(l => l.boxes.some((b, i) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inside([l.rings[i]], x, y))) || null; }
  ready(t) { return this.index && (t !== 'koy' || this.leaves.length); }

  // Soru seçimi. used: bu turda sorulan adlar. easy: turun başındaki şehirler daha bilinenlerdir.
  async ask(type, used = new Set(), rnd = Math.random, easy = false) {
    for (let tries = 0; tries < 12; tries++) { const q = await this['ask_' + type](rnd, easy); if (q && !used.has(type + q.name)) { used.add(type + q.name); return q; } } throw Error('soru bulunamadı: ' + type);
  }
  async ask_ulke(rnd) { const l = pick(this.lands.filter(l => l.ask), rnd); return { type: 'ulke', name: l.name, x: l.x, y: l.y, cc: l.cc }; }
  async ask_sehir(rnd, easy) { const t = pick(this.towns.filter(t => t.ask && (!easy || t.rank <= 1)), rnd); return { type: 'sehir', name: t.name, x: t.x, y: t.y, cc: t.cc }; }
  // Her ülkenin her köyü sorulabilir: önce ülke, sonra ülkenin köy sayısına göre bir kare, sonra karedeki bir köy seçilir.
  async ask_koy(rnd) {
    const all = this.index.ulke, home = HOME[this.lang].filter(c => all[c]), cc = home.length && rnd() < .34 ? pick(home, rnd) : pick(Object.keys(all).filter(c => this.name(c) !== c && !/^X[A-J]|^XQ|^XO/.test(c)), rnd), L = all[cc]; let sum = 0; for (let i = 1; i < L.length; i += 2) sum += L[i]; let at = rnd() * sum, leaf = L[0]; for (let i = 0; i < L.length; i += 2) { at -= L[i + 1]; if (at <= 0) { leaf = L[i]; break; } }
    const T = await this.need('y' + this.leaves[leaf].join('-')), S = T?.places.filter(p => p.ask && p.cc === cc && LATIN.test(p.name)) || [], V = S.filter(p => p.kind === 2); if (!S.length) return null; const p = pick(V.length ? V : S, rnd); return { type: 'koy', name: p.name, x: p.x, y: p.y, cc, region: p.region };
  }
  async ask_sokak(rnd) {
    const all = Object.keys(this.streets), mine = TOWNS[this.lang].filter(c => all.includes(c)), id = mine.length && rnd() < .5 ? pick(mine, rnd) : pick(this.lang === 'ja' ? all : all.filter(c => !TOWNS.ja.includes(c)), rnd), C = await this.needCity(id), S = C?.streets.filter(s => s.ask && (this.lang === 'ja' || LATIN.test(s.name))) || []; if (!S.length) return null;
    const main = S.filter(s => s.rank <= 4), s = pick(main.length > 12 && rnd() < .6 ? main : S, rnd), [x, y] = midOf(s.lines); return { type: 'sokak', name: s.name, x, y, city: id, cc: this.cityLand(id), lines: s.lines };
  }
  // Meydan okuma bağlantısı: soruların türü ve yeri; adlar açılınca aynı veriden bulunur. Kişiye ait bilgi yoktur.
  pack(list, score) { return list.map(q => { const a = Math.round((q.x + 180) * 1e4), b = Math.round((q.y + 90) * 1e4); return 'uskm'['ulke sehir koy sokak'.split(' ').indexOf(q.type)] + (a * 1800001 + b).toString(36); }).join('.') + '~' + score; }
  async unpack(code) {
    const m = /^([uskm][0-9a-z]{1,9}(?:\.[uskm][0-9a-z]{1,9}){0,11})~(\d{1,4})$/.exec(code); if (!m) return null; const out = [];
    for (const s of m[1].split('.')) {
      const n = parseInt(s.slice(1), 36), x = Math.floor(n / 1800001) / 1e4 - 180, y = n % 1800001 / 1e4 - 90, by = (l, r) => l.map(t => [far(x, y, t.x, t.y), t]).sort((p, q) => p[0] - q[0]).find(([d]) => d < r)?.[1]; let q = null; if (!(x <= 180 && y <= 90)) return null;
      if (s[0] === 'u') { const l = by(this.lands.filter(l => l.ask), 30); q = l && { type: 'ulke', name: l.name, x: l.x, y: l.y, cc: l.cc }; } else if (s[0] === 's') { const t = by(this.towns.filter(t => t.ask), 5); q = t && { type: 'sehir', name: t.name, x: t.x, y: t.y, cc: t.cc }; }
      else if (s[0] === 'k') { const k = this.seen([x - .001, y - .001, x + .001, y + .001], true)[0], T = k && await this.need(k), p = T && by(T.places.filter(p => p.ask), 1); q = p && { type: 'koy', name: p.name, x: p.x, y: p.y, cc: p.cc, region: p.region }; }
      else { const id = this.cityAt(x, y) || this.cityNear(x, y), C = id && await this.needCity(id); let best = .03, hit = null; for (const t of C?.streets || []) if (t.ask) { const d = far(x, y, ...midOf(t.lines)); if (d < best) { best = d; hit = t; } } q = hit && { type: 'sokak', name: hit.name, x, y, city: id, cc: this.cityLand(id), lines: hit.lines }; }
      if (!q) return null; out.push(q);
    }
    return { list: out, score: +m[2] };
  }
}
// Sokağın sorulan noktası: en uzun çizgisinin ortası. Kavşakta kesişen sokaklar bağlantıda bununla ayrılır.
const midOf = L => { const l = [...L].sort((a, b) => b.p.length - a.p.length)[0].p, m = (l.length >> 2) * 2; return [l[m], l[m + 1]]; };
// Noktanın çizgilere uzaklığı (km).
export function toLines(L, x, y) { const k = Math.cos(y * RAD) * 111.2, h = 111.2; let best = 1e9; for (const { p } of L) for (let i = 2; i < p.length; i += 2) { const ax = (p[i - 2] - x) * k, ay = (p[i - 1] - y) * h, bx = (p[i] - x) * k, by = (p[i + 1] - y) * h, dx = bx - ax, dy = by - ay, t = clamp(-(ax * dx + ay * dy) / (dx * dx + dy * dy || 1), 0, 1); best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy)); } return best; }
