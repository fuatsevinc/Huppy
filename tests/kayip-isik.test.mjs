// Kayıp ışık: hikâye baştan sona oynanır, yanlışlar bölümü yeniden başlatır, yazılar on dilde tamdır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/data/catalog.js';
import { Game } from '../src/engine/games.js';
import { CHAPTERS, RULES, STORY } from '../src/engine/beacon.js';
import { Touch } from '../src/engine/touch.js';
const DT = 1 / 30, SCREENS = [[1280, 720], [1280, 590], [960, 720], [640, 1280], [640, 960], [720, 960]];
// Tek parmaklı oyuncu: kamerada iz aynı kalır, yeri değişir; dokunmada her dokunuş yeni izdir.
const make = (mode, touch, W = 1280, H = 720) => {
  const g = new Game('beacon', W, H, null, { touch, mode }), l = p => Array.from({ length: 21 }, () => ({ ...p, z: 0 })); let hand = { l: l({ x: W / 2, y: H * .15 }), hs: 80 };
  const step = (p, n = 1) => { for (let i = 0; i < n && !g.over; i++) { if (p) hand.l = l(p); g.update(DT, p ? [hand] : []); } }, tap = p => { if (touch) { g.update(DT, [{ l: l(p), hs: 80, tap: true }]); step(null, 2); } else { step(p, 20); step({ x: W / 2, y: H * .15 }, 3); } };
  g.wait = 0; step({ x: W / 2, y: H * .15 }, 2); g.wait = 0; step({ x: W / 2, y: H * .15 }); return { g, step, tap, Q: () => g.beacon_, px: p => ({ x: p.x * W, y: p.y * H }) };
};
// O anki bölümü kusursuz oynar.
const play = {
  ruzgar(s) { const { g } = s, Q = s.Q(); while (g.beaconNow() === 'ruzgar' && Q.phase === 'oyna') { const near = Q.stuff.filter(o => !o.gone).map(o => ({ o, ...g.beaconThing(o) })).filter(p => p.x > g.W * .1 && p.x < g.W * .75), star = near.filter(p => p.o.star).sort((a, b) => a.x - b.x)[0], bad = near.filter(p => !p.o.star && p.x < g.W * .55)[0]; let y = star ? star.y : g.H * .55; if (bad && Math.abs(bad.y - y) < g.U * .2) y = bad.y + (bad.y > g.H * .58 ? -1 : 1) * g.U * .24; s.step({ x: g.W * .24, y }); } },
  magara(s) { const { g } = s, Q = s.Q(); let n = 0; while (g.beaconNow() === 'magara' && Q.phase === 'oyna' && n++ < 4000) { if (Q.t > 2.7 && Q.show >= Q.song.length && Q.wait <= 0) s.tap(g.beaconGems()[Q.song[Q.at]]); else s.step({ x: g.W / 2, y: g.H * .15 }); } },
  kaplumbaga(s) { const { g } = s, Q = s.Q(), R = g.beaconRoad(); let at = s.px(R.from), n = 0; while (g.beaconNow() === 'kaplumbaga' && Q.phase === 'oyna' && n++ < 9000) { if (Q.eye === 'uyku') { const to = Q.got ? s.px(R.to) : s.px(Q.orb), d = Math.hypot(to.x - at.x, to.y - at.y), k = Math.min(1, g.U * .02 / (d || 1)); at = Q.got ? { x: at.x + (to.x - at.x) * k, y: at.y + (to.y - at.y) * k } : to; } s.step(at); } },
  puf(s) { const { g } = s, Q = s.Q(), P = g.beaconPuf(); let n = 0; while (g.beaconNow() === 'puf' && Q.phase === 'oyna' && n++ < 4000) s.step({ x: P.x + Math.sin(n * .5) * P.r * .7, y: P.y }); },
  fener(s) { const { g } = s, Q = s.Q(); s.step({ x: 5, y: 5 }, 40); let n = 0; while (g.beaconNow() === 'fener' && Q.phase === 'oyna' && n++ < 20) { const o = Q.orbs.find(o => !o.on), L = g.beaconLamp(); s.step(s.px(o)); s.step(L, 40); s.step({ x: 5, y: 5 }, 2); } },
};
const chapter = (s, name) => { let n = 0; while (s.g.beaconNow() !== name && n++ < 20000) { const now = s.g.beaconNow(); if (typeof now === 'string' && s.Q().phase === 'oyna') play[now](s); else s.step(null, 5); s.g.wait = 0; } assert.equal(s.g.beaconNow(), name); };

test('kayıp ışık: iki sürüm de kamerayla ve dokunarak sonuna kadar oynanır', () => {
  for (const mode of Object.keys(RULES)) for (const touch of [true, false]) for (const [W, H] of [[1280, 720], [640, 1280]]) {
    const s = make(mode, touch, W, H), { g } = s, seen = new Set(); let n = 0; while (!g.over && n++ < 20000) { const now = g.beaconNow(); if (now !== undefined) seen.add(now); if (typeof now === 'string' && s.Q().phase === 'oyna') { play[now](s); assert.equal(s.Q().phase, 'oldu', `${mode} ${touch} ${W} ${now}`); } else s.step(null, 5); g.wait = 0; }
    assert.ok(g.over); assert.deepEqual([...seen], STORY); assert.ok(g.score >= g.stars[1], `${mode} ${touch} ${W}: ${g.score}`);
  }
});
test('kayıp ışık: oyun başta el ister, hikâye sayfasında el indirilince beklemez', () => { const s = make('macera', false), { g } = s; assert.equal(g.beaconNow(), 0); s.step(null, 30 * 4); assert.ok(!g.ask); s.step(null, 30 * 8); assert.ok(g.beacon_.step > 0); });
test('kayıp ışık: ok düğmesi sayfayı çevirir, basılı kalan parmak iki sayfa atlamaz', () => {
  for (const touch of [true, false]) { const s = make('macera', touch), { g } = s, N = g.beaconPlace().next; s.step(null, 20); s.tap(N); assert.equal(g.beacon_.step, 1); }
  const t = new Touch(), g = new Game('beacon', 1280, 720, null, { touch: true, mode: 'macera' }); g.wait = 0; const go = n => { for (let i = 0; i < n; i++) g.update(DT, t.hands(g, DT)); }, N = g.beaconPlace().next; go(20); t.press(1, N.x, N.y); go(40); assert.equal(g.beacon_.step, 1); t.release(1); go(2); t.key('1', true, g); go(2); assert.equal(g.beacon_.step, 2);
});
test('kayıp ışık: can bitince yalnızca o bölüm, girişteki puanla yeniden başlar; masalda can gitmez', () => {
  for (const mode of ['macera', 'masal']) {
    const s = make(mode, true), { g } = s; chapter(s, 'magara'); const Q = s.Q(), from = g.score; assert.equal(Q.from, from); let n = 0;
    for (let k = 0; k < 3; k++) { while ((Q.show < Q.song.length || Q.wait > 0 || Q.t < 2.7) && n++ < 3000) s.step(null); s.tap(g.beaconGems()[(Q.song[0] + 1) % 4]); }
    if (mode === 'masal') { assert.equal(Q.phase, 'oyna'); continue; } assert.equal(Q.phase, 'yeniden'); assert.ok(!g.over); s.step(null, 80); assert.equal(g.beaconNow(), 'magara'); assert.equal(Q.phase, 'oyna'); assert.equal(g.lives, 3); assert.equal(g.score, from);
  }
});
test('kayıp ışık: kaplumbağa uyanıkken titreme sayılmaz, el gezerse ışık başa döner', () => {
  const s = make('macera', true), { g } = s; chapter(s, 'kaplumbaga'); const Q = s.Q(), a = s.px(Q.orb); s.step(a, 85); assert.ok(Q.got); Q.eye = 'uyanik'; Q.left = 1.7; for (let i = 0; i < 40; i++) s.step({ x: a.x + Math.sin(i) * g.U * .02, y: a.y }); assert.equal(g.lives, 3); assert.ok(Q.got);
  s.step({ x: a.x + g.U * .2, y: a.y }); assert.equal(g.lives, 2); assert.ok(!Q.got); assert.deepEqual(Q.orb, g.beaconRoad().from);
});
test('kayıp ışık: kristal şarkısında aynı kristal arka arkaya gelmez', () => { const s = make('macera', true); chapter(s, 'magara'); for (let k = 0; k < 40; k++) { s.g.beaconSong(); s.Q().song.forEach((v, i, a) => assert.ok(!i || v !== a[i - 1])); } });
test('kayıp ışık: ekran dönünce hikâye ve puan korunur, yerler her ekrana sığar', () => {
  const s = make('macera', true); chapter(s, 'magara'); const r = s.g.turned(640, 1280, {}); assert.equal(r.beacon_, s.g.beacon_); assert.equal(r.score, s.g.score);
  for (const [W, H] of SCREENS) { const g = new Game('beacon', W, H, null, { touch: true, mode: 'macera' }), P = g.beaconPlace(), G = g.beaconGems(), L = g.beaconLamp(), low = H * (W > H ? .95 : .92); for (const c of [P.next, ...G]) assert.ok(c.x - c.r > 0 && c.x + c.r < W && c.y - c.r > H * .15 && c.y + c.r < low, `${W}x${H}`); for (const a of G) for (const b of G) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r, `${W}x${H}`); assert.ok(P.box.y > H * .4 && P.box.y + P.box.h < low); assert.ok(L.y - L.r > g.U * .1); }
});
test('kayıp ışık: on dilin yazıları tamdır', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const { play: p, games } = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(p.beaconPages).size, STORY.length - CHAPTERS.length, l); for (const k of ['beaconNames', 'beaconHow', 'beaconWords']) assert.equal(new Set(p[k]).size, 5, l + k); assert.ok(p.beaconCalm); assert.deepEqual(Object.keys(p.versions.beacon), Object.keys(RULES)); assert.equal(games.beacon.tips.length, 4); }
});
