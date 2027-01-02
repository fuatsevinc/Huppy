// Piyano: üstten görünen sahne piyanosu. Her parmak kendi tuşuna basar; tuş parmak kalkana kadar basılı kalır ve mavi yanar.
import { Game } from './games.js';
import { Sound } from './strings.js';
import { SONGS, noteName } from './music.js';
import { T } from '../i18n/oyun.js';
import './piano-tour.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hz = m => 440 * 2 ** ((m - 69) / 12);
const TIPS = [4, 8, 12, 16, 20], WHITE = [0, 2, 4, 5, 7, 9, 11], BLUE = ['#8fc0ff', '#4b8ff2'], DEEP = ['#5b93ff', '#1d4fc4'];
// Siyah tuşlar iki beyazın tam ortasında durmaz; kayma beyaz tuş eninin payıdır.
const LEAN = { 1: -.1, 3: .1, 6: -.13, 8: 0, 10: .13 }, isBlack = m => m % 12 in LEAN;
// İlk nota ve beyaz tuş sayısı. Dokunurken tuş parmaktan dar olmasın diye daha azdır. Yıldız ezgisi (60-69) hepsine sığar.
const range = (wide, touch) => wide ? touch ? [60, 15] : [48, 22] : [60, touch ? 8 : 10];
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Yumruktaki parmak tuşa basmış sayılmaz.
const straight = (l, k) => k === 4 ? D(l[4], l[17]) >= D(l[2], l[17]) : D(l[k], l[0]) >= D(l[k - 2], l[0]);

Object.assign(Sound.prototype, {
  // Bir tuşun sesi. Döndürdüğü end(), tuş kalkınca sesi keser; müzik kutusu ve marimba kendi söner.
  hammer(m, vol, kind = 'piyano') {
    const c = this.ctx, t = c.currentTime, f = hz(m);
    if (kind === 'kutu' || kind === 'marimba') { this.note(f, vol, 1.4, 0, kind); return { end() {} }; }
    const W = this.waves ||= Object.fromEntries(Object.entries({ sert: [1, .55, .42, .3, .2, .14, .1, .07], yumusak: [1, .32, .12, .05], org: [.7, .8, .6, .3, 0, .25, 0, .22] }).map(([k, a]) => [k, c.createPeriodicWave(new Float32Array(a.length + 1), Float32Array.from([0, ...a]))]));
    const out = c.createGain(), all = [], long = clamp(3.4 * (262 / f) ** .55, 1, 5); out.connect(this.bus);
    const add = (wave, v, tau, cents = 0) => { const o = c.createOscillator(), g = c.createGain(); o.setPeriodicWave(W[wave]); o.frequency.value = f; o.detune.value = cents; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * vol, t + (tau ? .004 : .025)); if (tau) g.gain.setTargetAtTime(0, t + .004, tau); o.connect(g).connect(out); o.start(t); o.stop(t + (tau ? long * 1.6 : 20)); all.push(o); };
    if (kind === 'org') { add('org', .3, 0); add('org', .12, 0, 5); }
    else {
      add('yumusak', .4, long / 3, -1.2); add('yumusak', .3, long / 2.4, 1.4); add('sert', .16 + .3 * vol, long / 13);
      // Çekicin tele vuruşu.
      const s = this.noise(), q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = Math.min(3200, f * 4); s.connect(q).connect(this.env(.14 * vol, .035)); s.start(t, Math.random() * .5); s.stop(t + .04);
    }
    all[0].onended = () => out.disconnect();
    return { end() { const n = c.currentTime; out.gain.setTargetAtTime(0, n, kind === 'org' ? .05 : .16); for (const o of all) o.stop(n + 1); } };
  },
});

Object.assign(Game.prototype, {
  // Gövde, tuşlar ve alttaki şeridin yeri. Uzak kenar biraz dardır, klavye bu yüzden yatık görünür.
  pianoBox() {
    const { W, H, U } = this, wide = W > H; if (this.recitalOn()) return this.box_ ||= wide ? { top: H * .46 - (W > H * 1.9 ? H * .02 : 0), y: H * (W > H * 1.9 ? .53 : .56), h: H * (W > H * 1.9 ? .245 : .3), lip: H * .022, half: W * .452, body: W * .483 } : { top: H * .6 - U * .15, y: H * .6, h: H * .215, lip: H * .011, half: W * .455, body: W * .485 }; return this.box_ ||= wide ? { top: H * .345, y: H * .465, h: H * .3, lip: H * .022, half: W * .452, body: W * .483, strip: H * .832, sh: H * .048 } : { top: H * .5 - U * .17, y: H * .5, h: H * (this.touch ? .23 : .2), lip: H * .011, half: W * .455, body: W * .485, strip: H * (this.touch ? .775 : .745), sh: U * .062 };
  },
  tilt(y) { const B = this.pianoBox(); return .955 + .045 * clamp((y - B.y) / B.h, -.6, 1.1); },
  // u: klavyenin ortasından, yakın kenarda ölçülen uzaklık.
  keys() {
    if (this.set) return this.set; const B = this.pianoBox(), [from, n, skip = 0] = this.recitalRange() || range(this.W > this.H, this.touch), w = B.half * 2 / n, L = [];
    const key = (m, u, kw, h, black) => L.push({ i: L.length, m, black, u, kw, x: this.W / 2 + u, w: kw, y: B.y, h, hit: 0, on: 0, cool: 0 });
    for (let i = 0; i < n; i++) key(from - WHITE[skip] + WHITE[(i + skip) % 7] + 12 * ((i + skip) / 7 | 0), -B.half + i * w, w, B.h, false);
    for (let i = 0; i < n - 1; i++) { const m = L[i].m + 1; if (isBlack(m)) key(m, -B.half + (i + 1 + LEAN[m % 12] - .29) * w, w * .58, B.h * .63, true); }
    return this.set = L;
  },
  keyAt(p) { const B = this.pianoBox(), K = this.keys(), u = (p.x - this.W / 2) / this.tilt(p.y); if (p.y < B.y || p.y > B.y + B.h + B.lip) return null; return K.findLast(k => u >= k.u && u < k.u + k.kw && p.y <= k.y + k.h + B.lip) || null; },
  // Sayı tuşları beyaz tuşların ön ucuna basar.
  pianoSpots() { return this.keys().filter(k => !k.black).map(k => { const y = k.y + k.h * .82; return { x: this.W / 2 + (k.u + k.kw / 2) * this.tilt(y), y }; }); },

  piano(dt, hands) {
    if (this.recitalOn() && this.recitalMap(dt, hands)) return;
    const F = this.fingers_ ||= new Map(), seen = new Set(), B = this.pianoBox(), { U } = this, w = B.half * 2 / this.keys().filter(k => !k.black).length;
    for (const h of hands) {
      const tips = this.touch ? [8] : TIPS, of = k => { const id = h.id + '/' + k; seen.add(id); let f = F.get(id); if (!f) F.set(id, f = { top: h.l[k].y, open: -9 }); return f; }, fs = tips.map(of);
      if (this.touch) { const f = fs[0], q = h.l[8], k = this.keyAt(q); if (k !== (f.raw || null) && (k || f.raw)) { this.keyUp(f); f.raw = k; if (k) this.keyDown(f, k, q, .7); } continue; }
      const need = Math.max(U * .022, h.hs * .16), far = Math.max(...tips.map((k, i) => h.l[k].y - fs[i].top));
      tips.forEach((k, i) => {
        const f = fs[i], q = h.l[k], p = h.p[k], v = h.fresh ? 0 : (q.y - p.y) / Math.max(dt, .001) / U; if (straight(h.l, k)) f.open = this.clock;
        if (f.key) {
          f.low = Math.max(f.low, q.y); const at = this.keyAt(q);
          if (q.y < f.low - need * .8 || q.y > B.y + B.h + U * .09) { this.keyUp(f); f.top = q.y; f.swing = null; }
          // Basılı parmak yana kayınca sıradaki tuşlar da çalar. Aynı tuşun sınırında titremek sayılmaz.
          else if (at && at !== f.key && Math.abs(q.x - f.x) > w * .55) { this.keyUp(f); this.keyDown(f, at, q, .5); }
          return;
        }
        f.top = Math.min(f.top, q.y); const drop = q.y - f.top, enters = !h.fresh && p.y < B.y && q.y >= B.y;
        if (!f.swing) { f.top += drop * (1 - Math.exp(-dt * 1.2)); if (enters || v > .45 && drop > need && drop > far * .45) f.swing = { peak: v, t: null }; }
        if (!f.swing) return; const s = f.swing; s.peak = Math.max(s.peak, v); if (v < -.05) { f.swing = null; return; }
        const past = q.y > B.y + B.h, inside = q.y >= B.y && !past; if (inside) s.t ??= this.clock; if (past && p.y > B.y + B.h) { f.swing = null; return; }
        // Parmak siyah tuşların üstünden geçerek iner. Hangi tuşa bastığı, yavaşladığı yerde belli olur; en çok 0,08 saniye beklenir.
        if (!(past || inside && (v < s.peak * .55 || this.clock - s.t > .08))) return;
        f.swing = null; const at = this.clock - f.open < .35 && this.keyAt(past ? { x: q.x, y: B.y + B.h } : q); f.top = q.y; if (at) this.keyDown(f, at, q, clamp(.35 + s.peak * .16, .4, 1));
      });
    }
    for (const [id, f] of F) if (!seen.has(id)) { this.keyUp(f); F.delete(id); }
    for (const k of this.keys()) k.hit = k.on ? 1 : Math.max(0, k.hit - dt * 5);
    if (this.recitalOn()) this.recitalStep(dt);
  },
  keyDown(f, k, q, vol) {
    if (this.recitalOn()) { k = this.recitalSnap(k); this.tour_.hits.push(k); }
    f.key = k; f.x = q.x; f.low = q.y; k.on++; k.hit = 1; if (this.clock < k.cool) return; k.cool = this.clock + .08;   // iki parmak aynı tuşa birlikte inerse tek ses
    this.lastNote = k.m; (this.struck ||= []).push(k); this.learn(k); if (!this.view?.scene?.concert) this.burst(this.W / 2 + (k.u + k.kw / 2) * this.tilt(k.y), k.y, BLUE[0], 6, .45);
    const V = this.voices ||= {}; try { V[k.m]?.end(); V[k.m] = this.sound?.hammer(k.m, vol, this.mode?.id); } catch (e) { console.warn(e); }
  },
  keyUp(f) { const k = f.key; if (!k) return; f.key = f.raw = null; if (--k.on > 0) return; k.on = 0; const V = this.voices || {}; try { V[k.m]?.end(); } catch (e) { console.warn(e); } delete V[k.m]; },

  // Öğrenme sürümü: sıradaki tuş sarı yanar, doğru tuşa basınca ezgi ilerler.
  lessonNow() { const s = this.mode?.learn; if (!s) return null; const L = this.lesson ||= { list: SONGS[s].notes.filter(n => n.m != null), i: 0 }; return L; },
  learn(k) { const L = this.lessonNow(); if (!L || k.m !== L.list[L.i].m) return; if (++L.i === L.list.length) { L.i = 0; L.won = this.clock; this.party = 6; this.endAt = this.clock; this.say('cheer'); } },

  // ---- çizim
  keyPath(x, k, y0, y1, r, in_ = 0) {
    const X = (u, y) => this.W / 2 + u * this.tilt(y), a = k.u + in_, b = k.u + k.kw - in_; x.beginPath(); x.moveTo(X(a, y0), y0); x.lineTo(X(b, y0), y0); x.lineTo(X(b, y1 - r), y1 - r); x.quadraticCurveTo(X(b, y1), y1, X(b, y1) - r, y1); x.lineTo(X(a, y1) + r, y1); x.quadraticCurveTo(X(a, y1), y1, X(a, y1 - r), y1 - r); x.closePath();
  },
  whiteKey(x, k, tone) {
    const B = this.pianoBox(), d = tone ? B.lip * .75 : 0, y1 = k.y + k.h, r = Math.min(k.kw * .09, B.lip * .6), g = x.createLinearGradient(0, k.y, 0, y1 + d);
    // Ön yüz, sonra üst yüz. Basılan tuş iner, ön yüzü kısalır.
    this.keyPath(x, k, y1 - r, y1 + B.lip, r, k.kw * .02); x.fillStyle = tone ? tone[1] : '#bdb9ae'; x.fill(); if (tone) { x.fillStyle = '#0008'; x.fill(); }
    this.keyPath(x, k, k.y, y1 + d, r, k.kw * .02); if (tone) { g.addColorStop(0, tone[1]); g.addColorStop(1, tone[0]); } else { g.addColorStop(0, '#d8d5cd'); g.addColorStop(.2, '#f4f2ed'); g.addColorStop(.93, '#ffffff'); g.addColorStop(1, '#ece9e1'); } x.fillStyle = g; x.fill();
    const s = x.createLinearGradient(0, k.y, 0, k.y + k.h * .16); s.addColorStop(0, '#00000080'); s.addColorStop(1, '#00000000'); x.fillStyle = s; x.fill();
  },
  blackKey(x, k, tone) {
    const y1 = k.y + k.h, lip = k.h * (tone ? .05 : .11), r = k.kw * .14, X = this.W / 2 + (k.u + k.kw / 2) * this.tilt(k.y);
    x.save(); x.translate(k.kw * (tone ? .06 : .16), k.h * (tone ? .01 : .03)); this.keyPath(x, k, k.y, y1, r); x.fillStyle = '#00000055'; x.fill(); x.restore();
    this.keyPath(x, k, k.y, y1, r); x.fillStyle = tone ? '#163a94' : '#08080a'; x.fill();
    const g = x.createLinearGradient(X - k.kw / 2, 0, X + k.kw / 2, 0), c = tone || ['#4a4b52', '#1b1c20']; g.addColorStop(0, c[1]); g.addColorStop(.2, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[1]); this.keyPath(x, k, k.y, y1 - lip, r, k.kw * .11); x.fillStyle = g; x.fill();
  },
  // 88 tuşluk küçük klavye; basılan notalar elin altında kalmadan burada görünür.
  stripKey(m) { const { W } = this, B = this.pianoBox(), w = B.body * 2 / 52, n = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6][m % 12] + 7 * ((m / 12 | 0) - 1) - 5, black = isBlack(m), x0 = W / 2 - B.body; return black ? { x: x0 + (n + LEAN[m % 12] * .8 - .3) * w, w: w * .6, h: B.sh * .62 } : { x: x0 + n * w + w * .04, w: w * .92, h: B.sh }; },
  // Kıpırdamayan her şey bir kez çizilir.
  pianoBase() {
    const { W, H, U } = this, B = this.pianoBox(); if (this.base_) return this.base_; const c = this.base_ = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), X = (u, y) => W / 2 + u * this.tilt(y), end = B.y + B.h + B.lip * 2.4, r = U * .022;
    const body = () => { x.beginPath(); x.moveTo(X(-B.body, B.top) + r, B.top); x.lineTo(X(B.body, B.top) - r, B.top); x.quadraticCurveTo(X(B.body, B.top), B.top, X(B.body, B.top + r), B.top + r); x.lineTo(X(B.body, end - r), end - r); x.quadraticCurveTo(X(B.body, end), end, X(B.body, end) - r, end); x.lineTo(X(-B.body, end) + r, end); x.quadraticCurveTo(X(-B.body, end), end, X(-B.body, end - r), end - r); x.lineTo(X(-B.body, B.top + r), B.top + r); x.quadraticCurveTo(X(-B.body, B.top), B.top, X(-B.body, B.top) + r, B.top); x.closePath(); };
    x.save(); x.shadowColor = '#000000a0'; x.shadowBlur = U * .04; x.shadowOffsetY = U * .015; body(); let g = x.createLinearGradient(0, B.top, 0, end); g.addColorStop(0, '#3a3b41'); g.addColorStop(.08, '#26272c'); g.addColorStop(.26, '#17181b'); g.addColorStop(1, '#0e0f11'); x.fillStyle = g; x.fill(); x.restore();
    x.strokeStyle = '#6a6c7455'; x.lineWidth = Math.max(1, U * .0025); body(); x.stroke();
    // Panel: ekran, düğmeler, küçük ışıklar.
    const ph = B.y - B.top, py = B.top + ph * .52, S = this.screenBox(); x.fillStyle = '#060a10'; x.strokeStyle = '#4a4c55'; x.beginPath(); x.roundRect(S.x, S.y, S.w, S.h, U * .008); x.fill(); x.stroke();
    const gap = U * .034, side = S.x - (W / 2 - B.half), n = Math.max(2, Math.min(9, side * .62 / gap | 0));
    for (const dir of [-1, 1]) for (let i = 0; i < n; i++) { const bx = W / 2 + dir * (S.w / 2 + U * .05 + i * gap + (i / 3 | 0) * gap * .5); x.fillStyle = '#0a0a0c'; x.beginPath(); x.arc(bx, py + ph * .06, U * .0095, 0, TAU); x.fill(); x.strokeStyle = '#5a5c64'; x.stroke(); x.fillStyle = i === (dir < 0 ? 1 : 2) ? '#7db4ff' : '#3a3c44'; x.beginPath(); x.arc(bx, py - ph * .17, U * .003, 0, TAU); x.fill(); }
    x.fillStyle = '#c9ccd6'; x.font = `700 ${U * .026}px Rubik,system-ui,sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; if (W > H) x.fillText('HUPPIO', X(-B.half, B.top), py);
    // Tuşların arkasındaki kırmızı keçe ve yuva.
    x.fillStyle = '#050506'; x.beginPath(); x.moveTo(X(-B.half - U * .004, B.y), B.y - U * .006); x.lineTo(X(B.half + U * .004, B.y), B.y - U * .006); x.lineTo(X(B.half + U * .004, B.y + B.h), B.y + B.h + B.lip * 1.3); x.lineTo(X(-B.half - U * .004, B.y + B.h), B.y + B.h + B.lip * 1.3); x.closePath(); x.fill();
    x.fillStyle = '#8e1f2c'; x.fillRect(X(-B.half, B.y), B.y - U * .006, X(B.half, B.y) - X(-B.half, B.y), U * .006);
    const K = this.keys(); for (const k of K) k.black ? this.blackKey(x, k) : this.whiteKey(x, k);
    if (!B.sh) return c;
    // Şerit: çalınabilen aralığın dışı sönüktür.
    const p = U * .008; x.fillStyle = '#0b0d11'; x.beginPath(); x.roundRect(W / 2 - B.body - p, B.strip - p, B.body * 2 + p * 2, B.sh + p * 2, U * .01); x.fill(); const lo = Math.min(...K.map(k => k.m)), hi = Math.max(...K.map(k => k.m));
    for (const black of [false, true]) for (let m = 21; m <= 108; m++) if (isBlack(m) === black) { const s = this.stripKey(m), out = m < lo || m > hi; x.fillStyle = black ? out ? '#24262b' : '#0c0d10' : out ? '#777a80' : '#f3f1ec'; x.fillRect(s.x, B.strip, s.w, s.h); }
    return c;
  },
  screenBox() { const { W, U } = this, B = this.pianoBox(), h = (B.y - B.top) * .62, w = U * .3; return { x: W / 2 - w / 2, y: B.top + (B.y - B.top) * .17, w, h }; },
  pianoDraw(x) { if (!this.recitalOn()) { this.pianoPaint(x); return; } this.recitalDraw(x, (bars, next) => this.pianoPaint(x, bars, next)); },
  // bars, tourNext: yolculukta düşen notalar ve sıradaki tuş. Üç boyutlu sahne yoksa true döner.
  pianoPaint(x, bars = null, tourNext = null) {
    const { U, W } = this, B = this.pianoBox(), K = this.keys(), L = this.lessonNow(), next = L ? K.find(k => k.m === L.list[L.i].m) : tourNext, scene = this.view?.scene?.concert ? this.view.scene : null, pulse = .5 + .5 * Math.sin(this.clock * 6); if (scene) this.pianoScene(x, scene, B, K, L, next, pulse, bars); else x.drawImage(this.pianoBase(), 0, 0);
    // Yanan beyaz tuşun yanındaki siyahlar üstte kalsın diye yeniden çizilir.
    const gold = ['#ffe58a', '#ffc21f'], tone = k => k.hit > .05 ? k.black ? DEEP : BLUE : k === next ? gold : null, lit = K.filter(tone);
    if (!scene) for (const k of lit) if (!k.black) { this.whiteKey(x, k, null); x.globalAlpha = k.hit > .05 ? Math.min(1, k.hit * 1.6) : .55 + .45 * pulse; this.whiteKey(x, k, tone(k)); x.globalAlpha = 1; }
    if (!scene) for (const k of K) if (k.black && (tone(k) || lit.some(n => !n.black && Math.abs(n.m - k.m) === 1))) this.blackKey(x, k, tone(k));
    const w = K[0].kw, size = Math.min(U * .034, w * .4); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${size}px Rubik,system-ui,sans-serif`; const ly = B.y + B.h * .92; for (const k of K) if (!k.black) { x.fillStyle = k.hit > .05 ? '#0b2f73' : '#6d6a63'; x.fillText(T.notes[WHITE.indexOf(k.m % 12)], W / 2 + (k.u + k.kw / 2) * this.tilt(ly), ly + (k.hit > .05 ? B.lip * .7 : 0)); }
    if (B.sh) for (const black of [false, true]) for (const k of lit) if (k.black === black || !black) { const s = this.stripKey(k.m); if (k.black !== black) continue; x.fillStyle = (tone(k) || BLUE)[1]; x.fillRect(s.x, B.strip, s.w, s.h); if (!black) for (const m of [k.m - 1, k.m + 1]) if (isBlack(m)) { const b = this.stripKey(m); x.fillStyle = '#0c0d10'; x.fillRect(b.x, B.strip, b.w, b.h); } }
    // Ekranda basılan notalar; öğrenirken sıradaki nota ve kaç nota kaldığı.
    const S = this.screenBox(), on = K.filter(k => k.on).sort((a, b) => a.m - b.m), t = L ? `${noteName(L.list[L.i].m)}   ${L.i + 1}/${L.list.length}` : on.length ? on.slice(0, 5).map(k => noteName(k.m)).join(' ') : this.lastNote ? noteName(this.lastNote) : '♪'; x.fillStyle = L ? '#ffcb2e' : '#8fc0ff'; x.globalAlpha = on.length || L ? 1 : .5; x.font = `700 ${Math.min(S.h * .52, S.w * 1.5 / t.length)}px Rubik,system-ui,sans-serif`; x.fillText(t, W / 2, S.y + S.h * .54); x.globalAlpha = 1;
    if (next) { const X = W / 2 + (next.u + next.kw / 2) * this.tilt(B.y), Y = B.y - U * (.035 + .02 * pulse), r = U * .026; x.fillStyle = '#ffcb2e'; x.strokeStyle = '#1c1430'; x.lineWidth = U * .008; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y + r * 1.4); x.lineTo(X - r, Y); x.lineTo(X + r, Y); x.closePath(); x.stroke(); x.fill(); }
    if (L?.won && this.clock - L.won < 3) this.label(x, T.tuneDone, W / 2, B.top - U * .07, U * .06, '#7dff9b'); return !scene;
  },
  // Üç boyutlu salon. Alttaki şerit düz çizimdekiyle aynıdır; sıradaki tuştan sonra gelecek tuş da hafifçe sararır.
  pianoScene(x, scene, B, K, L, next, pulse, bars) {
    const { W } = this, now = this.clock, dt = Math.min(.1, Math.max(0, now - (this.seen3 ?? now))), then = L && L.list[L.i + 1], hits = this.struck || []; this.seen3 = now; this.struck = [];
    scene.seat(this, B, K, this.screenBox()); scene.draw(x, { K, hits, next, soon: then && then.m !== next?.m ? K.find(k => k.m === then.m) : null, pulse, mood: L?.won && now - L.won < 3 || this.tour_?.phase === 'son' && this.tour_.won ? 'joy' : '', bars, t: now, dt }); if (!B.sh) return; const s = this.strip_ ||= this.pianoStrip(), p = Math.ceil(this.U * .02); x.drawImage(s, 0, B.strip - p, W, s.height);
  },
  pianoStrip() { const B = this.pianoBox(), p = Math.ceil(this.U * .02), c = document.createElement('canvas'); c.width = this.W; c.height = Math.ceil(B.sh + p * 2); c.getContext('2d').drawImage(this.pianoBase(), 0, p - B.strip); return c; },
  // Yarı saydam elin üstünde parmak uçları: beyaz halka bekler, mavi dolu basar.
  pianoFront(x, hands) {
    const { U } = this, F = this.fingers_; if (!F) return; for (const t of hands) { const id = this.ids.get(t), r = Math.max(U * .011, t.hs * .085); for (const k of TIPS) { const f = F.get(id + '/' + k), p = t.l[k]; if (!f || !f.key && this.clock - f.open > .35) continue; x.beginPath(); x.arc(p.x, p.y, f.key ? r * 1.15 : r, 0, TAU); x.fillStyle = f.key ? '#2f7bf0' : '#ffffff40'; x.fill(); x.lineWidth = r * .3; x.strokeStyle = '#1c143080'; x.stroke(); x.lineWidth = r * .2; x.strokeStyle = '#fff'; x.stroke(); } }
  },
});
