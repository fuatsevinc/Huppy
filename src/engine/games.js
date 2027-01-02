// Elle oynanan oyunlar. Koordinatlar video pikseli, süreler saniyedir.
// Yazılar src/i18n/diller/ içindedir; T, sayfanın dilindeki metindir.
import { T, fill, nameOf, howOf } from '../i18n/oyun.js';
import { RIGHT } from './kol.js';
const ROLL_KINDS = new Set(['top', 'futbol', 'tenis']);
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const INK = '#1c1430', TIPS = [4, 8, 12, 16, 20];

export const GAMES = [
  { id: 'free', icon: 'tel', fingers: true },
  { id: 'catch', icon: 'elma', time: 60, load: root => import('./grove3d.js').then(m => m.open(root)), art: ['mıknatıs', 'buz', 'robot-merhaba', 'robot-sevinc', 'robot-uzgun'], modes: [{ id: 'klasik', stars: [15, 40, 70] }, { id: 'liste', how: 'catchList', def: { time: 0, lives: 3 }, stars: [15, 45, 90] }, { id: 'sakin', how: 'catchCalm', def: { calm: true }, stars: [10, 30, 55] }] },   // kuralları catching.js içinde
  { id: 'pop', icon: 'balon1', time: 45, load: root => import('./balloon3d.js').then(m => m.open(root)), modes: [{ id: 'klasik', stars: [20, 50, 85] }, { id: 'sakin', def: { time: 60, calm: true }, stars: [15, 35, 60] }, { id: 'renk', how: 'popColor', def: { time: 0, lives: 3 }, stars: [10, 30, 60] }, { id: 'yolculuk', how: 'popTrip', def: { time: 0, lives: 3, calm: true }, stars: [100, 400, 900] }] },   // kuralları balloons.js içinde
  { id: 'slice', icon: 'karpuz', lives: 3, load: root => import('./fruit3d.js').then(m => m.open(root)), art: ['buz'], modes: [{ id: 'klasik', stars: [10, 30, 60] }, { id: 'sure', how: 'sliceTimed', def: { lives: 0, time: 60 }, stars: [30, 80, 140] }, { id: 'sakin', how: 'sliceCalm', def: { lives: 0, time: 60, calm: true }, stars: [10, 25, 45] }, { id: 'yolculuk', how: 'sliceTrip', def: { calm: true }, stars: [120, 400, 800] }] },   // kuralları slicing.js içinde
  { id: 'ball', icon: 'top', lives: 3, tips: true, load: root => import('./bounce3d.js').then(m => m.open(root)), art: ['yıldıztop', 'futbol', 'yıldıztop-tur', 'futbol-tur'], modes: [{ id: 'klasik', stars: [5, 15, 30] }, { id: 'pota', how: 'ballHoops', stars: [10, 30, 60] }, { id: 'cok', how: 'ballMany', stars: [10, 35, 70] }, { id: 'sakin', how: 'ballCalm', def: { lives: 0, time: 60, calm: true }, stars: [5, 15, 25] }] },   // kuralları bouncing.js içinde
];
// Sonuç ekranındaki 1, 2 ve 3 yıldızın puan eşikleri. Gerçek oyuncularla ayarlanmadı.
const FELL = 2.8;   // can bitince oynayan sahnenin süresi (saniye)
const STARS = {
  pop: [15, 40, 70], simon: [3, 10, 21], rps: [1, 3, 6],
  kick: [5, 15, 30], keeper: [5, 12, 25], dodge: [5, 12, 25], fight: [12, 30, 55], pose: [6, 14, 26],
};
// Süre ilerledikçe zorlaşan oyunlarda her 15 saniyede bir seviye yazısı çıkar.
const LEVELS = new Set(['catch', 'pop', 'slice', 'mole', 'keeper', 'dodge', 'fight']);
export const FRUIT = {
  elma: { skin: '#e5263c', dark: '#a8142a', flesh: '#fff3cf', seed: '#5a2f16' }, portakal: { skin: '#ff8a14', dark: '#d96400', flesh: '#ffb84a', seed: '#fff0c8' },
  karpuz: { skin: '#239a45', dark: '#12632b', flesh: '#ff4a5e', seed: '#231318' }, limon: { skin: '#ffdc26', dark: '#dba900', flesh: '#fff29a', seed: '#d9b43a' }, erik: { skin: '#7a35c8', dark: '#4f1b90', flesh: '#ffc56b', seed: '#7a4620' },
};

// Resimler public/sprites içindedir, tools/art ile üretilir: 200 birimlik kare, orta 100,100, yarıçap 80.
export const spriteFile = name => 'sprites/' + name.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => 'cgiosu'['çğıöşü'.indexOf(c)]) + '.webp';
// Resimler değişince artırılır; yoksa tarayıcılar önbellekteki eskisini gösterir. Kapak adreslerindeki ?v de aynı iş içindir.
export const spriteUrl = name => spriteFile(name) + '?v=90';
const cache = {};
export const SPRITES = ['bomba', 'yıldız', 'top', 'el', ...Object.keys(FRUIT).flatMap(f => [f, 'iç-' + f]), ...[0, 1, 2, 3, 4, 9].map(k => 'balon' + k), 'tel'];
// İnmeyen resim oyunu durdurmaz; yerine renkli bir daire çizilir.
// Yuvarlanan topların 24 karesi; yalnızca o oyun açılınca iner.
export const ROLLS = { ball: 'top-tur', kick: 'futbol-tur', keeper: 'yıldıztop-tur', pong: 'tenis-tur' };
let home = null; const coming = {}, tried = new Set();
// Oyuncunun tasarladığı robotun resimleri maskotunkilerin yerine geçer (src/scripts/robotum.js). own(ad) → { url, at } ya da null.
let own = null; export const useOwn = f => { own = f; };
const fetchSprite = n => coming[n] ??= (async () => { tried.add(n); const i = new Image(), mine = await own?.(n); i.src = mine?.url || home + spriteUrl(n); i.at = mine?.at; try { await i.decode(); cache[n] = i; } catch { console.warn('resim inmedi: ' + n); } finally { delete coming[n]; } })();
export async function loadSprites(root, names) { home = root; await Promise.all(names.filter(n => !cache[n]).map(fetchSprite)); }
// Oyunun açılmadan beklediği resimler: simgesi, kaydındaki art ve buradaki ortak resimler. Bütün oyunların resimleri beklenseydi her oyun 1,9 MB geç açılırdı.
// Listede unutulan resim oyunda ilk istendiğinde iner; o ana kadar yerinde renkli daire görünür.
const FRUITS = Object.keys(FRUIT), PIECES = FRUITS.map(f => 'iç-' + f), TOYS = ['ördek', 'ayı', 'araba', 'roket', 'gemi', 'top', 'davul', 'elma'];
const DRUMS = ['crash', 'ride', 'hat', 'snare', 'tom1', 'tom2', 'floor', 'kick'].map(d => 'd-' + d), BALLOONS = [0, 1, 2, 3, 4, 9].map(k => 'balon' + k);
const SHARED = {
  free: ['elma', 'balon1', 'gitar', 'top'], catch: [...FRUITS, 'bomba'], pop: [...BALLOONS, ...FRUITS], slice: [...FRUITS, ...PIECES, 'bomba'], ball: BALLOONS, kick: ['top', 'futbol'], keeper: ['yıldıztop'], fight: ['hedef0', 'hedef1'],
  mole: ['çukur', 'kirpi', 'altınköstebek'], pong: ['tenis'], simon: ['renk0', 'renk1', 'renk2', 'renk3'], rps: ['taş', 'kağıt', 'makas'], drums: DRUMS, echo: DRUMS, quiz: [...BALLOONS, ...FRUITS], foam: [...FRUITS, 'top', 'futbol'],
  seek: [...TOYS, 'küp', 'trompet', 'gitar', 'piyano'], pairs: TOYS, row: ['ördek', 'ayı'], differ: TOYS, count: [...FRUITS, ...TOYS], scale: TOYS, lever: TOYS,
};
export const artOf = id => { const g = GAMES.find(g => g.id === id); return [...new Set(['yıldız', 'el', g.icon, ...!g.ownEnd && (g.lives || g.modes?.some(m => m.def?.lives)) ? ['robot-uzgun'] : [], ...g.art || [], ...SHARED[id] || []])]; };
let blank; const none = () => { if (!blank) { blank = document.createElement('canvas'); blank.width = blank.height = 200; const x = blank.getContext('2d'); x.fillStyle = '#ffcb2e'; x.beginPath(); x.arc(100, 100, 80, 0, TAU); x.fill(); } return blank; };
const late = name => { if (home !== null && !tried.has(name)) fetchSprite(name); return none(); };
export const sprite = name => cache[name] || late(name), hasSprite = name => !!cache[name];

// Oyun içindeki resimler beyaz kenarlı ve gölgelidir; karışık kamera görüntüsünün önünde seçilsinler diye.
const stickers = {};
export function sticker(name) {
  if (stickers[name]) return stickers[name];
  if (!cache[name]) return late(name);
  const N = 384, s = cache[name], c = document.createElement('canvas'), white = document.createElement('canvas'); c.width = c.height = white.width = white.height = N; const x = c.getContext('2d'), w = white.getContext('2d'), m = N / 12, d = N - m * 2;
  // Balonlar gerçekçi görünsün diye yalnızca gölgelidir.
  if (!name.startsWith('balon')) for (let i = 0; i < 24; i++) w.drawImage(s, m + Math.cos(i / 24 * TAU) * 8, m + Math.sin(i / 24 * TAU) * 8, d, d); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#fff'; w.fillRect(0, 0, N, N);
  x.shadowColor = '#0d0a16a0'; x.shadowBlur = 16; x.shadowOffsetY = 9; if (name.startsWith('balon')) x.drawImage(s, m, m, d, d); else { x.drawImage(white, 0, 0); x.shadowColor = 'transparent'; x.drawImage(s, m, m, d, d); } return stickers[name] = c;
}

let dim; const shadowDot = () => { if (!dim) { dim = document.createElement('canvas'); dim.width = dim.height = 128; const x = dim.getContext('2d'), g = x.createRadialGradient(64, 64, 34, 64, 64, 64); g.addColorStop(0, '#0d0a1690'); g.addColorStop(1, '#0d0a1600'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return dim; };
// Cilalı topların ışığı: altı gölgede, sol üstte pencere yansıması ve parıltı. Top dönerken yerinde kaldığı için topu yuvarlak gösterir. r = 100 için bir kez çizilir.
const GLOSSY = new Set(['yıldıztop']); let gloss; function shine() {
  if (gloss) return gloss; gloss = document.createElement('canvas'); gloss.width = gloss.height = 256; const x = gloss.getContext('2d'); x.translate(128, 128);
  let g = x.createRadialGradient(-34, -42, 20, 0, 0, 101); g.addColorStop(0, '#1a104000'); g.addColorStop(.62, '#1a104010'); g.addColorStop(1, '#1a1040a8'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 100, 0, TAU); x.fill();
  g = x.createRadialGradient(-38, -46, 0, -38, -46, 46); g.addColorStop(0, '#ffffffd0'); g.addColorStop(.35, '#ffffff60'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 100, 0, TAU); x.fill();
  x.strokeStyle = '#9fe8ff90'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 92, .35, 1.25); x.stroke();
  x.fillStyle = '#fff'; x.translate(-40, -48); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? 5 : 25; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); x.fill(); return gloss;
}
// Top: kendi ekseninde döner ama ışığı yerinde kalır. o: topun nesnesi; hitAt ve hitN varsa sekme anında ezilip geri açılır, hızlıysa iz bırakır.
export function drawBall(x, name, X, Y, r, a = 0, o = null, clock = 0) {
  const sheet = cache[name + '-tur'], f = ((a / TAU % 1 + 1) % 1) * 24, k = f | 0, mix = clamp((f - k) * 2 - .5, 0, 1), cell = sheet ? sheet.naturalWidth / 6 : 0, s = sheet ? r / .44 : r / 80 * 200;
  const one = i => sheet ? x.drawImage(sheet, i % 6 * cell, (i / 6 | 0) * cell, cell, cell, -s / 2, -s / 2, s, s) : x.drawImage(sprite(name), -s / 2, -s / 2, s, s), base = x.globalAlpha;
  if (o) { const T = o.trail ||= []; T.push([X, Y]); if (T.length > 7) T.shift(); if (Math.hypot(X - T[0][0], Y - T[0][1]) > r * 1.1) T.slice(0, -1).forEach(([p, q], i) => { x.save(); x.globalAlpha = base * .035 * (i + 1); x.translate(p, q); const z = .7 + .05 * i; x.scale(z, z); one(k); x.restore(); }); }
  x.save(); x.translate(X, Y); x.drawImage(shadowDot(), -r * 1.2, -r * 1.04, r * 2.44, r * 2.44);
  const t = o?.hitAt == null ? 9 : clock - o.hitAt; if (t < .5) { const q = .17 * Math.exp(-t * 9) * Math.cos(t * 26); x.rotate(o.hitN); x.scale(1 - q, 1 + q * .7); x.rotate(-o.hitN); }
  one(k); if (mix > .08 && sheet) { x.globalAlpha = base * mix; one((k + 1) % 24); x.globalAlpha = base; } if (GLOSSY.has(name)) x.drawImage(shine(), -r * 1.28, -r * 1.28, r * 2.56, r * 2.56); x.restore();
}
// Balon ipi: düğümden sarkar, balon ilerledikçe dalgalanır.
export function string(x, X, Y, r, a, w) {
  x.save(); x.translate(X, Y); x.rotate(a); x.lineCap = 'round'; const y = r * 1.06, path = d => { x.beginPath(); x.moveTo(d, y); x.bezierCurveTo(r * .2 * Math.sin(w * 1.7) + d, y + r * .45, r * -.24 * Math.sin(w * 1.7 + .8) + d, y + r * .8, r * .2 * Math.sin(w * 1.7 + 1.9) - r * a + d, y + r * 1.3); x.stroke(); };
  x.strokeStyle = '#1c143070'; x.lineWidth = r * .045; path(r * .02); x.strokeStyle = '#ffffff'; x.lineWidth = r * .026; path(0); x.restore();
}

export class Game {
  constructor(id, W, H, sound, pick = {}) {
    this.def = GAMES.find(g => g.id === id); this.kind = Game.choose(this.def.kinds, pick.kind); this.mode = Game.choose(this.def.modes, pick.mode); if (this.mode?.def) this.def = { ...this.def, ...this.mode.def }; this.id = id; this.W = W; this.H = H; this.U = Math.min(W, H); this.sound = sound; this.touch = !!pick.touch; this.key = Game.key(id, this.kind, this.mode, this.touch);
    this.items = []; this.bits = []; this.pops = []; this.trails = []; this.score = 0; this.lives = this.def.lives || 0; this.left = this.def.time || 0; this.t = 0; this.wait = this.def.free ? 0 : 3.2; this.clock = 0; this.next = 0; this.over = false; this.combo = 0; this.lastHit = -9; this.shake = 0; this.prev = new Map(); this.beep = 4; this.ids = new WeakMap(); this.nextId = 0;
    this.away = 0; this.met = false; this.ask = ''; this.series = 0; this.bestSeries = 0; this.lastGood = -9; this.level = 1; this.flash = 0; this.ending = 0; this.endAt = 0;
    this.best = Game.best(this.key);
  }
  // "Temizle" düğmesi: her oyun kendi kuralını <kimlik>Wipe adıyla yazar.
  wipe() { this[this.id + 'Wipe']?.(); }
  // Ekran dönünce aynı oyunun yeni ölçülerdeki hâli. Konumlar yeniden kurulur, ilerleme taşınır.
  turned(W, H, pick) {
    const g = new Game(this.id, W, H, this.sound, { ...pick, kind: this.kind?.id, mode: this.mode?.id, touch: this.touch });
    for (const k of ['score', 'lives', 'left', 't', 'clock', 'vale_', 'surf_', 'den_', 'mammoth_', 'hamlet_', 'nosay_', 'decoy_', 'level', 'series', 'bestSeries', 'lastGood', 'met', 'over', 'endAt', 'fell', 'record', 'best', 'party', 'ending', 'caught_', 'netted', 'seq', 'chart', 'stars', 'rain_', 'tune', 'song_', 'lesson', 'board', 'round', 'wonAt', 'idle', 'quiz_', 'right_', 'trace_', 'seek_', 'pairs_', 'row_', 'hockey_', 'color_', 'rooms_', 'count_', 'up_', 'circuit_', 'differ_', 'tour_', 'pop_', 'beam_', 'scale_', 'pizza_', 'hours_', 'train_', 'float_', 'molecule_', 'homes_', 'recycle_', 'words_', 'sea_', 'shade_', 'maze_', 'compass_', 'puppet_', 'route_', 'cashier_', 'treasure_', 'tug_', 'prism_', 'gears_', 'atom_', 'acid_', 'split_', 'echo_', 'chain_', 'solar_', 'atlas_', 'grow_', 'weather_', 'onset_', 'lingo_', 'sleuth_', 'dig_', 'lamp_', 'boxes_', 'facts_', 'mask_', 'statue_', 'angle_', 'graph_', 'lever_', 'orbit_', 'bridge_', 'magnet_', 'periodic_', 'equation_', 'matter_', 'germs_', 'organs_', 'syllables_', 'story_', 'typo_', 'station_', 'timetrip_', 'eyes_', 'checkers_', 'chess_', 'depot_', 'runner_', 'copter_', 'isles_', 'hedge_', 'strider_', 'racer_', 'hopper_', 'helix_', 'climber_', 'meteor_', 'swing_', 'jetpack_', 'rhythm_', 'leap_', 'bowling_', 'hoops_', 'golf_', 'penalty_', 'sled_', 'soar_', 'dash_', 'barrel_', 'trial_', 'park_', 'escort_', 'hole_', 'dew_', 'area_', 'patrol_', 'lander_', 'angler_', 'archer_', 'marble_', 'shield_', 'bike_', 'sprinkler_', 'halo_', 'voxel_', 'beacon_', 'glimmer_', 'orchard_', 'cottage_', 'bistro_', 'pamper_', 'clump_', 'pinball_', 'billiard_', 'snake_', 'cubes_', 'harvest_', 'four_', 'sudoku_', 'blocks_', 'tower_', 'cargo_', 'merge_', 'pour_', 'vines_', 'hoses_', 'hogs_', 'lantern_', 'yarn_', 'panes_', 'iq_', 'jigsaw_', 'tiles_', 'seasons_', 'quay_', 'nook_', 'lido_', 'posy_', 'rill_', 'clover_', 'cirrus_', 'fog_', 'daynight_', 'gelato_', 'brew_', 'homeward_', 'boing_', 'catwalk_', 'floe_', 'sow_', 'whirl_', 'globe_', 'key', 'stitch_', 'ladybug_', 'cookie_', 'chick_', 'frogs_', 'par_', 'flight_', 'crawl_', 'pop_', 'catch_', 'slice_', 'mole_', 'ball_', 'pong_', 'kick_', 'keeper_', 'dodge_', 'fight_', 'pose_', 'drums_', 'wind_', 'sling_', 'brick_', 'found_', 'last_', 'sketch_', 'wild_']) if (this[k] !== undefined) g[k] = this[k];
    if (g.seq) { g.show = 0; g.at = 0; g.next = .6; } g.demo = this.demo; g.duel = this.duel; if (g.t) { g.wait = 0; g.hold(); } return g;
  }
  how() { return this.kind?.how ? T[this.kind.how] : this.mode?.how ? T[this.mode.how] : this.touch && (this.kol && !this.def.vale && T.arena[RIGHT.has(this.id) ? 'goRight' : 'goStick'] || T.touch[this.id]) || howOf(this.id); }
  // Sürümlü oyunlarda her sürümün rekoru ayrıdır; dokunarak oynamanın rekoru da kameralınınkine karışmaz.
  static choose(list, id) { return list ? list.find(v => v.id === id) || list[0] : null; }
  static key(id, kind, mode, touch) { return ['rekor', id, kind?.id, mode?.id, touch && 'dokun'].filter(Boolean).join('-'); }
  static best(key) { try { return +localStorage.getItem(key) || 0; } catch { return 0; } }
  say(name, v) { if (name === 'level' || name === 'cheer') this.won_ = true; try { this.sound?.fx(name, v); } catch (e) { console.warn(e); } }
  gain(n, x, y) { this.score = Math.max(0, this.score + n); this.pops.push({ t: (n > 0 ? '+' : '') + n, x, y, age: 0, c: n > 0 ? '#ffcb2e' : '#ff5a6e' }); }
  burst(x, y, c, n = 16, p = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = this.U * rnd(.15, .8) * p; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - this.U * .2, r: this.U * rnd(.004, .013), c, age: 0, life: rnd(.4, .9) }); } if (this.bits.length > 260) this.bits.splice(0, this.bits.length - 260); }
  // Patlayan balon: lastik parçaları savrulur, kısa bir halka açılır.
  popped(x, y, c, r) {
    this.bits.push({ ring: true, x, y, r, c, age: 0, life: .28 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + rnd(-.2, .2), v = r * rnd(3, 8); this.bits.push({ shred: true, x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r, r: r * rnd(.16, .34), k: rnd(.35, .8), c, a: a + 1.6, spin: rnd(-14, 14), age: 0, life: rnd(.45, .85) }); } this.burst(x, y, c, 8, .8);
  }
  hurt(x, y) { this.shake = .4; this.burst(x, y, '#ff6a2a', 34, 1.4); this.say('boom'); }
  // later: son can giderken sonucun görülebilmesi için oyunun bitişini geciktirir (saniye).
  lose(later = 0) { this.flash = 1; this.series = 0; if (--this.lives > 0) { if (this.id !== 'slice') this.say('miss'); } else if (later) { this.ending = later; this.say('miss'); } else this.finish(); }
  // Peş peşe isabet: iki saniye boş geçerse seri biter, her beşincisi 3 puan ekler. Döndürdüğü sayı ses perdesidir.
  streak(x, y) {
    this.series = this.clock - this.lastGood < 2 ? this.series + 1 : 1; this.lastGood = this.clock; this.bestSeries = Math.max(this.bestSeries, this.series);
    if (this.series % 5 === 0) { this.score += 3; this.pops.push({ t: fill(T.series, { n: this.series }) + ' +3', x, y: y - this.U * .1, age: 0, c: '#7dff9b' }); this.burst(x, y, '#7dff9b', 20, 1.2); this.say('level'); }
    return 1 + Math.min(10, this.series) * .04;
  }
  // Oyun el görünmeden başlamaz; oyuncu ellerini indirirse bekler. false "oyunu ilerletme" demektir.
  ready(dt, n) {
    if (this.over || this.demo || this.def.free || this.touch) return true;
    this.away = n ? 0 : this.away + dt; this.met ||= n > 0;
    if (!this.met) { this.ask = T.handShow; return false; }
    if (this.away > (this.def.away || 1.5)) { this.ask = T.handWait; return false; }
    if (this.ask) { this.ask = ''; if (this.t > 0) this.hold(1); }
    return true;
  }
  // Duran oyuna dönerken kısa geri sayım.
  hold(s = 3) { if (this.over || this.def.free || !this.t) return; this.wait = Math.max(this.wait, s); this.beep = Math.ceil(this.wait) + 1; }
  // Canı bitenin oyunu sonuçtan önce kısa bir sahneyle kapanır; sonuç ve yeniden oynama düğmesi sahneden sonra gelir. Kendi sahnesi olan oyun ownEnd yazar.
  finish() { if (this.over) return; this.over = true; const fell = this.def.lives > 0 && this.lives <= 0 && !this.ownFall() && !this.demo; this.fell = fell ? this.clock : null; this.endAt = this.clock + (fell ? FELL : 0); this.record = this.score > this.best; if (this.record) { this.best = this.score; try { localStorage.setItem(this.key, this.score); } catch { /* rekor bu cihazda saklanamıyor */ } } this.say(this.record && !fell ? 'cheer' : 'end'); if (this.record) this.party = 6; }

  update(dt, tracks) {
    const { U, W, H } = this;
    // Her elin önceki karedeki yeri: hızlı hareketler iki kare arasında da sayılır.
    const hands = tracks.map(t => { const c = { x: (t.l[0].x + t.l[9].x * 2) / 3, y: (t.l[0].y + t.l[9].y * 2) / 3 }, o = this.prev.get(t), h = { l: t.l, hs: t.hs, c, p: o?.l || t.l, pc: o?.c || c, tap: !!t.tap, lost: !!t.lost, still: !!t.still, id: this.ids.get(t) ?? this.ids.set(t, this.nextId++).get(t), fresh: !o && !t.tap }; return [t, h]; });
    this.tips = this.def.tips ? hands.flatMap(([, h]) => TIPS.map(k => ({ ...h.l[k], r: h.hs * .1 }))) : []; this.prev = new Map(hands.map(([t, h]) => [t, { l: h.l.map(p => ({ ...p })), c: h.c }])); const hs = hands.map(h => h[1]);
    this.clock += dt; this.shake = Math.max(0, this.shake - dt); this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.party > 0 && this.clock > this.endAt + (6 - this.party) * .3) { if (this.party === 6 && this.fell != null) this.say('cheer'); this.party--; this.confetti(); }
    for (const a of [this.bits, this.pops]) for (let i = a.length - 1; i >= 0; i--) { const b = a[i]; b.age += dt; if (b.age > (b.life || .9)) a.splice(i, 1); else if (b.vx !== undefined) { b.vy += U * 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a = (b.a || 0) + (b.spin || 0) * dt; } }
    if (this.def.body ? !this.fit(dt) : !this.ready(dt, hs.length + (this.def.family ? (this.faces?.length || 0) + (this.windows?.length || 0) : 0))) return;
    if (this.wait > 0) { this.wait -= dt; const n = Math.ceil(this.wait); if (n < this.beep && n >= 0) { this.beep = n; this.say(n ? 'tick' : this.def.start || 'go'); } return; }
    if (this.over) return; if (this.caught_) { this.caught_ += dt; if (this.caught_ > 1 && !this.netted) { this.netted = true; this.say('flap'); this.say('bonk', .6); } if (this.caught_ > 4.2) this.finish(); return; }
    if (this.ending > 0 && (this.ending -= dt) <= 0) { if (this.canCatch()) { this.caught_ = this.ending = .001; this.say('whoosh'); } else this.finish(); return; }
    this.t += dt; if (this.def.time) { const s = Math.ceil(this.left); this.left -= dt; if (this.left <= 0) { this.left = 0; this.finish(); return; } if (this.left < 5 && Math.ceil(this.left) < s) this.say('tick'); }
    if (LEVELS.has(this.id) && !this.demo && !this.def.calm) { const n = Math.min(5, 1 + (this.t / 15 | 0)); if (n > this.level) { this.level = n; this.banner = { t: fill(T.level, { n }), at: this.clock }; this.say('level'); } }
    this[this.id](dt, hs); this.items = this.items.filter(i => !i.dead);
  }
  confetti() { const { U, W, H } = this, x = rnd(W * .15, W * .85), y = rnd(H * .12, H * .4); for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, v = U * rnd(.2, .9); this.bits.push({ paper: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - U * .3, r: U * rnd(.008, .016), c: pickOne(['#ff3d5a', '#1e7bff', '#ffcb2e', '#1fc24a', '#b14bff']), a: rnd(0, 6), spin: rnd(-9, 9), age: 0, life: rnd(1.2, 2.2) }); } }
  touches(h, it) { return h.l.some(p => Math.hypot(p.x - it.x, p.y - it.y) < it.r + h.hs * .1) || Math.hypot(h.c.x - it.x, h.c.y - it.y) < it.r + h.hs * .45 || segD(it, h.pc, h.c) < it.r + h.hs * .3; }

  draw(x, dt) {
    const { U, W, H } = this; x.save(); if (this.shake > 0) x.translate(rnd(-1, 1) * U * .02 * this.shake * 2.5, rnd(-1, 1) * U * .02 * this.shake * 2.5);
    const put = (name, X, Y, r, a) => { x.save(); x.translate(X, Y); x.rotate(a || 0); const s = r / 80 * 240; x.drawImage(sticker(name), -s / 2, -s / 2, s, s); x.restore(); };
    if (this.def.ownEnd && this.view?.scene) this.view.scene.catch3 = this.caught_ || 0;
    this[this.id + 'Draw']?.(x, dt);
    if (this.caught_ && this.view?.scene?.r) x.drawImage(this.view.scene.r.domElement, 0, 0, W, H);   // sahne oynarken oyunun ok ve düğmeleri görünmez
    for (const p of this.tips || []) { x.fillStyle = '#ffcb2e'; x.strokeStyle = '#fff'; x.lineWidth = U * .006; x.beginPath(); x.arc(p.x, p.y, Math.max(p.r, U * .012), 0, TAU); x.fill(); x.stroke(); }
    for (const i of this.items) if (i.own) continue; else if (ROLL_KINDS.has(i.kind)) drawBall(x, i.kind, i.x, i.y, i.r, i.a, i, this.clock); else { if (i.w !== undefined) string(x, i.x, i.y, i.r, i.a, i.w); put(i.kind, i.x, i.y, i.r, i.a); }
    const bits = () => {
      for (const b of this.bits) {
        if (b.ball) drawBall(x, 'yıldıztop', b.x, b.y, b.r, b.a, b, this.clock);
        else if (b.ring) { const f = b.age / b.life; x.globalAlpha = 1 - f; x.strokeStyle = '#fff'; x.lineWidth = b.r * .22 * (1 - f); x.beginPath(); x.arc(b.x, b.y, b.r * (.8 + f * .9), 0, TAU); x.stroke(); }
        else if (b.shred) { x.save(); x.globalAlpha = Math.min(1, (b.life - b.age) * 4); x.translate(b.x, b.y); x.rotate(b.a); x.scale(1, b.k); x.fillStyle = b.c; x.beginPath(); x.moveTo(-b.r, 0); x.quadraticCurveTo(-b.r * .2, -b.r * 1.1, b.r, -b.r * .3); x.quadraticCurveTo(b.r * .3, b.r * .1, b.r * .5, b.r * .7); x.quadraticCurveTo(-b.r * .3, b.r * .2, -b.r, 0); x.fill(); x.fillStyle = '#ffffff70'; x.beginPath(); x.ellipse(-b.r * .1, -b.r * .32, b.r * .42, b.r * .1, .2, 0, TAU); x.fill(); x.restore(); }
        else if (b.half) { x.save(); x.globalAlpha = Math.min(1, (b.life - b.age) * 3); x.translate(b.x, b.y); x.rotate(b.cut + b.a); x.beginPath(); x.rect(-b.r * 1.5, b.half > 0 ? 0 : -b.r * 1.5, b.r * 3, b.r * 1.5); x.clip(); const s = b.r / 80 * 200; x.drawImage(sprite('iç-' + b.kind), -s / 2, -s / 2, s, s); x.restore(); }
        else if (b.paper) { x.save(); x.globalAlpha = Math.min(1, (b.life - b.age) * 2); x.translate(b.x, b.y); x.rotate(b.a); x.scale(1, Math.cos(b.a * 1.7)); x.fillStyle = b.c; x.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); x.restore(); }
        else { x.globalAlpha = 1 - b.age / b.life; x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, b.r, 0, TAU); x.fill(); }
      }
      x.globalAlpha = 1;
    };
    if (!this.over) bits();
    x.globalAlpha = 1; x.lineCap = 'round';
    this.trails = this.trails.filter(t => (t.age += dt) < .22); for (const t of this.trails) { const f = 1 - t.age / .22; for (const [c, w] of [['#4fe3ff', .034], ['#ffffff', .014]]) { x.globalAlpha = f * (w > .02 ? .5 : 1); x.strokeStyle = c; x.lineWidth = U * w * f; x.beginPath(); x.moveTo(t.a.x, t.a.y); x.lineTo(t.b.x, t.b.y); x.stroke(); } } x.globalAlpha = 1;
    const text = (t, X, Y, size, c = '#fff', al = 'center') => { x.font = `700 ${size}px Rubik,system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .2; x.strokeStyle = INK; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
    for (const p of this.pops) { x.globalAlpha = 1 - p.age / .9; text(p.t, p.x, p.y - p.age * U * .14, U * .07, p.c); } x.globalAlpha = 1;
    if (this.flash > .02) { const e = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .55); e.addColorStop(0, '#ff1e3c00'); e.addColorStop(1, '#ff1e3cc0'); x.globalAlpha = this.flash; x.fillStyle = e; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (this.demo) { x.restore(); return; }   // tanıtım: puan ve süre çizilmez
    if (this.def.free) { if (this.clock < 4) { x.globalAlpha = Math.min(1, 4 - this.clock); // Yatay ekranda sağ üstte sürüm düğmesi durur; yazı onun soluna sığar.
      const how = this.how(), low = this.mode?.song || this.mode?.row, side = W > H && this.def.modes && !low; text(how, W * (side ? .35 : .5), H * .1 + U * (low ? .2 : .06) + (H > W && this.def.modes ? U * .1 : 0), Math.min(U * .045, W / how.length * (side ? 1.05 : 1.65))); } x.restore(); return; }
    const intro = this.wait > 0 && !this.ask, result = this.over && !this.demo;
    if (intro || this.ask || result) { x.fillStyle = result ? '#0d0a16b8' : '#0d0a1670'; x.fillRect(-U * .1, -U * .1, W + U * .2, H + U * .2); }
    if (result) { if (this.clock < this.endAt) this.fallen(x, text); else this.result(x, text); bits(); x.restore(); return; }
    text(this.score, U * .05, U * .075, U * .11, '#ffcb2e', 'left');
    if (this.def.time) { const w = U * .3, y = U * (H > W ? .175 : .145); x.fillStyle = INK; x.beginPath(); x.roundRect(U * .045, y, w, U * .026, U * .013); x.fill(); x.fillStyle = this.left < 10 ? '#ff3d5a' : '#fff'; const f = this.left / this.def.time; if (f > .01) { x.beginPath(); x.roundRect(U * .05, y + U * .005, (w - U * .01) * f, U * .016, U * .008); x.fill(); } text(Math.ceil(this.left), U * .045 + w + U * .02, y + U * .014, U * .042, '#fff', 'left'); }
    else for (let i = 0; i < this.def.lives; i++) { x.globalAlpha = i < this.lives ? 1 : .25; heart(x, U * (.072 + i * .062), U * (H > W ? .185 : .16), U * .025); } x.globalAlpha = 1;
    this.aimStarDraw(x, text);
    if (this.def.time && this.left <= 5 && this.left > 0 && !intro && !this.ask) { const n = Math.ceil(this.left), f = n - this.left; x.globalAlpha = .75 * (1 - f); text(n, W / 2, H * .3, U * (.2 + .08 * f), '#ff5a6e'); x.globalAlpha = 1; }
    if (this.caught_ > 1.1) { const k = clamp((this.caught_ - 1.1) * 5, 0, 1); text(T.caught, W / 2, H * (H > W ? .82 : .94), Math.min(U * .1, W / T.caught.length * 1.5) * (1 + .4 * Math.sin(k * Math.PI)) * k, '#ffcb2e'); }
    const age = this.banner ? this.clock - this.banner.at : 9; if (age < 1.4) { x.globalAlpha = Math.min(1, (1.4 - age) * 3); text(this.banner.t, W / 2, H * .2, U * .1 * Math.min(1, .5 + age * 4), '#7dff9b'); x.globalAlpha = 1; }
    if (this.ask) this.def.body ? this.bodyAsk(x) : this.handAsk(x, text);
    else if (intro) {
      const n = Math.ceil(this.wait), f = n - this.wait; if (!this.t) { put(this.def.icon, W / 2, H * .3 - U * .16, U * .075); const name = nameOf(this.id), how = this.how(); text(name, W / 2, H * .3, Math.min(U * .09, W / name.length * 1.6)); text(how, W / 2, H * .3 + U * .08, Math.min(U * .042, W / how.length * 1.65)); }
      if (n <= 3) text(n, W / 2, H * .3 + U * .29, U * .26 * (1.25 - .25 * Math.min(1, f * 4)), '#ffcb2e');
    }
    x.restore();
  }
  // Can bitişini oyunun kendisi mi gösterdi? Hayvan hikâyeleri (goal: false) hep kendi gösterir; ötekiler yalnızca üç boyut açıldıysa.
  ownFall() { return !!this.def.ownEnd && (this.def.goal === false || this.canCatch()); }
  // Canı biten oyunda kendi üç boyutlu yakalanma sahnesi (caught3d.js) oynar; üç boyut açılamadıysa ortak sahne (fallen) oynar.
  canCatch() { return !!(this.def.ownEnd && this.def.lives && this.lives <= 0 && this.view?.scene?.shoot); }
  // Hedef: bölümün puanı (target, player.js yazar) ya da sıradaki yıldızın puanı; canların altında. Kendi hedefini çizen oyun GAMES kaydına goal: false yazar.
  aimStar() { if (this.target > 0 && this.def.goal !== false) return { n: this.score >= this.target ? 3 : 0, need: this.score >= this.target ? null : this.target }; const S = this.def.goal === false ? null : this.stars || this.mode?.stars || STARS[this.id]; if (!S) return null; const n = S.filter(v => this.score >= v).length; return { n, need: S[n] ?? null }; }
  aimStarDraw(x, text) {
    const g = this.aimStar(); if (!g) return; const { U, W, H } = this, y = U * (this.def.time || this.def.lives ? H > W ? .25 : .225 : H > W ? .185 : .16), z = U * .042, up = this.aimStar_ ??= { n: g.n, at: -9 }; if (g.n > up.n) { up.at = this.clock; this.say('star', .6); } up.n = g.n; const pop = clamp(1 - (this.clock - up.at) / .8, 0, 1), r = U * .02 * (1 + pop);
    if (g.need === null) { for (let i = 0; i < 3; i++) star(x, U * (.072 + i * .05), y, r, '#ffcb2e'); return; }
    star(x, U * .072, y, r, pop ? '#ffcb2e' : '#ffffff'); text(`${this.score}/${g.need}`, U * .104, y + z * .06, z, '#fff', 'left');
  }
  handAsk(x, text) {
    const { U, W, H } = this, s = U * .3, a = Math.sin(this.clock * 3) * .18; x.save(); x.translate(W / 2, H * .62 + s * .25); x.rotate(a); x.drawImage(sprite('el'), -s * .75, -s * 1.5, s * 1.5, s * 1.5); x.restore();
    text(this.ask, W / 2, H * .62 + s * .25 + U * .08, Math.min(U * .075, W / this.ask.length * 1.6), '#ffcb2e');
  }
  // Can bitti: son kalp kırılır, maskotun pili tükenir, maskot yana devrilir ve başında yıldızlar döner.
  fallen(x, text) {
    const { U, W, H } = this, e = this.clock - this.fell, X = W / 2, Y = H * .5 + U * .06, out = clamp((FELL - e) * 4, 0, 1), k = clamp((e - .55) / .35, 0, 1), drop = k * k * (3 - 2 * k), rock = e > .9 ? Math.sin((e - .9) * 9) * Math.exp(-(e - .9) * 4) * .14 : 0;
    x.save(); x.globalAlpha = clamp(e * 5, 0, 1) * out; const g = x.createRadialGradient(X, Y, 0, X, Y, U * .46); g.addColorStop(0, '#6f8cff70'); g.addColorStop(1, '#6f8cff00'); x.fillStyle = g; x.fillRect(X - U * .5, Y - U * .5, U, U);
    x.fillStyle = '#00000050'; x.beginPath(); x.ellipse(X, Y + U * .2, U * (.13 + .06 * drop), U * .025, 0, 0, TAU); x.fill();
    const n = this.def.lives, r = U * .036; for (let i = 0; i < n; i++) { const hx = X + (i - (n - 1) / 2) * U * .11, hy = Y - U * .31, a = x.globalAlpha; if (i) { x.globalAlpha = a * .28; heart(x, hx, hy, r); x.globalAlpha = a; continue; }
      const c = clamp((e - .35) / .8, 0, 1); if (!c) { heart(x, hx, hy, r * (1 + .12 * Math.sin(e * 22))); continue; } x.globalAlpha = a * (1 - c * c); for (const d of [-1, 1]) { x.save(); x.translate(hx + d * c * U * .04, hy + c * c * U * .09); x.rotate(d * c * .7); x.beginPath(); x.moveTo(0, -r * 2); x.lineTo(r * .3, -r * .5); x.lineTo(-r * .3, r * .2); x.lineTo(0, r * 1.6); x.lineTo(d * r * 2.4, r * 1.6); x.lineTo(d * r * 2.4, -r * 2); x.closePath(); x.clip(); heart(x, 0, 0, r); x.restore(); } x.globalAlpha = a; }
    x.save(); x.translate(X + (e < .55 ? Math.sin(e * 60) * U * .006 : drop * U * .02), Y + U * .2); x.rotate(drop * .5 + rock); const z = U * .42, art = hasSprite('robot-uzgun'); if (art) x.drawImage(sprite('robot-uzgun'), -z / 2, -z * .94, z, z); else if (home !== null && !tried.has('robot-uzgun')) fetchSprite('robot-uzgun'); x.restore();
    if (e > .8) for (let i = 0; i < 4; i++) { const a = e * 3.4 + i * TAU / 4, q = clamp((e - .8) * 4, 0, 1); star(x, X + U * .15 + Math.cos(a) * U * .10 * q, Y - U * .13 + Math.sin(a) * U * .03 * q, U * .017 * (1 + .25 * Math.sin(a)) * q, '#ffcb2e'); }
    const p = clamp(1 - e / 1.1, 0, 1), bx = X - U * .29, by = Y - U * .02, low = p < .34; x.lineWidth = U * .008; x.strokeStyle = '#fff'; x.fillStyle = '#0d0a16'; x.beginPath(); x.roundRect(bx, by, U * .055, U * .1, U * .012); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(bx + U * .0165, by - U * .016, U * .022, U * .012); if (p > .03) { x.fillStyle = low ? '#ff3d5a' : '#1fc24a'; x.fillRect(bx + U * .009, by + U * (.009 + .082 * (1 - p)), U * .037, U * .082 * p); } else if (Math.sin(e * 12) > 0) { x.fillStyle = '#ff3d5a'; x.fillRect(bx + U * .009, by + U * .079, U * .037, U * .012); }
    const v = clamp((e - .75) * 5, 0, 1), t = T.noLives; if (v) text(t, X, Y + U * .32, Math.min(U * .085, W / t.length * 1.5) * (.6 + .4 * v + .12 * Math.sin(v * Math.PI)), '#fff'); x.restore();
  }
  result(x, text) {
    const { U, W, H } = this, e = this.clock - this.endAt, y = H * .5 - U * .3, S = this.stars || this.mode?.stars || STARS[this.id], n = S.filter(v => this.score >= v).length;
    text(this.record ? T.record : T.over, W / 2, y, U * .085, this.record ? '#7dff9b' : '#fff');
    for (let i = 0; i < 3; i++) { const k = clamp((e - .25 - i * .25) * 4, 0, 1), r = U * (i === 1 ? .068 : .055), X = W / 2 + (i - 1) * U * .155, Y = y + U * (i === 1 ? .125 : .14); star(x, X, Y, r, '#ffffff30'); if (i < n && k > 0) star(x, X, Y, r * (1 + .5 * Math.sin(k * Math.PI)) * k, '#ffcb2e'); }
    text(Math.round(this.score * clamp(e / .8, 0, 1)), W / 2, y + U * .315, U * .2, '#ffcb2e');
    const next = S[n], lines = [n < 3 ? fill(T.toStar, { p: next - this.score, n: n + 1 }) : T.allStars, [this.record || !this.best ? '' : fill(T.best, { n: this.best }), this.bestSeries > 2 ? fill(T.longest, { n: this.bestSeries }) : ''].filter(Boolean).join('  ·  ')];
    lines.forEach((t, i) => t && text(t, W / 2, y + U * (.45 + i * .06), Math.min(U * .042, W / t.length * 1.65)));
  }
}
function star(x, X, Y, r, c) { x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = r * .16; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .48 : r, a = i / 10 * TAU - Math.PI / 2; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.stroke(); x.fill(); }
function heart(x, X, Y, r) { x.fillStyle = '#ff3d5a'; x.strokeStyle = INK; x.lineWidth = r * .3; x.beginPath(); x.moveTo(X, Y + r); x.bezierCurveTo(X - r * 1.9, Y - r * .3, X - r * .8, Y - r * 1.5, X, Y - r * .45); x.bezierCurveTo(X + r * .8, Y - r * 1.5, X + r * 1.9, Y - r * .3, X, Y + r); x.stroke(); x.fill(); }
