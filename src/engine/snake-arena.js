// Robot Konvoyu'nun çevrimiçi alanı: 40 ve daha çok oyuncu aynı büyük ovada konvoy uzatır. Kurallar net/field.js içinde, bağlantı net/link.js içindedir.
// Burada oyuncunun kendi robotu beklemeden yürütülür, ötekiler gelen iletilerin arasını doldurarak çizilir.
import { Game } from './games.js';
import { boardText } from './checkers.js';
import { namePen } from './adlar.js';
import { drawMini, MINIS } from './snake.js';
import { cars, D, mark, PLACES, SIZE, TURN, walk, wrap } from '../net/field.js';
import { address, Link } from '../net/link.js';
import { WORLDS } from '../net/worlds.js';
import { players } from '../scripts/oyuncu.js';
import { curled } from './swing.js';
import { actPlace } from './kol.js';
import { fill, T } from '../i18n/oyun.js';

// Kamera, robotun son bir tam dönüşteki yerlerinin ortasına bakar (SPIN saniye): robot kendi etrafında dönerken görüntü durur, düz giderken robot ortada kalır.
const SPIN = Math.PI * 2 / TURN;
const TAU = Math.PI * 2, INK = '#1c1430', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), LATE = .13, HOLD = 40;
// Her konvoyun iki rengi vardır; 48 oyuncunun hiçbiri ötekiyle aynı ikiliyi almaz.
export const pair = id => [id % 8, (id % 8 + 1 + (id / 8 | 0)) % 8];
const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

const turned = Game.prototype.turned;
// Öbür ortak alanların kendi işlevleri, oyunun kimliğiyle: keep, fix, see, at, land ve isteğe bağlı hear, spot (haritadaki yeri), free (turbo hep açık), world (tek kişilik sürümün cihazdaki alanı), note (haritanın altındaki satırlar), worn (robotlar görünür, oyuncunun tasarımı da gider), high (adlar ekranın üstüne kadar yazılır). Yoksa Robot Konvoyu'nunkiler çalışır.
export const KITS = {};
Object.assign(Game.prototype, {
  // Ekran dönünce bağlantı ve alan sürer.
  turned(...a) { const g = turned.apply(this, a); if (this.arena_) g.arena_ = this.arena_; return g; },
  arenaOpen() {
    const A = this.arena_ = { food: new Map(), snaps: [], me: null, dir: undefined, happy: 9, t: 0, falls: null, got: null, top: [], map: [], names: new Map(), looks: new Map(), people: 0, total: 0, rank: 0, eye: null, clock: 0, lead: null, off: 0 };
    const own = KITS[this.id]?.world && this[KITS[this.id].world](); A.link = new Link(m => this.arenaHear(A, m), own ? '' : address(), own || WORLDS[this.id]); A.link.keep = KITS[this.id] ? () => this[KITS[this.id].keep](A) : () => A.me && A.me.state === 'yuru' ? { x: A.me.x, y: A.me.y, n: A.me.n, got: A.got || 0, falls: A.falls || 0 } : { n: A.me?.n || 0, got: A.got || 0, falls: A.falls || 0 };
    this.arenaCall(A);
    // Oyundan çıkınca player.js arenaShut çağırır; bu da ekranı kapatılıp unutulan oyun içindir.
    A.seen = performance.now(); A.guard = setInterval(() => { if (performance.now() - A.seen > HOLD * 1000) this.arenaShut(A); }, 5000); A.guard.unref?.(); return A;
  },
  arenaShut(A = this.arena_) { if (!A) return; clearInterval(A.guard); A.link.close(); if (this.arena_ === A && !this.over) this.arena_ = null; },
  // Karttaki takma ad: oyuncu kendi ekranında hep görür. Öbür oyunculara ancak bir büyük izin verdiyse gider (player.js).
  arenaCall(A = this.arena_) { if (!A) return; const c = players.mine; A.name = c?.ad || ''; A.link.call((this.id === 'snake' ? c?.acik : c?.acik === 2) ? c.ad : ''); if (this.id === 'snake' || KITS[this.id]?.worn) A.link.wear(c?.robot || ''); },
  arenaHear(A, m) {
    if (KITS[this.id]?.hear) this[KITS[this.id].hear](A, m);
    if (m.kind === 'rules') return; if (m.kind === 'names') { A.names = m.names; return; } if (m.kind === 'looks') { A.looks = m.looks; return; }
    if (m.kind === 'hello') { A.names = new Map(); A.looks = new Map(); A.got = A.falls = null; A.id = m.id; A.food = new Map(m.food.map(f => [f.id, { ...f, age: 1 }])); A.snaps = []; A.lead = null; A.base = null; if (A.me) A.me.fix = true; return; }
    for (const f of m.add) A.food.set(f.id, { ...f, age: 0 }); for (const id of m.del) A.food.delete(id); Object.assign(A, { top: m.top, map: m.map, people: m.people, total: m.total, rank: m.rank });
    // Sunucunun saati: iletiler dalgalı gelse de görüntü düzgün akar.
    const now = performance.now() / 1000; if (A.base == null) { A.base = 0; A.ms = m.ms; } else { A.base += ((m.ms - A.ms) & 65535) / 1000; A.ms = m.ms; } const lead = now - A.base; A.lead = A.lead == null || lead < A.lead || lead > A.lead + 1 ? lead : A.lead + (lead - A.lead) * .02;
    A.snaps.push({ at: A.base, near: new Map(m.near.map(p => [p.id, p])) }); if (A.snaps.length > 12) A.snaps.shift();
    const p = m.near.find(q => q.id === A.id); if (p) this[KITS[this.id]?.fix || 'arenaFix'](A, p); if (A.got == null || m.got < A.got) A.got = m.got; if (A.falls == null) A.falls = m.falls;
    if (m.got > A.got) { const n = m.got - A.got; A.got = m.got; A.gain = (A.gain || 0) + n; } if (m.falls !== A.falls) { A.falls = m.falls; A.fell = true; }
  },
  // Kendi robotumuz hemen yürür; sunucudaki yeriyle arası açılırsa yavaşça oraya kaydırılır, çok açılırsa oraya konur.
  arenaFix(A, p) {
    const put = () => { A.me = { id: A.id, x: p.x, y: p.y, ang: p.ang, aim: A.me?.aim ?? null, v: A.me?.v || 0, n: p.n, ride: p.ride, ends: p.ends, trail: [{ x: p.x, y: p.y }, ...p.cars], state: p.down ? 'carpti' : 'yuru', soft: p.soft, pace: 1 }; };
    const M = A.me; if (!M || M.fix || (M.state === 'carpti') !== p.down) { put(); return; } M.n = p.n; M.soft = p.soft; M.ends = p.ends; if (M.ride !== p.ride) { M.ride = p.ride; if (p.ride) A.rode = true; } if (p.down) return;
    let best = M, far = D(M, p), way = 0, at = 0, a = M; for (const b of M.trail) { way += D(a, b); if (way > 9) break; const d = D(b, p); if (d < far) { far = d; best = b; at = way; } a = b; } if (far > 4) { put(); return; }
    const ahead = at ? 0 : (p.x - M.x) * Math.cos(M.ang) + (p.y - M.y) * Math.sin(M.ang), e = { x: p.x - best.x, y: p.y - best.y }; if (ahead > 0) { e.x -= Math.cos(M.ang) * ahead; e.y -= Math.sin(M.ang) * ahead; }
    // Düzeltme başta tamdır, kuyrukta geriye doğru söner: arkadaki robotlar karda bıraktıkları izden kaymaz.
    M.x += e.x * .14; M.y += e.y * .14; way = 0; a = M; for (const b of M.trail) { way += D(a, b); a = { x: b.x, y: b.y }; const k = .14 * (1 - way / 10); if (k <= 0) break; b.x += e.x * k; b.y += e.y * k; } M.pace = at > 4.5 ? .88 : ahead > .3 ? 1.1 : 1;
  },
  // Ötekilerin çizileceği an: gelen son iletiden biraz geride.
  arenaOthers(A) {
    const S = A.snaps, t = performance.now() / 1000 - (A.lead ?? 0) - LATE; if (!S.length) return []; let i = S.length - 1; while (i > 0 && S[i - 1].at >= t) i--; const b = S[i], a = S[i - 1] || b, k = b.at > a.at ? clamp((t - a.at) / (b.at - a.at), 0, 1) : 1;
    return [...b.near.values()].filter(p => p.id !== A.id).map(p => { p.look = A.looks.get(p.id) || ''; const q = a.near.get(p.id); if (!q || D(p, q) > 5) return p; return { ...p, ...mix(q, p, k), ang: q.ang + wrap(p.ang - q.ang) * k, ...(p.h != null && { h: q.h + (p.h - q.h) * k }), cars: p.cars.map((c, j) => q.cars[j] ? mix(q.cars[j], c, k) : c) }; });
  },

  arena(dt, hands) {
    this.stars = this.mode.stars; const A = this.arena_ || this.arenaOpen(), M = A.me, P = this.snakePlace(); A.t += dt; A.happy += dt; A.seen = performance.now(); if (!M) return;
    this.arenaAim(A, this.arenaTurbo(A, hands), P); A.link.step(dt, A.dir ?? null, performance.now(), A.turbo); const me = A.me; me.aim = A.dir ?? null; me.turbo = A.turbo; if (me.state === 'yuru') walk(me, dt, me.pace); else mark(me);
    for (const f of A.food.values()) f.age += dt;
    if (A.gain) { const at = this.arenaSee(me, P); this.series = (this.series || 0) + A.gain; this.bestSeries = Math.max(this.bestSeries, this.series); this.gain(A.gain, at.x, at.y); this.burst(at.x, at.y, MINIS[pair(A.id)[0]], 10); this.chime([0, 2, 4, 7, 9, 12][this.series % 6], .6); A.gain = 0; A.happy = 0; }
    if (A.fell) { A.fell = false; A.hurt = 0; this.shake = .3; const at = this.arenaSee(me, P); this.burst(at.x, at.y, '#ffd21f', 18); this.lose(1.3); } if (A.hurt != null && (A.hurt += dt) > 1.7) A.hurt = null;
    if (A.rode) { A.rode = false; A.rideT = A.t; A.happy = 0; const at = this.arenaSee(me, P); this.burst(at.x, at.y, '#5ff4ff', 16); this.say('catch'); }
    A.first = A.rank === 1 && me.n > 9; if (A.first && !A.crowned) { A.crowned = true; this.confetti(); this.say('star'); } else if (A.rank > 3) A.crowned = false;
  },
  // Turbo: dokunarak oynarken kolun karşısındaki düğme, farede basılı tuş, klavyede boşluk (touch.js), kamerada yumruk. Düğmenin üstündeki parmak yönü değiştirmez.
  arenaPad() { return actPlace(this); },
  arenaTurbo(A, hands) {
    const B = this.arenaPad(), was = A.turbo; let on = !!this.boost; const l = hands.filter(h => !h.lost);
    if (this.touch) hands = hands.filter(h => { if (h.lost || Math.hypot(h.l[8].x - B.x, h.l[8].y - B.y) > B.r * 1.25) return true; on = true; return false; });
    else { const h = l.find(h => h.id === A.hand) || l[0]; A.hand = h?.id ?? null; const k = h ? curled(h.l) : 9; A.fist = A.fist ? k < 1.42 : k < 1.24; on ||= A.fist; }
    A.turbo = on && !this.arenaRest && A.link.fast && (A.me.n > 0 || A.me.ride === 2 || KITS[this.id]?.free) && A.dir != null && A.me.state === 'yuru'; if (A.turbo && !was) { this.chime(12, .4); A.boosted = true; } return hands;
  },
  // Parmağın gösterdiği yön. Dokunarak oynarken parmak kalkınca robot aynı yöne gider; kamerada el inince durur.
  arenaAim(A, hands, P) {
    const M = A.me; if (this.arenaRest) { A.dir = null; return; } if (this.arrow?.x || this.arrow?.y) { A.dir = Math.atan2(this.arrow.y, this.arrow.x); return; } const seen = hands.filter(h => !h.lost).map(h => this.arenaAt(h.l[A.fist ? 9 : 8], P)).sort((a, b) => Math.abs(wrap(Math.atan2(a.y - M.y, a.x - M.x) - M.ang)) - Math.abs(wrap(Math.atan2(b.y - M.y, b.x - M.x) - M.ang)))[0];
    if (!seen) { if (!this.touch) A.dir = null; return; } if (D(seen, M) > 1.6) A.dir = Math.atan2(seen.y - M.y, seen.x - M.x);
  },
  // Alandaki yer ile ekrandaki yer arası. Üç boyut yoksa alana tam tepeden bakılır.
  arenaScene() { const s = this.view?.scene; return s?.arena ? s.arena() : null; },
  arenaSee(o, P = this.snakePlace(), up = 1) { if (KITS[this.id]) return this[KITS[this.id].see](o, up); const s = this.arenaScene(); if (s?.f) return s.look(o, up); const e = this.arena_.eye || o; return { x: P.x + P.w / 2 + (o.x - e.x) * P.r, y: P.y + P.h / 2 + (o.y - e.y) * P.r }; },
  arenaAt(p, P = this.snakePlace()) { if (KITS[this.id]) return this[KITS[this.id].at](p); const s = this.arenaScene(); if (s?.f) return s.point(p); const e = this.arena_.eye || this.arena_.me; return { x: e.x + (p.x - P.x - P.w / 2) / P.r, y: e.y + (p.y - P.y - P.h / 2) / P.r }; },
  arenaWord() { const A = this.arena_, w = T.arena; if (!A?.me) return w.wait; if (A.hurt != null) return this.lives > 0 ? w.hit : w.last; if (A.dir == null) return this.wait > 0 ? '' : this.kol ? w.goRight : this.touch ? w.goTouch : w.goHand; if (A.me.ride && A.t - A.rideT < 3) return w.rides[A.me.ride - 1]; if (A.me.soft && A.t < 12) return w.safe; if (A.t > 14 && A.t < 40 && !A.boosted && A.link.fast && A.me.n > 3) return this.touch ? w.boost : w.fist; if (A.first) return w.first; return A.t < 14 ? w.care : ''; },
  arenaName(p) { const w = T.arena; const A = this.arena_; if (p.id === A.id) return A.name || w.me; return A.names.get(p.id) || fill(p.bot ? w.bot : w.player, { n: p.id + 1 }); },
  // Oyuncunun adını yazan kalem: video çekilirken takma ad videoya değil, yalnızca ekrana yazılır. Ad yoksa oyunun kalemi.
  arenaPen(x, p) { const A = this.arena_; return p && (p.id === A.id ? A.name : A.names.get(p.id)) ? namePen(x) : x; },
  // Adını göstermeyen oyuncunun öbür ekranlardaki yazısı.
  arenaNumber() { return fill(T.arena.player, { n: (this.arena_?.id ?? 0) + 1 }); },

  arenaDraw(x) {
    if (this.over) { this.arenaShut(); return; } const A = this.arena_ || this.arenaOpen(), P = this.snakePlace(), { U, W, H } = this, t = this.clock, hurt = A.hurt != null, M = A.me, now = performance.now(), dt = clamp((now - (A.drawn || now)) / 1000, 0, .1); A.drawn = now; A.seen = now; if (!A.t && !A.link.field) A.link.step(0, null, now);
    const mine = M ? M.state === 'yuru' ? cars(M) : [] : [], others = this.arenaOthers(A), scene = this.arenaScene(), cam = !this.touch;
    if (M) { const to = this.arenaGaze(A, M, now / 1000); A.eye = !A.eye || D(A.eye, M) > 30 ? to : mix(A.eye, to, 1 - Math.exp(-dt * 9)); }
    x.save(); if (scene && M) {
      scene.stage(P, W, H, !!this.touch); x.drawImage(scene.show({ A, M, mine, others, t, dt, hurt, U }), 0, 0, W, H); if (cam) { x.globalAlpha *= .55; this.handsBehind?.(x); x.globalAlpha = 1; }
    } else this.arenaFlat(x, A, P, mine, others, t);
    if (M) { this.arenaTags(x, M.state === 'yuru' ? [...others, M] : others, P); if (this.kol && A.dir != null && !hurt) this.arenaArrow(x, A, P); this.arenaBoard(x, A, P); if (this.touch) this.arenaButton(x, A); } if (cam && this.view?.frame) this.wildMirror?.(x);
    const s = this.arenaWord(); if (s) boardText(x, s, P.text, hurt ? '#ffd0d6' : '#fff'); x.restore();
  },
  arenaGaze(A, M, now) {
    const G = A.gaze ||= []; if (G.length && (D(G.at(-1), M) > 4 || now - G.at(-1).t > .5)) G.length = 0; G.push({ x: M.x, y: M.y, t: now }); while (G.length > 2 && G[1].t <= now - SPIN) G.shift(); const a = G[0], T = now - a.t; if (T < .02) return { x: M.x, y: M.y };
    let x = 0, y = 0; for (let i = 1; i < G.length; i++) { const p = G[i - 1], q = G[i], d = q.t - p.t; x += (p.x + q.x) / 2 * d; y += (p.y + q.y) / 2 * d; } return { x: x / T + (M.x - a.x) / 2, y: y / T + (M.y - a.y) / 2 };
  },
  arenaButton(x, A) {
    const B = this.arenaPad(), can = A.link.fast && (A.me.n > 0 || A.me.ride === 2 || KITS[this.id]?.free), r = B.r * (A.turbo ? .93 : 1), z = r * .36; x.save(); x.globalAlpha *= can ? .95 : .4; x.fillStyle = A.turbo ? '#ff7a1c' : '#7a2cff'; x.strokeStyle = '#fff'; x.lineWidth = r * .09; x.beginPath(); x.arc(B.x, B.y, r, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#ffcb2e'; x.beginPath(); for (const [i, [a, b]] of [[.12, -.72], [-.34, .06], [-.04, .06], [-.14, .5], [.34, -.2], [.04, -.2]].entries()) x[i ? 'lineTo' : 'moveTo'](B.x + a * r, B.y + b * r - r * .02); x.closePath(); x.fill(); x.font = `800 ${z}px Rubik,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .3; x.strokeStyle = INK; x.strokeText('Turbo', B.x, B.y + r * .66); x.fillStyle = '#fff'; x.fillText('Turbo', B.x, B.y + r * .66); x.restore();
  },
  // Kolla oynarken robotun önündeki ok, gidilen yönü gösterir: göz koldan ayrı, robotun üstündedir.
  arenaArrow(x, A, P) { const M = A.me, at = k => this.arenaSee({ x: M.x + Math.cos(A.dir) * k, y: M.y + Math.sin(A.dir) * k }, P), a = at(5), b = at(6.5), z = this.U * .03; if (a.behind || b.behind) return; x.save(); x.translate(a.x, a.y); x.rotate(Math.atan2(b.y - a.y, b.x - a.x)); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z * .7, -z * .9); x.lineTo(-z * .25, 0); x.lineTo(-z * .7, z * .9); x.closePath(); x.lineJoin = 'round'; x.lineWidth = z * .35; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#ffcb2e'; x.fill(); x.restore(); },
  // Herkesin adı üstünde yazar (Fuat, 31 Aralık 2026): kendin ve gerçek oyuncular sarı ve büyük, robotlar açık mavi ve küçük. Sıralama ve haritanın üstüne ad yazılmaz.
  arenaTags(x, others, P) { const { U, W, H } = this, A = this.arena_; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const p of [...others].sort((a, b) => !!b.bot - !!a.bot)) { if (p.down) continue; const z = U * (p.bot ? .032 : .037); x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const q = this.arenaSee(p, P, 4.6); if (q.x < 0 || q.x > W || q.y < (KITS[this.id]?.high ? U * (H > W ? .4 : .2) : P.y) || q.y > H || q.behind) continue; const B = A.panel; if (B && p.id !== A.id && q.x - z * 3 < B.x && q.y > B.top && q.y < B.y) continue; x.lineWidth = z * .3; x.strokeStyle = INK; const s = this.arenaName(p); x.fillStyle = p.bot ? '#dbe8ff' : p.id === A.id ? '#ffcb2e' : '#ffe27a'; const c = this.arenaPen(x, p); c?.strokeText(s, q.x, q.y); c?.fillText(s, q.x, q.y); } },
  // Küçük haritanın ölçüsü ve engelleri; x ve y'ye ox, oy eklenince sol üst köşe sıfır olur.
  arenaLand() { return { dot: '#5a628099', w: SIZE, h: SIZE, ox: 0, oy: 0, color: '#e9f1ffb0', places: PLACES.map(o => ({ ...o, c: o.kind === 'gölet' ? '#7fb6ee' : o.kind === 'koru' ? '#4c8a63' : '#8b93a6' })), tone: id => MINIS[pair(id)[0]] }; },
  // Solda sıralama, altında küçük harita ve alandaki oyuncu sayısı. Kamerada, yan ekranda sol alt köşe aynanındır; harita sıralamanın yanına geçer.
  arenaBoard(x, A) {
    const { U, W, H } = this, G = this[KITS[this.id]?.land || 'arenaLand'](), w = T.arena, z = U * (H > W ? .03 : .029), X = U * .045, Y = U * (H > W ? .6 : .275), row = z * 1.42, wide = z * 8.4, list = A.top.slice(0, H > W ? 3 : 5), text = (s, X, Y, c, al = 'left', most = 99, who = null) => { x.textAlign = al; x.fillStyle = c; const m = x.measureText(s).width; x.save(); x.translate(X, Y); if (m > most) x.scale(most / m, 1); this.arenaPen(x, who)?.fillText(s, 0, 0); x.restore(); };
    const lines = list.map((p, i) => ({ ...p, i: i + 1 })); if (!list.some(p => p.id === A.id)) lines.push({ id: A.id, bot: false, n: A.me.n, i: A.rank }); x.fillStyle = '#0d0a1699'; x.beginPath(); x.roundRect(X, Y, wide, row * lines.length + z * .7, z * .6); x.fill(); x.font = `700 ${z * .92}px Rubik,system-ui,sans-serif`; x.textBaseline = 'middle';
    lines.forEach((p, i) => { const y = Y + z * .35 + row * (i + .5), me = p.id === A.id, c = me ? '#ffcb2e' : p.bot ? '#c9d4ee' : '#fff'; x.fillStyle = G.tone(p.id, me); x.beginPath(); x.arc(X + z * 1.9, y, z * .34, 0, TAU); x.fill(); text(p.i, X + z * 1.2, y, c, 'right'); text(this.arenaName(p), X + z * 2.5, y, c, 'left', wide - z * 4.9, p); text(p.n, X + wide - z * .5, y, c, 'right'); });
    const s = U * (H > W ? .17 : .19) * (this.id === 'snake' ? 1.3 : 1) * (G.w > G.h ? 1.25 : 1), side = !this.touch && W > H || this.kol && (W > H || H < U * 1.75), mx = side ? X + wide + z * .7 : X, my = side ? Y : Y + row * lines.length + z * 1.4, sh = s * G.h / G.w; x.fillStyle = G.color; x.beginPath(); x.roundRect(mx, my, s, sh, s * .08); x.fill(); x.strokeStyle = '#0d0a1699'; x.lineWidth = U * .005; x.stroke(); const k = s / G.w, dot = (p, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(mx + clamp((p.x + G.ox) * k, 2, s - 2), my + clamp((p.y + G.oy) * k, 2, sh - 2), r, 0, TAU); x.fill(); };
    G.draw?.(x, mx, my, s, sh); for (const o of G.places) dot(o, o.r * k, o.c); for (const p of A.map) if (p.id !== A.id) dot(p, U * (p.bot ? .0035 : .006), p.bot ? G.dot : '#e0245e'); const own = KITS[this.id]?.spot?.(A.me) || A.me; dot(own, U * .0085, INK); dot(own, U * .006, '#ffb400');
    x.font = `700 ${z * .92}px Rubik,system-ui,sans-serif`; x.lineJoin = 'round'; x.lineWidth = z * .25; x.strokeStyle = INK; const L = KITS[this.id]?.note ? this[KITS[this.id].note]() : A.link.online ? [fill(w.people, { n: A.people }), ...(A.total > A.people ? [fill(w.bots, { n: A.total - A.people })] : [])] : [w.offline]; A.panel = { x: mx + Math.max(side ? s : wide, s) + z, y: my + sh + z * 2.6, top: Y - z }; L.forEach((l, i) => { const m = x.measureText(l).width, most = Math.max(wide, U * .42); x.save(); x.translate(mx, my + sh + z * (.9 + i * 1.15)); if (m > most) x.scale(most / m, 1); x.textAlign = 'left'; x.strokeText(l, 0, 0); x.fillStyle = i ? '#c9d4ee' : '#fff'; x.fillText(l, 0, 0); x.restore(); });
  },
  // Üç boyut açılamazsa: tam tepeden düz çizim.
  arenaFlat(x, A, P, mine, others, t) {
    const { U, W, H } = this, r = P.r, M = A.me; if (!this.touch) x.globalAlpha = .8; x.fillStyle = '#dbe8fa'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; this.handsBehind?.(x); if (!M) return; const at = o => this.arenaSee(o, P), a = at({ x: 0, y: 0 }), b = at({ x: SIZE, y: SIZE }); x.strokeStyle = '#7a5231'; x.lineWidth = r * .5; x.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    for (const o of PLACES) { const p = at(o); x.beginPath(); x.arc(p.x, p.y, o.r * r, 0, TAU); x.fillStyle = o.kind === 'gölet' ? '#a9d3f5' : o.kind === 'koru' ? '#4c8a6326' : '#98a1b5'; x.fill(); if (o.kind === 'koru') { x.fillStyle = '#4c8a63'; for (const s of o.stems) { const q = at(s); x.beginPath(); x.arc(q.x, q.y, s.r * r * 1.4, 0, TAU); x.fill(); } } } const on = p => p.x > -r * 3 && p.x < W + r * 3 && p.y > -r * 3 && p.y < H + r * 3;
    for (const f of A.food.values()) { const p = at(f); if (f.ride) { if (on(p)) drawRide(x, p.x, p.y, r * 1.5, f.ride); continue; } if (on(p)) drawMini(x, p.x, p.y - Math.abs(Math.sin(t * 3 + f.id)) * r * .3, r * (f.v > 1 ? 1.35 : 1) * Math.min(1, f.age * 4), MINIS[f.c], { t: t + f.id, wave: true }); }
    const train = (p, list, me) => { const c = pair(p.id); x.globalAlpha = p.soft ? .55 : 1; for (let k = list.length; --k >= 0;) { const q = at(list[k]); if (on(q)) drawMini(x, q.x, q.y, r, MINIS[c[k % 2]], { t: t + k, a: p.ang }); } const q = at(p); if (on(q)) { if (p.ride && (!p.ends || Math.sin(t * 16) > -.3)) drawRide(x, q.x, q.y + r * .9, r * 2, p.ride); if (me && this.roomsBot) this.roomsBot(x, A.hurt != null ? 'robot-uzgun' : A.happy < .7 ? 'robot-sevinc' : 'robot-tamam', q.x, q.y - r * .7, r * 5, { t, seed: 1, tilt: Math.cos(p.ang) * .15 }); else drawMini(x, q.x, q.y, r * 1.6, MINIS[c[0]], { t, a: p.ang, hurt: p.down }); } x.globalAlpha = 1; };
    for (const p of others) train(p, p.cars, false); train(M, mine, true);
  },
});

// Üç boyut açılamazsa binekler: kızak, kar motoru, uçan daire.
export function drawRide(x, X, Y, r, ride) {
  x.save(); x.translate(X, Y); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = r * .14; const box = (c, a, b, w, h, k) => { x.beginPath(); x.roundRect(a * r, b * r, w * r, h * r, k * r); x.fillStyle = c; x.fill(); x.stroke(); };
  if (ride === 3) { x.beginPath(); x.ellipse(0, 0, r * 1.25, r * .5, 0, 0, TAU); x.fillStyle = '#9a5bff'; x.fill(); x.stroke(); for (const k of [-.7, 0, .7]) { x.beginPath(); x.arc(k * r, r * .2, r * .13, 0, TAU); x.fillStyle = '#5ff4ff'; x.fill(); } } else { box(ride === 1 ? '#c5813f' : '#ff4d5e', -1, -.3, 2, .5, .2); if (ride === 2) box('#171232', -.5, -.55, .8, .3, .12); box('#dfe6f5', -1.15, .35, 2.3, .16, .08); } x.restore();
}
