// Haritada bul: adı yazan ülke ya da şehir haritada bulunur. Haritada yalnızca seçenek olan ülkelerin sınırı çizilir;
// sınırı tartışmalı ülkeler ne sorulur ne de çizilir. Harita verisi atlas-data.js içindedir, dışarıya istek gitmez.
import { COUNTRIES, LAND } from './atlas-data.js';
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .6, ROUNDS = 12;
// Bölgeler: batı, güney, doğu, kuzey.
export const VIEWS = { dunya: [-165, -50, 178, 72], avrupa: [-11, 35, 44, 70], asya: [27, -11, 148, 55], afrika: [-19, -36, 52, 38], amerika: [-128, -55, -34, 60] };
// Şehirler: boylam, enlem. Adlar dil dosyalarında bu sırayla durur.
export const CITIES = {
  istanbul: [29, 41], londra: [-.1, 51.5], paris: [2.3, 48.9], berlin: [13.4, 52.5], roma: [12.5, 41.9], madrid: [-3.7, 40.4], atina: [23.7, 38], stockholm: [18.1, 59.3], varsova: [21, 52.2], lizbon: [-9.1, 38.7], moskova: [37.6, 55.8], viyana: [16.4, 48.2],
  tokyo: [139.7, 35.7], pekin: [116.4, 39.9], delhi: [77.2, 28.6], bangkok: [100.5, 13.8], cakarta: [106.8, -6.2], riyad: [46.7, 24.7], seul: [127, 37.6], tahran: [51.4, 35.7], manila: [121, 14.6], hanoi: [105.8, 21],
  kahire: [31.2, 30], nairobi: [36.8, -1.3], lagos: [3.4, 6.5], capetown: [18.4, -33.9], cezayir: [3.1, 36.8], dakar: [-17.4, 14.7], addis: [38.7, 9],
  newyork: [-74, 40.7], losangeles: [-118.2, 34.1], meksiko: [-99.1, 19.4], rio: [-43.2, -22.9], buenosaires: [-58.4, -34.6], lima: [-77, -12], bogota: [-74.1, 4.7], havana: [-82.4, 23.1], toronto: [-79.4, 43.7], santiago: [-70.7, -33.4],
};
const EUROPE = ['TR', 'DE', 'FR', 'ES', 'IT', 'GB', 'PL', 'SE', 'NO', 'FI'], city = (...n) => n;
// pools: bölgede sorulabilenler. ask: turların bölgeleri. n: seçenek sayısı.
export const RULES = {
  kolay: { n: 4, ask: ['dunya', 'avrupa', 'dunya', 'asya', 'amerika', 'avrupa', 'afrika', 'dunya', 'avrupa', 'asya', 'amerika', 'afrika'], pools: { dunya: ['US', 'CA', 'BR', 'AU', 'AR', 'KZ', 'DZ', 'SA', 'ZA', 'MX', 'MN'], avrupa: EUROPE, asya: ['TR', 'SA', 'IR', 'KZ', 'MN', 'JP', 'ID', 'TH'], amerika: ['US', 'CA', 'MX', 'BR', 'AR', 'PE', 'CO', 'CL'], afrika: ['EG', 'DZ', 'ZA', 'MG', 'NG', 'KE', 'LY'] } },
  zor: { n: 6, ask: ['avrupa', 'afrika', 'amerika', 'asya', 'avrupa', 'afrika', 'amerika', 'asya', 'avrupa', 'afrika', 'amerika', 'asya'], pools: { avrupa: [...EUROPE, 'RO', 'GR', 'PT', 'IE', 'AT', 'HU', 'BG', 'CZ'], afrika: ['EG', 'DZ', 'LY', 'ZA', 'MG', 'NG', 'KE', 'TZ', 'AO', 'ML', 'NE', 'TD', 'NA', 'ZM', 'MZ', 'BW'], amerika: ['US', 'CA', 'MX', 'CU', 'BR', 'AR', 'CL', 'PE', 'CO', 'BO', 'PY', 'UY', 'EC'], asya: ['TR', 'SA', 'IR', 'KZ', 'MN', 'TH', 'VN', 'ID', 'JP', 'PH', 'UZ', 'AF', 'YE'] } },
  usta: { n: 6, cities: true, ask: ['avrupa', 'amerika', 'asya', 'afrika', 'avrupa', 'amerika', 'asya', 'afrika', 'avrupa', 'amerika', 'asya', 'afrika'], pools: { avrupa: city('istanbul', 'londra', 'paris', 'berlin', 'roma', 'madrid', 'atina', 'stockholm', 'varsova', 'lizbon', 'moskova', 'viyana'), asya: city('tokyo', 'pekin', 'delhi', 'bangkok', 'cakarta', 'riyad', 'seul', 'tahran', 'manila', 'hanoi'), afrika: city('kahire', 'nairobi', 'lagos', 'capetown', 'cezayir', 'dakar', 'addis'), amerika: city('newyork', 'losangeles', 'meksiko', 'rio', 'buenosaires', 'lima', 'bogota', 'havana', 'toronto', 'santiago') } },
};
GAMES.push({ id: 'atlas', icon: 'yerkure', art: ['robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('yerkure');
export const spotOf = k => CITIES[k] || COUNTRIES[k].at.slice(0, 2).map(v => v / 10);
// Bölgenin ekrana sığan ölçüsü: enlemin ortasında boylam daralır.
export const frame = (v, box = VIEWS[v]) => { const [a, b, c, d] = box, k = Math.cos((b + d) / 2 * Math.PI / 180); return { lon: (a + c) / 2, lat: (b + d) / 2, k, w: (c - a) * k, h: d - b }; };
// Dik ekranda harita seçeneklerin durduğu yere yaklaşır: kenarda ülkelerin sığacağı kadar pay kalır.
export const close = (v, cards) => { const [a, b, c, d] = VIEWS[v], S = cards.map(spotOf), X = S.map(p => p[0]), Y = S.map(p => p[1]), n = v === 'dunya' ? 13 : 8, u = (c - a) / n, w = (d - b) / n; return [Math.max(a, Math.min(...X) - u), Math.max(b, Math.min(...Y) - w), Math.min(c, Math.max(...X) + u), Math.min(d, Math.max(...Y) + w)]; };
// Dünya sorusunda seçenekler bir yarıdadır: batı (Amerika ve Afrika) ya da doğu (Afrika, Asya, Avustralya). Dar ekranda harita böylece büyür.
export const HALVES = [[-165, 62], [-22, 178]];
// Seçeneklerin birbirine en az uzaklığı: dar telefonda da parmakla ayrılsın.
export const apart = (v, a, b) => { const F = frame(v), s = Math.min(590 / F.w, 650 / F.h), [x, y] = spotOf(a), [u, w] = spotOf(b); return Math.hypot((x - u) * F.k, y - w) * s / 640; };
export const GAP = .115;
// On iki soru: { view, target, cards }. Bir oyunda aynı yer iki kez sorulmaz.
export function newAtlas(mode) {
  const R = RULES[mode], used = new Set(); return R.ask.map(view => {
    for (let tries = 0; ; tries++) { const half = HALVES[Math.random() * 2 | 0], pool = mixed(R.pools[view]).filter(k => view !== 'dunya' || spotOf(k)[0] > half[0] && spotOf(k)[0] < half[1]), target = pool.find(k => !used.has(k)), cards = [target]; for (const k of pool) if (cards.length < R.n && cards.every(c => c !== k && apart(view, c, k) >= GAP)) cards.push(k); if (cards.length < R.n && tries < 300) continue; used.add(target); return { view, target, cards: mixed(cards) }; }
  });
}
const within = (R, x, y) => { let c = false; for (const r of R) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const opened = r => { const out = []; let a = 0, b = 0; for (let i = 0; i < r.length; i += 2) out.push([(a += r[i]) / 10, (b += r[i + 1]) / 10]); return out; }, land = LAND.map(opened), borders = Object.fromEntries(Object.entries(COUNTRIES).map(([k, c]) => [k, c.rings.map(opened)]));

Object.assign(Game.prototype, {
  atlasPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5;
    return wide ? { map: { x: W * .5, y: H * .57, w: W * .92, h: H * .61 }, text: { x: W * .4, y: H * .19, z: H * .068, w: W * .46 }, dots: { x: W * .4, y: H * .085, r: Math.min(H * .013, W * .008) }, robot: { x: W * .06, y: H * .9, z: H * .15 }, r: U * .05 } : { map: { x: W / 2, y: (U * (slim ? .66 : .53) + H - U * (slim ? .32 : .25)) / 2, w: W * .92, h: H - U * (slim ? .98 : .78) }, text: { x: W / 2, y: U * (slim ? .55 : .455), z: U * .068, w: W * .9 }, dots: { x: W / 2, y: U * (slim ? .45 : .385), r: U * .012 }, robot: null, r: U * .05 };
  },
  atlasView(q) { const F = this.H > this.W ? frame(q.view, close(q.view, q.cards)) : frame(q.view), { map } = this.atlasPlace(); return { ...F, s: Math.min(map.w / F.w, map.h / F.h) }; },
  // Şimdiki bakış: soru değişince harita yeni bölgeye kayar.
  atlasCam() { const Q = this.atlas_, b = this.atlasView(Q.list[Q.k]), e = clamp(Q.t / .9, 0, 1); if (!Q.k || e >= 1) return { ...b, still: true }; const a = this.atlasView(Q.list[Q.k - 1]), m = e * e * (3 - 2 * e), mid = k => a[k] + (b[k] - a[k]) * m; return { lon: mid('lon'), lat: mid('lat'), k: mid('k'), s: a.s * (b.s / a.s) ** m, still: a.lon === b.lon }; },
  atlasXY([lon, lat], C = this.atlasCam()) { const { map } = this.atlasPlace(); return { x: map.x + (lon - C.lon) * C.k * C.s, y: map.y - (lat - C.lat) * C.s }; },
  atlasSpots() { const Q = this.atlas_; if (Q?.phase !== 'plan') return []; const C = this.atlasCam(), r = this.atlasPlace().r; return Q.cards.filter(k => !Q.wrong.includes(k)).map(k => ({ id: k, r, ...this.atlasXY(spotOf(k), C) })); },
  // Parmağın altındaki seçenek: ülkenin içi ya da işaretinin yakını.
  atlasOver(p) {
    const Q = this.atlas_, C = this.atlasCam(), { map, r } = this.atlasPlace(), lon = (p.x - map.x) / C.k / C.s + C.lon, lat = C.lat - (p.y - map.y) / C.s, cities = RULES[this.mode.id].cities;
    if (!cities) { const k = Q.cards.find(k => within(borders[k], lon, lat)); if (k) return k; }
    const near = Q.cards.map(k => { const s = this.atlasXY(spotOf(k), C); return [Math.hypot(s.x - p.x, s.y - p.y), k]; }).sort((a, b) => a[0] - b[0])[0]; return near[0] < r * (cities ? 1.25 : 1) ? near[1] : null;
  },
  atlasDeal() { const o = this.atlas_, k = (o?.k ?? -1) + 1, list = o?.list || newAtlas(this.mode.id); this.atlas_ = { k, list, ...list[k], got: o?.got || [], wrong: [], no: 9, phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, over: false }; },
  atlas(dt, hands) {
    this.stars = this.mode.stars; if (!this.atlas_) this.atlasDeal(); const Q = this.atlas_; Q.t += dt; Q.no += dt;
    if (Q.phase === 'won') { if (Q.won + 1.7 < Q.t) { if (Q.k >= Q.list.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.atlasDeal(); } return; }
    if (!this.atlasCam().still) return; Q.idle += dt; const at = hands.filter(h => !h.lost).map(h => ({ h, k: this.atlasOver(h.l[8]) })); if (Q.lock && !at.some(a => a.k === Q.lock)) Q.lock = null;
    for (const k of Q.cards) { if (Q.wrong.includes(k)) continue; const on = Q.lock !== k && at.some(a => a.k === k && (!this.touch || a.h.tap)); if (!on) { if (Q.hold[k]) Q.hold[k] = Math.max(0, Q.hold[k] - dt * 3); continue; } Q.hold[k] = this.touch ? 1 : (Q.hold[k] || 0) + dt / HOLD; if (Q.hold[k] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = k; this.atlasPick(k); return; } }
  },
  atlasPick(k) {
    const Q = this.atlas_, p = this.atlasXY(spotOf(k)); Q.idle = 0;
    if (k !== Q.target) { Q.wrong.push(k); Q.bad = k; Q.no = 0; this.series = 0; this.say('miss', .8); return; }
    // İlk denemede iki puan, sonrasında bir.
    const n = Q.wrong.length ? 1 : 2; Q.got.push(n); Q.phase = 'won'; Q.won = Q.t; Q.no = 9; this.gain(n, p.x, p.y - this.U * .06); if (n === 2) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); this.burst(p.x, p.y, '#ffd83d', 16);
  },
  // İpucu: iki yanlıştan sonra ya da uzun beklenince aranan yer parlar.
  atlasHint() { const Q = this.atlas_; return Q.phase === 'plan' && (Q.wrong.length >= 2 || Q.idle > 20) ? Q.target : null; },
  atlasName(k) { return CITIES[k] ? T.cities[Object.keys(CITIES).indexOf(k)] : T.countries[k]; },
  atlasWord() { const Q = this.atlas_, w = T.atlasWords; return Q.phase === 'won' ? w[2].replace('{x}', this.atlasName(Q.target)) : Q.no < 1.6 ? w[1].replace('{x}', this.atlasName(Q.bad)) : w[0].replace('{x}', this.atlasName(Q.target)); },

  // ---- çizim
  atlasPath(x, rings, C) { const { map } = this.atlasPlace(), a = C.k * C.s, X = map.x - C.lon * a, Y = map.y + C.lat * C.s; x.beginPath(); for (const r of rings) { for (let i = 0; i < r.length; i++) x[i ? 'lineTo' : 'moveTo'](X + r[i][0] * a, Y - r[i][1] * C.s); x.closePath(); } },
  atlasLand(x, C, cam) { const { U } = this; x.save(); x.lineJoin = 'round'; x.globalAlpha = cam ? .7 : 1; if (!cam) { x.translate(0, U * .008); this.atlasPath(x, land, C); x.fillStyle = '#1c6fae'; x.fill(); x.translate(0, -U * .008); } this.atlasPath(x, land, C); x.fillStyle = '#f6ecc9'; x.fill(); x.strokeStyle = '#8d7a4a'; x.lineWidth = U * .0025; x.stroke(); x.restore(); },
  atlasDraw(x) {
    const Q = this.atlas_; if (!Q || this.over) return; const { U, W, H } = this, P = this.atlasPlace(), C = this.atlasCam(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', hint = this.atlasHint(), cities = RULES[this.mode.id].cities;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; const half = Math.min(m, w) / 2 + z * .2; X = clamp(X, half, W - half); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .24; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : this.view?.fon ? .14 : 1; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5cc3f5'); g.addColorStop(1, '#2a86d8'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el haritanın arkasında
    // Kıyılar binlerce noktadır: harita dururken bir kez çizilip saklanır.
    if (C.still) { const key = [Q.view, C.lon, C.lat, C.s, W, H, cam].join(); if (this.atlasKey !== key) { const c = this.atlasBase ||= document.createElement('canvas'); c.width = W; c.height = H; this.atlasLand(c.getContext('2d'), C, cam); this.atlasKey = key; } x.drawImage(this.atlasBase, 0, 0); } else this.atlasLand(x, C, cam);
    const show = C.still ? 1 : 0; x.globalAlpha = show;
    if (show) Q.cards.forEach((k, i) => {
      const p = this.atlasXY(spotOf(k), C), wrong = Q.wrong.includes(k), right = won && k === Q.target, lit = k === hint, h = Q.hold[k] || 0, dx = Q.bad === k && Q.no < .6 ? Math.sin(Q.no * 45) * U * .008 * (1 - Q.no / .6) : 0, beat = .5 + .5 * Math.sin(t * 7); x.save(); x.translate(dx, 0);
      if (!cities) { this.atlasPath(x, borders[k], C); x.fillStyle = right ? '#34c759' : wrong ? '#c9c3b4' : lit ? `rgb(255,${200 + 40 * beat},${40 + 90 * beat})` : TINTS[i]; x.globalAlpha = cam ? .88 : 1; x.fill(); x.globalAlpha = 1; x.strokeStyle = h > .03 ? '#fff' : INK; x.lineWidth = U * (h > .03 || lit ? .007 : .004); x.stroke(); }
      const r = U * (cities ? .02 : .0135) * (lit || right ? 1.15 + .15 * beat : 1); if (!wrong) { x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fillStyle = right ? '#34c759' : cities ? lit ? '#ffcb2e' : '#ff3b5c' : '#fff'; x.fill(); x.strokeStyle = cities ? '#fff' : INK; x.lineWidth = U * .005; x.stroke(); if (cities) { x.beginPath(); x.arc(p.x, p.y, r + U * .004, 0, TAU); x.strokeStyle = INK; x.lineWidth = U * .003; x.stroke(); } }
      if (h > .03 && cam) { x.beginPath(); x.arc(p.x, p.y, U * .042, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = INK; x.lineWidth = U * .018; x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .011; x.stroke(); } x.restore();
    });
    // Yanlış seçilen yerin adı haritada kalır: çocuk orayı da öğrenir.
    if (show) for (const k of [...Q.wrong, ...(won ? [Q.target] : [])]) { const p = this.atlasXY(spotOf(k), C), right = k === Q.target; label(this.atlasName(k), p.x, p.y - (cities || right ? U * .045 : 0), U * (right ? .042 : .03), W * .4, right ? '#ffe14d' : '#fff'); }
    x.globalAlpha = 1; const w = P.text, D = P.dots; label(this.atlasWord(), w.x, w.y, w.z, w.w, won ? '#b8ffc6' : Q.no < 1.6 ? '#ffc0c8' : '#fff');
    for (let i = 0; i < Q.list.length; i++) { const now = i === Q.k && !won; x.beginPath(); x.arc(D.x + (i - (Q.list.length - 1) / 2) * D.r * 3.1, D.y, D.r * (now ? 1.25 + .15 * Math.sin(t * 5) : 1), 0, TAU); x.fillStyle = Q.got[i] === 2 ? '#34c759' : Q.got[i] ? '#ffcb2e' : now ? '#fff' : '#ffffff70'; x.fill(); x.strokeStyle = INK; x.lineWidth = D.r * .35; x.stroke(); }
    if (P.robot) { const { x: X, y: Y, z: s } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), X - s / 2, Y - s / 2 + Math.sin(t * 2) * s * .03, s, s); }
    x.restore();
  },
  // El arkada kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  atlasFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
const TINTS = ['#ff7b6b', '#5fb0ff', '#ffc14d', '#b58bff', '#ff8fc8', '#4fd1b8'];
