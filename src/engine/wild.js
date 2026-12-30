// Hayvan hikâyeleri: oyuncu bir hayvanın gözünden koşar. Kurallar burada, üç boyutlu görüntü wild3d.js içinde, hayvanların listesi wild-animals.js içindedir.
// Dünya ölçüsü metredir: x sağa, y yukarı, z ileriye. Yolun ortası x = 0, oyuncu z = 0'dadır. at: şeyin yol üstündeki yeri, s: oyuncunun koştuğu yol.
import { Game, GAMES } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { hush, speak } from './speak.js';
import { ANIMALS, WILD } from './wild-animals.js';
import { FILM, GIVE, HUG, filmFrame } from './wild-end.js';
import { T, versionName } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const EYE = .95, LANES = [-1.25, 0, 1.25], SPEED = 5.4, WAVE = 11, AHEAD = 62;
const SIDE = 1.75, HOP = 4.7, FALL = 11, PICK = .4, CURL = 1.5, LEAP = 3.6, DEEP = 1.9, PULL = 6, CATCH = 5, HUNT = 8.5;   // CATCH: yakalanma sahnesi kaç saniye, HUNT: avcı dalganın ne kadar arkasında bekler.
const NEAR = 16;   // LEAP: deredeki taşların arası
// Yerinde durulan hikâyelerde oyuncu koşmaz, eliyle işaret eder.
export const RIVER = [3.9, 9], STILL = new Set(['koru', 'kaz', 'balik', 'ulu', 'kukre', 'sula']);
// Uluma: sesin yükselip alçalması (0 alçak, 1 yüksek). Her satır sürünün bir seslenişidir.
// Yiyecek toplanan hikâyeler: hedef toplanan yiyecektir. Öbürlerinde hedef hikâyenin kendi işidir (kovulan avcı, tutulan balık, bulunan yavru).
const FEAST = new Set(['topla', 'kac', 'atla', 'firtina', 'saklan', 'son', 'tunel', 'cit', 'kivril', 'kuyruk', 'sek', 'kay']);
const HOWLS = [[.2, .5, .8, .85, .6, .3], [.3, .6, .9, .7, .7, .4], [.85, .8, .6, .5, .3, .15], [.5, .85, .5, .85, .6, .3], [.15, .3, .5, .7, .85, .9]], BEAT = .55, REST = 1.7, RUNUP = 2.7;
export const ROAR = 9.5;   // kükremenin yettiği uzaklık
// Her iş kaç puan: en çok puan, hedef artı kalan canların ikişer puanıdır.
export const starsOf = s => { const top = s.goal + 6; return [Math.ceil(s.goal * .5), s.goal, top - 1]; };
for (const id of WILD) GAMES.push({ id, icon: ANIMALS[id].icon || ANIMALS[id].file, lives: 3, plain: true, goal: false, ownEnd: true, load: root => import('./wild3d.js').then(m => m.open(root, ANIMALS[id])), modes: ANIMALS[id].stories.map(s => ({ id: s.id, how: s.how || 'wild_' + s.kind, stars: starsOf(s) })) });

const lang = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2), stop = Game.prototype.stop;
// Bakış: dikey açı ve başın öne eğimi. Ekrandaki yer ile dünyadaki yer arasındaki tek hesap buradadır, sahne de bunu kullanır.
export const view = (W, H) => ({ fov: W > H ? 60 : 74, tilt: W > H ? .1 : .13 });
export function project(W, H, x, y, z, eye = { x: 0, y: EYE }) { const { fov, tilt: lean } = view(W, H), tilt = eye.tilt ?? lean, f = H / 2 / Math.tan(fov * Math.PI / 360), Y = y - eye.y; z -= eye.z || 0; const c = Math.cos(tilt), n = Math.sin(tilt), d = z * c - Y * n, u = Y * c + z * n; return { x: W / 2 + (x - eye.x) * f / Math.max(.05, d), y: H / 2 - u * f / Math.max(.05, d), k: f / Math.max(.05, d), d }; }

Object.assign(Game.prototype, {
  stop() { stop.call(this); if (this.wild_) { hush(); this.wild_.talk = false; } },
  wildDef() { return ANIMALS[this.id]; },
  wildStory() { return this.wildDef().stories.find(s => s.id === this.mode.id); },
  wildText() { return this.view?.scene?.words?.[lang()]?.[this.mode.id] || ['', '']; },
  // Koşulan hikâyelerde kamera hayvanı arkadan izler, hayvan bütün bedeniyle görünür. Yerinde durulan hikâyelerde hayvanın gözünden bakılır.
  wildChase() { return !!this.wildDef().run && !STILL.has(this.wildStory().kind); },
  wildEye() { const Q = this.wild_, wide = this.W > this.H; if (Q.phase === 'yakalandi') return { x: 0, y: 1.3, z: wide ? -2.4 : -3.1, tilt: wide ? .13 : .15 }; const low = this.wildStory().place === 'tunel'; return this.wildChase() ? { x: Q.px * .8, y: (low ? 1.3 : wide ? 1.55 : 1.75) + Q.y * (this.wildDef().swim ? .7 : .4), z: wide ? -2.7 : -3.3, tilt: low ? .10 : wide ? .17 : .20 } : { x: Q.px, y: EYE + Q.y }; },
  wildAt(o, dy = 0) { const Q = this.wild_; return project(this.W, this.H, o.x, (o.y || 0) + dy, o.z ?? o.at - Q.s, this.wildEye()); },
  // Yazı kartı ve ok düğmesi. Düğme kamerada altta ortadaki kayıt düğmesinden uzakta durur.
  wildCard() { if (this.wild_?.phase === 'film' || this.wild_?.phase === 'yakalandi') { const { U, W, H } = this; return { next: { x: W - U * .11, y: H * (W > H ? .6 : .72), r: U * .065 } }; } const { U, W, H } = this, wide = W > H, w = wide ? W * .62 : W * .9, end = this.wild_?.phase === 'bitti', h = wide ? U * (end ? .3 : .36) : U * (end ? .5 : .56), x = (W - w) / 2, y = (wide ? H * (end ? .72 : .55) : H * (end ? .68 : .5)) - h / 2; return { x, y, w, h, next: { x: Math.min(x + w - U * .02, W - U * .1), y: y + h, r: U * .078 } }; },
  // Koru: hayvanın yaklaştığı yer. Kaz: üç ya da dört kar yığını.
  wildTargets() { const Q = this.wild_; if (!Q || Q.phase !== 'oyna') return []; return Q.things.filter(o => o.tap && !o.done).map(o => { const p = this.wildAt(o, (o.h || 1) * .5); return { o, x: p.x, y: p.y, r: Math.min(o.k === 'thirst' && this.H > this.W ? this.W * .15 : 1e9, Math.max(this.U * .1, p.k * (o.h || 1) * .55)) }; }); },
  wildSpots() { const Q = this.wild_; return !Q ? [] : Q.phase === 'oyna' ? this.wildTargets() : [this.wildCard().next]; },
  wildSteers() { const Q = this.wild_, k = this.wildStory().kind; return !!Q && Q.phase === 'oyna' && (!STILL.has(k) || k === 'ulu' || k === 'kukre' || k === 'sula'); },

  wildEnter() {
    const S = this.wildStory(); this.wild_ = { phase: 'anlat', t: 0, s: 0, speed: 0, px: 0, y: 0, vy: 0, air: false, hopAt: -9, armed: true, things: [], next: 20, wave: 0, got: 0, safe: 0, pawAt: [null, null], reach: null, held: null, lock: null, talk: false, sway: 0, still: 0, watch: null, bolt: 0, seed: Math.random() * 100, lane: 1 };
    this.lives = this.def.lives; this.score = 0; this.series = 0; this.stars = starsOf(S); this.best = Game.best(this.key); this.wildSay(1);
  },
  wildSay(i) { const Q = this.wild_, t = this.wildText()[i - 1]; hush(); Q.talk = false; if (t) try { Q.talk = speak([t], lang(), k => { if (k < 0 && this.wild_ === Q) Q.talk = false; }); } catch (e) { console.warn(e); } },
  // Hikâye bitti: puan ve yıldız saklanır, kavuşma sahnesi oynar, sonra son cümle görünür. Ok düğmesi sahneyi geçer.
  wildWin() {
    const Q = this.wild_; if (Q.phase !== 'oyna') return; this.score += this.lives * 2; Q.phase = 'film'; Q.t = 0; Q.stars = this.stars.filter(v => this.score >= v).length; this.record = this.score > this.best; if (this.record) { this.best = this.score; try { localStorage.setItem(this.key, this.score); } catch { /* bu cihazda saklanamıyor */ } } this.say('star');
  },
  wildFilm(dt, hands) {
    const Q = this.wild_, was = Q.t - dt, past = v => was < v && Q.t >= v; for (const g of GIVE) { if (past(g)) this.say('whoosh', 1.2); if (past(g + .8)) this.say('catch', 1.1); } if (past(HUG + 1)) this.say('star'); if (past(HUG + 3)) this.say('cheer');
    const skip = Q.t > 1.2 && this.wildPick(hands, [this.wildCard().next], dt) === 0; if (!skip && Q.t < FILM) return; if (skip) this.say('pop', .8); Q.phase = 'bitti'; Q.t = 0; Q.film = Math.max(Q.filmT || 0, HUG + 2); this.party = 3; this.endAt = this.clock; this.wildSay(2);
  },
  // Sıradaki hikâye aynı oyunda sürer; onuncudan sonra oyun biter.
  wildNext() { const L = this.def.modes, n = L.findIndex(m => m.id === this.mode.id) + 1; hush(); if (n >= L.length) { this.finish(); return; } this.mode = L[n]; this.key = Game.key(this.id, this.kind, this.mode, this.touch); this.wildEnter(); },
  // by: çarpan avcı { art, air }. Taşa ve kütüğe çarpınca boştur.
  wildHurt(by = null) {
    const Q = this.wild_; if (Q.safe > 0 || Q.phase !== 'oyna') return; Q.safe = 1.8; Q.jolt = 1; this.series = 0; this.shake = .35; if (this.wildStory().id === '1-1' && !by) { this.say('bonk'); return; }   // ilk hikâyede yalnızca avcı can götürür
    this.flash = .7; this.say('miss'); if (--this.lives <= 0) { Object.assign(Q, { phase: 'yakalandi', t: 0, by: this.wildCatcher(by), things: [], watch: null, ball: 0, air: false, y: 0, px: 0, speed: 0 }); this.say(Q.by.air ? this.wildDef().cry || 'whistle' : 'roar', 1.2); }
  },
  // Can bitince gelen avcı: son çarpan hayvan, yoksa bu hayvanın avcılarından biri. Kuş, ağır yavruyu (heavy) kapamaz, onun yerine yerdeki avcı gelir; kurdun izlediği kunduz da avcı değildir.
  wildCatcher(by) { const A = this.wildDef(); if (A.swim && !A.fly) return { art: A.hawk, air: true }; if (by && !(by.air && A.heavy) && by.art !== 'kunduz') return { art: by.art, air: !!by.air }; return this.wildPrey(); },
  // Yolda duran avcı: denizde köpekbalığı, gökte yırtıcı kuş ya da eşekarısı, yerde hayvanın kendi avcıları. Gölde kuş gelir.
  wildPrey() { const A = this.wildDef(); return A.flier ? { art: A.flier, air: true } : A.swim || /^gol/.test(this.wildStory().air) ? { art: A.hawk, air: true } : { art: pick(A.hunters), air: false }; },
  wildHunter(at, x = pick(LANES)) { this.wildPut({ k: 'hunter', ...this.wildPrey(), at, x, h: 1.5 }); },
  // Yakalanma sahnesi: avcı koşarak gelir, atlar ve yakalar; görüntü bir halka gibi kapanır. Ok düğmesi geçer.
  wildCaught(dt, hands) { const Q = this.wild_, was = Q.t - dt, past = v => was < v && Q.t >= v; if (past(1.3)) this.say('whoosh', .8); if (past(1.72)) { this.say('bonk', .8); this.shake = .4; } const skip = Q.t > .8 && this.wildPick(hands, [this.wildCard().next], dt) === 0; if (!skip && Q.t < CATCH) return; if (skip) this.say('pop', .8); Q.phase = 'yeniden'; Q.t = 0; },
  // Üstteki sayacın resmi: hikâyede ne toplanıyorsa o.
  wildIcon(S = this.wildStory()) { const A = this.wildDef(); return { kur: A.parts[0], kaz: A.treat || A.food[0], balik: A.fish, yakala: A.prey, koru: A.hunters[0], kukre: A.hunters[0], bul: A.baby, ulu: A.baby, sula: S.who === 'yavru' ? A.baby : A.thirsty?.[1], halka: A.ring || 'halka' }[S.kind] || A.food[0]; },
  wildGood(o, n = 1, sound = 'catch', pitch = 0) { const Q = this.wild_, p = o ? this.wildAt(o, (o.h || .5) * .5) : { x: this.W / 2, y: this.H * .45 }, x = clamp(p.x, this.U * .12, this.W - this.U * .12), y = clamp(p.y, this.H * .28, this.H * .8); Q.got += n; this.gain(n, x, this.wildChase() ? Math.min(y, this.H * .44) : y); this.burst(x, y, '#ffd766', 12, .7); Q.combo = this.clock - (Q.goodAt ?? -9) < 2.5 ? (Q.combo || 0) + 1 : 0; Q.goodAt = this.clock; this.say(sound, pitch || 1 + Math.min(8, Q.combo) * .06); Q.reach = { x, y, t: 0 }; if (FEAST.has(this.wildStory().kind) || o?.k === 'food') for (let i = 0; i < Math.min(3, n); i++) (Q.fly ||= []).push({ x, y, t: -i * .12, art: o?.k === 'food' ? o.art : this.wildIcon() }); else Q.bump = 1; if (Q.got >= this.wildStory().goal && !Q.finish) Q.finish = this.clock + .7; },

  wild(dt, all) {
    if (!this.wild_ || this.wild_.id !== this.mode.id) { this.wildEnter(); this.wild_.id = this.mode.id; } const Q = this.wild_, S = this.wildStory(), hands = all.filter(h => !h.lost); Q.t += dt; Q.safe = Math.max(0, Q.safe - dt); Q.jolt = Math.max(0, (Q.jolt || 0) - dt * 3); Q.bolt = Math.max(0, Q.bolt - dt * 2.4); if (Q.reach && (Q.reach.t += dt) > .35) Q.reach = null;
    if (Q.phase !== 'oyna') {
      if (Q.phase === 'film') { this.away = 0; Q.speed = 0; Q.filmT = Q.t; this.wildFilm(dt, hands); return; }
      this.away = 0; Q.speed = Q.phase === 'anlat' && !STILL.has(S.kind) && !this.wildChase() ? 1.2 : 0; Q.s += Q.speed * dt; Q.y = 0;
      if (Q.phase === 'yakalandi') { this.wildCaught(dt, hands); return; } if (Q.phase === 'yeniden') { if (Q.t > 2.3) { this.wildEnter(); this.wild_.id = this.mode.id; this.wild_.phase = 'oyna'; hush(); } return; }
      const [a, b] = this.wildText(), long = 3.5 + (Q.phase === 'anlat' ? a : b).length * (lang() === 'ja' ? .16 : .07), hit = this.wildPick(hands, [this.wildCard().next], dt) === 0 && Q.t > .5; if (!hit && !(Q.t > long && !Q.talk) && Q.t < long * 3) return;
      if (hit) this.say('pop', .8); if (Q.phase === 'anlat') { hush(); Q.talk = false; Q.phase = 'oyna'; Q.t = 0; Q.px = 0; Q.to = null; Q.next = Q.s + 20; Q.things = []; } else this.wildNext(); return;
    }
    if (Q.finish) { Q.speed = (Q.speed || 0) * (1 - dt * 2); Q.s += Q.speed * dt; if (this.clock > Q.finish) { this.wildWin(); Q.finish = 0; } return; }
    if (STILL.has(S.kind)) Q.speed = 0; else this.wildRun(dt, hands, S);
    this['wild_' + S.kind](dt, hands, S); this.wildMeet(dt, hands, S); Q.things = Q.things.filter(o => !o.gone && (o.at === undefined || o.at + (o.len || 0) - Q.s > -3));
  },
  // Seçim: dokunuş hemen, kamerada el yerin üstünde kısa süre bekleyince sayılır. Aynı yer el çekilmeden ikinci kez seçilmez.
  wildPick(hands, areas, dt) {
    const Q = this.wild_, over = (h, a) => D(h.l[8], a) < a.r * 1.1 || !this.touch && D(h.c, a) < a.r; if (this.touch) { for (const h of hands) if (h.tap) { const i = areas.findIndex(a => over(h, a)); if (i >= 0) return i; } return -1; }
    const i = areas.findIndex(a => hands.some(h => over(h, a))), key = i < 0 ? null : areas[i].o || i; if (key !== Q.lock) Q.lock = null; if (i < 0 || key === Q.lock) { Q.held = null; return -1; } if (Q.held?.key !== key) Q.held = { key, t: 0 }; Q.held.t += dt; if (Q.held.t < PICK) return -1; Q.held = null; Q.lock = key; return i;
  },
  // Dokunarak oynarken yönü parmağın çizgisi verir (touch.js, line). Ulumada ve sulamada parmağın yeri önemlidir, orada çizgi yoktur.
  wildLines() { const k = this.wild_ && this.wildStory().kind; return !!this.touch && this.wildSteers() && k !== 'ulu' && k !== 'sula'; },
  wildSwipe(act, v, y) {
    const Q = this.wild_, near = x => LANES.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), side = s => { const at = LANES.indexOf(near(Q.to ?? Q.px)); Q.to = LANES[clamp(at + s, 0, 2)]; }; if (act !== 'fare') Q.drawn = true;
    // Denizde yukarı ve aşağı çizgi derinliği değiştirir; mürekkepli hikâyede (kukre) yukarı çizgi püskürtür.
    if (this.wildDef().swim && this.wildStory().kind !== 'kukre' && (act === 'zıpla' || act === 'dik' || act === 'fare')) { Q.deep = act === 'fare' ? clamp((.80 - y) / .5, 0, 1) * DEEP : clamp((Q.deep ?? .8) + (act === 'dik' ? -v * 6 : .9), 0, DEEP); if (act !== 'fare') return; }
    if (act === 'zıpla') { Q.hopIn = .3; Q.armed = true; } else if (act === 'yavaş') { if (Q.air) Q.vy = Math.min(Q.vy, -HOP * 1.3); else Q.slow = .8; } else if (act === 'sol' || act === 'sağ') side(act === 'sol' ? -1 : 1);
    else if (act === 'tut') Q.from = near(Q.to ?? Q.px); else if (act === 'yan') Q.to = clamp(Q.from + v * PULL, LANES[0], LANES[2]); else if (act === 'fare') { Q.to = clamp((v - .5) * 2.9, -1, 1) * SIDE; const up = y < .36; if (up && !Q.high) { Q.hopIn = .3; Q.armed = true; } Q.high = up; }
    // Parmak kalkınca hayvan bir yolun ortasına oturur; kısa çizgi de en az bir yol götürür.
    else if (act === 'bırak') { const i = LANES.indexOf(near(Q.from + v * PULL)), was = LANES.indexOf(Q.from); Q.to = LANES[clamp(v > 0 ? Math.max(i, was + 1) : Math.min(i, was - 1), 0, 2)]; }
  },
  // Koşu: elin yatay yeri yolu, yukarı kalkması zıplamayı verir. Klavyede oklar aynı işi görür (touch.js, g.arrow).
  wildRun(dt, hands, S) {
    const Q = this.wild_, { W, H } = this, calm = Q.watch ? 0 : 1, slip = S.kind === 'kay'; Q.speed = (Q.speed || 0) + ((SPEED * (slip ? 1.35 : 1) + Math.min(1.8, Q.wave * .09)) * calm * (Q.ball ? .4 : Q.slow > 0 ? .45 : 1) - (Q.speed || 0)) * (1 - Math.exp(-dt * (calm ? 2 : 6))); Q.s += Q.speed * dt;
    let to = null, up = false; Q.slow = Math.max(0, (Q.slow || 0) - dt); Q.hopIn = Math.max(0, (Q.hopIn || 0) - dt); if (this.touch) { to = Q.to ?? null; up = Q.hopIn > 0; } else if (hands.length) { const x = hands.reduce((s, h) => s + h.c.x, 0) / hands.length, y = Math.min(...hands.map(h => h.c.y)); to = clamp((x / W - .5) * 2.9, -1, 1) * SIDE; up = y < H * .36; if (y > H * .42) Q.armed = true; }
    const sea = this.wildDef().swim; if (sea) this.wildSwim(dt, hands, calm);
    if (this.arrow) { to = clamp(Q.px + this.arrow.x * 1.2, -SIDE, SIDE); Q.to = null; if (this.arrow.y < 0) up = true; if (this.arrow.y > 0 && !sea) Q.slow = .1; } if (!up) Q.armed = true;
    const was = Q.px; if (slip) { up = false; Q.vx = (Q.vx || 0) + ((to === null ? 0 : (to - Q.px) * 26) - (Q.vx || 0) * 7) * dt; Q.px = clamp(Q.px + Q.vx * dt, -SIDE, SIDE); if (Math.abs(Q.px) === SIDE) Q.vx = 0; } else if (to !== null && calm) Q.px += (to - Q.px) * (1 - Math.exp(-dt * 8)); Q.sway += ((Q.px - was) / Math.max(dt, .001) - Q.sway) * .15;
    Q.ball = Math.max(0, (Q.ball || 0) - dt); if (sea) up = false; if (this.wildRolls(S)) { if (up && calm && !Q.ball && (Q.armed || this.clock - Q.hopAt > 3.2)) { Q.ball = CURL; Q.armed = false; Q.hopIn = 0; Q.hopAt = this.clock; this.say('whoosh', .7); } up = false; }
    if (up && calm && !Q.air && (Q.armed || this.clock - Q.hopAt > 1.25)) { Q.air = true; Q.vy = HOP; Q.armed = false; Q.hopIn = 0; Q.hopAt = this.clock; this.say('whoosh'); }
    if (Q.air) { Q.y += Q.vy * dt; Q.vy -= FALL * dt; if (Q.y <= 0) { Q.y = 0; Q.vy = 0; Q.air = false; Q.land = .25; this.say('bounce', .6); } } Q.land = Math.max(0, (Q.land || 0) - dt);
  },
  // Denizde ve gökte el yukarı kalktıkça hayvan yükselir; el yoksa bulunduğu yükseklikte kalır. Kıpırdamadan durulacak yerde kuş alçalır, kanatlarını açık tutup süzülür.
  wildSwim(dt, hands, calm) { const Q = this.wild_, { H } = this; if (!this.touch && hands.length) { const y = hands.reduce((s, h) => s + h.c.y, 0) / hands.length; Q.deep = clamp((.80 - y / H) / .5, 0, 1) * DEEP; } if (this.arrow?.y) Q.deep = clamp((Q.deep ?? .8) - this.arrow.y * dt * 2.6, 0, DEEP); if (calm || this.wildDef().fly) Q.y += ((calm ? Q.deep ?? .8 : .3) - Q.y) * (1 - Math.exp(-dt * 5)); },
  // Kirpi bu hikâyelerde zıplamaz: el kalkınca kısa süre top gibi kıvrılır.
  wildRolls(S) { return S.kind === 'kivril' || S.kind === 'son' && !!this.wildDef().ball; },
  wildPut(o) { this.wild_.things.push({ y: 0, h: 1, ...o }); },
  wildFood(at, x, y) { y ??= this.wildDef().swim ? pick([.5, 1.15, 1.85]) : .35; this.wildPut({ k: 'food', art: pick(this.wildDef().food), at, x, y, h: .42 }); },
  // Sıradaki dalgayı ileriye kurar. f(yer, dalga sayısı) o dalgadakileri koyar.
  wildWaves(gap, f) { const Q = this.wild_; while (Q.next < Q.s + AHEAD) { f(Q.next, Q.wave++); Q.next += gap; } },
  wildLane() { const Q = this.wild_; Q.lane = pick([0, 1, 2].filter(i => i !== Q.lane)); return LANES[Q.lane]; },
  wildArc(at, x, n = 3) { const y = pick([.5, 1.15, 1.85]); for (let i = 0; i < n; i++) { this.wildFood(at + i * 1.5, x); if (this.wildDef().swim) this.wild_.things.at(-1).y = y; } },
  wildBlock(at, x) { this.wildPut({ k: 'block', art: this.wildDef().rock, at, x, h: .8, w: .55 }); },
  wildLog(at) { this.wildPut({ k: 'log', art: this.wildDef().low, at, x: 0, h: .62, wide: 5 }); },

  // 1-1 yiyecek topla
  wild_topla() { this.wildWaves(WAVE, (at, n) => { const x = this.wildLane(); this.wildArc(at, x); if (n > 1) this.wildBlock(at + 1.5, pick(LANES.filter(l => l !== x))); if (n % 4 === 2) this.wildHunter(at + HUNT); }); },
  // 1-2 yırtıcı kuştan kaç: önce gölgesi düşer, sonra o yola dalar. İki dalıştan biri oyuncunun o anki yolunadır, duran kurtulamaz.
  wild_kac() { this.wildWaves(WAVE * 1.25, (at, n) => { const x = n % 2 ? pick(LANES) : LANES.reduce((a, b) => Math.abs(b - this.wild_.px) < Math.abs(a - this.wild_.px) ? b : a); this.wildPut({ k: 'hawk', art: this.wildDef().hawk, at, x, h: 1.6, y: .5 }); this.wildArc(at, pick(LANES.filter(l => l !== x)), 2); }); },
  // 1-3 daldan dala atla
  wild_atla() { this.wildWaves(WAVE * 1.15, (at, n) => { this.wildGap(at); if (n % 4 === 2) this.wildHunter(at + HUNT + 1); }); },
  wildGap(at) { const x = this.wildLane(); this.wildPut({ k: 'gap', at, x: 0, len: 2.3, h: .1 }); for (const d of [.5, 1.7]) this.wildFood(at + d, x, 1.25); },
  // 1-4 izleri takip et: iki yolda iki ayrı iz vardır, yavrunun küçük izi doğru yoldur. Ortada kalmak seçim sayılmaz.
  wild_bul() { this.wildWaves(WAVE * 1.9, at => { const side = pick([-1, 1]); this.wildPut({ k: 'fork', at, x: side * 1.25, side, h: .1 }); for (let i = 0; i < 6; i++) for (const s of [side, -side]) this.wildPut({ k: 'print', own: s === side, at: at - 9 + i * 1.6, x: s * 1.25 + (i % 2 ? .16 : -.16), h: .5, flip: i % 2 }); }); },
  // 1-5 yuvayı koru: yaklaşanı eliyle kovar
  wild_koru(dt, hands, S) {
    const Q = this.wild_, A = this.wildDef(), left = S.goal - Q.got, on = Q.things.filter(o => o.k === 'foe' && !o.done); Q.spawn = (Q.spawn ?? .8) - dt;
    if (Q.spawn <= 0 && on.length < Math.min(3, 1 + Q.got / 4 | 0 || 1) && left > on.length) { Q.spawn = Math.max(1, 2.1 - Q.got * .08); const free = [-1, 0, 1].filter(l => !on.some(o => o.lane === l)), lane = pick(free.length ? free : [0]), bird = A.swim && !A.fly || Math.random() < .28; this.wildPut({ k: 'foe', tap: true, art: bird ? A.hawk : pick(A.hunters), lane, x: lane * 2.5, z: 17, x0: lane * 2.5, y: bird ? 2 : 0, y0: bird ? 2.4 : 0, h: bird ? 1.6 : 1.7, t: 0 }); }
    for (const o of on) { o.t += dt; const u = clamp(o.t / Math.max(4.2, 6.5 - Q.got * .14), 0, 1); o.z = 17 - u * 14; o.x = o.x0 * (1 - u * .6); o.y = o.y0 * (1 - u * .75); if (u >= 1) { o.done = o.t; o.fled = true; this.wildHurt({ art: o.art, air: o.y0 > 0 }); } }
    this.wildTapped(dt, hands, o => { o.done = 1; o.fled = true; this.wildGood(o, 1, 'bonk'); });
    for (const o of Q.things) if (o.fled) { o.out = (o.out || 0) + dt; o.z += dt * 9; o.x += Math.sign(o.x || 1) * dt * 7; if (o.out > .9) o.gone = true; }
  },
  // Balık: somonlar akıntıya karşı, hep aynı yöne sıçrar. Kaçan balık can götürmez, yenisi gelir.
  wild_balik(dt, hands, S) {
    const Q = this.wild_, tall = this.H > this.W, on = Q.things.filter(o => o.k === 'fish' && !o.done), wide = tall ? 1.9 : 4.2; Q.spawn = (Q.spawn ?? .6) - dt;
    if (Q.spawn <= 0 && on.length < (Q.got < 3 ? 1 : 2)) { Q.spawn = 1.5; const long = Math.max(2.1, 3 - Q.got * .07), x = rnd(.3, 1) * wide; this.wildPut({ k: 'fish', tap: true, art: this.wildDef().fish, x, x0: x, z: rnd(5.4, 7.6), y: -.5, vy: 4, h: .9, t: 0, long, high: rnd(1.5, 2.3), run: wide * rnd(.9, 1.25) }); this.say('pop', .6); }
    for (const o of on) { o.t += dt; const u = o.t / o.long; o.x = o.x0 - u * o.run; o.y = 4 * u * (1 - u) * o.high - .5; o.vy = 4 * (1 - 2 * u) * o.high / o.long; if (u >= 1) { o.gone = true; const p = this.wildAt(o, .5); this.burst(p.x, p.y, '#dff4ff', 10, .5); } }
    this.wildTapped(dt, hands, o => { o.done = 1; o.out = .01; this.wildGood(o, 1, 'catch'); }); for (const o of Q.things) if (o.k === 'fish' && o.out) { o.out += dt; o.z -= dt * 5; if (o.out > .5) o.gone = true; }
  },
  // Uluma: elin yüksekliği sesin yüksekliğidir. Işıklar soldaki aya varınca ses aynı yükseklikteyse sayılır; kaçan ışık can götürmez.
  wild_ulu(dt, hands) {
    const Q = this.wild_, { H } = this, y = hands.length ? Math.min(...hands.map(h => this.touch ? h.l[8].y : h.c.y)) : null; Q.howl ??= .5; Q.notes ??= [];
    if (y !== null) Q.howl += (clamp((H * .72 - y) / (H * .42), 0, 1) - Q.howl) * (1 - Math.exp(-dt * 12)); if (this.arrow) Q.howl = clamp(Q.howl - this.arrow.y * dt * 1.9, 0, 1);
    if ((Q.spawn = (Q.spawn ?? .4) - dt) <= 0) { const song = HOWLS[Q.wave++ % HOWLS.length]; song.forEach((v, i) => Q.notes.push({ v, t: RUNUP + i * BEAT, last: i === song.length - 1 })); Q.spawn = song.length * BEAT + REST; }
    for (const n of Q.notes) { if ((n.t -= dt) > 0) continue; n.done = true; const at = this.wildNote(n); if (Math.abs(n.v - Q.howl) < (this.touch ? .17 : .22)) { this.wildGood(null, 1, 'howl', .8 + n.v * .6); Q.reach = null; this.burst(at.x, at.y, '#cfe6ff', 12, .6); Q.sung = (Q.sung || 0) + 1; } if (n.last) { if (Q.sung > 2) { this.say('pack', .9); Q.answer = 1.6; } Q.sung = 0; } }
    Q.answer = Math.max(0, (Q.answer || 0) - dt); Q.notes = Q.notes.filter(n => !n.done);
  },
  // Kükreme: sırtlanlar birlikte yaklaşır. El kalkınca aslan kükrer, yakındakilerin hepsi kaçar. Soluk iki kükreme arasında dolar.
  wild_kukre(dt, hands, S) {
    const Q = this.wild_, { H } = this, on = Q.things.filter(o => o.k === 'foe' && !o.done), left = S.goal - Q.got; Q.breath = Math.min(1, (Q.breath ?? 1) + dt / 1.1); Q.roar = Math.max(0, (Q.roar || 0) - dt); Q.spawn = (Q.spawn ?? .8) - dt;
    if (!on.length && Q.spawn <= 0) { const n = Math.min(3, left, 1 + Q.wave / 2 | 0), at = mix([-1, 0, 1]).slice(0, Math.max(1, n)); Q.wave++; for (const l of at) this.wildPut({ k: 'foe', art: pick(this.wildDef().hunters), lane: l, x: l * 2.4, x0: l * 2.4, z: 17, y: 0, y0: 0, h: 1.6, t: -Math.random() * .5 }); }
    for (const o of on) { o.t += dt; const u = clamp(o.t / Math.max(3.6, 5.6 - Q.wave * .16), 0, 1); o.z = 17 - u * 14; o.x = o.x0 * (1 - u * .55); if (u >= 1) { o.done = o.t; o.fled = true; this.wildHurt(o); Q.spawn = 1; } }
    const up = (this.touch ? (Q.hopIn = Math.max(0, (Q.hopIn || 0) - dt)) > 0 : hands.some(h => h.c.y < H * .36)) || this.arrow?.y < 0; if (!up) Q.armed = true;
    if (up && Q.armed && Q.breath >= 1) { Q.armed = false; Q.breath = 0; Q.roar = 1; this.shake = S.ink ? 0 : .3; this.say(S.ink ? 'splash' : 'roar'); for (const o of on) if (o.z < ROAR) { o.done = 1; o.fled = true; this.wildGood(o, 1, 'catch'); Q.reach = null; Q.spawn = .9; } }
    for (const o of Q.things) if (o.fled) { o.out = (o.out || 0) + dt; o.z += dt * 10; o.x += Math.sign(o.x || 1) * dt * 6; if (o.out > .9) o.gone = true; }
  },
  // Sula: yavru fil hortumundan su sıkar, su eli izler. Susuz çiçek (ya da çamurlu yavru) yeterince ıslanınca açar. Yanlış yoktur, can gitmez.
  wild_sula(dt, hands) {
    const Q = this.wild_, { W, H, U } = this, tall = H > W, live = Q.things.filter(o => o.k === 'thirst'); Q.aim ??= { x: W / 2, y: H * .4 };
    for (const x of tall ? [-1.25, 0, 1.25] : [-2.7, 0, 2.7]) if (!live.some(o => o.slot === x) && Q.got + live.filter(o => !o.done).length < this.wildStory().goal) this.wildPut({ k: 'thirst', tap: true, slot: x, x: x + rnd(-1, 1) * (tall ? .08 : .25), z: (x ? 5.4 : 6.6) + rnd(-.3, .4), h: 1.6, wet: 0, t: -Math.random() * .8 });
    const h = hands[0], to = h ? (this.touch ? h.l[8] : h.c) : null; Q.on = !!to || !!this.arrow; if (to) { const k = 1 - Math.exp(-dt * 11); Q.aim.x += (to.x - Q.aim.x) * k; Q.aim.y += (to.y - Q.aim.y) * k; } if (this.arrow) { Q.aim.x = clamp(Q.aim.x + this.arrow.x * dt * W * .7, 0, W); Q.aim.y = clamp(Q.aim.y + this.arrow.y * dt * H * .7, 0, H); }
    Q.jet = clamp((Q.jet || 0) + (Q.on ? dt * 4 : -dt * 4), 0, 1); if (Q.on && (Q.hiss = (Q.hiss || 0) - dt) < 0) { Q.hiss = .42; this.say('jet', .9 + Math.random() * .2); }
    for (const o of Q.things) { if (o.k !== 'thirst') continue; o.t += dt; if (o.done) { o.out = (o.out || 0) + dt; if (o.out > 2) o.gone = true; continue; } const p = this.wildTargets().find(q => q.o === o); o.hit = !!p && Q.jet > .7 && D(p, Q.aim) < p.r * 1.25; if (o.hit) { o.wet += dt / 1.15; if (Math.random() < dt * 14) this.burst(p.x + rnd(-.5, .5) * p.r, p.y + rnd(-.5, .5) * p.r, '#dff4ff', 3, .35); } if (o.wet >= 1) { o.done = 1; this.wildGood(o, 1, 'star'); Q.reach = null; } }
  },
  // Hortumdan ele uzanan su: kalın gövdesi, parlak çizgisi ve saçılan damlaları.
  wildJet(x, Q) {
    const { W, H, U } = this, a = project(W, H, ...this.wildTrunk(), this.wildEye()), b = Q.aim, j = Q.jet || 0; for (const p of this.wildTargets()) { const o = p.o; x.lineCap = 'round'; x.strokeStyle = '#1c1430a0'; x.lineWidth = U * .02; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.stroke(); x.strokeStyle = '#ffffff90'; x.lineWidth = U * .006; x.stroke(); if (o.wet > .02) { x.strokeStyle = '#5fd0ff'; x.lineWidth = U * .015; x.beginPath(); x.arc(p.x, p.y, p.r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, o.wet)); x.stroke(); } }
    if (j < .02) return; const m = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - U * .16 }, at = u => ({ x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * m.x + u * u * b.x, y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * m.y + u * u * b.y }), line = (w, c, off = 0) => { x.strokeStyle = c; for (let i = 0; i < 16; i++) { const u0 = i / 16 * j, u1 = (i + 1) / 16 * j, p = at(u0), q = at(u1), wob = Math.sin(this.clock * 23 + i * 1.7) * U * .003; x.lineWidth = w * (1 + u0 * 1.1); x.beginPath(); x.moveTo(p.x + off, p.y + wob); x.lineTo(q.x + off, q.y + wob); x.stroke(); } };
    x.save(); x.lineCap = 'round'; x.globalAlpha = .55; line(U * .026, '#8fd3f0'); x.globalAlpha = .8; line(U * .013, '#dff5ff', -U * .003); x.globalAlpha = .9; line(U * .004, '#ffffff', -U * .006);
    for (let i = 0; i < 46; i++) { const u = (this.clock * 1.5 + i * .618) % 1 * j, p = at(u), s = Math.sin(i * 12.9) * (.012 + u * .05) * U, r = U * (.0035 + .004 * ((i * .37) % 1)); x.globalAlpha = .75; x.fillStyle = i % 3 ? '#e8f8ff' : '#9fdcf5'; x.beginPath(); x.ellipse(p.x + s, p.y + Math.cos(i * 7.7) * U * .03 * u, r, r * 1.5, 0, 0, TAU); x.fill(); }
    if (j > .9) for (let i = 0; i < 18; i++) { const u = (this.clock * 2.2 + i / 18) % 1, g = i * 2.4; x.globalAlpha = (1 - u) * .85; x.fillStyle = '#e8f8ff'; x.beginPath(); x.arc(b.x + Math.cos(g) * U * .09 * u, b.y + Math.sin(g) * U * .06 * u + u * u * U * .06, U * .006 * (1.2 - u), 0, TAU); x.fill(); } x.restore();
  },
  // Hortumun ucu: ekranın altında arkası dönük duran yavru filin başının üstünde (wild3d.js aynı yeri çizer).
  wildTrunk() { return this.W > this.H ? [-.085, .80, 2.15] : [-.085, .74, 2.5]; },
  // Kükremenin halkaları ve soluk göstergesi.
  wildInk(x, left) {   // mürekkep: koyu bulut öne doğru büyür ve dağılır
    const { W, H, U } = this, u = 1 - left; for (let i = 0; i < 26; i++) { const a = i * 2.4, far = Math.sqrt(i / 26), r = U * (.05 + u * .16) * (1 - far * .35), X = W / 2 + Math.cos(a) * far * U * (.06 + u * .42), Y = H * (.66 - u * .22) + Math.sin(a) * far * U * (.04 + u * .24), g = x.createRadialGradient(X, Y, 0, X, Y, r), k = Math.min(1, left * 1.6) * .62; g.addColorStop(0, `rgba(18,10,28,${k})`); g.addColorStop(.55, `rgba(30,18,44,${k * .7})`); g.addColorStop(1, 'rgba(30,18,44,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
  },
  wildRoarSigns(x, Q) {
    const { W, H, U } = this, X = W / 2, Y = H * .8; x.save(); x.lineCap = 'round'; if (Q.roar && this.wildStory().ink) this.wildInk(x, Q.roar); else if (Q.roar) for (let i = 0; i < 4; i++) { const u = clamp((1 - Q.roar) * 1.5 - i * .14, 0, 1); if (!u || u >= 1) continue; x.globalAlpha = (1 - u) * .85; x.strokeStyle = '#ffe3a0'; x.lineWidth = U * .03 * (1 - u) + 1; x.beginPath(); x.ellipse(X, Y - u * H * .28, U * (.12 + u * .8), U * (.05 + u * .30), 0, Math.PI * 1.04, Math.PI * 1.96); x.stroke(); }
    x.globalAlpha = 1; const full = (Q.breath ?? 1) >= 1, r = U * .055 * (full ? 1 + .06 * Math.sin(this.clock * 7) : 1), Y2 = H - U * .16; x.lineWidth = U * .02; x.strokeStyle = '#1c1430a0'; x.beginPath(); x.arc(X, Y2, r, 0, TAU); x.stroke(); x.strokeStyle = full ? '#ffd766' : '#ffffffd0'; x.lineWidth = U * .012; x.beginPath(); x.arc(X, Y2, r, -TAU / 4, -TAU / 4 + TAU * (Q.breath ?? 1)); x.stroke(); x.restore();
  },
  wildNote({ v, t }) { const { W, H } = this, x0 = W * .27; return { x: x0 + (W * 1.04 - x0) * Math.max(0, t) / RUNUP, y: H * (.72 - .42 * v) }; },
  wildHowl(x, Q) {
    const { U } = this, N = (Q.notes || []).map(n => ({ ...this.wildNote(n), n })), me = this.wildNote({ v: Q.howl ?? .5, t: 0 }); x.save(); x.lineCap = x.lineJoin = 'round';
    for (const [w, c] of [[.05, '#8fc4ff30'], [.012, '#dcecffb0']]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); N.forEach((p, i) => { if (!i || N[i - 1].n.last) x.moveTo(p.x, p.y); else { const q = N[i - 1], m = (q.x + p.x) / 2; x.bezierCurveTo(m, q.y, m, p.y, p.x, p.y); } }); x.stroke(); }
    const ball = (X, Y, r, a) => { const g = x.createRadialGradient(X, Y, r * .2, X, Y, r * 2.4); g.addColorStop(0, `rgba(235,244,255,${a})`); g.addColorStop(.4, `rgba(160,200,255,${a * .5})`); g.addColorStop(1, 'rgba(120,170,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r * 2.4, 0, TAU); x.fill(); x.fillStyle = `rgba(248,251,255,${a})`; x.beginPath(); x.arc(X, Y, r * .62, 0, TAU); x.fill(); };
    for (const p of N) ball(p.x, p.y, U * .026, .95); ball(me.x, me.y, U * (.052 + .006 * Math.sin(this.clock * 5)), 1); x.strokeStyle = '#ffd766'; x.lineWidth = U * .009; x.beginPath(); x.arc(me.x, me.y, U * .062, 0, TAU); x.stroke(); x.restore();
  },
  wildTapped(dt, hands, f) { const T_ = this.wildTargets().sort((a, b) => a.o.z - b.o.z), i = this.wildPick(hands, T_, dt); if (i >= 0) f(T_[i].o); },
  // 2-1 yuva malzemesi topla, çöpe dokunma
  wild_kur() { const A = this.wildDef(); this.wildWaves(WAVE * .95, (at, n) => { const [a, b, c] = mix(LANES); if (n % 4 === 3) this.wildHunter(at + HUNT - .5, pick([b, c])); const y = A.swim ? pick([.6, 1.15, 1.8]) : .3; this.wildPut({ k: 'food', art: A.parts[n % A.parts.length], at, x: a, y, h: .6 }); if (n) this.wildPut({ k: 'trash', art: pick(A.trash), at: at + (A.swim ? rnd(.6, 1.4) : rnd(-1, 1)), x: b, y: A.swim ? (y > 1 ? .6 : 1.8) : y, h: .6 }); }); },
  // 2-2 fırtına: devrilen kütüklerden atla, düşen dallardan kaç
  wild_firtina(dt) { const Q = this.wild_; this.wildWaves(WAVE * 1.15, (at, n) => { if (n % 3 === 1) { const x = this.wildLane(); this.wildLog(at); for (const d of [-.4, .8]) this.wildFood(at + d, x, this.wildDef().swim ? 1.85 : 1.1); } else { const x = pick(LANES); this.wildPut({ k: 'fall', art: this.wildDef().high, at, x, h: .9, wide: 2.2 }); this.wildArc(at, pick(LANES.filter(l => l !== x)), 2); } if (n % 5 === 3) this.wildHunter(at + HUNT); }); if (Math.random() < dt * .16) { Q.bolt = 1; this.say('boom', .6); } },
  // 2-3 karın altındaki fındıkları koku izinden bul
  wild_kaz(dt, hands) {
    const Q = this.wild_; if (!Q.things.length && (Q.pause = (Q.pause ?? 0) - dt) <= 0) { const n = Q.got < 3 ? 3 : 4, xs = n === 3 ? [-1.7, 0, 1.7] : [-2.4, -.8, .8, 2.4], good = Math.random() * n | 0, tall = this.H > this.W; Q.round = 0; xs.forEach((x, i) => this.wildPut({ k: 'mound', tap: true, art: this.wildDef().mound, x: tall ? x * .62 : x, z: tall ? 4.4 + (i % 2) * 1.7 : 4.6 + (i % 2) * .7, h: .75, good: i === good })); }
    Q.round = (Q.round || 0) + dt; Q.scent = Q.round < 1.9; if (Q.scent) { Q.held = null; return; }
    if (Q.things.some(o => o.open)) { if ((Q.pause -= dt) <= 0) { Q.things = []; Q.pause = .2; } return; }
    this.wildTapped(dt, hands, o => { if (o.good) { o.open = true; o.done = 1; Q.pause = 1; this.wildGood(o, 1, 'star'); } else { o.done = 1; o.empty = true; Q.round = 0; this.burst(this.wildAt(o).x, this.wildAt(o).y, '#fff', 14, .6); this.wildHurt(); if (Q.phase === 'oyna') Q.scent = true; } });
  },
  // 2-4 yavrularla sessizce geç: tilki bakınca kıpırdama
  wild_saklan(dt, hands) {
    const Q = this.wild_; this.wildWaves(WAVE, (at, n) => { if (n % 3 === 2) this.wildPut({ k: 'look', at, x: 0, h: .1 }); else this.wildArc(at, this.wildLane()); }); const w = Q.watch; if (!w) return; w.t += dt; const h = hands[0], p = h && (this.touch ? h.l[8] : h.c);
    if (w.t > .9 && w.t < 3.1) { if (p) { w.pin ||= { x: p.x, y: p.y }; if (D(p, w.pin) > this.U * (this.touch ? .06 : .13)) { this.wildHurt(w); w.pin = { x: p.x, y: p.y }; w.moved = true; } } if (this.arrow) { if (!w.moved) this.wildHurt(w); w.moved = true; } }
    if (w.t >= 3.1) { Q.watch = null; if (!w.moved) this.wildGood(null, 3, 'star'); }
  },
  // Avın peşinde: çekirge oyuncunun önünde yoldan yola sıçrar. Aynı yola geçip yaklaşınca zıplayan onu yakalar, kaçıran can yitirmez.
  wild_yakala(dt) {
    const Q = this.wild_; this.wildWaves(26, (at, n) => { if (n) this.wildBlock(at, pick(LANES)); this.wildHunter(at + 13); }); const on = Q.things.filter(o => o.k === 'hop' && !o.done); if (!on.length && (Q.pause = (Q.pause ?? 0) - dt) <= 0) this.wildPut({ k: 'hop', art: this.wildDef().prey, at: Q.s + 11, lane: 1, x: 0, h: .62, t: 0, turn: .9 });
    for (const o of on) {
      const z = o.at - Q.s; o.t += dt; o.at += Q.speed * dt * (z < 3.4 ? .66 : .5); if ((o.turn -= dt) <= 0 && z > 4) { o.turn = 1.1; o.lane = o.lane === 1 ? pick([0, 2]) : 1; } o.x += (LANES[o.lane] - o.x) * (1 - Math.exp(-dt * 5)); o.y = Math.abs(Math.sin(o.t * 4.2)) * .55;
      if (z < 1.8 && Q.air && Math.abs(o.x - Q.px) < .85) { o.done = 1; o.gone = true; Q.pause = .5; this.wildGood(o, 1, 'star'); } else if (z < .5) { o.done = 1; o.gone = true; Q.pause = .5; this.series = 0; this.say('whoosh', 1.4); }
    }
  },
  // Yer altı tüneli: her çatalda iki ağız vardır. Birinden gün ışığı gelir, ötekinde gelinciğin gözleri parlar.
  wild_tunel() { this.wildWaves(WAVE * 1.7, (at, n) => { const side = pick([-1, 1]); this.wildPut({ k: 'fork', at, x: side * 1.25, side, h: 1, door: true }); if (n) this.wildArc(at - 10, this.wildLane(), 2); }); },
  // Bahçe: sebze sıraları iki yolu kapatır, biri açıktır. Açık yol her sırada yer değiştirir.
  wild_cit() { this.wildWaves(WAVE, (at, n) => { const open = this.wildLane(); for (const x of LANES) if (x !== open) this.wildPut({ k: 'block', art: this.wildDef().hedge, at, x, h: .95, row: true }); this.wildArc(at, open, 2); if (n % 4 === 2) this.wildHunter(at + HUNT, pick(LANES.filter(l => l !== open))); }); },
  // Beyaz kuyruk: siste annenin arkasından gidilir. Annenin geçtiği yol açıktır, öbür ikisinde siste geç görünen kayalar vardır.
  wild_kuyruk(dt) {
    this.wildWaves(WAVE, (at, n) => { const open = this.wildLane(); for (const x of LANES) if (x !== open) this.wildBlock(at, x); this.wildPut({ k: 'gate', at, x: open, h: .5 }); this.wildArc(at + .8, open, 2); if (n % 4 === 2) this.wildHunter(at + HUNT, pick(LANES.filter(l => l !== open))); });
    const Q = this.wild_, next = Q.things.find(o => o.k === 'gate' && o.at - Q.s > 5.2); Q.guide = (Q.guide ?? 0) + ((next ? next.x : 0) - (Q.guide ?? 0)) * (1 - Math.exp(-dt * 4));
  },
  // Sek: derede hayvan kendiliğinden taştan taşa sıçrar, oyuncu taşın olduğu yolu seçer. Taşlar hep yandaki ya da aynı yoldadır.
  wild_sek() {
    const Q = this.wild_, n = 4; this.wildWaves(LEAP * (n + 1) + 9, at => { let l = 1; this.wildPut({ k: 'pool', at, x: 0, len: LEAP * (n + 1) - .6, h: .1 }); for (let i = 1; i <= n; i++) { l = l === 1 ? pick([0, 2, i > 1 ? 1 : 0]) : pick([l, 1, 1]); this.wildPut({ k: 'step', art: 'tas', at: at - .3 + LEAP * i, x: LANES[l], h: .5 }); this.wildFood(at - .3 + LEAP * i, LANES[l], .5); } });
    const p = Q.things.find(o => o.k === 'pool' && Q.s > o.at - .3 && Q.s < o.at + o.len + .3); if (p) { const u = (Q.s - p.at + .3) / LEAP % 1; Q.air = false; Q.vy = 0; Q.hopAt = this.clock; Q.y = .06 + 2.6 * u * (1 - u); Q.skip = true; } else if (Q.skip) { Q.skip = false; Q.y = 0; Q.land = .2; this.say('bounce', .6); }
  },
  // Kay: penguen karnının üstünde hızla kayar, yön değiştirince biraz savrulur (wildRun). Buz kütlelerinin arasında bir yol açıktır.
  wild_kay() { this.wildWaves(WAVE * 1.35, (at, n) => { const open = this.wildLane(); for (const x of LANES) if (x !== open) this.wildBlock(at, x); this.wildArc(at + .5, open, 2); if (n % 4 === 2) this.wildHunter(at + HUNT + 1.5, pick(LANES.filter(l => l !== open))); }); },
  // Halka: denizde hava halkalarının içinden geçilir; her halka başka yolda ve başka derinliktedir. Kaçan halka can götürmez.
  wild_halka() { this.wildWaves(WAVE * .95, (at, n) => { const x = this.wildLane(); this.wildRing(at, x); if (n > 2 && n % 2) this.wildBlock(at, pick(LANES.filter(l => l !== x))); if (n % 4 === 2) this.wildHunter(at + HUNT - 1.5); }); },
  wildRing(at, x) { this.wildPut({ k: 'ring', art: this.wildDef().ring || 'halka', at, x, y: pick([.75, 1.25, 1.9]), h: 1.7 }); },
  // Kıvrıl: yırtıcı yoldan üstüne gelir, dikenli topu görünce kaçar.
  wild_kivril(dt) { this.wildWaves(WAVE * 1.7, (at, n) => { this.wildSnap(at); if (n) this.wildArc(at - 12, this.wildLane(), 2); }); this.wildSnaps(dt); },
  wildSnap(at) { this.wildPut({ k: 'snap', art: pick(this.wildDef().hunters), at, x: 0, h: 1.6 }); },
  wildSnaps(dt) { const Q = this.wild_; for (const o of Q.things) if (o.k === 'snap') { if (o.fled) { o.out = (o.out || 0) + dt; o.at += dt * 10; o.x += o.way * dt * 5; if (o.out > .9) o.gone = true; } else if (o.at - Q.s < 16) o.at -= dt * 2.4; } },
  // 2-5 büyük kaçış: hepsi bir arada
  wild_son(dt) { this.wildWaves(WAVE * 1.1, (at, n) => { const k = n % 4; if (k === 0) { this.wildArc(at, this.wildLane()); if (n) this.wildHunter(at + HUNT); } else if (k === 1) { if (this.wildDef().swim) this.wildRing(at, this.wildLane()); else if (this.wildDef().ball) this.wildSnap(at); else this.wildGap(at); } else if (k === 2) { const px = this.wild_.px, x = this.wildDef().swim ? LANES.reduce((a, b) => Math.abs(b - px) < Math.abs(a - px) ? b : a) : pick(LANES); this.wildPut({ k: 'hawk', art: this.wildDef().hawk, at, x, h: 1.6, y: .5 }); this.wildArc(at, pick(LANES.filter(l => l !== x)), 2); } else { const x = this.wildLane(); this.wildArc(at, x, 2); this.wildBlock(at, pick(LANES.filter(l => l !== x))); } }); this.wildSnaps(dt); },

  // Oyuncu bir şeyin yanına varınca ne olur.
  wildMeet(dt, hands, S) {
    const Q = this.wild_, near = this.touch ? .85 : .95, tally = S.kind, sea = this.wildDef().swim;
    for (const o of Q.things) {
      if (o.done || o.at === undefined) continue; const z = o.at - Q.s;
      if (o.k === 'snap') { if (z < 1.9) { o.done = 1; o.fled = true; o.way = pick([-1, 1]); if (Q.ball) this.wildGood(null, 2, 'bonk'); else this.wildHurt(o); } continue; }
      if (o.k === 'food' || o.k === 'trash') {
        const p = z < 3.2 && z > .8 && !this.touch ? this.wildAt(o, .2) : null, grab = p && hands.some(h => D(h.c, p) < h.hs * .5 + p.k * .3); if (!(z < .75 && z > -.6 && Math.abs(o.x - Q.px) < (o.k === 'trash' ? .55 : near) && (this.wildDef().swim ? Math.abs(o.y - .45 - Q.y) < .8 : Math.abs(o.y - .35 - Q.y) < 1.1)) && !(grab && o.k === 'food')) continue; o.done = 1; o.gone = true;
        if (o.k === 'trash') this.wildHurt(); else if (tally === 'kur' || FEAST.has(tally)) this.wildGood(o); else { const q = this.wildAt(o); this.burst(clamp(q.x, 0, this.W), clamp(q.y, 0, this.H), '#ffd766', 8, .5); this.say('catch', 1.1); }
      } else if (z < .45) {
        o.done = 1; let hit = false;
        if (o.k === 'block') hit = Math.abs(o.x - Q.px) < (o.row ? .6 : .72) && (o.row || Q.y < (sea ? 1.0 : .5)); if (o.k === 'ring') { if (Math.abs(o.x - Q.px) < .75 && Math.abs(o.y - .45 - Q.y) < .7) this.wildGood(null, tally === 'son' ? 2 : 1, 'star'); continue; } if (o.k === 'gate') continue; if (o.k === 'step') hit = Math.abs(o.x - Q.px) >= .85; if (o.k === 'log') hit = Q.y < (sea ? .95 : .18); if (o.k === 'fall') hit = Math.abs(o.x - Q.px) < .95; const hunts = o.k === 'hawk' || o.k === 'hunter'; if (hunts) hit = Math.abs(o.x - Q.px) < .72;
        if (o.k === 'gap') { hit = !Q.air; if (hit) { Q.air = true; Q.vy = HOP * .8; Q.y = .01; } }   // düşmez, son anda karşıya tutunur
        if (o.k === 'look') { Q.watch = { t: 0, side: pick([-1, 1]), art: pick(S.foe || this.wildDef().hunters) }; this.say('tick', .7); continue; } if (o.k === 'print') continue;
        if (o.k === 'fork') { if (Q.px * o.side > .3) this.wildGood(null, o.door ? 3 : 1, 'star'); else this.wildHurt(this.wildPrey()); continue; }
        if (hit && o.k === 'step') { this.burst(this.W / 2 + Q.px * 60, this.H * .74, '#dff4ff', 18, .8); this.say('pop', .5); } if (hit) this.wildHurt(hunts ? { art: o.art, air: o.k === 'hawk' || o.air } : null); else if (hunts) this.say('whoosh', 1.3);
      } else if (o.k === 'hawk' && !o.cry && z < 13) { o.cry = true; this.say(this.wildDef().cry || 'whistle', .8); }
      else if (o.k === 'hunter' && z < NEAR) { o.at -= dt * 1.2; if (!o.cry && z < 12) { o.cry = true; this.say(o.air ? this.wildDef().cry || 'whistle' : 'roar', 1.35); } }
    }
  },

  // ---- çizim
  wildDraw(x, dt) {
    const { W, H, U } = this, Q = this.wild_, scene = this.view?.scene; if (!Q) { x.fillStyle = '#5a2c10'; x.fillRect(0, 0, W, H); return; } const S = this.wildStory(), done = Q.phase === 'bitti' || this.over, end = done || Q.phase === 'film';
    const last = end && scene?.pics?.[this.wildDef().home], art = !last && scene?.render?.({ g: this, Q, S, W, H, t: this.clock, dt }); if (art) x.drawImage(art, 0, 0, W, H); else if (last) filmFrame(x, Object.assign(Q.reel ||= {}, { t: Q.phase === 'film' ? Q.t : (Q.film ?? HUG + 2) + Q.t, pics: scene.pics, A: this.wildDef(), card: Q.phase === 'film' ? 0 : clamp(Q.t * 1.5, 0, 1), W, H, U })); else this.wildFlat(x, Q);
    if (Q.phase === 'oyna') { this.wildSigns(x, Q, S); this.wildPaws(x, Q, S, scene); }
    if (this.view?.frame && !this.touch && !this.over) this.wildMirror(x);
    if (this.over || this.wait > 0 || this.ask) return; if (Q.phase === 'yakalandi') this.wildTrapped(x, Q, scene); else if (Q.phase === 'yeniden') this.wildLine(x, T.wildAgain, H * .45, U * .085, '#ffd766'); else if (Q.phase === 'film') { if (Q.t > 1.2) this.wildGo(x, Q); } else if (Q.phase !== 'oyna') this.wildBook(x, Q, done); else { this.wildBar(x, Q, S); if (this.wildLines()) this.wildTrail(x, Q, S); }
  },
  // Yakalanma sahnesinin üstü: başının çevresinde dönen yıldızlar, kapanan halka ve yazı.
  wildTrapped(x, Q, scene) {
    const { W, H, U } = this, t = Q.t, p = this.wildAt({ x: Q.by.air ? 0 : -.2, y: scene?.held || .5, z: 0 }), ring = clamp((t - 3.7) / 1.1, 0, 1); if (t > 1.9 && !Q.by.air) for (let i = 0; i < 4; i++) { const a = t * 3.4 + i * TAU / 4; x.globalAlpha = clamp((t - 1.9) * 3, 0, 1); this.wildStar(x, p.x + Math.cos(a) * U * .13, p.y - U * .03 + Math.sin(a) * U * .035, U * (.020 + .006 * Math.sin(a)), '#ffcb2e'); x.globalAlpha = 1; }
    if (ring) { const e = ring * ring * (3 - 2 * ring), r = Math.hypot(W, H) * .62 * (1 - e); x.fillStyle = '#0d0a16'; x.beginPath(); x.rect(-U * .1, -U * .1, W + U * .2, H + U * .2); x.arc(W / 2, p.y, Math.max(.01, r), 0, TAU, true); x.fill('evenodd'); }
    if (t > 1.75) this.wildLine(x, T.wildCaught, H * (W > H ? .2 : .25), U * .08 * Math.min(1, .5 + (t - 1.75) * 3), '#ff7a5a'); if (t > .8) this.wildGo(x, Q);
  },
  // Sahne açılamazsa: gök, yer ve yuvarlak işaretler. Oyun yine oynanır.
  wildFlat(x, Q) {
    const { W, H } = this, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffc978'); g.addColorStop(.42, '#e8832c'); g.addColorStop(.43, '#7a3a12'); g.addColorStop(1, '#4a200a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (const o of [...Q.things].sort((a, b) => (b.z ?? b.at) - (a.z ?? a.at))) { const z = o.z ?? o.at - Q.s; if (z < .5 || z > 40 || o.done && !o.open) continue; const p = this.wildAt(o, (o.h || 1) / 2), r = Math.max(2, p.k * (o.h || 1) * .5); x.fillStyle = { food: '#ffd766', hop: '#9be04a', trash: '#4fb3ff', block: '#77685c', log: '#3a2012', fall: '#3a2012', hawk: '#2a1a12', hunter: '#d8581c', foe: '#d8581c', snap: '#d8581c', fish: '#a9c6d8', mound: o.good && Q.scent ? '#ffe9a0' : '#fff', print: o.own ? '#ffd766' : '#2a1408' }[o.k] || '#0000'; x.strokeStyle = INK; x.lineWidth = r * .12; x.beginPath(); x.ellipse(p.x, p.y, o.wide ? p.k * o.wide / 2 : r, r, 0, 0, TAU); x.fill(); if (x.fillStyle !== '#000000') x.stroke(); }
  },
  wildSigns(x, Q, S) {
    const { W, H, U } = this, say = (t, c) => this.wildLine(x, t, this.wildSignY(), U * .072, c), next = Q.things.filter(o => !o.done && o.at !== undefined && o.at - Q.s > 0).sort((a, b) => a.at - b.at)[0], z = next ? next.at - Q.s : 99;
    if (Q.watch) say(T.wildStill, Q.watch.t > .9 && Q.watch.t < 3.1 ? '#ff7a5a' : '#ffd766'); else if (S.kind === 'kaz') say(Q.scent ? T[S.hear || (S.sense === 'ses' ? 'wildHear' : 'wildSmell')] : T.wildWhere, '#fff'); else if (Q.things.some(o => o.k === 'hop' && o.at - Q.s < 2.7 && Math.abs(o.x - Q.px) < .85) && !Q.air) say(T.wildPounce, '#ffd766'); else if (next?.k === 'snap' && z < 6.8 && !Q.ball) say(T.wildCurl, '#ffd766'); else if (next && ['gap', 'log'].includes(next.k) && z < 7.5 && !Q.air) { if (!this.wildDef().swim) say(T.wildJump, '#ffd766'); else if (Q.y < .75) say(this.wildDef().fly ? T.wildRise : T.wildUp, '#ffd766'); } else if (next?.k === 'hawk' && z < 13 || next?.k === 'hunter' && z < 12 && Math.abs(next.x - Q.px) < .9) { const s = next.x === 0 ? 0 : -Math.sign(next.x); this.wildArrow(x, W / 2, H * .33, s); }
    else if (S.kind === 'halka' && Q.t < 7) say(T.wildRings, '#fff'); else if (S.kind === 'tunel' && Q.wave < 6 && Q.t < 9) say(T.wildLight, '#fff'); else if (S.kind === 'bul' && Q.wave < 5 && Q.t < 9) say(T.wildTracks, '#fff');
    if (S.kind === 'kuyruk' && Q.t < 7) say(T[S.sign || 'wildTail'], '#fff');
    if (S.kind === 'ulu') { this.wildHowl(x, Q); if (Q.answer) say(T.wildPack, '#cfe6ff'); }
    if (S.kind === 'sula') { this.wildJet(x, Q); if (Q.t < 6 && !Q.got && !S.who) say(T.wildSpray, '#fff'); }
    if (S.kind === 'kukre') { this.wildRoarSigns(x, Q); if (Q.breath >= 1 && Q.things.some(o => o.k === 'foe' && !o.done && o.z < ROAR)) say(S.ink ? T.wildInk : T.wildRoar, '#ffd766'); }
    if (S.kind === 'koru' || S.kind === 'balik') for (const p of this.wildTargets()) { const hold = Q.held?.key === p.o ? Q.held.t / PICK : 0; x.strokeStyle = '#ffffffb0'; x.lineWidth = U * .006; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.stroke(); if (hold) { x.strokeStyle = '#ffd766'; x.lineWidth = U * .014; x.beginPath(); x.arc(p.x, p.y, p.r, -TAU / 4, -TAU / 4 + TAU * hold); x.stroke(); } }
    if (S.kind === 'kaz') for (const { o, x: X, y: Y, r } of this.wildTargets()) { if (Q.scent && o.good && S.sense === 'ses') for (let i = 0; i < 4; i++) { const u = (this.clock * .8 + i / 4) % 1; x.globalAlpha = Math.sin(u * Math.PI) * .9; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y, r * (.35 + u * 1.5), -TAU / 4 - .8, -TAU / 4 + .8); x.strokeStyle = INK; x.lineWidth = U * .022; x.stroke(); x.strokeStyle = '#3fc8ff'; x.lineWidth = U * .012; x.stroke(); } else if (Q.scent && o.good) for (let i = 0; i < 26; i++) { const u = (this.clock * .55 + i / 26) % 1, a = u * 9 + i * .2; x.globalAlpha = Math.sin(u * Math.PI) * .9; x.fillStyle = '#ffdf7a'; x.beginPath(); x.arc(X + Math.sin(a) * r * .35 * (.4 + u), Y - u * r * 2, U * .008, 0, TAU); x.fill(); } x.globalAlpha = 1; if (Q.held?.key === o) { x.strokeStyle = '#ffd766'; x.lineWidth = U * .014; x.beginPath(); x.arc(X, Y, r, -TAU / 4, -TAU / 4 + TAU * Q.held.t / PICK); x.stroke(); } }
  },
  wildArrow(x, X, Y, s) { const { U } = this, r = U * .06, p = 1 + .12 * Math.sin(this.clock * 14); for (const k of s ? [s] : [-1, 1]) { x.save(); x.translate(X + k * U * .13, Y); x.scale(k * p, p); x.fillStyle = '#ffd766'; x.strokeStyle = INK; x.lineWidth = U * .012; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-r, -r * .35); x.lineTo(r * .1, -r * .35); x.lineTo(r * .1, -r); x.lineTo(r * 1.2, 0); x.lineTo(r * .1, r); x.lineTo(r * .1, r * .35); x.lineTo(-r, r * .35); x.closePath(); x.stroke(); x.fill(); x.restore(); } },
  // Patiler: kamerada oyuncunun ellerini izler, koşarken sırayla ileri uzanır, bir şey alınca ona uzanır.
  wildPaws(x, Q, S, scene) {
    if (scene?.runs) {   // hayvan zaten ekranda; kamerada elin yeri küçük bir ışıkla görünür
      if (!this.wildChase() && !this.touch && !/ulu|kukre|sula/.test(S.kind)) for (const q of this.wildHands || []) { if (q.lost) continue; x.save(); x.lineWidth = this.U * .008; x.strokeStyle = '#ffe9a8'; x.fillStyle = '#ffffff50'; x.beginPath(); x.arc(q.c.x, q.c.y, this.U * .045, 0, TAU); x.fill(); x.stroke(); x.restore(); }
      return;
    }
    if (this.wildDef().spray && STILL.has(S.kind)) return; const curl = clamp(Math.min((CURL - (Q.ball || 0)) / .18, (Q.ball || 0) / .22), 0, 1); if (Q.ball) { this.wildQuills(x, curl); if (curl > .5) return; }
    const { W, H, U } = this, art = scene?.shaded?.(this.wildDef().paw) || scene?.pics?.[this.wildDef().paw], still = STILL.has(S.kind), hs = (this.wildHands || []).filter(h => !h.lost), h = U * (W > H ? .78 : .62), run = Q.s * 1.15;
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, swing = Q.air ? .9 : Math.sin(run + i * Math.PI), rest = { x: W / 2 + s * Math.min(W * .3, U * .42) - Q.sway * U * .012, y: H * (Q.air ? .74 : .9) - Math.max(0, swing) * U * .13 + (Q.speed < 1 ? U * .06 : 0) }, mine = hs.filter(q => hs.length > 1 ? (q.c.x > hs[1 - hs.indexOf(q)]?.c.x) === !!i : (q.c.x > W / 2) === !!i)[0]; let to = rest;
      if (mine && (!this.touch || still) && S.kind !== 'ulu' && S.kind !== 'kukre') to = this.touch ? mine.l[8] : mine.c; if (Q.reach && (Q.reach.x > W / 2) === !!i && !(mine && !this.touch)) { const u = Math.sin(Q.reach.t / .35 * Math.PI); to = { x: to.x + (Q.reach.x - to.x) * u * .8, y: to.y + (Q.reach.y - to.y) * u * .8 }; }
      const p = Q.pawAt[i] ||= { ...rest }; p.x += (to.x - p.x) * .45; p.y += (to.y - p.y) * .45; if (!art) { x.fillStyle = '#b5581c'; x.beginPath(); x.ellipse(p.x, p.y + U * .1, U * .07, U * .16, 0, 0, TAU); x.fill(); continue; }
      const w = h * art.width / art.height, a = clamp((p.x - (W / 2 + s * W * .3)) / W, -.4, .4) * 1.1 + s * -.10, l = Math.max(h, (H - p.y + U * .22) / .97); x.save(); x.translate(p.x, p.y); x.rotate(a); x.scale(-s, 1); const cut = .45; x.drawImage(art, 0, 0, art.width, art.height * cut, -w / 2, -h * .17, w, h * cut); x.drawImage(art, 0, art.height * cut, art.width, art.height * (1 - cut), -w / 2, h * (cut - .17) - 1, w, Math.max(h, l) * (1 - cut * h / Math.max(h, l)) + 1); x.restore();   // kol, elin arkasında ekranın altına kadar uzar
    }
  },
  // Kıvrılan kirpinin gözünden: ekranın kenarlarını kendi dikenleri sarar.
  wildQuills(x, a) {
    const { W, H, U } = this, key = `${W}x${H}`; if (this.quills_?.key !== key) {
      const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = W; c.height = H; const g = q.createRadialGradient(W / 2, H / 2, U * .28, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, '#1a0e0600'); g.addColorStop(.55, '#1a0e06a0'); g.addColorStop(1, '#120a04'); q.fillStyle = g; q.fillRect(0, 0, W, H);
      const n = Math.round((W + H) / U * 95); for (let i = 0; i < n; i++) { const u = (i * .618034) % 1 * TAU, dx = Math.cos(u), dy = Math.sin(u), R = Math.min(W / 2 / Math.abs(dx || 1e-6), H / 2 / Math.abs(dy || 1e-6)), k = i / n, r0 = R * (1.06 - k * .02) + U * .05 * (1 - k), len = U * (.34 - k * .14) * (.8 + .4 * ((i * .7548) % 1)), lean = (((i * .5698) % 1) - .5) * .7, ax = -Math.cos(u + lean), ay = -Math.sin(u + lean), X = W / 2 + dx * r0, Y = H / 2 + dy * r0, w = U * .0075; for (const [s, e, col] of [[0, .45, '#c9ab7c'], [.45, .72, '#4a2c16'], [.72, .92, '#e9d3a6'], [.92, 1, '#2a180c']]) { const ws = w * (1 - s * .85), we = w * (1 - e * .95); q.fillStyle = col; q.beginPath(); q.moveTo(X + ax * len * s - ay * ws, Y + ay * len * s + ax * ws); q.lineTo(X + ax * len * e - ay * we, Y + ay * len * e + ax * we); q.lineTo(X + ax * len * e + ay * we, Y + ay * len * e - ax * we); q.lineTo(X + ax * len * s + ay * ws, Y + ay * len * s - ax * ws); q.fill(); } }
      this.quills_ = { key, c };
    }
    const k = 1.35 - a * .35 + .012 * Math.sin(this.clock * 9); x.globalAlpha = a; x.drawImage(this.quills_.c, W / 2 - W * k / 2, H / 2 - H * k / 2, W * k, H * k); x.globalAlpha = 1;
  },
  // Köşedeki küçük ayna: oyuncu kendini görür, çekilen videoda da görünür.
  wildMirror(x) { const { W, H, U } = this, f = this.view.frame, r = U * .115, X = U * .16, Y = H - U * (W > H ? .2 : .36), k = r * 2.1 / Math.min(f.width, f.height); x.save(); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.clip(); x.drawImage(f, X - f.width * k / 2, Y - f.height * k / 2, f.width * k, f.height * k); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = U * .009; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); },
  // Dokunarak oynarken: parmağın çizdiği iz görünür. Oyuncu henüz çizgi çizmediyse hayvanın altındaki boşlukta soluk bir parmak nasıl çizileceğini gösterir.
  wildTrail(x, Q, S) {
    const { W, H, U } = this, line = (P, a) => { const e = P.at(-1); if (P.length > 1) { x.lineCap = x.lineJoin = 'round'; for (const [c, w] of [['#1c143055', .034], ['#ffe9a8', .018]]) { x.strokeStyle = c; x.lineWidth = U * w; x.globalAlpha = a; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); } } x.globalAlpha = a; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(e.x, e.y, U * .034, 0, TAU); x.fill(); x.lineWidth = U * .008; x.strokeStyle = '#1c1430'; x.stroke(); };
    x.save(); for (const P of this.trail || []) line(P, .85);
    if (!Q.drawn && Q.t < 12) { const ways = S.kind === 'kukre' ? [[0, -1]] : S.kind === 'kay' ? [[1, 0], [-1, 0]] : [[1, 0], [-1, 0], [0, -1]], t = Q.t / 1.5, [dx, dy] = ways[(t | 0) % ways.length], u = t % 1, k = clamp(u / .6, 0, 1), e = k * k * (3 - 2 * k), l = U * .13, c = { x: W / 2, y: H * (W > H ? .84 : .82) }, a = { x: c.x - dx * l, y: c.y - dy * l }; line([a, { x: a.x + dx * l * 2 * e + .01, y: a.y + dy * l * 2 * e }], .75 * Math.min(1, u * 8, (1 - u) * 6)); }
    x.restore();
  },
  wildLine(x, t, y, size, c) { const { W } = this; x.font = `700 ${size}px ${FONT}`; const w = x.measureText(t).width; if (w > W * .9) { size *= W * .9 / w; x.font = `700 ${size}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .22; x.strokeStyle = INK; x.strokeText(t, W / 2, y); x.fillStyle = c; x.fillText(t, W / 2, y); },
  // Üstteki sayaç: kaç iş kaldı. Dik ekranda yazı çubuğun altına iner, yoksa sağdaki sürüm düğmesinin altında kalır.
  wildBarAt() { const { W, H, U } = this, tall = H > W, w = U * (tall ? .2 : .36), x = U * .045, y = U * (tall ? .225 : .2); return { x, y, w, text: tall ? { x, y: y + U * .06 } : { x: x + w + U * .02, y: y + U * .017 } }; },
  // Dik ekranda üstteki düğmeler ortaya kadar gelir (dilden dile değişir); hedef orada kalplerin altındaki boş satıra iner, işaret yazıları da onun altında durur.
  wildSignY() { const { W, H, U } = this; return W > H ? H * (this.wildStory().place === 'tunel' ? .17 : .33) : Math.max(H * .25, U * .52); },
  // Toplanan ve hedef yan yana durur: büyük sayı ortak puandır (games.js), yanına hedef ve toplanan şeyin resmi gelir. Toplanan her yiyecek oraya uçar.
  wildBar(x, Q, S) {
    const { U } = this, { x: X, y, w, text } = this.wildBarAt(), f = clamp(Q.got / S.goal, 0, 1), pics = this.view?.scene?.pics || {}, icon = pics[this.wildIcon(S)], write = (t, X, Y, size, c) => { x.font = `700 ${size}px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .2; x.strokeStyle = INK; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); return x.measureText(t).width; };
    x.font = `700 ${U * .11}px ${FONT}`; const tall = this.H > this.W, row = U * .39, x1 = U * .062 + x.measureText(this.score).width, at = tall ? { x: U * .095, y: row } : { x: x1 + write('/' + S.goal, x1, U * .086, U * .066, '#fff') + U * .078, y: U * .076 }; if (tall) write(`${Math.min(Q.got, S.goal)}/${S.goal}`, U * .165, row + U * .004, U * .07, '#fff'); Q.bump = Math.max(0, (Q.bump || 0) - .05); if (icon) this.wildCoin(x, icon, at.x, at.y, U * (tall ? .1 : .118) * (1 + Q.bump * .25));
    x.fillStyle = '#1c1430c0'; x.beginPath(); x.roundRect(X, y, w, U * .03, U * .015); x.fill(); if (f > .03) { x.fillStyle = '#7dff9b'; x.beginPath(); x.roundRect(X + U * .004, y + U * .004, (w - U * .008) * f, U * .022, U * .011); x.fill(); } write(S.id, text.x, text.y, U * .036, '#fff');
    Q.fly = (Q.fly || []).filter(p => { p.t += (this.clock - (Q.flyAt ?? this.clock)) / .6; if (p.t >= 1) { Q.bump = 1; return false; } const u = Math.max(0, p.t), e = u * u * (3 - 2 * u), a = pics[p.art]; if (a && p.t > 0) this.wildPic(x, a, p.x + (at.x - p.x) * e, p.y + (at.y - p.y) * e - Math.sin(u * Math.PI) * U * .05, U * (.13 - .05 * e)); return true; }); Q.flyAt = this.clock;
  },
  // Açık renkli yuvarlağın içinde resim: her manzaranın önünde seçilir.
  wildCoin(x, img, X, Y, size) { x.fillStyle = '#fff4dc'; x.strokeStyle = INK; x.lineWidth = size * .07; x.beginPath(); x.arc(X, Y, size / 2, 0, TAU); x.fill(); x.stroke(); this.wildPic(x, img, X, Y, size * .82); },
  // Resmi verilen kareye sığdırır.
  wildPic(x, img, X, Y, size) { const k = size / Math.max(img.width, img.height); x.drawImage(img, X - img.width * k / 2, Y - img.height * k / 2, img.width * k, img.height * k); },
  wildWrap(x, t, w) { const sp = !/[\u3040-\u30ff\u4e00-\u9fff]/.test(t), out = ['']; for (const k of sp ? t.split(' ') : [...t]) { const now = out.at(-1), n = now ? now + (sp ? ' ' : '') + k : k; if (x.measureText(n).width > w && now && !/^[、。」！？]/.test(k)) out.push(k); else out[out.length - 1] = n; } return out; },
  wildBook(x, Q, done) {
    const { U } = this, C = this.wildCard(), [a, b] = this.wildText(), a0 = clamp(Q.t * 3, 0, 1); x.save(); x.globalAlpha = a0; x.fillStyle = '#1a0d06d0'; x.beginPath(); x.roundRect(C.x, C.y, C.w, C.h, U * .04); x.fill(); x.strokeStyle = '#ffd76680'; x.lineWidth = U * .005; x.stroke();
    this.wildLine(x, versionName(this.id, this.mode), C.y - U * .06, U * .072, '#ffd766'); let size = U * .05, L; const text = done ? b : a, room = C.h - U * .14, icon = this.view?.scene?.pics?.[this.wildIcon()]; do { x.font = `600 ${size}px ${FONT}`; L = this.wildWrap(x, text, C.w - U * .12); if (L.length * size * 1.35 <= room) break; size *= .94; } while (size > U * .02);
    x.fillStyle = '#fff6e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; const y0 = C.y + U * .12 + (room - L.length * size * 1.35) / 2 + size * .68; L.forEach((t, i) => x.fillText(t, C.x + C.w / 2, y0 + i * size * 1.35));
    if (!done && icon) { const s = U * .062, t = '× ' + this.wildStory().goal; x.font = `700 ${s}px ${FONT}`; const w = x.measureText(t).width, X = C.x + C.w / 2 - (w + U * .1) / 2; this.wildCoin(x, icon, X + U * .03, C.y + U * .068, U * .1); x.textAlign = 'left'; x.fillStyle = '#ffd766'; x.fillText(t, X + U * .1, C.y + U * .072); }
    if (done) for (let i = 0; i < 3; i++) this.wildStar(x, C.x + C.w / 2 + (i - 1) * U * .11, C.y + U * .065, U * .042, i < Q.stars && Q.t > .3 + i * .3 ? '#ffcb2e' : '#ffffff35');
    this.wildGo(x, Q); x.restore();
  },
  wildGo(x, Q) { const { U } = this, N = this.wildCard().next, p = 1 + .05 * Math.sin(this.clock * 5); x.fillStyle = '#ffcb2e'; x.strokeStyle = INK; x.lineWidth = U * .01; x.beginPath(); x.arc(N.x, N.y, N.r * p, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.moveTo(N.x - N.r * .28, N.y - N.r * .42); x.lineTo(N.x + N.r * .48, N.y); x.lineTo(N.x - N.r * .28, N.y + N.r * .42); x.closePath(); x.fill(); if (Q.held) { x.strokeStyle = '#7dff9b'; x.lineWidth = U * .014; x.beginPath(); x.arc(N.x, N.y, N.r * 1.15, -TAU / 4, -TAU / 4 + TAU * Q.held.t / PICK); x.stroke(); } },
  wildStar(x, X, Y, r, c) { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = r * .16; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .48 : r, a = i / 10 * TAU - Math.PI / 2; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.stroke(); x.fill(); },
});
for (const id of WILD) Object.assign(Game.prototype, { [id](dt, hands) { this.wildHands = hands; this.wild(dt, hands); }, [id + 'Draw'](x, dt) { this.wildDraw(x, dt); }, [id + 'Spots']() { return this.wildSpots(); } });
