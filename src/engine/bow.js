// Kemanın kuralları ve sürümleri. Çalgının tutulması ve sesi music.js, ortak şerit, yankı ve eşlik wind.js içindedir.
// Ses yayın hızından, nota saptaki parmaktan gelir. Yayın yön değiştirmesi ya da durduktan sonra yeniden başlaması yeni bir yay sayılır.
import { Game } from './games.js';
import { COLORS, SCALES } from './music.js';
const TAU = Math.PI * 2, INK = '#1c1430', COUNT = 5, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
// Öğrenilen ezgiler beş notaya sığar: boş tel ve dört parmak. Ezgiler Do'dan yazılıdır, keman Sol'den çalar (UP).
export const BOW_SONGS = ['nese', 'jingle', 'saints'], BOW_NOTES = [60, 62, 64, 65, 67], UP = 7;
const SOUND = .06, QUIET = .04, AGAIN = .14;   // sesin duyulduğu ve bittiği güç; iki yay arasındaki en kısa süre

Object.assign(Game.prototype, {
  // Beş notanın sesi; ezgi sürümünde her yay sıradaki notayı çaldığı için boştur.
  bowNotes() { const id = this.mode.id; return this.mode.song ? null : id === 'ogren' ? BOW_NOTES.map(m => m + UP) : SCALES[id] || (id === 'grup' ? SCALES.duygulu : SCALES.neseli); },
  // ---- keman: soldaki el sapta parmaklarıyla notayı, sağdaki el yayın hızıyla sesi belirler
  violin(dt, hands) {
    if (this.tourOn() && this.bowMap(dt, this.touch ? (this.pts || []).map(p => ({ x: p.x, y: p.y, tap: p.hit })) : hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap })))) { this.held = null; this.padsOn = null; return; }
    if (this.touch) return this.violinTouch(dt);
    const g = this.grip(hands, dt, 'x', .9); g.angle = clamp(Math.atan2(g.B.y - g.A.y, g.B.x - g.A.x), -.9, .9); const h = g.low, n = g.press.slice(0, 4).findLastIndex(Boolean) + 1; let v = 0;
    // Gözden kaybolan elin yeri tahmindir; geri sıçraması yay çekmek sayılmaz.
    if (h && !h.lost) { const c = h.c, w = this.bowAt; if (w && w.id === h.id) { const dx = c.x - w.x, dy = c.y - w.y, sp = Math.hypot(dx, dy) / Math.max(dt, .001) / this.U; v = sp; this.go = { x: mix(this.go?.x || 0, dx, .4), y: mix(this.go?.y || 0, dy, .4) }; if (sp > .15) this.bowSide(Math.sign(this.go.x * Math.cos(g.angle + 1) + this.go.y * Math.sin(g.angle + 1))); } this.bowAt = { ...c, id: h.id }; } else this.bowAt = null;
    // Parmaklar hep birlikte inip kalkmaz; yerleşene kadar önceki nota sürer.
    const S = this.finger ||= { n, next: n, since: 0 }; if (n !== S.next) { S.next = n; S.since = 0; } else S.since += dt; if (S.since >= (this.mode.id === 'ogren' || this.mode.id === 'yanki' ? .12 : .06)) S.n = n;
    if (this.tourOn()) return this.bowTour(dt, v, S.n); this.bowed(v, S.n, dt, hands.length > 1);
  },
  bowSide(side) { if (!side) return; if (this.side && side !== this.side) this.turn = true; this.side = side; },
  // v: yayın hızı, n: seçili nota (0 boş tel), ready: oyuncu hazır mı.
  bowed(v, n, dt, ready = true) {
    const { song, id } = this.mode, S = this.bowNotes(), Q = this.windState(); this.power = mix(this.power || 0, clamp((v - .1) * 1.1, 0, 1), 1 - Math.exp(-dt * (v > .1 ? 14 : 7)));
    if (this.power < QUIET) { this.rest = true; this.side = 0; } this.rest ??= true;
    const on = this.power > SOUND, stroke = on && ((this.turn || this.rest) && this.clock > (this.cool || 0) || !song && n !== this.bowN);
    if (stroke) { if (this.rest) this.side = 0; else if (this.turn) this.power = Math.max(.1, this.power * .35); this.turn = this.rest = false; this.cool = this.clock + AGAIN; this.bowN = n; } else if (!on) this.turn &&= v > .1;   // yön değişince ses bir an kısılır, aynı nota da yeniden çalınmış duyulur
    let m = null, loud = this.power, c = n;
    if (song) { if (stroke) { this.now = this.songNext(); const T = this.tune, bar = T.list[T.i - 1].at / T.s.bar | 0; if (bar !== T.barAt || T.i === 1) { T.barAt = bar; this.windChord(T.s.acc[bar]); } c = this.now; } m = on ? this.now : null; }
    else if (id === 'ogren' || id === 'yanki') {
      // Biten ezgiden ve yankıdan sonra yayını hiç durdurmayan çocuk da ilerlesin: bir süre sonra durmuş sayılır.
      const now = this.clock, held = id === 'ogren' ? Q.next && stroke : Q.phase === 'good' && now - Q.won > 1.5 || Q.phase === 'bad' && now - Q.sad > 1.5; if (stroke) Q.map = null;
      const p = Array.from({ length: COUNT }, (_, i) => on && i === n), quiet = p.map(() => false), hits = stroke && !held ? [n] : [];
      const out = id === 'ogren' ? this.windLearn(held ? quiet : p, hits, Q) : this.windEcho(held ? quiet : p, hits, dt, ready, Q), robot = id === 'yanki' && Q.phase === 'tell'; c = held ? n : out.indexOf(true); if (robot) loud = .5;
      m = c < 0 || !robot && !on ? null : S[c]; if (robot && m != null && c !== Q.out) Q.glow = { k: c, at: now }; Q.out = robot ? c : -1;
    } else { if (id === 'grup') this.windBand(dt, Q); m = on ? S[n] : null; }
    if (m != null && (stroke || m !== this.playing)) this.puff = { m, c: COLORS[c % 6] }; this.playing = m;
    try { (this.voices ||= {}).bow ||= this.sound?.breath(this.kind.id); this.voices.bow?.set(m == null ? null : m + (this.kind.id === 'cocuk' ? 12 : 0), .05 + loud * .26); } catch (e) { console.warn(e); }
  },
  // Çalgıyı ve yayını çizer; sahneyi döndürür.
  violinHeld(x) {
    const g = this.held, { U } = this, s = this.drawHeld(x, 'violin', this.kind.id, [], 8.5, (s, k) => {
      s.pin(s.rig.a, g.A, g.angle || 0, k, clamp(g.yaw, -.4, .4), g.pitch * .4); const t = s.spot(s.rig.touch), h = this.touch ? this.bowHand(t, k) : g.low && { x: g.low.c.x, y: g.low.c.y } || { x: t.x + k * 16, y: t.y + k * 9 }, d = Math.hypot(h.x - t.x, h.y - t.y);
      if (d > k * 5 || !this.aim) this.aim = { x: (t.x - h.x) / (d || 1), y: (t.y - h.y) / (d || 1) }; s.bowTo(h, { x: h.x + this.aim.x * 100, y: h.y + this.aim.y * 100 }, k);
    });
    if (!g) return s; this.tapsDraw(x); if (s) { const p = s.spot(s.rig.touch); if (this.power > .06) for (let i = 0; i < 2; i++) this.bits.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * U * .5, vy: -U * Math.random() * .4, r: U * .004, c: '#ffe9a8', age: 0, life: .4 }); if (this.puff) { this.fly(s.spot(s.rig.bell), this.puff.m, this.puff.c); this.puff = null; } } return s;
  },
  violinDraw(x, dt) {
    if (this.tourOn()) return this.tourDraw(x, dt); this.violinHeld(x);
    this.drawNotes(x, dt); this.drawTune(x); this.askHands(x); this.bowShow(x);
  },
  // Beklenen notayı gösterir: kamerasız oyunda tuşu, kamerada basacak parmağın ucunu. Boş telde bütün parmaklar açıktır.
  bowShow(x) {
    const id = this.mode.id; if (id !== 'ogren' && id !== 'yanki' && id !== 'grup') return;
    const { U, clock } = this, Q = this.windState(), want = this.windWant(Q), z = .5 + .5 * Math.sin(clock * 7), ring = (p, r, c) => { for (const [q, w] of [[INK, .02], ['#fff', .013], [c, .006]]) { x.strokeStyle = q; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.stroke(); } };
    const point = (k, r) => {
      const c = COLORS[k]; if (this.touch) { const p = this.touchKeys()[k]; ring(p, p.r * r, c); return; } const h = this.held?.up; if (!h || this.askWind()) return;
      const tips = k ? [h.l[[8, 12, 16, 20][k - 1]]] : [8, 12, 16, 20].map(i => h.l[i]); for (const p of tips) ring(p, h.hs * .15 * r, c);
      const top = tips.reduce((a, b) => b.y < a.y ? b : a), y = top.y - h.hs * (.34 + .08 * z); x.fillStyle = c; x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.arc(top.x, y, U * .034, 0, TAU); x.fill(); x.stroke(); this.label(x, String(k), top.x, y, U * .042);
    };
    if (Q.glow && clock - Q.glow.at < .4) point(Q.glow.k, 1.08 + (clock - Q.glow.at) * .7); else if (want != null && !Q.next && clock - Q.won > .4) point(want, 1.12 + .16 * z);
    this.windRow(x);
  },
});
