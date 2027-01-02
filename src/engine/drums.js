// Bateri: davullar ve ziller havada durur, inen parmak çalar. Rock, elektronik ve darbuka serbesttir.
// Ritim öğren: sıradaki davul parlar, doğru vurunca ilerler. Grupla çal: bas ve marimba eşlik eder, şerit örnek ritmi gösterir.
import { Game, sprite } from './games.js';
import './drum-tour.js';
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const hz = m => 440 * 2 ** ((m - 69) / 12), SHORT = { k: 'kick', s: 'snare', h: 'hat', c: 'crash', r: 'ride', 1: 'tom1', 2: 'tom2', f: 'floor' };
const CYM = new Set(['crash', 'ride', 'hat']), COLOR = { kick: '#e5263c', snare: '#1e7bff', tom1: '#ff8a14', tom2: '#1fc24a', floor: '#7a3cff' };
// Her ritim sekiz sekizliktir. Nokta: boş, iki harf: iki davul birden.
export const BEATS = ['k . s . k . s .', 'k h s h k h s h', 'k h s h k k s h', '1 1 2 2 f f k .', 'kh h sh h kh h sh h', 'kr r sr r k k sr c'].map(l => l.split(' ').map(c => c === '.' ? [] : [...c].map(q => SHORT[q])));
export const LOOPS = 2, STEP = 60 / 92 / 2;   // bir ritmin tekrar sayısı; grupla çalarken bir sekizliğin süresi
// Eşlik: her ölçüde bir akor (La minör, Fa, Do, Sol).
const CHORDS = [[45, 60, 64], [41, 60, 65], [48, 64, 67], [43, 59, 62]], BASS = [0, null, null, 0, 7, null, 0, null];

Object.assign(Game.prototype, {
  drumsSmall() { return this.W > this.H && this.keeperClear(this.W) > this.U * .2; },
  drumSet() {
    const { U, W, H } = this, wide = W > H, r = U * (wide ? .125 : .135), ride = this.drumsSmall() ? [.78, .43] : [.7, .33];   // yan telefonda sağdaki zil sürüm adının altında kalmaz
    const low = this.tourOn() ? .035 : 0;   // turnede üstte nota kâğıdı durur
    return this.set ||= (wide ? [['crash', .2, .27, 1.2], ['ride', ...ride, 1.2], ['hat', .1, .5, 1], ['tom1', .335, .49, .9], ['tom2', .65, .555, .95], ['snare', .235, .73, 1.05], ['floor', .785, .71, 1.15], ['kick', .5, .74, 1.3]]
      : [['crash', .22, .29, 1.1], ['ride', .76, .32, 1.1], ['hat', .15, .43, .95], ['tom1', .35, .54, .95], ['tom2', .67, .54, 1], ['snare', .19, .67, 1.05], ['floor', .81, .68, 1.1], ['kick', .5, .78, 1.2]]).map(([n, x, y, k]) => ({ n, x: x * W, y: (y + (n === 'crash' || n === 'ride' && y < .4 ? low * (wide ? 1 : 1.9) : 0)) * H, rx: r * k, ry: r * k * (n === 'kick' ? .9 : .5), hit: 0 }));
  },
  // Dokunurken davulun gövdesi de çalar; iki davul üst üste gelirse yakın olan seçilir.
  drumAt(p) {
    let best = null, least = 1.05; for (const d of this.drumSet()) { const body = !CYM.has(d.n) && d.n !== 'kick', q = Math.hypot((p.x - d.x) / d.rx, (p.y - d.y - (body ? d.rx * .1 : 0)) / (body ? d.rx * .82 : d.ry * 1.1)); if (q < least) { least = q; best = d; } } return best;
  },
  drums(dt, hands) {
    const Q = this.drums_ ||= { beat: 0, at: 0, loop: 0, got: [], won: -9, step: -1, clock: 0, run: 0, good: -9 }, set = this.drumSet();
    if (this.tourOn() && (!this.tour_ || this.tour_.phase === 'harita')) return this.drumTour(dt, [], this.touch ? (this.pts || []).map(p => ({ x: p.x, y: p.y, tap: p.hit })) : hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap })));
    if (this.mode?.id === 'grup') this.drumsBand(dt, Q);
    // Elips, dikeyde ölçeklenip daire gibi sınanır.
    const inside = this.touch ? (d, a, b) => this.drumAt(b) === d : (d, a, b) => { const k = d.rx / d.ry, f = p => ({ x: p.x, y: d.y + (p.y - d.y) * k }); return seg(d, f(a), f(b)) < d.rx; };
    const hits = this.drumsOne(this.strikes(hands, set, dt, inside, true), Q); for (const d of set) d.hit = Math.max(0, d.hit - dt * 4); if (this.tourOn()) return this.drumTour(dt, hits, []);
    for (const [d, v] of hits) {
      d.hit = 1; d.v = v; d.at = this.clock; this.burst(d.x, d.y, COLOR[d.n] || '#ffe27a', 8 + 10 * v, .7); try { this.sound?.drum(d.n, .35 + .65 * v, KITS.has(this.mode?.id) ? this.mode.id : 'rock'); } catch (e) { console.warn(e); }
      if (this.mode?.id === 'ogren') this.drumsLearn(d, Q); else if (this.mode?.id === 'grup') this.drumsTime(d, Q);
    }
  },
  // Bir el bir vuruşta tek davul çalar: açık parmaklar yandaki davula da değerse sıradaki davul, yoksa parmaklara en yakın olan seçilir.
  drumsOne(hits, Q) {
    if (this.touch) return hits; const want = this.drumsWant(Q), last = Q.last ||= new Map(), far = ([d, , h]) => Math.min(...[8, 12].map(k => Math.hypot(h.l[k].x - d.x, h.l[k].y - d.y) / d.rx));
    return hits.filter(a => { const [d, , h] = a, key = want.includes(d.n); if (hits.some(b => b !== a && b[2] === h && (want.includes(b[0].n) - key || far(a) - far(b)) > 0)) return false;
      if (want.length && !key && this.clock - (last.get(h.id) ?? -9) < .12) return false; last.set(h.id, this.clock); return true; });
  },
  // Sıradaki davullar. Yanlış davul da ses çıkarır ama ritmi ilerletmez ya da bozmaz.
  drumsWant(Q = this.drums_) { return this.tourOn() ? this.drumTourWant() : this.mode?.id === 'ogren' && Q ? BEATS[Q.beat][Q.at].filter(n => !Q.got.includes(n)) : []; },
  drumsLearn(d, Q) {
    if (!this.drumsWant(Q).includes(d.n)) return; Q.got.push(d.n); if (this.drumsWant(Q).length) return;
    const B = BEATS[Q.beat]; Q.got = []; do Q.at++; while (Q.at < B.length && !B[Q.at].length); if (Q.at < B.length) return;
    Q.at = 0; if (++Q.loop < LOOPS) { this.pops.push({ t: '♪', x: d.x, y: d.y - d.ry * 2, age: 0, c: '#7dff9b' }); return; }
    Q.loop = 0; Q.beat = (Q.beat + 1) % BEATS.length; Q.won = this.clock; this.confetti(); if (Q.beat) this.say('star'); else { this.party = 6; this.endAt = this.clock; this.say('cheer'); }
  },
  // Eşlik kare hızına bağlı kalmasın diye her sekizlik 0,12 saniye önceden sıraya konur.
  drumsBand(dt, Q) {
    Q.clock += dt; const next = Math.ceil(Q.clock / STEP); if ((Q.queued ??= -1) < next - 2) Q.queued = next - 2;   // uzun duraklamadan sonra geride kalan notalar çalınmaz
    while ((Q.queued + 1) * STEP < Q.clock + .12) {
      const i = ++Q.queued, wait = Math.max(0, i * STEP - Q.clock), [root, a, b] = CHORDS[(i / 8 | 0) % CHORDS.length], k = i % 8;
      try { if (BASS[k] != null) this.sound?.note(hz(root + BASS[k]), .5, .5, wait); if (k % 2) for (const m of [a, b]) this.sound?.note(hz(m), .16, .5, wait, 'marimba'); } catch (e) { console.warn(e); }
    }
    Q.step = Math.floor(Q.clock / STEP) % 8;
  },
  // Vuruş bir sekizliğe denk gelince yeşil halka çıkar. Kamera görüntüsü geriden geldiği için geç vuruşa daha çok pay verilir.
  drumsTime(d, Q) {
    const late = this.touch ? .09 : .14, off = Q.clock - Math.round((Q.clock - (this.touch ? 0 : .04)) / STEP) * STEP; if (off < -.08 || off > late) { Q.run = 0; return; }
    Q.good = this.clock; d.good = this.clock; if (++Q.run % 16 === 0) { this.confetti(); this.say('star'); }
  },
  drumsStrip() { const { U, W, H } = this, wide = W > H, x = U * .045, w = wide ? Math.min(U * .95, this.drumsSmall() ? W * (1 - 300 / (globalThis.innerWidth || W)) - x - U * .04 : W * .61 - x) : U * .61, h = U * (wide ? .1 : .085); return { x, y: U * (wide ? .025 : H > W * 1.6 ? .42 : .175), w, h, cell: w / 8 }; },
  drumsDraw(x, dt) {
    if (this.tourOn()) return this.tourDraw(x, dt); this.drumsBody(x); const Q = this.drums_; if (Q && (this.mode?.id === 'ogren' || this.mode?.id === 'grup')) this.drumsRow(x, Q);
  },
  // Davul takımı: üç boyutlu sahne açıldıysa oradan, açılmadıysa resimlerden.
  drumsBody(x) {
    const { U, W, H, clock } = this, kit = this.view?.scene?.kit ? this.view.scene : null, tour = this.tourOn(), want = tour ? [] : this.drumsWant(); x.lineJoin = x.lineCap = 'round';
    if (kit) { x.globalAlpha = this.touch ? 1 : .8;   // kamerada el ve yüz takımın ardından seçilir
      x.drawImage(kit.render({ W, H, U, clock, set: this.drumSet(), style: KITS.has(this.mode?.id) ? this.mode.id : 'rock', sticks: !!this.touch }), 0, 0, W, H); x.globalAlpha = 1; }
    for (const d of this.drumSet()) {
      const h = d.hit, { rx, ry } = d, next = want.includes(d.n), glow = next ? .5 + .5 * Math.sin(clock * 6) : 0; x.save(); x.translate(d.x, d.y + h * U * .012);
      const el = (a, b, y = 0) => { x.beginPath(); x.ellipse(0, y, a, b, 0, 0, TAU); }, s = rx * 2.5;
      if (next) { x.fillStyle = `rgba(255,203,46,${.3 + .3 * glow})`; el(rx * (1.2 + .08 * glow), Math.max(ry, rx * .75) * (1.2 + .08 * glow)); x.fill(); }
      if (!kit) { if (CYM.has(d.n)) { for (const [c, w] of [[INK, .016], ['#d5d5de', .009]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, U * .15); x.stroke(); } x.rotate(Math.sin(clock * 32) * h * .16 + (d.n === 'crash' ? -.12 : d.n === 'ride' ? .1 : 0)); }
      else if (d.n === 'kick') x.scale(1 + h * .06, .9 * (1 + h * .06)); else x.scale(1, 1 - h * .06);
      x.drawImage(sprite('d-' + d.n), -s / 2, -s / 2, s, s); }
      if (h > .02) { const good = d.good != null && clock - d.good < .3; x.globalAlpha = h; x.strokeStyle = good ? '#7dff9b' : '#fff'; x.lineWidth = U * (good ? .018 : .012); el(rx * (1.05 + (1 - h) * .35), ry * (1.05 + (1 - h) * .35)); x.stroke(); } x.restore();
      if (next) { const a = U * .03, y = d.y - Math.max(ry, rx * .5) - U * (.035 + .02 * glow); x.fillStyle = '#ffcb2e'; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.moveTo(d.x - a, y - a); x.lineTo(d.x + a, y - a); x.lineTo(d.x, y + a * .6); x.closePath(); x.stroke(); x.fill(); }
    }
  },
  // Ritim şeridi: her kutuda o an vurulacak davulun resmi durur, sıradaki kutu yanar.
  drumsRow(x, Q) {
    const { U, clock } = this, P = this.drumsStrip(), learn = this.mode.id === 'ogren', B = learn ? BEATS[Q.beat] : BEATS[4], now = learn ? Q.at : Q.step, fresh = learn && clock - Q.won < .5;
    x.save(); x.fillStyle = '#0d0a16c0'; x.strokeStyle = fresh || clock - Q.good < .15 ? '#7dff9b' : '#ffffff50'; x.lineWidth = U * .005; x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, U * .02); x.fill(); x.stroke();
    B.forEach((l, i) => {
      const X = P.x + (i + .5) * P.cell, Y = P.y + P.h * .5, past = learn && i < now, z = Math.min(P.cell, P.h) * (l.length > 1 ? .68 : .95) * (i === now ? 1.12 : 1);
      if (i === now) { x.fillStyle = learn ? '#ffcb2e' : '#ffffff40'; x.beginPath(); x.roundRect(X - P.cell * .47, P.y + P.h * .05, P.cell * .94, P.h * .9, U * .014); x.fill(); }
      if (!l.length) { x.fillStyle = '#ffffff70'; x.beginPath(); x.arc(X, Y, U * .006, 0, TAU); x.fill(); return; }
      x.globalAlpha = past ? .35 : 1; l.forEach((n, k) => { const y = Y + (l.length > 1 ? (k ? -1 : 1) * P.h * .2 : 0); x.drawImage(sprite('d-' + n), X - z / 2, y - z / 2, z, z); }); x.globalAlpha = 1;
    });
    // Öğrenirken altta tekrar sayısı: kaç kez daha çalınacağı.
    if (learn) for (let i = 0; i < LOOPS; i++) { x.fillStyle = i < Q.loop ? '#7dff9b' : '#ffffff70'; x.beginPath(); x.arc(P.x + P.w + U * .022, P.y + P.h * (.32 + .36 * i), U * .009, 0, TAU); x.fill(); }
    x.restore();
  },
});
const KITS = new Set(['elektronik', 'dunya']);
