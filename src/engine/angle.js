// Açı ustası: timsahın üst çenesi parmakla döndürülür, ağzı istenen açı kadar açılır. Doğru açıda timsah balığını kapar.
// Kamerada parmak durunca, dokunarak oynarken parmak kalkınca cevap verilir. oku sürümünde ağız kendisi açılır, çocuk iletkiden okuyup kartı seçer.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { fill, T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, DEG = Math.PI / 180, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pickOne = a => a[Math.random() * a.length | 0], range = (a, b, s) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
// REST: ağzın turun başındaki açıklığı. BLIND: el bu kadar saniye kaybolsa da bekleme silinmez. PICK: kartın üstünde bekleme süresi.
export const ROUNDS = 8, REST = 6, BLIND = .5, PICK = 1.1, WAIT = 3;
// near: üç, iki ve bir puan için en çok kaç derece sapılacağı. scale: iletki görünür. live: açılan derece yazar.
// read: açı okunur, iletkide gerçeğindeki gibi iki sıra sayı vardır.
export const RULES = { kur: { near: [3, 7, 12], scale: true }, oku: { near: [0], scale: true, read: true }, goz: { near: [6, 11, 18] }, eksik: { near: [3, 7, 12], scale: true, live: true } };
GAMES.push({ id: 'angles', icon: 'timsah', art: ['h-balik', 'robot-dusun', 'robot-sevinc', 'robot-tamam'], behind: true, modes: Object.keys(RULES).map(id => ({ id, stars: [10, 16, 21] })) });
SPRITES.push('timsah');
// want: açılacak derece. eksik sürümünde sum toplam, given verilen açılar: dik açı 90, doğru açı 180, üçgen 180.
export function newAngles(mode) {
  const used = new Set(), fresh = make => { let q; do q = make(); while (used.has(q.want)); used.add(q.want); return q; };
  return Array.from({ length: ROUNDS }, (_, k) => fresh(() => {
    if (mode === 'kur') return { want: pickOne(k < 3 ? [30, 60, 90, 120, 150] : k < 6 ? range(20, 160, 10) : range(25, 165, 5)) };
    if (mode === 'oku') { const want = pickOne(k < 3 ? [30, 60, 120, 150] : (k < 6 ? range(20, 160, 10) : range(25, 155, 5)).filter(a => a !== 90)); return { want, cards: readCards(want) }; }
    if (mode === 'goz') return { want: pickOne(k < 3 ? [45, 90, 135, 60, 120] : range(20, 160, 5)) };
    const kind = k < 3 ? 'dik' : k < 5 ? 'duz' : 'ucgen', s = k < 2 ? 10 : 5; if (kind === 'dik') { const a = pickOne(range(20, 70, s)); return { kind, sum: 90, given: [a], want: 90 - a }; } if (kind === 'duz') { const a = pickOne(range(25, 155, s)); return { kind, sum: 180, given: [a], want: 180 - a }; }
    const a = pickOne(range(30, 90, s)), b = pickOne(range(30, 170 - a - 10, s).filter(b => b <= 90)); return { kind, sum: 180, given: [a, b], want: 180 - a - b };
  }));
}
// Kartlar: doğrusu, iletkinin öbür sırasından okununca çıkan sayı ve yakın bir sayı.
export function readCards(want) { const near = pickOne([want - 20, want - 10, want + 10, want + 20].filter(a => a >= 10 && a <= 170 && a !== 180 - want)); return [want, 180 - want, near].sort(() => Math.random() - .5); }
export const worth = (mode, off) => { const i = RULES[mode].near.findIndex(n => off <= n); return i < 0 ? 0 : 3 - i; };

Object.assign(Game.prototype, {
  anglePlace() {
    // Kamerada bilek görüntüde kaldığı için parmak ucu ekranın altına inemez: timsah biraz yukarıda durur.
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, read = !!RULES[this.mode.id].read, tiny = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500, top = wide ? H * .29 : U * (slim ? .62 : .52), end = wide ? H * (this.touch ? .885 : .82) : H - U * (slim ? .3 : .25), sign = wide ? { x: W * .885, y: H * (tiny ? .52 : .48), r: Math.min(H * (tiny ? .13 : .15), W * .085) } : { x: W / 2, y: top + U * (slim ? .18 : .075), r: U * (slim ? .18 : .075) }, room = end - (wide ? top : sign.y + sign.r), R = Math.min(room / 1.3, wide ? W * .3 : W * .4);
    const cards = wide ? [.28, .43, .58].map(y => ({ x: W * .08, y: H * y, w: Math.min(W * .13, H * .24), h: H * .125 })) : [.2, .5, .8].map(x => ({ x: W * x, y: sign.y, w: W * .25, h: Math.min(sign.r * 2, U * .2) }));
    return { R, sign, cards, v: { x: W / 2, y: end - R * .1 }, bot: { x: W * (read ? .9 : .1), y: H * (read ? .58 : .66), z: Math.min(H * .32, W * .17) }, text: wide ? { x: W * (tiny ? .36 : .4), y: H * .2, z: H * (tiny ? .062 : .055), w: W * (tiny ? .39 : .42) } : { x: W * .5, y: U * (slim ? .55 : .462), z: U * .05, w: W * .9 }, dots: wide ? { x: W * (tiny ? .36 : .4), y: H * .085 } : { x: W * .5, y: U * (slim ? .45 : .385) } };
  },
  angleAt(a, d, P = this.anglePlace()) { return { x: P.v.x + this.angle_.dir * Math.cos(a * DEG) * P.R * d, y: P.v.y - Math.sin(a * DEG) * P.R * d }; },
  angleOf(p, P = this.anglePlace()) { const a = Math.atan2(P.v.y - p.y, (p.x - P.v.x) * this.angle_.dir) / DEG; return a < -90 ? 176 : clamp(a, 2, 176); },
  angleSpots() { const P = this.anglePlace(), Q = this.angle_; if (Q?.cards) return Q.phase === 'plan' && Q.t > .5 ? P.cards.map((c, i) => ({ ...c, id: i, n: Q.cards[i] })).filter(c => !Q.miss.includes(c.n)) : []; return this.angle_?.phase === 'plan' ? Array.from({ length: 8 }, (_, i) => ({ id: i, a: 15 + i * 22, ...this.angleAt(15 + i * 22, .85, P) })) : []; },
  angleDeal() { const o = this.angle_, k = (o?.k ?? -1) + 1, list = o?.list || newAngles(this.mode.id); this.angle_ = { k, list, ...list[k], dir: k % 2 ? -1 : 1, a: o ? o.view : REST, view: o ? o.view : REST, rest: true, phase: 'plan', t: 0, hold: 0, ref: 0, on: false, got: o?.got || [], n: 0, blind: 0, from: null, miss: [], ring: null, lock: o?.lock || null }; },
  angles(dt, hands) {
    this.stars = this.mode.stars; if (!this.angle_) this.angleDeal(); const Q = this.angle_, P = this.anglePlace(); Q.t += dt;
    if (Q.phase === 'show') {
      // Önce doğrusu görünür, sonra timsah ağzını kapar.
      if (Q.t > 1.7) { if (!Q.bite) { Q.bite = true; this.say(Q.n ? 'bonk' : 'splash'); } Q.view += (REST - Q.view) * (1 - Math.exp(-dt * 22)); }
      if (Q.t > 2.9) { if (Q.k >= ROUNDS - 1) this.finish(); else this.angleDeal(); } return;
    }
    if (Q.cards) { this.angleRead(dt, hands); return; }
    if (Q.rest) { Q.a += (REST - Q.a) * (1 - Math.exp(-dt * 12)); }
    // Çeneyi, ucuna en yakın parmak döndürür. Klavyede oklar döndürür, Enter cevap verir.
    const tip = this.angleAt(Q.a, .9, P), dist = p => Math.hypot(p.x - P.v.x, p.y - P.v.y), seen = hands.filter(h => !h.lost && dist(h.l[8]) > P.R * .22 && dist(h.l[8]) < P.R * (this.touch ? 1.4 : 1.7) && h.l[8].y < P.v.y + P.R * .2).sort((a, b) => Math.hypot(a.l[8].x - tip.x, a.l[8].y - tip.y) - Math.hypot(b.l[8].x - tip.x, b.l[8].y - tip.y))[0], was = Q.a, blind = !seen && hands.some(h => h.lost) && (Q.blind += dt) < BLIND; if (seen) Q.blind = 0;
    // Önceki cevapta duran parmak yeni soruda kıpırdamadan çeneyi tutmaz: çocuk soruyu okuyabilsin.
    if (!this.touch && seen && Q.rest) { const p = seen.l[8]; if (Q.t <= .35) Q.from = { x: p.x, y: p.y }; else if (Q.from && (Q.t > WAIT || Math.hypot(p.x - Q.from.x, p.y - Q.from.y) > this.U * .06)) Q.from = null; }
    if (Q.t > .35 && !Q.from) {
      if (seen) { const to = this.angleOf(seen.l[8], P); Q.a = this.touch ? to : Q.a + (to - Q.a) * (1 - Math.exp(-dt * 13)); Q.rest = false; }
      if (this.arrow) { const v = this.arrow.x * -Q.dir || -this.arrow.y; Q.speed = Math.min(60, (Q.speed || 8) + dt * 50); Q.a = clamp(Q.a + v * Q.speed * dt, 2, 176); Q.rest = false; Q.keys = true; } else Q.speed = 0;
      if (Math.floor(was / 10) !== Math.floor(Q.a / 10) && !Q.rest) this.say('tick', .4);
      if (seen) Q.keys = false; const go = this.fire_ && Q.keys; this.fire_ = false;
      if (Q.rest) Q.hold = 0; else if (this.touch) { Q.hold = seen || Q.keys ? 0 : Q.hold + dt / .7; if (go) Q.hold = 1; } else if (blind) { /* el bir an kayboldu: bekleme durur, silinmez */ } else if (!seen || Math.abs(Q.a - Q.ref) > 2.5) { Q.hold = 0; Q.ref = Q.a; } else if (Q.a > REST + 6) { Q.hold += dt / 1.4; Q.ref += (Q.a - Q.ref) * dt * 1.2; }
      if (Q.hold >= 1) this.angleAnswer();
    }
    Q.on = !!seen; Q.view = Q.a;
  },
  // Okuma: ağız istenen açıya kendisi açılır, kart dokunarak ya da üstünde durarak seçilir.
  angleRead(dt, hands) {
    const Q = this.angle_, was = Q.a; Q.rest = false; Q.a += (Q.want - Q.a) * (1 - Math.exp(-dt * 6)); if (Math.abs(Q.want - Q.a) < .4) Q.a = Q.want; Q.view = Q.a; if (Math.floor(was / 10) !== Math.floor(Q.a / 10)) this.say('tick', .3);
    const over = (p, c, k = 1) => Math.abs(p.x - c.x) < c.w * .5 * k && Math.abs(p.y - c.y) < c.h * .5 * k, list = this.angleSpots();
    if (this.touch) { for (const h of hands) if (h.tap) { const c = list.find(c => over(h.l[8], c, 1.12)); if (c) { this.anglePick(c); return; } } return; }
    // Kartlar açıldığında ya da önceki cevapta kartın üstünde duran parmak seçmiş sayılmaz.
    if (Q.t <= .5 && !Q.miss.length) Q.lock = this.anglePlace().cards.find(c => hands.some(h => over(h.l[8], c))) || null;
    if (Q.lock && (Q.t > WAIT || !hands.some(h => over(h.l[8], Q.lock)))) Q.lock = null;
    const c = Q.lock ? null : list.find(c => hands.some(h => !h.lost && over(h.l[8], c, Q.ring === c.id ? 1.12 : 1))); if (!c) { if (Q.hold && hands.some(h => h.lost) && (Q.blind += dt) < BLIND) return; Q.hold = Math.max(0, Q.hold - dt * 3); if (!Q.hold) Q.ring = null; return; }
    Q.blind = 0; if (Q.ring !== c.id) { Q.ring = c.id; Q.hold = 0; } Q.hold += dt / PICK; if (Q.hold >= 1) this.anglePick(c);
  },
  anglePick(c) {
    const Q = this.angle_; Q.lock = { x: c.x, y: c.y, w: c.w, h: c.h }; Q.hold = 0; Q.ring = null; Q.a = Q.view = Q.want; if (c.n === Q.want) { this.angleAnswer(Q.miss.length ? 1 : 3); return; }
    Q.miss.push(c.n); Q.t = .5; if (Q.miss.length > 1) this.angleAnswer(0); else this.say('miss', .8);
  },
  angleAnswer(got) {
    const Q = this.angle_, P = this.anglePlace(); Q.a = Q.view = Math.round(Q.a); const n = got ?? worth(this.mode.id, Math.abs(Q.a - Q.want)), p = this.angleAt(Q.a / 2, .85, P); Object.assign(Q, { phase: 'show', t: 0, n, hold: 0 }); Q.got[Q.k] = n;
    if (!n) { this.series = 0; this.say('miss', .8); return; } this.gain(n, p.x, p.y); this.series = n === 3 ? this.series + 1 : 0; this.bestSeries = Math.max(this.bestSeries, this.series); this.burst(p.x, p.y, '#ffcb2e', 8 * n); if (n === 3) this.confetti(); this.say('star');
  },
  angleWord() {
    const Q = this.angle_, w = T.angleWords, m = this.mode.id;
    // Cevaptan sonra eksik açının işlemi ya da açının adı da yazar.
    if (Q.phase === 'show') return (Q.n ? w[6 - Q.n] : fill(w[6], { n: Q.want })) + (Q.kind ? ` · ${Q.sum} − ${Q.given.join(' − ')} = ${Q.want}°` : Q.n ? ' · ' + w[Q.want < 90 ? 11 : Q.want > 90 ? 13 : 12] : '');
    if (m === 'oku') return Q.miss[0] === 180 - Q.want ? w[10] : w[9]; if (Q.k < 2 && !Q.rest) return w[this.touch ? 8 : 7]; return m === 'eksik' ? w[2] : fill(w[m === 'goz' ? 1 : 0], { n: Q.want });
  },

  // ---- çizim
  anglesDraw(x) {
    const Q = this.angle_; if (!Q || this.over) return; const { U, W, H } = this, P = this.anglePlace(), { R, v } = P, t = this.clock, cam = !this.touch, rule = RULES[this.mode.id], show = Q.phase === 'show', open = show && Q.t < 1.7;
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); }, lines = (s, X, Y, z, w, c) => { x.font = `700 ${z}px ${FONT}`; const cuts = [...s.matchAll(/ /g)].map(m => m.index); if ((x.measureText(s).width || 1) <= w * 1.08 || !cuts.length) { label(s, X, Y, z, w, c); return; } const dot = s.indexOf(' · '), i = dot > 0 ? dot : cuts.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; label(s.slice(0, i), X, Y - z * .55, z * .95, w, c); label(s.slice(dot > 0 ? i + 3 : i + 1), X, Y + z * .55, z * .95, w, c); }, pic = (k, X, Y, z, a = 0, flip = 1) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(flip, 1); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }, sector = (r, a, b, c) => { x.beginPath(); x.moveTo(v.x, v.y); for (let i = 0; i <= 24; i++) { const p = this.angleAt(a + (b - a) * i / 24, r, P); x.lineTo(p.x, p.y); } x.closePath(); x.fillStyle = c; x.fill(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, v.y); g.addColorStop(0, '#5fc4f2'); g.addColorStop(1, '#e6f9d8'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#7ccf5e'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(W * i / 6, v.y + R * .1, W * .12, 0, TAU); x.fill(); } }
    this.handsBehind?.(x);   // gerçek el ırmağın ve timsahın arkasında kalır
    // İletki: her on derecede çizgi, her otuzda sayı.
    // Gözle ölçerken iletki cevaptan sonra görünür. Okurken dış sıra hep sağdan, iç sıra soldan sayar.
    if (rule.scale || show) { x.beginPath(); for (let a = 0; a <= 180; a += 5) { const p = this.angleAt(a, 1.02, P); a ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y); } x.lineTo(...Object.values(this.angleAt(0, 1.02, P))); x.fillStyle = cam ? '#ffffff59' : '#ffffff9c'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); for (let a = 0; a <= 180; a += 10) { const big = a % 30 === 0, p = this.angleAt(a, 1.02, P), q = this.angleAt(a, big ? .93 : .97, P); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.lineWidth = U * (big ? .007 : .004); x.stroke(); if (big) { const n = this.angleAt(a, 1.1, P); label(rule.read && Q.dir < 0 ? 180 - a : a, n.x, n.y - (a % 180 ? 0 : R * .03), Math.max(R * .085, U * .034), R * .25); } } }
    // Ağzın içi ve açının yayı.
    sector(.8, 0, Q.view, '#e8506a' + (cam ? '99' : 'd0')); sector(.3, 0, Q.view, '#ffe14d'); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke();
    if (open) { const p = this.angleAt(Q.want, 1.02, P); x.setLineDash([U * .02, U * .014]); for (const [c, w] of [[INK, .02], ['#3fe07a', .011]]) { x.beginPath(); x.moveTo(v.x, v.y); x.lineTo(p.x, p.y); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.setLineDash([]); }
    // Balık yem olarak bekler: bilinen açıda ağza atlar, olmayınca kaçar.
    if (show) { const f = clamp((Q.t - .9) / .8, 0, 1), to = this.angleAt(Math.min(Q.a, 90) * .5, .5, P), from = { x: v.x + Q.dir * R * 1.35, y: v.y }; if (Q.n ? Q.t > .9 && Q.t < 1.85 : Q.t > .9) pic('h-balik', from.x + (to.x - from.x) * f * (Q.n ? 1 : -.8), from.y + (to.y - from.y) * (Q.n ? f : 0) - Math.sin(f * Math.PI) * R * .4, R * .3, 0, Q.n ? Q.dir : -Q.dir); }
    croc(x, v, R, Q.view, Q.dir, { t, happy: show && Q.n > 0 });
    if (rule.read) for (let a = 0; a <= 180; a += 30) { const n = this.angleAt(a, .82, P); label(Q.dir < 0 ? a : 180 - a, n.x, n.y - (a % 180 ? 0 : R * .05), Math.max(R * .07, U * .028), R * .2, '#9fe3ff'); }
    // Parmağın tuttuğu uç ve cevabın dolan halkası.
    if (!show && !Q.cards) { const p = this.angleAt(Q.view, .9, P), r = U * (Q.rest ? .034 + .005 * Math.sin(t * 6) : .034); x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fillStyle = Q.on ? '#ffcb2e' : '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .007; x.stroke(); if (Q.hold > .06) { x.beginPath(); x.arc(p.x, p.y, r * 1.35, -TAU / 4, -TAU / 4 + TAU * clamp(Q.hold, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .015; x.stroke(); } }
    // Irmak.
    const y = v.y + R * .1; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) x.lineTo(W * i / 40, y + Math.sin(i * 1.1 + t * 2) * R * .012); x.lineTo(W, H); x.closePath(); x.fillStyle = cam ? '#1f9fd6a8' : '#1f9fd6'; x.fill(); x.strokeStyle = '#d5f5ff'; x.lineWidth = U * .006; x.stroke();
    if (show || rule.live && !Q.rest) { const p = this.angleAt(clamp(Q.view / 2, 14, 90), .52, P); label(Math.round(show ? Q.a : Q.view) + '°', p.x, p.y, R * .15, R, show ? Q.n ? '#a8ffc0' : '#ffd0d6' : '#fff'); }
    if (Q.cards) this.angleCards(x, P, Q, show, label); else this.angleSign(x, P.sign, Q, show, label); if (W > H) { const b = P.bot; pic(show ? Q.n === 3 ? 'robot-sevinc' : Q.n ? 'robot-tamam' : 'robot-dusun' : 'robot-dusun', b.x, b.y - (show && Q.n ? Math.abs(Math.sin(t * 7)) * b.z * .08 : 0), b.z); }
    const w = P.text; lines(this.angleWord(), w.x, w.y, w.z, w.w, show && !Q.n ? '#ffd0d6' : '#fff'); for (let i = 0; i < ROUNDS; i++) { const n = Q.got[i]; x.beginPath(); x.arc(P.dots.x + (i - (ROUNDS - 1) / 2) * U * .05, P.dots.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff60' : ['#8f8aa8', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    x.restore();
  },
  angleCards(x, P, Q, show, label) {
    const { U } = this; P.cards.forEach((c, i) => { const n = Q.cards[i], no = Q.miss.includes(n), yes = show && n === Q.want, on = Q.ring === i; x.globalAlpha = no || !show && Q.t < .5 && !Q.miss.length ? .45 : 1; x.beginPath(); x.roundRect(c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, c.h * .22); x.fillStyle = yes ? '#c9f7d3' : '#fffdf4'; x.fill(); x.strokeStyle = yes ? '#1fa83f' : INK; x.lineWidth = U * (yes ? .014 : .008); x.stroke(); label(n + '°', c.x, c.y + c.h * .04, c.h * .52, c.w * .86, '#ffcb2e');
      if (no) { x.beginPath(); x.moveTo(c.x - c.w * .4, c.y + c.h * .34); x.lineTo(c.x + c.w * .4, c.y - c.h * .34); x.strokeStyle = '#e8506a'; x.lineWidth = U * .014; x.stroke(); } if (on && Q.hold > .04) { x.beginPath(); x.moveTo(c.x - c.w * .42, c.y + c.h * .4); x.lineTo(c.x - c.w * .42 + c.w * .84 * clamp(Q.hold, 0, 1), c.y + c.h * .4); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .017; x.stroke(); } x.globalAlpha = 1; });
  },
  // Soru tabelası: istenen derece ya da eksik açının şekli.
  angleSign(x, { x: X, y: Y, r }, Q, show, label) {
    const { U } = this; x.beginPath(); x.roundRect(X - r * 1.15, Y - r, r * 2.3, r * 2, r * .25); x.fillStyle = '#fffdf4'; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .008; x.stroke(); if (!Q.kind) { label(Q.want + '°', X, Y + r * .06, r * .8, r * 1.95, '#ffcb2e'); return; }
    const ask = show ? Q.want + '°' : '?', line = (pts, shut) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X + a * r, Y + b * r) : x.moveTo(X + a * r, Y + b * r)); if (shut) { x.closePath(); x.fillStyle = '#d5f0ff'; x.fill(); } x.strokeStyle = INK; x.lineWidth = r * .06; x.stroke(); }, wedge = (cx, cy, a, b, s, c, d = .5) => { x.beginPath(); x.moveTo(X + cx * r, Y + cy * r); x.arc(X + cx * r, Y + cy * r, r * d, -b * DEG, -a * DEG); x.closePath(); x.fillStyle = c; x.fill(); const m = (a + b) / 2 * DEG, e = d + .27; label(s, X + (cx + Math.cos(m) * e) * r, Y + (cy - Math.sin(m) * e) * r, r * .32, r, c === '#ffcb2e' ? '#ffcb2e' : '#fff'); }, G = Q.given;
    if (Q.kind === 'dik') { const p = [-.72, .7], a = G[0] * DEG; wedge(...p, 0, G[0], G[0] + '°', '#5ec8ff'); wedge(...p, G[0], 90, ask, '#ffcb2e'); line([[p[0], -.75], p, [.85, p[1]]]); line([p, [p[0] + Math.cos(a) * 1.4, p[1] - Math.sin(a) * 1.4]]); }
    else if (Q.kind === 'duz') { const p = [0, .55], a = G[0] * DEG; wedge(...p, 0, G[0], G[0] + '°', '#5ec8ff'); wedge(...p, G[0], 180, ask, '#ffcb2e'); line([[-1, p[1]], [1, p[1]]]); line([p, [Math.cos(a) * 1.05, p[1] - Math.sin(a) * 1.05]]); }
    else {
      // Üçgen gerçek açılarıyla çizilir ve tabelaya sığdırılır; sayılar köşelerin içindedir.
      const [a, b] = G, A = a * DEG, B = b * DEG, h = Math.sin(A) * Math.sin(B) / Math.sin(A + B), cx = Math.cos(A) * Math.sin(B) / Math.sin(A + B), l = Math.min(0, cx), w = Math.max(1, cx) - l, k = Math.min(1.9 / w, 1.55 / h), at = (u, q) => [(u - l - w / 2) * k, .5 * h * k - q * k], p = [at(0, 0), at(1, 0), at(cx, h)], m = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3]; line(p, true); [a + '°', b + '°', ask].forEach((s, i) => label(s, X + (p[i][0] + (m[0] - p[i][0]) * .52) * r, Y + (p[i][1] + (m[1] - p[i][1]) * .52) * r, r * .28, r, i === 2 ? '#ffcb2e' : '#fff'));
    }
  },
  anglesFront(x, hands) { const { U } = this; x.save(); for (const { l, lost } of hands) if (!lost) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
// Timsahın başı: v ağzın köşesi, R açının kolu, a açıklık (derece), dir baktığı yön. Kart ve kapak da bunu çizer.
export function croc(x, v, R, a, dir = 1, { t = 1, happy = false } = {}) {
  const L = R * .9, jaw = (up) => {
    x.beginPath(); x.moveTo(-L * .1, 0); x.lineTo(L * .94, 0); x.quadraticCurveTo(L * 1.03, -L * .02, L, -L * .09); x.quadraticCurveTo(L * .97, -L * .15, L * .84, -L * .12); x.lineTo(L * .36, -L * (up ? .13 : .12)); x.quadraticCurveTo(L * .2, -L * (up ? .24 : .16), -L * .02, -L * (up ? .2 : .15)); x.quadraticCurveTo(-L * .17, -L * .1, -L * .1, 0); x.closePath(); x.fillStyle = up ? '#4fb84a' : '#3f9d3e'; x.fill(); x.strokeStyle = INK; x.lineWidth = R * .022; x.stroke();
    x.fillStyle = '#fff'; x.lineWidth = R * .013; for (let i = 0; i < 7; i++) { const X = L * (.3 + i * .095 + (up ? 0 : .045)), h = L * (i % 3 === 1 ? .075 : .055); x.beginPath(); x.moveTo(X - L * .028, 0); x.lineTo(X, h); x.lineTo(X + L * .028, 0); x.closePath(); x.fill(); x.stroke(); }
  };
  x.save(); x.lineJoin = x.lineCap = 'round'; x.translate(v.x, v.y); x.scale(dir, 1); x.save(); x.scale(1, -1); jaw(false); x.restore(); x.save(); x.rotate(-a * DEG); jaw(true);
  x.fillStyle = '#8fdc6f'; for (const [X, Y, r] of [[.5, .075, .022], [.62, .07, .018], [.4, .1, .018]]) { x.beginPath(); x.arc(L * X, -L * Y, L * r, 0, TAU); x.fill(); } x.fillStyle = INK; x.beginPath(); x.ellipse(L * .93, -L * .115, L * .022, L * .014, 0, 0, TAU); x.fill();
  // Göz: arada bir kırpılır, sevinince kıvrılır.
  const X = L * .13, Y = -L * .23, r = L * .085; x.beginPath(); x.arc(X, Y, r * 1.3, 0, TAU); x.fillStyle = '#4fb84a'; x.fill(); x.strokeStyle = INK; x.lineWidth = R * .02; x.stroke(); if (happy || t % 3.4 < .12) { x.beginPath(); x.arc(X, Y + r * .2, r * .7, Math.PI, 0); x.stroke(); } else { x.beginPath(); x.arc(X, Y, r * .92, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(X + r * .25, Y, r * .5, 0, TAU); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(X + r * .4, Y - r * .2, r * .16, 0, TAU); x.fillStyle = '#fff'; x.fill(); }
  x.restore(); x.restore();
}
