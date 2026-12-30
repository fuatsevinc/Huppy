// Maske atölyesi: oyuncu kulak, burun ve şapka seçer, seçtikleri kameradaki kendi yüzüne oturur ve onunla birlikte hareket eder.
// Kamerasız oynarken ve yüz görünmezken maske maskota takılır. Yüzün yalnızca yeri kullanılır, görüntü cihazdan çıkmaz.
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import { T } from '../i18n/oyun.js';
import { readFace } from './face.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; }, mix = (a, b, f) => a + (b - a) * f;
export const HOLD = .55, LOOK = 4.5;
// Yer: [boy, sağa, aşağı, eğim]; birim yüzün alından çeneye boyu. Kulak ve şapka alından, burun burnun ucundan ölçülür. Kulak iki yana aynalanır.
export const EARS = { ayi: [.62, .43, -.17], kopek: [.95, .52, .2], tavsan: [1.25, .25, -.52, .1], fare: [.74, .5, -.2], inek: [.8, .52, -.12], tilki: [.78, .38, -.25, .14], kedi: [.76, .38, -.24, .14], fil: [1.15, .74, .2] };
export const NOSES = { ayi: [.62, 0, .08], kopek: [.8, 0, .1], tavsan: [.86, 0, .08], fare: [.8, 0, .05], inek: [.75, 0, .12], tilki: [.8, 0, .06], kedi: [.86, 0, .06], fil: [1.1, .06, .38] };
export const HATS = { parti: [1.05, 0, -.52], silindir: [1.3, 0, -.46], korsan: [1.5, 0, -.24], cicek: [1.2, 0, -.1], tac: [1, 0, -.34], hasir: [1.95, 0, -.16], bere: [1.55, 0, -.24] };
export const PARTS = { kulak: Object.keys(EARS), burun: Object.keys(NOSES), sapka: Object.keys(HATS) };
export const WILD = ['ayi', 'kopek', 'tavsan', 'fare', 'inek', 'tilki'];   // kendi resmi olan hayvanlar
const OTHER = { tac: 's-tac', hasir: 'c-hasir-sapka', bere: 'c-bere' }, picture = (slot, k) => slot === 'sapka' ? OTHER[k] || 'm-' + k : (slot === 'kulak' ? 'm-k-' : 'm-b-') + k;
// slots: sırayla seçilenler. show: örnek 'hayvan' ya da ezberlenecek 'maske'. n: tur sayısı.
export const RULES = { serbest: { slots: ['kulak', 'burun', 'sapka'], n: 5 }, hayvan: { slots: ['kulak', 'burun'], n: 6, show: 'hayvan' }, akilda: { slots: ['kulak', 'burun', 'sapka'], n: 6, show: 'maske' } };
GAMES.push({ id: 'mask', icon: 'maske', art: [...new Set([...Object.entries(PARTS).flatMap(([s, a]) => a.map(k => picture(s, k))), ...WILD.map(k => 'h-' + k), 'robot-sevinc'])], family: true, behind: true, modes: [{ id: 'serbest', stars: [3, 9, 15] }, { id: 'hayvan', stars: [8, 13, 17] }, { id: 'akilda', stars: [8, 13, 17] }] });
SPRITES.push('maske');
// Turlar: { want, opts }. want örnek maske (serbestte yok), opts her parça için duran seçenekler.
export function newMasks(mode) {
  const R = RULES[mode], bag = {}, take = k => { if (!bag[k]?.length) bag[k] = mixed(PARTS[k]); return bag[k].pop(); }, wild = mixed(WILD);
  return Array.from({ length: R.n }, (_, i) => { const want = !R.show ? null : R.show === 'hayvan' ? { kulak: wild[i], burun: wild[i] } : Object.fromEntries(R.slots.map(s => [s, take(s)])), n = R.show === 'hayvan' && i < 2 ? 2 : 4; return { want, opts: R.slots.map(s => mixed(want ? [want[s], ...mixed((R.show === 'hayvan' ? WILD : PARTS[s]).filter(k => k !== want[s])).slice(0, n - 1)] : mixed(PARTS[s]).slice(0, n))) }; });
}

Object.assign(Game.prototype, {
  maskPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, top = wide ? H * .31 : U * (slim ? .62 : .52), end = wide ? H * .885 : H - U * (slim ? .3 : .25), room = end - top, n = this.mask_?.opts.length || 4, rows = n / 2, r = Math.min(room / 5, W * .115), gap = Math.min((room - r * 2) / Math.max(1, rows - 1), r * 2.9), mid = (top + end) / 2, model = !!RULES[this.mode.id].show, z = wide ? H * .56 : Math.min(W * .6, room * (model ? .6 : .8));
    return { r, at: i => ({ x: i % 2 ? W - (wide ? W * .11 : r * 1.12) : wide ? W * .11 : r * 1.12, y: mid + ((i / 2 | 0) - (rows - 1) / 2) * gap }), bot: { x: W / 2, y: wide ? H * .64 : model ? top + z * .68 : mid + z * .1, z }, model: wide ? { x: W * .275, y: H * .46, r: Math.min(H * .15, W * .07) } : { x: W / 2, y: end - room * .14, r: Math.min(room * .14, W * .16) }, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 } };
  },
  maskSpots() { const Q = this.mask_; if (Q?.phase !== 'plan') return []; const P = this.maskPlace(); return Q.opts.map((k, i) => ({ id: i, k, r: P.r, ...P.at(i) })); },
  maskSlot() { return RULES[this.mode.id].slots[this.mask_.step]; },
  maskDeal() { const o = this.mask_, k = (o?.k ?? -1) + 1, list = o?.list || newMasks(this.mode.id), R = RULES[this.mode.id]; this.mask_ = { k, list, want: list[k].want, step: 0, opts: list[k].opts[0], worn: {}, wrong: 0, miss: 0, no: 9, bad: -1, phase: R.show === 'maske' ? 'look' : 'plan', t: 0, idle: 0, hold: {}, lock: null, face: o?.face, over: false }; },
  maskStars() { return Math.max(1, 3 - this.mask_.wrong); },
  mask(dt, hands) {
    this.stars = this.mode.stars; if (!this.mask_) this.maskDeal(); const Q = this.mask_, seen = hands.filter(h => !h.lost); Q.t += dt; Q.no += dt; this.maskFace(dt);
    if (Q.phase === 'won') { if (Q.t > 3.6) { if (Q.k >= Q.list.length - 1) { if (!Q.over) { Q.over = true; this.finish(); } } else this.maskDeal(); } return; }
    if (Q.phase === 'look') { if (Q.t > LOOK) { Q.phase = 'plan'; Q.t = 0; } return; }
    if (Q.phase === 'next') { if (Q.t > .6) { Q.step++; Object.assign(Q, { phase: 'plan', t: 0, idle: 0, miss: 0, bad: -1, hold: {}, opts: Q.list[Q.k].opts[Q.step] }); } return; }
    Q.idle += dt; if (Q.t < .4) return; const over = (h, b) => Math.hypot(h.l[8].x - b.x, h.l[8].y - b.y) < b.r * 1.12; if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.maskSpots()) { const on = !(Q.lock && Math.hypot(Q.lock.x - b.x, Q.lock.y - b.y) < b.r) && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; this.maskPick(b); return; } }
  },
  // Kameradaki en büyük yüz yumuşatılarak izlenir; kaybolursa kısa süre yerinde kalır, sonra maskot gelir.
  maskFace(dt) {
    const Q = this.mask_; if (this.touch) return; const f = (this.faces || []).map(f => readFace(f.p)).sort((a, b) => b.h - a.h)[0]; if (!f) { if (Q.face && (Q.face.gone += dt) > 1) Q.face = null; return; }
    const o = Q.face, e = o ? 1 - Math.exp(-dt * 20) : 1, ease = k => o ? { x: mix(o[k].x, f[k].x, e), y: mix(o[k].y, f[k].y, e) } : { x: f[k].x, y: f[k].y }; Q.face = { h: o ? mix(o.h, f.h, e) : f.h, a: o ? mix(o.a, Math.atan2(f.right.y, f.right.x), e) : Math.atan2(f.right.y, f.right.x), top: ease('top'), nose: ease('nose'), k: 1, big: 1, gone: 0 };
  },
  maskPick(b) {
    const Q = this.mask_, s = this.maskSlot(), last = Q.step === RULES[this.mode.id].slots.length - 1; Q.idle = 0;
    if (Q.want && Q.want[s] !== b.k) { Q.wrong++; Q.miss++; Q.no = 0; Q.bad = b.id; this.series = 0; this.say('miss', .8); return; }
    Q.worn[s] = { k: b.k, at: this.clock, from: { x: b.x, y: b.y } }; Q.no = 9; Q.t = 0; this.burst(b.x, b.y, '#ffd83d', 12); this.chime(Q.step * 3 + 2, .6); if (!last) { Q.phase = 'next'; return; }
    const n = this.maskStars(); Q.phase = 'won'; this.confetti(); this.gain(n, this.W / 2, this.H * .36); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star');
  },
  // İpucu: aynı parçada iki yanlıştan sonra ya da uzun beklenince doğru seçenek parlar.
  maskHint() { const Q = this.mask_; return Q.want && Q.phase === 'plan' && (Q.miss >= 2 || Q.idle > 12) ? Q.opts.indexOf(Q.want[this.maskSlot()]) : -1; },
  maskWord() { const Q = this.mask_, w = T.maskWords, show = RULES[this.mode.id].show; if (Q.phase === 'won') return show ? w[7] : w[6]; if (Q.phase === 'look') return w[5]; if (Q.no < 2.2) return w[8]; const s = Q.step; return show === 'hayvan' ? w[3 + s] : w[s]; },
  // Maskotun başı da yüz gibi ölçülür; o daha geniş olduğu için kulaklar açılır, şapkalar büyür.
  maskBot(x, y, z) { return { h: z * .44, a: 0, top: { x, y: y - z * .37 }, nose: { x, y: y - z * .125 }, k: 1.36, big: 1.18 }; },

  // ---- çizim
  // Parçaları yüze takar. look: { kulak, burun, sapka } ve her parçanın uçuşu için from ile at.
  maskWear(x, F, worn, wiggle = 0) {
    const t = this.clock, put = (slot, [s, dx, dy, a = 0], o, side = 1) => { const p = slot === 'burun' ? F.nose : F.top, X = dx * F.h * side * (slot === 'kulak' ? F.k : 1), Y = (dy + (F.k > 1 ? slot === 'kulak' ? dx * .36 : slot === 'sapka' ? .1 : 0 : 0)) * F.h, c = Math.cos(F.a), n = Math.sin(F.a), size = s * F.h * (slot === 'sapka' ? F.big : slot === 'kulak' ? F.big : 1), age = o.from ? t - o.at : 9, e = 1 - (1 - clamp(age / .45, 0, 1)) ** 3, boing = 1 + .22 * Math.exp(-Math.max(0, age - .4) * 5) * Math.sin(Math.max(0, age - .4) * 22), px = p.x + X * c - Y * n, py = p.y + X * n + Y * c; x.save(); x.translate(o.from ? mix(o.from.x, px, e) : px, o.from ? mix(o.from.y, py, e) : py); x.rotate((F.a + a * side) * e + (slot === 'kulak' ? side * Math.sin(t * 3.2 + (side > 0 ? .6 : 0)) * (.035 + wiggle) : 0)); x.scale(side * boing, boing); const z = mix(this.U * .12, size, e); x.drawImage(sprite(picture(slot, o.k)), -z / 2, -z / 2, z, z); x.restore(); };
    if (worn.sapka) put('sapka', HATS[worn.sapka.k], worn.sapka); if (worn.kulak) for (const s of [-1, 1]) put('kulak', EARS[worn.kulak.k], worn.kulak, s); if (worn.burun) put('burun', NOSES[worn.burun.k], worn.burun);
  },
  maskDraw(x) {
    const Q = this.mask_; if (!Q || this.over) return; const { U, W, H } = this, P = this.maskPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', show = RULES[this.mode.id].show, hint = this.maskHint();
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); }, pic = (k, X, Y, z, flip) => { x.save(); x.translate(X, Y); if (flip) x.scale(-1, 1); x.drawImage(sticker(k), -z / 2, -z / 2, z, z); x.restore(); };
    x.save(); x.lineCap = x.lineJoin = 'round';
    // Atölye: kamerasız oynarken perde, ahşap yer ve bayraklar; kamerada yalnızca bayraklar.
    if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9ac1'); g.addColorStop(1, '#ffd9a8'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff30'; for (let i = 0; i < 12; i += 2) x.fillRect(W * i / 12, 0, W / 12, H); const y = Math.min(H * .9, P.bot.y + P.bot.z * .4); x.fillStyle = '#c98246'; x.fillRect(0, y, W, H - y); x.fillStyle = '#a9652f'; x.fillRect(0, y, W, U * .012); x.beginPath(); x.ellipse(P.bot.x, P.bot.y + P.bot.z * .47, P.bot.z * .34, P.bot.z * .06, 0, 0, TAU); x.fillStyle = '#0000002e'; x.fill(); }
    x.globalAlpha = cam ? .85 : 1; for (let i = 0; i < 13; i++) { const X = W * (i + .5) / 13, Y = U * (.012 + .03 * Math.sin((i + .5) / 13 * Math.PI)); x.beginPath(); x.moveTo(X - W * .034, Y); x.lineTo(X + W * .034, Y); x.lineTo(X + Math.sin(t * 2 + i) * U * .004, Y + U * .05); x.closePath(); x.fillStyle = ['#ff4f8f', '#ffcb2e', '#34d1c4', '#8c5cf0'][i % 4]; x.fill(); } x.globalAlpha = 1;
    // Oyuncunun yüzü ya da maskot.
    let F = Q.face; if (!F) { const b = P.bot, y = b.y + (won ? -Math.abs(Math.sin(t * 5)) * b.z * .04 : Math.sin(t * 1.8) * b.z * .012); pic('robot-sevinc', b.x, y, b.z); F = this.maskBot(b.x, y, b.z); } this.maskWear(x, F, Q.worn, won ? .09 : 0);
    this.handsBehind?.(x);   // gerçek el maskenin önünde, seçeneklerin arkasında
    // Örnek: hayvanın kendisi ya da akılda tutulacak maske. Yanlıştan sonra maske kısa süre yeniden görünür.
    if (show && !won) { const look = Q.phase === 'look', big = look ? 1.5 + .04 * Math.sin(t * 5) : 1, m = { ...P.model, y: P.model.y - (look ? P.model.r * .5 : 0) }, open = show === 'hayvan' || look || Q.no < 2.2, r = m.r * big; x.beginPath(); x.arc(m.x, m.y, r, 0, TAU); x.fillStyle = '#fff4c9'; x.fill(); x.strokeStyle = '#ff9d00'; x.lineWidth = U * .008; x.stroke(); if (!open) label('?', m.x, m.y + r * .08, r * 1.2, r * 2, '#ffcb2e'); else if (show === 'hayvan') pic('h-' + Q.want.kulak, m.x, m.y, r * 2.35); else { const z = r * 1.6, y = m.y + z * .4; x.save(); x.beginPath(); x.rect(m.x - r * 2, m.y - r * 2, r * 4, r * 2); x.arc(m.x, m.y, r * .98, 0, TAU / 2); x.clip(); pic('robot-sevinc', m.x, y, z); this.maskWear(x, this.maskBot(m.x, y, z), Object.fromEntries(Object.entries(Q.want).map(([s, k]) => [s, { k }]))); x.restore(); } if (look) { x.beginPath(); x.arc(m.x, m.y, r * 1.02, -TAU / 4, -TAU / 4 + TAU * clamp(1 - Q.t / LOOK, 0, 1)); x.strokeStyle = '#ff4f8f'; x.lineWidth = U * .016; x.stroke(); } }
    // Seçenekler.
    const slot = this.maskSlot(); for (const b of this.maskSpots()) {
      const i = b.id, bad = Q.bad === i && Q.no < .7, X = b.x + (bad ? Math.sin(Q.no * 45) * b.r * .08 : 0), lit = i === hint, r = b.r * Math.min(1, Q.t * 4) * (lit ? 1.04 + .04 * Math.sin(t * 7) : 1), h = Q.hold[i] || 0; x.beginPath(); x.arc(X, b.y, r, 0, TAU); x.fillStyle = bad ? '#ffc2cb' : lit ? '#ffe27a' : '#fffdf4'; x.fill(); x.strokeStyle = bad ? '#d92c48' : lit ? '#ff9d00' : INK; x.lineWidth = U * (lit || bad ? .01 : .006); x.stroke(); const k = picture(slot, b.k); if (slot === 'kulak') { pic(k, X - r * .4, b.y, r * 1.35, true); pic(k, X + r * .4, b.y, r * 1.35); } else pic(k, X, b.y, r * (slot === 'burun' ? 2 : 1.72));
      if (h > .03 && cam) { x.beginPath(); x.arc(X, b.y, r * 1.06, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .016; x.stroke(); }
    }
    const w = P.text; label(this.maskWord(), w.x, w.y, w.z, w.w, Q.no < 2.2 && !won ? '#ffd0d6' : '#fff'); const n = this.maskStars(), S = P.stars; for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffcb2e' : '#ffffff60');
    x.restore();
  },
  // El seçeneklerin arkasında kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  maskFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
