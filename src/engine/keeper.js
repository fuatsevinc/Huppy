// Kaleci: şut uzaktan büyüyerek gelir, halka varacağı yeri gösterir; vardığında el, ayak ya da gövde yoldaysa kurtarılır. Ölçüler S (boy) birimindedir.
// Robot her şuttan önce sesle uyarır, kurtarışa sevinir, golden sonra yüreklendirir. Yazılar T.keeperSay içindedir, aynısı baloncukta görünür.
// Klasik: üç can, şutlar hızlanır, sonra falsolu ve art arda gelir. Kolay: iri ve yavaş top, 60 saniye, can gitmez. Penaltı: on atış, halka geç görünür.
import { Game, drawBall, sprite } from './games.js';
import { BODY_BONES } from './body.js';
import { T } from '../i18n/oyun.js';
import { wrapText } from './facts.js';
import { hush, speak, warm } from './speak.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const TIPS = [19, 20, 31, 32];   // iki el, iki ayak
export const PENALTIES = 10;
// READY: "Hazır ol! Şut geliyor!" sığsın diye ilk şuttan ve golden sonraki şuttan önceki bekleme. CHEER: sevinç sözünün, COMFORT: gol ve teselli sözünün süresi; sonraki uyarı onları kesmez.
export const READY = 2, CHEER = 1.3, COMFORT = 3;
const WORD = 1.35;   // baloncukta bir sözün kaldığı süre
// T: uçuş süresi (ilk, saniyede kısalma, en kısa), dokun: kamerasız oynarken aynısı. wind: vuruş öncesi bekleme. rush: oyun uzadıkça bekleme ve aralar bu orana iner. far: gövdeden uzaklık. ring: halkanın göründüğü an. late: top vardıktan sonra kurtarışın sayıldığı süre (kamera görüntüsü geriden gelir).
export const RULES = {
  klasik: { T: [1.75, .012, .8], dokun: [1.5, .01, .28], wind: 1.05, gap: [.3, .6], rush: .6, far: [.34, .62], reach: .17, ball: 1, ring: 0, late: .12, gold: [5, 8], curve: 18, pair: 32 },
  kolay: { T: [2.7, 0, 2.7], dokun: [2.2, 0, 2.2], wind: 1.05, gap: [.3, .5], far: [.4, .54], reach: .22, ball: 1.25, ring: -1, late: .25, soft: true },
  penalti: { T: [1.7, 0, 1.7], dokun: [1, 0, 1], wind: 1.2, gap: [.6, .9], far: [.34, .62], reach: .17, ball: 1, ring: .4, late: .12, count: PENALTIES, faster: .05 },
};

const { stop, finish } = Game.prototype, lang = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2);
Object.assign(Game.prototype, {
  stop(...a) { if (this.id === 'keeper') hush(); return stop.apply(this, a); },
  finish() { const was = this.over; finish.call(this); if (!was && this.over && this.keeper_) this.keeperTalk('end'); },
  keeperRules() { return RULES[this.mode?.id] || RULES.klasik; },
  keeperStart() {
    // Sürümler gelmeden önceki rekor klasik sürümde kalır.
    if (this.mode?.id === 'klasik') this.best = Math.max(this.best, Game.best(Game.key('keeper', null, null, this.touch)));
    return { saves: 0, run: 0, marks: [], goldIn: 5, side: 1, face: 'robot-merhaba', said: {}, talk: null, hop: -9, calm: true };
  },
  // Robot sırayla konuşur: her türün cümleleri dönüşümlü gelir. Ses kapalıysa baloncuk yeter.
  keeperTalk(...kinds) {
    const Q = this.keeper_, words = kinds.map(k => { const n = Q.said[k] = (Q.said[k] ?? -1) + 1, list = T.keeperSay[k]; return list[n % list.length]; });
    Q.talk = { words, kind: kinds[0], at: this.clock }; if (!this.sound || this.demo) return; try { speak(words, lang()); } catch (e) { console.warn(e); }
  },
  goal() { const { S, W } = this, c = this.cx ??= W / 2, h = Math.min(S * .95, W * .46); return { l: c - h, r: c + h, t: Math.max(S * .06, this.base.nose - S * .3), b: this.floor }; },
  // Şutu çeken robot kalenin üst köşesine yakın durur, oyuncunun yüzünü örtmez.
  keeperShooter() { const S = this.keeperUnit(), r = S * (this.half ? .08 : .11), g = this.goal(), x = this.cx + this.keeper_.side * Math.min(S * .32, (g.r - g.l) * .32); return { x, y: Math.max(g.t + S * .14, this.keeperClear(x) + r * 1.1), r }; },
  // Puanın, sürenin ve düğmelerin altına şut gelmez. Küçük ekranda düğmeler oyun alanının daha büyük bölümünü kaplar.
  keeperClear(x) { const { U, W } = this, small = Math.min(globalThis.innerWidth || 999, globalThis.innerHeight || 999) < 500; return x < U * .36 ? U * .24 : x > W - U * (small ? .85 : .42) ? U * (small ? .28 : .16) : 0; },
  // Dik telefonda yakın duran oyuncu kalenin bütün enini doldurur. O zaman yalnızca eller ve ayaklar kurtarır.
  keeperTight() { if (this.half) return true; const g = this.goal(); return (g.r - g.l) / 2 < this.S * .46; },
  // Top, halka, kurtarış payı ve eldiven kaleye göre büyür: dik telefonda yakın duran oyuncunun boyu ekranın eninin iki katıdır, boya göre çizilen halka ekranı kaplardı.
  keeperUnit() { const g = this.goal(); return Math.min(this.S, (g.r - g.l) / 2 / .42); },
  // Ayakları görünmeyen oyuncu yalnızca elleriyle kurtarır.
  keeperTips() { return this.half ? TIPS.slice(0, 2) : TIPS; },
  // Noktanın, kurtarış sayılan en yakın yere uzaklığı.
  keeperNear(s, p) { const d = i => Math.hypot(s.x - p[i].x, s.y - p[i].y); return this.keeperTight() ? Math.min(...this.keeperTips().map(d)) : Math.min(d(0), ...TIPS.map(d), ...BODY_BONES.map(([a, b]) => seg(s, p[a], p[b]))); },
  // Oyuncunun o an durduğu yere düşen şut emeksiz kurtarılırdı: birkaç yer denenir, uzak olan seçilir.
  keeperAim(R, hip) {
    const p = this.body?.p; let best = null, far = -1;
    for (let i = 0; i < 24; i++) { const s = this.keeperSpot(R, hip), d = p ? this.keeperNear(s, p) : 9e9; if (d > far) { best = s; far = d; } if (d > this.keeperUnit() * (R.reach + .05)) break; }
    return best;
  },
  keeperSpot(R, hip) {
    const { S } = this, g = this.goal();
    if (this.keeperTight()) { const K = this.keeperUnit(), x = rnd(g.l + K * .1, g.r - K * .1); return { x, y: Math.max(rnd(this.base.nose - S * .1, this.half ? Math.min(this.base.hip, this.H * .78) : this.base.hip + S * .2), this.keeperClear(x) + K * .14) }; }
    const l = g.l + S * .12, r = g.r - S * .12; let side = Math.random() < .5 ? -1 : 1;
    // Kenarda duran oyuncunun üstüne düşen top emeksiz kurtarılırdı: yer olmayan yana şut çekilmez.
    if (side < 0 ? hip.x - l < S * R.far[0] : r - hip.x < S * R.far[0]) side = -side;
    const top = R.soft ? this.base.nose - S * .08 : g.t + S * .15, low = R.soft ? this.base.hip + S * .12 : g.b - S * .1;
    const x = clamp(hip.x + side * S * rnd(...R.far), l, r); return { x, y: Math.max(rnd(top, low), this.keeperClear(x) + S * R.reach) };
  },
  keeper(dt) {
    const { S, body: { p } } = this, R = this.keeperRules(), Q = this.keeper_ ||= this.keeperStart(), hip = mid(p[23], p[24]); this.stars = this.mode?.stars; this.shots ||= []; this.nets ||= [];
    for (const o of this.nets) { o.t += dt; o.vy += S * 1.6 * dt; o.y = Math.min(this.floor - o.r, o.y + o.vy * dt); o.a += dt * 3; } this.nets = this.nets.filter(o => o.t < .8);
    const n = Q.marks.length, full = R.count && n + this.shots.length >= R.count;
    if (!this.shots.length && !full && (this.next -= dt) <= 0) {
      const ready = !n && !Q.warned || Q.fell, pace = R.rush ? Math.max(R.rush, 1 - this.t / 150) : 1, wind = ready ? READY : R.wind * pace; Q.calm = pace > .8; Q.warned = true; Q.fell = false;
      const [first, k, least] = this.touch ? R.dokun : R.T, time = Math.max(least, first - this.t * k) - (R.faster || 0) * n, last = R.count && n === R.count - 1, two = R.pair && this.t > R.pair && Math.random() < .3;
      Q.side = Math.random() < .5 ? -1 : 1; Q.face = 'robot-tamam'; const from = this.keeperShooter();
      for (let i = 0; i < (two ? 2 : 1); i++) { const gold = R.gold ? --Q.goldIn < 0 : !!last; if (gold && R.gold) Q.goldIn = Math.round(rnd(...R.gold)); this.shots.push({ ...this.keeperAim(R, hip), sx: from.x, sy: from.y + from.r, t: -wind - i * .7, T: time, a: 0, gold, curve: R.curve && this.t > R.curve && Math.random() < .5 ? rnd(.12, .22) * (Math.random() < .5 ? -1 : 1) : 0 }); }
      this.next = rnd(...R.gap) * pace; const kind = two ? 'two' : this.shots[0].gold ? 'gold' : 'shot'; this.keeperTalk(...(ready ? ['ready', kind] : [kind]));
    }
    for (const s of this.shots) {
      const was = s.t; s.t += dt; if (was < 0 && s.t >= 0) this.say('kick'); if (s.t < 0) continue; s.a += dt * 7; if (s.t < s.T) continue;
      if (this.keeperBlocks(s, p, hip, this.keeperUnit() * R.reach)) this.keeperSave(s, p, hip, Q, R); else if (s.t > s.T + R.late) { this.keeperMiss(s, Q, R); if (this.over) return; }
    }
    this.shots = this.shots.filter(s => !s.dead); if (full && !this.shots.length && !this.ending) this.ending = CHEER;   // son söz bitsin
  },
  // Hızlı uzanan el iki kare arasında topun üstünden geçerse o da sayılır.
  keeperBlocks(s, p, hip, R) {
    return this.keeperNear(s, p) < R || !this.keeperTight() && Math.abs(s.x - hip.x) < this.S * .1 && s.y > p[11].y && s.y < hip.y
      || this.keeperTips().some(i => { const j = this.joint(i); return seg(s, { x: j.px, y: j.py }, j) < R; });
  },
  keeperSave(s, p, hip, Q, R) {
    const S = this.keeperUnit(), both = [19, 20].every(i => Math.hypot(p[i].x - s.x, p[i].y - s.y) < S * (R.reach + .05)); s.dead = true; Q.saves++; Q.run++; Q.marks.push(true); Q.face = 'robot-sevinc'; Q.hop = this.clock; this.series = Q.run; this.bestSeries = Math.max(this.bestSeries, Q.run);
    this.gain((s.gold ? 3 : 1) + (both ? 1 : 0), s.x, s.y); this.burst(s.x, s.y, s.gold ? '#ffcb2e' : '#7dff9b', s.gold ? 40 : 24, s.gold ? 1.3 : 1); this.say(s.gold ? 'star' : 'save');
    // Oyun hızlanınca her kurtarışa söz yetişmez: o zaman yalnızca özel olanlar ve her üçüncüsü söylenir.
    if (s.gold || Q.calm || Q.run % 5 === 0 || Q.run % 3 === 0) { this.keeperTalk(s.gold ? 'star' : Q.run % 5 === 0 ? 'run' : 'save'); this.next = Math.max(this.next, CHEER); }
    if (!both) this.bits.push({ ball: true, x: s.x, y: s.y, vx: (s.x - hip.x) * 2.5, vy: -S * .7, r: S * .1 * R.ball, age: 0, life: .8, a: 0, spin: 6 });
    if (Q.run % 10 === 0) this.confetti();
    // Klasik sürümde her yirminci kurtarış, eksikse bir can geri verir.
    if (this.def.lives && Q.saves % 20 === 0 && this.lives < this.def.lives) { this.lives++; this.pops.push({ t: '+1 ♥', x: hip.x, y: this.base.nose, age: 0, c: '#ff8aa0' }); this.say('level'); }
  },
  keeperMiss(s, Q, R) {
    s.dead = true; Q.run = this.series = 0; Q.marks.push(false); Q.face = 'robot-tamam'; Q.fell = true; this.nets.push({ x: s.x, y: s.y, r: this.keeperUnit() * .1 * R.ball, vy: 0, a: s.a, t: 0 });
    const long = Q.calm && !this.def.time; this.next = Math.max(this.next, long ? COMFORT : CHEER); if (R.soft) this.say('bounce'); else this.say('goal');
    if (!R.soft) this.pops.push({ t: T.goal, x: s.x, y: s.y, age: 0, c: '#ff5a6e' }); if (this.def.lives) this.lose(); else if (!R.soft) this.flash = .5;
    // Süreli sürümde zaman gitmesin diye gol ve teselli sözü dönüşümlü gelir.
    this.keeperTalk(...(this.over ? ['goal', 'end'] : long ? ['goal', 'cheer'] : this.def.time && Q.marks.filter(m => !m).length % 2 === 0 ? ['cheer'] : ['goal']));
  },
  // Robotun söylediği, ağzının yanındaki baloncukta. Dik ekranda başının üstünde (orada puan ya da düğme varsa altında), yatay ekranda dış yanında, orada yer yoksa altında durur: puanı ve düğmeleri örtmez.
  keeperBubble(x, k) {
    const Q = this.keeper_, a = Q.talk ? this.clock - Q.talk.at : 9, i = a / WORD | 0, text = Q.talk?.words[i]; if (!text) return;
    const { U, W, H } = this, tall = H > W, out = Q.side, glad = ['save', 'star', 'run'].includes(Q.talk.kind), big = U * (tall ? .05 : .046), pad = big * .6, edge = U * .03, free = (out < 0 ? k.x - U * .36 : W - edge - k.x) - k.r * 1.3, side = !tall && free > U * .34; x.save();
    const { z, lines } = wrapText(x, text, (side ? Math.min(free, W * .4) : W * .62) - pad * 2, big * 3.4, big), w = Math.max(...lines.map(l => x.measureText(l).width)) + pad * 2, h = lines.length * z * 1.15 + pad * 1.2, way = tall && k.y - k.r * 1.35 - h > this.keeperClear(k.x) ? -1 : 1;
    const X = side ? k.x + out * (k.r * 1.3 + w / 2) : clamp(k.x, edge + w / 2, W - edge - w / 2), Y = side ? k.y : k.y + way * (k.r * 1.35 + h / 2), f = a - i * WORD, pop = f < .18 ? .6 + .4 * Math.sin(f / .18 * Math.PI / 2) : 1, tip = z * .45;
    x.translate(X, Y); x.scale(pop, pop); x.fillStyle = glad ? '#7dff9b' : Q.talk.words[i] === T.keeperSay.goal[0] ? '#ffcb2e' : '#fff'; x.strokeStyle = INK; x.lineWidth = U * .008; x.lineJoin = 'round'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, z * .7); x.stroke(); x.fill();
    x.beginPath(); if (side) { const c = -out * w / 2; x.moveTo(c + out, -tip); x.lineTo(c - out * tip, 0); x.lineTo(c + out, tip); } else { const c = clamp(k.x - X, -w / 2 + z, w / 2 - z), y = -way * h / 2; x.moveTo(c - tip, y + way); x.lineTo(c, y - way * tip); x.lineTo(c + tip, y + way); } x.fill();
    x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, j) => x.fillText(l, 0, (j - (lines.length - 1) / 2) * z * 1.15 + z * .04)); x.restore();
  },
  keeperDraw(x) {
    if (!this.warm_ && this.sound && !this.demo) { this.warm_ = true; warm(Object.values(T.keeperSay).flat(), lang()); }   // sözler ilk şuttan önce insin
    if (!this.base) return; const { S, clock } = this, R = this.keeperRules(), Q = this.keeper_, g = this.goal(); x.strokeStyle = '#ffffff40'; x.lineWidth = S * .005; x.beginPath(); for (let i = 1; i < 12; i++) { const X = g.l + (g.r - g.l) * i / 12; x.moveTo(X, g.t); x.lineTo(X, g.b); } for (let i = 1; i < 8; i++) { const Y = g.t + (g.b - g.t) * i / 8; x.moveTo(g.l, Y); x.lineTo(g.r, Y); } x.stroke();
    for (const [c, w] of [[INK, .045], ['#fff', .028]]) { x.strokeStyle = c; x.lineWidth = S * w; x.lineJoin = 'round'; x.beginPath(); x.moveTo(g.l, g.b); x.lineTo(g.l, g.t); x.lineTo(g.r, g.t); x.lineTo(g.r, g.b); x.stroke(); }
    if (!Q || !this.shots || !this.nets) return;   // ekran yeni döndüyse şutlar ilk adımda kurulur
    for (const o of this.nets) { x.globalAlpha = 1 - o.t / .8; drawBall(x, 'yıldıztop', o.x, o.y, o.r, o.a); } x.globalAlpha = 1;
    const k = this.keeperShooter(), wait = this.shots[0]?.t < 0 ? Math.max(0, 1 + this.shots[0].t / .5) : 0, joy = clamp(1 - (clock - Q.hop) / .9, 0, 1), jump = Math.abs(Math.sin((clock - Q.hop) * 10)) * joy * k.r * .5, z = k.r * 2.4, bend = wait ? Math.sin(wait * Math.PI) * .25 : 0;
    x.save(); const p = this.body?.p, head = p?.[0]; if (head && Math.hypot(head.x - k.x, head.y - k.y) < this.keeperUnit() * .24) x.globalAlpha = .3; x.translate(k.x, k.y + z / 2 + Math.sin(clock * 3) * S * .006 - jump); x.scale(1 + bend * .5, 1 - bend); x.drawImage(sprite(Q.face), -z / 2, -z, z, z); x.restore();
    // Kamerada yalnızca eller kurtarırken eldivenler bunu gösterir.
    if (p && !this.touch && this.keeperTight()) for (const i of [19, 20]) if (p[i].v > .3) { const w = this.keeperUnit() * .17; x.drawImage(sprite('eldiven'), p[i].x - w / 2, p[i].y - w / 2, w, w); }
    this.keeperBubble(x, k);
    for (const s of this.shots) this.keeperShot(x, s, R);
    if (R.count) this.keeperMarks(x, Q, R);
  },
  keeperShot(x, s, R) {
    const S = this.keeperUnit(), k = clamp(s.t / s.T, 0, 1), e = k * k, r = S * (.025 + .085 * e) * R.ball, X = s.sx + (s.x - s.sx) * k + Math.sin(k * Math.PI) * s.curve * S, Y = s.sy + (s.y - s.sy) * k - Math.sin(k * Math.PI) * S * .12, near = S * (R.reach - .06), g = this.goal();
    if (k >= R.ring && (s.t >= 0 || R.ring < 0)) {
      x.strokeStyle = s.gold ? '#ffcb2e' : k > .7 ? '#ff3d5a' : '#fff'; for (const [c, w] of [[INK, .022], [x.strokeStyle, .013]]) { x.strokeStyle = c; x.lineWidth = S * w; x.beginPath(); x.arc(s.x, s.y, near + S * (R.soft ? .11 : .16) * (1 - k), 0, TAU); x.stroke(); }
      if (s.gold) { const z = S * .13 * (1 - k * .5); x.globalAlpha = .9; x.drawImage(sprite('yıldız'), s.x - z / 2, s.y - z / 2, z, z); x.globalAlpha = 1; }
    }
    if (s.t < 0) return; x.fillStyle = `rgba(13,10,22,${(.1 + .3 * e).toFixed(2)})`; x.beginPath(); x.ellipse(X, g.b - S * .02 * (1 - k), r * 1.05, r * .24, 0, 0, TAU); x.fill();
    if (s.gold) { x.fillStyle = '#ffcb2e70'; x.beginPath(); x.arc(X, Y, r * 1.35, 0, TAU); x.fill(); } drawBall(x, 'yıldıztop', X, Y, r, s.a, s);
  },
  // Penaltıda puanın altında on ışık: yeşil kurtarış, kırmızı gol, beyaz sıradaki atışlar.
  keeperMarks(x, Q, R) {
    const { U, W, H } = this, r = U * .016, d = r * 2.7, X0 = U * .045, Y0 = U * (H > W ? .22 : .2); x.save(); x.fillStyle = '#0d0a16b8'; x.beginPath(); x.roundRect(X0, Y0, d * 5 + r, d * 2 + r, r * 1.3); x.fill(); x.lineCap = 'round';
    for (let i = 0; i < R.count; i++) { const m = Q.marks[i], X = X0 + d * (i % 5 + .5) + r / 2, Y = Y0 + d * ((i / 5 | 0) + .5) + r / 2; x.fillStyle = m == null ? '#ffffff80' : m ? '#1fc24a' : '#ff3d5a'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); if (m == null) continue; x.strokeStyle = '#fff'; x.lineWidth = r * .3; x.beginPath(); if (m) { x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); } else { x.moveTo(X - r * .4, Y - r * .4); x.lineTo(X + r * .4, Y + r * .4); x.moveTo(X + r * .4, Y - r * .4); x.lineTo(X - r * .4, Y + r * .4); } x.stroke(); }
    x.restore();
  },
});
