// Mimik robotu: maskot oyuncunun yüzünü taklit eder. Kaş, göz, ağız ve baş hareketi ona geçer, bazı mimikler numara yaptırır, arada komik cevap verir.
// Aile yan yana gelince her yüzün kendi maskotu olur. Yüzün yalnızca hareketi okunur, kimin olduğu bulunmaz; görüntü ve noktalar cihazdan çıkmaz.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import { readFace } from './face.js';
import { drawRobotFace } from './robotface.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], f)) : a + (b - a) * f, pickOne = a => a[Math.random() * a.length | 0], mean = (...a) => a.reduce((s, v) => s + v, 0) / a.length;
export const KINDS = ['kas', 'kirp', 'gul', 'cat', 'agiz', 'opucuk', 'uyku', 'salla'];
const HATS = ['', 'parti', 'sapka', 'tac', 'kulaklik', 'bere'], FOOD = ['elma', 'karpuz', 'portakal', 'havuc', 'uzum'];
// Son yarıda iki mimik birden istenir. salla ve uyku başka mimikle birlikte yapılamaz.
export const PAIRS = [['kas', 'agiz'], ['kas', 'gul'], ['cat', 'opucuk'], ['kas', 'opucuk']];
export const HOLD = .3, PATIENCE = 8, GAGS = 12, CAUGHT = .5;
GAMES.push({ id: 'mimic', icon: 'mimik', art: [...FOOD, 'robot-merhaba', 'robot-sevinc', 'robot-uyku', 'robot-uzgun'], free: true, fingers: true, bare: true, family: true, faces: true, bot: true, modes: [{ id: 'serbest' }, { id: 'taklit', def: { free: false, time: 60 }, stars: [10, 22, 36] }, { id: 'gulme', def: { free: false, lives: 3 }, stars: [4, 8, 12] }] });
SPRITES.push('mimik');

// ---- yüzden mimiğe
const lift = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
// f: { p: yüz noktaları, s: yüz takibinin 0..1 arası mimik puanları }. Görüntü aynalıdır: oyuncunun ekranda soldaki gözü modelde "Right" adını taşır.
export function readMimic(f) {
  const F = readFace(f.p), s = k => f.s?.[k] || 0, { right: r, down: d } = F, side = (F.oval[8].x + F.oval[28].x) / 2, mid = { x: side, y: (F.oval[8].y + F.oval[28].y) / 2 }, n = F.nose;
  return {
    h: F.h, c: F.c, top: F.top, chin: F.chin, w: F.w, blink: [s('eyeBlinkRight'), s('eyeBlinkLeft')], raise: [mean(s('browInnerUp'), s('browOuterUpRight')), mean(s('browInnerUp'), s('browOuterUpLeft'))], frown: mean(s('browDownLeft'), s('browDownRight')), grin: mean(s('mouthSmileLeft'), s('mouthSmileRight')), jaw: Math.max(s('jawOpen'), f.s ? 0 : F.open * 2), puck: Math.max(s('mouthPucker'), s('mouthFunnel') * .9),
    yaw: clamp(((n.x - mid.x) * r.x + (n.y - mid.y) * r.y) / (F.w || 1) * 2.4, -1, 1), roll: clamp(Math.atan2(r.y, r.x), -.8, .8), pitch: clamp((((n.x - F.c.x) * d.x + (n.y - F.c.y) * d.y) / F.h - .23) * 5, -1, 1),
  };
}
const still = () => ({ up: [0, 0], down: 0, shut: [0, 0], smile: 0, open: 0, kiss: 0, yaw: 0, roll: 0, pitch: 0 });
// Bir yüzün mimiklerini kareler boyunca izler. Herkesin durgun yüzü başkadır; durgun hâl yavaşça öğrenilir ve çıkarılır.
export class Mimics {
  constructor() { this.v = still(); this.base = {}; this.asym = 0; this.wink = 0; this.side = 0; this.hold = 0; this.closed = 0; this.swings = []; this.dir = 0; this.edge = 0; this.on = new Set(); this.t = 0; this.time = Object.fromEntries(KINDS.map(k => [k, 0])); }
  rest(k, v, dt) { const b = this.base[k] ?? Math.min(v, .15); return this.base[k] = clamp(b + (v - b) * (1 - Math.exp(-dt * (v < b ? 3 : .04))), 0, .22); }
  // Döndürdüğü küme o an yapılan mimiklerdir. kirp ve salla kısa bir harekettir, görüldükten sonra bir süre açık kalır.
  step(m, dt) {
    this.t += dt; const less = (k, v, a, b) => { const z = this.rest(k, v, dt); return lift(v - z, a, b); }, e = 1 - Math.exp(-dt * 20), V = this.v;
    const [l, r] = m.blink, d = r - l, twist = Math.abs(m.yaw) > .5; this.asym += (Math.abs(d) < .1 ? d - this.asym : 0) * (1 - Math.exp(-dt * .5));
    // Göz kırpma: tek göz belirgin kapanır ya da göz, kaş çatılarak sıkıca yumulur. Olağan göz kırpışı iki gözde birden ve daha kısadır.
    const one = !twist && Math.abs(d - this.asym) > .2 && Math.max(l, r) > .4, squeeze = !twist && Math.max(l, r) > .5 && Math.min(l, r) > .3 && m.frown > .45; this.hold = one || squeeze ? this.hold + dt * (one ? 1 : .7) : Math.max(0, this.hold - dt * 2);
    if (this.hold > .07 && this.wink <= 0) { this.wink = .7; this.side = d - this.asym > 0 ? 1 : 0; } else if (!one && !squeeze) this.wink = Math.max(0, this.wink - dt);
    const w = this.wink > 0, to = { up: m.raise.map((v, i) => less('up' + i, v, .08, .45)), down: w ? 0 : less('down', m.frown, .12, .45), shut: w ? [this.side ? 0 : 1, this.side ? 1 : 0] : m.blink.map(v => twist ? 0 : lift(v, .24, .5)), smile: less('smile', m.grin, .15, .66), open: lift(m.jaw, .06, .42), kiss: less('kiss', m.puck, .12, .5), yaw: m.yaw, roll: m.roll, pitch: m.pitch };
    for (const k in V) V[k] = mix(V[k], to[k], e);
    // Baş sallama: kısa sürede sağa sola en az üç dönüş.
    if (this.dir >= 0 ? m.yaw > this.edge : m.yaw < this.edge) this.edge = m.yaw; else if (Math.abs(m.yaw - this.edge) > .35) { this.dir = this.dir >= 0 ? -1 : 1; this.edge = m.yaw; this.swings.push(this.t); }
    this.swings = this.swings.filter(t => this.t - t < 1.5); if (this.swings.length > 2) { this.swings = []; this.shook = .8; } this.shook = Math.max(0, (this.shook || 0) - dt);
    this.closed = !w && Math.min(...V.shut) > .6 && V.down < .6 ? this.closed + dt : 0; const up = mean(...V.up), on = { kas: up > .55, kirp: w, gul: V.smile > .6 && !w, cat: V.down > .6 && !w, agiz: V.open > .7, opucuk: V.kiss > .5 && V.open < .5, uyku: this.closed > .9, salla: this.shook > 0 };
    for (const k of KINDS) this.time[k] = on[k] ? this.time[k] + dt : 0; return this.on = new Set(KINDS.filter(k => on[k]));
  }
}
// Kamerasız oyunda basılan düğmenin verdiği yüz.
export function posed(on, t = 0) { const v = still(), o = new Set(on); if (o.has('kas')) v.up = [1, 1]; if (o.has('kirp')) v.shut = [0, 1]; if (o.has('gul')) v.smile = 1; if (o.has('cat')) v.down = 1; if (o.has('agiz')) v.open = 1; if (o.has('opucuk')) v.kiss = 1; if (o.has('uyku')) v.shut = [1, 1]; if (o.has('salla')) v.yaw = Math.sin(t * 14); return v; }

// ---- maskotun duruşları. R, izleyicinin solundaki elidir; el yeri gövdeye göredir.
const OPEN = [0, 0, 0, 0, 0], FIST = [1, 1, 1, 1, 1], SOFT = [.2, .25, .3, .35, .4];
export const BASE = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, hy: 0, hp: 0, hr: 0, s: 1, R: [-.84, -.72, .22], L: [.84, -.72, .22], Rp: [1, 0, -.35], Lp: [-1, 0, -.35], Rc: SOFT, Lc: SOFT, Rb: [0, 0], Lb: [0, 0], swirl: 1, lit: 1 };
export const POSE = {
  kas: { R: [-.98, -.02, .5], Rp: [1, 0, .5], Rc: OPEN, L: [.98, -.02, .5], Lp: [-1, 0, .5], Lc: OPEN },
  kirp: { R: [-.62, -.32, .85], Rp: [1, 0, .1], Rc: [-.35, 1, 1, 1, 1], hr: .1 },
  gul: { R: [-1.05, .4, .2], Rp: [.3, 0, 1], Rc: OPEN, L: [1.05, .4, .2], Lp: [-.3, 0, 1], Lc: OPEN },
  cat: { R: [-.62, -.62, .3], Rp: [0, 0, -1], Rc: FIST, L: [.62, -.62, .3], Lp: [0, 0, -1], Lc: FIST },
  agiz: { R: [-.72, -.35, .7], Rp: [.4, .6, 1], Rc: OPEN, L: [.72, -.35, .7], Lp: [-.4, .6, 1], Lc: OPEN },
  opucuk: { R: [-.3, -.36, .84], Rp: [1, -.2, .2], L: [.3, -.36, .84], Lp: [-1, -.2, .2] },
  uyku: { R: [-.62, -.86, .3], L: [.62, -.86, .3], swirl: .55, lit: .35, hp: .2, hr: .2, roll: .12 },
  salla: { R: [-1.15, -.05, .15], Rp: [0, -1, 0], Rc: OPEN, L: [1.15, -.05, .15], Lp: [0, -1, 0], Lc: OPEN },
  selam: { R: [-1.12, .3, .3], Rp: [0, 0, 1], Rc: OPEN, hr: -.08 },
};
POSE.uyan = POSE.kas; POSE.ters = POSE.salla; POSE.yakin = POSE.opucuk; POSE.kos = POSE.cat;
// Her numaranın en kısa süresi. Oyuncu mimiği sürdürdükçe numara da sürer.
const LAST = { kas: .9, kirp: 1.2, gul: 1.4, cat: 1.4, agiz: 1.7, opucuk: 1.6, uyku: 1.2, salla: 2.4, selam: 1.8, uyan: .9, ters: 2.6, yakin: 2.4, kos: 3.2 };
const SHOW = ['ters', 'gul', 'yakin', 'agiz', 'kos', 'salla', 'kas', 'uyku', 'opucuk', 'cat'];
const SAYS = { kas: 'launch', kirp: 'star', gul: 'go', cat: 'miss', opucuk: 'catch', salla: 'whoosh', uyan: 'launch', ters: 'whoosh', yakin: 'bounce', kos: 'whoosh' };

const newPal = (id, solo = false) => ({ id, solo, face: new Mimics(), v: still(), act: null, hat: 0, say: null, was: new Set(), quiet: 0, gone: 0, born: 0, seat: null, pose: structuredClone(BASE), bits: [], head: null, last: {} });

Object.assign(Game.prototype, {
  mimicStart() { this.mimic_ = { pals: [], round: 0, want: null, t: 0, phase: 'ask', got: new Set(), used: [], spoken: {}, gag: 0, smile: new Map(), press: new Map(), ha: [], food: 0 }; },
  mimicWipe() { for (const p of this.mimic_?.pals || []) { p.hat = 0; p.bits = []; p.say = null; } },
  mimic(dt, hands) {
    this.stars = this.mode.stars; if (!this.mimic_) this.mimicStart(); const Q = this.mimic_, solo = this.mode.id === 'gulme'; Q.t += dt;
    const faces = this.touch ? [] : (this.faces || []).map(f => ({ id: f.id, m: readMimic(f) })); if (this.touch) this.mimicPress(dt, hands); else this.mimicMeet(faces, solo);
    if (this.touch || solo) { if (!Q.pals.length) { Q.pals.push(newPal('sahne', true)); if (!solo) this.mimicDo(Q.pals[0], 'selam', true); } }
    const byId = new Map(faces.map(f => [f.id, f.m]));
    for (const p of Q.pals) {
      p.born += dt; p.quiet += dt; const m = byId.get(p.id); let on = new Set();
      if (this.touch && !solo) { on = new Set(Q.press.keys()); const to = posed(on, this.clock); for (const k in p.v) p.v[k] = mix(p.v[k], to[k], 1 - Math.exp(-dt * 16)); }
      else if (m) { p.gone = 0; p.m = m; on = p.face.step(m, dt); p.v = p.face.v; }
      else { p.gone += dt; p.face.wink = p.face.hold = p.face.shook = 0; for (const k in p.v) p.v[k] = mix(p.v[k], still()[k], 1 - Math.exp(-dt * 4)); }
      p.on = on; if (!solo) this.mimicReact(p, on); this.mimicMove(p, dt);
    }
    Q.pals = Q.pals.filter(p => p.solo || p.gone < 2.5); this.mimicSeats(dt);
    if (this.mode.id === 'taklit') this.mimicCopy(dt); else if (solo) this.mimicSerious(dt, faces, hands); else this.mimicChat();
  },
  // Yeni yüze maskot verilir. Kısa süre kaybolup dönen yüz eski maskotuna, yani şapkasına kavuşur.
  mimicMeet(faces, solo) {
    const Q = this.mimic_; if (solo) return; const free = Q.pals.filter(p => !p.solo && !faces.some(f => f.id === p.id));
    for (const f of faces) { if (Q.pals.some(p => p.id === f.id)) continue; const o = free.filter(p => p.m && Math.hypot(p.m.c.x - f.m.c.x, p.m.c.y - f.m.c.y) < f.m.h * 1.5)[0]; if (o) { free.splice(free.indexOf(o), 1); o.id = f.id; o.gone = 0; continue; } const p = newPal(f.id); p.m = f.m; p.hat = 0; Q.pals = Q.pals.filter(q => !q.solo); Q.pals.push(p); this.mimicDo(p, 'selam', true); }
    if (!Q.pals.length) { const p = newPal('bekler', true); Q.pals.push(p); this.mimicDo(p, 'selam'); p.say = { text: T.mimicWords[0], at: this.clock, long: 1e9 }; }
  },
  // Bir numara başlar. talk: maskot bir de laf eder.
  mimicDo(p, k, talk = false) {
    p.act = { k, t: 0 }; p.quiet = 0; if (SAYS[k]) this.say(SAYS[k], .9 + Math.random() * .25); if (k === 'kirp' && !p.solo || k === 'kirp' && this.touch) p.hat = (p.hat + 1) % HATS.length; if (k === 'agiz') p.act.food = FOOD[this.mimic_.food++ % FOOD.length]; if (talk) this.mimicSay(p, k);
  },
  mimicSay(p, k, text) {
    if (!text) { const list = T.mimicTalk[k]; if (!list) return; const S = this.mimic_.spoken, n = S[k] = S[k] === undefined ? Math.random() * list.length | 0 : (S[k] + 1) % list.length; text = list[n]; } p.say = { text, at: this.clock, long: 1.5 + text.length * .055 }; this.say('babble', .9 + Math.random() * .3);
  },
  // Mimik ilk görüldüğü anda numarayı başlatır; aynısı bitmeden yeniden başlamaz.
  mimicReact(p, on) {
    const Q = this.mimic_, copy = this.mode.id === 'taklit'; if (p.born < 1) { p.was = new Set(on); return; }
    if (p.act?.k === 'uyku' && !on.has('uyku') && p.act.t > .5) { this.mimicDo(p, 'uyan', !copy); p.was = new Set(on); return; }
    for (const k of ['salla', 'kirp', 'uyku', 'agiz', 'opucuk', 'cat', 'kas', 'gul']) {
      if (!on.has(k) || p.was.has(k) || this.clock - (p.last[k] ?? -9) < 1.3 || !['kirp', 'salla', 'uyku'].includes(k) && !this.touch && p.face.time[k] < (k === 'gul' ? .3 : .14)) continue; if (p.act && p.act.k !== 'selam' && p.act.t < .45) break;
      p.last[k] = this.clock; p.was.add(k); const mate = !copy && Q.pals.find(q => q !== p && !q.solo && q.last[k] !== undefined && this.clock - q.last[k] < 1); this.mimicDo(p, k, !copy && !mate && !(p.say && this.clock - p.say.at < 1.2));
      if (mate && this.clock - (Q.both ?? -9) > 4) { Q.both = this.clock; this.mimicSay(p, 'birlikte'); this.burst((p.seat.x + mate.seat.x) / 2, Math.min(p.seat.y, mate.seat.y), '#ffcb2e', 30, 1.3); this.say('cheer'); } break;
    }
    for (const k of p.was) if (!on.has(k)) p.was.delete(k);
  },
  // Uzun süre mimik gelmezse maskot kendisi laf atar.
  mimicChat() { const Q = this.mimic_, p = Q.pals[Math.random() * Q.pals.length | 0]; if (p && p.id !== 'bekler' && p.quiet > 8 && !(p.say && this.clock - p.say.at < p.say.long)) { this.mimicDo(p, pickOne(['selam', 'kas'])); this.mimicSay(p, 'sikil'); } else if (p?.id === 'bekler' && !p.act && p.quiet > 3) { p.act = { k: pickOne(['selam', 'gul', 'kas']), t: 0 }; p.quiet = 0; } },

  // ---- hareket: duruş hedefe yumuşakça gider, parçacıklar uçar
  mimicMove(p, dt) {
    const A = p.act, t = this.clock, v = p.v; if (A) { A.t += dt; const more = A.k === 'uyku' || ['gul', 'cat', 'kas', 'opucuk'].includes(A.k) ? p.on.has(A.k) && !p.solo || p.on.has(A.k) && this.touch : false; if (A.t > LAST[A.k] && !more) p.act = null; }
    const k = p.act?.k, u = p.act?.t || 0, to = { ...BASE, ...POSE[k] }; to.hy = (to.hy || 0) + v.yaw * .8; to.hr += -v.roll * 1.1; to.hp += clamp(v.pitch, -.5, .6) * .5; to.roll += -v.roll * .3; to.yaw += v.yaw * .25;
    let hop = Math.sin(t * 2.2) * .012, x = 0, s = 1; p.eyes = '';
    if (k === 'kas') { const q = u % .62 / .62; hop += u < .62 || p.on.has('kas') ? Math.sin(q * Math.PI) * (u < .62 ? .24 : .1) : 0; }
    if (k === 'uyan') hop += Math.sin(clamp(u / .55, 0, 1) * Math.PI) * .2;
    if (k === 'gul') { const b = t * 8; to.roll += Math.sin(b) * .16; to.yaw += Math.sin(b / 2) * .4; hop += Math.abs(Math.sin(b)) * .05; to.R = [-1.02, .1 + Math.sin(b) * .32, .3]; to.L = [1.02, .1 - Math.sin(b) * .32, .3]; }
    if (k === 'cat') x = Math.sin(t * 46) * .008;
    if (k === 'opucuk') { p.eyes = 'kalp'; to.hr += Math.sin(t * 4) * .1; }
    if (k === 'selam') to.R = [-1.12 + Math.sin(t * 11) * .12, .3, .3];
    if (k === 'salla') { if (u < .9) to.spin = u / .9 * TAU * 2; else { p.eyes = 'don'; to.roll += Math.sin(u * 6) * .22; x = Math.sin(u * 5) * .03; } }
    if (k === 'uyku') hop = -.03 + Math.sin(t * 1.6) * .02;
    if (k === 'ters') to.roll = Math.PI * clamp(Math.min(u / .5, (LAST.ters - u) / .4), 0, 1);
    if (k === 'yakin') { s = 1 + .75 * clamp(Math.min(u / .35, (LAST.yakin - u) / .3), 0, 1); p.eyes = ''; to.hr += Math.sin(t * 3) * .15; }
    if (k === 'kos') { x = Math.sin(u / LAST.kos * TAU) * .8; to.yaw = Math.cos(u / LAST.kos * TAU) * 1.2; to.roll = -Math.cos(u / LAST.kos * TAU) * .15; hop += Math.abs(Math.sin(u * 14)) * .04; }
    const e = 1 - Math.exp(-dt * 13); for (const n of Object.keys(BASE)) p.pose[n] = mix(p.pose[n], to[n], e); p.spin = to.spin || 0; if (k === 'ters') p.pose.roll = to.roll; p.off = { x, y: hop, s: mix(p.off?.s || 1, s, e) };
    // Yüz: oyuncununki, üstüne numaranınki.
    const f = { up: [...v.up], down: v.down, shut: [...v.shut], smile: Math.max(.35 * (1 - v.down) * (1 - v.kiss), v.smile), open: v.open, kiss: v.kiss, sad: 0, look: [clamp(v.yaw, -1, 1) * .6, clamp(-v.pitch, -1, 1) * .5], eyes: p.eyes, t }, show = p.solo || this.mode.id === 'gulme';
    if (show && !p.on.size) { if ((t * .31 + .2) % 1 < .035) f.shut = [1, 1]; if (k === 'kas' || k === 'ters') f.up = [1, 1]; if (k === 'gul' || k === 'selam' || k === 'kos') f.smile = 1; if (k === 'kos') f.up = [1, 0]; if (k === 'cat') f.down = 1; if (k === 'uyku') f.shut = [1, 1]; if (k === 'opucuk' || k === 'yakin') { f.kiss = k === 'yakin' ? 0 : 1; if (k === 'yakin') { f.up = [Math.max(0, Math.sin(u * 9)), Math.max(0, -Math.sin(u * 9))]; f.smile = 1; } } }
    if (k === 'agiz') { const c = u - .7; if (c < 0) f.open = 1; else { f.open = .25 + .3 * Math.sin(c * 26); if (!p.act.ate) { p.act.ate = true; this.say('bounce', 1.3); this.mimicBit(p, 'kirinti', 7); } } }
    const talk = p.say && this.clock - p.say.at; if (p.say && talk < Math.min(2, p.say.text.length * .05)) f.open = Math.max(f.open, .22 + .3 * Math.abs(Math.sin(talk * 15))); if (p.say && talk > p.say.long) p.say = null; if (k === 'uyan' && u < .5) f.up = [1, 1];
    p.look = f;
    const beat = k === 'gul' ? .3 : k === 'cat' ? .12 : k === 'opucuk' ? .25 : k === 'uyku' ? .7 : 0; if (beat && (p.beat = (p.beat || 0) - dt) <= 0) { p.beat = beat; this.mimicBit(p, { gul: 'nota', cat: 'buhar', opucuk: 'kalp', uyku: 'z' }[k], k === 'cat' ? 2 : 1); if (k === 'gul') this.chime(pickOne([0, 2, 4, 7, 9, 12]), .22); }
    if (k === 'kirp' && !p.act.star) { p.act.star = true; this.mimicBit(p, 'yildiz', 5); }
    for (const b of p.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.k === 'kirinti' || b.k === 'yildiz') b.vy += 1.6 * dt; } p.bits = p.bits.filter(b => b.t < b.life);
  },
  // Parçacık yerleri maskotun boyuna göredir: 0,0 resminin sol üstü, 1,1 sağ altı.
  mimicBit(p, k, n) {
    const h = p.head || { head: { x: .5, y: .22 }, mouth: { x: .5, y: .45 }, ears: [{ x: .25, y: .36 }, { x: .75, y: .36 }] }, r = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < n; i++) { const o = k === 'buhar' ? h.ears[i % 2] : k === 'kirinti' || k === 'kalp' ? h.mouth : h.head, s = i % 2 ? 1 : -1; p.bits.push({ k, x: o.x + (k === 'nota' ? r(-.3, .3) : 0), y: o.y + (k === 'z' ? .04 : 0), vx: k === 'buhar' ? s * r(.25, .5) : k === 'kirinti' || k === 'yildiz' ? r(-.6, .6) : r(-.14, .14), vy: k === 'kirinti' ? r(-.5, -.1) : k === 'yildiz' ? r(-.9, -.4) : r(-.32, -.18), t: 0, life: k === 'buhar' ? .6 : k === 'z' ? 2 : 1.2, a: r(-.4, .4), c: pickOne(['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a', '#b14bff']) }); }
    if (p.bits.length > 40) p.bits.splice(0, p.bits.length - 40);
  },
  // ---- yerler: tek kişide maskot yüzün boş yanında, ailede herkesin önünde durur
  mimicSeats(dt) {
    const Q = this.mimic_, { U, W, H } = this, tall = H > W, L = Q.pals, n = L.length, solo = L[0]?.solo && (this.touch || this.mode.id === 'gulme' || L[0].id === 'bekler'), P = this.mimicPlace(); if (!n) return;
    const S = this.touch ? P.bot.s : n === 1 ? tall ? Math.min(W * .8, H * .42) : Math.min(H * .6, W * .6) : tall ? Math.min(W / n * 1.25, H * .36) : Math.min(W / n * 1.1, H * .5), y = this.touch ? P.bot.y : H - S * (tall ? .5 : .46) - (tall ? U * .12 : 0); let list;
    if (this.touch) list = [[L[0], P.bot.x]];
    else if (n === 1) { const c = L[0].m || Q.near; if (c) { const x = c.c.x / W; if (Q.side == null || x > .58) Q.side = x > .5 ? -1 : 1; else if (x < .42) Q.side = 1; } const far = tall ? .2 : .3; list = [[L[0], solo && !c ? W / 2 : W / 2 + (Q.side ?? 1) * W * far]]; }
    else { const o = [...L].sort((a, b) => (a.m?.c.x ?? 0) - (b.m?.c.x ?? 0)), xs = o.map(p => clamp(p.m?.c.x ?? W / 2, S * .4, W - S * .4)), gap = Math.min(S * .8, (W - S * .8) / (n - 1)); for (let i = 1; i < n; i++) xs[i] = Math.max(xs[i], xs[i - 1] + gap); const over = xs[n - 1] - (W - S * .4); if (over > 0) { xs[n - 1] -= over; for (let i = n - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - gap); } list = o.map((p, i) => [p, xs[i]]); }
    const e = 1 - Math.exp(-dt * 6); for (const [p, x] of list) p.seat = p.seat ? { x: mix(p.seat.x, x, e), y: mix(p.seat.y, y, e), s: mix(p.seat.s, S, e) } : { x, y: H + S * .6, s: S };
  },
  mimicPlace() {
    const { U, W, H } = this, tall = H > W, slim = H > W * 1.5, step = tall ? W * .225 : Math.min(W * .098, H * .165), r = step * .44, low = tall ? H - U * (slim ? .36 : .33) : H * .8, cx = tall ? W / 2 : W * .43, card = tall ? { x: W / 2, y: U * (slim ? .52 : .47), h: U * .25 } : { x: W * .43, y: H * .15, h: H * .22 };
    // Kısa dik görüntüde (3:4 gibi) iki sıra düğme maskota yer bırakmaz; düğmeler iki yanına dizilir.
    if (tall && !slim) { const top = card.y + card.h * .5 + U * .03, gap = Math.min((H * .885 - top) / 4, U * .19), R = gap * .43; return { r: R, card, bot: { x: cx, y: (top + H * .885) / 2, s: Math.min(W * .74, H * .885 - top) }, at: i => ({ x: i < 4 ? R + U * .03 : W - R - U * .03, y: top + gap * (i % 4 + .5) }) }; }
    const s = tall ? Math.min(W * .95, (low - step * 1.5 - card.y - card.h * .5) * 1.1) : H * .62; return { r, card, bot: { x: cx, y: tall ? low - step - r - s * .5 : H * .43, s }, at: i => tall ? { x: cx + (i % 4 - 1.5) * step, y: low + ((i / 4 | 0) - 1) * step } : { x: cx + (i - 3.5) * step, y: low } };
  },

  // ---- kamerasız: düğmeler ve "ha" balonları
  mimicSpots() { const Q = this.mimic_; if (!Q || !this.touch) return []; if (this.mode.id === 'gulme') return Q.ha.filter(h => !h.dead).map(h => ({ ...this.mimicHa(h), h })); const P = this.mimicPlace(); return KINDS.map((k, i) => ({ ...P.at(i), r: P.r, k })); },
  mimicPress(dt, hands) {
    const Q = this.mimic_, S = this.mimicSpots(); for (const [k, t] of Q.press) { if (t - dt <= 0) Q.press.delete(k); else Q.press.set(k, t - dt); }
    for (const h of hands) { if (!h.tap) continue; const b = S.map(b => [Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y), b]).filter(([d, b]) => d < b.r * 1.15).sort((a, b) => a[0] - b[0])[0]?.[1]; if (b?.k) Q.press.set(b.k, b.k === 'uyku' ? 1.8 : 1.1); else if (b?.h) { b.h.dead = true; this.popped(b.x, b.y, '#ff7fae', b.r); this.say('pop', 1.2); } }
  },
  mimicHa(h) { const { U } = this, p = this.mimic_.pals[0]?.seat || { x: this.W / 2, y: this.H / 2 }, q = h.t / h.life; return { x: clamp(p.x + Math.cos(h.a) * q * this.W * .42, U * .08, this.W - U * .08), y: clamp(p.y - U * .1 + Math.sin(h.a) * q * this.H * .3, U * .2, this.H - U * .12), r: U * .075 }; },

  // ---- taklit: karttaki yüzü yap
  mimicDeal() {
    const Q = this.mimic_, n = Q.round++, late = this.left < 28 && n % 2 === 1; let w; if (late) do w = pickOne(PAIRS); while (PAIRS.length > 1 && w.join() === Q.used[0]); else { Q.bag = Q.bag?.length ? Q.bag : KINDS.filter(k => k !== 'uyku').sort(() => Math.random() - .5); if (!n) Q.bag = Q.bag.filter(k => k !== 'kas').concat('kas'); if (Q.bag.at(-1) === Q.used[0]) Q.bag.unshift(Q.bag.pop()); w = [Q.bag.pop()]; }
    Q.used = [w.join()]; Object.assign(Q, { want: w, t: 0, phase: 'ask', got: new Set() });
  },
  mimicCopy(dt) {
    const Q = this.mimic_; if (!Q.want) this.mimicDeal();
    // Önceki turdan kalan yüz sayılmasın diye ilk an beklenir; salla ve kirp o turda yapılmış olmalıdır.
    for (const p of Q.pals) { if (p.solo && !this.touch) continue; const ok = Q.t > .35 && Q.want.every(k => p.on.has(k)); p.near = ok ? (p.near || 0) + dt : 0; const need = Q.want.length === 1 && ['kirp', 'salla'].includes(Q.want[0]) ? .02 : this.touch ? .1 : HOLD; if (p.near < need || Q.got.has(p.id)) continue;
      const first = !Q.got.size; Q.got.add(p.id); const X = p.seat.x, Y = p.seat.y - p.seat.s * .35; this.gain(first ? (Q.t < 3 ? 3 : 2) + (Q.want.length > 1 ? 1 : 0) : 1, X, Y); this.burst(X, Y, '#ffcb2e', 18, 1); if (first) { Q.phase = 'ok'; Q.t = 0; this.streak(X, Y); this.say('star'); if (Q.round % 3 === 0) this.mimicSay(p, 'birlikte', pickOne(T.mimicYes)); } else this.say('catch', 1.2); }
    if (Q.phase === 'ok' ? Q.t > (Q.pals.length > 1 ? 1.5 : 1) : Q.t > PATIENCE) { if (Q.phase !== 'ok') { this.series = 0; this.say('whoosh'); } this.mimicDeal(); }
  },

  // ---- sakın gülme: maskot komiklik yapar, gülen can kaybeder
  mimicSerious(dt, faces, hands) {
    const Q = this.mimic_, p = Q.pals[0]; Q.near = faces.map(f => f.m).sort((a, b) => b.h - a.h)[0] || Q.near; if (this.ending > 0) return;
    if (Q.phase !== 'gag') { if (Q.t < (Q.gag || Q.lost ? 1.5 : .4)) return; if (Q.gag >= GAGS) { this.finish(); return; } Q.phase = 'gag'; Q.t = 0; Q.held = 0; const k = SHOW[Q.gag % SHOW.length]; Q.jokes ||= T.mimicJokes.map((_, i) => i).sort(() => Math.random() - .5); this.mimicDo(p, k); if (Q.gag % 3 === 2) p.hat = (p.hat + 1) % HATS.length; this.mimicSay(p, k, T.mimicJokes[Q.jokes[Q.gag % Q.jokes.length]]); if (this.touch) { const n = 2 + Math.min(3, Q.gag / 3 | 0); Q.ha = Array.from({ length: n }, (_, i) => ({ a: (i + Math.random() * .6) / n * TAU, t: -i * .45, life: Math.max(1.7, 2.7 - Q.gag * .08) })); } }
    let hit = null; if (this.touch) { for (const h of Q.ha) if (!h.dead && (h.t += dt) > h.life) { h.dead = true; hit = this.mimicHa(h); } }
    else for (const f of faces) { let s = Q.smile.get(f.id); if (!s) Q.smile.set(f.id, s = { face: new Mimics(), t: 0 }); s.face.step(f.m, dt); s.v = s.face.v.smile; s.m = f.m; s.t = s.v > .62 ? s.t + dt : 0; s.seen = this.clock; if (s.t > CAUGHT) { hit = { x: f.m.c.x, y: f.m.c.y }; s.t = 0; } }
    for (const [id, s] of Q.smile) if (this.clock - s.seen > 1) Q.smile.delete(id);
    if (hit) { Q.phase = 'rest'; Q.t = 0; Q.gag++; Q.lost = true; Q.ha = []; this.burst(hit.x, hit.y, '#ff7fae', 26, 1.2); this.mimicDo(p, 'gul'); this.mimicSay(p, 'gul', pickOne(T.mimicCaught)); this.lose(1.6); return; }
    if (Q.t > (this.touch ? 4 : 4.6) && !Q.ha.some(h => !h.dead)) { Q.phase = 'rest'; Q.t = .9; Q.gag++; Q.ha = []; this.gain(1, p.seat.x, p.seat.y - p.seat.s * .4); this.say('catch', 1 + Q.gag * .03); }
  },

  // ---- çizim
  mimicDraw(x) {
    const Q = this.mimic_; if (!Q || this.over) return; const { U, W, H } = this, mode = this.mode.id; x.save(); x.lineCap = x.lineJoin = 'round';
    if (mode === 'gulme' && !this.touch) for (const s of Q.smile.values()) if (this.clock - s.seen < .4) this.mimicMeter(x, s);
    if (this.touch) { const P = this.mimicPlace().bot, g = x.createRadialGradient(P.x, P.y, P.s * .1, P.x, P.y, P.s * .75); g.addColorStop(0, '#ffffff38'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const L = [...Q.pals].sort((a, b) => (b.off?.s || 1) < (a.off?.s || 1) ? 1 : -1); for (const p of L) if (p.seat) this.mimicBody(x, p);
    if (this.touch && mode === 'gulme') for (const b of this.mimicSpots()) { if (b.h.t < 0) continue; const w = 1 + .06 * Math.sin(this.clock * 14); x.beginPath(); x.arc(b.x, b.y, b.r * w, 0, TAU); x.fillStyle = '#ff7fae'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.stroke(); this.mimicText(x, T.mimicWords[2], b.x, b.y, U * .05, b.r * 1.7); }
    if (mode === 'taklit' && Q.want) this.mimicCard(x);
    if (this.touch && mode !== 'gulme') for (const b of this.mimicSpots()) { const on = Q.press.has(b.k); x.save(); x.translate(b.x, b.y); const z = on ? 1.1 : 1; x.scale(z, z); this.mimicFace(x, 0, 0, b.r, [b.k], on ? '#ffcb2e' : '#fff'); x.restore(); }
    for (const p of L) if (p.seat && p.say) this.mimicBubble(x, p); x.restore();
  },
  mimicBody(x, p) {
    const { x: X, y: Y, s: S0 } = p.seat, o = p.off || { x: 0, y: 0, s: 1 }, S = S0 * o.s, W = this.W, cx = X + (p.act?.k === 'kos' ? o.x * W * .4 : o.x * S), cy = Y - o.y * S, bot = this.view?.bot; let d = null;
    if (bot) { try { d = bot.draw(S, { ...p.pose, yaw: p.pose.yaw + (p.spin || 0), face: p.look }, this.clock, HATS[p.hat]); } catch (e) { if (!this.botFail) console.error(e); this.botFail = true; } }
    if (d) { p.head = d; x.drawImage(d.image, cx - S / 2, cy - S / 2, S, S); }
    else { const k = { uyku: 'robot-uyku', cat: 'robot-uzgun', gul: 'robot-sevinc', kas: 'robot-sevinc', opucuk: 'robot-sevinc' }[p.act?.k] || 'robot-merhaba', z = S * .85; x.save(); x.translate(cx, cy); x.rotate(-(p.pose.roll + p.pose.hr * .5)); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); }   // üç boyut açılamazsa resim oynar
    const at = (u, v) => [cx + (u - .5) * S, cy + (v - .5) * S], m = p.head?.mouth || { x: .5, y: .45 };
    if (p.act?.k === 'agiz' && p.act.t < .7) { const q = p.act.t / .7, z = S * (.26 - q * .12), [a, b] = at(mix(.95, m.x, q), mix(.75, m.y, q) - Math.sin(q * Math.PI) * .28); x.save(); x.translate(a, b); x.rotate(q * 5); x.drawImage(sticker(p.act.food), -z / 2, -z / 2, z, z); x.restore(); }
    for (const b of p.bits) { const [a, c] = at(b.x, b.y), f = 1 - b.t / b.life; x.save(); x.globalAlpha = Math.min(1, f * 2); x.translate(a, c); x.rotate(b.a); bit(x, b, S * .05); x.restore(); }
  },
  mimicText(x, s, X, Y, z, w, c = '#fff') { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z = z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); },
  // Bir ya da iki mimiği gösteren yuvarlak yüz; hareket ederek ne yapılacağını anlatır.
  mimicFace(x, X, Y, r, kinds, edge) {
    const t = this.clock, wave = .5 + .5 * Math.sin(t * 4), q = clamp(wave * 1.6, 0, 1), v = posed(kinds, t * .45), f = { up: v.up.map(a => a * q), down: v.down * q, shut: kinds.includes('uyku') ? v.shut : v.shut.map(a => a * (wave > .4 ? 1 : 0)), smile: kinds.includes('gul') ? .3 + .7 * q : kinds.some(k => k === 'cat' || k === 'opucuk') ? 0 : .35, open: v.open * q, kiss: v.kiss, look: [v.yaw * 1.6, 0] };
    x.save(); x.translate(X + v.yaw * r * .1, Y); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = '#0c0b22'; x.fill(); x.save(); x.clip(); const w = r * 2.5; x.translate(-w / 2, -w * .375 - r * .06); drawRobotFace(x, w, w * .75, f, { back: false }); x.restore(); x.strokeStyle = edge; x.lineWidth = r * .11; x.stroke(); x.restore();
  },
  mimicCard(x) {
    const Q = this.mimic_, { x: X, y: Y, h } = this.mimicPlace().card, { U, W } = this, ok = Q.phase === 'ok', text = Q.want.map(k => T.mimicAsk[KINDS.indexOf(k)]).join(' + '), z = h * .23, wide = H => { x.font = `700 ${z}px ${FONT}`; return Math.min(H, x.measureText(text).width + h * 1.35); }, w = wide(Math.min(W * .94, h * 5)), pop = 1 + .08 * Math.max(0, 1 - Q.t * 4); x.save(); x.translate(X, Y); x.scale(pop, pop);
    x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h * .5); x.fillStyle = ok ? '#1f9d4d' : '#4b2fb8'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .008; x.stroke();
    if (!ok) { x.beginPath(); x.roundRect(-w / 2 + h * 1.02, h * .3, (w - h * 1.4) * clamp(1 - Q.t / PATIENCE, 0, 1), h * .07, h * .035); x.fillStyle = '#ffcb2e'; x.fill(); }
    this.mimicFace(x, -w / 2 + h * .5, 0, h * .43, Q.want, '#fff'); x.font = `700 ${z}px ${FONT}`; const room = w - h * 1.25; this.mimicText(x, text, -w / 2 + h * 1.02 + room / 2 - h * .02, 0, z, room); x.restore();
  },
  // Başın üstündeki gülme ölçeri: dolarsa can gider.
  mimicMeter(x, s) {
    const { U } = this, m = s.m, w = m.h * .9, h = Math.max(U * .022, m.h * .09), X = clamp(m.top.x, w / 2 + U * .02, this.W - w / 2 - U * .02), Y = Math.max(U * .32, m.top.y - m.h * .32), q = clamp(s.v / .62, 0, 1); x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, h / 2); x.fillStyle = '#1c1430b0'; x.fill();
    if (q > .05) { x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, Math.max(h, w * q), h, h / 2); x.fillStyle = q > .85 ? '#ff3d5a' : q > .5 ? '#ffcb2e' : '#3ddc6b'; x.fill(); } x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, h / 2); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke();
  },
  mimicBubble(x, p) {
    const { U, W, H } = this, S = p.seat.s, n = this.mimic_.pals.length, wide = this.touch && W > H, copy = this.touch && !wide && this.mode.id === 'taklit'; if (copy) return;   // dik ekranda istek kartı balonun yerindedir
    const z = U * (n > 1 ? .036 : .043), max = wide ? U * .5 : Math.min(W * .8, n > 1 ? S * .95 : U * .62), t = this.clock - p.say.at, k = clamp(t * 6, 0, 1), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; x.font = `700 ${z}px ${FONT}`; const lines = wrap(p.say.text, max, s => x.measureText(s).width || 0), w = Math.max(...lines.map(l => x.measureText(l).width)) + z * 1.4, h = lines.length * z * 1.25 + z * .9;
    // Yatay ekranda düğmelerle oynarken maskotun üstünde yer yoktur, balon soluna açılır.
    const tip = wide ? { x: p.seat.x - S * .32, y: p.seat.y - S * .14 } : { x: p.seat.x, y: p.seat.y - S * (p.hat ? .4 : .34) }, X = wide ? Math.max(w / 2 + U * .02, tip.x - z * .8 - w / 2) : clamp(tip.x, w / 2 + U * .02, W - w / 2 - U * .02), Y = wide ? tip.y : Math.max(U * .3 + h / 2, tip.y - h / 2 - z * .5); x.save(); x.translate(tip.x, tip.y); x.scale(Math.max(.01, e), Math.max(.01, e)); x.translate(-tip.x, -tip.y); if (p.say.long - t < .25) x.globalAlpha = Math.max(0, (p.say.long - t) / .25);
    x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, z * .8); if (wide) { x.moveTo(X + w / 2 - 1, Y - z * .5); x.lineTo(X + w / 2 + z * .8, Y); x.lineTo(X + w / 2 - 1, Y + z * .5); } else { x.moveTo(tip.x - z * .5, Y + h / 2 - 1); x.lineTo(tip.x, Y + h / 2 + z * .8); x.lineTo(tip.x + z * .5, Y + h / 2 - 1); } x.strokeStyle = INK; x.lineWidth = U * .012; x.stroke(); x.fillStyle = '#fff'; x.fill(); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => x.fillText(l, X, Y + (i - (lines.length - 1) / 2) * z * 1.25)); x.restore();
  },
});
// Japoncada sözcük arası boşluk yoktur, orada harf harf bölünür.
export function wrap(text, max, width) { const cjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text), out = ['']; for (const p of cjk ? [...text] : text.split(' ')) { const last = out.at(-1), next = last ? last + (cjk ? '' : ' ') + p : p; if (last && width(next) > max && !/^[、。！？ー…」]$/.test(p)) out.push(p); else out[out.length - 1] = next; } return out; }
function bit(x, b, r) {
  x.fillStyle = b.c; x.strokeStyle = '#fff'; x.lineWidth = r * .25;
  if (b.k === 'kalp') { const s = r * 1.1; x.beginPath(); x.moveTo(0, s); x.bezierCurveTo(-s * 1.7, -s * .1, -s, -s * 1.3, 0, -s * .5); x.bezierCurveTo(s, -s * 1.3, s * 1.7, -s * .1, 0, s); x.fillStyle = '#ff3d7a'; x.stroke(); x.fill(); }
  else if (b.k === 'nota') { x.beginPath(); x.ellipse(-r * .3, r * .6, r * .55, r * .4, -.4, 0, TAU); x.rect(r * .08, -r * 1.1, r * .22, r * 1.7); x.rect(r * .08, -r * 1.1, r * .8, r * .4); x.stroke(); x.fill(); }
  else if (b.k === 'z') { x.font = `800 ${r * (1.6 + b.t)}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = r * .35; x.strokeStyle = INK; x.strokeText('Z', 0, 0); x.fillStyle = '#9fe8ff'; x.fillText('Z', 0, 0); }
  else if (b.k === 'buhar') { x.fillStyle = '#ffffffd0'; x.beginPath(); x.arc(0, 0, r * (.6 + b.t * 2.4), 0, TAU); x.fill(); }
  else if (b.k === 'yildiz') { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .55 : r * 1.2, a = i * TAU / 10; x.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } x.closePath(); x.fillStyle = '#ffcb2e'; x.stroke(); x.fill(); }
  else { x.beginPath(); x.arc(0, 0, r * .3, 0, TAU); x.fill(); }
}
