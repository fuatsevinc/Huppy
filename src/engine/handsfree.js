// Elde tutulan çalgıların kamerasız hali: çalgı ortada durur, kenardaki büyük tuşlar notayı ya da akoru seçer.
// this.pts: bu karede basılı noktalar (touch.js doldurur). Notaların kuralı music.js ile ortaktır.
import { Game } from './games.js';
import { COLORS, SHIFT, GUITAR, STRINGS, CHORDS, chordName, noteName } from './music.js';
import { HORN, VALVES } from './wind.js';
import './sax-tour.js';
import './strum.js';
import './bow.js';
import './bow-tour.js';
import './horn-tour.js';
import './guitar-tour.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const VALVE_DROP = [0, 2, 1, 3, 3, 5, 4, 6];
// Çalgının modeldeki sol ve sağ ucu; at: elin tuttuğu nokta.
const SPAN = { akustik: [-33, 20, 8.8], elektro: [-33, 16.5, 7], baglama: [-33, 17, 6.2], ukulele: [-22, 14.5, 4.8] };
const BOW = { x: .6, y: .8 };

Object.assign(Game.prototype, {
  // Ekrandaki tuşlar. Yatayda üflemelilerin tuşları iki yanda, ötekilerinki altta durur.
  touchKeys() {
    const { W, H, U, id } = this, song = !!this.mode.song, real = this.mode.id === 'gercek', wide = W > H;
    const tour = this.tourOn() && this.tour_?.R, names = tour ? Array.from({ length: this.tourBook().fit ? tour.k : this.tourBook().keys }, (_, i) => this.tour_.names[i] || '') : id === 'sax' ? this.windNotes().map(m => noteName(m + SHIFT[this.kind.id])) : id === 'trumpet' ? real ? ['1', '2', '3', noteName(67), noteName(72)] : this.windNotes().map(noteName) : id === 'guitar' ? song ? [] : CHORDS.map(chordName) : this.bowNotes()?.map(noteName) || Array(5).fill('');
    const n = names.length, sides = wide && (id === 'sax' || id === 'trumpet'), half = Math.ceil(n / 2), rows = !wide && n > 5 ? 2 : 1, per = Math.ceil(n / rows);
    return names.map((t, i) => {
      const key = { t: song ? '' : t, c: COLORS[i % 6], off: tour && i >= tour.k && !tour.solo };
      if (sides) { const left = i < half, k = left ? i : i - half, m = left ? half : n - half, gap = Math.min(H * .25, H * .68 / m);   // en üstteki tuş sürüm düğmesinin altına girmesin
        return { ...key, r: gap * .43, x: left ? U * .19 : W - U * .3, y: H * .64 + (k - (m - 1) / 2) * gap }; }
      const gap = Math.min(U * .25, W * .96 / per); return { ...key, r: gap * .43, x: W / 2 + (i % per - (per - 1) / 2) * gap, y: H - (wide ? U * .15 : U * .31) - (rows - 1 - (i / per | 0)) * gap };
    });
  },
  // Hangi tuşlar basılı. Tuşların dışında kalan noktalar this.loose içinde çalgıya kalır; çalgıda başlayan kaydırma tuşun üstünden geçse de çalgınındır.
  pressed(keys, near) {
    this.loose = []; const on = keys.map(() => false);
    for (const p of this.pts || []) { const i = keys.findIndex(k => Math.hypot(k.x - p.x, k.y - p.y) < k.r * 1.15); if (p.hit || p.own == null) p.own = i < 0 && !near; if (p.own) this.loose.push(p); else if (i >= 0) on[i] = true; else if (near) on[clamp(near(p), 0, keys.length - 1)] = true; }
    this.padsOn = on; return on;
  },
  // Çalgının durduğu yer. k: modeldeki bir birimin piksel karşılığı.
  still(k, A, B) { this.held = { A, B, size: k, hands: [], press: Array(8).fill(false), yaw: Math.sin(this.clock * .9) * .12, pitch: 0, idle: 0, angle: 0 }; return k; },
  padsDraw(x) {
    const { U } = this; this.touchKeys().forEach((k, i) => {
      const on = this.padsOn?.[i], r = k.r * (on ? .92 : 1);
      x.save(); if (k.off) x.globalAlpha = .22;
      const disc = (dy, color) => {
        x.fillStyle = color; x.beginPath(); x.arc(k.x, k.y + dy, r, 0, TAU); x.fill();
      };
      disc(on ? 0 : r * .11, '#19163e');
      disc(0, k.c);
      const shine = x.createLinearGradient(0, k.y - r, 0, k.y + r);
      shine.addColorStop(0, '#ffffff99'); shine.addColorStop(.42, '#ffffff00'); shine.addColorStop(1, '#24104055');
      disc(0, shine);
      x.strokeStyle = on ? '#fff' : '#ffffffaa'; x.lineWidth = r * (on ? .19 : .08); x.stroke();
      x.restore();
      if (k.t) this.label(x, k.t, k.x, k.y, Math.min(U * .055, r * 1.5 / k.t.length * 1.4));
    });
  },

  saxTouch(dt) {
    if (this.tourOn() && (!this.tour_ || this.tour_.phase === 'harita')) { this.still(this.U * .2, { x: this.W / 2, y: this.H * .4 }, { x: this.W / 2, y: this.H * .6 }); this.padsOn = null; return this.tourStep(dt, Array(6).fill(false), (this.pts || []).map(p => ({ x: p.x, y: p.y, tap: p.hit }))); }
    const { W, H, U } = this, wide = W > H, k = Math.min(H * (wide ? .76 : .42) / 47, (wide ? W - U * .8 : W * .9) / 30), y = H * (wide ? .56 : .45), x = W / 2 - k * 3; this.still(k * 9, { x, y: y - k * 7.4 }, { x, y: y + k * 6.2 });
    const on = this.pressed(this.touchKeys(), p => Math.round((p.y - y + k * 10.6) / (k * 4))), low = on.lastIndexOf(true); if (this.tourOn()) return this.tourStep(dt, on, []);
    // Gerçek düzende tek parmak yeter: basılan tuşun üstündekiler de kapanır.
    this.windPlay(this.mode.id === 'gercek' ? on.map((_, i) => i <= low) : on, dt);
  },
  trumpetTouch(dt) {
    // Dik ekranda trompet, üstteki şerit ile tuşların arasına sığacak boydadır.
    const { W, H, U } = this, wide = W > H, real = this.mode.id === 'gercek', keys = this.touchKeys(), top = keys[0].y - keys[0].r, k = Math.min((wide ? W - U * .84 : W * .94) / 50, wide ? H * .5 / 14 : (top - H * .34) / 14.5) * (this.tourOn() && wide ? .8 : 1), x0 = W / 2 - k * 4, y = this.tourOn() ? H * (wide ? .43 : .41) : wide ? H * .55 : Math.min(H * .47, top - k * 6.8);
     this.still(k * 9.5, { x: x0 - k, y: y - k * 4.6 }, { x: x0 + k * 9, y: y + k * 1.5 }); this.held.angle = Math.atan2(k * 6.1, k * 10);
    const on = this.pressed(keys, p => real ? Math.round((p.x - x0) / (k * 3.4)) + 1 : Math.floor((p.x - x0 + k * 20) / (k * 48) * keys.length));
    if (this.tourOn()) { const v = VALVES[on.lastIndexOf(true)] || 0; this.valves = [v & 1, v & 2, v & 4]; return this.tourStep(dt, on, []); }
    if (real) { if (on[4]) this.high = true; else if (on[3]) this.high = false; const drop = VALVE_DROP[(on[0] ? 1 : 0) + (on[1] ? 2 : 0) + (on[2] ? 4 : 0)]; this.windPlay(on, dt, true, p => p.some(Boolean) ? (this.high ? 72 : 67) - drop : null); this.valves = on; } else { this.windPlay(on, dt); const now = this.keysOn, v = now.some(Boolean) ? VALVES[this.mode.song || !now[this.last] ? now.lastIndexOf(true) : this.last] : 0; this.valves = [v & 1, v & 2, v & 4]; }
  },
  guitarTouch(dt) {
    // Yatay ekranda gövde, sağ üstteki düğmelerin altı ile akor tuşlarının üstü arasına sığar.
    const { W, H, U } = this, wide = W > H, [l, r, at] = SPAN[this.kind.id], uke = this.kind.id === 'ukulele', k = wide ? Math.min(W * .94 / (r - l), H * (uke ? .66 : .48) / 17) * (this.tourOn() ? .74 : 1) : Math.min(W * .94 / (r + 13), H * .4 / 17), right = wide ? W / 2 + (r - l) * k / 2 : W * .97, B = { x: right - (r - at) * k, y: H * (this.tourOn() ? wide ? .56 : .47 : wide ? .525 : .5) }; this.still(k * 9.5, { x: B.x - k * 20, y: B.y }, B);
    this.zone ??= 0; this.buzz = (this.buzz || 0) * Math.exp(-dt * 3); const was = this.padsOn, on = this.pressed(this.touchKeys()), hit = on.findIndex((v, i) => v && !was?.[i]), n = STRINGS[this.kind.id], gap = GUITAR[this.kind.id].gap * k;
    if (hit >= 0) { this.zone = hit; if (!this.tourOn()) this.strum(.6, 1); }
    // Turnede düğme de çalar, tellere dokunmak da; tele dokununca son seçilen düğme sayılır.
    if (this.tourOn()) { const S = this.tour_, loose = this.loose.some(p => p.hit && Math.abs(p.y - B.y) < k * 4.5), z = Math.min(this.zone, this.frets() - 1); if (!on.includes(true)) S.lift = true; if (loose) { on[z] = true; S.was[z] = false; } return this.tourStep(dt, on, []); }
    for (const p of this.loose) {
      const d = p.y - B.y, o = p.string; p.string = d; const single = this.mode.id === 'tek', string = v => clamp(Math.round(v / gap + (n - 1) / 2), 0, n - 1);
      // Dokunmak da çalar, tellerin üstünden kaydırmak da; aynı hareket iki kez sayılmaz.
      if (p.hit || o == null) { if (Math.abs(d) < k * 4.5) { if (single) this.pick(string(d), .6, 1); else { this.strum(.6, 1); p.done = true; } } continue; }
      if (Math.abs(d) > k * 4.5) p.done = false;   // dokunuşla çalan parmak, tellerden çıkmadan ikinci kez saymaz
      if (d === o) continue; const v = Math.abs(d - o) / Math.max(dt, .001) / U, vol = clamp(.3 + v * .22, .3, .8), dir = Math.sign(d - o);
      if (single) this.sweep(o, d, gap, vol); else if (o * d <= 0 && o !== 0 && this.clock > (this.cool || 0)) { if (p.done) p.done = false; else { this.cool = this.clock + .11; this.strum(vol, dir); } }
    }
  },
  // Keman: tuşa basılı tutunca yay kendiliğinden gidip gelir; yayı parmakla sürmek de olur.
  violinTouch(dt) {
    const { W, H, U } = this, wide = W > H, tour = this.tourOn(), k = Math.min(W * .84 / 41, H * .5 / 14) * (tour && wide ? .8 : 1), y = H * (tour ? wide ? .53 : .41 : wide ? .42 : .43); this.still(k * 8.5, { x: W / 2 - k * 9, y }, { x: W / 2 + k * 13, y });
    const was = this.padsOn, on = this.pressed(this.touchKeys()), i = on.lastIndexOf(true); let v = 0; this.bowD ??= 16; if (on.some((q, j) => q && !was?.[j])) this.turn = true; const pizz = tour && this.tour_.R.pizz;
    if (tour) { if (!on.includes(true)) this.tour_.lift = true; this.power = mix(this.power || 0, i >= 0 && !pizz ? .8 : 0, Math.min(1, dt * 12)); if (i >= 0) { this.sway = (this.sway || 0) + dt * 3.2; this.bowD += (pizz ? 26 - this.bowD : 19 + 12 * Math.sin(this.sway) - this.bowD) * Math.min(1, dt * 8); } return this.tourStep(dt, on, []); }
    if (this.mode.id === 'yanki' && this.wind_?.phase === 'tell') { this.sway = (this.sway || 0) + dt * 3.2; this.bowD += (19 + 12 * Math.sin(this.sway) - this.bowD) * Math.min(1, dt * 8); }   // robot çalarken de yay gidip gelir
    if (i >= 0) { this.note = i; v = .8; this.sway = (this.sway || 0) + dt * 3.2; this.bowD += (19 + 12 * Math.sin(this.sway) - this.bowD) * Math.min(1, dt * 8); }
    for (const p of this.loose) { const o = p.bow; p.bow = { x: p.x, y: p.y }; if (!o || p.hit) { this.turn = true; this.side = 0; continue; } const d = (p.x - o.x) * BOW.x + (p.y - o.y) * BOW.y, side = Math.sign(d); v = Math.max(v, Math.hypot(p.x - o.x, p.y - o.y) / Math.max(dt, .001) / U); this.bowD = clamp(this.bowD + d / k, 5, 36); if (side && Math.abs(d) > U * .004) this.bowSide(side); }
    this.bowed(v, this.note || 0, dt);
  },
  bowHand(t, k) { return { x: t.x + BOW.x * k * (this.bowD ?? 16), y: t.y + BOW.y * k * (this.bowD ?? 16) }; },
});
