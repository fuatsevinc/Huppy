// Saksafon turnesi: üç sahnede otuz konser. Notalar zamanında tuşa ulaşır, ezgiyi oyuncu çalar, robotlar eşlik eder.
// Yanlış nota oyunu bitirmez. Konser sonunda yeterince nota tutulduysa sıradaki açılır, tutulmadıysa aynı konser biraz kolaylaşarak yeniden başlar; böylece her bölüm geçilebilir.
import { T, fill } from '../i18n/oyun.js';
import { Game, sprite } from './games.js';
import { COLORS, FREE, SHIFT, chordNotes, noteName } from './music.js';
import { tourSong } from './tour-songs.js';
import { paintSide } from './fon.js';
import { PAGE, mapDraw, mapStep, star } from './trip-map.js';
const TAU = Math.PI * 2, KEY = 'saksafon-turne', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, hz = m => 440 * 2 ** ((m - 69) / 12), TONES = ['#a8325e', '#1c8fc8', '#5b4bd6'];
// k: kullanılan tuş sayısı, gap: iki nota arasında en az kaç saniye, tempo: ezginin hızının katı, rep: kaç kez çalınır, hold: bundan uzun nota basılı tutulur (saniye).
// echo ve duet: robot kaç ölçü çalar; two: çift nota, gold: altın, trap: çarpılı, trill: titreyen, wave: dalgalı gelir, ghost: yolda kaybolur, dark: geç görünür, sheet: yalnızca nota kâğıdı, accel: sonda hızın katı, solo: sonda serbest çalınan ölçü.
const L = (song, hint, k, gap, more) => ({ song, hint, k, gap, tempo: 1, rep: 1, hold: 9, ...more });
export const TOUR = [
  L('kuzu', 1, 3, .62, { tempo: .82, rep: 2 }),
  L('yildiz', 1, 4, .6, { tempo: .92 }),
  L('ay', 2, 4, .6, { hold: .85 }),
  L('kopru', 16, 6, .52, { rep: 2, tempo: .9 }),
  L('jacques', 3, 5, .5, { echo: 2, tempo: 1.05 }),
  L('ciftlik', 4, 5, .5, { two: 4, tempo: .9 }),
  L('nese', 5, 5, .5, { gold: 5 }),
  L('jingle', 6, 6, .46, { trap: 4, tempo: .82 }),
  L('sapka', 5, 6, .44, { gold: 7, two: 6, tempo: .86 }),
  L('saints', 7, 6, .44, { solo: 4, hold: .9, tempo: .92 }),
  L('kurek', 8, 6, .42, { wave: 1, rep: 3, tempo: .82 }),
  L('kus', 9, 5, .42, { trill: 6, rep: 2, tempo: .9 }),
  L('banjo', 12, 6, .38, { duet: 2, tempo: .85 }),
  L('ninni', 2, 6, .42, { hold: .6, two: 5, wave: 1 }),
  L('yesil', 10, 6, .42, { ghost: 1, hold: .9 }),
  L('cancan', 11, 6, .40, { accel: 1.35, tempo: .8 }),
  L('kugu', 3, 6, .38, { echo: 2, hold: 1.15, tempo: 1.1 }),
  L('ciftlik', 6, 6, .38, { trap: 4, gold: 6, tempo: 1.02, rep: 1 }),
  L('banjo', 9, 6, .38, { trill: 8, two: 7, wave: 1, tempo: .95 }),
  L('jingle', 7, 6, .38, { solo: 4, gold: 6, two: 6, tempo: .92 }),
  L('kral', 11, 6, .36, { accel: 1.75, rep: 5, tempo: .78 }),
  L('elise', 13, 6, .36, { dark: 1, tempo: .9 }),
  L('mavi', 15, 6, .34, { solo: 4, hold: .9 }),
  L('yildiz', 14, 6, .36, { sheet: 1, tempo: 1.15, hold: .9 }),
  L('turk', 5, 6, .33, { gold: 6, two: 8 }),
  L('bugi', 9, 6, .34, { trill: 9, two: 9, tempo: .9 }),
  L('yesil', 10, 6, .36, { ghost: 1, trap: 5, hold: .8, tempo: 1.1 }),
  L('sapka', 12, 6, .33, { duet: 2, two: 5, gold: 5, tempo: 1.02 }),
  L('mavi', 13, 6, .31, { dark: 1, accel: 1.25, trap: 6 }),
  L(['jingle', 'nese', 'bugi'], 7, 6, .31, { two: 7, gold: 6, trill: 13, trap: 9, hold: .8, solo: 4, tempo: .95 }),
];
export const PASS = [.5, .72, .9], REACH = [1.9, 1.6, 1.4];   // bir, iki ve üç yıldız; notanın tuşa varma süresi (sahneye göre)
const WIN = [.32, .27, .23], SOLO = [[0, 'C'], [1, 'Am'], [2, 'F'], [3, 'G']];
// Akışı paylaşan çalgılar. list: konserler, keys: tuş sayısı, chart: konserin notaları, slow ve loose: kamerada seyreklik ve hoşgörü, easy: kamerada yanlış ses ceza getirmez. Keman bow-tour.js içinde eklenir.
export const TOURS = { sax: { list: TOUR, key: KEY, tones: TONES, keys: 6, slow: 1.25, loose: .06, chart: tourChart } };
export const tourLoad = (key = KEY) => { try { const a = JSON.parse(localStorage.getItem(key)), n = a?.stars?.length; if (Array.isArray(a?.stars) && Array.isArray(a.pts) && a.pts.length === n && n <= TOUR.length && a.stars.every(s => s > 0 && s < 4) && a.pts.every(p => Number.isInteger(p) && p >= 0)) return a; } catch { /* kayıt yok ya da bozuk */ } return { stars: [], pts: [] }; };
const keep = (a, key = KEY) => { try { localStorage.setItem(key, JSON.stringify(a)); } catch { /* depo kapalı, turne yine oynanır */ } };

// Ezginin her sesine bir tuş: ince ses üstte. Ses sayısı tuştan çoksa ezginin inip çıkışı korunur.
export function lanesOf(notes, K) {
  const P = [...new Set(notes.map(n => n.m))].sort((a, b) => b - a); if (P.length <= K) return notes.map(n => P.indexOf(n.m)); let last = null;
  return notes.map(n => { let k = Math.round(P.indexOf(n.m) / (P.length - 1) * (K - 1)); if (last && last.m !== n.m && last.k === k) k = clamp(k + (n.m < last.m ? 1 : -1), 0, K - 1); last = { m: n.m, k }; return k; });
}
// Konserin akışı: çalınacak notalar, eşlik olayları ve solo aralığı. ease: kaçıncı yeniden deneme. slow: kamerada notalar biraz seyrekleşir.
export function tourChart(R, place, ease = 0, slow = 1) {
  const reach = REACH[place] * (1 + ease * .12), gap = R.gap * slow * (1 + ease * .18), notes = [], band = []; let at = 0; const parts = [];
  for (const id of [R.song].flat()) { const s = tourSong(id), bars = Math.round(s.end / s.bar), size = R.echo || R.duet; for (let r = 0; r < R.rep; r++) { if (!size) { parts.push({ s, a: 0, b: bars }); continue; } for (let a = 0, n = 0; a < bars; a += size, n++) { const b = Math.min(bars, a + size); if (R.echo) parts.push({ s, a, b, bot: true }, { s, a, b }); else parts.push({ s, a, b, bot: n % 2 === 1 }); } } }
  const beats = parts.reduce((n, p) => n + (p.b - p.a) * p.s.bar, 0), first = 60 / parts[0].s.bpm / R.tempo, lead = Math.max(reach + .3, first * 4); for (let i = 0; i < 4; i++) band.push({ t: lead - first * (4 - i), drum: 'hat', v: .5 }); at = lead; let done = 0, count = 0, last = -9, busy = -9;
  for (const p of parts) {
    const { s } = p, spb = 60 / s.bpm / R.tempo * (1 + ease * .04), B = (p.b - p.a) * s.bar, up = R.accel ? R.accel - 1 : 0, v0 = 1 + up * done / beats, v1 = 1 + up * (done + B) / beats, t0 = at, warp = b => s.swing && b % 1 === .5 ? b + .14 : b, time = b => { const q = warp(b); return t0 + (up ? spb * B / (v1 - v0) * Math.log(1 + (v1 - v0) / v0 * q / B) : spb * q); };
    const all = s.notes.filter(n => n.m != null), chord = n => { const i = n.at / s.bar | 0; return s.acc[i] === '-' ? s.acc.slice(i).find(c => c !== '-') : s.acc[i]; }, lane = lanesOf(all, R.k); let skip = -1;
    all.forEach((n, i) => {
      if (n.at < p.a * s.bar - .01 || n.at >= p.b * s.bar - .01) return; const b = n.at - p.a * s.bar, t = time(b), long = time(Math.min(B, b + n.d)) - t, k = lane[i];
      if (p.bot) { notes.push({ t, k, m: n.m, bot: true, d: Math.min(long * .85, 1.2), c: chord(n) }); last = t; return; }
      if (t < busy || t - last < gap * .97) { band.push({ t, soft: n.m }); return; } const c = count++, q = { t, k, m: n.m, d: 0, c: chord(n) }; last = t;
      if (R.trill && c % R.trill === R.trill - 2) { q.trill = 4; q.d = Math.min(1.5, Math.max(1, spb * 2)); busy = t + q.d + gap * .7; last = busy - gap; }
      else if (long >= R.hold) { q.d = Math.min(long - .15, 2.4); last = t + q.d * .75; }
      if (!q.trill && R.gold && c % R.gold === R.gold - 1) q.gold = true; notes.push(q);
      const other = k < R.k / 2 ? k + Math.ceil(R.k / 2) : k - Math.ceil(R.k / 2), far = clamp(other, 0, R.k - 1);
      if (!q.trill && R.two && c % R.two === 1 && far !== k) { const C = chordNotes(s.acc[n.at / s.bar | 0] === '-' ? 'C' : s.acc[n.at / s.bar | 0]).map(m => m + 12), m = C.find(m => (m - n.m) % 12) ?? C[0]; const w = { t, k: far, m, d: q.d, mate: q, second: true }; q.mate = w; notes.push(w); }
      else if (!q.trill && R.trap && c % R.trap === R.trap - 1 && far !== k) notes.push({ t, k: far, trap: true, m: n.m, d: 0, c: q.c });
    });
    for (let bar = p.a; bar < p.b; bar++) {
      const c = s.acc[bar], b0 = (bar - p.a) * s.bar, three = s.bar === 3, [r, a, f] = c === '-' ? [] : chordNotes(c); for (let h = 0; h < s.bar * 2; h++) {
        const t = time(b0 + h / 2), beat = h / 2; if (place !== 1 || h % 2 === 0) band.push({ t, drum: 'hat', v: h % 2 ? .1 : .18 }); if (h === 0) band.push({ t, drum: 'kick', v: .42, beat: 1 }); else if (three ? h === 2 || h === 4 : h === 2 || h === 6) band.push({ t, drum: 'snare', v: three ? .14 : .26, beat: 1 }); else if (!three && h === 4) band.push({ t, drum: 'kick', v: .34, beat: 1 });
        if (r == null) continue; if (h === 0) band.push({ t, bass: r - 12 }); if (!three && h === 4) band.push({ t, bass: f - 12 }); if (place === 1 ? h % 2 === 1 : three ? h === 2 || h === 4 : h === 2 || h === 6) band.push({ t, chord: [a, f, r + 12] });
      }
    }
    at = time(B); done += B;
  }
  let solo = null;
  if (R.solo) { const s = parts.at(-1).s, spb = 60 / s.bpm / R.tempo, bar = spb * 4; solo = [at, at + bar * R.solo]; for (let i = 0; i < R.solo; i++) { const [r, a, f] = chordNotes(SOLO[i % 4][1]), t = at + i * bar; for (let h = 0; h < 8; h++) { band.push({ t: t + h * spb / 2, drum: h % 2 ? 'hat' : h % 4 ? 'snare' : 'kick', v: h % 2 ? .2 : .36, beat: h % 2 ? 0 : 1 }); if (h === 2 || h === 6) band.push({ t: t + h * spb / 2, chord: [a, f, r + 12] }); } band.push({ t, bass: r - 12 }, { t: t + bar / 2, bass: f - 12 }); } at = solo[1]; }
  band.push({ t: at, drum: 'crash', v: .4 }, { t: at, bass: 36 }, { t: at, chord: [60, 64, 67] }); notes.sort((a, b) => a.t - b.t); band.sort((a, b) => a.t - b.t);
  return { notes, band, solo, end: at, reach, win: WIN[place] * (1 + ease * .12) };
}
// Çift nota tek nota sayılır; ikinci tuş puana eklenir, tek tuş da notayı kurtarır (fareyle tek tuşa basılabilir).
const main = n => !n.bot && !n.trap && !(n.mate && n.second);

Object.assign(Game.prototype, {
  tourOn() { return !!TOURS[this.id] && this.mode?.id === 'turne'; },
  tourTone(k) { return this.tourBook().tone?.(this, k) || COLORS[k]; },
  tourBook() { return TOURS[this.id] || TOURS.sax; },
  // Ortak sözler T.saxTour içindedir; çalgı kendi sözünü S.words ile verir.
  tourWord(n, v) { const w = this.tour_?.words?.[n] ?? T.saxTour[n]; return v ? fill(w, v) : w; },
  tourStart() { const B = this.tourBook(), a = tourLoad(B.key), S = this.tour_ = { key: B.key, words: B.words?.(this), save: a, page: 0, pick: null, hold: 0, ease: 0, phase: 'harita', was: [] }, n = Math.min(a.stars.length, this.tourBook().list.length - 1); S.page = n / PAGE | 0; if (!a.stars.length) this.tourDeal(0); else this.score = a.pts.reduce((p, q) => p + q, 0); return S; },
  tourDeal(n, ease = 0) {
    const S = this.tour_, R = this.tourBook().list[n], place = n / PAGE | 0, B = this.tourBook(), C = B.chart(R, place, ease, this.touch ? 1 : B.slow);
    Object.assign(S, { n, R, C, place, ease, phase: 'cal', t: 0, band: 0, combo: 0, top: 0, pts: 0, sour: 0, stray: 0, play: null, solo: 0, soloAt: -9, beat: 0, said: null, glow: Array(this.tourBook().keys).fill(-9), end: 0, robot: null, bob: 0, base: S.save.pts.reduce((a, p, i) => a + (i === n ? 0 : p), 0), list: C.notes.filter(main), names: [] });
    // Tuşların adı yalnızca her tuş tek bir ses çalıyorsa yazılır.
    for (let i = 0; i < R.k; i++) { const P = [...new Set(C.notes.filter(q => q.k === i && !q.trap && !q.second).map(q => q.m))]; S.names[i] = P.length === 1 ? noteName(P[0] + (SHIFT[this.kind?.id] || 0)) : P.length ? null : ''; } if (S.names.includes(null)) S.names = []; if (C.names) S.names = C.names; this.score = S.base;
  },
  // Boşa basılan birkaç tuş sayılmaz; durmadan her tuşa basmak payı düşürür.
  tourShare() { const S = this.tour_, n = S.list.length, got = S.list.reduce((a, q) => a + (q.q || 0), 0); return n ? clamp((got - S.sour * .35 - Math.max(0, S.stray - n * .6) * .25) / n, 0, 1) : 0; },
  tourPay(n, k) { const S = this.tour_; S.pts += n; this.score = S.base + S.pts; if (k != null) S.glow[k] = this.clock; },
  tourSay(i, c) { this.tour_.said = { i, c, at: this.clock }; },
  // p: basılı altı tuş, pts: haritada seçen parmaklar.
  tourStep(dt, p, pts) {
    const S = this.tour_ || this.tourStart(), snd = this.sound, play = f => { try { f(); } catch (e) { console.warn(e); } };
    if (S.phase === 'harita') { const n = mapStep(this, S, dt, pts, S.save.stars.length + 1 > this.tourBook().list.length ? this.tourBook().list.length : S.save.stars.length + 1, this.tourBook().list.length); S.was = p; if (n != null) { S.was = Array(this.tourBook().keys).fill(true); this.tourDeal(n); } return; }
    const hits = p.flatMap((v, i) => v && !S.was[i] ? [i] : []); S.was = [...p]; this.keysOn = p; S.bob += dt;
    if (S.phase === 'son') { S.end += dt; this.tourVoice(p, play); if (S.end > 3.6 || S.end > 1.3 && hits.length) { if (!S.won) this.tourDeal(S.n, Math.min(4, S.ease + 1)); else if (S.n + 1 >= this.tourBook().list.length) this.finish(); else this.tourDeal(S.n + 1); } return; }
    const { C, R } = S; S.t += dt; const now = S.t - (this.touch ? 0 : .07), B = this.tourBook(), win = C.win + (this.touch ? 0 : B.loose);
    while (S.band < C.band.length && C.band[S.band].t < S.t + .12) {
      const e = C.band[S.band++], w = Math.max(0, e.t - S.t); if (e.beat) S.beatAt = e.t; play(() => { if (e.drum) snd?.drum(e.drum, e.v, S.place === 1 ? 'dunya' : 'rock', w); else if (e.bass) snd?.wire('bas', e.bass, .34, w); else if (e.soft) snd?.note(hz(e.soft), e.v || .16, .5, w, 'marimba'); else if (e.chord) for (const m of e.chord) S.place === 1 ? snd?.wire('ukulele', m, .1, w) : snd?.note(hz(m), .07, .5, w); });
    }
    // Robotun sırası: trompetli robot çalar.
    for (const n of C.notes) if (n.bot && !n.done && now >= n.t) { n.done = true; S.robot = { m: n.m, k: n.k, to: n.t + n.d }; if (B.bot) { B.bot(this, n); continue; } play(() => { ((this.voices ||= {}).bot ||= snd?.breath(B.robot || 'altin'))?.set(n.m + (B.robot ? 0 : 12), B.robot ? .16 : .1); }); }
    if (S.robot && now > S.robot.to) { S.robot = null; play(() => this.voices?.bot?.set(null)); }
    for (const k of hits) this.tourHit(k, now, win);
    for (const n of C.notes) {
      if (n.bot || n.gone) continue;
      if (n.hit != null && n.d && !n.gone) {
        const left = n.t + n.d; if (n.trill) { if (now > left + .25 || n.hits >= n.trill) { n.q = Math.min(1, n.hits / n.trill); n.gone = true; if (n.hits >= n.trill) this.tourGood(n, 1); } }
        else { const on = p[n.k] && now <= left + .05; if (on) { n.held = clamp(now - n.t, 0, n.d); const s = n.held / .25 | 0; if (s > (n.paid || 0)) { this.tourPay(s - (n.paid || 0), n.k); n.paid = s; } } if (!on || now >= left) { n.gone = true; n.q = n.base * (.45 + .55 * clamp((n.held || 0) / (n.d * .8), 0, 1)); } }
      } else if (now > n.t + win) { n.gone = true; if (!n.trap && main(n) && !(n.mate && n.mate.hit != null)) { n.q = 0; n.miss = true; S.combo = 0; this.tourSay(25, '#ff9aa8'); } }
    }
    this.tourVoice(p, play); if (now > C.end + .7) this.tourEnd();
  },
  tourHit(k, now, win) {
    const S = this.tour_, { C, R } = S, sh = m => ({ m, k, at: this.clock }); if (k >= R.k && !C.solo) { S.play = { ...sh((this.tourBook().free || FREE)[k]), v: .12 }; return; }
    if (C.solo && now >= C.solo[0] - .2 && now < C.solo[1]) { S.play = { ...sh((this.tourBook().free || FREE)[k]), v: .3 }; if (this.clock - S.soloAt > .18) { S.soloAt = this.clock; S.solo++; this.tourPay(S.solo % 8 ? 1 : 5, k); this.puff = { m: (this.tourBook().free || FREE)[k], c: this.tourTone(k) }; } return; }
    const near = C.notes.filter(n => !n.bot && !n.gone && n.k === k && Math.abs(n.t - now) < win && (n.hit == null || n.trill)), tr = C.notes.find(n => n.trill && !n.gone && n.k === k && now > n.t - win && now < n.t + n.d + .2), n = tr || near[0];
    if (!n) { const other = C.notes.some(n => !n.bot && !n.gone && !n.trap && n.hit == null && Math.abs(n.t - now) < win * .8), ring = C.notes.find(n => !n.bot && !n.trap && !n.gone && n.hit != null && n.k === k); S.play = ring ? { ...sh(ring.m), v: .28 } : { ...sh(other ? (this.tourBook().free || FREE)[k] - 1 : (this.tourBook().free || FREE)[k]), v: .12 }; if (!this.touch && this.tourBook().easy) return; if (other) { S.sour++; S.combo = 0; } else if (!ring) S.stray++; return; }
    if (n.trap) { n.gone = true; n.hit = now; S.sour += 2; S.combo = 0; S.play = { ...sh(n.m - 6), v: .2 }; S.bad = this.clock; this.say('bonk', .5); this.shake = .2; return; }
    S.play = { ...sh(n.m), v: .3, n }; this.puff = { m: n.m, c: this.tourTone(k) };
    if (n.trill) { n.hit ??= now; n.hits = (n.hits || 0) + 1; this.tourPay(1, k); return; }
    const off = Math.abs(n.t - now), exact = off < win * .45; n.hit = now; n.base = exact ? 1 : .75; n.q = n.base; if (!n.d) n.gone = true;
    if (n.second && n.mate.hit == null) { n.mate.q = n.base * .9; } this.tourGood(n, n.base);
  },
  tourGood(n, base) { const S = this.tour_, p = this.tourSpot(n.k); S.combo++; S.top = Math.max(S.top, S.combo); this.tourPay((base === 1 ? 3 : 2) * (n.gold ? 3 : 1), n.k); if (p) this.burst(p.x, p.y, n.gold ? '#ffcb2e' : this.tourTone(n.k), n.gold ? 22 : 9, .7); if (n.gold) this.say('star', .4); this.tourSay(base === 1 ? 23 : 24, base === 1 ? '#7dff9b' : '#fff'); if (n.tie && n.tie.hit != null && !S.lift) { n.tied = true; n.q = 1; this.tourPay(2, n.k); this.tourSay(-10, '#ffcb2e'); } S.lift = false; if (S.combo % 10 === 0) { this.tourPay(5); this.say('star', .5); } },
  // Basılı tuşun sesi; kısa dokunuşta da nota en az .16 saniye duyulur.
  tourVoice(p, play) {
    const S = this.tour_, q = S.play, on = q && (p[q.k] || this.clock - q.at < .16); if (q && !on) S.play = null; this.playing = on ? q.m : null; if (this.tourBook().drum) return; if (this.tourBook().voice) { if (on && !q.sung) { q.sung = true; play(() => this.tourBook().voice(this, q)); } return; } if (S.R?.pizz) { if (on && !q.sung) { q.sung = true; play(() => this.sound?.wire('ukulele', q.m, q.v * 1.5)); } return; } play(() => { (this.voices ||= {}).wind ||= this.sound?.breath(this.kind.id); this.voices.wind?.set(on ? q.m + (SHIFT[this.kind.id] || 0) : null, (q?.v || .3) * (S.loud ?? 1)); });
  },
  tourEnd() {
    const S = this.tour_, share = this.tourShare(), stars = PASS.filter(v => share >= v - 1e-6).length, a = S.save; Object.assign(S, { phase: 'son', end: 0, stars, won: stars > 0, play: null, robot: null }); try { this.voices?.bot?.set(null); } catch (e) { console.warn(e); }
    if (!stars) { this.score = S.base + (a.pts[S.n] || 0); this.say('miss', .6); return; } a.stars[S.n] = Math.max(a.stars[S.n] || 0, stars); a.pts[S.n] = Math.max(a.pts[S.n] || 0, S.pts); keep(a, S.key); this.score = a.pts.reduce((p, q) => p + q, 0); this.say('level'); this.say('cheer'); this.confetti(); this.confetti(); if (stars === 3) this.party = 3, this.endAt = this.clock;
  },

  // ---- çizim
  tourSpot(k) { const B = this.tourBook(); if (B.spot && (B.drum || !this.touch)) return B.spot(this, k); if (this.touch) return this.touchKeys()[k]; const s = this.view?.stage; return s?.rig?.keys?.[k] ? { ...s.spot(s.rig.keys[k].home), r: this.U * .034 } : null; },
  tourNow() { const S = this.tour_; return S.t - (this.touch ? 0 : .07); },
  tourDraw(x, dt) {
    const S = this.tour_, { U, W, H } = this, place = !S ? 0 : S.phase === 'harita' ? S.page : S.place; if (this.touch && place) paintSide(x, this.id, W, H, place - 1); if (!S || this.over) return;
    if (S.phase === 'harita') { mapDraw(this, x, S, { open: Math.min(this.tourBook().list.length, S.save.stars.length + 1), stars: S.save.stars, tones: this.tourBook().tones, ask: this.tourWord(17) }); return; }
    const B = this.tourBook(), st = B.stage ? B.stage(this) : this.view?.stage; if (st?.troupe) this.tourTroupe(x, st, dt); const s = B.hold ? B.hold(this, x, dt) : this.drawHeld(x, 'sax', this.kind.id, this.keysOn || [], 9); if (S.R.dark && S.phase === 'cal') { x.fillStyle = `rgba(4,5,22,${.55 * Math.min(1, S.t / 1.5)})`; x.fillRect(0, 0, W, H); }
    if (B.hold && !B.wind) { this.drawNotes(x, dt); if (!B.drum) this.askHands(x); } else this.windDraw(x, dt, s); if (S.phase === 'cal') { this.tourNotes(x, s); if (this.id === 'trumpet') this.hornSign(x, s); this.tourRow(x); } else this.tourResult(x);
  },
  // Sahnedeki robotlar: gitarcı, trompetçi ve dansçı. Ardı ardına tutulan notalar onları sahneye çağırır.
  tourTroupe(x, st, dt) {
    const S = this.tour_, { U, W, H } = this, tall = H > W, B = this.tourBook(), need = B.need || [0, 6, 16], joy = S.phase === 'son' && S.won, big = (this.touch ? B.troupe : B.cam)?.[tall ? 1 : 0], h = U * (big ? big.h : this.touch ? tall ? .44 : .40 : .24), y = big ? H * big.y : this.touch ? H * (tall ? .625 : .90) : H * (tall ? .80 : .97), at = big ? big.at : this.touch ? tall ? [.17, .885, .33] : [.375, .715, .275] : [.10, .90, .78], phase = (S.t - (S.beatAt || 0));
    S.in = (S.in || [1, 0, 0]).map((v, i) => { const on = joy && need[i] < 99 || S.top >= need[i] && (i === 0 || S.combo > 0 || v > .5); return v + ((on ? 1 : 0) - v) * (1 - Math.exp(-dt * 3)); });
    st.troupe(at.map((X, i) => ({ x: X * W, y: y - (i === 2 ? h * .13 : 0), h: h * (i === 2 ? .74 : 1), in: S.in[i], turn: big ? [.3, -.3, 0][i] : i ? -.35 : .35 })), { t: S.bob, pulse: Math.exp(-Math.max(0, phase) * 6), joy, blow: !!S.robot, tools: this.tourBook().tools, sad: S.phase === 'son' && !S.won });
    for (let i = 0; i < 3; i++) if (S.in[i] > .05) { x.fillStyle = `rgba(0,0,0,${.28 * S.in[i]})`; x.beginPath(); x.ellipse(at[i] * W, y - (i === 2 ? h * .13 : 0), h * .2, h * .035, 0, 0, TAU); x.fill(); }
  },
  // Camdan nota topu.
  tourOrb(x, X, Y, r, c) { const g = x.createRadialGradient(X - r * .3, Y - r * .35, r * .05, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(.18, c); g.addColorStop(.72, c); g.addColorStop(1, '#12082a'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(X - r * .3, Y - r * .45, r * .34, r * .18, -.5, 0, TAU); x.fill(); x.strokeStyle = '#ffffffc0'; x.lineWidth = r * .09; x.beginPath(); x.arc(X, Y, r * .96, 0, TAU); x.stroke(); },
  // Notanın görünürlüğü. u: 0 yola çıktı, 1 tuşa vardı.
  tourSeen(u) { const R = this.tour_.R; return R.ghost ? clamp((.72 - u) / .22, 0, 1) : R.dark ? clamp((u - .45) / .12, 0, 1) : clamp(u * 6, 0, 1); },
  tourNotes(x, s) {
    const S = this.tour_, { C, R } = S, { U, W, H, clock } = this, now = this.tourNow(), from = s ? s.spot(s.rig.bell) : this.tourBook().from?.(this) || { x: W / 2, y: H * .5 }, spot = k => this.tourSpot(k), place = (n, u) => { const q = spot(n.k), v = u * u * (1.6 - .6 * u), dx = q.x - from.x, dy = q.y - from.y, l = Math.hypot(dx, dy) || 1, w = (R.wave ? Math.sin(u * 9 + n.t) * U * .05 : 0) * (1 - u) * 1.4; return { x: from.x + dx * v - dy / l * w, y: from.y + dy * v + dx / l * w - Math.sin(u * Math.PI) * U * .07, r: q.r * mix(.18, .62, u) }; };
    if (!spot(0)) return; x.save(); x.lineCap = 'round';
    S.glow.forEach((t, k) => { const a = 1 - (clock - t) / .35, q = spot(k); if (a <= 0) return; x.globalAlpha = a; const r = q.r * (1.9 - a * .5), g = x.createRadialGradient(q.x, q.y, q.r * .6, q.x, q.y, r); g.addColorStop(0, '#fff8c0'); g.addColorStop(1, '#fff8c000'); x.fillStyle = g; x.beginPath(); x.arc(q.x, q.y, r, 0, TAU); x.fill(); }); x.globalAlpha = 1;
    for (const n of [...C.notes].reverse()) {
      if (n.gone && !(n.hit != null && n.d) || now < n.t - C.reach || n.gone || n.bot && n.done) continue; const u = clamp(1 - (n.t - now) / C.reach, 0, 1), q = spot(n.k), c = n.trap ? '#4a4458' : n.bot ? '#8fdfe6' : n.gold ? '#ffb400' : this.tourTone(n.k), seen = this.tourSeen(u), live = n.hit != null;
      if (R.sheet && !n.bot && !live) continue;
      // Kapanan halka zamanı gösterir.
      if (!n.bot && !live && u > .25) { const a = clamp((u - .25) * 3, 0, 1) * (R.ghost ? seen : 1) * (R.dark ? seen : 1), r = q.r * mix(2.3, 1, clamp((u - .25) / .75, 0, 1)); x.globalAlpha = a * .95; for (const [d, w] of [['#0d0a16', .17], [n.trap ? '#ff3d5a' : n.gold ? '#ffe27a' : '#fff', .09]]) { x.strokeStyle = d; x.lineWidth = q.r * w; x.beginPath(); x.arc(q.x, q.y, r, 0, TAU); x.stroke(); } }
      const p = place(n, u); x.globalAlpha = seen; if (n.mate && !n.second && !live) { const b = place(n.mate, u); for (const [d, w] of [['#0d0a16', .03], ['#fff', .016]]) { x.strokeStyle = d; x.lineWidth = U * w * mix(.4, 1, u); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(b.x, b.y); x.stroke(); } }
      if (n.tie && !live && !n.tie.gone) { const b = place(n.tie, clamp(1 - (n.tie.t - now) / C.reach, 0, 1)); for (const [d, w] of [['#0d0a16', .03], ['#ffcb2e', .016]]) { x.strokeStyle = d; x.lineWidth = U * w * mix(.4, 1, u); x.beginPath(); x.moveTo(p.x, p.y); x.quadraticCurveTo((p.x + b.x) / 2, Math.min(p.y, b.y) - U * .05, b.x, b.y); x.stroke(); } }
      if (n.d && !n.bot) { const v = clamp(1 - (n.t + n.d - now) / C.reach, 0, 1); if (!n.trill) { x.strokeStyle = c; x.lineCap = 'round'; x.globalAlpha = seen * .75; for (let i = 0; i < 8; i++) { const a = place(n, mix(v, u, i / 8)), b = place(n, mix(v, u, (i + 1) / 8)); x.lineWidth = b.r * 1.1; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } x.globalAlpha = seen; }
        if (live) { const f = n.trill ? (n.hits || 0) / n.trill : clamp((now - n.t) / n.d, 0, 1); x.globalAlpha = 1; for (const [d, w, e] of [['#0d0a16', .26, 1], ['#ffffff50', .16, 1], ['#7dff9b', .16, f]]) { x.strokeStyle = d; x.lineWidth = q.r * w; x.beginPath(); x.arc(q.x, q.y, q.r * 1.18, -TAU / 4, -TAU / 4 + TAU * e); x.stroke(); } } }
      if (live && !n.trill) continue; const k = n.trill ? 1 + .14 * Math.sin(clock * 40) : 1, r = p.r * k, X = p.x + (n.trill ? Math.sin(clock * 47) * r * .12 : 0); x.globalAlpha = Math.max(seen, live ? 1 : 0); this.tourOrb(x, X, p.y, r, c);
      if (n.trap) { x.strokeStyle = '#ff3d5a'; x.lineWidth = r * .3; x.beginPath(); x.moveTo(X - r * .45, p.y - r * .45); x.lineTo(X + r * .45, p.y + r * .45); x.moveTo(X + r * .45, p.y - r * .45); x.lineTo(X - r * .45, p.y + r * .45); x.stroke(); } else if (n.gold) star(x, X, p.y, r * .6); else if (n.bot) x.drawImage(sprite('robot-merhaba'), X - r * .9, p.y - r * .9, r * 1.8, r * 1.8); else if (n.trill) { x.strokeStyle = '#fff'; x.lineWidth = r * .16; for (const d of [-1, 1]) { x.beginPath(); x.arc(X, p.y, r * 1.3, d > 0 ? -.5 : Math.PI - .5, d > 0 ? .5 : Math.PI + .5); x.stroke(); } }
    }
    x.globalAlpha = 1;
    // Kamerada sıradaki parmağın ucunda da halka kapanır.
    if (!this.touch && !R.sheet) for (const n of C.notes.filter(n => !n.bot && !n.gone && !n.trap && n.hit == null && n.t > now - .1 && n.t < now + .9).slice(0, 2)) { if (this.tourBook().spot) break; const h = n.k < 3 ? this.held?.up : this.held?.low; if (!h) continue; const p = h.l[[8, 12, 16][n.k % 3]], u = clamp(1 - (n.t - now) / .9, 0, 1); for (const [d, w] of [['#0d0a16', .09], [n.gold ? '#ffcb2e' : this.tourTone(n.k), .055]]) { x.strokeStyle = d; x.lineWidth = h.hs * w; x.beginPath(); x.arc(p.x, p.y, h.hs * mix(.42, .15, u), 0, TAU); x.stroke(); } }
    x.restore();
  },
  // Üstteki nota kâğıdı: notalar sağdan gelir, soldaki çizgide çalınır. Altında yıldız çubuğu ve söz vardır.
  tourRow(x) {
    const S = this.tour_, { C, R } = S, { U, W, H, clock } = this, tall = H > W, now = this.tourNow(), h = U * (tall ? .17 : .15), X = tall ? W * .03 : U * .36, w = tall ? W * .94 : Math.min(W * .575, W - U * .8) - X, y = tall ? H * .207 : U * .095, hit = X + w * .16, lane = k => y + ((this.tourBook().flip ? R.k - 1 - k : k) - (R.k - 1) / 2) * h * .8 / Math.max(5, R.k - 1), px = (w * .86) / (C.reach * 1.35);
    const text = (t, X, Y, z, c = '#fff', max = W * .92) => { x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const q = x.measureText(t).width; if (q > max) { z *= max / q; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    x.save(); const paper = x.createLinearGradient(0, y - h / 2, 0, y + h / 2); paper.addColorStop(0, '#fffaf0f0'); paper.addColorStop(1, '#f3e6ccf0'); x.fillStyle = '#0006'; x.beginPath(); x.roundRect(X, y - h / 2 + U * .008, w, h, U * .025); x.fill(); x.fillStyle = paper; x.beginPath(); x.roundRect(X, y - h / 2, w, h, U * .025); x.fill(); x.save(); x.clip();
    x.strokeStyle = '#9a8a72'; x.lineWidth = U * .002; for (let k = 0; k < R.k; k++) { x.beginPath(); x.moveTo(X, lane(k)); x.lineTo(X + w, lane(k)); x.stroke(); } x.fillStyle = '#ffcb2e70'; x.fillRect(hit - U * .022, y - h / 2, U * .044, h); x.fillStyle = '#e0483a'; x.fillRect(hit - U * .002, y - h / 2, U * .004, h);
    if (C.solo) { const a = hit + (C.solo[0] - now) * px, b = hit + (C.solo[1] - now) * px; if (a < X + w) { x.fillStyle = '#ffcb2e90'; x.fillRect(Math.max(X, a), y - h / 2, b - Math.max(X, a), h); } }
    for (const n of C.notes) { const X1 = hit + (n.t - now) * px; if (X1 > X + w + U * .05 || X1 + n.d * px < X - U * .05) continue; const Y = lane(n.k), r = h * .078 * (6 / Math.max(5, R.k)), u = 1 - (n.t - now) / (C.reach * 1.1); x.globalAlpha = (n.hit != null || n.miss || n.done ? .28 : 1) * (R.ghost && !n.bot ? clamp((.80 - u) / .2, 0, 1) : R.dark && !n.bot ? clamp((u - .5) / .12, 0, 1) : 1); const c = n.trap ? '#3a3448' : n.bot ? '#2ba8b4' : n.gold ? '#e39a00' : this.tourTone(n.k); if (n.d && !n.bot) { x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = r * .9; x.beginPath(); x.moveTo(X1, Y); if (n.trill) for (let i = 1; i <= 12; i++) x.lineTo(X1 + n.d * px * i / 12, Y + (i % 2 ? -1 : 1) * r * .6); else x.lineTo(X1 + n.d * px, Y); x.stroke(); }
      x.fillStyle = c; x.strokeStyle = '#1c1430'; x.lineWidth = r * .24; if (n.trap) { x.strokeStyle = '#e0243f'; x.lineWidth = r * .55; x.beginPath(); x.moveTo(X1 - r, Y - r); x.lineTo(X1 + r, Y + r); x.moveTo(X1 + r, Y - r); x.lineTo(X1 - r, Y + r); x.stroke(); continue; } x.beginPath(); x.moveTo(X1 + r * 1.05, Y); x.lineTo(X1 + r * 1.05, Y - r * 3.1); x.stroke(); x.beginPath(); x.ellipse(X1, Y, r * 1.3, r, -.3, 0, TAU); x.fill(); x.stroke(); if (n.mate && !n.second) { x.beginPath(); x.moveTo(X1, Y); x.lineTo(X1, lane(n.mate.k)); x.stroke(); } if (n.tie) { const X0 = hit + (n.tie.t - now) * px, Y0 = lane(n.tie.k); x.strokeStyle = '#b8480a'; x.lineWidth = r * .5; x.beginPath(); x.moveTo(X0, Y0 + r * 1.3); x.quadraticCurveTo((X0 + X1) / 2, Math.max(Y, Y0) + r * 4, X1, Y + r * 1.3); x.stroke(); } }
    x.restore(); x.globalAlpha = 1;
    // Yıldız çubuğu: şimdiye kadar tutulan notaların payı.
    const by = y + h / 2 + U * .028, share = this.tourShare(); S.bar = mix(S.bar ?? 0, share, .12); x.fillStyle = '#0d0a16c0'; x.beginPath(); x.roundRect(X, by - U * .011, w, U * .022, U * .011); x.fill(); if (S.bar > .01) { const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#ff8a3c'); g.addColorStop(1, '#ffe14a'); x.fillStyle = g; x.beginPath(); x.roundRect(X + U * .003, by - U * .008, (w - U * .006) * S.bar, U * .016, U * .008); x.fill(); } PASS.forEach(v => star(x, X + w * v, by, U * .024, share >= v));
    const mid = X + w / 2, ty = by + U * .075, bot = (R.echo || R.duet) && C.notes.find(n => n.t + n.d > now - .05 && !n.gone && !n.done) || S.robot, solo = C.solo && now > C.solo[0] - .8 && now < C.solo[1];
    if (S.t < 4.4 && !solo) text(`${this.tourWord(0, { n: S.n + 1 })}: ${this.tourWord(R.hint)}`, mid, ty, U * .05, '#fff', tall ? W * .94 : w * 1.1); else if (solo) text(this.tourWord(7), mid, this.tourBook().drum ? y : ty, U * .06 * (1 + .05 * Math.sin(clock * 8)), this.tourBook().drum ? '#fff' : '#ffcb2e', tall ? W * .9 : w); else { const q = S.said, a = q ? 1 - (clock - q.at) / .7 : 0; if (a > 0) { x.globalAlpha = Math.min(1, a * 2); text(this.tourWord(q.i), mid, ty - (1 - a) * U * .02, U * .05, q.c); x.globalAlpha = 1; } else if (bot) { const mine = !S.robot && !bot.bot; text(mine ? T.turn : T.echoWords[0], mid, ty, U * .046, mine ? '#7dff9b' : '#9fe8ff'); } }
    if (S.combo > 4 && S.t >= 4.4) text('×' + S.combo, tall ? W * .9 : X + w - U * .05, ty, U * .05, '#ffcb2e'); x.restore();
  },
  tourResult(x) {
    const S = this.tour_, { U, W, H } = this, k = Math.min(1, S.end * 3), tall = H > W, y = H * (tall ? .24 : .30); x.save(); x.fillStyle = `rgba(13,10,22,${.55 * k})`; x.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) { const a = clamp(S.end * 2.2 - i * .55, 0, 1), on = i < S.stars, z = on ? 1 + .35 * Math.sin(a * Math.PI) : 1; star(x, W / 2 + (i - 1) * U * .2, y - (i === 1 ? U * .03 : 0), U * .085 * z * (on ? a : 1), on && a > 0, (i - 1) * .14); }
    const next = S.n + 1, said = i => this.tourWord(i), t = !S.won ? this.tourWord(19) : next >= this.tourBook().list.length ? this.tourWord(22) : next === PAGE ? said(20) : next === PAGE * 2 ? said(21) : this.tourWord(18); let z = U * .09 * k; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; const w = x.measureText(t).width; if (w > W * .88) { z *= W * .88 / w; x.font = `700 ${z}px Rubik,system-ui,sans-serif`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * .22; x.strokeStyle = '#0d0a16'; x.strokeText(t, W / 2, y + U * .17); x.fillStyle = S.won ? '#ffcb2e' : '#9fe8ff'; x.fillText(t, W / 2, y + U * .17); x.restore();
  },
});
