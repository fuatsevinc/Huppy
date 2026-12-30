// Kayıp oyuncaklar: çizili çocuk odasında üst kartta gösterilen oyuncağı bul.
// Kamera görüntüsü yalnızca duvardaki aynada görünür; kişiyi arka plandan ayıran ek bir model inmez.
import { fill, T } from '../i18n/oyun.js';
import { GAMES, Game, SPRITES, sprite, sticker } from './games.js';
import './more.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), INK = '#1c1430', mixed = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
GAMES.push({ id: 'seek', icon: 'ayı', art: ['yıldız'], time: 60, load: root => import('./seek3d.js').then(m => m.open(root)), modes: [{ id: 'bul', stars: [6, 14, 22] }, { id: 'golge', stars: [5, 12, 20] }, { id: 'dolap', stars: [3, 7, 12] }, { id: 'fener', stars: [4, 9, 15] }] });
const NEW = ['ördek', 'ayı', 'araba', 'roket', 'küp', 'gemi']; SPRITES.push(...NEW);
export const TOYS = [...NEW, 'top', 'davul', 'trompet', 'gitar', 'yıldız', 'piyano'];
const LIFT = { 4: .17, 5: .13, 6: .17, 7: -.2 }, SMALL = { 5: .9, 7: .68 }, HOLD = .45, SHOW = 1.4, COUNT = [5, 6, 8, 10, 10];
// On yer: ilk sekizi kapaklı eşya (dolap sürümünde oyuncaklar bunların içinde), son ikisi yerdeki halı ya da raf.
// Yatayda duvar sırası ve yer sırası, dikeyde üç sütun dört sıra. [x, y] odanın içindeki paydır.
const WIDE = [[.1, .2], [.3, .2], [.7, .2], [.9, .2], [.095, .76], [.4, .76], [.565, .76], [.865, .76], [.25, .8], [.715, .8]], TALL = [[.17, .12], [.83, .12], [.17, .38], [.83, .38], [.17, .63], [.83, .63], [.17, .88], [.7, .88], [.5, .38], [.5, .63]];

Object.assign(Game.prototype, {
  seekPlace() {
    const { U, W, H } = this, tall = H > W, y0 = tall ? U * .56 : H * .3, y1 = tall ? H * .985 : H * .97, h = y1 - y0, cw = tall ? W * .27 : Math.min(W * .155, h * .4), ch = tall ? h * .21 : h * .39;
    return { tall, floor: tall ? y0 + h * .5 : y0 + h * .5, cw, ch, r: Math.min(cw, ch) * .36, mirror: { x: W / 2, y: y0 + h * (tall ? .12 : .2), rx: cw * (tall ? .42 : .52), ry: ch * .52 }, card: tall ? { x: W / 2, y: U * .43, s: U * .2 } : { x: W * .44, y: H * .135, s: H * .22 }, at: (tall ? TALL : WIDE).map(([x, y]) => ({ x: x * W, y: y0 + y * h })) };
  },
  // Oyuncakların dokunulan yerleri.
  seekSpots() { const S = this.seek_, P = this.seekPlace(); return S ? S.toys.map(t => ({ t, x: P.at[t.at].x, y: P.at[t.at].y - P.ch * (LIFT[t.at] || 0), r: P.r * (SMALL[t.at] || 1) })) : []; },
  // Yakından bakılabilecekler (closeup.js). Aranan oyuncak belli olmasın diye odadaki bütün oyuncaklar gösterilir.
  seekCloseups() { return (this.seek_?.toys || []).map(t => ({ name: t.kind })); },
  seekRoom() {
    // Kamerada çadırın önünde ekran düğmeleri durur, bu yüzden orada oyuncak olmaz.
    const hide = this.mode.id === 'dolap', free = [...Array(hide ? 8 : 10).keys()].filter(i => this.touch || i !== 7), n = Math.min(free.length, hide ? 8 : COUNT[Math.min(4, this.level - 1)]), kinds = mixed(TOYS).slice(0, n), last = this.seek_?.target;
    this.seek_ = { toys: mixed(free).slice(0, n).map((at, i) => ({ at, kind: kinds[i], hold: 0, open: 0, show: 0, no: 0 })), target: kinds.find(k => k !== last), found: 0, goal: hide ? 4 : Math.max(3, n - 2), fly: null, age: 0 };
  },
  seek(dt, hands) {
    this.stars = this.mode.stars; if (!this.seek_) this.seekRoom(); const S = this.seek_, hide = this.mode.id === 'dolap', slow = this.mode.id === 'fener'; S.age += dt;
    this.tips = this.touch ? [] : hands.map(h => h.l[8]); const tip = hands[0]?.l[8]; if (tip) this.light = { x: tip.x / this.W, y: tip.y / this.H };
    for (const t of S.toys) { t.no = Math.max(0, t.no - dt); if (hide) { t.show = Math.max(0, t.show - dt); t.open = clamp(t.open + (t.show > 0 || t.gone ? dt * 5 : -dt * 4), 0, 1); } }
    if (S.fly) { S.fly.t += dt; if (S.fly.t < .8) return; S.fly = null; if (S.found >= S.goal) { if (this.level < 5) { this.level++; this.banner = { t: fill(T.level, { n: this.level }), at: this.clock }; } this.say('level'); this.seekRoom(); } else S.target = mixed(S.toys.filter(t => !t.gone))[0].kind; return; }
    if (S.age < .5) return;
    for (const s of this.seekSpots()) {
      const { t } = s; if (t.gone || t.show > 0) continue; const R = hide ? this.seekPlace().cw * .5 : this.seekPlace().r * 1.2, over = h => Math.hypot(h.l[8].x - s.x, h.l[8].y - s.y) < R;
      // Dokunuş hemen sayılır. Kamerada ve el fenerinde parmak kısa süre durur; üstünden geçmek seçmez.
      const tap = this.touch && !slow, on = hands.some(h => over(h) && (!tap || h.tap)); if (!on) { t.hold = Math.max(0, t.hold - dt * 3); t.lock = false; continue; } if (t.lock) continue; t.hold += dt; if (tap || t.hold >= HOLD) { t.hold = 0; t.lock = true; this.seekPick(s); return; }
    }
  },
  seekPick({ t, x, y }) {
    const S = this.seek_; if (this.mode.id === 'dolap') { t.show = SHOW; this.say('tick'); }
    if (t.kind !== S.target) { t.no = .5; if (this.mode.id !== 'dolap') { this.series = 0; this.say('miss'); } return; }   // yanlışta puan gitmez
    t.gone = true; S.found++; S.fly = { kind: t.kind, at: t.at, t: 0 }; this.gain(1, x, y); this.burst(x, y, '#ffcb2e', 22); this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('catch', 1 + Math.min(10, this.series) * .04);
    if (this.series % 5 === 0) { this.score += 2; this.pops.push({ t: fill(T.series, { n: this.series }) + ' +2', x: this.W / 2, y: this.H * .5, age: 0, c: '#7dff9b' }); this.confetti(); this.say('star'); }
  },
  // Üç boyutlu oda (seek3d.js): kapaklar ve oyuncaklar aynı kurallardan beslenir, yalnızca çizim değişir.
  seekDeep(x, scene, P, spots) {
    const { U, W, H } = this, S = this.seek_, hide = this.mode.id === 'dolap', t = this.clock, dt = clamp(t - (this.seekT ?? t), 0, .2), p = this.light || { x: .5, y: .5 }, sad = spots.some(s => s.t.no > 0); this.seekT = t;
    const doors = Array.from({ length: 8 }, (_, i) => { const s = spots.find(s => s.t.at === i); return !hide ? 1 : s ? s.t.open * s.t.open * (3 - 2 * s.t.open) : 0; });
    const toys = spots.filter(s => !s.t.gone && !(hide && s.t.open < .1)).map(s => ({ kind: s.t.kind, img: sprite(s.t.kind), at: s.t.at, r: s.r, x: s.x, y: s.y + (hide && (s.t.at === 4 || s.t.at === 6) ? (1 - s.t.open) * s.r * .7 : 0), a: s.t.no > 0 && !hide ? Math.sin(s.t.no * 40) * .16 : 0 }));
    x.drawImage(scene.render({ P, W, H, U, cam: !this.touch, toys, doors, mood: S?.fly ? 'sevinc' : sad ? 'saskin' : 'bak', look: [clamp((p.x - .5) * 1.6, -.8, .8), clamp((.4 - p.y) * 1.4, -.8, .8)], t, dt }), 0, 0, W, H);
  },
  seekDraw(x) {
    const { U, W, H } = this, S = this.seek_, P = this.seekPlace(), { cw, ch, r, mirror: M, card } = P, mode = this.mode.id, hide = mode === 'dolap', t0 = this.clock;
    const rect = (X, Y, w, h, q, c, line = true) => { x.beginPath(); x.roundRect(X, Y, Math.max(0, w), Math.max(0, h), Math.min(q, w / 2, h / 2)); x.fillStyle = c; x.fill(); if (line) x.stroke(); }, path = (c, ...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); };
    const toy = (kind, X, Y, R, a = 0) => { const s = R / 80 * 240; x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(sticker(kind), -s / 2, -s / 2, s, s); x.restore(); };
    x.save(); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = U * .006;
    const scene = this.view?.scene, spots = this.seekSpots(), here = i => spots.find(s => s.t.at === i); if (scene) this.seekDeep(x, scene, P, spots); else {
    // Duvar ve yer; kamerada aynanın içi boş bırakılır, arkadaki görüntü oradan görünür.
    const hole = () => { x.beginPath(); x.rect(0, 0, W, H); if (!this.touch) x.ellipse(M.x, M.y, M.rx, M.ry, 0, 0, TAU); }; hole();
    // Aynanın içini boş bırak. Işık ve ahşap çizgileri yalnızca odada kalır.
    const wall = x.createLinearGradient(0, 0, 0, P.floor);
    wall.addColorStop(0, '#9683df'); wall.addColorStop(.48, '#c6b5f7'); wall.addColorStop(1, '#9685cf');
    x.fillStyle = wall; x.fill('evenodd'); x.save(); hole(); x.clip('evenodd');
    x.fillStyle = '#ffffff19';
    for (let i = 0; i < W; i += U * .16) x.fillRect(i, 0, U * .08, P.floor);
    const floor = x.createLinearGradient(0, P.floor, 0, H);
    floor.addColorStop(0, '#995b48'); floor.addColorStop(.2, '#e99c65'); floor.addColorStop(1, '#ffc58f');
    x.fillStyle = floor; x.fillRect(0, P.floor, W, H - P.floor);
    for (let y = P.floor + U * .09, i = 0; y < H; y += U * .1, i++) {
      x.fillStyle = '#783e3044'; x.fillRect(0, y, W, U * .005);
      for (let j = (i % 2) * U * .32; j < W; j += U * .64) x.fillRect(j, y - U * .1, U * .004, U * .1);
      x.fillStyle = '#fff9df66'; x.fillRect(0, y + U * .005, W, U * .003);
    }
    x.fillStyle = '#fff4e2'; x.fillRect(0, P.floor - U * .02, W, U * .026);
    x.restore();
    if (this.touch) { const g = x.createLinearGradient(M.x - M.rx, M.y - M.ry, M.x + M.rx, M.y + M.ry); g.addColorStop(0, '#e8fbff'); g.addColorStop(.5, '#a9dff0'); g.addColorStop(1, '#d8f5ff'); x.fillStyle = g; x.beginPath(); x.ellipse(M.x, M.y, M.rx, M.ry, 0, 0, TAU); x.fill(); }
    for (const [c, w] of [[INK, .034], ['#ffcb2e', .022]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.ellipse(M.x, M.y, M.rx, M.ry, 0, 0, TAU); x.stroke(); } x.strokeStyle = INK; x.lineWidth = U * .006;

    const w = cw, h = ch, L = i => P.at[i].x - w / 2, Y = i => P.at[i].y - h / 2;
    // Eşyanın arkası, içindeki oyuncak, sonra kapağı. o: ne kadar açık (0 kapalı).
    const back = [
      (X, y) => { rect(X, y, w, h, 8, '#fff'); rect(X + w * .06, y + h * .06, w * .88, h * .88, 4, '#7fd4ff'); x.fillStyle = '#8fdc6a'; x.fillRect(X + w * .07, y + h * .7, w * .86, h * .23); },
      (X, y) => rect(X, y, w, h, 8, '#7a4a2b'), (X, y) => rect(X, y, w, h, 10, '#1f7a70'), (X, y) => rect(X, y, w, h, 10, '#5a3a9c'),
      (X, y) => rect(X + w * .04, y + h * .1, w * .92, h * .5, 14, '#5b2413'), (X, y) => { rect(X, y, w, h, 10, '#2b6fd6'); rect(X + w * .07, y + h * .06, w * .86, h * .6, 6, '#173f80'); }, (X, y) => rect(X + w * .04, y + h * .1, w * .92, h * .5, 22, '#7d5220'),
      (X, y) => path('#3a1f6b', [X + w / 2, y - h * .08], [X + w * 1.02, y + h], [X - w * .02, y + h])];
    const front = [
      (X, y, o) => { const q = w * (.5 - .32 * o); for (const k of [0, 1]) { rect(k ? X + w - q : X, y + h * .02, q, h * .94, 10, '#ff5d7a'); x.fillStyle = '#d93a5a'; for (let i = 1; i < 3; i++) x.fillRect((k ? X + w - q : X) + q * i / 3, y + h * .06, U * .005, h * .84); } rect(X - w * .05, y - h * .05, w * 1.1, h * .08, 9, '#ffcb2e'); },
      (X, y, o) => { const q = w * (1 - .84 * o); rect(X, y, q, h, 8, '#e0a33a'); if (q > w * .3) { const k = q / w; rect(X + w * .1 * k, y + h * .1, w * .8 * k, h * .8, 4, '#9be3ff'); path('#5fbf6a', [X + w * .1 * k, y + h * .9], [X + w * .38 * k, y + h * .42], [X + w * .58 * k, y + h * .7], [X + w * .7 * k, y + h * .55], [X + w * .9 * k, y + h * .9]); x.fillStyle = '#ffcb2e'; x.beginPath(); x.ellipse(X + w * .72 * k, y + h * .3, w * .09 * k, w * .09, 0, 0, TAU); x.fill(); } },
      (X, y, o) => { const q = w * .5 * (1 - .78 * o); for (const k of [0, 1]) { const a = k ? X + w - q : X; rect(a, y, q, h, 8, '#2fc4b2'); if (o < .6) { rect(a + q * .16, y + h * .1, q * .68, h * .8, 6, '#54dccb'); x.fillStyle = '#ffcb2e'; x.beginPath(); x.arc(k ? a + q * .12 : a + q * .88, y + h * .5, U * .009, 0, TAU); x.fill(); x.stroke(); } } },
      (X, y, o) => { const q = h * (1 - .8 * o); rect(X, y, w, q, 10, '#a77bff'); x.fillStyle = '#8455e6'; for (let i = 1; i < 6; i++) x.fillRect(X + w * .05, y + q * i / 6, w * .9, U * .005); rect(X + w * .36, y + q - h * .1, w * .28, h * .06, 6, '#ffcb2e'); },
      (X, y, o) => { rect(X, y + h * .52, w, h * .48, 12, '#e8622c'); rect(X, y + h * .7, w, h * .08, 2, '#ffcb2e'); const v = y + h * (.22 - .3 * o); rect(X - w * .02, v, w * 1.04, h * (.32 - .2 * o), 16, '#ff8a4a'); if (o < .5) rect(X + w * .42, y + h * .46, w * .16, h * .16, 5, '#ffcb2e'); },
      (X, y, o) => { const v = y + h * (.06 + .56 * o), q = h * (.6 - .22 * o); rect(X + w * .05, v, w * .9, q, 8, '#5b9bff'); rect(X + w * .36, v + q * .42, w * .28, h * .06, 6, '#ffcb2e'); if (o < .7) { rect(X + w * .05, y + h * .71, w * .9, h * .23, 8, '#5b9bff'); rect(X + w * .36, y + h * .8, w * .28, h * .05, 6, '#ffcb2e'); } },
      (X, y, o) => { rect(X, y + h * .5, w, h * .5, 22, '#e2a64e'); x.save(); x.strokeStyle = '#a86f22'; for (let j = 1; j < 4; j++) { x.beginPath(); for (let i = 0; i <= 12; i++) x.lineTo(X + w * (.05 + .9 * i / 12), y + h * (.5 + .12 * j + (i % 2 ? .02 : -.02))); x.stroke(); } x.restore(); const q = w * (1.04 - .72 * o); rect(X - w * .02, y + h * .2, q, h * .42, 26, '#ff9ac0'); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) if ((i + .5) * w * .26 < q - 8) { x.beginPath(); x.arc(X + (i + .5) * w * .26, y + h * (i % 2 ? .48 : .34), w * .035, 0, TAU); x.fill(); } },
      (X, y, o) => { const m = X + w / 2, g = w * .3 * o; for (const k of [-1, 1]) path(k < 0 ? '#ffd84a' : '#ff8a4a', [m, y - h * .08], [m + k * w * .52, y + h], [m + k * g, y + h], [m + k * g * .35, y + h * .5]); path('#ff3d5a', [m, y - h * .08], [m, y - h * .24], [m + w * .16, y - h * .16]); }];
    for (const i of [8, 9]) { const p = P.at[i]; x.fillStyle = '#00000022'; if (p.y < P.floor) rect(p.x - w * .5, p.y + r * .9, w, h * .09, 8, '#e0a33a'); else { x.fillStyle = '#7fd4ff'; x.beginPath(); x.ellipse(p.x, p.y + r * .75, w * .44, h * .16, 0, 0, TAU); x.fill(); x.stroke(); } }
    const put = s => { if (!s || s.t.gone || hide && s.t.open < .1) return; const wob = s.t.no > 0 && !hide ? Math.sin(s.t.no * 40) * .18 : Math.sin(t0 * 1.6 + s.t.at) * .04; toy(s.t.kind, s.x, s.y + (hide && (s.t.at === 4 || s.t.at === 6) ? (1 - s.t.open) * r * .7 : 0), s.r, wob); };
    // Bulunan oyuncağın yeri boş kalır, kapağı açık durur.
    for (let i = 0; i < 8; i++) { const s = here(i), o = !hide ? 1 : s ? s.t.open : 0; back[i](L(i), Y(i)); put(s); front[i](L(i), Y(i), o); }
    put(here(8)); put(here(9)); }
    if (mode === 'fener' && S && !this.over) { const p = this.light || { x: .5, y: .6 }, X = p.x * W, y = p.y * H, R = U * (P.tall ? .24 : .21), g = x.createRadialGradient(X, y, R * .55, X, y, R); g.addColorStop(0, '#0a071c00'); g.addColorStop(1, '#0a071cf4'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    for (const s of spots) if (s.t.hold > .04 && !s.t.gone) { for (const [c, k] of [[INK, .024], ['#ffcb2e', .014]]) { x.strokeStyle = c; x.lineWidth = U * k; x.beginPath(); x.arc(s.x, s.y, r * 1.2, -TAU / 4, -TAU / 4 + TAU * clamp(s.t.hold / HOLD, 0, 1)); x.stroke(); } }
    // Kamerada parmak ucunun yeri: eliyle nereyi gösterdiğini oyuncu odanın içinde de görür.
    if (!this.over) for (const p of this.tips || []) for (const [c, q] of [[INK, .030], ['#fff', .025], ['#ffcb2e', .015]]) { x.fillStyle = c; x.beginPath(); x.arc(p.x, p.y, U * q, 0, TAU); x.fill(); }
    if (S && !this.over) {
      const s = card.s, ok = !!S.fly; x.strokeStyle = ok ? '#1fc24a' : INK; x.lineWidth = U * .011; rect(card.x - s / 2, card.y - s / 2, s, s, U * .035, '#fff');
      if (!ok) { const q = s * .4 / 80 * 200; x.drawImage(mode === 'golge' ? this.shadowOf(S.target) : sprite(S.target), card.x - q / 2, card.y - q / 2, q, q); }
      for (let i = 0; i < S.goal; i++) { x.fillStyle = i < S.found ? '#1fc24a' : '#fff'; x.strokeStyle = INK; x.lineWidth = U * .005; x.beginPath(); x.arc(card.x + s * .5 + U * .03 + (i / 4 | 0) * U * .034, card.y - s * .36 + (i % 4) * s * .24, U * .012, 0, TAU); x.fill(); x.stroke(); }
      if (ok) { const f = clamp(S.fly.t / .5, 0, 1), e = f * f * (3 - 2 * f), a = P.at[S.fly.at]; toy(S.fly.kind, a.x + (card.x - a.x) * e, a.y + (card.y - a.y) * e - Math.sin(f * Math.PI) * U * .08, r + (s * .4 - r) * e + Math.sin(f * Math.PI) * r * .3); }
    }
    x.restore();
  },
  // Oyuncağın gölgesi: resmin kendi biçimi koyu renge boyanır.
  shadowOf(kind) { const C = this.shades ||= {}, img = sprite(kind); if (C[kind]) return C[kind]; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 200; x.drawImage(img, 0, 0, 200, 200); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3b2f63'; x.fillRect(0, 0, 200, 200); if (img.naturalWidth) C[kind] = c; return c; },
});
