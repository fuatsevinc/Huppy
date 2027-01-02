// Üflemeli çalgıların (saksafon, trompet) kuralları ve sürümleri. Çalgının tutulması ve sesi music.js içindedir.
// Renkli tuşlar: sıradaki tuş ya da pistonlar parlar, çocuk ezgiyi öğrenir. Yankı: robot kısa bir ezgi çalar, çocuk tekrar eder. Grupla: bas, marimba ve davul eşlik eder.
import { Game, sprite } from './games.js';
import { T } from '../i18n/oyun.js';
import { STRUM_SONGS } from './strum.js';
import { BOW_NOTES, BOW_SONGS, UP } from './bow.js';
import { CHORDS as FRETS, COLORS, FREE, SHIFT, SONGS, chordName, chordNotes, fingering, noteName } from './music.js';
const TAU = Math.PI * 2, INK = '#1c1430', none = (n = 6) => Array(n).fill(false), one = (k, n) => none(n).map((_, i) => i === k), hz = m => 440 * 2 ** ((m - 69) / 12);
// Saksafonda öğrenilen ezgiler ve altı tuşun notaları, üstten alta ince sesten kalına.
export const LEARN = [['yildiz', [69, 67, 65, 64, 62, 60]], ['nese', [67, 65, 64, 62, 60, 55]], ['jingle', [69, 67, 65, 64, 62, 60]]];
// Trompetin sekiz notası ve her birinde basılan pistonlar (1, 2 ve 4'ün toplamı). Sonuncusu, boru yukarı kalkınca gelen ince Do'dur.
export const HORN = [60, 62, 64, 65, 67, 69, 71, 72], VALVES = [1, 2, 4, 3, 6, 5, 7, 1], HORN_LEARN = ['yildiz', 'jingle', 'saints'], HORN_BAND = [60, 62, 64, 67, 69, 72, 74, 76];
export const SETTLE = .07, CHORD = .15, HELP = 3, LONGEST = 10;   // parmakların yerleşme payı, ikincisi öğrenirken birkaç pistona birden basmak için; bu kadar yanlıştan sonra kamerada her parmak kabul edilir; en uzun yankı
const DROP = [0, 2, 1, 3, 3, 5, 4, 6];   // pistonların notayı kaç yarım ses kalınlaştırdığı
const SHOW = .44, REST = .16, STEP = 60 / 104 / 2, PATIENCE = 9;
// Eşlik: her ölçüde bir akor (Do, La minör, Fa, Sol). Serbest notaların hepsi bu akorların üstüne oturur.
const CHORDS = [[48, 60, 64], [45, 60, 64], [41, 60, 65], [43, 59, 62]], BASS = [0, null, null, 7, 0, null, 7, null], BEAT = ['kick', 'hat', 'snare', 'hat', 'kick', 'hat', 'snare', 'hat'], MARCH = ['kick', 'snare', 'hat', 'snare', 'kick', 'snare', 'hat', 'snare'];   // saksafonda caz, trompette ve kemanda marş

Object.assign(Game.prototype, {
  windState() { return this.wind_ ||= { was: [], ids: [null, null], fresh: [0, 0], mute: [], key: '', since: 0, set: null, base: null, song: 0, i: 0, wrong: 0, won: -9, map: null, phase: 'rest', wait: 1, line: [], at: 0, miss: 0, best: 0, idle: 0, clock: 0, queued: -1, step: 0, left: 0, strum: null, band: null, glow: null, out: -1 }; },
  windNotes() {
    const id = this.mode?.id; if (this.id === 'violin') return BOW_NOTES; if (this.id === 'trumpet') return id === 'grup' ? HORN_BAND : HORN;
    return id === 'gercek' ? [71, 69, 67, 65, 64, 62] : id === 'ogren' ? LEARN[this.wind_?.song || 0][1] : FREE;
  },
  windSongs() { return this.id === 'violin' ? BOW_SONGS : this.id === 'guitar' ? STRUM_SONGS : this.id === 'trumpet' ? HORN_LEARN : LEARN.map(l => l[0]); },
  windList(Q = this.windState()) { const L = SONGS[this.windSongs()[Q.song]].notes.filter(n => n.m != null); return this.id === 'violin' ? L.map(n => n.m < 60 ? { ...n, m: n.m + 12 } : n) : L; },
  // Şimdi basılması beklenen tuş; yoksa null.
  windWant(Q = this.windState()) { const id = this.mode?.id; return id === 'ogren' ? this.windNotes().indexOf(this.windList(Q)[Q.i].m) : id === 'yanki' && Q.phase === 'play' && Q.miss ? Q.line[Q.at] : null; },
  sax(dt, hands) {
    if (this.touch) return this.saxTouch(dt);
    if (this.tourOn() && (!this.tour_ || this.tour_.phase === 'harita')) { this.held = null; return this.tourStep(dt, none(), hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap }))); }
    const g = this.grip(hands, dt, 'y'), raw = [...g.press.slice(0, 3), ...g.press.slice(4, 7)];
    let p = this.windFresh(raw, [g.up, g.low], dt);
    // Gerçek düzende birkaç parmak birlikte iner. Hepsi yerleşmeden nota değişmez, yoksa aradaki sesler de duyulur.
    if (this.mode.id === 'gercek') p = this.windSettle(p, SETTLE, dt);
    if (this.tourOn()) return this.tourStep(dt, p, []);
    this.windPlay(p, dt, hands.length > 1);
  },
  // Yeni bulunan elin zaten kapalı duran parmağı basmış sayılmaz; açılıp yeniden kapanınca çalar. Her elin üç tuşu vardır.
  windFresh(raw, hs, dt) {
    const Q = this.windState(); hs.forEach((h, s) => { const id = h?.id ?? null; if (id !== Q.ids[s]) { Q.ids[s] = id; Q.fresh[s] = .25; } else Q.fresh[s] = Math.max(0, Q.fresh[s] - dt); });
    const p = raw.map((v, i) => { if (!v) Q.mute[i] = false; else if (Q.fresh[i / 3 | 0] > 0 && !Q.raw?.[i]) Q.mute[i] = true; return v && !Q.mute[i]; }); Q.raw = p; return p;
  },
  windSettle(p, wait, dt) { const Q = this.windState(), k = p.map(Number).join(''); if (k !== Q.key) { Q.key = k; Q.since = 0; } else Q.since += dt; if (Q.since >= wait || !Q.set) Q.set = p; return Q.set; },

  // ---- trompet: soldaki el pistonlarda. Boru yukarı kalkınca ses incelir.
  trumpet(dt, hands) {
    if (this.tourOn() && this.hornMap(dt, this.touch ? (this.pts || []).map(p => ({ x: p.x, y: p.y, tap: p.hit })) : hands.filter(h => !h.lost).map(h => ({ ...h.l[8], tap: h.tap })))) { this.held = null; this.padsOn = null; return; }
    if (this.touch) return this.trumpetTouch(dt);
    const Q = this.windState(), g = this.grip(hands, dt, 'x'), id = this.mode.id, tilt = Math.atan2(g.A.y - g.B.y, g.B.x - g.A.x) * 180 / Math.PI, h = this.high ? 14 : 24; this.high = tilt > h;
    const lead = id === 'ogren' || id === 'yanki', p = this.windFresh(g.press.slice(0, 3), [g.up], dt), v = this.mode.song ? p : this.windSettle(p, lead ? CHORD : SETTLE, dt), code = c => c.reduce((s, on, i) => s + (on ? 1 << i : 0), 0);
    if (this.tourOn()) { this.valves = p; return this.hornTour(dt, p); }
    if (this.mode.song) { this.valves = null; return this.windPlay(p, dt, hands.length > 1); }
    if (id === 'gercek') { this.valves = null; const blown = g.press.slice(4).filter(Boolean).length > 1; return this.windPlay(v, dt, hands.length > 1, () => blown ? (this.high ? 72 : 67) - DROP[code(v)] : null); }
    // Parmaklar hep birlikte kalkmaz: pistonlardan bir bölümünün bırakılması yeni nota sayılmaz, yeni bir piston inmelidir.
    let c = code(v); if (lead) { if (Q.base == null || c & ~Q.base || !c) Q.base = c; else if (c !== Q.base) c = 0; } let k = c ? VALVES.indexOf(c) : -1; if (this.high && k === 0) k = 7; Q.lift = this.high && k > 0 && k < 7;
    this.windPlay(one(k, 8), dt, hands.length > 1); const now = this.keysOn.indexOf(true); this.valves = now < 0 ? v : [0, 1, 2].map(i => !!(VALVES[now] & 1 << i));
  },
  trumpetHeld(x) { const g = this.held; return this.drawHeld(x, 'trumpet', this.kind.id, this.valves || this.keysOn || [], 9.5, (s, k) => s.pin(s.rig.a, g.A, Math.atan2(g.B.y - g.A.y, g.B.x - g.A.x), k, g.yaw, g.pitch)); },
  trumpetDraw(x, dt) {
    if (this.tourOn()) return this.tourDraw(x, dt); const s = this.trumpetHeld(x); this.windDraw(x, dt, s); this.windShow(x, s);
  },

  // p: basılı tuşlar, ready: oyuncu hazır mı (kamerada iki el görünüyor mu).
  windPlay(p, dt, ready = true, real = fingering) {
    const Q = this.windState(), id = this.mode.id, hits = p.flatMap((v, i) => v && !Q.was[i] ? [i] : []); Q.was = p; let out = p;
    if (id === 'ogren') out = this.windLearn(p, hits, Q); else if (id === 'yanki') out = this.windEcho(p, hits, dt, ready, Q); else if (id === 'grup') this.windBand(dt, Q);
    const at = this.tune?.i; const up = Q.lift ? 12 : 0; this.blow(out, dt, SHIFT[this.kind.id] || 0, real, this.windNotes().map(m => m + up));
    // Ezgi sürümünde her ölçünün akorunu gitar çalar.
    const S = this.tune; if (this.mode.song && S && S.i !== at) { const bar = S.list[S.i - 1].at / S.s.bar | 0; if (bar !== S.barAt || S.i === 1) { S.barAt = bar; this.windChord(S.s.acc[bar]); } }
  },
  // up: çalgı ezgiyi kaç yarım ses yukarıdan çalıyorsa akor da o kadar kayar.
  windChord(c, up = 0) { if (c && c !== '-') try { chordNotes(c).forEach((k, i) => this.sound?.wire('akustik', k - 12 + up, .2, i * .012)); } catch (e) { console.warn(e); } },
  windLearn(p, hits, Q) {
    const want = this.windWant(Q); if (Q.map && !p[Q.map.from]) Q.map = null;
    if (hits.length) {
      const help = !this.touch && Q.wrong >= HELP;
      if (hits.includes(want) || help) {
        if (!hits.includes(want)) Q.map = { from: hits[0], to: want };
        Q.wrong = 0; const list = this.windList(Q), s = SONGS[this.windSongs()[Q.song]], bar = list[Q.i].at / s.bar | 0; if (bar !== Q.bar) { Q.bar = bar; this.windChord(s.acc[bar], this.id === 'violin' ? UP : 0); }
        if (++Q.i === list.length) { Q.next = true; Q.won = this.clock; this.party = 6; this.endAt = this.clock; this.say('cheer'); Q.i = list.length - 1; }
      } else Q.wrong++;
    }
    // Son nota bırakılınca sıradaki ezgi gelir; basılı tuşun sesi değişmesin diye daha önce değil.
    if (Q.next && !p.some(Boolean)) { Q.next = false; Q.song = (Q.song + 1) % this.windSongs().length; Q.i = 0; Q.bar = null; Q.wrong = 0; }
    if (!Q.map) return p; const out = [...p]; out[Q.map.from] = false; out[Q.map.to] = true; return out;
  },
  // Sıradaki tuş bir öncekiyle aynı olmaz. İlk üç nota kolay tuşlardadır: saksafonda üstteki el, trompette tek piston.
  windGrow(Q) { const last = Q.line.at(-1), most = this.id === 'violin' ? this.touch ? 5 : 4 : this.id === 'guitar' ? FRETS.length : this.id === 'trumpet' && this.touch ? 8 : 6, from = Array.from({ length: Q.line.length < 3 ? 3 : most }, (_, i) => i).filter(i => i !== last); Q.line.push(from[Math.random() * from.length | 0]); },
  windTell(Q, wait) { Object.assign(Q, { phase: 'rest', wait, at: 0, idle: 0 }); },
  windEcho(p, hits, dt, ready, Q) {
    while (Q.line.length < 2) this.windGrow(Q);
    // Robotun sırası gelmeden çalan çocuk da ses duyar; robot onu bekler.
    if (Q.phase === 'rest') { if (p.some(Boolean)) Q.wait = Math.max(Q.wait, .9); else if (ready && (Q.wait -= dt) <= 0) { Q.phase = 'tell'; Q.wait = 0; } return p; }
    if (Q.phase === 'tell' && this.touch && hits.length) { this.windTell(Q, .9); return p; }
    if (Q.phase === 'tell') { Q.wait += dt; Q.at = Q.wait / (SHOW + REST) | 0; if (Q.at >= Q.line.length) { Object.assign(Q, { phase: 'play', at: 0, idle: 0 }); return none(p.length); } return Q.wait % (SHOW + REST) < SHOW ? one(Q.line[Q.at], p.length) : none(p.length); }
    // Tuş basılı kaldıkça ses sürsün diye bir sonraki ezgi ancak bütün parmaklar kalkınca başlar.
    if (Q.phase === 'good') { if (!p.some(Boolean)) this.windTell(Q, .9); return p; }
    if (Q.phase === 'bad') { if (!p.some(Boolean)) this.windTell(Q, .9); return p; }
    if (!hits.length) { if ((Q.idle += dt) > PATIENCE) this.windTell(Q, .3); return p; }
    Q.idle = 0; if (!hits.includes(Q.line[Q.at])) { Q.phase = 'bad'; Q.sad = this.clock; this.say('miss', .5); if (++Q.miss > 2 && Q.line.length > 2) { Q.line.pop(); Q.miss = 1; } return p; }
    if (++Q.at === Q.line.length) { const n = Q.line.length; if (n > Q.best) Q.best = n; Q.phase = 'good'; Q.won = this.clock; Q.miss = 0; this.say(n % 3 ? 'star' : 'level'); this.confetti(); if (n >= LONGEST) { Q.line = []; this.party = 6; this.endAt = this.clock; while (Q.line.length < 2) this.windGrow(Q); } else this.windGrow(Q); }
    return p;
  },
  // Eşlik kare hızına bağlı kalmasın diye her sekizlik 0,12 saniye önceden sıraya konur.
  windBand(dt, Q) {
    Q.clock += dt; const next = Math.ceil(Q.clock / STEP); if (Q.queued < next - 2) Q.queued = next - 2;   // uzun duraklamadan sonra geride kalan notalar çalınmaz
    while ((Q.queued + 1) * STEP < Q.clock + .12) {
      const i = ++Q.queued, k = i % 8, march = this.id !== 'sax', d = (march ? MARCH : BEAT)[k], wait = Math.max(0, i * STEP - Q.clock) + (k % 2 && !march ? STEP * .2 : 0), [root, a, b] = CHORDS[(i / 8 | 0) % 4];
      try { this.sound?.drum(d, d === 'hat' ? .22 : march && d === 'snare' ? .2 : .4, 'rock', wait); if (BASS[k] != null) this.sound?.note(hz(root + BASS[k]), .5, .5, wait); if (march ? k % 4 === 2 : k === 2 || k === 5) for (const m of [a, b]) this.sound?.note(hz(m), .15, .5, wait, 'marimba'); } catch (e) { console.warn(e); }
    }
    Q.step = Math.floor(Q.clock / STEP) % 32;
  },
  saxDraw(x, dt) {
    if (this.tourOn()) return this.tourDraw(x, dt);
    const s = this.drawHeld(x, 'sax', this.kind.id, this.keysOn || [], 9); this.windDraw(x, dt, s); this.windShow(x, s);
  },
  windShow(x, s) {
    const id = this.mode?.id;
    if (id === 'ogren' || id === 'yanki' || id === 'grup') { const want = this.windWant(); if (want != null && s && this.clock - this.wind_.won > .4) this.windPoint(x, s, want); this.windRow(x); }
  },
  // Basılacak tuşu, tuşun üstünde ve onu basacak parmağın ucunda gösterir.
  windPoint(x, s, k) {
    const { U, clock } = this, z = .5 + .5 * Math.sin(clock * 7), horn = this.id === 'trumpet', c = COLORS[k % 6], ring = (p, r) => { for (const [q, w] of [[INK, .018], ['#fff', .011], [c, .006]]) { x.strokeStyle = q; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, r * (1.15 + .18 * z), 0, TAU); x.stroke(); } };
    // Saksafonda tek tuş, trompette bir ile üç arası piston.
    for (const i of horn ? [0, 1, 2].filter(i => VALVES[k] & 1 << i) : [k]) {
      ring(s.spot(s.rig.keys[i].home), U * .024); const h = this.touch ? null : horn || i < 3 ? this.held.up : this.held.low; if (!h) continue;
      const p = h.l[[8, 12, 16][i % 3]], y = p.y - h.hs * (.32 + .1 * z), a = U * .022; ring(p, h.hs * .15); x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.moveTo(p.x - a, y - a); x.lineTo(p.x + a, y - a); x.lineTo(p.x, y + a * .6); x.closePath(); x.stroke(); x.fill();
    }
    if (this.touch) { const p = this.touchKeys()[k]; ring(p, p.r); }
  },
  // Üstteki şerit: robot ve sıradaki notalar, tuşların rengiyle.
  windRow(x) {
    const { U, W, H, clock } = this, Q = this.windState(), id = this.mode.id, h = U * .12, w = Math.min(W * (H > W ? .7 : .5), U * .85), mid = this.windMid(w), X = mid - w / 2 + h * .45, y = H > W ? H * .2 : H * .135, happy = clock - Q.won < 1.6, sad = Q.sad != null && clock - Q.sad < 1.4, read = W > H || clock > 4;   // dik ekranda ilk saniyelerde bu satırda oyunun tarifi durur
    x.save(); x.fillStyle = '#0d0a16c8'; x.strokeStyle = happy ? '#7dff9b' : '#ffffff50'; x.lineWidth = U * .005; x.beginPath(); x.roundRect(X, y - h / 2, w, h, U * .03); x.fill(); x.stroke();
    const beat = id === 'grup' ? Math.abs(Math.sin(Q.clock / STEP / 2 * Math.PI)) : happy ? Math.abs(Math.sin(clock * 9)) : Q.phase === 'tell' && id === 'yanki' ? Math.abs(Math.sin(clock * 6)) * .5 : 0, r = h * 1.35;
    const valves = this.id === 'trumpet' && !this.touch, disc = (cx, k, big, on = 1) => { const q = h * (big ? .34 : .25); x.globalAlpha = on; x.fillStyle = k == null ? '#ffffff38' : COLORS[k % 6]; x.strokeStyle = big ? '#fff' : INK; x.lineWidth = U * (big ? .007 : .004); x.beginPath(); x.arc(cx, y, q, 0, TAU); x.fill(); x.stroke();
      // Trompette hangi pistonlara basılacağını dairenin içindeki üç nokta gösterir.
      if (valves && k != null) for (let i = 0; i < 3; i++) { x.fillStyle = VALVES[k] & 1 << i ? '#fff' : '#1c143080'; x.beginPath(); x.arc(cx + (i - 1) * q * .56, y, q * .22, 0, TAU); x.fill(); } x.globalAlpha = 1; };
    const x0 = X + h * .75, span = w - h * .95; x.beginPath(); x.rect(x0 - h * .1, y - h, span + h * .2, h * 2); x.save(); x.clip();
    if (id === 'ogren') { const chords = this.id === 'guitar', L = chords ? this.strumList(Q) : this.windList(Q), N = chords ? [] : this.windNotes(), c = span / 7, from = Math.max(0, Q.i - 1); Q.sc = (Q.sc ?? from) + (from - (Q.sc ?? from)) * .2; if (Math.abs(from - Q.sc) > 3) Q.sc = from; L.forEach((n, i) => { const cx = x0 + (i - Q.sc + .5) * c; if (cx < x0 - c || cx > x0 + span + c) return; const k = chords ? n.k : N.indexOf(n.m); disc(cx, k, i === Q.i && !Q.next, i < Q.i ? .35 : 1); if (i === Q.i && !Q.next && !valves) this.label(x, chords ? chordName(FRETS[k]) : this.id !== 'violin' ? noteName(n.m) : this.touch ? noteName(n.m + UP) : String(k), cx, y, h * .3); }); }
    else if (id === 'yanki') { const n = Q.line.length, c = Math.min(span / n, h * .85); Q.line.forEach((k, i) => { const now = i === Q.at && (Q.phase === 'tell' || Q.phase === 'play'), seen = Q.phase === 'tell' ? i <= Q.at : Q.phase === 'play' && i < Q.at; disc(x0 + span / 2 + (i - (n - 1) / 2) * c, seen ? k : null, now); }); }
    else for (let i = 0; i < 4; i++) disc(x0 + span * (i + .5) / 4, (Q.step / 8 | 0) === i ? Q.band : null, (Q.step / 8 | 0) === i, (Q.step / 8 | 0) === i ? .6 + .4 * beat : .7);
    x.restore(); x.drawImage(sprite(sad ? 'robot-uzgun' : happy || id === 'grup' ? 'robot-sevinc' : 'robot-merhaba'), X - r * .62, y - r * .55 - beat * h * .14, r, r);
    if (id === 'yanki') { if (Q.best) this.label(x, `★ ${Q.best}`, X + w - h * .45, y + h * .85, U * .042, '#ffcb2e'); const t = Q.phase === 'play' ? T.turn : Q.phase === 'good' ? '' : T.echoWords[0]; if (t && read && !this.askWind()) this.label(x, t, mid, y + h * .85, U * .045, Q.phase === 'play' ? '#7dff9b' : '#ffcb2e'); }
    if (id === 'ogren' && read) this.label(x, clock - Q.won < 3 ? T.tuneDone : T.songs[this.windSongs()[Q.song]], mid, y + h * .85, U * .042, clock - Q.won < 3 ? '#7dff9b' : '#fff');
    x.restore();
  },
  // Yatay ekranda şerit sağ üstteki düğmelerin altına girmez.
  windMid(w) { const { U, W, H } = this; return W > H ? Math.min(W / 2, W - U * .8 - w / 2) : W / 2; },
  askWind() { return !this.touch && (this.held?.hands?.length || 0) < 2; },
});
