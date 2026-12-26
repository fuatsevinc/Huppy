// Saksafonun kuralları ve sürümleri. Çalgının tutulması, sesi ve üflemelilerin ortak kuralı music.js içindedir.
// Renkli tuşlar: sıradaki tuş parlar, çocuk doğru tuşlarla ezgiyi öğrenir. Yankı: robot kısa bir ezgi çalar, çocuk tekrar eder. Grupla: bas, marimba ve davul eşlik eder.
import { Game, sprite } from './games.js';
import { T } from '../i18n/oyun.js';
import { COLORS, FREE, SHIFT, SONGS, chordNotes, fingering, noteName } from './music.js';
const TAU = Math.PI * 2, INK = '#1c1430', none = () => Array(6).fill(false), one = k => none().map((_, i) => i === k), hz = m => 440 * 2 ** ((m - 69) / 12);
// Öğrenilen ezgiler ve altı tuşun notaları, üstten alta incelen sesten kalına.
export const LEARN = [['yildiz', [69, 67, 65, 64, 62, 60]], ['nese', [67, 65, 64, 62, 60, 55]], ['jingle', [69, 67, 65, 64, 62, 60]]];
export const SETTLE = .07, HELP = 3, LONGEST = 10;   // gerçek düzende tuşların yerleşme payı; bu kadar yanlıştan sonra kamerada her parmak kabul edilir; en uzun yankı
const SHOW = .44, REST = .16, STEP = 60 / 104 / 2, PATIENCE = 9;
// Eşlik: her ölçüde bir akor (Do, La minör, Fa, Sol). Serbest notaların hepsi bu akorların üstüne oturur.
const CHORDS = [[48, 60, 64], [45, 60, 64], [41, 60, 65], [43, 59, 62]], BASS = [0, null, null, 7, 0, null, 7, null], BEAT = ['kick', 'hat', 'snare', 'hat', 'kick', 'hat', 'snare', 'hat'];

Object.assign(Game.prototype, {
  saxState() { return this.saxo_ ||= { was: none(), ids: [null, null], fresh: [0, 0], mute: none(), key: '', since: 0, set: none(), song: 0, i: 0, wrong: 0, won: -9, map: null, phase: 'rest', wait: 1, line: [], at: 0, miss: 0, best: 0, idle: 0, clock: 0, queued: -1, step: 0 }; },
  // Tuşların notaları (çalgının sesi kadar kaydırılmadan).
  saxNotes() { return this.mode?.id === 'gercek' ? [71, 69, 67, 65, 64, 62] : this.mode?.id === 'ogren' ? LEARN[this.saxo_?.song || 0][1] : FREE; },
  saxList(Q = this.saxState()) { return SONGS[LEARN[Q.song][0]].notes.filter(n => n.m != null); },
  // Şimdi basılması beklenen tuş; yoksa null.
  saxWant(Q = this.saxState()) { const id = this.mode?.id; return id === 'ogren' ? this.saxNotes().indexOf(this.saxList(Q)[Q.i].m) : id === 'yanki' && Q.phase === 'play' && Q.miss ? Q.line[Q.at] : null; },
  sax(dt, hands) {
    if (this.touch) return this.saxTouch(dt);
    const Q = this.saxState(), g = this.grip(hands, dt, 'y'), raw = [...g.press.slice(0, 3), ...g.press.slice(4, 7)];
    // Yeni bulunan elin zaten kapalı duran parmağı basmış sayılmaz; açılıp yeniden kapanınca çalar.
    [g.up, g.low].forEach((h, s) => { const id = h?.id ?? null; if (id !== Q.ids[s]) { Q.ids[s] = id; Q.fresh[s] = .25; } else Q.fresh[s] = Math.max(0, Q.fresh[s] - dt); });
    let p = raw.map((v, i) => { if (!v) Q.mute[i] = false; else if (Q.fresh[i / 3 | 0] > 0 && !Q.was[i]) Q.mute[i] = true; return v && !Q.mute[i]; });
    // Gerçek düzende birkaç parmak birlikte iner. Hepsi yerleşmeden nota değişmez, yoksa aradaki sesler de duyulur.
    if (this.mode.id === 'gercek') { const k = p.map(Number).join(''); if (k !== Q.key) { Q.key = k; Q.since = 0; } else Q.since += dt; if (Q.since >= SETTLE) Q.set = p; p = Q.set; }
    this.saxPlay(p, dt, hands.length > 1);
  },
  // p: basılı tuşlar, ready: oyuncu hazır mı (kamerada iki el görünüyor mu).
  saxPlay(p, dt, ready = true) {
    const Q = this.saxState(), id = this.mode.id, hits = p.flatMap((v, i) => v && !Q.was[i] ? [i] : []); Q.was = p; let out = p;
    if (id === 'ogren') out = this.saxLearn(p, hits, Q); else if (id === 'yanki') out = this.saxEcho(p, hits, dt, ready, Q); else if (id === 'grup') this.saxBand(dt, Q);
    const at = this.tune?.i; this.blow(out, dt, SHIFT[this.kind.id], fingering, this.saxNotes());
    // Ezgi sürümünde her ölçünün akorunu gitar çalar.
    const S = this.tune; if (this.mode.song && S && S.i !== at) { const bar = S.list[S.i - 1].at / S.s.bar | 0; if (bar !== S.barAt || S.i === 1) { S.barAt = bar; this.saxChord(S.s.acc[bar]); } }
  },
  saxChord(c) { if (c && c !== '-') try { chordNotes(c).forEach((k, i) => this.sound?.wire('akustik', k - 12, .2, i * .012)); } catch (e) { console.warn(e); } },
  saxLearn(p, hits, Q) {
    const want = this.saxWant(Q); if (Q.map && !p[Q.map.from]) Q.map = null;
    if (hits.length) {
      const help = !this.touch && Q.wrong >= HELP;
      if (hits.includes(want) || help) {
        if (!hits.includes(want)) Q.map = { from: hits[0], to: want };
        Q.wrong = 0; const list = this.saxList(Q), s = SONGS[LEARN[Q.song][0]], bar = list[Q.i].at / s.bar | 0; if (bar !== Q.bar) { Q.bar = bar; this.saxChord(s.acc[bar]); }
        if (++Q.i === list.length) { Q.next = true; Q.won = this.clock; this.party = 6; this.endAt = this.clock; this.say('cheer'); Q.i = list.length - 1; }
      } else Q.wrong++;
    }
    // Son nota bırakılınca sıradaki ezgi gelir; basılı tuşun sesi değişmesin diye daha önce değil.
    if (Q.next && !p.some(Boolean)) { Q.next = false; Q.song = (Q.song + 1) % LEARN.length; Q.i = 0; Q.bar = null; Q.wrong = 0; }
    if (!Q.map) return p; const out = [...p]; out[Q.map.from] = false; out[Q.map.to] = true; return out;
  },
  // Sıradaki tuş bir öncekiyle aynı olmaz. İlk üç nota üstteki elin tuşlarındadır.
  saxGrow(Q) { const last = Q.line.at(-1), from = Array.from({ length: Q.line.length < 3 ? 3 : 6 }, (_, i) => i).filter(i => i !== last); Q.line.push(from[Math.random() * from.length | 0]); },
  saxTell(Q, wait) { Object.assign(Q, { phase: 'rest', wait, at: 0, idle: 0 }); },
  saxEcho(p, hits, dt, ready, Q) {
    while (Q.line.length < 2) this.saxGrow(Q);
    // Robotun sırası gelmeden çalan çocuk da ses duyar; robot onu bekler.
    if (Q.phase === 'rest') { if (p.some(Boolean)) Q.wait = Math.max(Q.wait, .9); else if (ready && (Q.wait -= dt) <= 0) { Q.phase = 'tell'; Q.wait = 0; } return p; }
    if (Q.phase === 'tell' && this.touch && hits.length) { this.saxTell(Q, .9); return p; }
    if (Q.phase === 'tell') { Q.wait += dt; Q.at = Q.wait / (SHOW + REST) | 0; if (Q.at >= Q.line.length) { Object.assign(Q, { phase: 'play', at: 0, idle: 0 }); return none(); } return Q.wait % (SHOW + REST) < SHOW ? one(Q.line[Q.at]) : none(); }
    // Tuş basılı kaldıkça ses sürsün diye bir sonraki ezgi ancak bütün parmaklar kalkınca başlar.
    if (Q.phase === 'good') { if (!p.some(Boolean)) this.saxTell(Q, .9); return p; }
    if (Q.phase === 'bad') { if (!p.some(Boolean)) this.saxTell(Q, .9); return p; }
    if (!hits.length) { if ((Q.idle += dt) > PATIENCE) this.saxTell(Q, .3); return p; }
    Q.idle = 0; if (!hits.includes(Q.line[Q.at])) { Q.phase = 'bad'; Q.sad = this.clock; this.say('miss', .5); if (++Q.miss > 2 && Q.line.length > 2) { Q.line.pop(); Q.miss = 1; } return p; }
    if (++Q.at === Q.line.length) { const n = Q.line.length; if (n > Q.best) Q.best = n; Q.phase = 'good'; Q.won = this.clock; Q.miss = 0; this.say(n % 3 ? 'star' : 'level'); this.confetti(); if (n >= LONGEST) { Q.line = []; this.party = 6; this.endAt = this.clock; while (Q.line.length < 2) this.saxGrow(Q); } else this.saxGrow(Q); }
    return p;
  },
  // Eşlik kare hızına bağlı kalmasın diye her sekizlik 0,12 saniye önceden sıraya konur.
  saxBand(dt, Q) {
    Q.clock += dt; const next = Math.ceil(Q.clock / STEP); if (Q.queued < next - 2) Q.queued = next - 2;   // uzun duraklamadan sonra geride kalan notalar çalınmaz
    while ((Q.queued + 1) * STEP < Q.clock + .12) {
      const i = ++Q.queued, k = i % 8, wait = Math.max(0, i * STEP - Q.clock) + (k % 2 ? STEP * .2 : 0), [root, a, b] = CHORDS[(i / 8 | 0) % 4];
      try { this.sound?.drum(BEAT[k], BEAT[k] === 'hat' ? .22 : .4, 'rock', wait); if (BASS[k] != null) this.sound?.note(hz(root + BASS[k]), .5, .5, wait); if (k === 2 || k === 5) for (const m of [a, b]) this.sound?.note(hz(m), .15, .5, wait, 'marimba'); } catch (e) { console.warn(e); }
    }
    Q.step = Math.floor(Q.clock / STEP) % 32;
  },
  saxDraw(x, dt) {
    const s = this.drawHeld(x, 'sax', this.kind.id, this.keysOn || [], 9), id = this.mode?.id; this.windDraw(x, dt, s);
    if (id === 'ogren' || id === 'yanki' || id === 'grup') { const want = this.saxWant(); if (want != null && s && this.clock - this.saxo_.won > .4) this.saxPoint(x, s, want); this.saxRow(x); }
  },
  // Basılacak tuşu, tuşun üstünde ve onu basacak parmağın ucunda gösterir.
  saxPoint(x, s, k) {
    const { U, clock } = this, z = .5 + .5 * Math.sin(clock * 7), h = this.touch ? null : k < 3 ? this.held.up : this.held.low, key = s.spot(s.rig.keys[k].home), ring = (p, r) => { for (const [c, w] of [[INK, .018], ['#fff', .011], [COLORS[k], .006]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, r * (1.15 + .18 * z), 0, TAU); x.stroke(); } };
    ring(key, U * .024); if (this.touch) { const p = this.touchKeys()[k]; ring(p, p.r); } else if (h) { const p = h.l[[8, 12, 16][k % 3]]; ring(p, h.hs * .15); x.fillStyle = COLORS[k]; x.strokeStyle = INK; x.lineWidth = U * .006; const y = p.y - h.hs * (.32 + .1 * z), a = U * .022; x.beginPath(); x.moveTo(p.x - a, y - a); x.lineTo(p.x + a, y - a); x.lineTo(p.x, y + a * .6); x.closePath(); x.stroke(); x.fill(); }
  },
  // Üstteki şerit: robot ve sıradaki notalar, tuşların rengiyle.
  saxRow(x) {
    const { U, W, H, clock } = this, Q = this.saxState(), id = this.mode.id, h = U * .12, w = Math.min(W * (H > W ? .7 : .5), U * .85), mid = this.saxMid(w), X = mid - w / 2 + h * .45, y = H > W ? H * .2 : H * .135, happy = clock - Q.won < 1.6, sad = Q.sad != null && clock - Q.sad < 1.4, read = W > H || clock > 4;   // dik ekranda ilk saniyelerde bu satırda oyunun tarifi durur
    x.save(); x.fillStyle = '#0d0a16c8'; x.strokeStyle = happy ? '#7dff9b' : '#ffffff50'; x.lineWidth = U * .005; x.beginPath(); x.roundRect(X, y - h / 2, w, h, U * .03); x.fill(); x.stroke();
    const beat = id === 'grup' ? Math.abs(Math.sin(Q.clock / STEP / 2 * Math.PI)) : happy ? Math.abs(Math.sin(clock * 9)) : Q.phase === 'tell' && id === 'yanki' ? Math.abs(Math.sin(clock * 6)) * .5 : 0, r = h * 1.35;
    const disc = (cx, k, big, on = 1) => { const q = h * (big ? .34 : .25); x.globalAlpha = on; x.fillStyle = k == null ? '#ffffff38' : COLORS[k]; x.strokeStyle = big ? '#fff' : INK; x.lineWidth = U * (big ? .007 : .004); x.beginPath(); x.arc(cx, y, q, 0, TAU); x.fill(); x.stroke(); x.globalAlpha = 1; };
    const x0 = X + h * .75, span = w - h * .95; x.beginPath(); x.rect(x0 - h * .1, y - h, span + h * .2, h * 2); x.save(); x.clip();
    if (id === 'ogren') { const L = this.saxList(Q), N = this.saxNotes(), c = span / 7, from = Math.max(0, Q.i - 1); Q.sc = (Q.sc ?? from) + (from - (Q.sc ?? from)) * .2; if (Math.abs(from - Q.sc) > 3) Q.sc = from; L.forEach((n, i) => { const cx = x0 + (i - Q.sc + .5) * c; if (cx < x0 - c || cx > x0 + span + c) return; const k = N.indexOf(n.m); disc(cx, k, i === Q.i && !Q.next, i < Q.i ? .35 : 1); if (i === Q.i && !Q.next) this.label(x, noteName(n.m), cx, y, h * .3); }); }
    else if (id === 'yanki') { const n = Q.line.length, c = Math.min(span / n, h * .85); Q.line.forEach((k, i) => { const now = i === Q.at && (Q.phase === 'tell' || Q.phase === 'play'), seen = Q.phase === 'tell' ? i <= Q.at : Q.phase === 'play' && i < Q.at; disc(x0 + span / 2 + (i - (n - 1) / 2) * c, seen ? k : null, now); }); }
    else for (let i = 0; i < 4; i++) disc(x0 + span * (i + .5) / 4, null, (Q.step / 8 | 0) === i, (Q.step / 8 | 0) === i ? .6 + .4 * beat : .7);
    x.restore(); x.drawImage(sprite(sad ? 'robot-uzgun' : happy || id === 'grup' ? 'robot-sevinc' : 'robot-merhaba'), X - r * .62, y - r * .55 - beat * h * .14, r, r);
    if (id === 'yanki') { if (Q.best) this.label(x, `★ ${Q.best}`, X + w - h * .45, y + h * .85, U * .042, '#ffcb2e'); const t = Q.phase === 'play' ? T.turn : Q.phase === 'good' ? '' : T.echoWords[0]; if (t && read && !this.askSax()) this.label(x, t, mid, y + h * .85, U * .045, Q.phase === 'play' ? '#7dff9b' : '#ffcb2e'); }
    if (id === 'ogren' && read) this.label(x, clock - Q.won < 3 ? T.tuneDone : T.songs[LEARN[Q.song][0]], mid, y + h * .85, U * .042, clock - Q.won < 3 ? '#7dff9b' : '#fff');
    x.restore();
  },
  // Yatay ekranda şerit sağ üstteki düğmelerin altına girmez.
  saxMid(w) { const { U, W, H } = this; return W > H ? Math.min(W / 2, W - U * .8 - w / 2) : W / 2; },
  askSax() { return !this.touch && (this.held?.hands?.length || 0) < 2; },
});
