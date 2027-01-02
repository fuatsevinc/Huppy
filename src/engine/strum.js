// Hava gitarının kuralları ve sürümleri. Çalgının tutulması ve sesi music.js, ortak şerit ve yankı kuralı wind.js içindedir.
// Akorla şarkı: parlayan akora vurdukça robot şarkının ezgisini sürdürür. Yankı: robotun çaldığı akorlar tekrar edilir. Grupla: grup, çocuğun son çaldığı akora uyar.
import { Game } from './games.js';
import { CHORDS, COLORS, GUITAR, SONGS, notesOf } from './music.js';
import { HELP } from './wind.js';
const TAU = Math.PI * 2, INK = '#1c1430', hz = m => 440 * 2 ** ((m - 69) / 12), COUNT = CHORDS.length;
// Yalnızca saptaki beş akorla çalınabilen ezgiler. EARLY: bir bölümün bitmesine bu kadar kala gelen vuruş da sayılır.
export const STRUM_SONGS = ['yildiz', 'nese', 'jacques', 'saints'], EARLY = .35, SLOWEST = 104;
const STEP = 60 / 100 / 2, BASS = [0, null, null, 7, 0, null, 7, null], BEAT = ['kick', 'hat', 'snare', 'hat', 'kick', 'kick', 'snare', 'hat'];

// Şarkı ikişer vuruşluk bölümlere ayrılır: her bölüm bir akor ve onun üstüne gelen notalardır. Notasız bölüm öncekine eklenir.
export const slots = id => {
  const s = SONGS[id], beat = 60 / Math.min(s.bpm, SLOWEST), out = [];
  for (let at = 0; at < s.end; at += 2) {
    const notes = s.notes.filter(n => n.m != null && n.at >= at && n.at < at + 2).map(n => ({ m: n.m, wait: (n.at - at) * beat, d: n.d * beat })), k = CHORDS.indexOf(s.acc[at / s.bar | 0]);
    if (notes.length) out.push({ k, notes, long: 2 * beat }); else out.at(-1).long += 2 * beat;
  }
  return out;
};
const cache = {};

Object.assign(Game.prototype, {
  strumList(Q = this.windState()) { const id = STRUM_SONGS[Q.song]; return cache[id] ||= slots(id); },
  strumWant(Q = this.windState()) { const id = this.mode.id; return id === 'ogren' ? Q.next || Q.left > EARLY ? null : this.strumList(Q)[Q.i].k : id === 'yanki' && Q.phase === 'play' && Q.miss ? Q.line[Q.at] : null; },
  // Her karede bir kez, vuruştan sonra çalışır. ready: kamerada iki el görünüyor mu.
  strumTick(dt, ready = true) {
    const Q = this.windState(), id = this.mode.id, hit = Q.strum; Q.strum = null; Q.left = Math.max(0, Q.left - dt);
    if (id === 'ogren') this.strumLearn(hit, Q); else if (id === 'grup') { if (hit) { this.strumChord(hit.k, hit, Q); Q.band = hit.k; } this.strumBand(dt, Q); }
    else if (id === 'yanki') {
      const out = this.windEcho(Array.from({ length: COUNT }, (_, i) => i === hit?.k), hit ? [hit.k] : [], dt, ready, Q).indexOf(true);
      if (out >= 0 && (hit || out !== Q.out)) this.strumChord(out, hit?.k === out ? hit : { vol: .6, dir: 1 }, Q); Q.out = out;
    }
  },
  strumChord(k, { vol, dir }, Q) { Q.glow = { k, at: this.clock }; this.strike(notesOf(CHORDS[k], this.kind.id), vol, dir, null, 0, k); },
  strumLearn(hit, Q) {
    if (Q.next && Q.left <= 0) Object.assign(Q, { next: false, song: (Q.song + 1) % STRUM_SONGS.length, i: 0, wrong: 0 });
    if (!hit) return; const list = this.strumList(Q), want = this.strumWant(Q);
    // Robot ezgiyi sürdürürken gelen vuruş duyulur ama şarkıyı ileri atlatmaz.
    if (want == null) { this.strumChord(hit.k, hit, Q); return; }
    if (hit.k !== want && (this.touch || Q.wrong < HELP)) { Q.wrong++; this.strumChord(hit.k, hit, Q); return; }
    this.strumChord(want, hit, Q); Q.wrong = 0; const s = list[Q.i];
    try { for (const n of s.notes) this.sound?.note(hz(n.m + 12), .5, Math.max(.6, n.d * 1.3), Q.left + n.wait); } catch (e) { console.warn(e); }
    Q.left += s.long; if (++Q.i === list.length) { Q.next = true; Q.i = list.length - 1; Q.won = this.clock; this.party = 6; this.endAt = this.clock; this.say('cheer'); }
  },
  // İlk vuruşa kadar yalnızca davul çalar; sonra bas ve marimba, çocuğun akorunu izler.
  strumBand(dt, Q) {
    Q.clock += dt; const next = Math.ceil(Q.clock / STEP); if (Q.queued < next - 2) Q.queued = next - 2;   // uzun duraklamadan sonra geride kalan vuruşlar çalınmaz
    while ((Q.queued + 1) * STEP < Q.clock + .12) {
      const i = ++Q.queued, k = i % 8, wait = Math.max(0, i * STEP - Q.clock), v = Q.band == null ? null : notesOf(CHORDS[Q.band], 'akustik');
      try { this.sound?.drum(BEAT[k], BEAT[k] === 'hat' ? .2 : .4, 'rock', wait); if (v && BASS[k] != null) this.sound?.note(hz(v[0] + BASS[k]), .5, .5, wait); if (v && k % 4 === 2) for (const m of v.slice(3)) this.sound?.note(hz(m), .12, .5, wait, 'marimba'); } catch (e) { console.warn(e); }
    }
    Q.step = Math.floor(Q.clock / STEP) % 32;
  },
  // Saptaki akor noktasının yeri.
  chordSpot(i) { const g = this.held, L = GUITAR[this.kind.id], { U } = this, c = Math.cos(g.angle || 0), q = Math.sin(g.angle || 0), d = (L.near + (L.far - L.near) * (i + .5) / this.frets()) * g.size / 9.5; return { x: g.B.x - c * d + q * U * .085, y: g.B.y - q * d - c * U * .085, r: U * .042 }; },
  strumShow(x) {
    const id = this.mode.id; if (id !== 'ogren' && id !== 'yanki' && id !== 'grup') return;
    const { U, clock } = this, Q = this.windState(), want = this.strumWant(Q), ring = (k, grow) => { const p = this.touch ? this.touchKeys()[k] : this.chordSpot(k); for (const [c, w] of [[INK, .02], ['#fff', .013], [COLORS[k], .006]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, p.r * grow, 0, TAU); x.stroke(); } return p; };
    if (this.held && (this.touch || !this.askWind())) {
      if (Q.glow && clock - Q.glow.at < .4) ring(Q.glow.k, 1.05 + (clock - Q.glow.at) * .9);
      if (want != null && clock - Q.won > .4) { const z = .5 + .5 * Math.sin(clock * 7), p = ring(want, 1.12 + .16 * z); if (!this.touch) { const a = U * .024, y = p.y - p.r * 1.5 - a * (.6 + z * .6); x.fillStyle = COLORS[want]; x.strokeStyle = INK; x.lineWidth = U * .006; x.beginPath(); x.moveTo(p.x - a, y - a); x.lineTo(p.x + a, y - a); x.lineTo(p.x, y + a * .6); x.closePath(); x.stroke(); x.fill(); } }
    }
    this.windRow(x);
  },
});
