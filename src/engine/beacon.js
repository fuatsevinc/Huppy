// Kayıp ışık: baştan sona hikâyeli macera. Resimli sayfalar okunur, aralarında beş ayrı oyun oynanır. Çizimler beacon-art.js içindedir.
import { GAMES, Game, sticker } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { hush, speak } from './speak.js';
import { GEMS, SPARKS, gem, glider, glow, lampAt, pageArt, puf, sky, spark, storm, tower, island, turtle } from './beacon-art.js';
import { T } from '../i18n/oyun.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Sayılar hikâye sayfaları, adlar oyunlu bölümlerdir.
export const STORY = [0, 1, 2, 'ruzgar', 3, 'magara', 4, 'kaplumbaga', 5, 6, 'puf', 'fener', 7, 8];
export const CHAPTERS = STORY.filter(s => typeof s === 'string');
export const WAVES = 14, LEAD = 2.6;
const GAP = 2.4, SPEED = .5, PICK = .4;
// songs: kristal şarkılarının uzunluğu. trips: taşınan ışık. rub: Puf'u güldürmek için gereken okşama. still: uyanık kaplumbağanın fark ettiği el oynaması.
export const RULES = { macera: { songs: [2, 3, 4], trips: 3, rub: 7, still: .08 }, masal: { songs: [2, 2, 3], trips: 2, rub: 4, still: .14, calm: true } };
GAMES.push({ id: 'beacon', icon: 'kule', lives: 3, glass: true, art: ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun'], modes: [{ id: 'macera', stars: [25, 45, 60] }, { id: 'masal', how: 'beaconCalm', def: { lives: 0, calm: true }, stars: [20, 35, 50] }] });
const lang = () => (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2), stop = Game.prototype.stop;

Object.assign(Game.prototype, {
  stop() { stop.call(this); if (this.id === 'beacon') { hush(); if (this.beacon_) this.beacon_.talk = false; } },
  beaconNow() { return STORY[this.beacon_.step]; },
  beaconRules() { return RULES[this.mode.id]; },
  beaconPlace() {
    const { U, W, H } = this, wide = W > H, h = wide ? H * .25 : U * .46, y = wide ? H * .93 - h : H - U * .27 - h, r = U * .075;
    return { wide, box: { x: wide ? W * .06 : W * .05, y, w: wide ? W * .76 : W * .9, h }, next: wide ? { x: W * .9, y: y + h * .36, r } : { x: W * .86, y: y - r * .75, r }, word: { x: W * .5, y: wide ? H * .2 : U * .44 }, top: wide ? .3 : .3, low: wide ? .88 : .82 };
  },
  beaconGems() { const { U, W, H } = this, wide = W > H; return [0, 1, 2, 3].map(k => wide ? { k, x: W * (.2 + k * .2), y: H * (k % 2 ? .5 : .66), r: U * .12 } : { k, x: W * (k % 2 ? .72 : .28), y: H * (k < 2 ? .4 : .62), r: U * .13 }); },
  beaconRoad() { return this.W > this.H ? { from: { x: .15, y: .46 }, to: { x: .86, y: .42 } } : { from: { x: .2, y: .6 }, to: { x: .8, y: .32 } }; },
  beaconPuf() { const { U, W, H } = this; return { x: W * .5, y: H * .54, r: U * .25 }; },
  beaconLamp() { const { W, H } = this, s = Math.min(H * .55, W * .8), X = W * .5, Y = H * (W > H ? .88 : .74); return { X, Y, s, ...lampAt(X, Y, s), r: s * .17 }; },
  // Sayı tuşlarıyla vurulan yerler: sayfada ileri düğmesi, mağarada kristaller.
  beaconSpots() { const Q = this.beacon_; if (!Q || Q.phase !== 'oyna') return []; const s = this.beaconNow(); return typeof s === 'number' ? [this.beaconPlace().next] : s === 'magara' ? this.beaconGems() : []; },

  beaconEnter() {
    const Q = this.beacon_, s = this.beaconNow(), road = this.beaconRoad(); Object.assign(Q, { phase: 'oyna', t: 0, held: null, lock: null, safe: 0, talk: false, end: 0 }); this.hover = CHAPTERS.includes(s) && s !== 'magara';
    if (typeof s === 'number') { hush(); try { Q.talk = speak([T.beaconPages[s]], lang(), i => { if (i < 0 && this.beacon_ === Q && this.beaconNow() === s) Q.talk = false; }); } catch (e) { console.warn(e); } return; }
    hush(); Q.from = this.score; this.lives = this.def.lives; const P = this.beaconPlace();
    if (s === 'ruzgar') { const lane = () => rnd(P.top + .04, P.low - .06); Q.hero = { x: .24, y: .55, vy: 0 }; Q.stuff = Array.from({ length: WAVES }, (_, i) => { const y = lane(), at = LEAD + i * GAP, far = y > (P.top + P.low) / 2 ? P.top + .05 : P.low - .07; return [...[0, 1, 2].map(k => ({ star: true, at: at + k * .3, y: y + (k === 1 ? -.03 : 0) })), ...(i ? [{ at: at + (i % 3 === 2 ? 1.25 : .3), y: i % 3 === 2 ? rnd(P.top + .05, P.low - .07) : far, w: rnd(0, 6) }] : [])]; }).flat(); }
    else if (s === 'magara') { Q.round = 0; this.beaconSong(); }
    else if (s === 'kaplumbaga') { Q.trip = 0; Q.orb = { ...road.from }; Q.got = false; Q.eye = 'uyku'; Q.left = 4; }
    else if (s === 'puf') Q.joy = 0;
    else Q.orbs = [0, 1, 2].map(k => ({ k, x: [.14, .86, this.W > this.H ? .74 : .5][k], y: this.W > this.H ? [.5, .42, .74][k] : [.36, .42, .84][k], on: false, hand: null }));
  },
  beaconSong() { const Q = this.beacon_, n = this.beaconRules().songs[Q.round]; Q.song = []; while (Q.song.length < n) { const k = Math.random() * 4 | 0; if (k !== Q.song.at(-1)) Q.song.push(k); } Q.show = 0; Q.at = 0; Q.wait = 1; Q.hits = [0, 0, 0, 0]; },
  beaconStep() { const Q = this.beacon_; if (Q.step >= STORY.length - 1) { hush(); this.finish(); return; } Q.step++; this.beaconEnter(); },
  beaconWin(n, x, y) { const Q = this.beacon_; if (n) this.gain(n, x, y); Q.phase = 'oldu'; Q.t = 0; this.hover = false; this.say('star'); this.burst(x, y, '#ffcb2e', 40, 1.3); },
  // Can bitince oyun bitmez: bölüm, girişteki puanla yeniden başlar.
  beaconHurt(x, y) { const Q = this.beacon_; Q.safe = 1.6; this.series = 0; this.burst(x, y, '#aab4ff', 16); if (this.beaconRules().calm) { this.say('bounce', .7); return; } this.flash = 1; this.say('miss'); if (--this.lives <= 0) { Q.phase = 'yeniden'; Q.t = 0; this.hover = false; } },
  // Seçim: dokunuş hemen, kamerada parmak yerin üstünde kısa süre bekleyince sayılır. Aynı yer, parmak çekilmeden ikinci kez seçilmez.
  beaconPick(hands, areas, dt) {
    const Q = this.beacon_, over = (h, a) => D(h.l[8], a) < a.r * 1.1; if (this.touch) { for (const h of hands) if (h.tap) { const i = areas.findIndex(a => over(h, a)); if (i >= 0) return i; } return -1; }
    const i = areas.findIndex(a => hands.some(h => over(h, a))); if (i !== Q.lock) Q.lock = null; if (i < 0 || i === Q.lock) { Q.held = null; return -1; } if (Q.held?.i !== i) Q.held = { i, t: 0 }; Q.held.t += dt; if (Q.held.t < PICK) return -1; Q.held = null; Q.lock = i; return i;
  },

  beacon(dt, all) {
    this.stars = this.mode.stars; if (!this.beacon_) { this.beacon_ = { step: 0 }; this.beaconEnter(); } const Q = this.beacon_, s = this.beaconNow(), hands = all.filter(h => !h.lost); this.hover = Q.phase === 'oyna' && CHAPTERS.includes(s) && s !== 'magara'; Q.t += dt; Q.safe = Math.max(0, Q.safe - dt);
    if (Q.phase !== 'oyna') this.away = 0;   // sevinirken ya da üzülürken el inebilir
    if (Q.phase === 'oldu') { if (Q.t > 1.8) this.beaconStep(); return; }
    if (Q.phase === 'yeniden') { if (Q.t > 2.2) { this.score = Q.from; this.beaconEnter(); } return; }
    if (typeof s === 'number') {
      this.away = 0;   // hikâye okunurken el indirilebilir
      const read = 3 + T.beaconPages[s].length * (lang() === 'ja' ? .16 : .075), hit = this.beaconPick(hands, [this.beaconPlace().next], dt); if (hit === 0 && Q.t > .5 || Q.t > read && !Q.talk || Q.t > read * 3) { if (hit === 0) this.say('pop', .8); this.beaconStep(); } return;
    }
    this['beacon_' + s](dt, hands);
  },
  // 1. Planörü el uçurur: yıldızlar toplanır, fırtına bulutlarından kaçılır.
  beacon_ruzgar(dt, hands) {
    const Q = this.beacon_, { U, W, H } = this, P = this.beaconPlace(), h = hands[0], hero = Q.hero, k = 1 - Math.exp(-dt * 7), was = hero.y; if (h) { hero.x += (clamp(h.l[8].x / W, .12, .6) - hero.x) * k; hero.y += (clamp(h.l[8].y / H, P.top, P.low) - hero.y) * k; } hero.vy += ((hero.y - was) / dt - hero.vy) * .2;
    const me = { x: hero.x * W, y: hero.y * H };
    for (const o of Q.stuff) { if (o.gone) continue; const p = this.beaconThing(o); if (p.x < -U * .2) { o.gone = true; continue; } if (p.x > W + U * .2) continue; const d = D(p, me); if (o.star) { if (d < U * .11) { o.gone = true; this.gain(1, p.x, p.y); this.burst(p.x, p.y, '#ffcb2e', 8, .6); this.say('catch', this.streak(p.x, p.y)); } } else if (d < U * .145 && !Q.safe) { o.gone = true; this.beaconHurt(me.x, me.y); if (Q.phase !== 'oyna') return; } }
    if (Q.stuff.every(o => o.gone)) { Q.end += dt; if (Q.end > 1.4) this.beaconWin(0, me.x, me.y); }
  },
  beaconThing(o) { const { U, W, H } = this; return { x: W + U * .15 - (this.beacon_.t - o.at) * U * SPEED, y: o.y * H + (o.star ? 0 : Math.sin(this.beacon_.t * 1.3 + o.w) * U * .03) }; },
  // 2. Kristaller bir şarkı söyler, çocuk aynı sırayla dokunur.
  beacon_magara(dt, hands) {
    const Q = this.beacon_, G = this.beaconGems(), sing = k => { Q.hits[k] = 1; try { this.sound?.note([392, 494, 587, 784][k], .8, .8); } catch (e) { console.warn(e); } }; Q.hits = Q.hits.map(v => Math.max(0, v - dt * 2)); if (Q.t < LEAD) return; Q.wait -= dt;
    if (Q.show < Q.song.length) { if (Q.wait <= 0) { sing(Q.song[Q.show++]); Q.wait = .75; } Q.held = Q.lock = null; return; } if (Q.wait > 0) return;
    const k = this.beaconPick(hands, G, dt); if (k < 0) return; const g = G[k];
    if (k !== Q.song[Q.at]) { this.beaconHurt(g.x, g.y); Q.show = 0; Q.at = 0; Q.wait = 1.3; return; }
    sing(k); this.burst(g.x, g.y, GEMS[k], 14, .8); if (++Q.at < Q.song.length) return; if (++Q.round >= this.beaconRules().songs.length) this.beaconWin(Q.song.length, g.x, g.y); else { this.gain(Q.song.length, g.x, g.y); this.beaconSong(); Q.wait = 1.5; }
  },
  // 3. Kaplumbağa uyurken ışık taşınır, gözünü açınca el kıpırdamaz.
  beacon_kaplumbaga(dt, hands) {
    const Q = this.beacon_, { U, W, H } = this, R = this.beaconRoad(), h = hands[0], at = p => ({ x: p.x * W, y: p.y * H }), orb = at(Q.orb); if (Q.t < LEAD) return; Q.left -= dt;
    if (Q.left <= 0) { Q.eye = { uyku: 'kipir', kipir: 'uyanik', uyanik: 'uyku' }[Q.eye]; Q.left = Q.eye === 'uyku' ? rnd(2.2, 3.8) : Q.eye === 'kipir' ? .9 : 1.7; Q.pin = null; const stirs = Q.eye === 'kipir'; if (Q.eye !== 'uyku') this.say(stirs ? 'tick' : 'level', .7); }
    if (!h) return; const f = h.l[8]; if (!Q.got) { if (D(f, orb) < U * .12 && Q.eye !== 'uyanik') { Q.got = true; this.say('catch'); } return; }
    if (Q.eye === 'uyanik') { if (Q.left > 1.3) return; Q.pin ||= { x: f.x, y: f.y }; if (!Q.safe && D(f, Q.pin) > U * this.beaconRules().still) { this.beaconHurt(orb.x, orb.y); Q.orb = { ...R.from }; Q.got = false; } return; }
    const d = D(f, orb), go = Math.min(d, U * .3 * dt); if (d > 1) { Q.orb.x += (f.x - orb.x) / d * go / W; Q.orb.y += (f.y - orb.y) / d * go / H; } const to = at(R.to);
    if (D(at(Q.orb), to) < U * .12) { Q.trip++; Q.got = false; Q.orb = { ...R.from }; if (Q.trip >= this.beaconRules().trips) this.beaconWin(3, to.x, to.y); else { this.gain(3, to.x, to.y); this.burst(to.x, to.y, SPARKS[Q.trip - 1], 20); this.chime(Q.trip * 4); } }
  },
  // 4. Puf okşandıkça güler.
  beacon_puf(dt, hands) {
    const Q = this.beacon_, P = this.beaconPuf(), { U } = this; if (Q.t < 1) return; for (const h of hands) { const a = h.p[8], b = h.l[8]; if (h.fresh || h.tap || D(b, P) > P.r * 1.25) continue; Q.joy += Math.min(D(a, b) / U, dt * 3) / this.beaconRules().rub; } const n = Q.joy * 6 | 0; if (n > (Q.n || 0)) { this.chime(n * 2); this.burst(P.x, P.y - P.r * .6, '#fff', 10, .7); } Q.n = n; if (Q.joy >= 1) { Q.joy = 1; this.beaconWin(5, P.x, P.y); }
  },
  // 5. Üç kıvılcım elle fenerin lambasına götürülür.
  beacon_fener(dt, hands) {
    const Q = this.beacon_, { U, W, H } = this, L = this.beaconLamp(); if (Q.t < 1) return;
    for (const o of Q.orbs) { if (o.on) continue; const p = { x: o.x * W, y: o.y * H }; const h = hands.find(h => h.id === o.hand) || hands.find(h => D(h.l[8], p) < U * .11 && !Q.orbs.some(q => q !== o && !q.on && q.hand === h.id)); o.hand = h ? h.id : null; if (!h) continue; const k = 1 - Math.exp(-dt * 12); o.x += (h.l[8].x / W - o.x) * k; o.y += (h.l[8].y / H - o.y) * k; if (D({ x: o.x * W, y: o.y * H }, L) < L.r) { o.on = true; o.hand = null; this.burst(L.x, L.y, SPARKS[o.k], 24); this.chime(o.k * 4 + 2); if (Q.orbs.every(q => q.on)) this.beaconWin(2, L.x, L.y); else this.gain(2, L.x, L.y); } }
  },

  // ---- çizim
  beaconDraw(x) {
    const Q = this.beacon_; if (!Q || this.over) return; const { U, W, H } = this, t = this.clock, s = this.beaconNow(), P = this.beaconPlace(), bot = (y, name, X, Y, z) => y.drawImage(sticker(name), X - z / 2, Y - z / 2, z, z);
    x.save(); x.lineJoin = x.lineCap = 'round';
    if (typeof s === 'number') { pageArt(x, s, W, H, t, P.box.y, bot); this.beaconPage(x, P, T.beaconPages[s]); x.restore(); return; }
    const i = CHAPTERS.indexOf(s); sky(x, W, H, ['ruzgar', 'magara', 'aksam', 'gece', Q.phase === 'oldu' ? 'safak' : 'gece'][i], t); this['beaconDraw_' + s](x, t, bot);
    let word = T.beaconHow[i]; if (Q.phase === 'oldu') word = T.beaconWords[0]; else if (Q.phase === 'yeniden') word = T.beaconWords[1]; else if (s === 'magara' && Q.t > LEAD) word = T.beaconWords[Q.show < Q.song.length || Q.wait > .4 ? 2 : 3]; else if (s === 'kaplumbaga' && Q.eye !== 'uyku') word = T.beaconWords[4];
    if (Q.t < LEAD && Q.phase === 'oyna') this.beaconFit(x, T.beaconNames[i], P.word.x, P.word.y - U * .07, U * .075, W * (P.wide ? .5 : .9), '#ffcb2e'); const z = U * (P.wide ? .048 : .056); x.font = `700 ${z}px ${FONT}`; wrap(x, word, W * .9).forEach((l, i) => this.beaconFit(x, l, P.word.x, P.word.y + U * .005 + i * z * 1.25, z, W * .92, s === 'kaplumbaga' && Q.eye === 'uyanik' ? '#ff9db0' : '#fff')); x.restore();
  },
  beaconFit(x, s, X, Y, z, w, c = '#fff') { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) { z *= w / m; x.font = `700 ${z}px ${FONT}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); },
  beaconPage(x, P, text) {
    const { U } = this, B = P.box, Q = this.beacon_, N = P.next; x.fillStyle = '#fff8ea'; x.strokeStyle = INK; x.lineWidth = U * .008; x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, U * .035); x.fill(); x.stroke();
    let z = U * .056, lines; do { x.font = `600 ${z}px ${FONT}`; lines = wrap(x, text, B.w - U * .08); z *= .94; } while (lines.length * z * 1.4 > B.h - U * .04 && z > U * .025);
    z /= .94; x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => x.fillText(l, B.x + B.w / 2, B.y + B.h / 2 + (i - (lines.length - 1) / 2) * z * 1.32));
    x.beginPath(); x.arc(N.x, N.y, N.r, 0, TAU); x.fillStyle = '#ff5a8a'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .01; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(N.x - N.r * .28, N.y - N.r * .42); x.lineTo(N.x + N.r * .48, N.y); x.lineTo(N.x - N.r * .28, N.y + N.r * .42); x.fill(); if (Q.held) { x.beginPath(); x.arc(N.x, N.y, N.r * 1.12, -TAU / 4, -TAU / 4 + TAU * Q.held.t / PICK); x.strokeStyle = '#ffe14d'; x.stroke(); }
  },
  beaconDraw_ruzgar(x, t, bot) {
    const Q = this.beacon_, { U, W, H } = this; x.fillStyle = '#ffffff70'; for (let i = 0; i < 7; i++) { const X = W + U * .3 - (t * U * (.5 + i % 3 * .25) + i * W * .31) % (W + U * .6); x.beginPath(); x.roundRect(X, H * (.3 + i * .085), U * .16, U * .006, U * .003); x.fill(); } for (let i = 0; i < 3; i++) island(x, W + U * .4 - (t * U * .12 + i * W * .5) % (W + U * .8), H * (.86 - i % 2 * .1), U * (.1 + i * .03), ['#5fbf7a', '#7ccf9a', '#4faf8a'][i]);
    for (const o of Q.stuff) { if (o.gone) continue; const p = this.beaconThing(o); if (p.x > W + U * .2) continue; if (o.star) { const z = U * .11; glow(x, p.x, p.y, z * .8, '#fff2a8', .7); bot(x, 'yıldız', p.x, p.y, z); } else storm(x, p.x, p.y, U * .11, t); }
    if (Q.safe && Q.safe * 8 % 1 < .4) x.globalAlpha = .45; glider(x, Q.hero.x * W, Q.hero.y * H, U * .13, clamp(Q.hero.vy * .5, -.4, .4), (y, a, b, z) => bot(y, 'robot-sevinc', a, b, z)); x.globalAlpha = 1; if (Q.phase === 'oldu') spark(x, Q.hero.x * W + U * .2, Q.hero.y * H - U * .1, U * .05, 0, t);
  },
  beaconDraw_magara(x, t, bot) { const Q = this.beacon_, { U, W, H } = this; for (const g of this.beaconGems()) { gem(x, g.x, g.y, g.r, g.k, Q.hits[g.k]); if (Q.held?.i === g.k) { x.beginPath(); x.arc(g.x, g.y, g.r * 1.15, -TAU / 4, -TAU / 4 + TAU * Q.held.t / PICK); x.strokeStyle = '#ffe14d'; x.lineWidth = U * .014; x.stroke(); } } bot(x, Q.safe ? 'robot-uzgun' : 'robot-merhaba', W * (W > H ? .07 : .5), H * (W > H ? .82 : .78), U * .2); if (Q.phase === 'oldu') spark(x, W * .5, H * .4, U * .07, 1, t); },
  beaconDraw_kaplumbaga(x, t, bot) {
    const Q = this.beacon_, { U, W, H } = this, R = this.beaconRoad(), a = R.from, b = R.to, wide = W > H; turtle(x, W * .48, H * (wide ? .76 : .72), Math.min(W * .36, U * .55), Q.eye === 'uyanik' ? 1 : Q.eye === 'kipir' ? .3 + .2 * Math.sin(t * 20) : 0, t);
    x.setLineDash([U * .02, U * .025]); x.strokeStyle = '#ffffffb0'; x.lineWidth = U * .008; x.beginPath(); x.moveTo(a.x * W, a.y * H); x.lineTo(b.x * W, b.y * H); x.stroke(); x.setLineDash([]); island(x, b.x * W, b.y * H + U * .1, U * .12); bot(x, 'robot-merhaba', b.x * W, b.y * H, U * .2); for (let i = 0; i < Q.trip; i++) spark(x, b.x * W + (i - 1) * U * .07, b.y * H - U * .13, U * .022, i, t);
    if (Q.phase === 'oldu') return; if (!Q.got) { x.strokeStyle = '#ffe14d'; x.lineWidth = U * .008; x.beginPath(); x.arc(Q.orb.x * W, Q.orb.y * H, U * (.075 + .01 * Math.sin(t * 5)), 0, TAU); x.stroke(); } spark(x, Q.orb.x * W, Q.orb.y * H, U * .042, Q.trip, t);
  },
  beaconDraw_puf(x, t, bot) { const Q = this.beacon_, P = this.beaconPuf(), { U, W, H } = this; puf(x, P.x, P.y, P.r, Q.joy, t); bot(x, Q.joy > .5 ? 'robot-sevinc' : 'robot-uzgun', W * (W > H ? .16 : .2), H * (W > H ? .72 : .77), U * .24); const w = U * .5, y = P.y + P.r * 1.45, h = U * .035; x.fillStyle = INK; x.beginPath(); x.roundRect(W / 2 - w / 2, y, w, h, h / 2); x.fill(); if (Q.joy > .03) { x.fillStyle = '#ff86b8'; x.beginPath(); x.roundRect(W / 2 - w / 2 + h * .15, y + h * .15, (w - h * .3) * Q.joy, h * .7, h * .35); x.fill(); } },
  beaconDraw_fener(x, t, bot) { const Q = this.beacon_, L = this.beaconLamp(), { U, W, H } = this, on = Q.orbs.filter(o => o.on).length; island(x, L.X, L.Y, L.s * .4); tower(x, L.X, L.Y, L.s, on / 3, t); if (on < 3) { x.strokeStyle = '#ffe14d'; x.lineWidth = U * .008; x.setLineDash([U * .02, U * .02]); x.beginPath(); x.arc(L.x, L.y, L.r, 0, TAU); x.stroke(); x.setLineDash([]); } puf(x, W * (W > H ? .3 : .17), H * .66, U * .09, 1, t); for (const o of Q.orbs) if (!o.on) spark(x, o.x * W, o.y * H + Math.sin(t * 2 + o.k) * U * .01, U * .05, o.k, t); bot(x, 'robot-sevinc', W * (W > H ? .64 : .83), H * .68, U * .2); },
});
// Yazıyı satırlara böler; boşluksuz yazılan dilde harf harf.
function wrap(x, s, w) { const words = s.includes(' ') && !/[\u3040-\u30ff]/.test(s) ? s.split(' ').map((v, i) => i ? ' ' + v : v) : [...s], out = ['']; for (const v of words) { const line = out.at(-1) + v; if (x.measureText(line).width > w && out.at(-1) && !/[、。！？」]/.test(v)) out.push(v.trimStart()); else out[out.length - 1] = line; } return out; }
