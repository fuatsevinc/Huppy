// Kamerasız oynama: parmak, fare ve klavye, kameranın vereceği el ve beden noktalarına çevrilir. Oyunların kuralları değişmez.
import { bodyAt, drawBody } from './body.js';
import { handAt } from './hand.js';
import { WILD } from './wild-animals.js';
import { Stick, sticks } from './kol.js';
import { Mood, drawKukla, drawLines } from './kukla.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RPS = { taş: 'point', kağıt: 'open', makas: 'scissors' };

// Kamerasız oynanan oyunlar. Fuat'ın kararı: her oyun kamerasız da oynanır, yeni oyun bu listeye de eklenir (testi var).
export const TOUCH = new Set([...WILD, 'twang', 'hamlet', 'mammoth', 'den', 'globe', 'surf', 'nosay', 'decoy', 'hilltop', 'caravan', 'warden', 'frogs', 'chick', 'cookie', 'ladybug', 'stitch', 'whirl', 'sow', 'floe', 'catwalk', 'boing', 'homeward', 'brew', 'gelato', 'daynight', 'fog', 'cirrus', 'clover', 'rill', 'posy', 'lido', 'nook', 'quay', 'parade', 'sketch', 'crawl', 'catch', 'pop', 'quiz', 'trace', 'seek', 'pairs', 'row', 'hockey', 'color', 'rooms', 'count', 'circuit', 'differ', 'beam', 'scale', 'pizza', 'hours', 'train', 'float', 'molecule', 'homes', 'recycle', 'words', 'sea', 'shade', 'maze', 'brick', 'runner', 'copter', 'isles', 'hedge', 'strider', 'racer', 'hopper', 'helix', 'climber', 'meteor', 'swing', 'jetpack', 'rhythm', 'merge', 'leap', 'bowling', 'hoops', 'golf', 'penalty', 'sled', 'soar', 'dash', 'barrel', 'trial', 'park', 'escort', 'hole', 'dew', 'area', 'patrol', 'lander', 'angler', 'archer', 'billiard', 'pinball', 'clump', 'marble', 'shield', 'bike', 'sprinkler', 'halo', 'voxel', 'beacon', 'glimmer', 'orchard', 'cottage', 'bistro', 'pamper', 'compass', 'puppet', 'route', 'cashier', 'treasure', 'tug', 'prism', 'gears', 'atom', 'acid', 'split', 'echo', 'chain', 'solar', 'atlas', 'grow', 'weather', 'onset', 'lingo', 'sleuth', 'dig', 'lamp', 'boxes', 'facts', 'mask', 'statue', 'angles', 'graph', 'lever', 'orbit', 'bridge', 'magnet', 'periodic', 'equation', 'matter', 'germs', 'organs', 'syllables', 'story', 'typo', 'station', 'timetrip', 'eyes', 'checkers', 'chess', 'depot', 'snake', 'cubes', 'harvest', 'four', 'pour', 'vines', 'hoses', 'hogs', 'seasons', 'tiles', 'jigsaw', 'yarn', 'panes', 'iq', 'lantern', 'sudoku', 'blocks', 'tower', 'cargo', 'flight', 'sling', 'xray', 'slice', 'ball', 'mole', 'pong', 'simon', 'rps', 'beat', 'drums', 'piano', 'wave', 'kick', 'keeper', 'dodge', 'fight', 'foam', 'sax', 'trumpet', 'guitar', 'violin', 'pose', 'free', 'shapes', 'slime', 'aim']);
// Farenin basmadan da el sayıldığı oyunlar. Ötekilerde tıklamak gerekir, yoksa üstünden geçmek vuruş olurdu.
const HOVER = new Set([...WILD, 'den', 'snake', 'flight', 'catch', 'eyes', 'station', 'syllables', 'organs', 'germs', 'matter', 'magnet', 'parade', 'aim', 'seek', 'slice', 'ball', 'pong', 'kick', 'keeper', 'foam', 'hockey', 'beam', 'brick', 'dig', 'lamp', 'statue']);
const DUO = new Set(['hockey', 'beam', 'brick', 'pong']);
const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
// Sayı tuşlarıyla doğrudan vurulan yerler.
const spots = g => ({ cookie: () => g.cookieSpots(), ladybug: () => g.ladybugSpots(), stitch: () => g.stitchSpots(), whirl: () => g.whirlSpots(), sow: () => g.sowSpots(), floe: () => g.floeSpots(), catwalk: () => g.catwalkSpots(), boing: () => g.boingSpots(), homeward: () => g.homewardSpots(), brew: () => g.brewSpots(), gelato: () => g.gelatoSpots(), daynight: () => g.daynightSpots(), nosay: () => g.partySpots(), decoy: () => g.partySpots(), fog: () => g.fogSpots(), cirrus: () => g.cirrusSpots(), clover: () => g.cloverSpots(), rill: () => g.rillSpots(), posy: () => g.posySpots(), lido: () => g.lidoSpots(), nook: () => g.nookSpots(), quay: () => g.quaySpots(), crawl: () => g.crawlSpots(), depot: () => g.depotSpots(), four: () => g.fourSpots(), pour: () => g.pourSpots(), vines: () => g.vinesSpots(), hoses: () => g.hosesSpots(), hogs: () => g.hogsSpots(), shield: () => g.shieldSpots(), sprinkler: () => g.sprinklerSpots(), voxel: () => g.voxelSpots(), beacon: () => g.beaconSpots(), glimmer: () => g.glimmerSpots(), orchard: () => g.orchardSpots(), cottage: () => g.cottageSpots(), bistro: () => g.bistroSpots(), pamper: () => g.pamperSpots(), lantern: () => g.lanternSpots(), yarn: () => g.yarnSpots(), panes: () => g.panesSpots(), iq: () => g.iqSpots(), jigsaw: () => g.jigsawSpots(), tiles: () => g.tilesSpots(), seasons: () => g.seasonsSpots(), sudoku: () => g.sudokuSpots(), blocks: () => g.blocksSpots(), cargo: () => g.cargoSpots(), snake: () => g.snakeSpots(), chess: () => g.chessSpots(), checkers: () => g.checkersSpots(), eyes: () => g.eyesSpots(), timetrip: () => g.timetripSpots(), station: () => g.stationSpots(), typo: () => g.typoSpots(), story: () => g.storySpots(), syllables: () => g.syllablesSpots(), color: () => g.colorSpots(), count: () => g.countSpots(), circuit: () => g.circuitSpots(), differ: () => g.differSpots(), beam: () => g.beamSpots(), scale: () => g.scaleSpots(), pizza: () => g.pizzaSpots(), hours: () => g.hoursSpots(), train: () => g.trainSpots(), float: () => g.floatSpots(), molecule: () => g.moleculeSpots(), homes: () => g.homesSpots(), recycle: () => g.recycleSpots(), words: () => g.wordsSpots(), sea: () => g.seaSpots(), shade: () => g.shadeSpots(), maze: () => g.mazeSpots(), compass: () => g.compassSpots(), puppet: () => g.puppetSpots(), route: () => g.routeSpots(), cashier: () => g.cashierSpots(), treasure: () => g.treasureSpots(), tug: () => g.tugSpots(), prism: () => g.prismSpots(), gears: () => g.gearsSpots(), atom: () => g.atomSpots(), acid: () => g.acidSpots(), split: () => g.splitSpots(), echo: () => g.echoSpots(), chain: () => g.chainSpots(), solar: () => g.solarSpots(), atlas: () => g.atlasSpots(), grow: () => g.growSpots(), weather: () => g.weatherSpots(), onset: () => g.onsetSpots(), lingo: () => g.lingoSpots(), sleuth: () => g.sleuthSpots(), dig: () => g.digSpots(), lamp: () => g.lampSpots(), boxes: () => g.boxesSpots(), facts: () => g.factsSpots(), mask: () => g.maskSpots(), statue: () => g.statueSpots(), angles: () => g.angleSpots(), graph: () => g.graphSpots(), lever: () => g.leverSpots(), orbit: () => g.orbitSpots(), bridge: () => g.bridgeSpots(), magnet: () => g.magnetSpots(), periodic: () => g.periodicSpots(), equation: () => g.equationSpots(), matter: () => g.matterSpots(), row: () => g.rowSpots(), pairs: () => g.pairsSpots(), seek: () => g.seekSpots(), quiz: () => g.quizSpots(), simon: () => g.pads(), mole: () => g.holes().map(h => ({ x: h.x, y: h.y - h.r * .5 })), piano: () => g.pianoSpots(), drums: () => g.drumSet(), beat: () => g.rings(), rps: () => g.choices(), shapes: () => g.board?.slots ? [...g.board.pieces, ...g.board.slots] : [], sax: () => g.touchKeys(), trumpet: () => g.touchKeys(), guitar: () => g.touchKeys(), violin: () => g.touchKeys(), ...Object.fromEntries(WILD.map(id => [id, () => g.wildSpots()])) })[g.id]?.() || [];

// Kuklanın uçları: tip gövde noktası, a ve b bodyAt açıları, from omuz ya da kalça.
const JOINTS = [{ tip: 19, a: 'ar', b: 'fr', from: 11, l1: .18, l2: .23, side: 1 }, { tip: 20, a: 'al', b: 'fl', from: 12, l1: .18, l2: .23, side: -1 }, { tip: 27, a: 'tr', b: 'sr', from: 23, l1: .27, l2: .28, side: 1 }, { tip: 28, a: 'tl', b: 'sl', from: 24, l1: .27, l2: .28, side: -1 }];

export class Touch {
  constructor() { this.stick = new Stick(); this.clear(); }
  // Yeni oyun, menü ya da duraklama: basılı kalan hiçbir şey sonrakine taşınmaz.
  clear() { this.stick.clear(); this.points = new Map(); this.held = new Set(); this.taps = []; this.cur = null; this.x = null; this.prev = null; this.side = 1; this.lane = 0; this.up = null; this.down = 0; this.last = null; this.pick = 'taş'; this.q = null; this.mood = null; this.grab = null; this.wheel = 0; this.carry = null; }

  // ---- parmak ve fare. x, y oyun pikselidir.
  press(id, x, y, mouse = false) { this.cur = null; this.points.set(id, { ...this.points.get(id), last: null, drag: false, x, y, x0: x, y0: y, mouse, on: true, fresh: true, track: null, gone: false, swiped: false }); }
  move(id, x, y, mouse = false) { const p = this.points.get(id); if (p) Object.assign(p, { x, y }); else if (mouse) { this.cur = null; this.points.set(id, { x, y, mouse, on: false }); } }
  release(id) { const p = this.points.get(id); if (!p) return; if (p.on && !p.swiped) p.tapped = true; p.on = false; if (!p.mouse) p.gone = true; }
  // Fare tekerleği Mikrop avında merceği, Dünya Küresi'nde haritayı yaklaştırır.
  roll(d, g) { if (g.id !== 'germs' && g.id !== 'globe') return false; this.wheel += Math.min(300, Math.max(-300, d)); return true; }
  leave(id) { const p = this.points.get(id); if (p) { p.on = false; p.gone = true; } }

  // Vadi oyunları (vale.js): solda kol, sağda düğmeler, boş yerde sürüklemek bakılan yönü çevirir. Farede basılı tutulan yere yürünür.
  vale(g) {
    const B = g.valeButtons(), f = this.stick.feed(this.points, g, B), acts = new Set(f.acts.filter(([id, fresh]) => fresh || id === 'at').map(([id]) => id)); let look = 0, at = null, dir = f.dir ? [f.dir.x * (f.force ?? 1), f.dir.y * (f.force ?? 1)] : null;
    for (const p of f.rest) { if (p.on && !p.fresh && p.lx != null) look += (p.x - p.lx) / g.U * 1.9; p.lx = p.on ? p.x : null; }
    for (const p of this.points.values()) if (p.mouse && (p.on || p.fresh)) { if (p.fresh) p.key = B.find(b => Math.hypot(p.x0 - b.x, p.y0 - b.y) < b.r * 1.1)?.id; if (p.key) { if (p.fresh || p.key === 'at') acts.add(p.key); } else at = { x: p.x, y: p.y }; }
    const a = [...this.held].map(k => ARROWS[k]).filter(Boolean), x = a.reduce((s, v) => s + v[0], 0), y = a.reduce((s, v) => s + v[1], 0), l = Math.hypot(x, y); if (l) dir = [x / l, y / l]; if (this.held.has(' ') || this.held.has('Enter')) acts.add('at'); for (const n of this.nums || []) if (B[n + 1]) acts.add(B[n + 1].id); this.nums = []; return { dir, look, at, acts: [...acts] };
  }

  // ---- klavye ve kumanda. Döndürdüğü true, tuşu oyunun kullandığını söyler.
  key(k, down, g) {
    if (k.length === 1) k = k.toLowerCase(); const arrow = ARROWS[k], hit = k === ' ' || k === 'Enter', n = '1234567890'.indexOf(k);
    if (!down) { this.held.delete(k); if (hit && this.cur) { this.cur.tapped = this.cur.on; this.cur.on = false; } return !!arrow || hit; }
    // Hokeyde, Işık Pası'nda, Tuğla tüneli'nde ve Hava tenisi'nde tuşlar imleci değil, doğrudan tokmağı ya da denizaltıyı götürür: W A S D soldaki, oklar sağdaki oyuncunun.
    if (DUO.has(g.id) && (arrow || hit)) { this.held.add(k); return true; }
    // Konvoyun çevrimiçi alanında boşluk ve Enter turbodur.
    if ((g.arena_ || ['surf', 'den'].includes(g.id)) && (hit || arrow && g.id !== 'snake')) { this.held.add(k); return true; }
    // Vadi oyunlarında oklar yürütür, boşluk ve Enter su balonu atar, sayı tuşları öbür düğmelere basar.
    if (g.def.vale && (arrow || hit || n >= 0)) { if (n >= 0 && !this.held.has(k)) (this.nums ||= []).push(n); this.held.add(k); return true; }
    // Robot koşusunda oklar doğrudan robotu oynatır; boşluk ve Enter zıplatır.
    if (g.id === 'runner' && (arrow || hit)) { if (!this.held.has(k)) g.runnerDo(...(arrow || [0, -1])); this.held.add(k); return true; }
    // Bulut adalarında sağ ve sol ok basılı tutulur; yukarı ok, boşluk ve Enter zıplatır.
    if (g.id === 'isles' && (arrow || hit)) { if (!this.held.has(k) && (hit || arrow[1] < 0)) g.islesJump(); this.held.add(k); return true; }
    // Penaltı ustasında oklar hedefi götürür, top yoldayken falso verir; boşluk ve Enter vurur.
    if (g.id === 'penalty' && (arrow || hit)) { if (hit && !this.held.has(k) && g.penaltyPad) g.penaltyPad.go = 1; this.held.add(k); return true; }
    // Mini golfte sağ ve sol ok yönü çevirir; boşluk ve Enter basılınca vuruş gerilir, bırakılınca vurur.
    if (g.id === 'golf' && (arrow || hit)) { this.held.add(k); return true; }
    // Potaya at oyununda sağ ve sol ok nişanı götürür; boşluk ve Enter basılınca yaylanır, bırakılınca atar.
    if (g.id === 'hoops' && (arrow || hit)) { this.held.add(k); return true; }
    // Robot bovlingde sağ ve sol ok robotu götürür, top yoldayken kıvırır; boşluk ve Enter basılı tutulup bırakılınca atar.
    if (g.id === 'bowling' && (arrow || hit)) { this.held.add(k); return true; }
    // Kutudan kutuya'da boşluk, Enter ve oklar basılı kaldıkça robot yaylanır.
    if (g.id === 'leap' && (arrow || hit)) { this.held.add(k); return true; }
    // Ritim zıplayışında her yeni basış bir zıplayıştır; basılı tutmak yeniden zıplatmaz.
    if (g.id === 'rhythm' && (arrow || hit)) { if (!this.held.has(k)) g.rhythmTap(); this.held.add(k); return true; }
    // Roket çantasında boşluk, Enter ve yukarı ok basılı kaldıkça robot yükselir.
    if (g.id === 'jetpack' && (arrow || hit)) { if (k !== 'ArrowDown') this.held.add(k); return true; }
    // Bulut Kulesi'nde boşluk ve Enter katı bırakır, sağ ve sol ok vinci götürür.
    if (g.id === 'tower' && (arrow || hit)) { if (hit && !this.held.has(k)) (g.towerPad ||= {}).go = true; this.held.add(k); return true; }
    // Hediye Gemisi'nde sağ ve sol ok paketi götürür, yukarı ok, boşluk ve Enter çevirir, aşağı ok hızlı indirir.
    if (g.id === 'cargo' && (arrow || hit)) { if (!this.held.has(k)) { const P = g.cargoPad ||= {}; if (hit || arrow[1] < 0) P.turn = 1; else if (arrow[0]) { P.step = arrow[0]; P.hold = 0; } } this.held.add(k); return true; }
    // Gezegen Birleştir'de sağ ve sol ok daireyi götürür, boşluk ve Enter gezegeni bırakır.
    if (g.id === 'merge' && (arrow || hit)) { if (hit && !this.held.has(k)) (g.mergePad ||= {}).go = true; this.held.add(k); return true; }
    // Hortum Bahçesi'nde oklar kareleri gezer, boşluk ve Enter hortumu tutar ya da bırakır.
    if (g.id === 'hoses' && (arrow || hit)) { if (hit ? !this.held.has(k) : true) g.hosesPad = hit ? { go: true } : { move: arrow }; this.held.add(k); return true; }
    // Uykucu Kirpiler'de oklar kareleri gezer, boşluk ve Enter tırmıklar, M işaret koyar.
    if (g.id === 'halo') { if (g.halo_?.pick) { if (!this.held.has(k)) g.haloPad = arrow ? { move: arrow[0] || arrow[1] } : hit ? { go: true } : /^[1-3]$/.test(k) ? { card: +k } : null; this.held.add(k); return !!(arrow || hit || /^[1-3]$/.test(k)); } if (arrow) { this.held.add(k); return true; } }
    if (['beacon', 'glimmer', 'orchard', 'cottage'].includes(g.id) && arrow) { this.held.add(k); return true; }
    // Robotun mutfağında oklar kapları ve fırını gezer, boşluk ve Enter seçer, rakamlar kabın kendisidir.
    if (g.id === 'bistro' && (arrow || hit || /^[0-9]$/.test(k))) { if (arrow || !this.held.has(k)) g.bistroPad = arrow ? { move: arrow } : hit ? { go: true } : { card: (+k + 9) % 10 }; this.held.add(k); return true; }
    // Bebek robota bak'ta oklar raftaki eşyaları gezer, boşluk ve Enter eşyayı robota götürür.
    if (g.id === 'pamper' && (arrow || hit)) { g.pamperPad = arrow ? { move: arrow } : { go: true }; this.held.add(k); return true; }
    if (g.id === 'voxel' && (arrow || hit || /^[0-7rR]$/.test(k))) { if (arrow || !this.held.has(k)) g.voxelPad = arrow ? { move: arrow } : hit ? { go: true } : /^[0rR]$/.test(k) ? { turn: true } : { card: +k }; this.held.add(k); return true; }
    if (g.id === 'sprinkler' && (arrow || hit || /^[1-4]$/.test(k))) { if (arrow || !this.held.has(k)) g.sprinklerPad = arrow ? { move: arrow } : hit ? { go: true } : { card: +k }; this.held.add(k); return true; }
    if (g.id === 'shield' && (arrow || hit || /^[1-5]$/.test(k))) { if (arrow || !this.held.has(k)) g.shieldPad = arrow ? { move: arrow } : hit ? { go: true } : { card: +k }; this.held.add(k); return true; }
    if (g.id === 'hogs' && (arrow || hit || k === 'm')) { if (arrow || !this.held.has(k)) g.hogsPad = arrow ? { move: arrow } : hit ? { go: true } : { sign: true }; this.held.add(k); return true; }
    // Harf Fenerleri'nde harfler yazılır, geri tuşu siler, oklar tepside gezer, boşluk ve Enter seçer ya da yakar.
    if (g.id === 'lantern' && (arrow || hit || k === 'Backspace' || /^\p{L}$/u.test(k))) { if (arrow || !this.held.has(k)) (g.lanternPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : k === 'Backspace' ? { back: true } : { letter: k }); this.held.add(k); return true; }
    // Sayı penceresi'nde oklar camları gezer, boşluk ve Enter seçer, ? ipucu verir.
    if (g.id === 'panes' && (arrow || hit || k === '?')) { if (arrow || !this.held.has(k)) (g.panesPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : { tip: true }); this.held.add(k); return true; }
    // Huppio IQ Test'te oklar kartları gezer, boşluk ve Enter seçer, 1-4 doğrudan seçer.
    if (g.id === 'iq' && (arrow || hit || /^[1-4]$/.test(k))) { if (arrow || !this.held.has(k)) (g.iqPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : { card: +k }); this.held.add(k); return true; }
    // Yasak Kelime ve Gizli Robot'ta oklar düğmeleri gezer, boşluk ve Enter basar; kapalı kart da böyle açılıp kapanır.
    if ((g.id === 'nosay' || g.id === 'decoy') && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.partyPad ||= []).push(arrow ? { move: arrow } : { go: true }); this.held.add(k); return true; }
    // Kelime Yumağı'nda oklar düğmeleri gezer, boşluk ve Enter ilk ve son harfi seçer, geri tuşu vazgeçer, ? ipucu verir.
    if (g.id === 'yarn' && (arrow || hit || k === 'Backspace' || k === '?')) { if (arrow || !this.held.has(k)) (g.yarnPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : k === '?' ? { tip: true } : { back: true }); this.held.add(k); return true; }
    // Robot yapbozu'nda oklar parçayı ve yeri seçer, boşluk ve Enter alır ve koyar, geri tuşu bırakır, B resmi, ? yeri gösterir.
    if (g.id === 'jigsaw' && (arrow || hit || k === 'Backspace' || k === '?' || k === 'b' || k === 'B')) { if (arrow || !this.held.has(k)) (g.jigsawPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : k === '?' ? { tip: true } : k === 'Backspace' ? { back: true } : { look: true }); this.held.add(k); return true; }
    // Taşların Altındaki Resim'de oklar açık taşlarda gezer, boşluk ve Enter seçer, geri tuşu bırakır, K karıştırır, ? bir çift gösterir.
    if (g.id === 'tiles' && (arrow || hit || k === 'Backspace' || k === '?' || k === 'k' || k === 'K')) { if (arrow || !this.held.has(k)) (g.tilesPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : k === '?' ? { tip: true } : k === 'Backspace' ? { back: true } : { mix: true }); this.held.add(k); return true; }
    // Mevsim Merdiveni'nde oklar yığınlarda ve kartlarda gezer, boşluk ve Enter alır ve koyar, geri tuşu hamleyi siler, D desteden çeker, ? sıradaki hamleyi gösterir.
    if (g.id === 'seasons' && (arrow || hit || k === 'Backspace' || k === '?' || k === 'd' || k === 'D')) { if (arrow || !this.held.has(k)) (g.seasonsPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : k === '?' ? { tip: true } : k === 'Backspace' ? { back: true } : { draw: true }); this.held.add(k); return true; }
    // Kurbağa Köprüleri'nde oklar yapraklarda gezer, boşluk seçer, seçiliyken ok köprü kurar, silme tuşu geri alır.
    if (g.id === 'frogs' && (arrow || hit || k === 'Backspace')) { if (arrow || !this.held.has(k)) (g.frogsPad ||= []).push(arrow || (k === 'Backspace' ? 'geri' : 'sec')); this.held.add(k); return true; }
    // Civciv Onlusu'nda oklar gezer, boşluk ipi başlatır ve kapatır.
    if (g.id === 'chick' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.chickPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Kurabiyeler Kavanoza'da boşluk zarı atar ve yürütür, oklar seçer.
    if (g.id === 'cookie' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.cookiePad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Benekli Kanatlar'da oklar taş seçer, boşluk koyar.
    if (g.id === 'ladybug' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.ladybugPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Yıldız Terzisi'nde oklar yıldızdan yıldıza uçurur, boşluk başlatır, silme tuşu geri alır.
    if (g.id === 'stitch' && (arrow || hit || k === 'Backspace')) { if (arrow || !this.held.has(k)) (g.stitchPad ||= []).push(arrow || (k === 'Backspace' ? 'geri' : 'sec')); this.held.add(k); return true; }
    // Fırıldak Bahçesi'nde oklar noktalarda gezer, boşluk seçer.
    // Dünya Küresi'nde oklar küreyi çevirir, artı ve eksi yaklaştırıp uzaklaştırır, boşluk ortadaki yeri seçer.
    if (g.id === 'globe' && (arrow || hit || '+-='.includes(k))) { if (hit && !this.held.has(k)) this.chosen = true; this.held.add(k); return true; }
    if (g.id === 'whirl' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.whirlPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Mangala'da oklar kuyularda gezer, boşluk seçer.
    if (g.id === 'sow' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.sowPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Atla Dal Penguen'de oklar penguenlerde, buzlarda ve düğmelerde gezer, boşluk seçer.
    if (g.id === 'floe' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.floePad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Robot Defilesi'nde oklar rafta ve düğmelerde gezer, boşluk seçer.
    if (g.id === 'catwalk' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.catwalkPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Zıpzıp Atölyesi'nde boşluk zıplatır, oklar makinelerde ve kamyonda gezer.
    if (g.id === 'boing' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.boingPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Robotlar Eve Dönüyor'da oklar parçalarda ve yolda gezer, boşluk ve Enter seçer.
    if (g.id === 'homeward' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.homewardPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Merak Kazanı'nda oklar rafta gezer, boşluk ve Enter kazana atar.
    if (g.id === 'brew' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.brewPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Robotun Gizli Dondurması'nda oklar topların ve düğmenin arasında gezer, boşluk ve Enter seçer.
    if (g.id === 'gelato' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.gelatoPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Gündüz Gece Taşları'nda oklar kareden kareye gezer, boşluk ve Enter taşı koyar.
    if (g.id === 'daynight' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.daynightPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Sisteki Tekneler'de oklar kareden kareye gezer, boşluk ve Enter fener tutar.
    if (g.id === 'fog' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.fogPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Bulut Destesi'nde oklar kartlar ve deste arasında gezer, boşluk ve Enter oynar.
    if (g.id === 'cirrus' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.cirrusPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Yonca Turu'nda boşluk ve Enter zarı atar ya da robotu seçer, oklar robotlar arasında gezer.
    if (g.id === 'clover' && (arrow || hit)) { if (arrow || !this.held.has(k)) (g.cloverPad ||= []).push(arrow || 'sec'); this.held.add(k); return true; }
    // Pınardan Bahçeye'de oklar gezer, boşluk ve Enter taşı çevirir, ? ipucu verir.
    if (g.id === 'rill' && (arrow || hit || k === '?')) { if (arrow || !this.held.has(k)) (g.rillPad ||= []).push(arrow || (hit ? 'cevir' : 'ipucu')); this.held.add(k); return true; }
    // Çiçekten Resim'de oklar gezer, boşluk ve Enter diker, X taş koyar, ? ipucu verir.
    if (g.id === 'posy' && (arrow || hit || k === 'x' || k === '?')) { if (arrow || !this.held.has(k)) (g.posyPad ||= []).push(arrow || (hit ? 'dik' : k === 'x' ? 'tas' : 'ipucu')); this.held.add(k); return true; }
    // Deniz Simitleri'nde 1, 2, 3 direği seçer, geri tuşu hamleyi siler, ? ipucu verir.
    if (g.id === 'lido' && (/^[123]$/.test(k) || k === 'Backspace' || k === '?')) { if (!this.held.has(k)) (g.lidoPad ||= []).push(k === '?' ? 'ipucu' : k === 'Backspace' ? 'geri' : k - 1); this.held.add(k); return true; }
    // Boşluktaki robot'ta oklar robotu yürütür, geri tuşu hamleyi siler, ? ipucu verir.
    if (g.id === 'nook' && (arrow || k === 'Backspace' || k === '?')) { if (!this.held.has(k)) (g.nookPad ||= []).push(arrow ? { move: arrow } : k === '?' ? { tip: true } : { back: true }); this.held.add(k); return true; }
    // Yol ver kaptan'da oklar tekneleri gezer ve tutulan tekneyi kaydırır, boşluk ve Enter tutar ya da bırakır, geri tuşu hamleyi siler, ? ipucu verir.
    if (g.id === 'quay' && (arrow || hit || k === 'Backspace' || k === '?')) { if (arrow || !this.held.has(k)) (g.quayPad ||= []).push(arrow ? { move: arrow } : hit ? { go: true } : k === '?' ? { tip: true } : { back: true }); this.held.add(k); return true; }
    // Pil Salıncağı'nda oklar sarmaşığı seçer, boşluk ve Enter koparır.
    if (g.id === 'vines' && (arrow || hit)) { if (!this.held.has(k)) { const P = g.vinesPad ||= { swipes: [], taps: [] }; if (hit) P.go = true; else P.move = arrow[0] || arrow[1]; } this.held.add(k); return true; }
    // Kancalı robotta boşluk, Enter ve oklar basılı kaldıkça ip tutulur.
    if (g.id === 'swing' && (arrow || hit)) { this.held.add(k); return true; }
    // Bilye yolunda oklar yolu eğer.
    if (g.id === 'marble' && arrow) { this.held.add(k); return true; }
    // Yapışkan topta yukarı ok yürütür, sol ve sağ oklar çevirir.
    if (g.id === 'clump' && (arrow || hit)) { this.held.add(k); return true; }
    // Robot tiltinde sol ve sağ ok kendi kolunu, boşluk tuşu ikisini kaldırır.
    if (g.id === 'pinball' && (arrow || hit)) { this.held.add(k); return true; }
    // Robot bilardosunda oklar ıstakayı çevirir, boşluk tuşu gerer.
    if (g.id === 'billiard' && (arrow || hit)) { this.held.add(k); return true; }
    // Hedef okçusunda oklar nişanı kaydırır, boşluk tuşu yayı gerer.
    if (g.id === 'archer' && (arrow || hit)) { this.held.add(k); return true; }
    // Mamut Vadisi'nde oklar nişanı kaydırır, boşluk tuşu gerer, 1 ve 2 silahı değiştirir.
    // Masamdaki Köy'de ve Parmak Yayı'nda oklar imleci götürür, boşluk ve Enter basılı kaldıkça tutar.
    if ((g.id === 'hamlet' || g.id === 'twang') && (arrow || hit)) { this.held.add(k); return true; }
    if (g.id === 'mammoth' && (arrow || hit)) { this.held.add(k); return true; }
    if (g.id === 'mammoth' && (k === '1' || k === '2')) { (g.mammothPad ||= {}).arm = k === '1' ? 'ok' : 'mizrak'; return true; }
    // Balık tutta oklar kancayı yüzdürür.
    if (g.id === 'angler' && arrow) { this.held.add(k); return true; }
    // Aya iniş oklarla da oynanır: yukarı ok motoru yakar, yan oklar modülü eğer.
    if (g.id === 'lander' && arrow) { this.held.add(k); return true; }
    // Göktaşı devriyesi oklarla da oynanır.
    if (g.id === 'patrol' && arrow) { this.held.add(k); return true; }
    // Boya bölgesi oklarla da oynanır.
    if (g.id === 'area' && arrow) { this.held.add(k); return true; }
    // Büyüyen damla oklarla kayar, boşluk ve Enter fırlatır.
    if (g.id === 'dew' && (arrow || hit)) { if (hit) { if (!this.held.has(k)) this.dewGo = true; } this.held.add(k); return true; }
    // Aç delik oklarla da gezer.
    if (g.id === 'hole' && arrow && !g.arena_) { this.held.add(k); return true; }
    // Balonu koru'da oklar basılı kaldıkça kalkanı gezdirir.
    if (g.id === 'escort' && arrow) { this.held.add(k); return true; }
    // Şişme parkurda her tuş basılı kaldıkça robot koşar.
    if (g.id === 'park' && !g.arena_ && (arrow || hit)) { this.held.add(k); return true; }
    // Varil kulesinde her tuş zıplatır, basılı kaldıkça robot bekler.
    if (g.id === 'barrel' && (arrow || hit)) { this.held.add(k); return true; }
    // Hızlı tekerde her tuş basılı kaldıkça robot yuvarlanır, bırakınca zıplar.
    if (g.id === 'dash' && (arrow || hit)) { this.held.add(k); return true; }
    // Tepe uçuşunda her tuş basılı kaldıkça robot dalar.
    if (g.id === 'soar' && (arrow || hit)) { this.held.add(k); return true; }
    // Kar kızağında her tuş aynı işi yapar: basınca zıplar, basılı kalınca takla atar.
    if (g.id === 'sled' && (arrow || hit)) { this.held.add(k); return true; }
    // Uzay kalkanında sağ ve sol ok basılı kaldıkça gemi o yana gider.
    if (g.id === 'meteor' && arrow) { this.held.add(k); return true; }
    // Tepe arabasında sağ ve yukarı ok gaz, sol ve aşağı ok frendir.
    if ((g.id === 'climber' || g.id === 'trial') && arrow) { this.held.add(k); return true; }
    // Sarmal kulede sağ ve sol ok basılı kaldıkça kule o yana döner.
    if (g.id === 'helix' && arrow) { this.held.add(k); return true; }
    // Yaylı robotta sağ ve sol ok basılı kaldıkça robot o yana gider.
    if (g.id === 'hopper' && arrow) { this.held.add(k); return true; }
    // Robot rallisinde sağ ve sol ok basılı kaldıkça direksiyon o yana kırılır.
    if (g.id === 'bike' && arrow) { this.held.add(k); return true; }
    if (g.id === 'racer' && arrow) { this.held.add(k); return true; }
    // Karşıya geçte her ok basışı bir adımdır; boşluk da ileri götürür.
    if (g.id === 'strider' && (arrow || k === ' ')) { if (!this.held.has(k)) g.striderGo(!arrow || arrow[1] < 0 ? 0 : arrow[0] < 0 ? 1 : arrow[1] > 0 ? 2 : 3); this.held.add(k); return true; }
    // Pil labirentinde oklar robotun döneceği yönü söyler.
    if (g.id === 'hedge' && arrow) { if (!this.held.has(k)) g.hedgeTurn(arrow[1] < 0 ? 0 : arrow[0] < 0 ? 1 : arrow[1] > 0 ? 2 : 3); this.held.add(k); return true; }
    // Pervaneli robotta boşluk, Enter ve yukarı ok bir kez iter.
    if (g.id === 'copter' && (arrow || hit)) { if (!this.held.has(k) && (hit || arrow[1] < 0)) g.copterPush(); this.held.add(k); return true; }
    // Pusula Kaptanı'nda boşluk ve Enter doğrudan dümene basar.
    if (hit && g.id === 'compass') { if (!this.held.has(k)) this.taps.push(...spots(g)); this.held.add(k); return true; }
    // Robotun yolunda oklar komut dizer, boşluk ve Enter robotu çalıştırır.
    if (g.id === 'route' && (arrow || hit) && g.route_?.phase !== 'pick') { const s = this.held.has(k) ? null : g.routeKey(arrow); this.held.add(k); if (s) this.taps.push({ x: s.x, y: s.y }); return true; }
    // Küçük kasiyerde boşluk ve Enter tablayı müşteriye verir.
    if (g.id === 'cashier' && hit && g.cashier_?.phase === 'plan') { const s = this.held.has(k) ? null : g.cashierSpots().find(b => b.id === 'git'); this.held.add(k); if (s) this.taps.push({ x: s.x, y: s.y }); return true; }
    // Mikrop avında + ve − merceği yaklaştırır, uzaklaştırır.
    if (g.id === 'germs' && '+=-_'.includes(k)) { this.held.add(k); return true; }
    if (arrow) { if (g.id === 'dodge' && !this.held.has(k)) this.act(...arrow); else if (g.id !== 'dodge') this.cur ||= { x: g.W / 2, y: g.H * (g.id === 'ball' || g.id === 'kick' ? .8 : .55) }; this.held.add(k); return true; }
    if (hit) { if (g.id === 'dodge') { if (!this.held.has(k)) this.act(0, -1); } else if (!this.held.has(k)) { this.cur ||= { x: g.W / 2, y: g.H * .55 }; Object.assign(this.cur, { on: true, fresh: true, track: null }); } this.held.add(k); return true; }
    if (n >= 0) { const s = g.id === 'tug' ? spots(g).find(c => c.id === n) : spots(g)[n]; if (!s) return g.id === 'tug'; if (!this.held.has(k)) { this.held.add(k); this.taps.push({ x: s.x, y: s.y }); } return true; }
    return false;
  }
  // Zıpla ve eğil oyununun hareketleri.
  act(dx, dy) { if (dx) this.lane = dx; else (dy < 0 ? this.want = 'up' : this.down = .7); }

  // Bu karede etkin olan bütün noktalar. Bir kareden kısa dokunuş da bir kez sayılır.
  active(g, dt) {
    const c = this.cur; if (c) { const v = Math.min(g.W, g.H) * 1.3 * dt; for (const k of this.held) { const a = ARROWS[k]; if (a) { c.x = clamp(c.x + a[0] * v, 0, g.W); c.y = clamp(c.y + a[1] * v, 0, g.H); } } }
    const all = [...this.points.values(), ...(c ? [c] : [])], out = all.filter(p => p.on || p.fresh || HOVER.has(g.id) && !p.gone);
    for (const p of all) p.hit = p.fresh, p.fresh = false; for (const [id, p] of this.points) if (p.gone) this.points.delete(id);
    return out;
  }
  hands(g, dt) {
    const U = Math.min(g.W, g.H), hs = U * .13, at = (t, x, y) => { t.l = Array.from({ length: 21 }, () => ({ x, y, z: 0 })); if (g.id === 'wave') t.l[4].x += hs; t.hs = hs; return t; };
    // Bahçe Hasadı: ürün komşusuna doğru kaydırılır (flick) ya da iki ürüne sırayla dokunulur (poke). Klavyede imleç gezer.
    if (g.id === 'harvest') { g.flick = g.poke = null; g.focus = this.cur; for (const p of [...this.points.values(), ...(this.cur ? [this.cur] : [])]) { const dx = p.x - p.x0, dy = p.y - p.y0, key = p === this.cur; if (!key && (p.on || p.tapped) && !p.swiped && Math.hypot(dx, dy) > U * .05) { p.swiped = true; g.flick = { x0: p.x0, y0: p.y0, x: dx, y: dy }; } else if (p.tapped && !p.swiped) g.poke = { x: p.x, y: p.y }; p.tapped = false; } }
    // Robot Defilesi'nde her dokunuş hemen sayılır.
    if (g.id === 'catwalk') { for (const p of this.points.values()) { if (p.fresh) (g.catwalkTaps ||= []).push({ x: p.x, y: p.y }); p.tapped = false; } this.active(g, dt); return []; }
    // Zıpzıp Atölyesi'nde her dokunuş hemen sayılır, iki parmak da olur; basılı duran parmak yavaş yavaş zıplatır.
    if (g.id === 'boing') { g.boingHeld = []; for (const p of this.points.values()) { if (p.fresh) (g.boingTaps ||= []).push({ x: p.x, y: p.y }); else if (p.on) g.boingHeld.push({ x: p.x, y: p.y }); p.tapped = false; } this.active(g, dt); return []; }
    // Balon atışı bırakınca olur: kalkan parmağın yeri oyuna ayrıca verilir.
    if (g.id === 'aim' || g.id === 'parade') { const up = [...this.points.values(), this.cur].find(p => p?.tapped); g.shot = up ? { x: up.x, y: up.y } : null; if (up) up.tapped = false; }
    // Robot koşusunda kaydırmak hareketi yapar; kenara dokunmak o yana geçirir, ortaya dokunmak zıplatır. Kalkan parmak active içinde silinir, bu yüzden dokunuşa ondan önce bakılır.
    if (g.id === 'runner') { for (const p of this.points.values()) { const dx = p.x - p.x0, dy = p.y - p.y0; if (p.on && !p.swiped && Math.hypot(dx, dy) > U * .05) { p.swiped = true; Math.abs(dx) > Math.abs(dy) ? g.runnerDo(dx, 0) : g.runnerDo(0, dy); } else if (p.tapped) { const k = p.x / g.W; g.runnerDo(...k < .34 ? [-1, 0] : k > .66 ? [1, 0] : [0, -1]); } p.tapped = false; } this.active(g, dt); return []; }
    // Penaltı ustasında parmağın yeri hedeftir, kalkması vuruştur; yorumu penalty.js yapar.
    if (g.id === 'penalty') {
      const P = g.penaltyPad ||= { go: 0 }, n = [...this.points].filter(([, p]) => p.on || p.tapped).at(-1); P.on = !!n; if (n) Object.assign(P, { x: n[1].x, y: n[1].y, id: n[0] + ':' + n[1].x0 + ':' + n[1].y0 }); for (const [i, a] of [[0, 'dx'], [1, 'dy']]) P[a] = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0); for (const p of this.points.values()) p.tapped = false; this.active(g, dt); return [];
    }
    // Mini golfte ekrana basan parmak sopayı tutar; çekiş ve bırakma golf.js içinde yorumlanır.
    if (g.id === 'golf') {
      const P = g.golfPad ||= { held: 0, go: 0 }, ready = g.golf_?.phase === 'hazir', hold = this.held.has(' ') || this.held.has('Enter'), n = [...this.points].filter(([, p]) => p.on).at(-1); P.on = !!n; if (n) Object.assign(P, { x: n[1].x, y: n[1].y, id: n[0] + ':' + n[1].x0 + ':' + n[1].y0 }); P.dir = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0); for (const p of this.points.values()) p.tapped = false;
      if (hold && ready) P.held += dt; else { if (P.held > 0 && ready) P.go = 1; P.held = 0; } this.active(g, dt); return [];
    }
    // Potaya at oyununda parmağın yeri oyuna verilir, yukarı itişi oyun kendisi sezer. Kısa dokunuş dokunulan yana atar; atıştan önce başlayıp süren dokunuş yeniden atmaz.
    if (g.id === 'hoops') {
      const P = g.hoopsPad ||= { held: 0, go: 0 }, ready = g.hoops_?.phase === 'hazir', hold = this.held.has(' ') || this.held.has('Enter'), n = [...this.points].filter(([, p]) => p.on).at(-1); P.on = !!n; if (n) Object.assign(P, { x: n[1].x, y: n[1].y, id: n[0] + ':' + n[1].x0 + ':' + n[1].y0 }); P.dir = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0);
      for (const p of this.points.values()) { if (p.on && !ready) p.late = true; if (p.on && p.fresh && ready) p.late = false; if (p.tapped) { if (!p.late && p.y0 - p.y > -.05 * g.H) { P.go = 1; P.tapX = p.x / g.W; } p.tapped = false; } }
      if (hold && ready) P.held += dt; else { if (P.held > 0 && ready) P.go = 1; P.held = 0; } this.active(g, dt); return [];
    }
    // Robot bovlingde parmağın yeri oyuna verilir, itişi oyun kendisi sezer. Kısa dokunuş ve bırakılan boşluk tuşu da atar; atıştan önce başlayıp süren dokunuş yeniden atmaz.
    if (g.id === 'bowling') {
      const P = g.bowlingPad ||= { held: 0, go: 0 }, ready = g.bowling_?.phase === 'hazir', hold = this.held.has(' ') || this.held.has('Enter'), n = [...this.points].filter(([, p]) => p.on).at(-1); P.on = !!n; if (n) Object.assign(P, { x: n[1].x, y: n[1].y, id: n[0] + ':' + n[1].x0 + ':' + n[1].y0 }); P.dir = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0);
      for (const p of this.points.values()) { if (p.on && !ready) p.late = true; if (p.on && p.fresh && ready) p.late = false; if (p.tapped) { const up = (p.y0 - p.y) / g.H; if (!p.late && up > -.05) P.go = .4 + Math.min(.3, Math.max(0, up)); p.tapped = false; } }
      if (hold && ready) P.held += dt; else { if (P.held > 0 && ready) P.go = Math.min(1, Math.max(.2, P.held / .9)); P.held = 0; } this.active(g, dt); return [];
    }
    // Kutudan kutuya'da ekranın neresine olursa olsun basılı tutmak yayı gerer, kaldırmak atlatır.
    if (g.id === 'leap') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on) on = true; else p.tapped = false; } g.leapHold = on; this.active(g, dt); return []; }
    // Roket çantasında ekranın neresine olursa olsun basılı tutmak yükseltir, kaldırmak alçaltır.
    if (g.id === 'jetpack') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on) on = true; else p.tapped = false; } g.jetpackFire = on; this.active(g, dt); return []; }
    // Bulut Kulesi'nde her yeni dokunuş katı bırakır. Vinci götürme sürümünde vinç parmağın altına gider, parmak kalkınca kat düşer; çok kısa dokunuş vinci yalnızca çağırır.
    if (g.id === 'tower') {
      const P = g.towerPad ||= {}, drive = g.towerRules().drive; P.dir = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0); P.x = P.dir ? null : P.x ?? null; for (const p of this.points.values()) {
        if (p.on && p.fresh) { p.long = 0; p.done = !drive; if (!drive) P.go = true; } if (p.on) { p.long = (p.long || 0) + dt; if (drive) P.x = p.x; } else if (p.tapped) { if (!p.done && (!drive || p.long > .2)) P.go = true; p.tapped = p.done = false; } }
      this.active(g, dt); return [];
    }
    // Hediye Gemisi'nde parmak yana kayınca paket kayar, dokununca döner, aşağı çekilince hızla iner. İki düğme de aynı işi yapar.
    if (g.id === 'cargo') {
      const P = g.cargoPad ||= {}, V = g.cargoPlace(), pad = p => V.keys.findIndex(k => Math.hypot(k.x - p.x, k.y - p.y) < k.r * 1.2); P.dir = clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0), -1, 1); P.down = [...this.held].some(k => ARROWS[k]?.[1] > 0); P.lit = (P.lit || [0, 0]).map(v => Math.max(0, v - dt));
      for (const p of this.points.values()) {
        if (p.fresh && (p.on || p.tapped)) { p.old = 0; p.sx = p.x0; p.far = 0; p.key = pad({ x: p.x0, y: p.y0 }); if (p.key >= 0) { P[p.key ? 'drop' : 'turn'] = 1; P.lit[p.key] = .15; } } if (p.key >= 0) { p.tapped = false; continue; }
        const dx = p.x - p.x0, dy = p.y - p.y0; p.far = Math.max(p.far || 0, Math.hypot(dx, dy)); if (p.on || p.tapped) { p.old = (p.old || 0) + dt; if (!p.swiped && dy > U * .09 && dy > Math.abs(dx) * 1.5 && p.old < .45) { p.swiped = true; p.tapped = false; P.drop = 1; } else if (!p.swiped && p.far > U * .025) { P.dx = (P.dx || 0) + (p.x - (p.sx ?? p.x)) / V.s; p.sx = p.x; } }
        if (p.tapped) { if (p.far <= U * .025 && p.old < .4) P.turn = 1; p.tapped = false; }
      }
      this.active(g, dt); return [];
    }
    // Gezegen Birleştir'de daire parmağın altına gider, parmak kalkınca gezegen düşer; kısa dokunuş da dokunulan yere bırakır.
    if (g.id === 'merge') {
      const P = g.mergePad ||= {}; P.dir = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0); if (this.held.size) P.x = null; for (const p of this.points.values()) { if (p.on) P.x = p.x; else if (p.tapped) { P.x = p.x; P.go = true; p.tapped = false; } }
      this.active(g, dt); return [];
    }
    // Bilye yolunda parmağın bastığı yer orta sayılır; oradan ne yana kayarsa yol o yana eğilir.
    if (g.id === 'marble') {
      const p = [...this.points.values()].find(p => p.on), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)), r = Math.min(g.W, g.H) * .11; if (p) { const o = { x: p.x0, y: p.y0 }; g.marblePad = { x: clamp((p.x - o.x) / r, -1, 1), y: clamp((o.y - p.y) / r, -1, 1), at: o }; } else g.marblePad = d[0] || d[1] ? { x: d[0] * .75, y: -d[1] * .85 } : null;
      for (const q of this.points.values()) q.tapped = false; this.active(g, dt); return [];
    }
    // Yapışkan topta parmak basılıyken top yürür, parmağın yeri dönüşü verir.
    if (g.id === 'clump') {
      const p = [...this.points.values()].find(p => p.on), dir = (this.held.has('ArrowRight') ? 1 : 0) - (this.held.has('ArrowLeft') ? 1 : 0), go = dir || this.held.has('ArrowUp') || this.held.has(' ') || this.held.has('Enter'); g.clumpPad = go ? { dir, go: true } : { on: !!p, x: p ? p.x : g.W / 2 };
      this.active(g, dt); return [];
    }
    // Robot tiltinde basılan yarı o taraftaki kolu kaldırır; iki parmak ikisini birden.
    if (g.id === 'pinball') {
      const P = g.pinballPad ||= { l: 0, r: 0 }, both = this.held.has(' ') || this.held.has('Enter') || this.held.has('ArrowUp'); P.l = both || this.held.has('ArrowLeft') ? 1 : 0; P.r = both || this.held.has('ArrowRight') ? 1 : 0; for (const p of this.points.values()) { if (p.on || p.tapped) P[p.x < g.W / 2 ? 'l' : 'r'] = 1; p.tapped = false; }
      this.active(g, dt); return [];
    }
    // Robot bilardosunda ekrana basan parmak ıstakayı tutar; çekiş ve bırakma billiard.js içinde yorumlanır.
    if (g.id === 'billiard') {
      const P = g.billiardPad ||= { held: 0, go: 0, turn: 0 }, ready = g.billiard_?.phase === 'hazir', hold = this.held.has(' ') || this.held.has('Enter'), n = [...this.points].filter(([, p]) => p.on).at(-1); P.on = !!n; if (n) Object.assign(P, { x: n[1].x, y: n[1].y, id: n[0] + ':' + n[1].x0 + ':' + n[1].y0 }); P.dir = clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0) + (ARROWS[k]?.[1] || 0), 0), -1, 1); P.turn = P.dir ? P.turn + dt : 0; P.slow = P.turn < .3 || P.held > 0; for (const p of this.points.values()) p.tapped = false;
      if (hold && ready) P.held += dt; else { if (P.held > 0 && ready) P.go = 1; P.held = 0; } this.active(g, dt); return [];
    }
    // Hedef okçusunda basılı parmak yayı gerer; kısa dokunuş dokunulan yere kendiliğinden atar.
    // Masamdaki Köy: her parmak bir el gibidir; kısa dokunuş da bir kare basılı görünür, sonra bırakılır.
    if (g.id === 'hamlet' || g.id === 'twang') {
      const P = g.hamletPad ||= {}, l = []; for (const [id, q] of this.points) { const on = q.on || q.fresh; if (on || q.mouse || q.tapped || q.seen) l.push({ id, x: q.x, y: q.y, on, mouse: q.mouse && !on, tapped: q.tapped }); q.seen = on; q.tapped = q.fresh && !q.on; q.fresh = false; }
      const d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)), key = this.held.has(' ') || this.held.has('Enter'); if (d[0] || d[1] || key) P.keys = true; else if (l.some(q => q.on)) P.keys = false; if (P.keys) { P.cur ||= { x: g.W / 2, y: g.H / 2 }; P.cur.x = clamp(P.cur.x + d[0] * dt * g.U * .8, 0, g.W); P.cur.y = clamp(P.cur.y + d[1] * dt * g.U * .8, 0, g.H); l.push({ id: 'tus', ...P.cur, on: key, mouse: !key, tapped: false }); } P.list = l; this.active(g, dt); return [];
    }
    if (g.id === 'mammoth') {
      const P = g.mammothPad ||= {}, all = [...this.points.values()]; for (const q of all) { if (q.on && !q.old) { const b = g.mammothSpots().find(b => Math.hypot(b.x - q.x, b.y - q.y) < b.r * 1.15); q.button = !!b; q.x0 = q.x; q.y0 = q.y; q.sling = q.y > g.H * .72; if (b) P.arm = b.n; } if (q.on) q.old = (q.old || 0) + dt; else { if (q.tapped && (q.old || 0) < .22 && !q.button && !q.sling) P.tap = { x: q.x, y: q.y }; q.tapped = false; q.old = 0; q.button = false; } }
      const p = all.filter(p => p.on && !p.button).at(-1); P.on = !!p && (p.old > .07 || p.sling); if (p) Object.assign(P, { x: p.x, y: p.y, x0: p.x0, y0: p.y0, sling: p.sling, old: p.old }); P.key = this.held.has(' ') || this.held.has('Enter'); const d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); P.dir = d[0] || d[1] ? d : null; if (P.dir || P.key) P.keys = true; this.active(g, dt); return [];
    }
    if (g.id === 'archer') {
      const P = g.archerPad ||= {}, p = [...this.points.values()].filter(p => p.on).at(-1); for (const q of this.points.values()) { if (q.on) q.old = (q.old || 0) + dt; else { if (q.tapped && (q.old || 0) < .3) P.tap = { x: q.x, y: q.y }; q.tapped = false; q.old = 0; } } P.on = !!p; if (p) Object.assign(P, { x: p.x, y: p.y, old: p.old }); P.key = this.held.has(' ') || this.held.has('Enter'); const d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); P.dir = d[0] || d[1] ? d : null; this.active(g, dt); return [];
    }
    // Balık tutta kanca parmağın olduğu yana yüzer.
    if (g.id === 'angler') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.anglerPad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : null; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Aya inişte parmak modülün üstündeyse motor yanar, yandaysa modül o yana kayar.
    if (g.id === 'lander') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.landerPad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : null; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Göktaşı devriyesinde gemi parmağın olduğu yana döner, parmak uzaktaysa oraya uçar.
    if (g.id === 'patrol') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.patrolPad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d, k: .6 } : null; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Boya bölgesinde robot parmağın durduğu yere koşar, parmak kalkınca durur.
    if (g.id === 'area' && g.mode?.id !== 'arena') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.areaPad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : null; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Büyüyen damla ilk parmağın durduğu yere doğru kayar, ikinci parmak fırlatır.
    if (g.id === 'dew' && g.mode?.id !== 'arena') {
      const on = [...this.points.values()].filter(p => p.on), p = on[0], d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)), go = !!this.dewGo || on.length > (this.dewOn || 0) && on.length > 1; this.dewOn = on.length; this.dewGo = false; const was = g.dewPad?.go; g.dewPad = { ...(p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : {}), go: go || !!was }; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Aç delikte delik parmağın durduğu yere doğru kayar, parmak uzaklaştıkça hızlanır.
    // Bebek robota bak'ta basılan eşya parmağı izler; tuş basılıysa eşya robotun üstünde kalır.
    if (g.id === 'pamper') { const L = [...this.points.values()], p = L.filter(p => p.on || p.tapped).at(-1); if (p) g.pamperPad = { x: p.x, y: p.y, fresh: !!p.fresh }; else if (this.held.has(' ') || this.held.has('Enter')) g.pamperPad ||= { go: true }; for (const q of L) if (!q.on) q.tapped = false; this.active(g, dt); return []; }
    // Robotun mutfağında her dokunuş bir seçimdir.
    // Boşluktaki robot: kare dokunulduğu an kayar, kaydırma hareketi de aynı işi görür.
    if (g.id === 'nook') { for (const p of [...this.points.values(), ...this.taps.map(p => ({ x0: p.x, y0: p.y, fresh: true, on: true }))]) { if (p.fresh && (p.on || p.tapped)) g.nookTap(p.x0, p.y0); if (!p.on) p.tapped = false; } this.taps = []; this.active(g, dt); return []; }
    if (g.id === 'bistro') { for (const p of this.points.values()) { if (p.fresh && (p.on || p.tapped)) g.bistroTap(p.x0, p.y0); if (!p.on) p.tapped = false; } this.active(g, dt); return []; }
    // Robotun evinde, Robotun bahçesinde, Işık dostlarında ve Fener adasında dokunulan yer hedef olur, parmak kalkınca da robot oraya yürür. Oklar basılı kaldıkça yön verir.
    if (['beacon', 'glimmer', 'orchard', 'cottage'].includes(g.id)) { const L = [...this.points.values()], p = L.filter(p => p.on || p.tapped).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g[g.id + 'Pad'] = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : null; for (const q of L) if (!q.on) q.tapped = false; this.active(g, dt); return []; }
    // Işık çemberinde robot basılı parmağa doğru yürür. Kart açılınca yalnızca o andan sonra basan parmak seçer.
    if (g.id === 'halo') {
      const L = [...this.points.values()], pick = g.halo_?.pick; if (pick) { const p = L.find(p => p.on && !p.old); g.haloPress = p ? { x: p.x, y: p.y } : null; } else { g.haloPress = null; for (const p of L) p.old = p.on; const p = L.filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.haloPad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : null; }
      for (const q of L) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    if (g.id === 'hole' && g.mode?.id !== 'arena') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.holePad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: d } : null; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Balonu koru'da kalkan parmağın biraz üstünde gider; parmak kalkınca olduğu yerde durur.
    if (g.id === 'escort') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), d = [0, 1].map(i => clamp([...this.held].reduce((s, k) => s + (ARROWS[k]?.[i] || 0), 0), -1, 1)); g.escortPad = p ? { x: p.x, y: p.y } : d[0] || d[1] ? { dir: [d[0], -d[1]] } : null; for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Şişme parkurda parmağın durduğu yer robotun gideceği yerdir; basılıyken koşar, bırakınca bekler. Oklar yana kaydırır, aşağı ok bekletir.
    if (g.id === 'park' && g.mode?.id !== 'arena') {
      const P = g.parkPad ||= { x: 0, go: false }, p = [...this.points.values()].filter(p => p.on).at(-1), k = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0), down = [...this.held].some(k => ARROWS[k]?.[1] > 0); if (p) P.x = clamp((p.x - g.W / 2) / (Math.min(g.W, U * 1.6) * .36), -1, 1); else if (k) P.x = clamp(P.x + Math.sign(k) * dt * 2.2, -1, 1); P.go = !!p || (this.held.size > 0 && !down); for (const q of this.points.values()) if (!q.on) q.tapped = false; this.active(g, dt); return [];
    }
    // Varil kulesinde ekrana dokunmak zıplatır, basılı tutmak bekletir.
    if (g.id === 'barrel') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on || p.tapped) on = true; p.tapped = false; } g.barrelHold = on; this.active(g, dt); return []; }
    // Pil Salıncağı'nda sürüklenen parmak sarmaşığı keser; kısa dokunuş ve sayı tuşu en yakın sarmaşığı koparır.
    if (g.id === 'vines') {
      const P = g.vinesPad ||= { swipes: [], taps: [] }; P.taps.push(...this.taps); this.taps = []; for (const p of this.points.values()) { const q = p.last || { x: p.x0, y: p.y0 }; if (p.on || p.tapped) { if (Math.hypot(p.x - q.x, p.y - q.y) > U * .012) { P.swipes.push([q, { x: p.x, y: p.y }]); p.last = { x: p.x, y: p.y }; p.drag ||= Math.hypot(p.x - p.x0, p.y - p.y0) > U * .04; } } if (p.on || p.tapped) P.key = false; if (p.tapped) { if (!p.drag) P.taps.push({ x: p.x, y: p.y }); p.tapped = p.drag = false; p.last = null; } }
      this.active(g, dt); return [];
    }
    // Hızlı tekerde ekrana basılı tutmak yuvarlar, kaldırmak zıplatır.
    if (g.id === 'dash') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on) on = true; else p.tapped = false; } g.dashHold = on; this.active(g, dt); return []; }
    // Tepe uçuşunda ekrana basılı tutmak daldırır, kaldırmak süzdürür.
    if (g.id === 'soar') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on) on = true; else p.tapped = false; } g.soarHold = on; this.active(g, dt); return []; }
    // Kar kızağında dokunmak zıplatır, basılı tutmak takla attırır.
    if (g.id === 'sled') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on || p.tapped) on = true; if (!p.on) p.tapped = false; } g.sledHold = on; this.active(g, dt); return []; }
    // Kancalı robotta ekranın neresine olursa olsun basılı tutmak ipi tutar, kaldırmak bırakır.
    if (g.id === 'swing') { let on = this.held.size > 0; for (const p of this.points.values()) { if (p.on) on = true; else p.tapped = false; } g.swingHold = on; this.active(g, dt); return []; }
    // Uzay kalkanında gemi parmakla sürüklendiği kadar gider, basınca sıçramaz.
    if (g.id === 'meteor') {
      let by = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0) * 8 * dt; for (const p of this.points.values()) { if (p.on && p.fresh) p.ax = p.x0; if (p.ax != null) { by += (p.x - p.ax) / Math.min(g.W, g.H * 1.3) * 13; p.ax = p.x; } if (!p.on) p.tapped = false; } g.meteorBy = (g.meteorBy || 0) + by;
      this.active(g, dt); return [];
    }
    // Tepe arabasında ekranın sağ yarısı gaz, sol yarısı frendir. Son basan parmak geçerlidir.
    if (g.id === 'climber' || g.id === 'trial') {
      let v = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0) - (ARROWS[k]?.[1] || 0), 0); for (const p of this.points.values()) { if (p.on) v = p.x > g.W / 2 ? 1 : -1; else p.tapped = false; } g[g.id + 'Gas'] = Math.max(-1, Math.min(1, v));
      this.active(g, dt); return [];
    }
    // Sarmal kule parmakla sürüklendiği kadar döner.
    if (g.id === 'helix') {
      let by = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0) * 3.2 * dt; for (const p of this.points.values()) { if (p.on && p.fresh) p.ax = p.x0; if (p.ax != null) { by += (p.x - p.ax) / g.helixPlace().s * .52; p.ax = p.x; } if (!p.on) p.tapped = false; } g.helixBy = (g.helixBy || 0) + by;
      this.active(g, dt); return [];
    }
    // Yaylı robot basılı parmağın altına gider.
    if (g.id === 'hopper') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), k = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0); g.hopperGo = k ? { dir: Math.sign(k) } : p ? { x: (p.x - g.W / 2) / g.hopperPlace().s } : null; for (const p of this.points.values()) if (!p.on) p.tapped = false;
      this.active(g, dt); return [];
    }
    // Robot rallisinde basılı parmak ortadan ne kadar uzaksa araba o kadar döner.
    // Bisiklette parmağın ortadan uzaklığı gidonu çevirir; oklar da olur.
    if (g.id === 'bike') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), k = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0), d = p ? (p.x - g.W / 2) / (Math.min(g.W, U * 1.6) * .34) : 0; g.bikeWheel = k ? Math.sign(k) : Math.abs(d) < .08 ? 0 : clamp(d, -1, 1); for (const p of this.points.values()) if (!p.on) p.tapped = false; this.active(g, dt); return [];
    }
    if (g.id === 'racer') {
      const p = [...this.points.values()].filter(p => p.on).at(-1), k = [...this.held].reduce((s, k) => s + (ARROWS[k]?.[0] || 0), 0), d = p ? (p.x - g.W / 2) / (Math.min(g.W, U * 1.6) * .3) : 0; g.racerWheel = k ? Math.sign(k) : Math.abs(d) < .12 ? 0 : clamp(d, -1, 1); for (const p of this.points.values()) if (!p.on) p.tapped = false;
      this.active(g, dt); return [];
    }
    // Karşıya geçte dokunuş ileri zıplatır, kaydırma yana ya da geri götürür. Bir kaydırma bir adımdır.
    if (g.id === 'strider') {
      for (const p of this.points.values()) { if (p.on && p.fresh) p.led = false; const dx = p.x - p.x0, dy = p.y - p.y0; if (!p.led && (p.on || p.tapped) && Math.hypot(dx, dy) > U * .05) { g.striderGo(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 3 : 1 : dy > 0 ? 2 : 0); p.led = true; } else if (p.tapped && !p.led) { g.striderGo(0); p.led = true; } if (!p.on) p.tapped = false; }
      this.active(g, dt); return [];
    }
    // Pil labirentinde kaydırmak yön verir; parmak kalkmadan yeni yöne kaydırılabilir. Kısa dokunuş, robotun dokunulan yanına yöneltir.
    if (g.id === 'hedge') {
      for (const p of this.points.values()) { if (p.on && p.fresh) { p.ax = p.x0; p.ay = p.y0; p.led = false; } const way = (dx, dy) => g.hedgeTurn(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 3 : 1 : dy > 0 ? 2 : 0); if (p.ax != null && (p.on || p.tapped) && Math.hypot(p.x - p.ax, p.y - p.ay) > U * .045) { way(p.x - p.ax, p.y - p.ay); p.ax = p.x; p.ay = p.y; p.led = true; } else if (p.tapped && !p.led && g.hedge_) { const o = g.hedgeAt(g.hedge_), c = g.hedgePoint(o.x, o.z); way(p.x - c.x, p.y - c.y); } if (!p.on) p.tapped = false; }
      this.active(g, dt); return [];
    }
    if (g.def.vale) { g.kol = this.stick.finger; g.valePad = this.vale(g); this.active(g, dt); for (const p of this.points.values()) if (!p.on) p.tapped = false; this.taps = []; return []; }
    if (g.wild_) this.line(g, dt);
    if (g.id === 'globe') { g.globePad = this.hold2(g, dt); this.active(g, dt); for (const p of this.points.values()) if (!p.on) p.tapped = false; this.taps = []; return []; }
    if (g.id === 'isles') { g.push_ = this.walk(g, dt); this.active(g, dt); return []; }
    // Yön kolu: parmaklar silinmeden önce bakılır, kolu ve düğmeyi tutanlar oyuna yer olarak gitmez.
    const lever = sticks(g.id, g.mode?.id) ? this.stick.feed(this.points, g, !!g.arena_ || ['surf', 'den'].includes(g.id)) : null; g.kol = !!lever && this.stick.finger; if (lever?.tap) this.taps.push(lever.tap);
    const pts = this.active(g, dt).filter(p => !lever || p.mouse || p === this.cur || lever.rest.includes(p)), taps = this.taps.map(p => ({ ...p, hit: true })); this.taps = [];
    // Pervaneli robotta her basış, parmağın yerine bakmadan robotu iter.
    if (g.id === 'rhythm') { for (const p of pts) if (p.hit) g.rhythmTap(); return []; }
    if (g.id === 'copter') { for (const p of pts) if (p.hit) g.copterPush(); return []; }
    // Elde tutulan çalgı el değil, basılı noktaları ister. Sayı tuşu basılı kaldıkça ses sürer.
    if (g.def.held) { const s = spots(g); g.pts = [...pts, ...taps, ...[...this.held].flatMap(k => s['1234567890'.indexOf(k)] || [])]; return []; }
    // Davulda vuruş eldir; turnenin konser haritası ise basılı noktaları ister.
    if (g.id === 'drums') g.pts = [...pts, ...taps];
    // Ritim yağmurunda uzun topu sayı tuşunu basılı tutmak da tutar.
    if (g.id === 'beat') g.keys_ = new Set([...this.held].map(k => '1234567890'.indexOf(k)).filter(i => i >= 0));
    if (g.id === 'aim' || g.id === 'parade') { g.pts = pts; return []; }
    // Harf çizerken ok tuşları imleci değil, çizginin üstündeki kalemi yürütür.
    if (g.id === 'trace') { const a = [...this.held].map(k => ARROWS[k]).filter(Boolean), x = a.reduce((s, v) => s + v[0], 0), y = a.reduce((s, v) => s + v[1], 0), l = Math.hypot(x, y); g.arrow = l ? { x: x / l, y: y / l } : null; if (l && this.cur) pts.splice(0, pts.length, ...pts.filter(p => p !== this.cur)); }
    // Sapanda oklar imleci değil, lastiği çeker; Enter bırakır.
    if (g.id === 'sling') { const a = [...this.held].map(k => ARROWS[k]).filter(Boolean), c = this.cur; g.arrow = a.length ? { x: a.reduce((s, v) => s + v[0], 0), y: a.reduce((s, v) => s + v[1], 0) } : null; g.fire_ = !!c?.hit; if (c) { c.hit = false; pts.splice(0, pts.length, ...pts.filter(p => p !== c)); } }
    // Açı ustasında oklar çeneyi döndürür, kaldıraçta robotu ya da desteği kaydırır, yörüngede hız okunu çeker; Enter cevap verir.
    // Konvoyda oklar yönü verir; o sırada duran fare imleci unutulur, yoksa tuş bırakılınca robot geri dönerdi.
    const convoy = g.id === 'snake' || ['surf', 'den'].includes(g.id) || g.mode?.id === 'arena'; if (convoy) g.boost = this.held.has(' ') || this.held.has('Enter') || lever.push || pts.some(p => p.mouse && p.on);
    if ((convoy || g.id === 'flight') && [...this.held].some(k => ARROWS[k])) { for (const [id, p] of this.points) if (!p.on) this.points.delete(id); pts.splice(0, pts.length, ...pts.filter(p => p.on)); }
    if (g.id === 'angles' && !g.angle_?.cards || g.id === 'lever' || g.id === 'orbit' || g.id === 'cubes' || convoy || g.id === 'flight') { const a = [...this.held].map(k => ARROWS[k]).filter(Boolean), c = this.cur; g.arrow = a.length ? { x: a.reduce((s, v) => s + v[0], 0), y: a.reduce((s, v) => s + v[1], 0) } : null; g.fire_ = !!c?.hit; if (c) { c.hit = false; pts.splice(0, pts.length, ...pts.filter(p => p !== c)); } }
    if (lever?.dir) { g.arrow = lever.dir; pts.length = taps.length = 0; }
    // Buz Küpleri'nde parmak basılan yerden bir yöne kayınca küpler o yana gider; her basış bir kez kaydırır.
    if (g.id === 'cubes') { g.flick = null; for (const p of new Set([...pts, ...this.points.values()])) { const dx = p.x - p.x0, dy = p.y - p.y0; if ((p.on || p.tapped) && !p.swiped && Math.hypot(dx, dy) > U * .05) { p.swiped = true; g.flick = { x: dx, y: dy }; } p.tapped = false; } return []; }
    if (g.id === 'harvest') return [];
    // Hayvan hikâyelerinde koşarken oklar hayvanı yürütür ve zıplatır, boşluk ve Enter zıplatır. Durulan yerde oklar imleci götürür.
    if (g.wild_) { const run = g.wildSteers(), a = run ? [...this.held].map(k => k === ' ' || k === 'Enter' ? [0, -1] : ARROWS[k]).filter(Boolean) : []; g.arrow = a.length ? { x: a.reduce((s, v) => s + v[0], 0), y: a.reduce((s, v) => s + v[1], 0) } : null; if (run && this.cur) pts.splice(0, pts.length, ...pts.filter(p => p !== this.cur)); }
    // Mikrop avında mercek ekrana dokunarak da yaklaşır; düğmeye basan parmak merceği oynatmaz.
    if (g.id === 'germs') { const w = this.wheel; this.wheel = 0; pts.splice(0, pts.length, ...g.germsTouch([...pts], this.held, w, dt, !!this.cur?.on)); }
    if (DUO.has(g.id)) { const sum = ks => ks.filter(k => this.held.has(k)).reduce((s, k) => ({ x: s.x + ARROWS[k][0], y: s.y + ARROWS[k][1] }), { x: 0, y: 0 }); g.pushed = [sum(['w', 'a', 's', 'd']), sum(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])]; }
    if (g.id === 'rps') { for (const p of [...pts, ...taps]) if (p.hit) for (const c of g.choices()) if (Math.hypot(p.x - c.x, p.y - c.y) < c.r * 1.25) this.pick = c.n; const t = this.fist ||= {}; t.l = handAt(RPS[this.pick], g.W / 2, g.H * 2, U * .3); t.hs = U * .3; return [t]; }
    return [...pts, ...taps].map(p => {
      const t = p.track ||= { tap: p.hit }; let { x, y } = p; if (!p.hit) t.tap = false;
      // Sürüklemede tutuş, parmağın bastığı yerdedir; bir karede uzağa kaysa da parça elden kaçmaz.
      if (p.hit && g.id === 'shapes' && p.x0 != null) { x = p.x0; y = p.y0; }
      // Topa dokunan parmak nereye basarsa bassın topu alttan iter.
      if (g.id === 'ball') {
        if (p.hit || p.rx == null || Math.hypot(x - p.rx, y - p.ry) > U * .025) { p.rx = x; p.ry = y; p.rest = 0; } else p.rest += dt; t.still = p.rest > .4;
        const b = g.items.filter(b => Math.hypot(x - b.x, y - b.y) < b.r * 1.5).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0]; if (b) { x = b.x + clamp(x - b.x, -b.r * .5, b.r * .5); y = b.y + b.r * .8; }
      }
      return at(t, x, y);
    });
  }

  // Hayvan hikâyeleri: parmağın çizdiği çizgi komuttur, ekranın neresinden başladığı önemli değildir. Yana çizgi o kadar yana götürür (en az bir yol), yukarı çizgi zıplatır, aşağı çizgi yavaşlatır.
  // Parmak kalkmadan yeni yöne dönülebilir. Kısa dokunuş, ekranın sol ve sağ yanında bir yol götürür, ortasında zıplatır. Basmadan gezen fare eskisi gibi yeriyle yön verir.
  line(g, dt) {
    const U = Math.min(g.W, g.H), run = g.wildLines(), step = U * .045, points = [...this.points.values()]; g.swipe = null; g.trail = [];
    for (const p of points) {
      if (!run) { p.line = null; p.tapped = false; continue; } if (!p.on && !p.tapped) { p.line = null; continue; }
      const L = p.line = p.line && !p.fresh ? p.line : { x: p.x0 ?? p.x, y: p.y0 ?? p.y, dir: '', run: 0, sum: 0, rest: 0, age: 0, path: [{ x: p.x0 ?? p.x, y: p.y0 ?? p.y }] }; L.age += dt; const dx = p.x - L.x, dy = p.y - L.y, d = Math.hypot(dx, dy);
      if (d > step) {
        const dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'sağ' : 'sol' : dy > 0 ? 'alt' : 'üst', before = L.dir === dir ? L.run : 0; L.run = before + d; L.dir = dir; L.rest = 0; L.led = true; L.x = p.x; L.y = p.y; L.path.push({ x: p.x, y: p.y }); if (L.path.length > 24) L.path.shift();
        if (g.wildDef().swim && g.wildStory().kind !== 'kukre' && (dir === 'üst' || dir === 'alt')) { if (!p.mouse) g.wildSwipe('dik', dy / U); } else if (dir === 'üst' && !before) g.wildSwipe('zıpla'); else if (dir === 'alt' && L.run > U * .09 && before <= U * .09) g.wildSwipe('yavaş'); else if (dx && (dir === 'sağ' || dir === 'sol') && !p.mouse) { if (!L.sum) g.wildSwipe('tut'); L.sum += dx; g.wildSwipe('yan', L.sum / U); }
      } else if (Math.hypot(p.x - L.px, p.y - L.py) > 1) L.rest = 0; else if ((L.rest += dt) > .4) { L.dir = ''; L.run = 0; }   // duran parmak aynı yöne yeniden çizebilir
      L.px = p.x; L.py = p.y;
      if (p.on) { g.trail.push([...L.path, { x: p.x, y: p.y }]); continue; }
      if (L.sum) g.wildSwipe('bırak', L.sum / U); else if (!L.led && L.age < .4 && !p.mouse) { const k = p.x / g.W; g.wildSwipe(k < .34 ? 'sol' : k > .66 ? 'sağ' : 'zıpla'); } else if (!L.led && L.age < .4) g.wildSwipe('zıpla'); p.tapped = false; p.line = null;
    }
    // Basmadan gezen fare: yatay yeri yolu verir.
    const m = run && points.find(p => p.mouse && !p.gone && (p.on || p.x !== p.wasX || p.y !== p.wasY)); for (const p of points) { p.wasX = p.x; p.wasY = p.y; } if (m) g.wildSwipe('fare', m.x / g.W, m.y / g.H);
  }

  // Dünya Küresi: bir parmak çevirir, iki parmak büyütür; kısa ve kaymayan dokunuş cevaptır.
  hold2(g, dt) {
    const U = Math.min(g.W, g.H), all = [...this.points.values()], on = [...this.points].filter(([, p]) => p.on), taps = []; for (const p of all) { if (p.fresh) { p.age = 0; p.slid = false; } if (p.on) p.age += dt; if (Math.hypot(p.x - p.x0, p.y - p.y0) > U * .022 || on.length > 1 && p.on) p.slid = true; if (p.tapped && !p.slid && p.age < .6) taps.push({ x: p.x, y: p.y }); }
    const a = [...this.held].map(k => ARROWS[k]).filter(Boolean), up = this.held.has('+') || this.held.has('='), down = this.held.has('-'), wheel = this.wheel, go = !!this.chosen, m = all.find(p => p.mouse); this.wheel = 0; this.chosen = false;
    return { pts: on.map(([id, p]) => ({ id, x: p.x, y: p.y, x0: p.x0, y0: p.y0 })), taps, wheel, at: m && { x: m.x, y: m.y }, keys: { x: a.reduce((s, v) => s + v[0], 0), y: a.reduce((s, v) => s + v[1], 0), z: up - down }, go };
  }

  // Bulut adaları: basılı parmak robotu kendine çağırır, yukarı kaydırmak ya da ikinci parmak zıplatır. Kısa dokunuş o yana zıplatır.
  walk(g, dt) {
    const U = Math.min(g.W, g.H), at = g.isles_ ? g.islesPoint(g.isles_.x, 0).x : g.W / 2, side = p => Math.abs(p.x - at) < U * .06 ? 0 : Math.sign(p.x - at); let x = 0, up = false, lead = [...this.points.values()].find(p => p.on && p.lead);
    for (const p of this.points.values()) {
      if (p.on && p.fresh) { p.age = 0; p.low = p.y; p.lead = !lead; p.hop = !!lead; if (p.hop) g.islesJump(); else lead = p; }
      if (p.on) { p.age += dt; if (p.hop) up = true; else { x = side(p); up ||= !!p.rose; if (p.y > p.low) { p.low = p.y; p.rose = false; } else p.low -= (p.low - p.y) * (1 - Math.exp(-dt * 3)); if (p.low - p.y > U * .06) { p.low = p.y; p.rose = true; g.islesJump(); } } }
      else if (p.tapped && !p.hop && p.age < .22 && !p.rose) { g.islesJump(); this.carry = { x: side(p), t: .6 }; } if (!p.on) { p.tapped = false; p.lead = p.hop = p.rose = false; }
    }
    if (this.carry && (this.carry.t -= dt) > 0) { x ||= this.carry.x; up = true; } else this.carry = null; const k = [...this.held].map(k => ARROWS[k]).filter(Boolean).reduce((s, v) => s + v[0], 0); if (k) x = Math.sign(k); if ([...this.held].some(k => k === ' ' || k === 'Enter' || ARROWS[k]?.[1] < 0)) up = true; return { x, up };
  }

  // ---- çizilmiş oyuncu: ayakta durur, eli ya da ayağı basılan yere uzanır
  body(g, dt) {
    const { W, H } = g, S = g.id === 'pose' ? g.poseBox().S : Math.min(H * .66, W * .95), hipY = H * .9 - S * .585, k = 1 - Math.exp(-dt * 14); this.S = S; this.x ??= W / 2; let p, jump = false;
    if (g.id === 'pose') p = this.puppet(g, dt, hipY, S);
    else if (g.id === 'dodge') {
      for (const q of this.points.values()) { const dx = q.x - q.x0, dy = q.y - q.y0; if (q.on && !q.swiped && Math.hypot(dx, dy) > Math.min(W, H) * .06) { q.swiped = true; Math.abs(dx) > Math.abs(dy) ? this.act(Math.sign(dx), 0) : this.act(0, dy); } else if (q.tapped) this.act(...g.dodgeTap(q.x, q.y) || [0, -1]); q.tapped = false; }
      this.active(g, dt); if (g.wait > 0) { this.want = null; this.down = 0; this.lane = 0; } if (this.want && this.up == null) this.up = 0; this.want = null;
      if (this.up != null && (this.up += dt) > .55) this.up = null; this.down = this.held.has('ArrowDown') || this.held.has('s') ? .15 : Math.max(0, this.down - dt); this.low = (this.low || 0) + ((this.down > 0 ? 1 : 0) - (this.low || 0)) * k;
      this.x += (W / 2 + this.lane * Math.min(W * .22, S * .4) - this.x) * k; const lift = this.up == null ? 0 : Math.sin(this.up / .55 * Math.PI) * S * .17, air = lift > 0;
      p = bodyAt(air ? { ar: 100, fr: 120, al: 100, fl: 120, tr: 14, sr: -6, tl: 14, sl: -6 } : {}, this.x, hipY - lift + this.low * S * .22, S);
      if (this.low > .05 && !air) for (const s of [1, -1]) reach(p, s, true, this.x + s * S * .1, hipY + S * .55, S);
    } else {
      const now = this.active(g, dt); g.dots = now.filter(p => p.on || p.hit).map(p => ({ x: p.x, y: p.y, tap: p.hit })); const [a] = now.sort((a, b) => b.hit - a.hit), pads = g.pads_ || []; let leg = g.id === 'kick', hit = a?.hit;
      if (a && g.id === 'fight') leg = !!pads.toSorted((m, n) => Math.hypot(m.x - a.x, m.y - a.y) - Math.hypot(n.x - a.x, n.y - a.y))[0]?.foot; else if (a && g.id === 'keeper') leg = a.y > hipY + S * .1;
      // Top sektirirken basılan yükseklik vuruşu seçer: başın hizası kafa, bel hizası diz, aşağısı ayak.
      const part = g.id !== 'kick' || !a ? '' : a.y < hipY - S * .2 ? 'kafa' : a.y < hipY + S * .12 ? 'diz' : '';
      g.limb = a && !part ? 'ayak' : part; if (a && Math.abs(a.x - this.x) > S * .05) this.side = Math.sign(a.x - this.x);
      if (a && g.id !== 'fight') this.x += (clamp(a.x - this.side * S * (part === 'kafa' ? 0 : part === 'diz' ? .33 : leg ? .13 : .25), S * .2, W - S * .2) - this.x) * k; else if (g.id === 'fight') this.x = W / 2;
      p = bodyAt({ ar: 28, fr: 40, al: 28, fl: 40, ...part === 'diz' && (this.side > 0 ? { tr: 86, sr: 4 } : { tl: 86, sl: 4 }) }, this.x, hipY, S); if (a && !part) reach(p, this.side, leg, a.x, g.id === 'kick' ? Math.min(a.y, hipY + S * .585) : a.y, S);
      // Yumruk kısa bir vuruştur: elin duruşundan hedefe giden yol öbür hedefleri vurmaz.
      if (g.id === 'fight' && (hit || !a && this.was)) { jump = true; if (hit) this.prev = p.map(q => ({ ...q, y: q.y + S * .08 })); else this.prev = null; } this.was = !!a;
    }
    const b = { p, prev: jump ? this.prev || p : this.prev || p }; this.prev = p; return b;
  }

  // Poz ver: oyuncu bir kukladır, elleri ve ayakları sürüklenir.
  puppet(g, dt, hipY, S) {
    const q = this.q ||= { ar: 28, fr: 40, al: 28, fl: 40, tr: 4, sr: 2, tl: 4, sl: 2 }, x = this.x = g.poseX(), now = bodyAt(q, x, hipY, S);
    const nearest = p => JOINTS.map((j, i) => [Math.hypot(now[j.tip].x - p.x, now[j.tip].y - p.y), i]).sort((a, b) => a[0] - b[0])[0], c = this.cur;
    for (const p of this.active(g, dt)) {
      if (p === c) continue; if (p.hit) { const [d, i] = nearest(p); p.limb = d < S * .28 ? i : null; } if (p.limb != null) this.bend(q, JOINTS[p.limb], now, p, S, g.want);
    }
    // Klavye ve kumandada Enter tutar, bir daha Enter bırakır.
    if (c) { if (c.hit) { const [d, i] = nearest(c); c.limb = c.limb == null && d < S * .28 ? i : null; } if (c.limb != null) this.bend(q, JOINTS[c.limb], now, c, S, g.want); }
    return bodyAt(q, x, hipY, S);
  }
  // Kolu ya da bacağı uca göre büker. Dirsek iki yana da kırılabilir: istenen poza yakın olanı seçilir, uca çok yaklaşınca tam oturur.
  bend(q, { a, b, from, l1, l2, side }, p, to, S, want) {
    const o = p[from], u = (to.x - o.x) * side, v = to.y - o.y, L1 = l1 * S, L2 = l2 * S, d = clamp(Math.hypot(u, v), Math.abs(L1 - L2) + 1, L1 + L2 - .01), base = Math.atan2(u, v), A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), deg = r => r * 180 / Math.PI, gap = (m, n) => Math.abs((m - n + 540) % 360 - 180);
    const goal = want || q, tip = w => ({ u: Math.sin(w[a] / 180 * Math.PI) * L1 + Math.sin(w[b] / 180 * Math.PI) * L2, v: Math.cos(w[a] / 180 * Math.PI) * L1 + Math.cos(w[b] / 180 * Math.PI) * L2 });
    if (want) { const t = tip(want); if (Math.hypot(t.u - u, t.v - v) < S * .09) { q[a] = want[a]; q[b] = want[b]; return; } }
    const X = Math.sin(base) * d, Y = Math.cos(base) * d, best = [1, -1].map(s => { const up = base + s * A; return [deg(up), deg(Math.atan2(X - Math.sin(up) * L1, Y - Math.cos(up) * L1))]; }).sort((m, n) => gap(m[0], goal[a]) + gap(m[1], goal[b]) - gap(n[0], goal[a]) - gap(n[1], goal[b]))[0]; q[a] = best[0]; q[b] = best[1];
  }

  // ---- çizim
  // Oyuncu maskotun çocuk halidir; üstündeki çizgiler oyunun izlediği noktaları gösterir.
  drawPlayer(x, p, S, g) {
    if (g.id === 'kick') g.kickBack(x);
    const look = (this.mood ||= new Mood()).see(g, p[23].x, S); if (!drawKukla(x, p, S, look)) drawBody(x, p, S, { fill: '#41f9de', bones: false });
    drawLines(x, p, S, look);
  }
  drawGrips(x, p, S) { for (const j of JOINTS) { const t = p[j.tip], held = [...this.points.values(), this.cur].some(q => q && q.limb != null && JOINTS[q.limb] === j && (q === this.cur || q.on)); x.fillStyle = held ? '#ffca28' : '#ff4275'; x.strokeStyle = held ? '#211748' : '#fff'; x.lineWidth = S * .014; x.beginPath(); x.arc(t.x, t.y, S * (held ? .06 : .048), 0, TAU); x.fill(); x.stroke(); } }
  drawPoints(x, tracks, U) { for (const t of tracks) { const p = t.l[8]; for (const [c, w] of [['#1c1430', .014], ['#ffcb2e', .008]]) { x.strokeStyle = c; x.lineWidth = U * w; x.beginPath(); x.arc(p.x, p.y, U * .032, 0, TAU); x.stroke(); } }
    this.drawCursor(x, U); }
  drawCursor(x, U) { const c = this.cur; if (c) for (const [k, w] of [['#1c1430', .016], ['#fff', .009]]) { x.strokeStyle = k; x.lineWidth = U * w; x.beginPath(); x.moveTo(c.x - U * .045, c.y); x.lineTo(c.x + U * .045, c.y); x.moveTo(c.x, c.y - U * .045); x.lineTo(c.x, c.y + U * .045); x.stroke(); } }
}

// Kolu ya da bacağı hedefe uzatır; yakınsa dirsek ya da diz dışa kırılır.
function reach(p, side, leg, x, y, S) {
  const o = side > 0 ? 0 : 1, a = p[(leg ? 23 : 11) + o], L = S * (leg ? .55 : .41), dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy) || 1, out = Math.sqrt(Math.max(0, L * L - d * d)) / 2, s = Math.sign(dy) * side || side;
  p[(leg ? 25 : 13) + o] = { x: a.x + dx / 2 + dy / d * out * s, y: a.y + dy / 2 - dx / d * out * s, v: 1 };
  if (leg) { p[27 + o] = { x: x - side * S * .03, y: y - S * .02, v: 1 }; p[29 + o] = { x: x - side * S * .04, y, v: 1 }; p[31 + o] = { x: x + side * S * .03, y, v: 1 }; }
  else { p[15 + o] = { x: x - dx / d * S * .05, y: y - dy / d * S * .05, v: 1 }; p[17 + o] = p[19 + o] = p[21 + o] = { x, y, v: 1 }; }
}

// Kameranın yerine geçen zemin. Bir kez çizilir.
export function backdrop(x, W, H) {
  x.setTransform(1, 0, 0, 1, 0, 0);
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#19124b'); sky.addColorStop(.68, '#5932af'); sky.addColorStop(1, '#256799');
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  // Ortayı hedeflere ayır, ışığı kenarlarda tut.
  const U = Math.min(W, H);
  for (const [a, b, tint] of [[0, .35, '#36eaff52'], [1, .6, '#ff73c955']]) {
    const light = x.createRadialGradient(W * a, H * b, 0, W * a, H * b, U * .5);
    light.addColorStop(0, tint); light.addColorStop(1, '#ffffff00');
    x.fillStyle = light; x.fillRect(0, 0, W, H);
  }
  x.fillStyle = '#ffffff52';
  for (let i = 1; i <= 56; i++) {
    x.beginPath(); x.arc(W * ((i * .618) % 1), H * ((i * i * .137) % .84), U * (.001 + i % 3 * .0007), 0, TAU); x.fill();
  }
  for (const y of [1.32, 1.37, 1.45]) {
    x.fillStyle = '#10074740'; x.beginPath(); x.ellipse(W / 2, H * y, W, H * .52, 0, 0, TAU); x.fill();
  }
}
