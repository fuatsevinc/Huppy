// Oyun kuralları tarayıcısız sınanır: her oyun rastgele ellerle 90 saniye çalışır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { CATALOG, CATEGORIES } from '../src/data/catalog.js';
import { artOf, Game, GAMES, SPRITES, ROLLS, spriteFile } from '../src/engine/games.js';
import { handAt, handUp, raised } from '../src/engine/hand.js';
import { bodyAt } from '../src/engine/body.js';
import { Touch, TOUCH } from '../src/engine/touch.js';
import '../src/engine/handsfree.js';
import { HELP as SAX_HELP, LEARN as SAX_LEARN, LONGEST as SAX_LONGEST, HORN, HORN_LEARN, VALVES } from '../src/engine/wind.js';
import { STRUM_SONGS, slots } from '../src/engine/strum.js';
import { BOW_NOTES, BOW_SONGS } from '../src/engine/bow.js';
import { EFFECTS, TUNES, paceOf, tuneOf } from '../src/engine/sfx.js';
import { sameColor, loose, hits, robots, RAINBOW, BOMB, ROBOT, newBoard as aimBoard } from '../src/engine/aim.js';
import { newQuestion } from '../src/engine/quiz.js';
import { strokes, symbols } from '../src/engine/trace.js';
import { LINES, winner } from '../src/engine/row.js';
import { PICTURES, areaAt, labels } from '../src/engine/color.js';
import { drawFront } from '../src/engine/hand.js';
import { FORMS, PICTURES as SHAPE_PICTURES } from '../src/engine/shapes.js';
import { apart, newCount } from '../src/engine/count.js';
import { jellyAt, makeThrow, path, RULES as BEAM, THROWS } from '../src/engine/beam.js';
import { ASKS, askList, flow, makeAsk, wrong } from '../src/engine/circuit.js';
import { FAR as GERM_FAR, NEAR as GERM_NEAR, ROUNDS as GERM_ROUNDS, RULES as GERM_RULES, STAGES as GERM_STAGES } from '../src/engine/germs.js';
import { T as ORGAN_T } from '../src/i18n/oyun.js';
import { ROUNDS as TALE_ROUNDS, RULES as TALE_RULES } from '../src/engine/story.js';
import { TALES } from '../src/engine/tales.js';
import { ROUNDS as HUNT_ROUNDS, SENTENCES } from '../src/engine/typo.js';
import { ROUNDS as CREW_ROUNDS, RULES as CREW_RULES } from '../src/engine/station.js';
import { ERAS, FIRST as AGE_FIRST, ROUNDS as AGE_ROUNDS, RULES as AGE_RULES, strangers } from '../src/engine/ages.js';
import { BEASTS, planFor as eyePlan, ROUNDS as EYE_ROUNDS, sceneFor as eyeScene, SEE } from '../src/engine/eyes.js';
import { legal as damaLegal, play as damaPlay, robotTurn as damaRobot, RULES as DAMA_RULES, setup as damaSetup, turns as damaTurns } from '../src/engine/checkers.js';
import { CONVOY, CRATES } from '../src/engine/snake.js';
import { FOUR, lines as fourLines, open as fourOpen, robotDrop, rowOf as fourRow, winner as fourWinner, wins as fourWins } from '../src/engine/four.js';
import { FULL as SUDOKU_FULL, SUDOKU, FIRST as SUDOKU_FIRST, AGAIN as SUDOKU_AGAIN, clash as sudokuClash, fits as sudokuFits, groups as sudokuGroups, next as sudokuNext, puzzle as sudokuPuzzle, solve as sudokuSolve } from '../src/engine/sudoku.js';
import { BLOCKS, PIECES, allFit, best as bestBlock, deal as dealBlocks, fullLines, garden as blockGarden, linesOf, places as blockPlaces, reward as blockReward, worth as blockWorth } from '../src/engine/blocks.js';
import * as Kule from '../src/engine/tower.js';
import * as Kap from '../src/engine/merge.js';
import * as Tup from '../src/engine/pour.js';
import * as Vine from '../src/engine/vines.js';
import * as Hose from '../src/engine/hoses.js';
import * as Hogs from '../src/engine/hogs.js';
import * as Lantern from '../src/engine/lantern.js';
import { HARVEST, STAR as HARVEST_STAR, deal as dealCrop, groups as cropGroups, moves as cropMoves, works as cropWorks } from '../src/engine/harvest.js';
import { CUBES, DIRS as CUBE_DIRS, slide as slideCubes, stuck as cubesStuck } from '../src/engine/cubes.js';
import { COURSE as RACE, newRow as runRow, RUNS } from '../src/engine/runner.js';
import { FLIGHTS, FLOOR, TOP, newGap } from '../src/engine/copter.js';
import * as Isles from '../src/engine/isles.js';
import * as Hedge from '../src/engine/hedge.js';
import * as Strider from '../src/engine/strider.js';
import * as Racer from '../src/engine/racer.js';
import * as Hopper from '../src/engine/hopper.js';
import * as Helix from '../src/engine/helix.js';
import * as Climber from '../src/engine/climber.js';
import * as Meteor from '../src/engine/meteor.js';
import * as Swing from '../src/engine/swing.js';
import * as Jet from '../src/engine/jetpack.js';
import * as Beat from '../src/engine/rhythm.js';
import * as Leap from '../src/engine/leap.js';
import * as Bowl from '../src/engine/bowling.js';
import * as Pen from '../src/engine/penalty.js';
import * as Sled from '../src/engine/sled.js';
import * as Soar from '../src/engine/soar.js';
import * as Dash from '../src/engine/dash.js';
import * as Barrel from '../src/engine/barrel.js';
import * as Trial from '../src/engine/trial.js';
import * as Park from '../src/engine/park.js';
import * as Escort from '../src/engine/escort.js';
import * as Hole from '../src/engine/hole.js';
import * as Dew from '../src/engine/dew.js';
import * as Area from '../src/engine/area.js';
import * as Patrol from '../src/engine/patrol.js';
import * as Lander from '../src/engine/lander.js';
import * as Hoop from '../src/engine/hoops.js';
import * as Golf from '../src/engine/golf.js';
import { BIRDS, Land, project } from '../src/engine/flight.js';
import { codeOf as depotCode, DEPOT, FIRST as FIRST_DEPOT, GOODS, newOrder as depotOrder } from '../src/engine/depot.js';
import { keyOf as chessKey, legal as chessLegal, make as chessMake, robotMove as chessRobot, start as chessStart, verdict as chessEnd } from '../src/engine/chess-rules.js';
import { newRow, pool as ridePool, ROUNDS as RIDE_ROUNDS, RULES as RIDE_RULES, WORDS as RIDE_WORDS } from '../src/engine/syllables.js';
import { ORGANS, ROUNDS as ORGAN_ROUNDS, RULES as ORGAN_RULES } from '../src/engine/organs.js';
import { COUNT as MATTER_COUNT, degrees, ROUNDS as MATTER_ROUNDS, RULES as MATTER_RULES, stateAt, THINGS as MATTER_THINGS } from '../src/engine/matter.js';
import { atomsIn, EQUATIONS, MOST as EQUATION_MOST, parse as parseEquation, ROUNDS as EQUATION_ROUNDS, shapeOf as moleculeShape, tally } from '../src/engine/equation.js';
import { ASKS as ELEMENT_ASKS, elementName, HINTED, MARKS, MODES as ELEMENT_MODES, newAsks, place as elementPlace } from '../src/engine/periodic.js';
import { BALL as STEEL_R, MAZES as MAGNET_MAZES, newMagnetMaze, pathTo as magnetPath, roll as magnetRoll } from '../src/engine/magnet.js';
import { LEVELS as SPANS, TRIES as SPAN_TRIES } from '../src/engine/bridge.js';
import { holds as spanHolds, plan as spanPlan } from '../src/engine/truss.js';
import { fall, MODES as ORBIT_MODES, newOrbits, ROUNDS as ORBIT_ROUNDS } from '../src/engine/orbit.js';
import { MODES as LEVER_MODES, newLevers, ROUNDS as LEVER_ROUNDS, sides, spotsOf } from '../src/engine/lever.js';
import { helpers, reach as graphReach, MODES as GRAPH_MODES, newGraphs, ROUNDS as GRAPH_ROUNDS } from '../src/engine/graph.js';
import { newAngles, readCards, ROUNDS as ANGLE_ROUNDS, RULES as ANGLES, worth } from '../src/engine/angle.js';
import { LEAST as LEAST_NOTES, RULES as STATUES } from '../src/engine/statue.js';
import { newMasks, PARTS, RULES as MASK_RULES } from '../src/engine/mask.js';
import { FACTS as QUESTIONS, RULES as FACT_RULES, wrapText } from '../src/engine/facts.js';
import { fences, gift, robotFence, RULES as BOX_RULES } from '../src/engine/boxes.js';
import { SPOTS as LAMP_SPOTS, RULES as LAMP_RULES } from '../src/engine/lamp.js';
import { newDig, DINOS as FOSSILS, RULES as DIG_RULES, HEADS as DIG_HEADS, SKULLS } from '../src/engine/dig.js';
import { newCase, RULES as SLEUTH_RULES, solve as solveClue } from '../src/engine/sleuth.js';
import { LANGS as LINGO_LANGS, pool as lingoPool, romaji, WORDS as LEXICON } from '../src/engine/lingo.js';
import { alike, NAMES as ONSET, newSounds, PICS as SOUND_PICS, RULES as SOUND_RULES } from '../src/engine/onset.js';
import { voiceFor } from '../src/engine/speak.js';
import { newForecast, RULES as CLOSET, SKIES, SKY_KEYS } from '../src/engine/weather.js';
import { STEPS as GROW_STEPS, PLANTS as PLANT_KINDS, KINDS as LIFE_KINDS, LIVES, newGarden, RULES as GARDEN } from '../src/engine/grow.js';
import { apart as apartOnMap, CITIES, GAP as MAP_GAP, newAtlas, RULES as ATLAS, spotOf, VIEWS } from '../src/engine/atlas.js';
import { COUNTRIES } from '../src/engine/atlas-data.js';
import { Closeup, FARTHEST, NEAREST, TILT } from '../src/engine/closeup.js';
import { KM, FACTS, newTrip, PLANETS, RULES as TRIPS, SIZES as GLOBES } from '../src/engine/solar.js';
import { affected, ALSO, BEINGS, EATS, linkText, RULES as CHAINS, chains, eats, might, newChain } from '../src/engine/chain.js';
import { RULES as ECHOES, deal as echoDeal, drift } from '../src/engine/echo.js';
import { ASKS as SPLITASKS, RULES as SPLITS, STUFF, TOOLS, act as splitAct, askList as splitList, why as splitWhy, helps as splitHelps, steps as splitSteps } from '../src/engine/split.js';
import { LIQUIDS, RULES as ACIDS, fewestSwaps, inOrder, newShelf, tone } from '../src/engine/acid.js';
import { MOST as ATOM_MOST, RULES as ATOM_RULES, SYMBOLS as ATOM_SYMBOLS, charge as chargeText, need as atomNeed, shellOf } from '../src/engine/atom.js';
import { RULES as GEARS, NEAR as GEAR_NEAR, answers as gearAnswers, machine as gearMachine, newLevel as newMachine, works as gearsWork } from '../src/engine/gears.js';
import { RULES as MIRRORS, answers as mirrorAnswers, bounce, nearest, newLevel as newCave, solved as lightsUp, trace as traceLight } from '../src/engine/prism.js';
import { RULES as TABLES, newCards, newTask, splitTask, LEARN } from '../src/engine/tug.js';
import { RULES as SANDS, newClues, points, steps } from '../src/engine/treasure.js';
import { RULES as TILLS, fewest as fewCoins } from '../src/engine/cashier.js';
import { RULES as ROUTES, moves as routeMoves, newLevel, run as routeRun, solve as routeSolve } from '../src/engine/route.js';
import { RULES as PUPPETS, poseOf, shapeOf } from '../src/engine/puppet.js';
import { POSES, RULES as POSING, flip as flipPose } from '../src/engine/posing.js';
import { COLS as MAPW, ROWS as MAPH, bearing, newChart, off, robotSlip, starsFor } from '../src/engine/compass.js';
import { LIMIT, SIZES, away, free, gates, newMaze, reach, robotTurn } from '../src/engine/maze.js';
import { KIN, PLAIN, SHADES, newShades } from '../src/engine/shade.js';
import { BRICK, COLS, LEVELS as BRICKS, ROWS, RULES as BRICKING, WALL, readLevel } from '../src/engine/brick.js';
import { DIVE, LOOT, newDives } from '../src/engine/sea.js';
import { EXTRA, LONGEST, newWords, pool, WORDS } from '../src/engine/words.js';
import { BINS, newShift, takes, WASTE, SIZE as BINSIZE } from '../src/engine/recycle.js';
import { CLASH, HOMES, newVillage, SIZE } from '../src/engine/homes.js';
import { ATOMS, GUESSES as MOLGUESSES, MOLECULES, counts as molCounts, guessList, lines as molLines, newOrders } from '../src/engine/molecule.js';
import { kindOf, newPool, THINGS } from '../src/engine/float.js';
import { newTrain, same, WAGONS } from '../src/engine/train.js';
import { LEVELS, PULL, REST, SEEN, advance, build, power, shoot as launch } from '../src/engine/sling.js';
import '../src/engine/balloons.js';
import { newList as fruitList, RULES as CATCHING } from '../src/engine/catching.js';
import { RULES as SLICING } from '../src/engine/slicing.js';
import { BONUS, numbersFor, RULES as MOLES } from '../src/engine/moles.js';
import { HOOP, RULES as BOUNCE } from '../src/engine/bouncing.js';
import { GIFTS as PONG_GIFTS, RULES as PONG, WINS as PONG_WINS } from '../src/engine/rally.js';
import { RULES as JUGGLE } from '../src/engine/juggle.js';
import { PENALTIES, RULES as KEEPER } from '../src/engine/keeper.js';
import { COURSE, RULES as DODGE } from '../src/engine/dodge.js';
import { BEATS, LOOPS, STEP as EIGHTH } from '../src/engine/drums.js';
import { LOOP, MOST, notesAt, pitchAt, STEP, STEPS } from '../src/engine/sketch.js';
import { BEASTS as LONG_ONES, MOST as HERD, NOTES as CRAWL_NOTES, ROW, pitchOf } from '../src/engine/crawl.js';
import { digital, newTime, readings, RULES as HOURS } from '../src/engine/hours.js';
import { fewest, newCards as fractionCards, newOrder } from '../src/engine/pizza.js';
import { newLoad, RULES as SCALE, solve as weigh } from '../src/engine/scale.js';
import { KINDS, light, makeScene, PH, PW, RULES as DIFFER, THEMES } from '../src/engine/differ.js';
import { blocked, makeBoard, solve } from '../src/engine/rooms.js';
import { LANGS, texts } from '../src/i18n/index.js';
import { faceAt, readFace } from '../src/engine/face.js';
import { TASKS } from '../src/engine/lens.js';
import { SONGS, Fingers, bend, fingering } from '../src/engine/music.js';
import { chart } from '../src/engine/rain.js';
import '../src/engine/piano.js';

// Sarmal kule: sp en çok dönüş hızı, err nişan hatası, by oynama biçimi. Yapay oyuncu en yakın boşluğu altına getirir, kızgın dilime inecekse bekler.
const helixBot = (mode, by = 'dön', { W = 1280, H = 720, err = .2, sp = 3, idle = false, secs = 300, stop = () => false } = {}) => {
  const g = new Game('helix', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }; g.wait = 0; let last = null, e = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.helix_, f = Q?.floors[Q.next]; let v = 0; if (f && !Q.won && !idle) { if (f !== last) { last = f; e = (Math.random() - .5) * 2 * err; } let b = null; for (const [a] of f.gaps) { const d = Helix.ways(a + f.at + Q.want + e); if (b === null || Math.abs(d) < Math.abs(b)) b = d; } v = -Math.sign(b) * Math.min(Math.abs(b), sp / 60); if (Q.vy < 0 && Q.y + Q.next * Helix.GAP < .7 && Helix.under(f, -(Q.want + v)) === 'kizgin') v = 0; }
    if (by === 'dön') { g.helixBy = v; g.update(1 / 60, []); } else if (by === 'el') { h.c.x += v / Math.PI / 1.15 * Math.min(W, H * 1.2) * .30; for (const p of h.l) p.x = h.c.x; g.update(1 / 60, [h]); } else { t.key('ArrowLeft', v < -.02, g); t.key('ArrowRight', v > .02, g); g.update(1 / 60, t.hands(g, 1 / 60)); }
  }
  return g;
};
test('sarmal kule: her katta geçilecek boşluk vardır, kızgın dilim boşluğu kapatmaz', () => {
  for (const s of [1, 2, 3]) for (const [mode, R] of Object.entries(Helix.RULES)) seeded(s, () => { for (const no of [0, 2, 6]) { const list = Helix.tower(no, R); assert.equal(list.length, R.floors[0] + no * R.floors[1]); assert.equal(Helix.under(list[0], 0), 'dolu', 'ilk katta altı dolu'); for (const f of list) { for (const [a, w] of f.gaps) { assert.ok(w > Helix.FEET * 2, `${mode} ${no}: ${w}`); assert.equal(Helix.under(f, a), 'bos'); } for (const [a] of f.hot) assert.equal(Helix.under(f, a), 'kizgin'); if (mode === 'sakin') assert.equal(f.hot.length, 0); let full = 0; for (let i = 0; i < 100; i++) if (Helix.under(f, i / 100 * Math.PI * 2) === 'dolu') full++; assert.ok(full > 25, 'basılacak yer kalmadı'); } } });
});
test('sarmal kule: iyi oynayan ilk kuleyi bitirir, duran da biter, sakin sürümde can gitmez', () => {
  let down = 0; for (const s of [2, 5, 8, 11]) { const g = seeded(s, () => helixBot('klasik')); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); if (g.helix_.no) down++; } assert.ok(down >= 3, down); const none = seeded(9, () => helixBot('klasik', 'dön', { idle: true, secs: 900 })); assert.ok(none.over, 'dönmeyenin de oyunu biter'); assert.ok(none.score < none.stars[1], none.score); const calm = seeded(4, () => helixBot('sakin', 'dön', { sp: 2, err: .6 })); assert.ok(calm.over && calm.score >= calm.stars[0], calm.score);
});
test('sarmal kule: elle ve ok tuşlarıyla her sürüm oynanır, sayılar bozulmaz', () => {
  let s = 31; for (const by of ['el', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Helix.RULES)) { const g = seeded(s++, () => helixBot(mode, by, { W, H, secs: 100 })); assert.ok(g.score >= g.stars[0] * .6, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['y', 'vy', 'rot', 'want', 'cam']) assert.ok(Number.isFinite(g.helix_[k]), k); }
  const g = new Game('helix', 800, 600, null, { touch: true, mode: 'klasik' }), t = new Touch(), go = () => g.update(1 / 60, t.hands(g, 1 / 60)); g.wait = 0; go(); t.press(1, 300, 300); go(); assert.equal(g.helix_.want, 0); t.move(1, 420, 300); go(); assert.ok(g.helix_.want > .8, g.helix_.want); const w = g.helix_.want; t.release(1); go(); t.press(2, 100, 300); go(); assert.ok(Math.abs(g.helix_.want - w) < .01, 'yeni basış kuleyi sıçratmaz');
});
test('sarmal kule: kızgın dilim can götürür, üç kat art arda geçilince sıradaki kat kırılır', () => {
  const make = floors => { const g = new Game('helix', 1280, 720, null, { touch: true, mode: 'klasik' }); g.wait = 0; g.update(1 / 60, []); g.helix_.floors = floors.map((f, no) => ({ no, gaps: [[3, .4]], hot: [], spin: 0, at: 0, gone: 0, stay: 0, push: 0, ...f })); return g; }, run = (g, n) => { while (n--) g.update(1 / 60, []); }, open = { gaps: [[0, .6]] };
  const a = make([{ hot: [[0, .5]] }, {}, {}]); run(a, 40); assert.equal(a.lives, 2); assert.equal(a.helix_.next, 0); const b = make([open, open, open, { hot: [[0, .5]] }, {}, {}]); run(b, 75); assert.equal(b.lives, 3); assert.ok(b.helix_.floors[3].broke); assert.equal(b.helix_.next, 4); assert.ok(b.score >= 8, b.score); const c = make([open]); run(c, 60); assert.ok(c.helix_.won > 0); assert.equal(c.score, 11); run(c, 130); assert.equal(c.helix_.no, 1);
});
test('sarmal kule: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => helixBot('klasik', 'dön', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.helix_.y, g.helix_.y); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.helix), Object.keys(Helix.RULES), l); assert.ok(o.play.helixRush && o.play.helixCalm && o.play.touch.helix && o.games.helix); }
});

test('her oyunun içeriği ve kapağı var', () => {
  assert.equal(new Set(CATALOG.map(g => g.slug)).size, CATALOG.length);
  for (const g of CATALOG) {
    assert.match(g.slug, /^[a-z0-9-]+$/); assert.ok(CATEGORIES.some(c => c.id === g.category), g.slug);
    assert.ok(g.steps.length >= 3 && g.tips.length >= 3 && g.about.length > 60, g.slug);
    assert.ok(existsSync(new URL(`../public/kapaklar/${g.slug}.webp`, import.meta.url)), `${g.slug} kapağı yok: npm run thumbs`);
  }
});

test('oyunların kullandığı bütün resimler var', () => { for (const n of [...SPRITES, ...Object.values(ROLLS), ...GAMES.map(g => g.icon)]) assert.ok(existsSync(new URL('../public/' + spriteFile(n), import.meta.url)), `${n} yok: npm run thumbs`); });

// Şansa bağlı oyunu belli bir tohumla oynatır: aynı tohum hep aynı oyunu verir, kalan koşu yeniden kurulabilir. Tek tohum yetmez, birkaçıyla denenir.
const tohumla = (n, f) => { const old = Math.random; let s = n * 48271 % 2147483646 + 1; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = old; } };

// Oyunda beliren yazılar ("Gol!", "Harika!") hiç boş ya da "undefined" olmaz.
const said = g => { for (const p of g.pops) assert.match(String(p.t ?? ''), /\S/, `${g.id}: beliren yazı boş`); };

for (const g of CATALOG.filter(g => g.id !== 'free' && g.category !== 'beden')) for (const [W, H] of [[1280, 720], [720, 1280]]) test(`${g.name} ${W}x${H} hatasız çalışır`, () => {
  const game = new Game(g.id, W, H, null), U = Math.min(W, H), t = [{ l: null, hs: 0 }, { l: null, hs: 0 }];
  // Sayı balonlarında yanlış cevap anlatılırken süre bilerek durur; çok yanlış yapan bu oyuncuyla oyun 109 saniyeye kadar uzadı.
  for (let i = 0; i < (g.id === 'quiz' ? 180 : 90) * 20; i++) {
    t.forEach((h, k) => { const s = U * .4; h.hs = s * .5; h.l = handAt(i % 60 < 30 ? 'open' : 'point', W * (.5 + .4 * Math.sin(i / (7 + k * 4))), H * (.6 + .35 * Math.cos(i / (9 + k * 3))), s); });
    game.update(.05, i % 200 < 20 ? [] : t);
    said(game); assert.ok(Number.isFinite(game.score) && game.score >= 0); for (const o of game.items) assert.ok(Number.isFinite(o.x + o.y));
  }
  if (g.id !== 'drums' && g.id !== 'piano' && g.id !== 'wave' && game.def.time) assert.ok(game.over, 'süreli oyun bitmeli');
  game.stop();
});

// Vücut oyunları: doğru oynayan puan alır, yerinden kıpırdamayan kaybeder.
const S = 430, HIP = 330, X = 640;
function playBody(id, move, seconds) {
  const g = new Game(id, 1280, 720, null), ask = new Set(); let prev = null;
  for (let i = 0; i < seconds * 25; i++) { const m = move?.(g, i / 25) || {}; const p = m.hidden ? null : bodyAt(m.q, m.x ?? X, m.y ?? HIP, S); g.body = p && { p, prev }; prev = p; g.update(.04, []); said(g); if (g.ask) ask.add(g.ask); if (g.over) break; }
  g.ask_ = ask; return g;
}
const smart = {
  dodge: g => { const w = g.walls?.find(w => !w.done); if (!w || w.t < w.T - .2) return { x: w?.kind === 'yan' ? X - w.side * 120 : X }; return w.kind === 'alt' ? { y: HIP - 45 } : w.kind === 'üst' ? { y: HIP + 80 } : { x: 640 - w.side * 120 }; },
  pose: g => ({ q: g.want || {} }),
};
smart.kick = (() => { let x = 640; return g => { const b = g.items[0]; if (b) x += Math.max(-25, Math.min(25, b.x - 85 - x)); return { x, q: b && b.vy > 0 && b.y > 500 ? { tr: 24, sr: 6 } : {} }; }; })();
smart.keeper = g => { const s = g.shots?.[0]; if (!s) return {}; const side = s.x > 640 ? 1 : -1; if (s.y > HIP + S * .13) { const a = 35, x = s.x - side * S * .37; return { x, q: side > 0 ? { tr: a, sr: a } : { tl: a, sl: a } }; } const sh = HIP - S * .33, a = Math.atan2(Math.abs(s.x - 640) - S * .11, s.y - sh) * 180 / Math.PI, x = s.x - side * (S * .11 + Math.sin(a * Math.PI / 180) * S * .3); return { x, q: side > 0 ? { ar: a, fr: a } : { al: a, fl: a } }; };
smart.fight = (() => { let k = 0; return g => { const t = g.pads_?.[0]; k = (k + 1) % 4; if (!t || k < 2) return {}; const side = t.x > 640 ? 1 : -1, o = t.foot ? { x: 640 + side * S * .065, y: HIP } : { x: 640 + side * S * .11, y: HIP - S * .33 }, a = Math.atan2(Math.abs(t.x - o.x), t.y - o.y) * 180 / Math.PI; return { q: t.foot ? (side > 0 ? { tr: a, sr: a } : { tl: a, sl: a }) : (side > 0 ? { ar: a, fr: a } : { al: a, fl: a }) }; }; })();
// Kalecide şutların yeri rastgeledir: 2000 oyunun binde beşi şanssız başlayıp 8'in altında bitti. Bu yüzden beş oyunun ortancasına bakılır.
for (const id of ['kick', 'keeper', 'dodge', 'pose', 'fight']) test(`${id}: iyi oynayan puan alır`, () => { const all = Array.from({ length: id === 'keeper' ? 5 : 1 }, () => playBody(id, smart[id], 60).score).sort((a, b) => a - b), score = all[all.length >> 1]; assert.ok(score >= 8, `puanlar ${all}`); });
for (const id of ['kick', 'keeper', 'dodge', 'pose']) test(`${id}: kıpırdamayan kaybeder`, () => { const g = playBody(id, null, 90); assert.ok(g.over, `bitmedi, puan ${g.score}`); });
test('vücut görünmeden oyun başlamaz, kaybolunca durur', () => {
  const g = playBody('keeper', () => ({ hidden: true }), 5); assert.equal(g.t, 0); assert.ok(g.ask_.has('Kameranın karşısına geç'));
  const near = playBody('keeper', () => ({ y: 560 }), 5); assert.equal(near.t, 0); assert.ok(near.ask_.has('Geri çekil, ayakların görünsün'));
  const gone = playBody('dodge', (_, s) => ({ hidden: s > 6 }), 15); assert.ok(gone.t < 3 && !gone.over);
});

// El oyunlarının ortak davranışı.
const hand = (x, y, s = 200, pose = 'open') => ({ l: handAt(pose, x, y, s), hs: s * .5 }), run = (g, s, tracks) => { for (let i = 0; i < s * 30; i++) g.update(1 / 30, typeof tracks === 'function' ? tracks(i / 30) : tracks); return g; };
const moveTo = (h, x, y) => { h.l = handAt('open', x, y, 200); };
test('el görünmeden oyun başlamaz, el inince bekler, dönünce sürer', () => {
  const g = run(new Game('slice', 1280, 720, null), 10, []); assert.equal(g.t, 0); assert.equal(g.lives, 3); assert.match(g.ask, /Elini/);
  const h = [hand(100, 700, 60)]; run(g, 5, h); assert.ok(g.t > 1); run(g, 1.6, []); const t = g.t, n = g.lives; run(g, 20, []); assert.equal(g.t, t); assert.equal(g.lives, n);
  run(g, .5, h); assert.equal(g.t, t, 'dönüşte kısa geri sayım olmalı'); run(g, 1.5, h); assert.ok(g.t > t || g.over);
});
test('iki elin sırası değişince boşuna vuruş sayılmaz', () => {
  const g = new Game('drums', 1280, 720, null), d = g.drumSet(), a = hand(d[5].x, d[5].y + 100), b = hand(d[6].x, d[6].y + 100); let n = 0; g.burst = () => n++;
  run(g, .5, [a, b]); n = 0; for (let i = 0; i < 40; i++) g.update(1 / 30, i % 2 ? [a, b] : [b, a]); assert.equal(n, 0);
});
test('davula inen el çalar, kalkan el üstteki zili çalmaz', () => {
  const g = new Game('drums', 1280, 720, null), s = g.drumSet().find(d => d.n === 'crash'), h = hand(s.x, s.y + 420); let n = []; g.sound = { drum: k => n.push(k) };
  run(g, .3, [h]); for (let i = 0; i <= 12; i++) { moveTo(h, s.x, s.y + 420 - i * 45); g.update(1 / 30, [h]); } assert.ok(!n.includes('crash'), 'kalkarken çaldı');
  run(g, .4, [h]); for (let i = 0; i <= 12; i++) { moveTo(h, s.x, s.y - 120 + i * 30); g.update(1 / 30, [h]); } assert.ok(n.includes('crash'), 'inerken çalmadı');
});
test('alanın sınırında titreyen parmak art arda çalmaz', () => {
  const g = new Game('piano', 1280, 720, null), k = g.keys()[4], h = { hs: 100, l: Array.from({ length: 21 }, () => ({ x: k.x + k.w / 2, y: k.y - 40 })) }; let n = 0; g.sound = { hammer: () => { n++; } };
  const put = y => { h.l = h.l.map(p => ({ x: p.x, y })); g.update(1 / 30, [h]); }; for (let i = 0; i < 10; i++) put(k.y - 40); for (let i = 0; i < 60; i++) put(k.y + (i % 2 ? 3 : -3)); assert.equal(n, 1);
});
// Tek parmağı oynayan el: işaret parmağının ucu (x, y) noktasındadır, ötekiler yumruktadır.
const pianist = (W = 1280, H = 720) => {
  const g = new Game('piano', W, H, null), log = [], h = { hs: 110, l: [] }; g.sound = { hammer: m => { log.push(m); return { end: () => log.push(-m) }; }, fx() {} };
  const put = (x, y, pose = 'point') => { const l = handAt(pose, 0, 0, 200), d = { x: x - l[8].x, y: y - l[8].y }; h.l = l.map(p => ({ x: p.x + d.x, y: p.y + d.y })); g.update(1 / 30, [h]); };
  const glide = (a, b, n, pose) => { for (let i = 1; i <= n; i++) put(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, pose); };
  return { g, log, put, glide, h };
};
test('piyano: siyah ve beyaz tuşlar gerçek sırasındadır, yıldız ezgisi her ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [720, 1280]]) for (const touch of [false, true]) {
    const g = new Game('piano', W, H, null, { touch }), K = g.keys(), m = K.map(k => k.m).sort((a, b) => a - b); assert.equal(m.at(-1) - m[0] + 1, m.length, 'atlanan nota'); assert.deepEqual(K.filter(k => k.black && k.m < m[0] + 12).map(k => k.m % 12), [1, 3, 6, 8, 10]);
    assert.ok(SONGS.yildiz.notes.every(n => m.includes(n.m))); for (const s of g.pianoSpots()) assert.ok(!g.keyAt(s).black); for (const k of K.filter(k => k.black)) assert.equal(g.keyAt({ x: W / 2 + (k.u + k.kw / 2) * g.tilt(k.y + k.h / 2), y: k.y + k.h / 2 }), k);
  }
});
test('piyano: siyahların üstünden inen parmak durduğu beyaz tuşu çalar, kalkınca ses kesilir', () => {
  const s = pianist(), D = s.g.keys().findLast(k => k.m === 61), x = 640 + (D.u + D.kw / 2) * .97, y = s.g.pianoBox().y; s.put(x, y - 80); for (let i = 0; i < 9; i++) s.put(x, y - 80);
  const low = y + s.g.pianoBox().h * .8; s.glide([x, y - 80], [x, low], 5); for (let i = 0; i < 20; i++) s.put(x, low + (i % 2)); assert.equal(s.log.length, 1, s.log.join()); assert.ok([60, 62].includes(s.log[0])); assert.equal(s.g.keys().filter(k => k.on).length, 1);
  s.glide([x, low], [x, low - 60], 3); assert.equal(s.log[1], -s.log[0]); assert.equal(s.g.keys().filter(k => k.on).length, 0);
  const b = pianist(), mid = y + s.g.pianoBox().h * .4; for (let i = 0; i < 9; i++) b.put(x, y - 80); b.glide([x, y - 80], [x, mid], 5); for (let i = 0; i < 5; i++) b.put(x, mid); assert.deepEqual(b.log, [61]);
});
test('piyano: alttan kalkan el ve basmadan gezen el ses çıkarmaz, el kaybolunca tuş kalkar', () => {
  const s = pianist(), B = s.g.pianoBox(); s.glide([500, B.y + B.h + 100], [500, B.y + B.h * .7], 12); s.glide([500, B.y + B.h * .7], [800, B.y + B.h * .7], 30); assert.deepEqual(s.log, []);
  s.glide([800, B.y + B.h * .7], [800, B.y + B.h * .9], 3); for (let i = 0; i < 4; i++) s.put(800, B.y + B.h * .9); assert.equal(s.log.length, 1); s.g.update(1 / 30, []); assert.equal(s.log.length, 2); assert.ok(s.g.keys().every(k => !k.on));
});
test('piyano: basılı parmak yana kayınca sıradaki tuşlar çalar; açık el beş parmakla basar', () => {
  const s = pianist(), B = s.g.pianoBox(), y = B.y + B.h * .85; for (let i = 0; i < 5; i++) s.put(300, B.y - 60); s.glide([300, B.y - 60], [300, y], 5); for (let i = 0; i < 3; i++) s.put(300, y); s.glide([300, y], [900, y], 45); const up = s.log.filter(m => m > 0); assert.ok(up.length >= 10, up.join()); assert.deepEqual(up, [...up].sort((a, b) => a - b)); assert.ok(up.every(m => ![1, 3, 6, 8, 10].includes(m % 12)));
  const o = pianist(); for (let i = 0; i < 5; i++) o.put(600, B.y - 130, 'open'); o.glide([600, B.y - 130], [600, B.y + B.h * .35], 7, 'open'); for (let i = 0; i < 4; i++) o.put(600, B.y + B.h * .35, 'open'); assert.ok(new Set(o.log).size >= 4 && o.log.every(m => m > 0), o.log.join());
});
test('piyano: yıldız dersi doğru tuşla ilerler', () => {
  const g = new Game('piano', 1280, 720, null, { mode: 'ogren', touch: true }), t = new Touch(), step = () => g.update(1 / 60, t.hands(g, 1 / 60)), hit = m => { const w = g.keys().filter(k => !k.black), s = g.pianoSpots()[w.findIndex(k => k.m === m)]; t.press(1, s.x, s.y); step(); t.release(1); step(); step(); };
  step(); hit(62); assert.equal(g.lesson.i, 0); for (let i = 0; i < 6; i++) { hit(g.lesson.list[i].m); for (let j = 0; j < 8; j++) step(); } assert.equal(g.lesson.i, 6);
});
test('taş kağıt makasta son elin sonucu görülür, sonra oyun biter', () => {
  const g = new Game('rps', 1280, 720, null), h = [hand(640, 600)], r = Math.random; Math.random = () => .99;   // bilgisayar hep makas, oyuncu hep kağıt
  try { run(g, 30, () => { if (g.lives === 0 && !g.over) g.saw = g.r?.res; return h; }); } finally { Math.random = r; } assert.ok(g.over); assert.equal(g.saw, 'Kaybettin'); assert.equal(g.score, 0);
});
test('peş peşe beşinci isabet 3 puan ekler, ara verince seri biter', () => {
  const g = new Game('pop', 1280, 720, null); for (let i = 0; i < 5; i++) { g.clock += 1; g.streak(0, 0); } assert.equal(g.score, 3); g.clock += 3; g.streak(0, 0); assert.equal(g.series, 1); assert.equal(g.bestSeries, 5);
});

// ---- müzik
test('ezgiler ölçüye oturur, her ölçünün akoru vardır', () => { for (const s of Object.values(SONGS)) { const bars = s.end / s.bar; assert.ok(s.notes.every(n => n.d > 0 && (n.m === null || n.m > 50 && n.m < 90)), s.id); assert.ok(Math.abs(s.acc.length - bars) <= 1, `${s.id}: ${bars} ölçü, ${s.acc.length} akor`); } });
// Parmakları tek tek kapanan el. k: her parmağın kapanması, 0 açık, 1 yumruk.
const curled = (x, y, s, k = [0, 0, 0, 0], turn = 0) => { const o = handAt('open', x, y, s, turn).map(p => ({ ...p, z: 0 })); [5, 9, 13, 17].forEach((r, i) => { const a = Math.atan2(o[r + 3].y - o[r].y, o[r + 3].x - o[r].x), L = [1, 2, 3].map(j => Math.hypot(o[r + j].x - o[r + j - 1].x, o[r + j].y - o[r + j - 1].y)); let p = o[r]; [40, 105, 160].forEach((deg, j) => { const q = deg * k[i] * Math.PI / 180, l = L[j]; p = o[r + j + 1] = { x: p.x + Math.cos(a) * Math.cos(q) * l, y: p.y + Math.sin(a) * Math.cos(q) * l, z: p.z - Math.sin(q) * l }; }); }); return { l: o, hs: s * .53 }; };
test('kapanan parmak basar, yanındaki kıpırdayan parmak basmaz, açılınca bırakır', () => {
  for (const f of [0, 1, 2, 3]) for (const start of [0, .3]) { const F = new Fingers(), go = v => { let r; for (let i = 0; i < 8; i++) r = F.read(curled(0, 0, 200, [0, 1, 2, 3].map(i => start + (i === f ? v : Math.abs(i - f) === 1 ? v * .25 : 0))).l, 1 / 30); return r; }; for (let i = 0; i < 5; i++) go(0); assert.deepEqual(go(.65), [0, 1, 2, 3].map(i => i === f)); assert.ok(go(0).every(v => !v)); }
});
const sound = () => { const log = [], v = () => ({ set: m => log.push(m), end() {} }); return { log, breath: v, voice: v, wire: (k, m) => log.push(m), note: (f, v, d, w = 0) => log.push(f), drum() {}, fx() {} }; };
const twoHands = [{}, {}];   // el nesneleri kareler boyunca aynı kalmalı
const pressHands = (a, b, axis = 'y') => { const [p, q] = axis === 'y' ? [[500, 260, 1.5], [780, 500, -1.5]] : [[380, 420, .4], [860, 460, -.3]]; Object.assign(twoHands[0], curled(p[0], p[1], 220, a, p[2])); Object.assign(twoHands[1], curled(q[0], q[1], 220, b, q[2])); return twoHands; };
test('saksafon: basılan tuş nota çalar, bırakınca susar; ezgi sürümü sırayla ilerler', () => {
  const s = sound(), g = new Game('sax', 1280, 720, s, { mode: 'gercek' }), O = [0, 0, 0, 0]; run(g, 1, () => pressHands(O, O)); assert.equal(g.playing, null);
  run(g, .5, () => pressHands([.8, 0, 0, 0], O)); assert.equal(g.playing, 71); run(g, .5, () => pressHands([.8, .8, 0, 0], O)); assert.equal(g.playing, 69); run(g, .5, () => pressHands([.8, .8, .8, 0], [.8, 0, 0, 0])); assert.equal(g.playing, 65); run(g, .5, () => pressHands(O, O)); assert.equal(g.playing, null); assert.equal(s.log.at(-1), null);
  const t = new Game('sax', 1280, 720, sound(), { mode: 'jingle' }), got = []; for (let i = 0; i < 6; i++) { run(t, .4, () => pressHands(O, O)); run(t, .4, () => pressHands([0, i % 2 ? .8 : 0, 0, 0], [i % 2 ? 0 : .8, 0, 0, 0])); got.push(t.playing); } assert.deepEqual(got, SONGS.jingle.notes.slice(0, 6).map(n => n.m));
});
test('gerçek saksafon düzeni', () => { const p = n => Array.from({ length: 6 }, (_, i) => i < n); assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(n => fingering(p(n))), [null, 71, 69, 67, 65, 64, 62]); });
test('gitar: tellerin üstünden geçiş çalar, duran el çalmaz; sapta kayınca akor değişir', () => {
  const s = sound(), g = new Game('guitar', 1280, 720, s), a = {}, b = {}, put = (x, y) => { Object.assign(a, curled(x, 420, 200)); Object.assign(b, curled(900, y, 200)); return [a, b]; };
  run(g, 2, () => put(420, 480)); assert.equal(s.log.length, 0, 'duran el çaldı'); const far = g.zone; let n = 0; run(g, 2, t => put(420, 480 + Math.sin(t * 12) * 110)); n = s.log.length; assert.ok(n >= 24 && n <= 60, `${n} tel`); run(g, 1.5, () => put(650, 480)); assert.ok(g.zone < far, `${far} -> ${g.zone}`);
});
test('keman: yay çekilince ses gelir, durunca kesilir', () => {
  const s = sound(), g = new Game('violin', 1280, 720, s), a = {}, b = {}, put = x => { Object.assign(a, curled(420, 400, 200)); Object.assign(b, curled(860 + x, 520, 200)); return [a, b]; };
  run(g, 1, () => put(0)); assert.equal(s.log.at(-1), null); run(g, 1.3, t => put(Math.sin(t * 5) * 130)); assert.ok(s.log.some(m => m === 67)); run(g, 1.5, () => put(0)); assert.equal(s.log.at(-1), null);
});
// Ritim yağmuru: bir dokunuş, halkanın sesi ve puanı.
const rain = (kind, mode = 'jingle', W = 1280, H = 720) => { const kit = [], heard = [], g = new Game('beat', W, H, { drum: n => kit.push(n), note: (f, v) => { if (v === .95) heard.push(f); }, fx() {} }, { mode, kind, touch: true }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); const lanes = () => g.chart.notes.filter(n => n.lane >= 0), to = (at) => { while (g.T < at) step(); }, down = i => { const r = g.rings()[i]; t.press(1, r.x, r.y); step(); }, up = () => { t.release(1); step(); }; return { g, t, step, lanes, to, down, up, kit, heard, Q: g.rain_ }; };
const rainLag = .02;
test('ritim yağmuru: sakin zorlukta müzik bekler, geç vuran da bütün topları alır', () => {
  const s = rain('sakin'); s.step(1500); const [n] = s.lanes(); assert.equal(s.g.T, n.t); const drums = s.kit.length; s.step(600); assert.equal(s.kit.length, drums, 'beklerken müzik ilerledi'); assert.ok(!s.g.over);
  s.down((n.lane + 1) % 4); s.up(); assert.equal(s.g.score, 0, 'yanlış halka'); s.step(20); s.down(n.lane); s.up(); assert.equal(s.Q.good, 1);
  for (let i = 0; i < 9000 && !s.g.over; i++) { const d = s.lanes().find(n => !n.done); if (s.Q.idle > .3 && d) { s.down(d.lane); s.up(); s.step(12); } else s.step(); } assert.ok(s.g.over); assert.equal(s.Q.good + s.Q.perfect, s.lanes().length); assert.ok(s.g.score >= s.g.stars[2]);
});
test('ritim yağmuru: kaçan topun ardından gelen, vuruşu çalmaz', () => {
  const s = rain('zor', 'cancan'), L = s.lanes(), i = L.findIndex((n, i) => i > 3 && L[i + 1]?.lane === n.lane && L[i + 1].t - n.t < .5); assert.ok(i > 0); const [a, b] = [L[i], L[i + 1]]; s.to(b.t + rainLag - .012); if (b.t - a.t > .3) a.done = false; s.down(b.lane); assert.ok(b.ok, 'zamanında vurulan top'); assert.ok(!a.ok); assert.equal(s.Q.perfect, 1);
});
test('ritim yağmuru: kolayda bir vuruş iki topu birden almaz, erken vuruş sayılır', () => {
  const s = rain('kolay'), [a, b] = s.lanes(); s.to(a.t + rainLag); s.down(a.lane); s.up(); assert.equal(s.Q.perfect, 1); b.lane = a.lane; s.to(b.t + .5); assert.equal(s.Q.good, 0, 'aynı vuruş ikinci topu da aldı'); assert.equal(s.Q.missed, 1);
  const q = rain('kolay'), [c] = q.lanes(); q.to(c.t - .7); q.down(c.lane); q.up(); assert.equal(q.heard.length, 0); q.to(c.t + .2); assert.equal(q.Q.good, 1); assert.equal(q.heard.length, 1);
});
test('ritim yağmuru: uzun top tutulunca iki puan daha verir, bırakılınca vermez; ekran dönse de sürer', () => {
  for (const keep of [true, false]) { const s = rain('orta', 'saints'), n = s.lanes().find(n => n.hold); assert.ok(n); s.to(n.t + rainLag); s.down(n.lane); const was = s.g.score; assert.ok(s.Q.hold); if (!keep) s.up(); s.step(Math.ceil((n.hold + .1) * 60)); assert.equal(s.g.score - was >= 2, keep); assert.equal(s.Q.hold, null); }
  const k = rain('orta', 'saints'), n = k.lanes().find(n => n.hold); k.to(n.t + rainLag); k.t.key(String(n.lane + 1), true, k.g); k.step(3); const was = k.g.score, g = k.g.turned(640, 1280, {}); assert.equal(g.rain_.hold.i, n.lane); g.wait = 0; for (let i = 0; i < n.hold * 60 + 10; i++) g.update(1 / 60, k.t.hands(g, 1 / 60)); assert.equal(g.score, was + 2, 'sayı tuşuyla tutma');
  for (const song of Object.keys(SONGS)) for (const kind of ['orta', 'zor']) { const L = chart(SONGS[song], kind).notes.filter(n => n.lane >= 0); L.forEach((n, i) => { if (n.hold && L[i + 1]) assert.ok(L[i + 1].t - n.t - n.hold >= .3, `${song}: sıradaki topa yetişilmez`); }); }
});
test('ritim yağmuru: hep geç kalan oyuncuya uyar, on vuruştan sonra puan ikiye katlanır, uzun ara seriyi bozmaz', () => {
  const s = rain('orta', 'yildiz'), L = s.lanes(); for (const n of L.slice(0, 24)) { s.to(n.t + .2); s.down(n.lane); s.up(); } assert.ok(s.Q.lag > .14, String(s.Q.lag)); assert.equal(s.Q.missed, 0); assert.ok(s.Q.perfect > 12, String(s.Q.perfect)); assert.ok(s.g.score > 24 * 2 + 12);
  const q = rain('kolay', 'elise'), M = q.lanes(); for (const n of M.slice(0, 12)) { q.to(n.t + rainLag); q.down(n.lane); q.up(); q.g.lastGood -= 5; } assert.equal(q.g.series, 12);
});
test('ritim yağmuru: kaybolan elin sıçraması vuruş sayılmaz, müzikten önce tıklama duyulur', () => {
  const s = rain('orta'), [n] = s.lanes(); assert.ok(s.kit.length === 0); s.to(-.02); assert.ok(s.kit.filter(k => k === 'hat').length >= 3);
  const g = new Game('beat', 1280, 720, null, { mode: 'jingle', kind: 'orta' }), r = g.rings()[n.lane], h = { hs: 90, l: [] }, at = (y, lost) => { h.l = Array.from({ length: 21 }, () => ({ x: r.x, y })); h.lost = lost; g.update(1 / 60, [h]); }; g.wait = 0; at(80); while (g.T < n.t + .05) at(80); at(80, true); at(r.y, true); at(r.y); at(r.y); assert.equal(g.score, 0); at(80); at(80); at(r.y); assert.ok(g.score > 0);
});
test('ritim yağmuru: halkalar her ekrana sığar, uzun yatay ekranda düğmelerin altına girmez', () => {
  for (const [W, H] of [[1280, 720], [844, 390], [390, 844], [768, 1024], [1280, 1170]]) { const R = new Game('beat', W, H, null, {}).rings(); R.forEach((r, i) => { assert.ok(r.x - r.r > 0 && r.x + r.r < W); if (i) assert.ok(r.x - R[i - 1].x > r.r * 2.1); }); if (W === 844) assert.ok(R[3].x + R[3].r * .85 < W - 308); }
});
test('ritim yağmuru: yeni yazılar on dilde', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.ok(t.play.beatCalm, l); assert.ok(Object.values(t.play).some(v => v?.beat?.sakin), l); assert.equal(t.games.beat.tips.length, 6); }
});
test('ritim yağmuru: zamanında vuran üç yıldız alır, vurmayan puan almaz', () => {
  for (const song of Object.keys(SONGS)) for (const kind of ['kolay', 'orta', 'zor']) {
    const make = () => new Game('beat', 1280, 720, null, { mode: song, kind }), idle = [{ l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })), hs: 90 }]; let g = make(); run(g, 100, idle); assert.ok(g.over, song); assert.equal(g.score, 0, 'duran el puan aldı');
    g = make(); const h = [0, 1, 2, 3].map(() => ({ hs: 90, l: [] })); run(g, 100, () => { const R = g.rings(); h.forEach((q, i) => { const n = g.chart?.notes.find(n => n.lane === i && !n.done), on = n && Math.abs(n.t + .09 - (g.T + 1 / 30)) < .05; q.l = Array.from({ length: 21 }, () => ({ x: R[i].x, y: on ? R[i].y : R[i].y - R[i].r * 2.2 })); }); return h; }); assert.ok(g.score >= g.stars[2], `${song} ${kind}: ${g.score} / ${g.stars}`);
    const lanes = chart(SONGS[song], kind).notes.filter(n => n.lane >= 0); assert.ok(lanes.length > 12 && new Set(lanes.map(n => n.lane)).size > 2, `${song} ${kind}`);
  }
});

test('oyun sürerken ayaklar kadrajdan çıkarsa oyun durur, can gitmez', () => {
  for (const id of ['kick', 'keeper', 'dodge', 'fight', 'pose']) {
    const g = new Game(id, 1280, 720, null); let prev = null; const step = feet => { const p = bodyAt({}, X, HIP, S); if (!feet) for (const i of [27, 28, 29, 30, 31, 32]) p[i].v = .05; g.body = { p, prev }; prev = p; g.update(.04, []); };
    for (let i = 0; i < 125; i++) step(true); assert.ok(g.t > 0, id); const { t, lives } = g; for (let i = 0; i < 250; i++) step(false);
    assert.equal(g.t, t, id); assert.equal(g.lives, lives, id); assert.equal(g.ask, 'Geri çekil, ayakların görünsün', id); for (let i = 0; i < 40; i++) step(true); assert.ok(g.t > t || g.over, id + ' sürmeli');
  }
});
test('ekran dönünce her oyunda puan, can ve süre korunur, oyun sürer', () => {
  for (const { id } of CATALOG.filter(g => g.id !== 'free')) {
    const body = GAMES.find(g => g.id === id).body, a = new Game(id, 1280, 720, null), play = (g, s) => { for (let i = 0; i < s * 25; i++) { const z = Math.min(g.W, g.H) / 720; if (body) { const p = bodyAt({}, g.W / 2, g.H * .46, 430 * z); g.body = { p, prev: p }; } g.update(.04, body ? [] : [hand(g.W * .5, g.H * .6)]); if (g.over) break; } };
    play(a, 7); a.score = 37; const b = a.turned(720, 1280); assert.equal(b.W, 720); assert.equal(b.score, 37, id); assert.equal(b.lives, a.lives, id); assert.equal(b.left, a.left, id); assert.equal(b.t, a.t, id); assert.equal(b.kind, a.kind); assert.equal(b.mode, a.mode);
    if (a.over) { assert.ok(b.over); continue; } if (!b.def.free) assert.ok(b.wait > 0, id + ' geri sayım'); play(b, 9); assert.ok(b.t > a.t || b.over, id + ' sürmedi'); assert.ok(Number.isFinite(b.score)); b.stop();
  }
});

// ---- kamerasız oynama
const play = (id, W = 1280, H = 720) => { const g = new Game(id, W, H, null, { touch: true }), t = new Touch(), step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) { if (g.def.body) { g.body = t.body(g, dt); g.update(dt, []); } else g.update(dt, t.hands(g, dt)); } }; g.wait = 0; step(2); return { g, t, step }; };
const tap = ({ t, step }, x, y) => { t.press(1, x, y); t.release(1); step(2); };
test('kamerasız: bir kareden kısa dokunuş bir kez sayılır', () => {
  const s = play('piano'), k = s.g.keys()[3], q = s.g.pianoSpots()[3]; tap(s, q.x, q.y); assert.ok(k.hit > .8); assert.equal(s.g.keys().filter(k => k.hit).length, 1);
  const m = play('mole'), a = m.g.holes()[2]; m.g.next = 99; Object.assign(a, { life: 9, up: 1, bad: false, gold: false }); m.g.holes().forEach(h => { if (h !== a) h.life = 0; }); m.step(1); tap(m, a.x, a.y - a.r * .5); assert.equal(m.g.score, 1);
});
test('kamerasız: farenin üstünden geçmesi vuruş değildir, tıklaması vuruştur', () => { const s = play('pop'); s.g.next = 99; s.g.items = [{ kind: 'balon1', col: '#fff', r: 80, x: 600, y: 400, vy: 0, w: 0, a: 0 }]; s.t.move(1, 600, 390, true); s.step(3); assert.equal(s.g.score, 0); s.t.press(1, 600, 390, true); s.step(1); assert.equal(s.g.score, 1); });
test('kamerasız: sayı tuşu renge basar, ok tuşu raketi götürür', () => {
  const s = play('simon'); s.g.seq = [2]; s.g.show = 1; s.g.next = 0; s.g.at = 0; s.t.key('3', true, s.g); s.step(1); assert.equal(s.g.score, 1);
  const p = play('pong'); p.step(5); const x = p.g.pong_.at[0]; p.t.key('ArrowRight', true, p.g); p.step(30); assert.ok(p.g.pong_.at[0] > x + 150, `${x} ${p.g.pong_.at[0]}`);
});
test('kamerasız: topa üstünden dokunmak da topu yukarı atar', () => { const s = play('ball'); s.g.items = [{ kind: 'top', r: 72, x: 600, y: 400, vx: 0, vy: 100, a: 0, cool: 0 }]; tap(s, 600, 370); assert.ok(s.g.items[0].vy < 0); assert.equal(s.g.score, 1); });
test('kamerasız: taş kağıt makasta dokunulan el oynanır', () => { const s = play('rps'), c = s.g.choices()[2]; tap(s, c.x, c.y); s.step(200); assert.equal(s.g.r.mine, 'makas'); });
test('kamerasız: çizilmiş oyuncu zıplar, eğilir, yana geçer ve engeli aşar', () => {
  for (const [kind, key] of [['alt', 'ArrowUp'], ['üst', 'ArrowDown'], ['yan', 'ArrowLeft']]) { const s = play('dodge'); s.g.next = 99; s.g.walls = [{ kind, side: 1, t: 0, T: 1 }]; s.step(48); s.t.key(key, true, s.g); s.t.key(key, false, s.g); s.step(30); assert.equal(s.g.score, 1, key); }
  const s = play('dodge'); s.g.next = 99; s.g.walls = [{ kind: 'alt', t: 0, T: .5 }]; s.step(60); assert.equal(s.g.lives, 2, 'hareketsiz kalan çarpar');
});
test('kamerasız: kaleci halkaya uzanır, hedefe dokununca vurur, top ayağa gelir', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) {
    for (const [dx, y] of [[-.6, .2], [.6, .3], [.4, .85], [-.3, .5]]) { const s = play('keeper', W, H), g = s.g; g.next = 99; const o = g.goal(), S = g.S, x = Math.min(o.r - S * .12, Math.max(o.l + S * .12, W / 2 + dx * S)), Y = o.t + (o.b - o.t) * y; g.shots = [{ x, y: Y, sx: W / 2, sy: 100, t: 0, T: .6, a: 0 }]; s.t.press(1, x, Y); s.step(40); assert.equal(g.score, 1, `${W} ${dx} ${y}`); }
    for (const foot of [true, false]) { const s = play('fight', W, H), g = s.g; g.next = 99; const mk = (x, y) => ({ foot, r: g.S * .1, x, y, age: 0, life: 9 }), y = foot ? g.base.foot - g.S * .2 : g.base.nose; g.pads_ = [mk(W / 2 + g.S * .4, y), mk(W / 2 - g.S * .4, y)]; tap(s, W / 2 + g.S * .4, y); s.step(5); assert.equal(g.pads_.length, 1, `${W} ayak ${foot}`); assert.ok(g.pads_[0].x < W / 2); }
    const s = play('kick', W, H), g = s.g; g.items = [{ kind: 'futbol', r: g.S * .085, x: W / 2 + g.S * .3, y: g.base.foot - g.S * .3, vx: 0, vy: g.S * .5, a: 0, cool: 0 }]; s.t.press(1, W / 2 + g.S * .3, g.base.foot - g.S * .2); s.step(10); assert.ok(g.score >= 1, 'top ' + W);
  }
});
test('kamerasız: her oyun kamerasız oynanır ve bütün dillerde anlatımı var', () => { for (const g of GAMES) assert.ok(TOUCH.has(g.id), g.id + ' TOUCH listesinde yok'); for (const g of GAMES) for (const l of LANGS) assert.equal(!!texts(l).play.touch[g.id], TOUCH.has(g.id), g.id + ' ' + l); });
test('köpük patlat: dokunulan patlar, dokunulmayan durur, puan ve bitiş yoktur', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) {
    const s = play('foam', W, H), g = s.g; s.step(180); assert.ok(g.bubbles.length >= 6, 'ekran boş kalmaz'); assert.equal(g.pops_ || 0, 0, 'kendiliğinden patlamaz');
    for (let i = 0; i < 40; i++) { const b = g.bubbles.find(b => b.age > .4 && b.y > 0); if (b) tap(s, b.x, b.y); s.step(20); } assert.ok(g.pops_ >= 30, `patlayan ${g.pops_}`); assert.equal(g.score, 0); assert.ok(!g.over);
  }
});

// ---- Şekil yerleştir: tut, taşı, bırak
const shapesGame = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('shapes', W, H, null, { mode, touch }), t = new Touch(), step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) g.update(dt, t.hands(g, dt)); }; step(2); return { g, t, step }; };
const slotOf = (g, p) => g.slotFor(p), drag = ({ t, step }, a, b) => { t.press(1, a.x, a.y); step(2); for (let i = 1; i <= 10; i++) { t.move(1, a.x + (b.x - a.x) * i / 10, a.y + (b.y - a.y) * i / 10); step(2); } step(15); t.release(1); step(2); };
test('şekil yerleştir: doğru yuvaya oturur, yanlış yuvadan geri döner, hiçbir ekranda taşmaz', () => {
  for (const [W, H] of [[1280, 720], [720, 1280], [640, 360], [390, 700]]) for (const mode of ['ilk', 'boy', 'karisik', 'benzer']) {
    const s = shapesGame(mode, W, H), g = s.g;
    for (let round = 1; round <= 6; round++) {
      const all = [...g.board.pieces, ...g.board.slots]; for (const [i, a] of all.entries()) { assert.ok(a.x > a.r && a.x < W - a.r && a.y > a.r && a.y < H - a.r * .9, `taştı ${W} ${mode} ${round}`); for (const b of all.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 1.7, `üst üste ${W} ${mode} ${round}`); }
      const [p, q] = g.board.pieces; drag(s, p, slotOf(g, q)); s.step(60); assert.ok(!p.fixed); assert.ok(Math.hypot(p.x - p.hx, p.y - p.hy) < 2, 'yerine döner');
      for (const p of g.board.pieces) { drag(s, p, slotOf(g, p)); assert.ok(p.fixed, `${W} ${mode} ${round} ${p.s}`); } assert.ok(g.wonAt);
      if (mode === 'ilk') { s.step(300); assert.equal(g.round, round, 'küçüklerde tur kendiliğinden değişmez'); const b = g.nextSpot(); tap(s, b.x, b.y); } else s.step(130); assert.equal(g.round, round + 1);
    }
    assert.equal(g.score, 0); assert.ok(!g.over);
  }
});
test('şekil yerleştir: önce parçaya sonra yuvaya dokunmak ve klavye de olur', () => {
  const s = shapesGame('karisik'), g = s.g, [p, q, r] = g.board.pieces, key = k => { s.t.key(k, true, g); s.step(2); s.t.key(k, false, g); s.step(2); };
  tap(s, p.x, p.y); assert.equal(g.chosen, p); tap(s, slotOf(g, p).x, slotOf(g, p).y); assert.ok(p.fixed);
  key('2'); assert.equal(g.chosen, q); key(String(4 + g.board.slots.indexOf(slotOf(g, q)))); assert.ok(q.fixed);
  const walk = to => { for (let i = 0; i < 400; i++) { const c = s.t.cur ||= { x: 640, y: 400 }, dx = to.x - c.x, dy = to.y - c.y; if (Math.hypot(dx, dy) < 25) break; const k = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp'; s.t.key(k, true, g); s.step(1); s.t.key(k, false, g); } };
  walk(r); key(' '); assert.equal(g.chosen, r); walk(slotOf(g, r)); key(' '); assert.ok(r.fixed);
});
test('şekil yerleştir: saniyede 5 karede hızlı sürükleme de tutar', () => {
  const s = shapesGame('karisik'), g = s.g, p = g.board.pieces[0], b = slotOf(g, p), slow = () => s.step(1, .05); s.t.press(1, p.x, p.y); s.t.move(1, (p.x + b.x) / 2, (p.y + b.y) / 2); slow(); s.t.move(1, b.x, b.y); slow(); s.t.release(1); slow(); assert.ok(p.fixed);
});
// Gerçek el biçimi: açıkken işaret parmağının ucu, kapalıyken iki parmağın arası p'dedir. curled: yalnızca başparmakla işaret parmağı açılır, öbürleri kıvrık kalır.
const gripHand = (p, shut, curled = false) => { let l = handAt(shut ? 'pinch' : 'open', 0, 0, 170); if (curled) { const f = handAt('point', 0, 0, 170); for (let i = 9; i < 21; i++) l[i] = f[i]; } const o = shut ? { x: (l[4].x + l[8].x) / 2, y: (l[4].y + l[8].y) / 2 } : l[8]; return l.map(q => ({ x: q.x - o.x + p.x, y: q.y - o.y + p.y })); };
// Ortak tutma kodu: tek parçalı boş bir tahta. ids ile aynı anda birden çok el verilir.
const holder = magnet => {
  const g = new Game('pizza', 1280, 720, null, { mode: 'kolay' }), t = { x: 400, y: 400, hx: 400, hy: 400, r: 50 }, u = { x: 900, y: 400, hx: 900, hy: 400, r: 50 }, hand = (id, p, shut, curled) => ({ id, hs: 90, l: gripHand(p, shut, curled) }), out = [];
  const go = (n, ...hands) => { for (let i = 0; i < n; i++) out.push(...g.carry(1 / 60, hands, [t, u], { magnet })); }, slide = (id, a, b, n = 24) => { for (let i = 1; i <= n; i++) go(1, hand(id, { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, true)); };
  const take = () => { go(5, hand(1, t, false)); go(4, hand(1, { x: 400, y: 400 }, true)); assert.ok(g.carried(t)); }; return { g, t, u, hand, go, slide, take, out };
};
const HOME = { x: 400, y: 400 }, AWAY = { x: 640, y: 250 };
test('tutma: yalnızca başparmakla işaret parmağı açılınca da parça bırakılır, bırakılan yer kaymaz', () => {
  for (const magnet of [false, true]) for (const curled of [false, true]) { const { g, t, hand, go, slide, take, out } = holder(magnet); take(); slide(1, HOME, AWAY); go(10, hand(1, AWAY, true)); assert.equal(out.length, 0); go(10, hand(1, AWAY, false, curled)); assert.equal(out.length, 1, `${magnet} ${curled}`); assert.equal(out[0].thing, t); assert.ok(Math.hypot(out[0].x - AWAY.x, out[0].y - AWAY.y) < 5); assert.ok(!g.carried(t)); }
});
test('tutma: tek karelik titreme ve kısa kayboluş parçayı düşürmez, başka el devralmaz', () => {
  const { g, t, hand, go, slide, take, out } = holder(false); take(); slide(1, HOME, AWAY); go(1, hand(1, AWAY, false)); go(5, hand(1, AWAY, true)); go(20); go(3, { ...hand(1, AWAY, true), lost: true }); assert.equal(out.length, 0); go(5, hand(2, AWAY, true)); assert.equal(g.grips.get(t).id, 2);
  const far = { x: 1000, y: 650 }; go(10, hand(2, AWAY, true), hand(3, far, false)); go(10, hand(3, far, false)); go(10, hand(3, { x: AWAY.x + 60, y: AWAY.y }, false)); assert.equal(g.grips.get(t)?.id, 2); go(45, hand(3, far, false)); assert.equal(out.length, 1); assert.ok(Math.hypot(out[0].x - AWAY.x, out[0].y - AWAY.y) < 5);
});
test('tutma: iki kez bulunan aynı el tek parça alır, kapalı gelen el parçanın üstünde durunca alır', () => {
  const { g, t, u, hand, go, slide } = holder(false); u.x = u.hx = 440; go(5, hand(1, HOME, false), hand(2, { x: 440, y: 400 }, false)); go(20, hand(1, HOME, true), hand(2, { x: 440, y: 400 }, true)); assert.equal(g.grips.size, 1);
  const s = holder(false); s.go(30, s.hand(1, { x: 100, y: 600 }, true)); s.slide(1, { x: 100, y: 400 }, { x: 900, y: 400 }, 20); assert.equal(s.g.grips.size, 0, 'geçerken aldı'); s.go(20, s.hand(1, { x: 900, y: 400 }, true)); assert.ok(s.g.carried(s.u));
});
test('şekil yerleştir: kamerada çimdikle, yumrukla ya da bekleyerek taşınır', () => {
  const size = 260, make = (pose, x, y) => { const l = handAt(pose === 'fist' ? 'point' : pose, 0, 0, size); if (pose === 'fist') l[8] = { ...l[12] }; const o = pose === 'pinch' ? { x: (l[4].x + l[8].x) / 2, y: (l[4].y + l[8].y) / 2 } : pose === 'fist' ? { x: l[9].x * 2 / 3 + l[0].x / 3, y: l[9].y * 2 / 3 + l[0].y / 3 } : l[8]; return l.map(q => ({ x: q.x - o.x + x, y: q.y - o.y + y })); };
  for (const how of ['pinch', 'fist', 'rest']) for (const mode of ['ilk', 'karisik']) {
    const g = new Game('shapes', 1280, 720, null, { mode }), track = { hs: size * .53 }, at = (pose, x, y, n) => { track.l = make(pose, x, y); for (let i = 0; i < n; i++) g.update(1 / 30, [track]); }, shut = how === 'rest' ? 'open' : how;
    g.update(1 / 30, []); const p = g.board.pieces[0], s = slotOf(g, p), a = { x: p.x, y: p.y }; at('open', a.x, a.y, 3); at(shut, a.x, a.y, how === 'rest' ? 30 : 8); assert.ok(g.carried(p), how + ' alınmadı ' + mode);
    // Yolda el yarım saniye kaybolur, parça düşmez.
    for (let i = 1; i <= 5; i++) at(shut, a.x + (s.x - a.x) * i / 12, a.y + (s.y - a.y) * i / 12, 2); for (let i = 0; i < 12; i++) g.update(1 / 30, []); if (mode === 'karisik') assert.ok(g.carried(p), how + ' düştü'); const back = { hs: track.hs }; Object.assign(track, back);
    for (let i = 6; i <= 12; i++) at(shut, a.x + (s.x - a.x) * i / 12, a.y + (s.y - a.y) * i / 12, 2); at(shut, s.x, s.y, 10); at('open', s.x, s.y, how === 'rest' ? 40 : 8); assert.ok(p.fixed, how + ' oturmadı ' + mode);
  }
  // Açık elin parçaların üstünden geçmesi hiçbir şeyi almaz.
  const g = new Game('shapes', 1280, 720, null, { mode: 'karisik' }), track = { hs: size * .53 }; g.update(1 / 30, []); for (let i = 0; i < 90; i++) { track.l = make('open', i * 14, g.board.pieces[0].y); g.update(1 / 30, [track]); } assert.equal(g.grips.size, 0);
});
test('şekil yerleştir: aynı ipten istenen alanlar çıkar, ekran dönünce ilerleme kalır', () => {
  for (const [W, H] of [[1280, 720], [720, 1280]]) {
    const s = shapesGame('alan', W, H), g = s.g;
    for (let round = 1; round <= 5; round++) { for (const goal of [...g.board.goals]) { const B = g.board, o = g.ropeSpot(), w = Array.from({ length: B.S - 1 }, (_, i) => i + 1).find(w => w * (B.S - w) === goal); assert.ok(w, `${B.S} ile ${goal} kurulamaz`); assert.notEqual(B.w * (B.S - B.w), goal, 'hazır gelmez'); s.step(60); drag(s, B.knob, { x: o.x + w * o.c, y: o.y - (B.S - w) * o.c }); assert.deepEqual(B.found.at(-1), [w, B.S - w]); } assert.ok(g.wonAt); s.step(300); assert.equal(g.round, round + 1); }
  }
  const s = shapesGame('karisik'), p = s.g.board.pieces[0]; drag(s, p, slotOf(s.g, p)); const t = s.g.turned(720, 1280); t.update(1 / 60, []); const q = t.board.pieces[0]; assert.ok(q.fixed); assert.ok(Math.hypot(q.x - slotOf(t, q).x, q.y - slotOf(t, q).y) < 1); assert.ok(t.board.pieces.every(p => p.x < 720));
});

test('şekil yerleştir: resimler tamamlanır, ekrana sığar, parçalar resme ve birbirine binmez', () => {
  for (const [W, H] of [[1280, 720], [844, 390], [390, 844], [768, 1024]]) { const s = shapesGame('resim', W, H), g = s.g;
    for (let round = 1; round <= SHAPE_PICTURES.length; round++) { const B = g.board, at = `${W}x${H} resim ${round}`; assert.ok(B.slots.every(o => o.x - o.r > -1 && o.x + o.r < W + 1 && o.y - o.r > H * .1 && o.y + o.r < H * .96), at + ' taştı');
      for (const [i, p] of B.pieces.entries()) { assert.ok(p.x - p.r > 0 && p.x + p.r < W && p.y + p.r < H * .9, at + ' tepsi'); for (const q of B.pieces.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > (p.r + q.r) * .93, at + ' üst üste'); for (const o of B.slots) assert.ok(Math.hypot(p.x - o.x, p.y - o.y) > (p.r + o.r) * .85, at + ' resmin üstünde'); }
      for (const p of B.pieces) { drag(s, p, slotOf(g, p)); assert.ok(p.fixed, `${at} ${p.s}`); } assert.ok(g.wonAt); s.step(250); assert.equal(g.round, round + 1, at); } }
});
test('şekil yerleştir: boya göre sürümünde küçük parça büyük yuvaya oturmaz', () => { const s = shapesGame('boy'), g = s.g, [p, q] = g.board.pieces; assert.equal(p.s, q.s); drag(s, p, slotOf(g, q)); s.step(60); assert.ok(!p.fixed); drag(s, p, slotOf(g, p)); assert.ok(p.fixed); });
test('şekil yerleştir: eski iPhone\'da olmayan toSorted kullanılmaz, her şeklin adı vardır', () => { assert.ok(!/toSorted/.test(readFileSync(new URL('../src/engine/shapes.js', import.meta.url), 'utf8'))); assert.equal(ORGAN_T.shapeNames.length, Object.keys(FORMS).length); assert.equal(ORGAN_T.shapeNames[Object.keys(FORMS).indexOf('yıldız')], 'Yıldız'); });

// Slime: ölçüler akışkanın kendi birimindedir.
const slime = (mode, W = 1280, H = 720, touch = false) => { const g = new Game('slime', W, H, null, { mode, touch }); g.update(1 / 30, []); return g; }, mid = (g, a) => g.fluid[a].reduce((s, v) => s + v, 0) / g.fluid.n;
test('slime: her sürümde tepsiye iner, dağılmaz, dışarı taşmaz', () => {
  for (const mode of ['sunen', 'akiskan', 'ziplayan']) for (const [W, H] of [[1280, 720], [640, 1280]]) {
    const g = run(slime(mode, W, H), 6, []), f = g.fluid; for (let i = 0; i < f.n; i++) assert.ok(f.x[i] > 0 && f.x[i] < f.w && f.y[i] > 0 && f.y[i] < f.h, `${mode} ${W}`);
    // Akışkan slime tepsiye düşünce bazen iki birikintiye ayrılır (yaklaşık elli denemede bir), bu doğaldır. Damlalara dağılması hatadır.
    const pools = [...f.count].filter(c => c >= 20).sort((p, q) => q - p).slice(0, mode === 'akiskan' ? 3 : 1), whole = pools.reduce((p, q) => p + q, 0); assert.ok(whole > f.n * .9, `${mode} ${W}: topaklar ${pools}`); assert.ok(mid(g, 'y') > f.h * .6); assert.equal(g.score, 0); assert.ok(!g.over);
  }
});
test('slime: açık elin üstünden bir anda değil, yavaş yavaş akar', () => {
  const g = slime('sunen'), h = hand(640, 440, 280), under = () => g.fluid.y.filter(y => y * g.unit > 470).length / g.fluid.n; run(g, 2, [h]); const a = under(); run(g, 6, [h]); const b = under(); assert.ok(a < .5, `2 sn: ${a}`); assert.ok(b > .75, `8 sn: ${b}`);
});
const fist = (x, y) => ({ l: Array.from({ length: 21 }, (_, i) => ({ x: x + (i % 5 - 2) * 20, y: i ? y - 40 - (i % 4) * 8 : y + 60 })), hs: 100 });
test('slime: yumruk toplar ve kaldırır, savrulup açılınca uçar', () => {
  const g = run(slime('sunen'), 3, []), h = fist(640, 560), put = (x, y) => { h.l = fist(x, y).l; g.update(1 / 30, [h]); }; for (let i = 0; i < 15; i++) put(640, 560); const n = g.fluid.held.filter(q => q >= 0).length; assert.ok(n > 150, `tutulan ${n}`);
  for (let i = 0; i <= 20; i++) put(640, 560 - i * 15); for (let i = 0; i < 10; i++) put(640, 260); assert.ok(g.fluid.y.filter(y => y * g.unit < 420).length > 150, 'kalktı');
  for (let i = 1; i <= 6; i++) put(640 + i * 45, 260); const x = mid(g, 'x'); h.l = handAt('open', 955, 400, 200); g.update(1 / 30, [h]); assert.equal(g.fluid.held.filter(q => q >= 0).length, 0); run(g, .4, []); assert.ok(mid(g, 'x') > x + 1.5, 'uçtu');
});
test('slime: iki elle çekilince uzar, arada bağ kalır', () => {
  const g = run(slime('sunen'), 3, []), a = fist(580, 540), b = fist(700, 540), put = (d, y) => { a.l = fist(640 - d, y).l; b.l = fist(640 + d, y).l; g.update(1 / 30, [a, b]); }; for (let i = 0; i < 12; i++) put(60, 540); for (let i = 0; i <= 45; i++) put(60 + i * 3, 540 - i * 3);
  const f = g.fluid; assert.ok(Math.max(...f.x) - Math.min(...f.x) > 330 / g.unit); assert.ok(Math.max(...f.count) > f.n * .8, 'kopmadı');
});
test('slime: kamerasız oynarken basılan yer tutar, taşır', () => { const g = run(slime('sunen', 640, 1280, true), 8, []), t = new Touch(), y0 = mid(g, 'y'); t.press(1, 320, g.floor - 40); for (let i = 0; i < 40; i++) { t.move(1, 320, g.floor - 40 - i * 12); g.update(1 / 30, t.hands(g, 1 / 30)); } assert.ok(mid(g, 'y') < y0 - 1.5, `${y0} ${mid(g, 'y')}`); });
// Kamerasız çalgılar: çalınan sesler burada sayılır.
const band = (id, pick, W, H) => { const heard = [], kit = []; const sound = { drum: (n, v, k, wait) => kit.push(n), breath: () => ({ set: m => { if (m != null && heard.at(-1) !== m) heard.push(m); if (m == null) heard.push(null); }, end() {} }), wire: (k, m) => heard.push(m), fx() {}, note() {} }; const g = new Game(id, W, H, sound, { touch: true, ...pick }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); heard.length = 0; return { g, t, step, heard, kit, notes: () => heard.filter(m => m != null) }; };
test('kamerasız çalgılar: her tuş ayrı ses verir, tuşlar ekrana sığar ve üst üste binmez', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [1280, 640]]) for (const id of ['sax', 'trumpet', 'guitar', 'violin']) for (const { id: kind } of GAMES.find(g => g.id === id).kinds) for (const { id: mode, song } of GAMES.find(g => g.id === id).modes) {
    const s = band(id, { kind, mode }, W, H), keys = s.g.touchKeys(), where = `${id} ${kind} ${mode} ${W}x${H}`;
    keys.forEach((k, i) => { assert.ok(k.x - k.r >= 0 && k.x + k.r <= W && k.y - k.r >= 0 && k.y + k.r <= H, where + ' tuş taştı'); keys.slice(i + 1).forEach(q => assert.ok(Math.hypot(k.x - q.x, k.y - q.y) >= k.r + q.r, where + ' tuşlar üst üste')); });
    if (id === 'guitar') { const { x, y } = s.g.held.B; assert.ok(x > 0 && x < W); s.t.press(9, x, y); s.t.release(9); s.step(3); assert.ok(s.notes().length > 0, where + ' tele dokununca ses yok'); if (!song) assert.ok(keys[0].y - keys[0].r > y + 2 * s.g.held.size / 9.5, where); continue; }
    const got = new Set(); for (const k of keys) { s.heard.length = 0; s.t.press(1, k.x, k.y); s.step(20); s.t.release(1); s.step(40); assert.ok(s.notes().length, where + ' tuş sessiz'); assert.equal(s.heard.at(-1), null, where + ' bırakınca susmadı'); got.add(s.notes().at(-1)); }
    if (!song) assert.equal(got.size, keys.length, where + ' tuşlar aynı sesi verdi');
  }
});
test('kamerasız çalgılar: ezgide her basış sıradaki notadır, gitarda telin üstünden geçiş bir kez sayılır', () => {
  for (const id of ['sax', 'trumpet', 'violin']) { const s = band(id, { mode: 'nese' }, 1280, 720), [k] = s.g.touchKeys(); for (let i = 0; i < 5; i++) { s.t.press(1, k.x, k.y); s.step(12); s.t.release(1); s.step(20); } assert.equal(s.g.tune.i, 5, id); }
  const s = band('guitar', { mode: 'nese' }, 1280, 720), { x, y } = s.g.held.B; s.t.press(1, x, y - 200); s.step(2); for (let i = 1; i <= 20; i++) { s.t.move(1, x, y - 200 + i * 20); s.step(1); } assert.equal(s.g.tune.i, 1);
  const q = band('guitar', { mode: 'tek' }, 1280, 720); q.t.press(1, x, y - 200); q.step(2); for (let i = 1; i <= 20; i++) { q.t.move(1, x, y - 200 + i * 20); q.step(1); } assert.deepEqual(q.heard, [48, 52, 55, 60, 64, 67], 'altı tel birer kez');
});
test('kamerasız çalgılar: sayı tuşu basılı kaldıkça ses sürer', () => { const s = band('sax', { mode: 'serbest' }, 1280, 720); s.t.key('2', true, s.g); s.step(30); assert.deepEqual(s.heard, [74]); s.t.key('2', false, s.g); s.step(2); assert.equal(s.heard.at(-1), null); });
test('kamerasız: poz verde elleri ve ayakları sürükleyen puan alır, dokunmayan alamaz', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) {
    const s = play('pose', W, H), g = s.g; for (let n = 0; n < 12 && !g.over; n++) {
      for (let i = 0; i < 90 && !g.want; i++) s.step(1); if (!g.want) break; const goal = bodyAt(g.want, W / 2, H * .9 - s.t.S * .585, s.t.S);
      for (const j of [19, 20, 27, 28]) { const from = g.body.p[j], to = goal[j]; s.t.press(1, from.x, from.y); s.step(1); for (let i = 1; i <= 8; i++) { s.t.move(1, from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); s.step(1); } s.t.release(1); s.step(1); }
      s.step(60);
    } assert.ok(g.score >= 20, `${W}x${H} puan ${g.score}, can ${g.lives}`);
    const idle = play('pose', W, H); idle.step(60 * 60); assert.ok(idle.g.over && idle.g.score < 5, 'dokunmadan puan ' + idle.g.score);
  }
});

// ---- yakala
const catcher = (mode, W = 1280, H = 720, touch = false) => { const g = new Game('catch', W, H, null, { mode, touch }); g.wait = 0; g.met = true; g.next = 99; return g; };
test('meyve yakala: dik ekranda parça göstergelerin altında belirir, geniş ekranda yukarıdan düşer', () => {
  for (const [W, H, dik] of [[592, 1280, true], [720, 1280, true], [1280, 720, false], [960, 1280, true]]) for (const touch of [true, false]) {
    const g = catcher('klasik', W, H, touch); for (let k = 0; k < 40; k++) { g.items = []; g.catch_ ||= g.catchStart(); g.catchSpawn(g.catchRules(), 1); const i = g.items[0]; if (dik) assert.ok(i.y - i.r >= g.U * .369, `${W}x${H}`); else assert.ok(i.y < 0); }
    if (dik) { const i = g.items[0], y = i.y; g.clock = i.born; assert.equal(g.catchGrow(i), 0); g.clock += .4; assert.equal(g.catchGrow(i), 1); g.next = 99; g.catch(1 / 30, []); assert.ok(i.y > y); }
  }
});
const palm = (x, y, more) => ({ hs: 90, l: Array.from({ length: 21 }, () => ({ x, y })), ...more });
const dropFruit = (g, kind, x, y = 400) => { const i = { own: true, kind, r: 50, x, y, vy: 0, a: 0, spin: 0 }; g.items.push(i); return i; };
test('yakala: meyve, yıldız ve bomba; kaybolan el ve düğmelerin altı sayılmaz', () => {
  const g = catcher('klasik'), far = palm(100, 600); g.update(1 / 60, [far]); dropFruit(g, 'elma', 700); g.update(1 / 60, [palm(700, 400, { lost: true })]); assert.equal(g.score, 0); g.update(1 / 60, [palm(700, 400)]); assert.equal(g.score, 1); assert.equal(g.catch_.fly.length, 1);
  dropFruit(g, 'yıldız', 700); g.update(1 / 60, [palm(700, 400)]); assert.equal(g.score, 6); dropFruit(g, 'bomba', 700); g.update(1 / 60, [palm(700, 400)]); assert.equal(g.score, 1); for (let i = 0; i < 60; i++) g.update(1 / 60, [far]); assert.equal(g.catch_.pile.length, 2);
  const p = catcher('klasik', 390, 844); p.update(1 / 60, [palm(20, 700)]); dropFruit(p, 'elma', 330, 20); p.update(1 / 60, [palm(330, 20)]); assert.equal(p.score, 0, 'düğmelerin altında yakalanmamalı');
});
test('yakala: mıknatıs meyveyi çeker bombayı çekmez, buz yavaşlatır, ikisi de beş saniye sürer', () => {
  const g = catcher('klasik'), hand = palm(700, 400); g.update(1 / 60, [hand]); dropFruit(g, 'mıknatıs', 700); g.update(1 / 60, [hand]); assert.equal(g.catch_.power, 'mıknatıs'); const apple = dropFruit(g, 'elma', 950), bomb = dropFruit(g, 'bomba', 450); for (let i = 0; i < 30; i++) g.update(1 / 60, [hand]); assert.ok(apple.dead); assert.equal(g.score, 1); assert.equal(bomb.x, 450);
  for (let i = 0; i < 300; i++) g.update(1 / 60, [hand]); const late = dropFruit(g, 'elma', 950); g.update(1 / 60, [hand]); assert.equal(late.x, 950);
  const run = kind => { const f = catcher('klasik'); f.update(1 / 60, [hand]); if (kind) { dropFruit(f, kind, 700); f.update(1 / 60, [hand]); } const i = dropFruit(f, 'elma', 200, 100); i.vy = 100; for (let n = 0; n < 60; n++) f.update(1 / 60, [hand]); return i.y - 100; }; assert.ok(run('buz') < run() * .5);
});
test('yakala: listede yalnızca istenen meyve sayılır, liste bitince uzar', () => {
  let last = ''; for (let n = 0; n < 200; n++) { const l = fruitList(n % 8, last), k = l.map(i => i.kind); assert.equal(new Set(k).size, k.length); assert.ok(l.every(i => i.need > 0)); assert.equal(l.reduce((s, i) => s + i.need, 0), [3, 4, 5, 6, 7][Math.min(n % 8, 4)]); assert.notEqual(k.toSorted().join(), last); last = k.sort().join(); }
  for (const touch of [false, true]) {
    const g = catcher('liste', 1280, 720, touch), away = [palm(100, 600)]; g.update(1 / 60, away); const Q = g.catch_, hit = (kind, n = 0) => { dropFruit(g, kind, 700); g.update(1 / 60, [palm(700, 400, { tap: true })]); g.items = []; for (let i = 0; i < 80 + n; i++) g.update(1 / 60, away); }; for (let i = 0; i < 80; i++) g.update(1 / 60, away);
    Q.list = [{ kind: 'elma', need: 2, got: 0 }, { kind: 'limon', need: 1, got: 0 }]; hit('elma'); assert.equal(g.score, 1); hit('erik'); assert.equal(g.lives, 2); assert.equal(g.score, 1); hit('elma'); assert.equal(g.lives, 2); hit('elma'); assert.equal(g.lives, 1, 'tamamlanan meyve artık istenmez');
    hit('limon', 60); assert.equal(Q.round, 1); assert.equal(g.score, 3 + 5); assert.equal(g.lives, 1); const all = Q.list.map(l => l.kind), no = ['elma', 'portakal', 'karpuz', 'limon', 'erik'].find(k => !all.includes(k)); hit(no); assert.ok(g.over);
  }
  // Duran ele kendiliğinden düşen yanlış meyve can götürmez; istenenle birlikte değilen de.
  const g = catcher('liste'), still = palm(700, 400); for (let i = 0; i < 80; i++) g.update(1 / 60, [still]); g.catch_.list = [{ kind: 'elma', need: 2, got: 0 }]; dropFruit(g, 'erik', 700); g.update(1 / 60, [still]); assert.equal(g.lives, 3); dropFruit(g, 'elma', 720); g.update(1 / 60, [palm(706, 400)]); assert.equal(g.lives, 3); assert.equal(g.score, 1);
});
test('yakala: sürümler bütün ekranlarda oynanır; sakinde bomba düşmez, eski rekor klasikte kalır', () => {
  const store = new Map([['rekor-catch', '37']]), old = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  try { const g = catcher('klasik'); g.update(1 / 60, [palm(9, 9)]); assert.equal(g.best, 37); const s = catcher('sakin'); s.update(1 / 60, [palm(9, 9)]); assert.equal(s.best, 0); } finally { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: old }); }
  for (const mode of ['klasik', 'liste', 'sakin']) for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) {
    const g = catcher(mode, W, H), seen = new Set(); g.next = 0; const P = (g.update(1 / 60, [palm(W / 2, H)]), g.catchPlace()); assert.ok(P.bx + P.bs * .55 < W * .5 && P.by < H);
    let hx = W / 2, hy = H / 2; for (let i = 0; i < 60 * 58 && !g.over; i++) { const ok = i => i.kind !== 'bomba' && i.y > H * .3 && (!g.catch_.list || g.catch_.list.some(l => l.kind === i.kind && l.got < l.need)), t = g.items.filter(ok).sort((a, b) => b.y - a.y)[0]; if (t) { const d = Math.hypot(t.x - hx, t.y - hy) || 1, v = Math.min(d, g.U * 1.2 / 60); hx += (t.x - hx) / d * v; hy += (t.y - hy) / d * v; } g.items.forEach(i => { seen.add(i.kind); assert.ok(i.x > i.r && i.x < W - i.r || g.catch_.power === 'mıknatıs'); }); g.update(1 / 60, [{ ...palm(hx, hy), hs: g.U * .13 }]); }
    if (process.env.SCORES) console.log(mode, W, g.score, g.lives, g.t | 0); assert.ok(g.score >= 10, `${mode} ${W} ${g.score}`); assert.equal(seen.has('bomba'), mode === 'klasik'); if (mode === 'klasik') assert.ok(seen.has('mıknatıs') && seen.has('buz'));
  }
});
test('yakala: yeni sürümlerin yazısı on dilde var', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(t.play.catchGifts).size, 2, l); assert.ok(t.play.catchList && t.play.catchCalm); assert.deepEqual(Object.keys(t.play.versions.catch), Object.keys(CATCHING).sort((a, b) => ['klasik', 'liste', 'sakin'].indexOf(a) - ['klasik', 'liste', 'sakin'].indexOf(b))); assert.equal(t.games.catch.tips.length, 6); }
});

// ---- keman
const fiddle = mode => { const s = band('violin', { mode }, 1280, 720); s.play = (k, wait = 40) => { const q = s.g.touchKeys()[k]; s.t.press(1, q.x, q.y); s.step(14); const m = s.g.playing; s.t.release(1); s.step(wait); return m; }; return s; };
const fiddler = mode => { const s = sound(), g = new Game('violin', 1280, 720, s, { mode }), a = {}, b = {}; let x = 860; const put = (n, dx, lost) => { x += dx; Object.assign(a, curled(420, 400, 200, [1, 2, 3, 4].map(i => i === n ? .8 : 0))); Object.assign(b, curled(x, 520, 200)); b.lost = lost; return [a, b]; }; run(g, 1.5, () => put(0, 0)); s.log.length = 0; return { g, s, put }; };
test('keman: ilk yay da nota çalar, her yön değişimi ve yeniden başlama birer notadır', () => {
  const { g, put } = fiddler('nese'); run(g, .5, () => put(0, 9)); assert.equal(g.tune.i, 1); run(g, .5, () => put(0, -9)); assert.equal(g.tune.i, 2); run(g, 1, () => put(0, 0)); run(g, .5, () => put(0, -9)); assert.equal(g.tune.i, 3, 'aynı yöne yeniden başlamak');
  const s = band('violin', { mode: 'nese' }, 1280, 720), { x, y } = s.g.held.A; for (let n = 1; n < 4; n++) { s.t.press(1, x, y); s.step(1); for (let i = 1; i <= 25; i++) { s.t.move(1, x + i * 5, y + i * 6); s.step(1); } s.t.release(1); s.step(40); assert.equal(s.g.tune.i, n, 'parmakla yay'); }
});
test('keman: kaybolan elin geri sıçraması ses vermez', () => {
  const { g, s, put } = fiddler('neseli'); run(g, .1, () => put(0, 0, true)); let first = true; run(g, .3, () => { const d = first ? 260 : 0; first = false; return put(0, d); }); assert.ok(!s.log.some(m => m != null));
});
test('keman: ezgiler boş tel ve dört parmağa sığar, sırayla öğrenilir', () => {
  for (let song = 0; song < BOW_SONGS.length; song++) { const { g } = fiddle('ogren'); assert.ok(g.windList({ song }).every(n => BOW_NOTES.includes(n.m)), BOW_SONGS[song]); }
  const s = fiddle('ogren'), L = s.g.windList(); s.play((s.g.windWant() + 1) % 5); assert.equal(s.g.wind_.i, 0); for (const n of L) assert.equal(s.play(s.g.windWant()), n.m + 7); assert.equal(s.g.wind_.song, 1); assert.equal(s.g.wind_.i, 0);
});
test('keman: kamerada parmak ve yay ezgiyi ilerletir, yayı hiç durdurmayan da sonraki ezgiye geçer', () => {
  const { g, put } = fiddler('ogren'), Q = g.windState(); let t = 0; const bow = (d, s, n) => run(g, s, () => { t += 1 / 30; return put(n ?? g.windWant(), Math.sin(t * 6) * 14); }); bow(0, 6); assert.ok(Q.i > 5, String(Q.i)); assert.equal(Q.wrong < 3, true); const seen = new Set(); for (let i = 0; i < 70; i++) { bow(0, 1); seen.add(Q.song); } assert.equal(seen.size, BOW_SONGS.length, 'bütün ezgiler sırayla gelir');
});
test('keman: yankı tekrar edilince uzar', () => {
  const s = fiddle('yanki'), Q = s.g.windState(); for (let n = 2; n < 6; n++) { for (let i = 0; i < 60 && Q.phase !== 'play'; i++) s.step(15); assert.equal(Q.phase, 'play'); assert.equal(Q.line.length, n); for (const k of [...Q.line]) s.play(k, 8); assert.equal(Q.best, n); }
});
test('keman: grupta eşlik sürer; yatay telefonda şerit düğmelerin altına girmez; yazılar on dilde', async () => {
  const s = fiddle('grup'); s.step(300); assert.ok(s.kit.length > 12); const { g } = band('violin', { mode: 'ogren' }, 844, 390), w = Math.min(g.W * .62, g.U * .95); assert.ok(g.windMid(w) + w / 2 <= g.W - g.U * .79);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; for (const { id, song, how } of GAMES.find(g => g.id === 'violin').modes) if (!song) { assert.ok(t.play.versions.violin[id], l + id); if (how) assert.ok(t.play[how], l + how); } assert.equal(t.games.violin.tips.length, 6); }
});

// ---- gitar
const strummer = (mode, kind) => { const s = band('guitar', { mode, kind }, 1280, 720); s.play = (k, wait = 20) => { const q = s.g.touchKeys()[k]; s.t.press(1, q.x, q.y); s.step(2); s.t.release(1); s.step(wait); }; return s; };
test('gitar: ezgiler yalnızca saptaki beş akorla çalınır, bölümlerde nota kaybolmaz', () => {
  for (const id of STRUM_SONGS) { const L = slots(id); assert.ok(L.every(s => s.k >= 0 && s.k < 5), id); assert.deepEqual(L.flatMap(s => s.notes.map(n => n.m)), SONGS[id].notes.filter(n => n.m != null).map(n => n.m), id); }
});
test('ezgiler: her ölçünün akoru var, When the Saints akorları ezgiyle aynı yerde', () => {
  for (const s of Object.values(SONGS)) assert.equal(s.acc.length, Math.ceil(s.end / s.bar), s.id); assert.deepEqual([6, 7, 11, 12, 14].map(i => SONGS.saints.acc[i]), ['C', 'G', 'F', 'F', 'G']);
});
test('gitar: akorla şarkı doğru akorla ilerler; yanlış ve erken vuruş atlatmaz', () => {
  const s = strummer('ogren'), Q = s.g.windState(), L = s.g.strumList(); const first = L[0].k; s.play((first + 2) % 5); assert.equal(Q.i, 0); assert.ok(s.heard.length > 3, 'yanlış akor da duyulur'); s.play(first, 1); assert.equal(Q.i, 1); assert.equal(s.g.strumWant(), null); s.play(L[1].k, 1); assert.equal(Q.i, 1);
  for (let n = 0; n < 400 && !Q.next; n++) { s.step(10); const k = s.g.strumWant(); if (k != null) s.play(k, 1); } assert.ok(Q.next); s.step(300); assert.equal(Q.song, 1); assert.equal(Q.i, 0);
});
test('gitar: yankıda robotun akorları tekrar edilir ve uzar, yanlışta yeniden çalınır', () => {
  const s = strummer('yanki'), Q = s.g.windState(), turn = () => { for (let n = 0; n < 60 && Q.phase !== 'play'; n++) s.step(15); assert.equal(Q.phase, 'play'); };
  for (let n = 2; n < 6; n++) { turn(); assert.equal(Q.line.length, n); assert.ok(Q.line.every(k => k < 5)); for (const k of [...Q.line]) s.play(k, 4); assert.equal(Q.best, n); }
  turn(); s.play((Q.line[0] + 1) % 5, 4); assert.equal(Q.miss, 1); turn(); assert.equal(s.g.strumWant(), Q.line[0]);
});
test('gitar: grup çalınan akoru izler', () => {
  const s = strummer('grup'); s.step(120); assert.ok(s.kit.length > 5); assert.equal(s.g.windState().band, null); s.play(2, 1); assert.equal(s.g.windState().band, 2); s.play(3, 1); assert.equal(s.g.windState().band, 3);
});
test('gitar: tele dokunup yavaşça kaydırmak tek vuruştur; tellerden çıkıp dönmek yenisidir', () => {
  const s = band('guitar', { mode: 'nese' }, 1280, 720), { x, y } = s.g.held.B, k = s.g.held.size / 9.5; s.t.press(1, x, y - k * 3); s.step(2); for (let i = 1; i <= 60; i++) { s.t.move(1, x, y - k * 3 + i * k * .1); s.step(1); } assert.equal(s.g.tune.i, 1);
  for (let i = 1; i <= 20; i++) { s.t.move(1, x, y + k * 3 + i * k * .15); s.step(1); } for (let i = 1; i <= 40; i++) { s.t.move(1, x, y + k * 6 - i * k * .3); s.step(1); } assert.equal(s.g.tune.i, 2);
});
test('gitar: tek tek çalarken teller geçiş sırasıyla duyulur; aynı telin eski sesi susar', () => {
  const s = band('guitar', { mode: 'tek' }, 1280, 720), { x, y } = s.g.held.B, k = s.g.held.size / 9.5; s.t.press(1, x, y + k * 5); s.step(2); s.t.move(1, x, y - k * 5); s.step(1); assert.deepEqual(s.heard, [67, 64, 60, 55, 52, 48]);
  const keys = []; s.g.sound.wire = (k, m, v, w, string) => keys.push(string); s.g.zone = 1; s.g.strike([1, 2, 3], .5, -1); assert.deepEqual(keys, [2, 1, 0]);
});
test('gitar: kaybolan elin geri sıçraması tele vurmaz, elle vuruş çalar', () => {
  const s = sound(), g = new Game('guitar', 1280, 720, s, { mode: 'serbest' }), a = {}, b = {}, put = (y, lost) => { Object.assign(a, curled(400, 420, 200)); Object.assign(b, curled(900, y, 200)); b.lost = lost; return [a, b]; };
  run(g, 1.5, () => put(300, false)); s.log.length = 0; run(g, .1, () => put(300, true)); run(g, .02, () => put(560, false)); run(g, .3, () => put(560, false)); assert.equal(s.log.length, 0); let y = 560; run(g, .2, () => put(y -= 30, false)); assert.ok(s.log.length > 3);
});
test('gitar: yatay telefonda ezgi şeridi düğmelerin altına girmez; yazılar on dilde', async () => {
  const s = band('guitar', { mode: 'ogren' }, 844, 390), { W, U } = s.g, w = Math.min(W * .62, U * .95); assert.ok(s.g.windMid(w) + w / 2 <= W - U * .79);
  for (const kind of ['akustik', 'elektro', 'baglama', 'ukulele']) { const q = band('guitar', { mode: 'ogren', kind }, 844, 390).g, k = q.held.size / 9.5; assert.ok(q.held.B.y - k * (kind === 'ukulele' ? 6 : 8.4) > 390 * .28, kind); }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; for (const { id, song, how } of GAMES.find(g => g.id === 'guitar').modes) if (!song) { assert.ok(t.play.versions.guitar[id], l + id); if (how) assert.ok(t.play[how], l + how); } assert.equal(t.games.guitar.tips.length, 6); }
});

// ---- trompet
const VLESS = [0, 0, 0, 0], valve = (...on) => [0, 1, 2, 3].map(i => on.includes(i) ? .8 : 0), blowHands = (a, b = VLESS) => pressHands(a, b, 'x'), bugle = (mode, s = sound()) => { const g = new Game('trumpet', 1280, 720, s, { mode }); run(g, 1, () => blowHands(VLESS)); s.log.length = 0; return { g, s, press: (k, d = .4) => { run(g, d, () => blowHands(valve(...[0, 1, 2].filter(i => VALVES[k] & 1 << i)))); const m = g.playing; run(g, .4, () => blowHands(VLESS)); return m; } }; };
test('trompet: iki pistona birden basınca aradaki nota duyulmaz; dönen el kendiliğinden çalmaz', () => {
  const { g, s } = bugle('serbest'); let n = 0; run(g, .5, () => { n++; return blowHands(n > 2 ? valve(0, 1) : valve(0)); }); assert.deepEqual([...new Set(s.log.filter(m => m != null))], [65]);
  const q = bugle('saints').g; run(q, .4, []); const a = {}, b = {}, put = k => { Object.assign(a, curled(380, 420, 220, k, .4)); Object.assign(b, curled(860, 460, 220, VLESS, -.3)); return [a, b]; }; run(q, .6, () => put([1, 1, 1, 0])); assert.equal(q.playing, null); assert.equal(q.tune?.i ?? 0, 0); run(q, .5, () => put(VLESS)); run(q, .4, () => put(valve(0))); assert.equal(q.tune.i, 1);
});
test('trompet: yedi birleşim yedi nota verir, gerçek pistonlarda yumruk üfler', () => {
  const t = bugle('serbest'); assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(k => t.press(k)), HORN.slice(0, 7)); const { g } = bugle('gercek'), fist = [.8, .8, .8, .8]; run(g, .5, () => blowHands(VLESS, fist)); assert.equal(g.playing, 67); run(g, .5, () => blowHands(valve(1), fist)); assert.equal(g.playing, 66); run(g, .5, () => blowHands(valve(0, 1), fist)); assert.equal(g.playing, 64); run(g, .5, () => blowHands(valve(0), VLESS)); assert.equal(g.playing, null);
});
test('trompet: renkli pistonlarda ezgi doğru birleşimle ilerler, parmakları sırayla kaldırmak nota sayılmaz', () => {
  for (const id of HORN_LEARN) assert.ok(SONGS[id].notes.every(n => n.m == null || HORN.slice(0, 7).includes(n.m)), id);
  const { g, press } = bugle('ogren'), list = g.windList(); for (let i = 0; i < 8; i++) { const k = g.windWant(); assert.equal(press(k), list[i].m); assert.equal(g.wind_.i, i + 1); assert.equal(g.wind_.wrong, 0); }
  run(g, .4, () => blowHands(valve(0, 2))); const { i, wrong } = g.wind_; run(g, .4, () => blowHands(valve(0))); run(g, .3, () => blowHands(VLESS)); assert.equal(g.wind_.i, i); assert.equal(g.wind_.wrong, wrong);
  const t = band('trumpet', { mode: 'ogren' }, 1280, 720), all = t.g.windList(); for (const n of all) { t.heard.length = 0; const q = t.g.touchKeys()[t.g.windWant()]; t.t.press(1, q.x, q.y); t.step(12); assert.equal(t.g.playing, n.m); t.t.release(1); t.step(12); } assert.equal(t.g.wind_.song, 1);
});
test('trompet: yankı kamerayla da tekrar edilir ve uzar', () => {
  const { g, press } = bugle('yanki'), turn = () => { for (let n = 0; n < 40 && g.wind_.phase !== 'play'; n++) run(g, .25, () => blowHands(VLESS)); assert.equal(g.wind_.phase, 'play'); };
  for (let n = 2; n < 6; n++) { turn(); assert.equal(g.wind_.line.length, n); for (const k of [...g.wind_.line]) assert.equal(press(k, .35), HORN[k]); assert.equal(g.wind_.best, n); }
});
test('trompet: dik ekranda tuşlar trompetin üstüne binmez', () => {
  for (const [w, h] of [[768, 1024], [390, 844], [900, 1200]]) for (const mode of ['serbest', 'gercek', 'saints']) { const { g, step } = band('trumpet', { mode }, w, h); step(2); const { size, A } = g.held, k = size / 9.5, y = A.y + k * 4.6, key = g.touchKeys()[0]; assert.ok(k > 0 && y + k * 6 < key.y - key.r, `${w} ${mode}`); }
});
test('trompet: grupla çalarken notalar beş sesli diziden, tuşlar sürüm düğmesinin altında değil; yazılar on dilde', async () => {
  const s = band('trumpet', { mode: 'grup' }, 844, 390); s.step(480); assert.ok(s.kit.length > 24); assert.deepEqual(s.kit.slice(0, 4), ['kick', 'snare', 'hat', 'snare']); assert.ok(s.g.windNotes().every(m => [0, 2, 4, 7, 9].includes(m % 12))); for (const id of ['sax', 'trumpet']) assert.ok(band(id, { mode: 'serbest' }, 844, 390).g.touchKeys().every(k => k.y - k.r > 390 * .29), id);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.ok(t.play.hornLearn); for (const { id, song } of GAMES.find(g => g.id === 'trumpet').modes) if (!song) assert.ok(t.play.versions.trumpet[id], l + id); assert.equal(t.games.trumpet.tips.length, 6); }
});

// ---- saksafon
const saxo = (mode, W = 1280, H = 720) => { const s = band('sax', { mode }, W, H), press = (k, on = 12, off = 12) => { const q = s.g.touchKeys()[k]; s.t.press(1, q.x, q.y); s.step(on); s.t.release(1); s.step(off); }; return { ...s, press, Q: () => s.g.wind_ }; };
const FLAT = [0, 0, 0, 0];
test('saksafon: gerçek düzende birkaç parmak birlikte inerken aradaki notalar duyulmaz', () => {
  const s = sound(), g = new Game('sax', 1280, 720, s, { mode: 'gercek' }); run(g, 1, () => pressHands(FLAT, FLAT)); s.log.length = 0; let n = 0;
  run(g, .6, () => { n++; return pressHands([.8, n > 1 ? .8 : 0, n > 2 ? .8 : 0, 0], FLAT); }); assert.deepEqual([...new Set(s.log.filter(m => m != null))], [67]);
});
test('saksafon: kaybolup kapalı parmakla dönen el nota çalmaz, açıp kapayınca çalar', () => {
  const g = new Game('sax', 1280, 720, sound(), { mode: 'nese' }); run(g, 1, () => pressHands(FLAT, FLAT)); assert.equal(g.tune?.i ?? 0, 0); run(g, .4, []);
  const a = {}, b = {}, put = k => { Object.assign(a, curled(500, 260, 220, [k, k, k, 0], 1.5)); Object.assign(b, curled(780, 500, 220, FLAT, -1.5)); return [a, b]; }; run(g, .6, () => put(1)); assert.equal(g.playing, null); assert.equal(g.tune?.i ?? 0, 0); run(g, .5, () => put(0)); run(g, .4, () => put(1)); assert.ok(g.tune.i >= 1); assert.ok(g.playing != null);
});
test('saksafon: renkli tuşlarda yalnızca doğru tuş ilerletir, ezgi bitince sıradaki gelir', () => {
  for (const [id, notes] of SAX_LEARN) { const all = SONGS[id].notes.filter(n => n.m != null); assert.ok(all.every(n => notes.includes(n.m)), id); assert.deepEqual([...notes].sort((a, b) => b - a), notes); assert.equal(notes.length, 6); }
  const s = saxo('ogren'); let want = s.g.windWant(); s.press((want + 1) % 6); assert.equal(s.Q().i, 0); for (let n = 0; n < 5; n++) s.press((want + 1) % 6); assert.equal(s.Q().i, 0);
  const all = SONGS[SAX_LEARN[0][0]].notes.filter(n => n.m != null); for (const n of all) { s.heard.length = 0; s.press(s.g.windWant()); assert.ok(s.notes().includes(n.m)); } assert.equal(s.Q().song, 1); assert.equal(s.Q().i, 0); assert.equal(s.g.over, false);
  const g = new Game('sax', 1280, 720, sound(), { mode: 'ogren' }); run(g, 1, () => pressHands(FLAT, FLAT)); assert.equal(g.windWant(), 5); for (let i = 0; i <= SAX_HELP; i++) { run(g, .4, () => pressHands([.8, 0, 0, 0], FLAT)); if (i === SAX_HELP) assert.equal(g.playing, 60); run(g, .4, () => pressHands(FLAT, FLAT)); } assert.equal(g.wind_.i, 1);
});
test('saksafon: yankıda robot çalar, doğru tekrar ezgiyi uzatır, yanlış tekrar baştan dinletir', () => {
  for (let round = 0; round < 5; round++) {
    const s = saxo('yanki'), Q = s.Q, turn = () => { for (let n = 0; n < 900 && Q().phase !== 'play'; n++) s.step(1); assert.equal(Q().phase, 'play'); }; s.step(1); turn(); assert.equal(Q().line.length, 2); const told = s.notes(); assert.deepEqual(told, Q().line.map(k => s.g.windNotes()[k]));
    for (let n = 3; n <= SAX_LONGEST; n++) { for (const k of [...Q().line]) s.press(k); assert.equal(Q().line.length, n); assert.equal(Q().best, n - 1); turn(); } assert.ok(Q().line.every((k, i, l) => k !== l[i - 1] && k >= 0 && k < 6)); for (const k of [...Q().line]) s.press(k); assert.equal(Q().line.length, 2); assert.equal(Q().best, SAX_LONGEST); turn();
    const line = [...Q().line]; s.press((line[0] + 1) % 6); assert.deepEqual(Q().line, line); assert.notEqual(Q().phase, 'play'); turn(); assert.equal(s.g.windWant(), line[0]); s.step(60 * 12); assert.deepEqual(Q().line, line);
  }
  const g = new Game('sax', 1280, 720, sound(), { mode: 'yanki' }); run(g, 5, []); assert.equal(g.wind_.phase, 'rest', 'eller yokken robot çalmaz');
});
test('saksafon: grupla çalarken eşlik sürer, kare hızı düşünce de vuruş kaçmaz', () => {
  for (const fps of [60, 12]) { const kit = [], s = { ...sound(), drum: (n, v, k, w) => kit.push(n) }, g = new Game('sax', 1280, 720, s, { touch: true, mode: 'grup' }); for (let n = 0; n < fps * 8; n++) g.update(1 / fps, []); assert.ok(kit.length > 24 && kit.length < 32, `${fps}: ${kit.length}`); assert.equal(kit[0], 'kick'); assert.equal(kit[2], 'snare'); }
});
test('saksafon: ekran dönünce öğrenilen yer kalır, yazılar on dilde var', async () => {
  const s = saxo('ogren'); for (let n = 0; n < 4; n++) s.press(s.g.windWant()); assert.equal(s.g.turned(390, 844).wind_.i, 4);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; for (const k of ['saxLearn', 'saxEcho', 'saxBand']) assert.ok(t.play[k], l + k); for (const { id, song } of GAMES.find(g => g.id === 'sax').modes) if (!song) assert.ok(t.play.versions.sax[id], l + id); assert.equal(t.games.sax.tips.length, 6); }
});

// ---- hava tenisi
const court = (mode, W = 1280, H = 720) => { const g = new Game('pong', W, H, null, { mode }); g.wait = 0; g.met = true; const t = [0, 1].map(() => ({ hs: 90, l: [] })), go = (...at) => { at.forEach((p, i) => Object.assign(t[i], { lost: !!p.lost, l: Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })) })); g.update(1 / 60, at.map((_, i) => t[i])); }; return { g, go, P: () => g.pongPlace() }; };
const drive = (g, P, b, q, v) => g.pong_.balls = [{ p: b, q, vp: 0, vq: v, s: Math.abs(v), a: 0, by: 0 }];
test('hava tenisi: kaybolan el raketi kaçırmaz, tuştan sonra duran fare raketi geri çekmez', () => {
  let { g, go } = court('klasik'); for (let n = 0; n < 40; n++) go({ x: 400, y: 500 }); const x = g.pong_.at[0]; assert.ok(Math.abs(x - 400) < 3); for (let n = 0; n < 10; n++) go({ x: 1100, y: 500, lost: true }); assert.equal(g.pong_.at[0], x);
  g.pushed = [{ x: 0, y: 0 }, { x: 1, y: 0 }]; for (let n = 0; n < 20; n++) go({ x: 400, y: 500 }); g.pushed = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; const y = g.pong_.at[0]; assert.ok(y > x + 100); for (let n = 0; n < 20; n++) go({ x: 400, y: 500 }); assert.equal(g.pong_.at[0], y); for (let n = 0; n < 40; n++) go({ x: 300, y: 500 }); assert.ok(Math.abs(g.pong_.at[0] - 300) < 3);
});
test('hava tenisi: robotun raketi düğmelerin altında kalmaz, robot topu hep aynı yere düz göndermez', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [768, 1024]]) for (const m of Object.keys(PONG)) { const s = court(m, W, H), P = s.P(), U = Math.min(W, H); if (P.side) assert.ok(P.lo >= U * .26); else { assert.ok(P.q[1] >= U * .29, `${W}x${H}`); assert.ok(P.q[0] - P.q[1] > U * .5); } }
  const { g, go, P } = court('klasik'), dirs = []; go({ x: 640, y: 600 }); for (let n = 0; n < 12; n++) { g.pong_.at[1] = 640; drive(g, P(), 640, P().q[1] + 40, -500); for (let k = 0; k < 8 && g.pong_.balls[0].vq < 0; k++) go({ x: 640, y: 600 }); dirs.push(g.pong_.balls[0].vp); } assert.ok(Math.max(...dirs) - Math.min(...dirs) > 80);
});
test('hava tenisi: hızlı top raketin içinden geçmez', () => {
  const { g, go, P } = court('klasik'); for (let n = 0; n < 30; n++) go({ x: 640, y: 600 }); for (let k = 0; k < 40; k++) { drive(g, P(), 640, P().q[0] - 300 - k * 3, 720 * 1.5); for (let n = 0; n < 30 && g.pong_.balls[0]?.vq > 0; n++) go({ x: 640, y: 600 }); assert.ok(g.pong_.balls[0]?.vq < 0, k); } assert.equal(g.lives, 3);
});
test('hava tenisi: sürpriz raketi büyütür, topu yavaşlatır, ikinci top getirir; öteki top varken kaçan top can götürmez', () => {
  const { g, go, P } = court('surpriz'), Q = () => g.pong_, give = k => { Q().gift = { k, p: 640, q: 420, r: 54, born: 0 }; drive(g, P(), 640, 470, -200); go({ x: 640, y: 600 }); go({ x: 640, y: 600 }); }; go({ x: 640, y: 600 });
  give(PONG_GIFTS[0]); assert.ok(Q().big > g.t); assert.equal(Q().gift, null); give(PONG_GIFTS[1]); assert.ok(Q().ice > g.t); give(PONG_GIFTS[2]); assert.equal(Q().balls.length, 2); Object.assign(Q().balls[0], { p: 60, q: P().q[0] + 71, vq: 300 }); go({ x: 1100, y: 600 }); assert.equal(Q().balls.length, 1); assert.equal(g.lives, 3); Object.assign(Q().balls[0], { p: 60, q: P().q[0] + 71, vq: 300 }); go({ x: 1100, y: 600 }); assert.equal(g.lives, 2);
});
test('hava tenisi: iki kişide her el kendi raketini tutar, tuşlar ayrıdır, beş sayı maçı bitirir', () => {
  for (const [W, H] of [[1280, 720], [390, 844]]) { const { g, go, P } = court('cift', W, H), p = P(), spot = (i, k) => p.at(p.lo + (p.hi - p.lo) * k, p.q[i] + (p.q[1 - i] - p.q[i]) * .1); for (let n = 0; n < 40; n++) go(spot(1, .7), spot(0, .3)); const [a, b] = g.pong_.at; assert.ok(a < b - 40, `${a} ${b}`); g.pushed = p.side ? [{ x: 0, y: -1 }, { x: 0, y: 1 }] : [{ x: -1, y: 0 }, { x: 1, y: 0 }]; for (let n = 0; n < 12; n++) go(); assert.ok(g.pong_.at[0] < a && g.pong_.at[1] > b); g.pushed = null;
    for (let k = 0; k < PONG_WINS; k++) { drive(g, p, p.lo + 40, p.q[1] + Math.sign(p.q[1] - p.q[0]) * g.U * .11, Math.sign(p.q[1] - p.q[0]) * 200); go(); } assert.deepEqual(g.pong_.wins, [PONG_WINS, 0]); for (let n = 0; n < 130; n++) go(spot(0, .5)); assert.ok(g.over); }
});
test('hava tenisi: sakin sürümde top yavaştır, kaçırınca can gitmez; telefon dönünce oyun sürer; eski rekor klasikte kalır', () => {
  const { g, go } = court('sakin'); for (let n = 0; n < 60 * 50; n++) go({ x: 5, y: 700 }); assert.ok(!g.over); assert.ok(g.pong_.balls.every(b => b.s <= 720 * .5 + 1)); const o = g.turned(390, 844); o.wait = 0; for (let n = 0; n < 80; n++) o.update(1 / 60, []); assert.ok(o.pong_.at.every(p => p > 0 && p < 390)); assert.ok(o.pong_.balls.every(b => b.p > 0 && b.p < 390 && b.q < 844));
  const store = new Map([['rekor-pong', '31']]), old = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  try { assert.equal(court('klasik').g.best, 0); const c = court('klasik'); c.go({ x: 5, y: 5 }); assert.equal(c.g.best, 31); const d = court('surpriz'); d.go({ x: 5, y: 5 }); assert.equal(d.g.best, 0); } finally { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: old }); }
});
test('hava tenisi: servis bekleyip gelir, kısa sahada bile karşılamaya bir saniyeden çok kalır, robot yazının altında kalmaz', () => {
  for (const mode of ['klasik', 'surpriz', 'sakin', 'cift']) for (const [W, H] of [[1280, 720], [844, 390], [667, 375], [390, 844], [768, 1024]]) {
    const { g, go, P } = court(mode, W, H), p = P(); if (!p.side && W > H) assert.ok(p.q[1] > g.U * .33); go({ x: W / 2, y: H * .8 }); const b = g.pong_.balls[0], q = b.q; for (let n = 0; n < 36; n++) go({ x: W / 2, y: H * .8 }); assert.equal(b.q, q); assert.ok(Math.abs(b.q - p.q[1]) < Math.abs(b.q - p.q[0]));
    const to = Math.sign(b.vq) === Math.sign(p.q[0] - p.q[1]) ? 0 : 1; assert.ok(Math.abs(p.q[to] - b.q) / Math.abs(b.vq) > .9, `${mode} ${W}x${H}`); for (let n = 0; n < 20; n++) go({ x: W / 2, y: H * .8 }); assert.notEqual(b.q, q);
  }
});
test('hava tenisi: bütün sürümler oynanır, yazılar on dilde var', async () => {
  for (const mode of ['klasik', 'surpriz', 'sakin']) for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) {
    const { g, go, P } = court(mode, W, H); let x = W / 2, off = 0, sign = 1; for (let n = 0; n < 60 * 90 && !g.over; n++) { const b = g.pong_?.balls.filter(b => b.vq > 0).sort((a, b) => b.q - a.q)[0]; if (n % 50 === 0) off = (sign = -sign) * g.U * PONG[mode].half * .7; const to = (b ? b.p : W / 2) + off, v = g.U * 1.6 / 60; x += clampTo((to - x) / v, 1) * v; go({ x, y: H * .8 }); }
    if (process.env.SCORES) console.log(mode, W, g.score, g.lives, g.t | 0); assert.ok(g.score >= 5, `${mode} ${W} ${g.score}`);
  }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(t.play.pongGifts).size, 3); for (const k of ['pongSurprise', 'pongDuo', 'pongCalm']) assert.ok(t.play[k], l + k); assert.deepEqual(Object.keys(t.play.versions.pong).sort(), Object.keys(PONG).sort()); assert.equal(t.games.pong.tips.length, 6); }
});

// ---- top sektir
const bouncer = (mode, W = 1280, H = 720) => { const g = new Game('ball', W, H, null, { mode }); g.wait = 0; g.met = true; g.next = 99; const t = { hs: 90, l: [] }, go = (x, y, more) => { Object.assign(t, { lost: false, tap: false }, more, { l: Array.from({ length: 21 }, () => ({ x, y })) }); g.update(1 / 60, [t]); }; go(5, H - 5); go(5, H - 5); return { g, go }; };
const lob = (g, x, y, vy = 100, r = 72) => { const b = { own: true, kind: 'top', r, x, y, vx: 0, vy, a: 0, cool: 0 }; g.items.push(b); return b; };
test('top sektir: kaybolup başka yerde bulunan el topa vurmaz, yüksek puanda top yine yükselir', () => {
  let { g, go } = bouncer('klasik'); const b = lob(g, 640, 300, 0); go(100, 340, { lost: true }); go(1200, 340); assert.equal(g.score, 0); go(1190, 440); go(640, 440); go(640, 365); assert.equal(g.score, 1); assert.ok(b.vy < 0);
  const rise = hits => { const s = bouncer('klasik'); s.g.ball_.hits = hits; const b = lob(s.g, 640, 500); s.go(640, 700); s.go(640, 575); let top = b.y; for (let n = 0; n < 60; n++) { s.go(5, 715); top = Math.min(top, b.y); } return 500 - top; }; assert.ok(rise(60) > rise(0) * .85, `${rise(60)} ${rise(0)}`);
});
test('top sektir: ekranda duran parmak puan toplamaz, oynatılan ve basan parmak toplar', () => {
  const s = play('ball'), { g } = s; g.next = 99; s.t.press(1, 640, 400); s.step(2); g.items = [{ own: true, kind: 'top', r: 72, x: 640, y: 200, vx: 0, vy: 0, a: 0, cool: 0 }]; s.step(60 * 8); assert.ok(g.score <= 1, `duran ${g.score}`); s.t.release(1); const was = g.score; g.items = [{ own: true, kind: 'top', r: 72, x: 600, y: 400, vx: 0, vy: 100, a: 0, cool: 0 }]; tap(s, 600, 370); assert.equal(g.score, was + 1);
});
test('top sektir: pota yalnızca yukarıdan geçen topa puan verir, düğmelerin altında açılmaz', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [768, 1024]]) {
    const { g, go } = bouncer('pota', W, H), Q = g.ball_, r = g.U * .085; go(5, H - 5); for (let n = 0; n < 200; n++) { const P = g.ballHoop(); assert.ok(P.x - P.rx > 0 && P.x + P.rx < W && P.y - P.rx * 1.2 > g.U * .2 && P.y < H * .6, `${W}x${H} ${P.x | 0},${P.y | 0}`); }
    let P = Q.hoop; const b = lob(g, P.x, P.y + r, -g.U * .8, r); for (let n = 0; n < 20; n++) go(5, H - 5); assert.equal(g.score, 0, 'alttan'); Object.assign(b, { x: P.x, y: P.y - 20, vy: 200 }); for (let n = 0; n < 12; n++) go(5, H - 5); assert.equal(g.score, HOOP); assert.notEqual(Q.hoop, P); P = Q.hoop; Object.assign(b, { x: P.x, y: P.y - 20, vy: 200 }); for (let n = 0; n < 12; n++) go(5, H - 5); assert.equal(g.score, HOOP, 'ele değmeden ikinci pota');
  }
});
test('top sektir: çoklu sürümde toplar ayrı yerden gelir, düşen top can götürür ve yenisi gelir', () => {
  const { g, go } = bouncer('cok'), Q = g.ball_; g.next = 0; go(5, 715); assert.equal(g.items.length, 1); Q.hits = BOUNCE.cok.balls[1]; g.items[0].vy = -900; for (let n = 0; n < 125; n++) { go(5, 715); g.items.forEach(b => { if (b.y > 400) b.vy = -400; }); } assert.equal(g.items.length, 3); assert.equal(new Set(g.items.map(b => b.kind)).size, 3); g.items[0].y = 900; go(5, 715); assert.equal(g.lives, 2); assert.equal(g.items.length, 2); for (let n = 0; n < 70; n++) { go(5, 715); g.items.forEach(b => { if (b.y > 400) b.vy = -400; }); } assert.equal(g.items.length, 3);
});
test('top sektir: sakin sürümde balon yavaş iner, düşünce can gitmez; eski rekor klasikte kalır', () => {
  const { g, go } = bouncer('sakin'); g.next = 0; let first = 0; for (let n = 0; n < 60 * 20 && !first; n++) { go(5, 715); if (g.items[0]?.y > 700) first = n / 60; } assert.ok(first > 4, first); for (let n = 0; n < 60 * 30; n++) go(5, 715); assert.ok(!g.over); assert.equal(g.score, 0); assert.ok(g.items.length > 0);
  const store = new Map([['rekor-ball', '27']]), old = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  try { assert.equal(bouncer('klasik').g.best, 27); assert.equal(bouncer('pota').g.best, 0); } finally { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: old }); }
});
test('top sektir: bütün sürümler oynanır, yazılar on dilde var', async () => {
  for (const mode of Object.keys(BOUNCE)) for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) {
    const s = bouncer(mode, W, H), { g } = s; g.next = 0; let x = 5, y = H * .9; const sum = []; for (let n = 0; n < 60 * 90 && !g.over; n++) { const b = g.items.filter(b => b.vy > 0).sort((a, b) => b.y - a.y)[0], P = g.ball_.hoop, v = g.U * 2.2 / 60; if (b) { const side = P ? clampTo((b.x - P.x) / g.U, .5) * b.r * .8 : (b.x - W / 2) / W * b.r, tx = b.x + side, ty = b.y > H * .5 ? b.y + b.r : H * .85; x += clampTo((tx - x) / v, 1) * v; y += clampTo((ty - y) / v, 1) * v; } s.go(x, y); assert.ok(g.items.every(b => b.x > 0 && b.x < W)); }
    if (process.env.SCORES) console.log(mode, W, g.score, g.lives, g.t | 0); assert.ok(g.score >= 5, `${mode} ${W} ${g.score}`);
  }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; for (const k of ['ballHoops', 'ballMany', 'ballCalm']) assert.ok(t.play[k], l + k); assert.deepEqual(Object.keys(t.play.versions.ball), Object.keys(BOUNCE)); assert.equal(t.games.ball.tips.length, 6); }
});
const clampTo = (v, m) => Math.min(m, Math.max(-m, v));

// ---- köstebek
const burrow = (mode, W = 1280, H = 720, touch = false) => { const g = new Game('mole', W, H, null, { mode, touch }); g.wait = 0; g.met = true; g.next = 99; const t = { hs: 90, l: [] }, go = (x, y, more) => { Object.assign(t, { lost: false, tap: false }, more, { l: Array.from({ length: 21 }, () => ({ x, y })) }); g.update(1 / 60, [t]); }; go(5, 5); go(5, 5); return { g, go }; };
const rise = (g, i, kind) => { const a = g.holes()[i]; g.moleRise(a, kind, 9); a.up = 1; return a; };
const whack = ({ g, go }, a) => { const c = g.moleSpot(a); go(c.x, 5); go(c.x, 5); go(c.x, c.y - c.r * 1.3); go(c.x, c.y - c.r * .6); go(c.x, c.y); };
test('köstebek: yandan geçen el kirpiye değmiş sayılmaz, yukarıdan inen parmak sayılır; kaybolan elin yolu vuruş değildir', () => {
  let s = burrow('klasik'), g = s.g, k = rise(g, 1, 'kirpi'); g.score = 9; const y = g.moleSpot(k).y; for (let x = 200; x < 1200; x += 40) s.go(x, y); assert.equal(g.score, 9); for (let n = 0; n < 60; n++) s.go(k.x, y); assert.equal(g.score, 9, 'duran el'); whack(s, k); assert.equal(g.score, 6);
  s = burrow('klasik'); g = s.g; const a = rise(g, 1, 'kostebek'); s.go(100, y); s.go(100, y, { lost: true }); s.go(1200, y); assert.equal(g.score, 0); s.go(1190, y); s.go(a.x, y); assert.equal(g.score, 1); assert.ok(a.stun > 0);
});
test('köstebek: başın tepesine değen parmak da vurur, dokunarak oynarken yalnızca basmak sayılır', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) for (let i = 0; i < 6; i++) { const s = burrow('klasik', W, H), a = rise(s.g, i, 'kostebek'); s.go(a.x, a.y - a.r * 1.7); assert.equal(s.g.score, 1, `${W} ${i}`); }
  const s = burrow('klasik', 390, 844, true), a = rise(s.g, 3, 'kirpi'), b = rise(s.g, 2, 'kostebek'); s.g.score = 5; s.go(a.x, a.y - a.r); s.go(b.x, b.y - b.r); assert.equal(s.g.score, 5); s.go(b.x, b.y - b.r, { tap: true }); assert.equal(s.g.score, 6); s.go(a.x, a.y - a.r, { tap: true }); assert.equal(s.g.score, 3);
});
test('köstebek: kask iki vuruş ister, saat süreyi aşmadan ekler, şölende bütün delikler dolar', () => {
  let s = burrow('usta'), g = s.g, a = rise(g, 4, 'kask'); whack(s, a); assert.equal(g.score, 1); assert.ok(!a.helmet && a.life > 0); for (let n = 0; n < 20; n++) s.go(5, 5); whack(s, a); assert.equal(g.score, 3); assert.equal(a.life, 0);
  g.left = 20; whack(s, rise(g, 0, 'saat')); assert.ok(g.left > 20 + BONUS - .3 && g.left <= 20 + BONUS); g.left = 44; whack(s, rise(g, 2, 'saat')); assert.ok(g.left <= 45);
  s = burrow('usta'); g = s.g; g.t = MOLES.usta.party[0] + .01; let most = 0, bad = 0; for (let n = 0; n < 230; n++) { s.go(5, 5); most = Math.max(most, g.holes().filter(a => a.life).length); bad += g.holes().some(a => a.bad && a.life) ? 1 : 0; } assert.ok(most >= 5, most); assert.equal(bad, 0);
});
test('köstebek: sayılar küçükten büyüğe vurulur, yanlış sayı oyunu durdurmaz, takılınca sıradaki parlar', () => {
  for (let r = 0; r < 14; r++) for (let n = 0; n < 40; n++) { const v = numbersFor(r); assert.equal(new Set(v).size, v.length); assert.ok(v.length >= 3 && v.length <= 6 && v[0] >= 1 && v.at(-1) <= 50); assert.deepEqual(v, [...v].sort((a, b) => a - b)); }
  const s = burrow('sayi'), { g, go } = s, S = g.mole_, of = n => g.holes().find(a => a.n === n && a.life); for (let n = 0; n < 40; n++) go(5, 5); assert.deepEqual(S.list, [1, 2, 3]); g.score = 4; whack(s, of(2)); assert.equal(g.score, 3); assert.equal(S.at, 0); assert.ok(of(2));
  for (const n of [1, 2, 3]) whack(s, of(n)); assert.equal(g.score, 3 + 3 + 3); for (let n = 0; n < 90; n++) go(5, 5); assert.equal(S.round, 1); assert.ok(of(1)); const h = g.moleSpot(of(1)); for (let n = 0; n < 40; n++) go(h.x, h.y); assert.equal(S.at, 1, 'üstünde beklemek seçer'); assert.equal(g.turned(390, 844).mole_, S);
});
test('köstebek: sakin sürümde kirpi çıkmaz, duran el de bulur; eski rekor klasikte kalır; düğmeler köstebeğin üstüne gelmez', () => {
  const s = burrow('sakin'), { g, go } = s, c = g.moleSpot(g.holes()[1]); go(c.x, c.y); go(c.x, c.y); rise(g, 1, 'kostebek'); const was = g.score; for (let n = 0; n < 20; n++) go(c.x, c.y); assert.ok(g.score > was); g.next = 0; for (let n = 0; n < 60 * 55 && !g.over; n++) { go(5, 5); assert.ok(!g.holes().some(a => a.bad)); }
  const store = new Map([['rekor-mole', '33']]), old = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  try { assert.equal(burrow('klasik').g.best, 33); assert.equal(burrow('usta').g.best, 0); } finally { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: old }); }
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [768, 1024]]) { const g = burrow('usta', W, H).g; for (const a of g.holes()) { assert.ok(a.y - a.r * 2 > g.U * .2, `${W}x${H}`); assert.ok(a.y + a.r < H); } }
});
test('köstebek: bütün sürümler baştan sona oynanır, yazılar on dilde var', async () => {
  for (const mode of Object.keys(MOLES)) for (const [W, H] of [[1280, 720], [390, 844]]) {
    const s = burrow(mode, W, H), { g } = s, S = g.mole_, seen = new Set(); g.next = 0; for (let k = 0; k < 900 && !g.over; k++) { for (const a of g.holes()) if (a.life) seen.add(a.kind); const t = g.holes().filter(a => a.life > 0 && a.up > .5 && !a.bad && (a.n == null || a.n === S.list[S.at]))[0]; if (t) whack(s, t); for (let n = 0; n < 12 && !g.over; n++) s.go(5, 5); }
    if (process.env.SCORES) console.log(mode, W, g.score, g.t | 0); assert.ok(g.over, mode); assert.ok(g.score > g.mode.stars[0], `${mode} ${g.score}`); if (mode === 'usta') for (const k of ['kask', 'saat']) assert.ok(seen.has(k), k);
  }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; for (const k of ['moleParty', 'moleMaster', 'moleNumbers', 'moleCalm']) assert.ok(t.play[k], l + k); assert.deepEqual(Object.keys(t.play.versions.mole).sort(), Object.keys(MOLES).sort()); assert.equal(t.games.mole.tips.length, 6); }
});

// ---- meyve kes
const slicer = (mode, W = 1280, H = 720) => { const g = new Game('slice', W, H, null, { mode }); g.wait = 0; g.met = true; g.next = 99; const t = { hs: 90, l: [] }, go = (x, y, more) => { Object.assign(t, { lost: false }, more, { l: Array.from({ length: 21 }, () => ({ x, y })) }); g.update(1 / 60, [t]); }; go(60, 700); go(60, 700); return { g, go }; };
const float = (g, kind, x, y = 300, more) => { const i = { kind, r: 60, x, y, vx: 0, vy: 0, a: 0, spin: 0, wave: 1, ...more }; g.items.push(i); return i; };
test('meyve kes: hızlı hareket keser, yavaş dokunuş ve kaybolup dönen elin atladığı yol kesmez', () => {
  let { g, go } = slicer('klasik'); go(600, 300); go(600, 300); const i = float(g, 'elma', 640, 300, { vy: -8 }); go(603, 300); assert.ok(!i.dead); go(660, 300); assert.ok(i.dead); assert.equal(g.score, 1); assert.equal(g.slice_.stains.length, 1); assert.equal(g.bits.filter(b => b.half).length, 2);
  ({ g, go } = slicer('klasik')); const b = float(g, 'bomba', 640, 300, { vy: -8 }); go(300, 300, { lost: true }); go(1000, 300); assert.ok(!b.dead); assert.equal(g.lives, 3); go(980, 300); go(640, 300); assert.equal(g.lives, 2);
});
test('meyve kes: aynı atıştan kaçan iki meyve tek can götürür, ayrı atıştan kaçan yine götürür', () => {
  const { g, go } = slicer('klasik'), drop = wave => float(g, 'erik', 640, 790, { vy: 50, wave }); drop(4); drop(4); go(60, 700); assert.equal(g.lives, 2); drop(5); go(60, 700); assert.equal(g.lives, 1); const s = slicer('sure'); float(s.g, 'erik', 640, 790, { vy: 50 }); s.go(60, 700); assert.ok(!s.g.over); assert.equal(s.g.score, 0);
});
test('meyve kes: 60 saniyede buz yavaşlatır, yıldız yağdırır, bomba puan götürür, dev karpuz her geçişte puan verir', () => {
  const swipe = (s, y = 300) => { s.go(500, y); s.go(500, y); s.go(780, y); s.go(1000, 680); s.go(1000, 680); }; let s = slicer('sure'), g = s.g; float(g, 'buz', 640); swipe(s); assert.ok(g.slice_.frost > g.t + 4); const i = float(g, 'elma', 200, 200); for (let n = 0; n < 30; n++) s.go(1000, 680); assert.ok(i.y - 200 < 40, 'buzda yavaş düşmeli');
  s = slicer('sure'); g = s.g; float(g, 'yıldız', 640); swipe(s); for (let n = 0; n < 60; n++) s.go(1200, 700); assert.ok(g.items.filter(i => i.free).length >= 3); s = slicer('sure'); g = s.g; g.score = 9; float(g, 'bomba', 640); swipe(s); assert.equal(g.score, 4); assert.ok(!g.over);
  s = slicer('sure'); g = s.g; g.sliceThrow('dev'); const big = g.items[0]; for (let n = 0; n < 200 && !big.held; n++) s.go(60, 700); assert.ok(big.held && big.y > g.U * .3 && big.y < g.H * .75, `dev ${big.y}`); const was = g.score; for (let n = 0; n < 5; n++) { s.go(big.x - 300, big.y); s.go(big.x - 300, big.y); s.go(big.x + 300, big.y); for (let k = 0; k < 10; k++) s.go(big.x + 300, big.y); } assert.ok(g.score >= was + 5 && g.score <= was + 10, `dev ${g.score - was}`); for (let n = 0; n < 200; n++) s.go(60, 700); assert.ok(big.dead);
});
test('meyve kes: sürümler bütün ekranlarda oynanır, meyve düğmelerin altına girmez, eski rekor klasikte kalır', () => {
  const store = new Map([['rekor-slice', '41']]), old = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  try { assert.equal(slicer('klasik').g.best, 41); assert.equal(slicer('sakin').g.best, 0); } finally { Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: old }); }
  for (const mode of Object.keys(SLICING)) for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) {
    let top = 0; const seen = new Set(); for (let game = 0; game < 4 && top < 10; game++) {   // yapay oyuncu arada bir şanssız bir oyunda erken elenir
    const { g, go } = slicer(mode, W, H); g.next = 0; let on = null, step = 0; for (let n = 0; n < 60 * 59 && !g.over; n++) {
      for (const i of g.items) { seen.add(i.giant ? 'dev' : i.kind); if (!i.free) { assert.ok(i.x > 0 && i.x < W, `${mode} ${W} x ${i.x}`); if (W < H || i.x > W - g.U * .7) assert.ok(i.y > g.U * .28, `${mode} ${W}x${H} ${i.kind} ${i.x | 0},${i.y | 0}`); } }
      const t = on && !on.dead && step ? on : g.items.filter(i => i.kind !== 'bomba' && i.vy > -g.U * .3 && i.y < H * .85 && !g.items.some(b => b.kind === 'bomba' && Math.hypot(b.x - i.x, b.y - i.y) < b.r * 3)).sort((a, b) => b.y - a.y)[0]; if (!t) { go(5, H - 5); continue; } on = t; step = (step + 1) % 8; go(t.x + (step < 4 ? -1 : 1) * t.r * .8 * (step % 4 ? 1 : -1), t.y);
    }
    if (process.env.SCORES) console.log(mode, W, g.score, g.lives, g.t | 0); top = Math.max(top, g.score); }
    assert.ok(top >= 10, `${mode} ${W} ${top}`); assert.equal(seen.has('bomba') || mode === 'klasik', mode !== 'sakin'); if (mode === 'sure') for (const k of ['buz', 'yıldız', 'dev']) assert.ok(seen.has(k), k);
  }
});
test('meyve kes: bomba ile meyve havada üst üste binmez', () => {
  let near = 0, all = 0; for (const [W, H] of [[390, 844], [844, 390], [768, 1024]]) for (let n = 0; n < 60; n++) { const { g, go } = slicer('klasik', W, H); for (const k of n % 2 ? ['bomba', 'elma', 'erik'] : ['elma', 'erik', 'bomba']) g.sliceThrow(k); const b = g.items.find(i => i.kind === 'bomba'); let hit = false; for (let k = 0; k < 90 && !g.over; k++) { go(5, H - 5); if (b.y < H) hit ||= g.items.some(i => i !== b && i.y < H && Math.hypot(i.x - b.x, i.y - b.y) < i.r + b.r); } all++; near += hit; }
  assert.ok(near < all * .25, `${near}/${all}`);
});
test('meyve kes: sakin sürümde dokunmak da keser, klasikte kesmez; hepsi kesilince yenisi hemen gelir', () => {
  for (const mode of ['sakin', 'klasik']) { const g = new Game('slice', 390, 844, null, { mode, touch: true }); g.wait = 0; g.next = 99; const i = float(g, 'elma', 200, 400, { vy: -5 }); g.update(1 / 60, [{ hs: 80, tap: true, l: Array.from({ length: 21 }, () => ({ x: 200, y: 400 })) }]); assert.equal(!!i.dead, mode === 'sakin'); }
  const { g, go } = slicer('sakin'); for (let n = 0; n < 24; n++) go(5, 700); assert.ok(g.items.length > 0);
});
test('meyve kes: yeni sürümlerin yazısı on dilde var', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(t.play.sliceGifts).size, 2, l); assert.ok(t.play.sliceTimed && t.play.sliceCalm); assert.deepEqual(Object.keys(t.play.versions.slice), Object.keys(SLICING)); assert.equal(t.games.slice.tips.length, 6); }
});

// ---- renkli balon atışı
const aimer = (mode, W = 1280, H = 720) => { const g = new Game('aim', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const board = (g, rows, cur, next = cur) => { Object.assign(g.board, { rows: rows.map(r => [...r].map(k => k === '.' ? null : +k)), odd: 0, miss: 0, slide: 0, cur, next }); };
const shown = s => s.g.board.rows.map(r => r.map(k => k ?? '.').join(''));
// Her açıyı dener, en çok balonu patlatanı atar. skill: kaçta kaçında iyi nişan aldığı.
const shoot = (s, skill = 1) => {
  const { g } = s, B = g.board; let best = [-1, 0]; if (Math.random() < skill) for (let a = -1.2; a <= 1.2; a += .04) { const { spot: [r, c] } = g.aimPath(a), copy = { ...B, rows: B.rows.map(q => [...q]) }; while (copy.rows.length <= r) copy.rows.push(Array(B.cols).fill(null)); copy.rows[r][c] = B.cur; const n = hits(copy, r, c), near = sameColor(copy, r, c).length; for (const [y, x] of n) copy.rows[y][x] = null; const v = n.length ? n.length + loose(copy).reduce((a, [y, x]) => a + (copy.rows[y][x] === ROBOT ? 20 : 2), 0) : near / 9 - r / 99; if (v > best[0]) best = [v, a]; } else best = [0, Math.random() * 2.4 - 1.2];
  const L = g.aimPlace().L, d = g.H * .3; tap(s, L.x + Math.sin(best[1]) * d, L.y - Math.cos(best[1]) * d); s.step(60);
};
test('balon atışı: üç aynı renk patlar, altında asılı kalan düşer, iki aynı renk durur', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [1280, 640]]) {
    const s = aimer('kolay', W, H), g = s.g; board(g, ['112200112', '2211.1221'], 0, 1); const p = s.g.aimAt(1, 4);
    tap(s, p.x, p.y + 60); s.step(60); assert.deepEqual(shown(s), ['1122..112', '2211.1221'], `${W}x${H}`); assert.equal(g.score, 3);
    // Tavandaki 1'e tutunan küme patlayınca altındaki 2 düşer: üç balon 3, düşen 2 puan.
    board(g, ['1..2..2..', '1........', '2........'], 1, 1); g.queued = Array.from({ length: 480 }, (_, i) => -1.2 + i * .005).find(a => g.aimPath(a).spot.join() === '1,1'); assert.ok(g.queued !== undefined, 'boşluğa yol yok');
    s.step(80); assert.deepEqual(shown(s), ['...2..2..'], 'asılı kalan düşmedi'); assert.equal(g.score, 3 + 3 + 2);
    board(g, ['1........'], 2, 1); const L = g.aimPlace().L; tap(s, L.x, L.y - 300); s.step(60); assert.equal(g.board.rows[0].filter(k => k === 2).length, 1); assert.equal(g.board.miss, 1);
  }
});
test('balon atışı: bütün açılarda balon boş bir göze konar, duvardan seker', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) for (let n = 0; n < 6; n++) { const { g } = aimer('zor', W, H), P = g.aimPlace(); for (let a = -1.25; a <= 1.25; a += .05) { const { pts, spot } = g.aimPath(a), [r, c] = spot; assert.ok(c >= 0 && c < 9 && (g.board.rows[r]?.[c] ?? null) === null); assert.ok(pts.every(p => p.x >= P.x0 + P.d / 2 - 1 && p.x <= P.x1 - P.d / 2 + 1)); const q = g.aimAt(r, c), e = pts.at(-1); assert.ok(Math.hypot(q.x - e.x, q.y - e.y) < P.d * 1.05, 'uzağa kondu'); } }
});
test('balon atışı: iyi oynayan bölüm geçer, rastgele atan sonunda kaybeder', () => {
  for (const mode of ['kolay', 'orta', 'zor']) { const good = [], bad = []; for (let n = 0; n < 6; n++) { const s = aimer(mode); for (let i = 0; i < 90 && !s.g.over; i++) shoot(s); good.push([s.g.score, s.g.level]); const b = aimer(mode); for (let i = 0; i < 400 && !b.g.over; i++) shoot(b, 0); bad.push(b.g.score); assert.ok(b.g.over, mode + ' bitmedi'); } if (process.env.SCORES) { const mid = []; for (let n = 0; n < 12; n++) { const s = aimer(mode); let i = 0; for (; i < 300 && !s.g.over; i++) shoot(s, .5); mid.push([s.g.score, s.g.level, i]); } console.log(mode, JSON.stringify({ good, mid, bad })); } assert.ok(good.filter(([, l]) => l > 1).length >= 4, mode + ' ' + good); }
});
test('balon atışı: kamerada sabit duran parmak atar, el inince atış olmaz, duran el seri atmaz', () => {
  const g = new Game('aim', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 700, y: 300 })) }; g.wait = 0; let shots = 0; const fire = g.aimFire; g.aimFire = function () { shots++; fire.call(this); };
  run(g, .7, [h]); assert.equal(shots, 0); run(g, .8, [h]); assert.equal(shots, 1); run(g, 1.2, [h]); assert.equal(shots, 1); run(g, 1.6, [h]); assert.equal(shots, 2);
  h.l = h.l.map(() => ({ x: 700, y: 700 })); run(g, 4, [h]); assert.equal(shots, 2);
});
test('balon atışı: atıcıya dokunmak balonları değiştirir, çizgiyi geçince can gider, dönünce tahta kalır', () => {
  const s = aimer('kolay'), g = s.g, L = g.aimPlace().L; board(g, ['111222000'], 1, 2); tap(s, L.x, L.y); assert.deepEqual([g.board.cur, g.board.next], [2, 1]); assert.equal(g.ball_ ?? null, null);
  board(g, Array(9).fill('010101010'), 2, 2); g.board.miss = 6; tap(s, L.x, L.y - 100); s.step(60); assert.equal(g.lives, 2); assert.equal(g.board.rows.length, 5); assert.ok(!g.over);
  const before = shown(s), b = g.turned(640, 1280, {}); assert.deepEqual(b.board.rows.map(r => r.map(k => k ?? '.').join('')), before);
});
test('balon atışı: klavyeyle nişan alınır ve atılır', () => { const s = aimer('kolay'), g = s.g; s.t.key('ArrowRight', true, g); s.step(20); s.t.key('ArrowRight', false, g); assert.ok(g.angle > .2, `açı ${g.angle}`); s.t.key('Enter', true, g); s.step(3); assert.equal(g.ball_ ?? null, null); s.t.key('Enter', false, g); s.step(1); assert.ok(g.ball_); });

test('balon atışı: seri gökkuşağı ve bomba kazandırır, ikisi de boşa gitmez', () => {
  const s = aimer('kolay'), g = s.g, land = (rows, k, spot) => { board(g, rows, 1, 1); g.series = 0; g.board.rows.length = Math.max(rows.length, 1); g.aimLand({ k, spot }); };
  land(['112200112', '000000000'], RAINBOW, [2, 4]); assert.deepEqual(shown(s), ['1122..112']); assert.equal(g.series, 1); assert.equal(g.board.miss, 0);
  land(['1.......2'], RAINBOW, [0, 4]); assert.deepEqual(shown(s), ['1.......2'], 'boşa düşen gökkuşağı tek başına patlar'); assert.equal(g.board.miss, 0);
  land(['012012012', '120120120', '201201201'], BOMB, [3, 4]); assert.ok(g.board.rows.length === 3 && g.board.rows[2].filter(k => k !== null).length <= 5); assert.equal(g.board.rows[0].filter(k => k !== null).length, 9, 'bomba iki sıradan yukarı çıkmaz');
  const pop = n => { board(g, ['111222000', '012012012'], 1, 2); g.series = n; g.board.rows[1] = Array(9).fill(null); g.board.rows[0][3] = 0; g.aimLand({ k: 1, spot: [1, 1] }); return [g.board.cur, g.board.next]; }; assert.ok(pop(2).includes(RAINBOW)); assert.ok(pop(5).includes(BOMB)); assert.ok(pop(3).every(k => k < RAINBOW));
});
test('balon atışı: tutunduğu balonlar patlayınca robot kurtulur, son robotla bölüm biter', () => {
  const s = aimer('kurtar'), g = s.g; assert.equal(robots(g.board), 2); assert.ok(g.board.rows[0].every(k => k !== ROBOT)); assert.equal(g.how(), ORGAN_T.aimSave);
  board(g, ['11.222222', '88.......'], 1, 2); g.board.rows.push([1, ...Array(8).fill(null)]); g.aimLand({ k: 1, spot: [0, 2] }); assert.equal(g.level, 2, 'iki robot da düşünce bölüm biter'); assert.equal(robots(g.board), 3); assert.equal(g.falls.filter(f => f.up).length, 2); assert.equal(g.score, 3 + 2 + 20 + 6 + 20);
  board(g, ['222222222', ...Array(8).fill('0.1.0.1.0')], 0, 0); g.board.rows[8][0] = ROBOT; g.board.rows.push(Array(9).fill(0)); g.aimOver(); assert.equal(robots(g.board), 1, 'patlayan sıradaki robot kaybolmaz'); assert.equal(g.lives, 2);
  for (let n = 0; n < 200; n++) { const B = aimBoard({ colors: 4, robots: true }, 1 + n % 6); assert.equal(robots(B), Math.min(5, 2 + n % 6)); assert.ok(B.cur < 6 && B.next < 6); }
  let won = 0; for (let n = 0; n < 6; n++) { const p = aimer('kurtar'); for (let i = 0; i < 90 && !p.g.over; i++) shoot(p); won += p.g.level > 1; } assert.ok(won >= 5, `kurtaran ${won}`);
});
test('balon atışı: sakin sürümde can gitmez, altı tahta sonra oyun kutlamayla biter', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [768, 1024]]) { const s = aimer('sakin', W, H), g = s.g, P = g.aimPlace(), big = aimer('kolay', W, H).g.aimPlace(); assert.ok(P.d > big.d * 1.2); assert.ok(P.x0 >= 0 && P.x1 <= W && P.line < P.L.y - P.d); assert.equal(g.board.rows[0].length, 7); for (let i = 0; i < 60 && !g.over; i++) shoot(s, 0); assert.ok(g.lives === 0 && g.board.rows.length <= 7); assert.ok(!g.over || g.level === 6 && !g.board.rows.length, 'rastgele atan ancak altı tahtayı bitirirse oyun biter'); for (let i = 0; i < 400 && !g.over; i++) shoot(s, .9); assert.ok(g.over, 'bitmedi ' + g.level); assert.equal(g.level, 6); }   // .9: hep en iyi atışı seçen yapay oyuncu aynı üç atışı sonsuza dek yineleyebiliyor
});
test('balon atışı: kamerada sıradaki balonun üstünde bekleyen parmak bir kez değiştirir, kaybolan el atmaz', () => {
  const g = new Game('aim', 1280, 720, null, { mode: 'kolay' }), hand = p => ({ hs: 90, l: Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })) }); g.wait = 0; run(g, .05, [hand({ x: 700, y: 300 })]); board(g, ['111222000'], 1, 2); const N = g.aimNext();
  run(g, .4, [hand(N)]); assert.equal(g.board.cur, 1); run(g, .4, [hand(N)]); assert.equal(g.board.cur, 2); run(g, 2, [hand(N)]); assert.equal(g.board.cur, 2); assert.equal(g.ball_ ?? null, null);
  run(g, 3, [{ ...hand({ x: 700, y: 300 }), lost: true }]); assert.equal(g.ball_ ?? null, null); assert.equal(g.board.miss, 0);
});
test('balon atışı: kamerada telefonda atıcı çekim düğmesinin üstünde kalır, çizgiyle arası açıktır', () => {
  for (const mode of ['kolay', 'kurtar', 'sakin']) for (const [W, H] of [[640, 1385], [640, 960], [768, 1024], [1280, 720]]) { const g = new Game('aim', W, H, null, { mode }), P = g.aimPlace(); assert.ok(P.line < P.L.y - P.d * 1.2, `${mode} ${W}x${H}`); if (H > W) assert.ok(P.L.y + P.d * .66 < H - g.U * .21, `${mode} ${W}x${H} düğme`); }
});
test('balon atışı: yeni sürümlerin ve özel balonların yazısı on dilde var', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(t.play.aimGifts).size, 2, l); assert.ok(t.play.aimSave); assert.deepEqual(Object.keys(t.play.versions.aim), ['kolay', 'orta', 'zor', 'kurtar', 'sakin']); assert.equal(t.games.aim.tips.length, 9); }
});

// --- Sayı balonları ---
const quizzer = (mode, W = 1280, H = 720) => { const g = new Game('quiz', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const answer = (s, right) => { const { g, t, step } = s, { b, x, y } = g.quizSpots().find(({ b }) => (b.n === g.quiz_.n) === right); tap(s, x, y); step(2); return b.n; };

test('sayı balonları: her sorunun tek doğru cevabı var, sayılar düzeye uygun', () => {
  const top = { say: [3, 5, 7, 10, 10], topla: [5, 8, 10, 15, 20], cikar: [5, 8, 10, 15, 20], carp: [50, 100, 50, 70, 90], bol: [5, 10, 10, 10, 10], sakin: [3, 4, 5, 5, 5], karisik: [5, 8, 50, 70, 90] };
  for (const mode of Object.keys(top)) for (let L = 1; L <= 5; L++) { let last; for (let i = 0; i < 300; i++) {
    const q = newQuestion(mode, L, last), all = q.balloons.map(b => b.n); assert.equal(all.length, mode === 'say' || mode === 'sakin' && L > 1 ? 3 : mode === 'sakin' ? 2 : 4); if (mode === 'sakin') assert.ok(Math.max(...all) <= 5); assert.equal(new Set(all).size, all.length); assert.equal(all.filter(n => n === q.n).length, 1); assert.ok(all.every(n => n >= 0 && Number.isInteger(n)));
    assert.ok(q.n <= top[mode][L - 1], `${mode} ${L}: ${q.n}`); assert.notEqual(q.key, last); last = q.key;
    if (q.text) { const [a, op, b, , c] = q.text.replace('?', q.n).split(' '); assert.equal({ '+': +a + +b, '−': a - b, '×': a * b, [ORGAN_T.quizDivide]: a / b }[op], +c); }
  } }
});

test('sayı balonları: doğru dokunuş puan verir, yanlış dokunuş puanı düşürmez ve cevabı gösterir', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) { const s = quizzer('topla', W, H), { g } = s; const first = g.quiz_.key; answer(s, true); assert.equal(g.score, 1); assert.ok(g.quiz_.right); s.step(80); assert.notEqual(g.quiz_.key, first); s.step(60); const n = answer(s, false); assert.equal(g.score, 1); assert.equal(g.quiz_.wrong, n); assert.equal(g.series, 0); assert.ok(g.quiz_.done > 1.5); }
});

test('sayı balonları: balonlar soru kutusuna binmez, ekrandan taşmaz, cevap hep geri gelir', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [640, 480]]) for (const mode of ['say', 'carp', 'sakin']) { const { g, step } = quizzer(mode, W, H), P = g.quizPlace(); let seen = 0; for (let i = 0; i < 60 * 40; i++) { step(); for (const { b, x, y, r } of g.quizSpots()) { assert.ok(x - r >= 0 && x + r <= W, `${W} yatay taştı`); if (y < H) assert.ok(y - r * 1.2 > P.y + P.h / 2, `${W}x${H} kutuya bindi`); if (b.n === g.quiz_.n && y < H - r) seen++; } } assert.ok(seen > 60 * 28, `${W}x${H}: doğru balon az göründü ${seen}`); }
});

test('sayı balonları: kamerada yanından geçen parmak cevap vermez, duran parmak verir', () => {
  const g = new Game('quiz', 1280, 720, null, { mode: 'topla' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 0, y: 700 })) }; g.wait = 0; for (let i = 0; i < 60; i++) g.update(1 / 60, [h]);
  const at = s => { h.l[8] = { x: s.x, y: s.y - s.r * .14 }; }; for (let i = 0; i < 60; i++) { h.l[8] = { x: i * 21, y: g.quizSpots()[0].y }; g.update(1 / 60, [h]); } assert.ok(!g.quiz_.done, 'geçerken cevap verdi');
  for (let i = 0; i < 60 && !g.quiz_.done; i++) { at(g.quizSpots().find(s => s.b.n === g.quiz_.n)); g.update(1 / 60, [h]); } assert.equal(g.score, 1);
});

test('sayı balonları: telefon dönünce soru ve düzey sürer', () => {
  const s = quizzer('carp', 390, 844), key = s.g.quiz_.key; const g = s.g.turned(844, 390); assert.equal(g.quiz_.key, key); g.update(1 / 60, []); assert.equal(g.quiz_.key, key);
});

// Kamerada parmak: at(x, y) kadar kare boyunca orada durur.
const pointer = (mode = 'topla') => { const g = new Game('quiz', 1280, 720, null, { mode }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 5, y: 5 })) }; g.wait = 0; const at = (x, y, n = 1) => { for (let i = 0; i < n; i++) { h.l = h.l.map(() => ({ x, y })); g.update(1 / 60, [h]); } }; at(5, 5, 60); const on = right => { const s = g.quizSpots().find(({ b }) => (b.n === g.quiz_.n) === right); return [s.x, s.y - s.r * .14]; }; return { g, h, at, on }; };
test('sayı balonları: duran parmağın üstüne kendi gelen balon cevap vermez, parmak kıpırdayınca verir', () => {
  const { g, at, on } = pointer(); at(g.quizSpots()[1].x, 330, 60); g.quizNext(); const x = g.quizSpots()[1].x; for (let i = 0; i < 60 * 14; i++) at(x, 330); assert.ok(!g.quiz_.done, 'duran parmak cevap verdi');
  for (let i = 0; i < 90 && !g.quiz_.done; i++) at(...on(true)); assert.equal(g.score, 1);
});
test('sayı balonları: takibi kaybolan el cevap vermez, titreyen parmak baştan başlamaz', () => {
  const a = pointer(); a.h.lost = true; for (let i = 0; i < 60; i++) a.at(...a.on(true)); assert.equal(a.g.score, 0);
  const b = pointer(); let n = 0; for (; n < 80 && !b.g.quiz_.done; n++) { const [x, y] = b.on(true); b.at(n % 6 < 5 ? x : x + 200, y); } assert.ok(b.g.quiz_.right, 'titreyen parmak cevap veremedi');
});
test('sayı balonları: yanlış cevap anlatılırken süre durur, soru üç soru sonra yeniden gelir, iki yanlış kolaylaştırır', () => {
  const s = quizzer('topla'), { g } = s; g.level = 3; const { key } = g.quiz_; answer(s, false); const left = g.left; s.step(120); assert.ok(g.quiz_.done && Math.abs(g.left - left) < .15, 'süre aktı'); s.step(100);
  for (let i = 0; i < 2; i++) { s.step(40); assert.notEqual(g.quiz_.key, key); answer(s, true); s.step(80); } s.step(40); assert.equal(g.quiz_.key, key); assert.equal(g.level, 3); answer(s, false); s.step(260); answer(s, false); assert.equal(g.level, 2);
});
test('sayı balonları: yanlışın açıklaması ekrana sığar, doğru balonu örtmez', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [768, 1024]]) for (const why of [['+', 9, 11], ['−', 20, 3], ['×', 9, 10], ['×', 7, 7]]) {
    const s = quizzer('topla', W, H), { g } = s; g.quiz_.why = why; answer(s, false); s.step(60); const P = g.quizPlace(), w = g.quizWhy(), end = P.y + P.h / 2 + w.h, b = g.quizSpots().find(o => o.b.n === g.quiz_.n);
    assert.ok(w.x - w.c / 2 >= P.x - P.w / 2 && w.x + (w.cols - .5) * w.c <= P.x + P.w / 2, `${W} ${why} yandan taştı`); assert.ok(b.y - b.r * 1.15 >= end - 1 && b.y + b.r <= H, `${W}x${H} ${why} balon ${b.y} ${end}`);
  }
});
test('sayı balonları: sakin sürümde süre yok, yanlış balon söner, on soruda biter', () => {
  const s = quizzer('sakin'), { g } = s; assert.ok(!g.def.time); const { key } = g.quiz_; answer(s, false); assert.ok(!g.quiz_.done && g.quiz_.key === key && g.quiz_.balloons.some(b => b.off)); assert.equal(g.score, 0);
  for (let i = 0; i < 10; i++) { assert.ok(!g.over, `${i}`); answer(s, true); s.step(200); } assert.ok(g.over); assert.equal(g.score, 19);
});

// --- Havada harf çiz ---
const tracer = (mode, W = 1280, H = 720) => { const g = new Game('trace', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
// Bir harfi gerçek dokunuşlarla çizer; shift, çizginin ne kadar yanından gidildiğidir.
const write = (s, every = 4, shift = 0) => { const { g, t, step } = s, { S, x, y } = g.tracePlace(), c = g.trace_.c; for (const P of strokes(c)) { const at = p => [x + (p.x + shift) * S, y + (p.y + shift) * S]; t.press(1, ...at(P[0])); step(2); for (let i = 1; i < P.length; i += every) { t.move(1, ...at(P[i])); step(); } t.move(1, ...at(P.at(-1))); step(2); t.release(1); step(2); } };

test('harf çiz: bütün dillerin bütün harfleri tanımlı, kutunun içinde ve çizilebilir', () => {
  const all = new Set(LANGS.flatMap(l => ['yol', 'buyuk', 'kucuk', 'rakam'].flatMap(m => symbols(m, texts(l.id ?? l.code ?? l).play.alphabet)))); assert.ok(all.size > 80, `${all.size}`);
  for (const c of all) for (const P of strokes(c)) { assert.ok(P.length >= 1, c); for (const p of P) assert.ok(p.x > -.02 && p.x < 1.02 && p.y > -.1 && p.y < 1.03, `${c} taştı: ${p.x} ${p.y}`); for (let i = 1; i < P.length; i++) assert.ok(Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) < .02, `${c} kopuk`); }
  assert.deepEqual(symbols('kucuk', 'HIİÇ'), ['h', 'ı', 'i', 'ç']); assert.deepEqual(symbols('kucuk', 'HI'), ['h', 'i']);
  for (const every of [4, 12]) for (const c of all) { const s = tracer('buyuk'); s.g.trace_.c = c; write(s, every); assert.ok(s.g.trace_.done, `${c} bitmedi (${every})`); if (every === 4) assert.equal(s.g.trace_.marks[0], 3, c); }
});

test('harf çiz: beş çizimde oyun biter, yandan giden az yıldız alır, boş yere dokunmak ilerletmez', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) { const s = tracer('buyuk', W, H), { g, t, step } = s, seen = []; t.press(1, 3, H - 3); step(5); t.release(1); step(2); assert.equal(g.trace_.k, -1); for (let i = 0; i < 5; i++) { assert.ok(!g.over); seen.push(g.trace_.c); write(s); step(110); } assert.equal(new Set(seen).size, 5); assert.ok(g.over); assert.equal(g.score, 15); }
  const s = tracer('buyuk'); s.g.trace_.c = 'O'; write(s, 4, .055); assert.ok(s.g.trace_.done); assert.ok(s.g.trace_.marks[0] < 3);
});

test('harf çiz: ortadan başlayan ya da yarıda bırakan parmak harfi bitirmez, iz bekler', () => {
  const s = tracer('buyuk'), { g, t, step } = s; g.trace_.c = 'O'; const P = strokes('O')[0], { S, x, y } = g.tracePlace(), at = p => [x + p.x * S, y + p.y * S], mid = P.length >> 1;
  t.press(1, ...at(P[mid])); step(3); assert.equal(g.trace_.k, -1); t.release(1); step(2);
  t.press(1, ...at(P[0])); step(2); for (let i = 0; i < mid; i += 3) { t.move(1, ...at(P[i])); step(); } const k = g.trace_.k; assert.ok(k > mid - 8); t.move(1, x + S / 2, y + S / 2); step(5); assert.ok(g.trace_.k - k < 8); t.release(1); step(20); assert.ok(!g.trace_.done);
  const b = g.turned(844, 390); b.wait = 0; assert.equal(b.trace_.k, g.trace_.k);
});

test('harf çiz: yalnızca ok tuşlarıyla bütün harfler biter', () => {
  for (const c of ['L', 'S', 'O', 'B', 'İ', 'g', '8', 'yol5']) { const { g, t, step } = tracer('buyuk'); g.trace_.c = c; let n = 0; const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']; while (!g.trace_.done && n++ < 4000) { const k = keys[(n / 6 | 0) % 4]; t.key(k, true, g); step(); t.key(k, false, g); } assert.ok(g.trace_.done, c); }
});

test('harf çiz: kamerada titreyen parmakla da çizilir', () => {
  for (const c of ['A', 'S', 'e', '8']) { const g = new Game('trace', 1280, 720, null, { mode: 'buyuk' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 5, y: 5 })) }; g.wait = 0; g.update(1 / 30, [h]); g.trace_.c = c; const { S, x, y } = g.tracePlace(); let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647 - .5;
    for (const P of strokes(c)) for (let i = 0; i < P.length + 6; i += 3) { const p = P[Math.min(i, P.length - 1)]; h.l[8] = { x: x + (p.x + rnd() * .08) * S, y: y + (p.y + rnd() * .08) * S }; g.update(1 / 30, [h]); } assert.ok(g.trace_.done, c); }
});

// --- Kayıp oyuncaklar ---
const seeker = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('seek', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(touch ? 40 : 0); return { g, t, step }; };
const wanted = (g, right = true) => g.seekSpots().find(s => !s.t.gone && (s.t.kind === g.seek_.target) === right);

test('kayıp oyuncaklar: aranan oyuncak hep odada, yerler çakışmaz ve ekrandan taşmaz', () => {
  for (const [W, H] of [[1280, 720], [844, 390], [640, 1280], [390, 844], [640, 480]]) for (const mode of ['bul', 'golge', 'dolap', 'fener']) for (let L = 1; L <= 5; L++) {
    const { g } = seeker(mode, W, H); g.level = L; g.seekRoom(); const S = g.seekSpots(), P = g.seekPlace(); assert.equal(S.filter(s => s.t.kind === g.seek_.target).length, 1); assert.equal(new Set(S.map(s => s.t.kind)).size, S.length); assert.ok(g.seek_.goal < S.length); if (mode === 'dolap') assert.ok(S.every(s => s.t.at < 8));
    for (const a of S) { assert.ok(a.x - a.r >= 0 && a.x + a.r <= W && a.y + a.r <= H + 1, `${W}x${H} taştı`); assert.ok(a.y - a.r > P.card.y + P.card.s / 2 || Math.abs(a.x - P.card.x) > P.card.s / 2 + a.r, `${W}x${H} karta bindi`); assert.ok(Math.hypot(a.x - P.mirror.x, a.y - P.mirror.y) > a.r + P.mirror.rx * .8, 'aynaya bindi'); for (const b of S) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 1.9, `${W}x${H} ${a.t.at} ile ${b.t.at} çakıştı`); }
  }
});

test('kayıp oyuncaklar: doğru dokunuş puan verir, yanlış puanı düşürmez, oda toplanınca yenisi gelir', () => {
  for (const [W, H] of [[1280, 720], [390, 844]]) { const s = seeker('bul', W, H), { g, step } = s; let q = wanted(g, false); tap(s, q.x, q.y); assert.equal(g.score, 0); const goal = g.seek_.goal; for (let i = 0; i < goal; i++) { q = wanted(g); tap(s, q.x, q.y); assert.ok(g.score > i); step(60); } assert.equal(g.level, 2); assert.equal(g.seek_.found, 0); }
});

test('kayıp oyuncaklar: dolap açılıp kapanır, içindeki bulununca sayılır', () => {
  const s = seeker('dolap'), { g, step } = s; let q = wanted(g, false); tap(s, q.x, q.y); step(20); assert.ok(q.t.open > .9); assert.equal(g.score, 0); step(120); assert.equal(q.t.open, 0); q = wanted(g); tap(s, q.x, q.y); assert.equal(g.score, 1); step(60); assert.ok(q.t.gone && q.t.open > .9);
});

test('kayıp oyuncaklar: üç boyutlu oda aynı oyunu çizer, kapalı dolaptaki oyuncağı göstermez, eşyalar çakışmaz', () => {
  const x = new Proxy({}, { get: (_, k) => k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
  const old = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => x }) }; try {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [1024, 768]]) for (const mode of ['bul', 'golge', 'dolap', 'fener']) {
    const s = seeker(mode, W, H), { g, step } = s, calls = []; g.shadowOf = () => ({}); g.view = { scene: { render: o => { calls.push(o); return {}; } } }; g.seekDraw(x); let o = calls.pop(); assert.equal(o.doors.length, 8); assert.equal(o.cam, false);
    if (mode === 'dolap') { assert.ok(o.doors.every(v => v === 0)); assert.equal(o.toys.length, 0); const q = wanted(g, false); tap(s, q.x, q.y); step(20); g.seekDraw(x); o = calls.pop(); assert.ok(o.doors[q.t.at] > .9); assert.deepEqual(o.toys.map(t => t.kind), [q.t.kind]); }
    else { assert.ok(o.doors.every(v => v === 1)); assert.equal(o.toys.length, g.seek_.toys.length); const q = wanted(g), n = o.toys.length; if (mode !== 'fener') { tap(s, q.x, q.y); g.seekDraw(x); o = calls.pop(); assert.equal(o.toys.length, n - 1); assert.equal(o.mood, 'sevinc'); } }
    // Yerdeki oyuncaklar komşu eşyanın üstüne binmez.
    const P = g.seekPlace(); if (!P.tall) for (const i of [8, 9]) for (let j = 0; j < 8; j++) if (P.at[j].y > P.floor) assert.ok(Math.abs(P.at[i].x - P.at[j].x) > P.cw / 2 + P.r, `${W}x${H} ${i}-${j}`);
  } } finally { globalThis.document = old; }
});

test('kayıp oyuncaklar: kamerada düğmelerin altında kalan çadıra oyuncak konmaz, tur yine tamamlanır', () => {
  for (const mode of ['bul', 'golge', 'dolap', 'fener']) for (const L of [1, 5]) for (let k = 0; k < 20; k++) { const { g } = seeker(mode, 720, 960, false); g.level = L; g.seekRoom(); const S = g.seek_; assert.ok(S.toys.every(t => t.at !== 7)); assert.ok(S.goal < S.toys.length); assert.ok(S.toys.some(t => t.kind === S.target)); }
});

test('kayıp oyuncaklar: kamerada ve fenerde üstünden geçmek seçmez, durmak seçer', () => {
  for (const mode of ['bul', 'dolap', 'fener']) { const g = new Game('seek', 1280, 720, null, { mode }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 640, y: 20 })) }; g.wait = 0; for (let i = 0; i < 40; i++) g.update(1 / 60, [h]); const q = wanted(g);
    for (let i = -20; i < 20; i++) { h.l[8] = { x: q.x + i * 22, y: q.y }; g.update(1 / 60, [h]); } assert.equal(g.score, 0, mode); h.l[8] = { x: q.x + 5, y: q.y }; for (let i = 0; i < 40; i++) g.update(1 / 60, [h]); assert.equal(g.score, 1, mode); }
  const { g, t, step } = seeker('fener'), q = wanted(g); t.press(1, q.x, q.y); step(10); assert.equal(g.score, 0); step(30); assert.equal(g.score, 1);
  const b = g.turned(390, 844); assert.equal(b.seek_, g.seek_);
});

// --- Eşini bul ---
const pairer = (mode, W = 1280, H = 720) => { const g = new Game('pairs', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(150); return { g, t, step }; };
const flip = (s, i) => { const p = s.g.pairsSpots()[i]; tap(s, p.x, p.y); }, mateOf = (g, i) => g.pairs_.cards.findIndex((c, j) => j !== i && c.k === g.pairs_.cards[i].k), shut = g => g.pairs_.cards.findIndex(c => !c.won && !c.open);

test('eşini bul: her kartın tek eşi var, kartlar ekrana sığar ve dokunacak kadar büyük', () => {
  for (const [W, H] of [[1280, 720], [844, 390], [640, 1280], [640, 480], [390, 844]]) for (const mode of ['resim', 'sayi', 'robot', 'iki']) { const { g } = pairer(mode, W, H); for (let r = 0; r < (g.pairsDuel() ? 1 : 3); r++) { if (r) g.pairsDeal(); const C = g.pairs_.cards, S = g.pairsSpots(); assert.equal(C.length, g.pairsDuel() ? 18 : [6, 8, 12][r]); for (let i = 0; i < C.length; i++) { assert.equal(C.filter(c => c.k === C[i].k).length, 2); if (mode === 'sayi') assert.notEqual(C[i].form, C[mateOf(g, i)].form); assert.ok(S[i].x - S[i].r >= 0 && S[i].x + S[i].r <= W && S[i].y - S[i].r > 0 && S[i].y + S[i].r <= H); assert.ok(S[i].r * 2 > Math.min(W, H) * .15, 'kart küçük'); } } }
});

test('eşini bul: eş kalır, eş olmayan kapanır, üç masa bitince oyun biter', () => {
  for (const mode of ['resim', 'sayi']) { const s = pairer(mode), { g, step } = s; const bad = g.pairs_.cards.findIndex((c, i) => i && c.k !== g.pairs_.cards[0].k); flip(s, 0); flip(s, bad); assert.equal(g.pairs_.open.length, 2); flip(s, mateOf(g, 0)); assert.equal(g.pairs_.open.length, 2, 'üçüncü kart açıldı'); step(120); assert.equal(g.pairs_.miss, 1); assert.ok(!g.pairs_.cards[0].open && g.score === 0);
    let n = 0; while (!g.over && n++ < 40) { const i = shut(g); if (i >= 0 && !g.pairs_.end) { flip(s, i); flip(s, mateOf(g, i)); } step(60); if (g.pairs_.peek) step(150); } assert.ok(g.over); assert.equal(g.score, 13 + 15); }
});

test('eşini bul: iki kişide sıra yanlışta geçer, eş bulan yine oynar', () => {
  const s = pairer('iki'), { g, step } = s; let i = shut(g); flip(s, i); flip(s, mateOf(g, i)); step(60); assert.deepEqual([g.pairs_.turn, g.pairs_.wins[0]], [0, 1]); i = shut(g); flip(s, i); flip(s, g.pairs_.cards.findIndex((c, j) => !c.won && j !== i && c.k !== g.pairs_.cards[i].k)); step(120); assert.equal(g.pairs_.turn, 1); i = shut(g); flip(s, i); flip(s, mateOf(g, i)); step(60); assert.deepEqual(g.pairs_.wins, [1, 1]); assert.equal(g.score, 1); const b = g.turned(390, 844); assert.equal(b.pairs_, g.pairs_);
});

test('eşini bul: robot kendi başına oynar, sırası bitince bırakır ve oyun hep biter', () => {
  let bot = 0, games = 30; for (let k = 0; k < games; k++) { const s = pairer('robot'), { g, step } = s; let n = 0; while (!g.over && n++ < 600) { if (g.pairs_.turn === 0 && !g.pairs_.end && g.pairs_.open.length < 2) { const open = g.pairs_.cards.map((c, i) => i).filter(i => !g.pairs_.cards[i].won && !g.pairs_.cards[i].open); flip(s, open[Math.random() * open.length | 0]); } step(30); } assert.ok(g.over, 'bitmedi'); assert.equal(g.pairs_.wins[0] + g.pairs_.wins[1], 9); assert.equal(g.score, g.pairs_.wins[0]); bot += g.pairs_.wins[1]; } assert.ok(bot / games > 4.5 && bot / games < 8.8, `robot ortalaması ${bot / games}`);
});

test('eşini bul: kamerada üstünden geçmek açmaz, durmak açar', () => {
  const g = new Game('pairs', 1280, 720, null, { mode: 'resim' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }; g.wait = 0; for (let i = 0; i < 150; i++) g.update(1 / 60, [h]); const S = g.pairsSpots(); for (let i = 0; i < 50; i++) { h.l[8] = { x: i * 26, y: S[0].y }; g.update(1 / 60, [h]); } assert.equal(g.pairs_.open.length, 0); h.l[8] = { x: S[0].x, y: S[0].y }; for (let i = 0; i < 120; i++) g.update(1 / 60, [h]); assert.deepEqual(g.pairs_.open, [0]);
});

// --- Üçlü sıra ---
const rower = (mode, W = 1280, H = 720) => { const g = new Game('row', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const place3 = (s, i) => { const p = s.g.rowSpots()[i]; tap(s, p.x, p.y); };

test('üçlü sıra: sekiz sıra tanınır, tahta ekrana sığar, dolu kareye taş konmaz', () => {
  assert.equal(LINES.length, 8); for (const l of LINES) { const B = Array(9).fill(null); for (const i of l) B[i] = 1; assert.deepEqual(winner(B), l); } assert.equal(winner(Array(9).fill(null)), null);
  for (const [W, H] of [[1280, 720], [844, 390], [640, 1280], [390, 844], [640, 480]]) { const s = rower('iki', W, H), { g } = s, P = g.rowPlace(); assert.ok(P.x > 0 && P.x + P.S < W && P.y > P.chips.y + Math.min(W, H) * .066 && P.y + P.S < H, `${W}x${H}`); place3(s, 4); assert.equal(g.row_.turn, 1); place3(s, 4); assert.equal(g.row_.turn, 1); assert.equal(g.row_.B[4], 0); }
});

test('üçlü sıra: iki kişi sırayla oynar, üç el kazanan maçı bitirir, başlayan değişir', () => {
  const s = rower('iki'), { g, step } = s; let n = 0; while (!g.over && n++ < 6) { const first = g.row_.turn; assert.equal(first, g.row_.round % 2); for (const i of first === 0 ? [0, 3, 1, 4, 2] : [3, 0, 8, 1, 7, 2]) place3(s, i); assert.deepEqual(g.row_.line, [0, 1, 2]); step(130); } assert.ok(g.over); assert.deepEqual(g.row_.wins, [3, 0]); assert.equal(g.score, 3);
});

test('üçlü sıra: kayan taşlarda herkesin en çok üç taşı kalır, en eskisi kalkar', () => {
  const s = rower('kayan'), { g } = s, Q = g.row_, put = (i, who) => { Q.turn = who; g.rowPut(i); }; for (const [i, w] of [[0, 0], [1, 1], [2, 0], [3, 1], [4, 0], [6, 1], [7, 0]]) put(i, w); assert.equal(Q.B[0], null); assert.equal(Q.B.filter(v => v === 0).length, 3); assert.equal(Q.B[7], 0); put(8, 1); assert.equal(Q.B[1], null);
});

test('üçlü sıra: robot kurala uyar, kolay robot çoğunlukla yenilir, zor robot yenilebilir, maç hep biter', () => {
  const rate = {}; for (const mode of ['kolay', 'zor', 'kayan']) { let won = 0, all = 0; for (let k = 0; k < 100; k++) { const s = rower(mode), { g, step } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.row_; if (Q.turn === 0 && !Q.end) { const free = Q.B.map((v, i) => i).filter(i => Q.B[i] === null), can = who => free.find(i => { const C = [...Q.B]; if (mode === 'kayan' && Q.order[who].length === 3) C[Q.order[who][0]] = null; C[i] = who; return winner(C); }); place3(s, can(0) ?? can(1) ?? (free.includes(4) ? 4 : free[Math.random() * free.length | 0])); } step(20); } assert.ok(g.over, mode); won += g.row_.wins[0]; all += g.row_.round + 1; } rate[mode] = won / all; }
  assert.ok(rate.kolay > .6 && rate.kayan > .5, JSON.stringify(rate)); assert.ok(rate.zor > .05 && rate.zor < rate.kolay, JSON.stringify(rate));
});

test('üçlü sıra: kamerada üstünden geçmek taş koymaz, durmak koyar; dönünce maç sürer', () => {
  const g = new Game('row', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }; g.wait = 0; g.update(1 / 60, [h]); const S = g.rowSpots(); for (let i = 0; i < 50; i++) { h.l[8] = { x: i * 26, y: S[4].y }; g.update(1 / 60, [h]); } assert.ok(g.row_.B.every(v => v === null)); h.l[8] = { x: S[4].x, y: S[4].y }; for (let i = 0; i < 40; i++) g.update(1 / 60, [h]); assert.equal(g.row_.B[4], 0); assert.equal(g.turned(390, 844).row_, g.row_);
});

// --- Hava hokeyi ---
const icer = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('hockey', W, H, null, { touch, mode }), t = new Touch(); g.wait = 0; const step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; step(1); return { g, t, step, Q: g.hockey_ }; };

test('hava hokeyi: masa her ekrana sığar, disk masadan çıkmaz, tokmak kendi yarısında kalır', () => {
  for (const [W, H] of [[1280, 720], [844, 390], [640, 1280], [390, 844], [640, 480]]) for (const mode of ['zor', 'cift', 'iki']) {
    const { g, t, step, Q } = icer(mode, W, H), P = g.hockeyPlace(); assert.ok(P.x > 0 && P.x + P.w < W && P.y > P.chips.y + Math.min(W, H) * .066 && P.y + P.h < H * .92, `${W}x${H}`); t.press(1, W / 2, H / 2); t.press(2, W / 3, H / 3);
    for (let i = 0; i < 1500 && !g.over; i++) { t.move(1, Math.random() * W, Math.random() * H); if (i % 7 === 0) t.move(2, Math.random() * W, Math.random() * H); step(); for (const p of Q.pucks) assert.ok(p.v > .05 && p.v < .95 && p.u > -.06 && p.u < P.L + .06 && Math.hypot(p.vu, p.vv) < 2.6, `${W}x${H} ${mode} ${JSON.stringify(p)}`); assert.ok(Q.mallets[0].u < P.L / 2 + .1 && Q.mallets[1].u > P.L / 2 - .1); }
  }
});

test('hava hokeyi: çarpışan iki disk birbirini duvarın dışına itmez', () => {
  const { g, Q } = icer('cift'), [a, b] = Q.pucks; for (const [u, v] of [[1, .062], [1, .938], [.062, .1], [Q.L - .062, .9]]) for (let i = 0; i < 24; i++) { const k = i / 24 * Math.PI * 2; Object.assign(a, { u, v, vu: 0, vv: 0, wait: 0 }); Object.assign(b, { u: u + Math.cos(k) * .03, v: v + Math.sin(k) * .03, vu: 0, vv: 0, wait: 0 }); g.hockeyClash(a, b); for (const p of [a, b]) assert.ok(p.v > .06 && p.v < .94 && p.u > .06 && p.u < Q.L - .06, `${u} ${v} ${i}`); }
});

test('hava hokeyi: vurulan disk karşıya gider, gol sayılır, disk golü yiyenin önüne konur', () => {
  const { g, step, Q } = icer('iki'), p = Q.pucks[0]; Object.assign(p, { wait: 0, u: .6, v: .5, vu: 0, vv: 0 }); Object.assign(Q.mallets[1], { v: .1 }); const at = g.hockeyPlace().at(.75, .5), h = { hs: 90, tap: false, l: Array.from({ length: 21 }, () => ({ ...at })) }; for (let i = 0; i < 90 && !Q.wins[0]; i++) g.update(1 / 60, [h]); assert.deepEqual(Q.wins, [1, 0]); assert.ok(p.u > Q.L / 2 && p.wait > 0); assert.equal(g.score, 1); step(1);
});

test('hava hokeyi: hızlı vuruş diskin içinden geçmez, sıkışan disk kurtulur', () => {
  const { g, t, step, Q } = icer('iki'), p = Q.pucks[0], P = g.hockeyPlace(); Object.assign(p, { wait: 0, u: .5, v: .5, vu: 0, vv: 0 }); const a = P.at(.1, .5), b = P.at(.9, .5); t.press(1, a.x, a.y); step(20); t.move(1, b.x, b.y); step(6); assert.ok(p.u > Q.mallets[0].u);
  Object.assign(p, { u: .062, v: .062, vu: 0, vv: 0 }); const c = P.at(0, 0); t.move(1, c.x, c.y); step(60); assert.ok(Math.hypot(p.u - Q.mallets[0].u, p.v - Q.mallets[0].v) > .15); t.clear(); Object.assign(p, { u: .062, v: .062, vu: 0, vv: 0 }); Object.assign(Q.mallets[0], { u: .5, v: .5 }); step(400); assert.ok(p.u > .1 || p.v > .1);
});

test('hava hokeyi: klavyede iki oyuncu ayrı tokmak götürür, robota karşı iki takım tuş da olur', () => {
  const { g, t, step, Q } = icer('iki'); const [a, b] = Q.mallets.map(m => m.v); assert.ok(t.key('w', true, g) && t.key('ArrowDown', true, g)); step(10); assert.ok(Q.mallets[0].v < a - .05 && Q.mallets[1].v > b + .05); assert.equal(t.cur, null);
  const s = icer('kolay', 390, 844), u = s.Q.mallets[0].u; s.t.key('ArrowUp', true, s.g); s.step(10); assert.ok(s.Q.mallets[0].u > u + .05);
});

test('hava hokeyi: maç hep biter, robotlar yenilebilir, zor robot daha iyidir; oynamayan yenilir', () => {
  const play = (mode, idle) => {
    const { g, t, step, Q } = icer(mode), P = g.hockeyPlace(), m = Q.mallets[0]; let n = 0, u = .25, v = .5, off = 0, p; if (!idle) t.press(1, 100, 300);
    // Yapay oyuncu yavaş bir çocuk gibidir: diski yarım saniyede bir görür, eli ağırdır, nişanı şaşar.
    while (!g.over && n < 60 * 1800) { if (!idle) { if (n % 30 === 0) { off = (Math.random() - .5) * .8; p = { ...Q.pucks.toSorted((a, b) => a.u - b.u)[0] }; } p.u += p.vu / 60; p.v += p.vv / 60; let gu = .28, gv = .5 + (p.v - .5) * .6; if (p.u < P.L / 2 && p.wait <= 0) { if (p.u < m.u) { gu = .1; gv = p.v + (p.v > .5 ? -.2 : .2); } else if (p.vu > -.9) { const to = .5 + off * 2, q = Math.hypot(P.L - p.u, to - p.v); gu = p.u - (P.L - p.u) / q * .05; gv = p.v - (to - p.v) / q * .08 + off * .3; } } const d = Math.hypot(gu - u, gv - v) || 1, s = Math.min(1, .6 / 60 / d); u += (gu - u) * s; v += (gv - v) * s; const at = P.at(u, v); t.move(1, at.x, at.y); } step(); n++; }
    assert.ok(g.over, `${mode} ${idle} bitmedi ${Q.wins}`); assert.equal(Math.max(...Q.wins), 5); return Q.wins[0] > Q.wins[1];
  };
  const rate = {}; for (const mode of ['kolay', 'zor', 'cift']) { rate[mode] = Array.from({ length: 40 }, () => play(mode)).filter(Boolean).length / 40; assert.ok(Array.from({ length: 5 }, () => play(mode, true)).filter(Boolean).length < 3, mode); }
  assert.ok(rate.kolay > .8 && rate.cift > .2 && rate.zor < rate.kolay && rate.zor > .05, JSON.stringify(rate));
});

test('hava hokeyi: ekran dönünce maç sürer', () => { const { g, Q } = icer('kolay'); Q.wins = [2, 1]; const d = g.turned(390, 844); d.wait = 0; d.update(1 / 60, []); assert.deepEqual(d.hockey_.wins, [2, 1]); const L = d.hockeyPlace().L; for (const o of [...d.hockey_.pucks, ...d.hockey_.mallets]) assert.ok(o.u > 0 && o.u < L); });

test('hava hokeyi: üç boyutlu sahne varken parmak masaya kameranın gördüğü yerden iner', () => {
  const { g, Q } = icer('iki'); let built = 0; g.view = { scene: { build: () => { built++; }, see: (u, v) => ({ x: 100 + u * 300 + v * 40, y: 200 + v * 250 }), from: (x, y) => { const v = (y - 200) / 250; return { u: (x - 100 - v * 40) / 300, v }; } } };
  const P = g.hockeyPlace(), at = P.at(.6, .7), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ ...at })) }; assert.ok(built > 0); Object.assign(Q.pucks[0], { u: 1.6, v: .2, wait: 9 }); for (let i = 0; i < 60; i++) g.update(1 / 60, [h]); assert.ok(Math.abs(Q.mallets[0].u - .6) < .01 && Math.abs(Q.mallets[0].v - .7) < .01, JSON.stringify(Q.mallets[0]));
});

// --- Boyama kitabı ---
const painter = (mode, W = 1280, H = 720) => { const g = new Game('color', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; step(2); const place = i => { const l = labels(g.color_.id)[i], P = g.colorPlace(); return { x: P.x + l.x * P.S, y: P.y + l.y * P.S }; }; return { g, t, step, place }; };

test('boyama: her alan görünür ve parmağa yeter, renkleri tanımlı, her türde beş resim var', () => {
  const kinds = {}; for (const [id, p] of Object.entries(PICTURES)) { kinds[p.on] = (kinds[p.on] || 0) + 1; assert.ok(p.areas.length >= 8 && p.areas.length <= 14, id); labels(id).forEach((l, i) => { assert.ok(l.r > .04, `${id} ${i}: ${l.r.toFixed(3)}`); assert.equal(areaAt(id, l.x, l.y), i); assert.ok(p.areas[i][1] < 9, 'beyaz verilmez'); }); } assert.deepEqual(kinds, { hayvan: 5, tasit: 5, doga: 5 });
});

test('boyama: kağıt, boyalar ve ok her ekrana sığar, üst üste binmez', () => {
  for (const m of ['doga', 'ornek', 'sakin']) for (const [W, H] of [[1280, 720], [844, 390], [640, 1280], [390, 844], [720, 1280], [640, 480], [768, 1024], [640, 960], [820, 1180]]) { const { g } = painter(m, W, H), P = g.colorPlace(), o = P.model; assert.ok(P.S > Math.min(W, H) * .54, `${m} ${W}x${H} kağıt küçük`); assert.equal(!!P.undo, m === 'doga'); assert.equal(!!o, m === 'ornek'); if (o) assert.ok(o.S > Math.min(W, H) * .16 && o.x > 0 && o.x + o.S < W && (o.x + o.S < P.x || o.x > P.x + P.S || o.y + o.S < P.y) && Math.hypot(Math.max(o.x - P.next.x, 0, P.next.x - o.x - o.S), Math.max(o.y - P.next.y, 0, P.next.y - o.y - o.S)) > P.nr, `${W}x${H} örnek`); const all = [...P.paints.map(p => ({ ...p, r: P.r * 1.1 })), { ...P.next, r: P.nr }, ...(P.undo ? [{ ...P.undo, r: P.nr }] : [])]; all.forEach((a, i) => { assert.ok(a.x - a.r > 0 && a.x + a.r < W && a.y - a.r > 0 && a.y + a.r < H, `${W}x${H} ${i}`); const dx = Math.max(P.x - a.x, 0, a.x - P.x - P.S), dy = Math.max(P.y - a.y, 0, a.y - P.y - P.S); assert.ok(Math.hypot(dx, dy) > a.r, `${W}x${H} ${i} kağıda biniyor`); all.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * .97, `${W}x${H} ${i}`)); }); }
});

test('boyama: seçilen renk dokunulan alana dolar, değiştirilir, resim bitince kutlanır ve saklanır', () => {
  const s = painter('hayvan'), { g, step, place } = s, P = g.colorPlace(), id = g.color_.id, n = PICTURES[id].areas.length; tap(s, P.paints[6].x, P.paints[6].y); assert.equal(g.color_.pick, 6); let a = place(1); tap(s, a.x, a.y); assert.equal(g.color_.paint[1], 6); tap(s, P.paints[2].x, P.paints[2].y); tap(s, a.x, a.y); assert.equal(g.color_.paint[1], 2);
  for (let i = 0; i < n; i++) { a = place(i); tap(s, a.x, a.y); } assert.equal(g.score, 1); step(300); assert.equal(g.color_.id, id, 'biten resim kendiliğinden gitmez'); tap(s, P.next.x, P.next.y); assert.notEqual(g.color_.id, id); assert.deepEqual(g.color_.paint, {}); for (let i = 0; i < 4; i++) tap(s, P.next.x, P.next.y); assert.equal(g.color_.id, id); assert.equal(Object.keys(g.color_.paint).length, n);
});

test('boyama: sayıyla boyamada yalnızca doğru renk tutar, biten resimden sonra yenisi gelir', () => {
  const s = painter('sayi'), { g, step, place } = s, P = g.colorPlace(), seen = new Set(); for (let k = 0; k < 16; k++) { const id = g.color_.id, areas = PICTURES[id].areas; seen.add(id); assert.deepEqual(g.color_.paint, {}); const wrong = areas.findIndex(a => a[1] !== g.color_.pick), w = place(wrong); tap(s, w.x, w.y); assert.equal(g.color_.paint[wrong], undefined); areas.forEach((a, i) => { const c = P.paints[a[1]], p = place(i); tap(s, c.x, c.y); tap(s, p.x, p.y); assert.equal(g.color_.paint[i], a[1], `${id} ${i}`); }); step(270); } assert.equal(g.score, 16); assert.equal(seen.size, 15); assert.ok(!g.over);
});

test('boyama: basılı parmak boş alanları doldurur, dolu alanı bozmaz', () => { const { g, t, step, place } = painter('tasit'); let a = place(0); t.press(1, a.x, a.y); step(3); g.color_.pick = 3; a = place(7); t.move(1, a.x, a.y); step(20); assert.equal(g.color_.paint[7], 3); a = place(0); t.move(1, a.x, a.y); step(20); assert.equal(g.color_.paint[0], 0); });

test('boyama: geri al son boyayı siler, aynı resim iki kez puan vermez', () => {
  const s = painter('hayvan'), { g, place } = s, P = g.colorPlace(), n = PICTURES[g.color_.id].areas.length, at = i => { const a = place(i); tap(s, a.x, a.y); }, undo = () => tap(s, P.undo.x, P.undo.y); at(1); tap(s, P.paints[4].x, P.paints[4].y); at(1); undo(); assert.equal(g.color_.paint[1], 0); undo(); assert.equal(g.color_.paint[1], undefined); undo();
  for (let i = 0; i < n; i++) at(i); assert.equal(g.score, 1); undo(); assert.equal(g.color_.full, false); at(n - 1); assert.equal(g.color_.full, true); assert.equal(g.score, 1);
});

test('boyama: örneğe bakarken örnekteki renk tutar, Sakin sürümde renk kendiliğinden gelir', () => {
  let s = painter('ornek'), { g, place, step } = s; const P = g.colorPlace(), areas = PICTURES[g.color_.id].areas, w = place(0); g.color_.pick = 9; tap(s, w.x, w.y); assert.equal(g.color_.paint[0], undefined); areas.forEach((a, i) => { const c = P.paints[a[1]], p = place(i); tap(s, c.x, c.y); tap(s, p.x, p.y); assert.equal(g.color_.paint[i], a[1]); }); assert.equal(g.score, 1);
  s = painter('sakin'); ({ g, place, step } = s); const id = g.color_.id; PICTURES[id].areas.forEach((a, i) => { const p = place(i); tap(s, p.x, p.y); assert.equal(g.color_.paint[i], a[1]); }); assert.equal(g.score, 1); step(270); assert.notEqual(g.color_.id, id); assert.equal(ORGAN_T.paintNames.length, 10); assert.ok(g.pops.filter(o => o.paint).length <= 1, 'renk adları üst üste binmez');
});

test('boyama: kamerada boşta duran el, kaybolan el ve titreyen parmak boyamayı bozmaz', () => {
  const g = new Game('color', 1280, 720, null, { mode: 'hayvan' }), hand = p => ({ hs: 90, l: Array.from({ length: 21 }, () => ({ ...p })) }), idle = hand({ x: 640, y: 712 }), run = (h, n) => { for (let i = 0; i < n; i++) g.update(1 / 60, h); }; run([idle], 2); const P = g.colorPlace(), l = labels(g.color_.id)[1], h = hand({ x: P.x + l.x * P.S, y: P.y + l.y * P.S });
  run([idle, h], 40); assert.equal(g.color_.paint[1], 0, 'öbür el gösterir'); run([idle], 20); const b = hand(P.paints[5]); b.lost = true; run([b], 60); assert.equal(g.color_.pick, 0, 'kaybolan el seçmez'); b.lost = false; const o = hand({ x: P.paints[5].x + P.r * 1.4, y: P.paints[5].y }); for (let i = 0; i < 6; i++) { run([b], 9); run([o], 3); } assert.equal(g.color_.pick, 5, 'titreme beklemeyi sıfırlamaz');
});

test('boyama: kamerada parmak durunca boyar, geçerken boyamaz; ekran dönünce resim kalır', () => {
  const g = new Game('color', 1280, 720, null, { mode: 'doga' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }, run = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; run(2); const P = g.colorPlace(); for (let i = 0; i < 60; i++) { h.l[8] = { x: P.x + P.S * i / 60, y: P.y + P.S * .5 }; run(1); } assert.deepEqual(g.color_.paint, {}); h.l[8] = { ...P.paints[5] }; run(45); assert.equal(g.color_.pick, 5); const l = labels(g.color_.id)[0]; h.l[8] = { x: P.x + l.x * P.S, y: P.y + l.y * P.S }; run(45); assert.equal(g.color_.paint[0], 5);
  h.l[8] = { ...P.next }; const id = g.color_.id; run(70); const id2 = g.color_.id; assert.notEqual(id2, id); run(200); assert.equal(g.color_.id, id2, 'ok üstünde bekleyen parmak resimleri art arda geçmez'); assert.equal(g.turned(390, 844).color_, g.color_);
});

// --- Robot odaları ---
const keeper = (mode, W = 1280, H = 720) => { const g = new Game('rooms', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(50); return { g, t, step }; };
const enter = (s, i) => { const p = s.g.roomsAt(i); tap(s, p.x, p.y); };
const grab = (s, i) => { const { g } = s, f = g.rooms_.fly[i]; tap(s, f.x * g.W, f.y * g.H); };

test('robot odaları: her tahtanın tek çözümü vardır, tahminsiz çözülür ve kurala uyar', () => {
  for (const n of [4, 5, 6, 7, 8, 9]) for (let k = 0; k < 12; k++) {
    const { grid, sol } = makeBoard(n, n), order = solve(n, grid); assert.deepEqual([...order].sort((a, b) => a - b), sol); assert.equal(new Set(sol.map(i => i % n)).size, n); assert.equal(new Set(sol.map(i => grid[i])).size, n); sol.forEach(i => sol.forEach(j => assert.ok(i === j || !blocked(n, grid, i).includes(j))));
    // Çözümü adım adım değil, bütün dizilişleri sayarak da denetle.
    let count = 0; const at = [], go = r => { if (r === n) { count++; return; } for (let c = 0; c < n; c++) if (!at.includes(c) && !(r && Math.abs(at[r - 1] - c) < 2) && !at.some((q, y) => grid[y * n + q] === grid[r * n + c])) { at[r] = c; go(r + 1); at.length = r; } }; go(0); assert.equal(count, 1);
    const seen = new Set(); let parts = 0; for (let i = 0; i < n * n; i++) if (!seen.has(i)) { parts++; const q = [i]; seen.add(i); while (q.length) { const a = q.pop(), r = a / n | 0, c = a % n; for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) { const b = y * n + x; if (y >= 0 && x >= 0 && y < n && x < n && grid[b] === grid[a] && !seen.has(b)) { seen.add(b); q.push(b); } } } } assert.equal(parts, n, 'her oda tek parça');
  }
});

test('robot odaları: tahta, düğmeler ve rehber her ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [844, 390], [640, 1280], [390, 844], [720, 1280], [640, 480], [640, 720], [640, 640], [640, 853]]) for (const mode of ['minik', 'usta']) { const { g } = keeper(mode, W, H), P = g.roomsPlace(), U = Math.min(W, H); assert.ok(P.x > 0 && P.x + P.S < W && P.y + P.S < H * .9 && P.S > U * .54, `${W}x${H} ${P.S / U}`); for (const b of Object.values(P.tools)) { assert.ok(b.x - P.r > 0 && b.x + P.r < W && b.y + P.r < H); assert.ok(b.x - P.r > P.x + P.S || b.y - P.r > P.y + P.S, `${W}x${H} düğme tahtada`); } assert.ok(P.guide.x - P.guide.s * .5 > -W * .03 && P.guide.y + P.guide.s * .5 < H); }
});

test('robot odaları: 2-4 yaşta odanın her karesi olur, yanlış yoktur, dört tahtadan sonra biter', () => {
  const s = keeper('minik'), { g, step } = s; let boards = 0; for (let k = 0; k < 4; k++) { const Q = g.rooms_; boards++; for (let r = 0; r < Q.k; r++) { const all = Q.grid.map((_, i) => i).filter(i => Q.grid[i] === r); enter(s, all.at(-1)); assert.equal(Q.bots.length, r + 1); enter(s, all[0]); assert.equal(Q.bots.length, r + 1, 'odaya ikinci robot girmez'); } step(110); assert.equal(Q.phase, 'catch'); step(40); Q.fly.forEach((_, i) => grab(s, i)); assert.ok(Q.fly.every(f => f.got)); step(90); } assert.equal(boards, 4); assert.ok(g.over); assert.equal(g.score, 14 + 12 + 14);
});

test('robot odaları: doğru robot satırı, sütunu ve odayı kapatır; küçükte yanlış can götürmez, büyükte üç yanlış bitirir', () => {
  let s = keeper('kolay'), Q = s.g.rooms_; const wrong = () => Q.grid.map((_, i) => i).filter(i => !Q.sol.includes(i) && Q.marks[i] === 0); for (let i = 0; i < 4; i++) enter(s, wrong()[0]); assert.equal(Q.marks.filter(m => m === 3).length, 4); assert.ok(!s.g.over); assert.equal(s.g.score, 0); enter(s, Q.sol[0]); assert.equal(s.g.score, 1); for (const j of blocked(Q.n, Q.grid, Q.sol[0])) assert.ok(Q.marks[j] === 1 || Q.marks[j] === 3);
  s = keeper('zor'); Q = s.g.rooms_; for (let i = 0; i < 3; i++) enter(s, wrong()[0]); assert.equal(Q.lives, 0); s.step(200); assert.ok(s.g.over);
});

test('robot odaları: çarpı düğmesi işaretler, ipucu doğru kareyi gösterir ve üçle sınırlıdır', () => {
  const s = keeper('zor'), { g } = s, Q = g.rooms_, P = g.roomsPlace(); tap(s, P.tools.mark.x, P.tools.mark.y); assert.ok(Q.tool); enter(s, Q.sol[1]); assert.equal(Q.marks[Q.sol[1]], 2); assert.equal(Q.bots.length, 0); enter(s, Q.sol[1]); assert.equal(Q.marks[Q.sol[1]], 0); tap(s, P.tools.mark.x, P.tools.mark.y); for (let i = 0; i < 4; i++) { tap(s, P.tools.hint.x, P.tools.hint.y); assert.ok(Q.sol.includes(Q.glow)); } assert.equal(Q.hints, 0); enter(s, Q.glow); assert.equal(Q.bots.length, 1); assert.equal(Q.glow, null);
});

test('robot odaları: usta oyunu ipuçlarıyla baştan sona oynanır, kaçan robot oyunu durdurmaz', () => { const s = keeper('usta'), { g, step } = s, sizes = []; for (let k = 0; k < 3; k++) { const Q = g.rooms_; sizes.push(Q.n); while (Q.phase === 'play') enter(s, g.roomsNext()); step(60 * 12); } assert.deepEqual(sizes, [8, 9, 10]); assert.ok(g.over); assert.equal(g.score, 27 + 9); });

test('robot odaları: kamerada durunca robot konur, uçan robot el değince yakalanır; dönünce tahta kalır', () => {
  const g = new Game('rooms', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }, run = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; g.wait = 0; run(60); const Q = g.rooms_; assert.equal(Q.phase, 'play'); const P = g.roomsPlace(); for (let i = 0; i < 40; i++) { h.l[8] = { x: P.x + P.S * i / 40, y: P.y + P.S * .4 }; run(1); } assert.equal(Q.bots.length + Q.slips, 0); for (const i of Q.sol) { h.l[8] = g.roomsAt(i); run(75); } assert.equal(Q.bots.length, Q.k); assert.equal(g.turned(390, 844).rooms_, Q); run(110); assert.equal(Q.phase, 'catch'); run(35); const f = Q.fly.find(f => !f.got); if (f) { h.l = h.l.map(() => ({ x: f.x * 1280, y: f.y * 720 })); run(2); assert.ok(f.got); }
});

test('robot odaları: kamerada kısa duruş, hızlı geçiş, kaybolan el ve ikinci el can götürmez', () => {
  const g = new Game('rooms', 720, 1280, null, { mode: 'usta' }), hand = id => ({ id, hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 1200 })) }), h = hand(1), h2 = hand(2), run = (n, list = [h]) => { for (let i = 0; i < n; i++) g.update(1 / 30, list); }; g.wait = 0; run(60);
  const Q = g.rooms_, wrong = Q.grid.map((_, i) => i).filter(i => !Q.sol.includes(i)), at = i => { const p = g.roomsAt(i); return { x: p.x, y: p.y }; };
  for (const i of wrong.slice(0, 8)) { h.l[8] = at(i); run(20); } assert.equal(Q.lives, 3, 'kısa duruş seçim değildir');
  h.lost = true; run(60); assert.equal(Q.lives, 3, 'görünmeyen el seçmez'); h.lost = false;
  h.l[8] = at(Q.sol[0]); run(12); h2.l[8] = at(wrong[20]); run(12, [h2, h]); run(30, [h, h2]); assert.equal(Q.lives, 3, 'ikinci el imleci kapmaz'); assert.deepEqual(Q.bots.map(b => b.i), [Q.sol[0]]);
  const bad = Q.grid.map((_, i) => i).find(i => !Q.sol.includes(i) && g.roomsOpen(i)); Q.rule = 0; h.l[8] = at(bad); run(70); assert.equal(Q.lives, 2); assert.ok(Q.rule > 0, 'yanlıştan sonra kural görünür');
});

test('oyun yalnızca kendi resimlerini bekler', () => { let most = 0; for (const { id } of GAMES) { const list = artOf(id); most = Math.max(most, list.length); assert.ok(list.includes(GAMES.find(g => g.id === id).icon)); for (const n of list) assert.ok(existsSync(new URL('../public/' + spriteFile(n), import.meta.url)), `${id}: ${n}`); } assert.ok(most < SPRITES.length / 2, String(most)); });
test('oyunların kendi resimleri var', () => { for (const g of GAMES) for (const n of g.art || []) assert.ok(existsSync(new URL('../public/' + spriteFile(n), import.meta.url)), n); });

test('eli öne alan oyunda el, tahtanın üstüne kameradan kesilip konur; ekran dışı el sorun çıkarmaz', () => {
  assert.ok(GAMES.find(g => g.id === 'rooms').glass); const made = [], old = globalThis.document, ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => (o[k] = v, true) });
  globalThis.document = { createElement: () => { const c = ctx(); return { getContext: () => c }; } };
  try { const x = { drawImage: (...a) => made.push(a.slice(1)) }, hand = (X, Y) => ({ hs: 60, l: Array.from({ length: 21 }, (_, i) => ({ x: X + i, y: Y + i * 2 })) }); drawFront(x, {}, [], 640, 720); assert.equal(made.length, 0); drawFront(x, {}, [hand(300, 300), hand(-400, 100)], 640, 720); assert.equal(made.length, 1); const [sx, sy, w, h] = made[0]; assert.ok(sx < 300 && sy < 300 && sx + w > 320 && sy + h > 340); } finally { globalThis.document = old; }
});

// --- Kaç parmak? ---
const counter = (mode, W = 1280, H = 720) => { const g = new Game('count', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const lifted = s => (s.g.up_ || []).flat().reduce((a, b) => a + b, 0);
const show = (s, n) => { const list = s.g.countSpots(); for (let i = 0; lifted(s) < n; i++) tap(s, list[i].x, list[i].y); };
const handsUp = (n, W = 1280, H = 720) => { const on = k => [1, 2, 3, 4, 0].map((f, i) => [f, i < k ? 1 : 0]).sort((a, b) => a[0] - b[0]).map(v => v[1]), one = (k, x, flip) => ({ hs: 90, l: handUp(on(k), x, H * .8, 160, flip) }); return n > 5 ? [one(5, W * .3, false), one(n - 5, W * .7, true)] : [one(n, W * .5, false)]; };

test('kaç parmak: çizilmiş elde kaç parmak kalktıysa o kadar sayılır, iki elde ve ters elde de', () => { for (let n = 0; n <= 10; n++) assert.equal(handsUp(n).reduce((s, h) => s + raised(h.l).filter(Boolean).length, 0), n); });

test('kaç parmak: gerçek ellerin noktalarında sayı doğru okunur', () => { const real = JSON.parse(readFileSync(new URL('eller.json', import.meta.url))); let ok = 0, all = 0; for (const [n, list] of Object.entries(real)) for (const l of list) { all++; ok += raised(l.map(([x, y, z]) => ({ x, y, z }))).filter(Boolean).length === +n; } assert.ok(all >= 60 && ok / all >= .9, `${ok}/${all}`); });

test('kaç parmak: sorular sürüme uyar, cevap 1 ile 10 arasındadır ve arka arkaya aynı cevap gelmez', () => {
  for (const [m, max] of [['bes', 5], ['on', 10], ['topla', 10], ['cikar', 9], ['tamamla', 9], ['bak', 8], ['sakin', 5]]) { let last, top = 0; for (let i = 0; i < 3000; i++) { const c = newCount(m, i % 10, last); assert.ok(c.n >= 1 && c.n <= max && c.a <= 10 && c.a >= 1, JSON.stringify(c)); assert.notEqual(c.n, last); assert.equal(c.n, m === 'topla' ? c.a + c.b : m === 'cikar' ? c.a - c.b : m === 'tamamla' ? (i % 10 < 4 ? 5 : 10) - c.a : c.a); if (m === 'topla' || m === 'cikar') assert.ok(c.b >= 1); if (i % 10 < 3) assert.ok(c.n <= 5); if (m === 'bes' && i % 10 < 3) assert.ok(c.n <= 3); last = c.n; top = Math.max(top, c.n); } assert.equal(top, max); }
});

test('kaç parmak: dokunarak on soru doğru cevaplanır, oyun biter, en çok puan 20', () => { for (const m of ['bes', 'on', 'topla', 'cikar', 'tamamla', 'bak', 'sakin']) for (const [W, H] of [[1280, 720], [640, 1280]]) { const s = counter(m, W, H), { g, step } = s; for (let k = 0; k < 10; k++) { const C = g.count_; assert.equal(C.k, k); assert.equal(lifted(s), 0); show(s, C.n); step(60); assert.ok(C.done, `${m} ${C.n}`); step(60 * 6); } assert.ok(g.over); assert.equal(g.score, 20); assert.equal(g.stars.filter(v => g.score >= v).length, 3); } });

test('kaç parmak: yanlış sayı puan götürmez, parmağa yeniden dokunmak indirir', () => { const s = counter('bes'), { g, step } = s, C = g.count_ = { ...newCount('bes', 5), n: 2, a: 2 }; show(s, 4); step(90); assert.ok(!C.done); assert.equal(C.seen, 4); assert.equal(g.score, 0); const up = g.countSpots().filter(p => g.up_[p.k][p.i]); tap(s, up[0].x, up[0].y); tap(s, up[1].x, up[1].y); assert.equal(lifted(s), 2); step(60); assert.ok(C.done); });

test('kaç parmak: çok bekleyince nesneler kendini sayar, yardımla gelen cevap bir puandır', () => { const s = counter('bes'), { g, step } = s, C = g.count_; step(60 * 13); assert.ok(C.helped && C.at >= 0); step(60 * 30); assert.ok(!g.over && !C.done); show(s, C.n); step(60); assert.equal(g.score, 1); });

test('kaç parmak: kamerada sayı sabit kalınca cevap olur, bir anlık geçiş ve titreme sayılmaz', () => {
  const g = new Game('count', 1280, 720, null, { mode: 'on' }), run = (n, h) => { for (let i = 0; i < n; i++) g.update(1 / 30, typeof h === 'function' ? h(i) : h); }; g.wait = 0; run(2, []); const C = g.count_ = { ...newCount('on', 5), n: 7, a: 7 }; assert.equal(C.seen, null);
  run(10, handsUp(7)); run(20, handsUp(6)); assert.ok(!C.done); assert.equal(C.seen, 6); run(45, i => handsUp(i % 6 === 5 ? 6 : 7)); assert.ok(C.done, 'arada bir şaşan kare cevabı engellemez'); assert.equal(g.turned(720, 1280).count_, C);
});

test('kaç parmak: kart, robot ve çizilmiş eller her ekrana sığar ve üst üste binmez', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [844, 390], [640, 1280], [390, 844], [720, 1280], [640, 480], [640, 720], [640, 853]]) for (const mode of ['bes', 'on', 'cikar', 'tamamla', 'bak', 'sakin']) { const { g } = counter(mode, W, H), P = g.countPlace(), at = `${W}x${H} ${mode}`; assert.ok(P.x > 0 && P.y > 0 && P.x + P.w < W, at); for (const o of g.countThings()) assert.ok(o.x - o.c / 2 > P.x && o.x + o.c / 2 < P.x + P.w && o.y - o.c / 2 >= P.y - 1 && o.y + o.c / 2 <= P.y + P.h + 1, at); assert.ok(P.bot.x - P.bot.s * .45 > 0 && P.bot.s > g.U * .12 && P.say.x - P.say.r * 1.2 > 0 && P.say.y + P.say.r * 1.2 < H, at); assert.ok(P.model.x + P.model.s * .45 < W && P.model.y - P.model.s * 1.1 > 0 && (P.model.y - P.model.s * 1.05 > P.y + P.h - 1 || P.model.x - P.model.s * .45 > P.x + P.w), `${at} robotun eli`); if (P.tall) assert.ok(P.bot.y - P.bot.s / 2 >= P.y + P.h, at); if (W / H > 1.5 || H / W > 1.7) for (const p of g.countSpots()) { assert.ok(p.x > 0 && p.x < W && p.y > P.y + P.h && p.y < H, `${at} parmak`); assert.ok(p.b.x > g.U * .03 && p.b.x < W - g.U * .03, `${at} parmak kenarda`); } }
});

test('kaç parmak: iki kez bulunan aynı el bir kez sayılır, yan yana iki el ayrı sayılır', () => { const [h] = handsUp(2), twin = { hs: 92, l: h.l.map((p, i) => ({ x: p.x + (i ? 9 : -45), y: p.y - (i ? 7 : 40) })) }; assert.equal(apart([h, twin]).length, 1); assert.equal(apart(handsUp(8)).length, 2); });

test('kaç parmak: on soruda sürümün bütün sayıları gelir', () => { for (let i = 0; i < 60; i++) { const used = []; for (let k = 0; k < 10; k++) used.push(newCount('bes', k, used.at(-1), used).n); assert.deepEqual([...new Set(used)].sort(), [1, 2, 3, 4, 5], used.join()); } });
test('kaç parmak: kamerada kaybolan elin eski noktaları sayılmaz, bir anlık kayıp beklemeyi bozmaz', () => {
  const play = lost => { const g = new Game('count', 1280, 720, null, { mode: 'bes' }); g.wait = 0; g.update(1 / 30, handsUp(1)); const C = g.count_ = { ...newCount('bes', 5), n: 3, a: 3 }; for (let i = 0; i < 34; i++) { const h = handsUp(3); h[0].lost = lost(i); g.update(1 / 30, h); } return C; };
  const gone = play(() => true); assert.ok(!gone.done && !gone.hold); assert.ok(play(i => i % 10 === 9).done);
});
// Kamerada iki el: open(i) i'inci parmağın o karede açık görünüp görünmediğini söyler. Eller aynı kalır, noktaları değişir.
const watcher = n => { const g = new Game('count', 1280, 720, null, { mode: 'on' }), T = [{ hs: 90 }, { hs: 90 }], put = open => { T.forEach((t, k) => { t.l = handUp([0, 1, 2, 3, 4].map(i => +open(k * 5 + i)), 1280 * (k ? .7 : .3), 576, 160, !!k); }); g.update(1 / 30, T); }; g.wait = 0; put(() => false); const C = g.count_ = { ...newCount('on', 5), n, a: n }; return { g, C, put }; };
test('kaç parmak: on parmakta her karede başka bir parmak kaçsa da sayı doğru okunur', () => {
  const { C, put } = watcher(10); for (let f = 0; f < 40; f++) put(i => (f + i) % 10 !== 0 && (f + i) % 10 !== 5); assert.equal(C.seen, 10); assert.ok(C.done);
});
test('kaç parmak: hep yanlış görülen parmak soruyu kilitlemez, ama yardım gelmeden yanlış sayı kabul edilmez', () => {
  for (const [n, miss] of [[10, [0]], [10, [4, 9]], [8, [8, 9]]]) { const { g, C, put } = watcher(n); let f = 0; for (; f < 30 * 60 && !C.done; f++) put(i => !miss.includes(i) && i < (n === 8 ? 7 : 10)); assert.ok(C.done, `${n} ${miss}`); assert.ok(f / 30 > 24, `${n} erken ${f / 30}`); assert.equal(g.score, 1); }
  const far = watcher(10); for (let f = 0; f < 30 * 50; f++) far.put(i => i < 6); assert.ok(!far.C.done, 'çok uzak sayı kabul edilmez'); const one = watcher(1); for (let f = 0; f < 30 * 50; f++) one.put(i => i < 2); assert.ok(!one.C.done);
});
test('kaç parmak: yan telefonda kart sürüm adının ve düğmelerin altına girmez', () => {
  const was = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[568, 320], [667, 375], [740, 360], [844, 390], [932, 430]]) for (const mode of ['bes', 'on', 'cikar', 'tamamla', 'bak', 'sakin']) { globalThis.innerWidth = w; globalThis.innerHeight = h; const { g } = counter(mode, w, h), P = g.countPlace();
    // Sürüm adı on dilde sağdan en çok 215 piksel, düğmeler 297 piksel yer kaplar.
    assert.ok(P.x + P.w < w - 215, `${w} ${mode}`); assert.ok(P.x > P.bot.x + P.bot.s * .3 && P.w > w * .36, `${w} ${mode} kart`); assert.ok(P.dots + g.U * .19 < w - 297, `${w} noktalar`); for (const o of g.countThings()) assert.ok(o.x - o.c / 2 >= P.x && o.x + o.c / 2 <= P.x + P.w && o.c > 20, `${w} ${mode} ${o.c}`); } } finally { [globalThis.innerWidth, globalThis.innerHeight] = was; }
});
test('kaç parmak: tamamla sürümünde boş yerler cevap kadardır ve sırayla dolar', () => { const s = counter('tamamla'), { g, step } = s, C = g.count_ = newCount('tamamla', 6), L = g.countThings(); assert.equal(L.length, 10); assert.equal(L.filter(o => o.empty).length, C.n); assert.deepEqual(L.filter(o => o.empty).map(o => o.at), [...Array(C.n).keys()]); show(s, C.n); step(60); assert.ok(C.done); });
test('kaç parmak: bak ve hatırla kartı kapanır, bekleyince yeniden açılır', () => { const s = counter('bak'), { g, step } = s, C = g.count_; assert.ok(!g.countHidden()); step(60 * 5); assert.ok(g.countHidden()); step(60 * 8); assert.ok(!g.countHidden() && C.helped); show(s, C.n); step(60); assert.equal(g.score, 1); });
test('kaç parmak: sakin sürümde yardım puan kırmaz', () => { const s = counter('sakin'), { g, step } = s, C = g.count_; step(60 * 25); assert.ok(C.at >= 0 && !C.helped); show(s, C.n); step(60); assert.equal(g.score, 2); });

// --- Devre kur ---
const wirer = (mode, W = 1280, H = 720) => { const g = new Game('circuit', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(50); return { g, t, step }; };
const touchTile = (s, i) => { const p = s.g.circuitAt(i); tap(s, p.x, p.y); };
// Elle çizilen devre: her harf bir parça, ardındaki sayı dönüşü.
const wires = (n, text) => ({ n, tiles: text.trim().split(/\s+/).map(c => c === '.' ? null : { k: { b: 'bat', a: 'lamp', s: 'sw' }[c[0]] || c[0], rot: +c[1], on: c[2] === '+' }) });
const ampere = (n, text) => { const c = wires(n, text); return flow(c.n, c.tiles); };

test('devre: kapalı yolda ampul yanar, açık yolda ve açık anahtarda yanmaz', () => {
  const ok = ampere(3, 'L1 a1 L2  I0 . I0  L0 b1 L3'); assert.ok(ok.won && !ok.short); assert.ok(Math.abs(ok.lamps[1] - .88) < .03); assert.ok(!ampere(3, 'L1 a1 L2  I1 . I0  L0 b1 L3').won);
  assert.ok(!ampere(3, 'L1 a1 L2  s0 . I0  L0 b1 L3').won); assert.ok(ampere(3, 'L1 a1 L2  s0+ . I0  L0 b1 L3').won);
  for (let i = 0; i < 9; i++) assert.ok(Math.abs(ok.out[i].reduce((a, b) => a + b, 0)) < 1e-3, 'kareye giren akım çıkar');
});

test('devre: seri ampuller sönük, paralel ampuller parlak yanar, kısa devrede hiçbiri yanmaz', () => {
  const one = ampere(3, 'L1 a1 L2  I0 . I0  L0 b1 L3').lamps[1], serial = ampere(3, 'L1 a1 L2  a0 . I0  L0 b1 L3'); assert.ok(serial.won && serial.lamps[1] < one * .6 && Math.abs(serial.lamps[1] - serial.lamps[3]) < 1e-3);
  const par = ampere(3, 'L1 a1 L2  T0 a1 T2  L0 b1 L3'); assert.ok(par.won && par.lamps[1] > one * .8 && par.lamps[4] > one * .8 && par.total > 1.4);
  const s = ampere(3, 'L1 a1 L2  T0 I1 T2  L0 b1 L3'); assert.ok(s.short && !s.won); assert.deepEqual(Object.values(s.lamps), [0]);
});

test('devre: üretilen her devre çözülür, başta yanmaz ve ipuçlarıyla biter', () => { for (const mode of ['kolay', 'orta', 'zor', 'usta']) for (let k = 0; k < 4; k++) for (let r = 0; r < 12; r++) { const g = new Game('circuit', 1280, 720, null, { mode, touch: true }); g.circuitDeal(k); const Q = g.circuit_; assert.equal(Q.tiles.filter(t => t?.k === 'bat').length, 1); assert.ok(!Q.f.won && Q.tiles.some(t => t?.k === 'lamp')); let n = 0; while (!Q.won && n++ < 40) g.circuitHint(); assert.ok(Q.won, `${mode} ${k}`); } });

test('devre: dokunarak dört devre kurulur, ipucusuz 20 puan ve üç yıldız', () => { for (const mode of ['kolay', 'orta', 'zor', 'usta']) for (const [W, H] of [[1280, 720], [640, 1280]]) { const s = wirer(mode, W, H), { g, step } = s; for (let k = 0; k < 4; k++) { const Q = g.circuit_; assert.equal(Q.k, k); let n = 0; while (!Q.won && n++ < 90) touchTile(s, wrong(Q)[0]); assert.ok(Q.won, mode); step(60 * 4 + 45); } assert.ok(g.over); assert.equal(g.score, 20); assert.equal(g.stars.filter(v => g.score >= v).length, 3); } });

// Pano rastgele kurulur ve bazen dört ipucuyla da biter; bu yüzden puan her panoda ipucu sayısına göre, en az puan da beşten çok ipucu isteyen ilk panoda sınanır.
test('devre: pil ve ampul dönmez, ipucu puanı azaltır ama devre en az bir puandır', () => { let many = false; for (let r = 0; r < 60 && !many; r++) { const s = wirer('usta'), { g } = s, Q = g.circuit_, P = g.circuitPlace(); for (const k of ['bat', 'lamp']) { const i = Q.tiles.findIndex(t => t?.k === k), rot = Q.tiles[i].rot; touchTile(s, i); assert.equal(Q.tiles[i].rot, rot); } let n = 0; while (!Q.won && n++ < 40) tap(s, P.tools.hint.x, P.tools.hint.y); assert.ok(Q.won); assert.equal(g.score, Math.max(1, 5 - Q.hints)); many = Q.hints > 5; } assert.ok(many); });

test('devre: kamerada duran parmak parçayı bir çevirir, durmaya devam ederse yine; geçen el çevirmez', () => {
  const g = new Game('circuit', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }, pose = (x, y) => { h.l = h.l.map(() => ({ x, y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; g.wait = 0; go(60); const Q = g.circuit_, P = g.circuitPlace(), all = () => Q.tiles.map(t => t?.rot).join();
  const was = all(); for (let i = 0; i < 50; i++) { pose(P.x + P.S * i / 50, P.y + P.S * .5); go(1); } assert.equal(all(), was); pose(20, 700); go(2);
  const i = Q.tiles.findIndex(t => t && ['I', 'L', 'T'].includes(t.k)), rot = Q.tiles[i].rot; { const p = g.circuitAt(i); pose(p.x, p.y); } go(35); assert.equal(Q.tiles[i].rot, rot + 1 & 3); go(50); assert.equal(Q.tiles[i].rot, rot + 2 & 3); assert.equal(g.turned(390, 844).circuit_, Q);
});
test('devre: durum ve neden cümleyle yazar', () => {
  const g = new Game('circuit', 1280, 720, null, { touch: true, mode: 'orta' }), set = (n, text) => { Object.assign(g.circuit_, wires(n, text), { won: 0 }); g.circuitCheck(); return g.circuitWord(); }; g.wait = 0; g.update(1 / 60, []);
  assert.match(set(3, 'L1 a1 L2  I1 . I0  L0 b1 L3'), /Pilin iki ucunu/); assert.match(set(3, 'L1 a1 L2  s0 . I0  L0 b1 L3'), /Anahtar akımı kesiyor, onu çevir/); assert.match(set(3, 'L1 a1 L2  T0 I1 T2  L0 b1 L3'), /^Kısa devre/); assert.match(set(3, 'L1 a1 L2  I0 . I0  L0 b1 L3'), /^Yol tamam/); assert.match(set(3, 'L1 a1 L2  a0 . I0  L0 b1 L3'), /daha sönük/);
});
test('devre: "Yanar mı?" sorularının cevabı akım hesabıyla aynı, ilk iki soru kolay', () => {
  for (const kind of ASKS) for (let i = 0; i < 40; i++) { const a = makeAsk(kind), f = flow(a.n, a.tiles); assert.equal(a.tiles[a.mark].k, 'lamp'); assert.equal(f.lamps[a.mark] > .1, a.answer, kind); assert.equal(f.short, kind === 'short', kind); if (kind === 'armOn' || kind === 'armOff') assert.equal(Object.values(f.lamps).filter(v => v > .1).length, 1); assert.equal(a.at >= 0, !['ok', 'closed'].includes(kind)); }
  for (let i = 0; i < 20; i++) { const l = askList(); assert.equal(l.length, 10); assert.deepEqual(l.slice(0, 2).sort(), ['gap', 'ok']); assert.deepEqual([...new Set(l)].sort(), [...ASKS].sort()); }
});
test('devre: "Yanar mı?" doğru tahminlerle yirmi puan, yanlışta puan yok ama nedeni yazar', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = wirer('tahmin', W, H), { g, step } = s; for (let k = 0; k < 10; k++) { const Q = g.circuit_; assert.equal(Q.k, k); assert.match(g.circuitWord(), /Çerçeveli/); const c = g.circuitPlace().cards[Q.ask.answer ? 0 : 1]; tap(s, c.x, c.y); assert.ok(Q.ok); step(330); } assert.ok(g.over); assert.equal(g.score, 20); }
  const s = wirer('tahmin'), { g } = s; g.circuit_.ask = makeAsk('short'); const c = g.circuitPlace().cards[0]; tap(s, c.x, c.y); assert.equal(g.score, 0); assert.match(g.circuitWord(), /^Kısa devre/); assert.equal(g.circuitSpots().length, 0);
});
test('devre: "Yanar mı?" kamerada kartın üstünde kalan parmak yeni soruyu okumadan cevaplamaz', () => {
  const g = new Game('circuit', 1280, 720, null, { mode: 'tahmin' }), h = { id: 1, hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; g.wait = 0; const c = () => g.circuitPlace().cards[0]; pose({ x: 40, y: 40 }); go(60); pose(c()); go(90); assert.equal(g.circuit_.said, 0); go(330); assert.equal(g.circuit_.k, 1); assert.equal(g.circuit_.said, null); go(200); assert.equal(g.circuit_.said, null); pose({ x: 40, y: 40 }); go(5); pose(c()); go(80); assert.equal(g.circuit_.said, 0);
});
test('devre: kamerada yakın el panonun en altına yetişir, uzak elde işaret parmağın ucunda; kaybolan ve boşta duran el çevirmez', () => {
  for (const mode of ['kolay', 'usta']) for (const [W, H] of [[1280, 720], [960, 720], [720, 1280], [720, 960], [720, 1558]]) { const g = new Game('circuit', W, H, null, { mode }), hand = (x, y, arm) => ({ id: 1, hs: arm * .5, l: Array.from({ length: 21 }, (_, i) => ({ x, y: i ? y : y + arm })) }); g.wait = 0; for (let i = 0; i < 60; i++) g.update(1 / 60, [hand(W / 2, g.circuitPlace().y - 5, g.U * .4)]); const P = g.circuitPlace(), last = P.y + P.S * (1 - .5 / P.n); assert.ok(g.circuitPen(hand(W / 2, H - g.U * .4, g.U * .4)).y >= last - P.S / P.n * .3, `${mode} ${W}x${H}`); }
  const g = new Game('circuit', 1280, 720, null, { mode: 'kolay' }), one = (id, x, y, more = {}) => ({ id, hs: 60, l: Array.from({ length: 21 }, (_, i) => ({ x, y: i ? y : y + 40 })), ...more }), go = (n, ...hs) => { for (let i = 0; i < n; i++) g.update(1 / 60, hs); }; g.wait = 0; go(60, one(1, 30, 80)); const Q = g.circuit_, i = Q.tiles.findIndex(t => t && 'ILT'.includes(t.k)), p = g.circuitAt(i), rot = Q.tiles[i].rot; assert.ok(Math.abs(g.circuitPen(one(1, p.x, p.y)).y - p.y) < 1);
  go(60, one(1, p.x, p.y, { lost: true })); assert.equal(Q.tiles[i].rot, rot); go(35, one(2, 30, 80), one(1, p.x, p.y)); assert.equal(Q.tiles[i].rot, rot + 1 & 3, 'boşta duran ilk el engellemez');
});
test('devre: pano, yazı, düğme ve kartlar ekrana sığar, birbirine ve telefonun düğmelerine binmez', () => {
  const { innerWidth, innerHeight } = globalThis;
  try {
    for (const [w, h, W, H] of [[1280, 720, 1280, 720], [667, 375, 1280, 720], [568, 320, 1278, 720], [844, 390, 1558, 720], [1024, 768, 960, 720], [390, 844, 720, 1558], [360, 640, 720, 1280], [768, 1024, 720, 960]]) for (const mode of ['kolay', 'usta', 'tahmin']) for (const touch of [true, false]) {
      Object.assign(globalThis, { innerWidth: w, innerHeight: h }); const g = new Game('circuit', W, H, null, { touch, mode }); g.wait = 0; g.update(1 / 60, []); const P = g.circuitPlace(), m = `${mode} ${w}x${h} ${touch}`, box = (x, y, bw, bh) => ({ l: x - bw / 2, r: x + bw / 2, t: y - bh / 2, b: y + bh / 2 }), all = [box(P.x + P.S / 2, P.y + P.S / 2, P.S, P.S), box(P.text.x, P.text.y, P.text.w, P.text.h), ...(P.cards || []).map(c => box(c.x, c.y, c.w, c.h)), ...(P.tools.hint ? [box(P.tools.hint.x, P.tools.hint.y, P.r * 2, P.r * 2)] : [])], px = w / W;
      assert.ok(P.S > g.U * .5, m); for (const a of all) { assert.ok(a.l >= -1 && a.r <= W + 1 && a.t >= 0 && a.b <= H * .91, m); for (const b of all) if (a !== b) assert.ok(a.r <= b.l + 1 || b.r <= a.l + 1 || a.b <= b.t + 1 || b.b <= a.t + 1, m); if (W > H && h < 500) { assert.ok(a.r * px <= w - 205 || a.t * px >= 114, `${m} sürüm adı`); assert.ok(a.r <= W * .875 || a.b <= H * .78, `${m} kayıt düğmesi`); } if (H > W) assert.ok(a.t * px > (h < 700 || w < 500 ? 120 : 60), m); }
      if (!touch && P.cards) for (const c of P.cards) assert.ok(c.y <= H - g.U * .4, m);
    }
  } finally { Object.assign(globalThis, { innerWidth, innerHeight }); }
});

// --- Farkı bul ---
const spotter = (mode, W = 1280, H = 720) => { const g = new Game('differ', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(50); return { g, t, step }; };
const point = (s, i, side) => { const p = s.g.differAt(i, side); tap(s, p.x, p.y); };

test('fark: eşyalar resmin içinde durur ve birbirinin üstüne binmez', () => { for (const [name, list] of Object.entries(THEMES)) list.forEach(([kind, x, y, r], i) => { assert.ok(KINDS[kind], kind); assert.ok(x - r >= -1 && x + r <= PW + 1 && y - r >= -1 && y + r <= PH + 1, `${name} ${kind} ${i}`); for (const [k, X, Y, R] of list.slice(i + 1)) assert.ok(Math.hypot(x - X, y - Y) > (r + R) * .95, `${name} ${kind} ${k}`); }); });

test('fark: iki resim yalnızca listelenen yerlerde ayrılır, renk farkı açıklıkta da görünür', () => {
  for (const mode of Object.keys(DIFFER)) for (const theme of Object.keys(THEMES)) for (let k = 0; k < 40; k++) {
    const s = makeScene(theme, mode); assert.equal(s.diffs.length, DIFFER[mode].n); assert.equal(new Set(s.diffs.map(d => d.i)).size, s.diffs.length);
    s.a.forEach((o, i) => { const d = s.diffs.find(d => d.i === i); assert.equal(JSON.stringify(o) !== JSON.stringify(s.b[i]), !!d); if (!d) return; assert.ok(DIFFER[mode].types.includes(d.type)); if (d.type === 'color') assert.ok(Math.abs(light(o.c) - light(s.b[i].c)) > .17); if (d.type === 'gone') assert.ok(!!o.gone !== !!s.b[i].gone); });
  }
});

test('fark: her sürümde iki resimden de gösterilir, dört resim 20 puan ve üç yıldız', () => { for (const mode of Object.keys(DIFFER)) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = spotter(mode, W, H), { g, step } = s, seen = new Set(); for (let k = 0; k < 4; k++) { const S = g.differ_; assert.equal(S.k, k); seen.add(S.theme); S.diffs.forEach((d, j) => point(s, d.i, j % 2)); assert.ok(S.won, `${mode} ${W}`); step(60 * 3 + 50); } assert.ok(g.over); assert.equal(seen.size, 4); assert.equal(g.score, 20); assert.equal(g.stars.filter(v => g.score >= v).length, 3); } });

test('fark: aynı olan eşya fark sayılmaz, yanlışlar ve ipuçları puanı azaltır', () => {
  const s = spotter('orta'), { g, step } = s, S = g.differ_, P = g.differPlace(), same = S.a.findIndex((_, i) => !S.diffs.some(d => d.i === i)); for (let k = 0; k < 4; k++) point(s, same, k % 2); assert.equal(S.slips, 4); assert.ok(!S.diffs.some(d => d.at));
  tap(s, P.hint.x, P.hint.y); assert.equal(S.hints, 1); assert.ok(S.diffs.some(d => d.i === S.glow.i)); tap(s, P.hint.x, P.hint.y); assert.equal(S.hints, 1, 'yanan ipucu ikinci kez sayılmaz'); step(180); assert.equal(S.glow, null);
  for (const d of S.diffs) { point(s, d.i, 0); point(s, d.i, 1); } assert.ok(S.won); assert.equal(S.slips, 4); assert.equal(g.score, 2);
});

test('fark: resimler, düğme ve robot ekrana sığar', () => { for (const [W, H] of [[1280, 720], [1280, 640], [640, 1280], [720, 960], [720, 1280], [960, 720]]) { const g = new Game('differ', W, H, null, { touch: true, mode: 'zor' }), P = g.differPlace(); for (const p of [P.a, P.b]) assert.ok(p.x >= 0 && p.x + P.w <= W && p.y > 0 && p.y + P.h <= H, `${W}x${H}`); assert.ok(P.w > W * .4, `${W}x${H} ${P.w}`); assert.ok(P.hint.x + P.r <= W && P.hint.y + P.r <= H); const cx = Math.max(P.b.x, Math.min(P.hint.x, P.b.x + P.w)), cy = Math.max(P.a.y, Math.min(P.hint.y, P.b.y + P.h)); assert.ok(Math.hypot(P.hint.x - cx, P.hint.y - cy) >= P.r, `${W}x${H} düğme resmin üstünde`); } });

test('fark: kamerada duran parmak seçer, geçen el seçmez; ekran dönünce oyun sürer', () => {
  const g = new Game('differ', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 700 })) }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; g.wait = 0; go(60); const S = g.differ_, P = g.differPlace(), found = () => S.diffs.filter(d => d.at).length;
  for (let r = .1; r < 1; r += .2) for (let i = 0; i < 40; i++) { h.l[8] = { x: P.a.x + (P.b.x + P.w - P.a.x) * i / 40, y: P.a.y + P.h * r }; go(1); } assert.equal(found() + S.slips, 0);
  const same = S.a.findIndex((_, i) => !S.diffs.some(d => d.i === i)); h.l[8] = g.differAt(same, 1); go(200); assert.equal(S.slips, 1, 'bekleyen parmak bir kez sayılır'); h.l[8] = g.differAt(S.diffs[0].i, 1); go(45); assert.equal(found(), 1); assert.equal(g.turned(390, 844).differ_, S);
});

// --- Işık Pası ---
const passer = (mode, { W = 1280, H = 720, touch = true } = {}) => { const g = new Game('beam', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
// İki iyi oyuncu: yollayan yıldıza nişan alır, karşılayan yolun sonuna gider.
const duet = (s, { idle = false } = {}) => { const { g, t, step } = s; let n = 0; while (!g.over && n++ < 60 * 200) { const L = g.beam_, P = g.beamPlace(), to = [L.sub[0].to, L.sub[1].to]; if (!idle && !L.end) { if (L.phase === 'hold') to[L.from] = L.star.from; else if (L.phase === 'fly') to[1 - L.from] = path(L.cur, L.y0, 1); if (n < 2) { t.press(1, 60, 300); t.press(2, g.W - 60, 300); } t.move(1, 60, P.y + to[0] * P.h); t.move(2, g.W - 60, P.y + to[1] * P.h); } step(); } return g; };

test('ışık pası: yol denizin içinde kalır, yıldız yolun üstündedir', () => { for (const mode of Object.keys(BEAM)) for (let i = 0; i < 200; i++) { const t = makeThrow(mode); assert.equal(t.jelly.length, BEAM[mode].jelly); assert.ok(Math.abs(path(t.cur, t.star.from, t.star.u) - t.star.y) < 1e-9); for (let u = 0; u <= 1; u += .1) { const y = path(t.cur, t.star.from, u); assert.ok(y >= 0 && y <= 1); } for (const j of t.jelly) for (let k = 0; k < 20; k++) assert.ok(jellyAt(j, k) >= .1 && jellyAt(j, k) <= .9); } });

test('ışık pası: iki iyi oyuncu denizanasız sürümlerde bütün puanı alır', () => { for (const mode of ['minik', 'kolay']) for (const [W, H] of [[1280, 720], [640, 1280]]) { const g = duet(passer(mode, { W, H })); assert.ok(g.over); assert.equal(g.beam_.done.length, THROWS); assert.equal(g.score, THROWS * 2, `${mode} ${W}`); assert.equal(g.stars.filter(v => g.score >= v).length, 3); } });

test('ışık pası: minik sürümde hiç dokunulmasa da halka kaçmaz; ötekilerde kaçar ama oyun biter', () => { const m = duet(passer('minik'), { idle: true }); assert.ok(m.over && m.beam_.done.every(Boolean)); let lost = 0; for (let i = 0; i < 3; i++) { const g = duet(passer('zor'), { idle: true }); assert.ok(g.over); assert.equal(g.beam_.done.length, THROWS); lost += g.beam_.done.filter(v => !v).length; } assert.ok(lost > 5); });

test('ışık pası: her el kendi yarısını oynatır, tuşlar iki oyuncuya ayrılır', () => {
  const { g, t, step } = passer('kolay'), P = g.beamPlace(), L = g.beam_; t.press(1, 200, P.y + P.h * .1); t.press(2, 1100, P.y + P.h * .9); step(40); assert.ok(Math.abs(L.sub[0].y - .1) < .03 && Math.abs(L.sub[1].y - .9) < .03); t.release(1); t.release(2); step(20); assert.ok(Math.abs(L.sub[0].y - .1) < .03, 'bırakınca yerinde kalır');
  t.key('s', true, g); step(20); t.key('s', false, g); t.key('ArrowUp', true, g); step(20); t.key('ArrowUp', false, g); assert.ok(L.sub[0].y > .2 && L.sub[1].y < .8);
});

test('ışık pası: robot arkadaş yakalar ve yollar, bütün ekran soldaki oyuncunundur', () => {
  // Denizanaları çıkarılır: bu oyuncu onlardan kaçmaz, kaç halkanın çarpacağı şansa kalırdı.
  let got = 0, all = 0; for (let i = 0; i < 6; i++) { const s = passer('robot'), { g, t, step } = s; let n = 0; while (!g.over && n++ < 60 * 200) { const L = g.beam_, P = g.beamPlace(); L.jelly = []; if (n < 2) t.press(1, 1000, 300); if (!L.end) t.move(1, 1000, P.y + P.h * (L.phase === 'hold' && !L.from ? L.star.from : L.from && L.phase === 'fly' ? path(L.cur, L.y0, 1) : L.sub[0].to)); step(); } assert.ok(g.over); got += g.beam_.done.filter(Boolean).length; all += THROWS; } assert.equal(got, all, 'robot hiç geç kalmaz');
});

test('ışık pası: denizanasına çarpan halka söner, sıra yine karşıya geçer', () => { const { g, step } = passer('zor'), L = g.beam_; L.jelly = [{ u: .5, w: 0, p: 0 }]; L.cur = { amp: 0, drift: 0 }; L.star.y = 0; step(60 * 3); assert.equal(L.hit || L.done[0] === false, true); step(90); assert.equal(L.done[0], false); assert.equal(L.from, 1); assert.equal(g.score, 0); });

test('ışık pası: kamerada iki el iki denizaltıyı götürür, ekran dönünce oyun sürer', () => { const { g } = passer('kolay', { touch: false }), P = g.beamPlace(), at = (x, y) => ({ hs: 90, l: Array.from({ length: 21 }, () => ({ x, y })) }), a = at(300, P.y), b = at(900, P.y + P.h); for (let i = 0; i < 90; i++) g.update(1 / 60, [a, b]); const L = g.beam_; assert.ok(L.sub[0].y < .05 && L.sub[1].y > .95); assert.equal(g.turned(390, 844).beam_, L); });

test('ışık pası: denizaltılar pervanesiyle birlikte ekranın içinde kalır, sahneye giden sayılar bozuk değildir', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [640, 1280], [720, 960]]) for (const mode of ['minik', 'kolay', 'zor', 'robot']) {
    const { g, step } = passer(mode, { W, H }), P = g.beamPlace(), calls = [], x = new Proxy({}, { get: (_, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}, set: () => true }); assert.ok(P.sub[0] - P.s * 1.25 >= 0 && P.sub[1] + P.s * 1.25 <= W, `${W}x${H}`); assert.ok(P.ring[0] < W / 2 - P.s && P.ring[1] > W / 2 + P.s);
    g.view = { scene: { render: o => { calls.push(o); return {}; } } }; for (let i = 0; i < 60 * 14 && !g.over; i++) { step(); if (i % 7 === 0) g.beamDraw(x); }
    assert.ok(calls.length > 50); for (const o of calls) { for (const v of [o.shine, o.s, o.dt, ...o.subs.flatMap(q => [q.x, q.y, q.tilt, q.glow]), ...(o.ring ? Object.values(o.ring) : []), ...(o.star ? Object.values(o.star) : []), ...o.jelly.flatMap(j => Object.values(j))]) assert.ok(Number.isFinite(v)); assert.equal(o.subs.filter(q => q.robot).length, 1); }
  }
});

test('ışık pası: robot, yolunda denizanası varken halkayı yollamaz', () => { let thrown = 0; for (const [W, H] of [[1280, 720], [640, 1280]]) for (let i = 0; i < 20; i++) { const { g, step } = passer('robot', { W, H }), L = g.beam_; let n = 0, was = 'hold'; while (!g.over && n++ < 60 * 300) { step(); if (L.from && L.phase === 'fly' && was === 'hold') thrown++; if (L.from && L.phase === 'lost') assert.ok(!L.hit, `${W} ${i}`); was = L.phase; } assert.ok(g.over); } assert.equal(thrown, 40 * THROWS / 2); });

// --- Terazi ---
const weigher = (mode, W = 1280, H = 720) => { const g = new Game('scale', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(70); return { g, t, step }; };
const pullTo = ({ t, step }, a, b) => { const from = { x: a.x, y: a.y }; t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 10; i++) { t.move(1, from.x + (b.x - from.x) * i / 10, from.y + (b.y - from.y) * i / 10); step(); } step(8); t.release(1); step(30); };
const panAt = (g, k) => { const p = g.scalePans()[k]; return { x: p.x, y: p.y - g.U * .08 }; };
const settleLoad = (s, how = pullTo) => { const { g } = s, S = g.scale_; for (const w of S.things) { const k = S.solution[w.i]; if (k) how(s, w, panAt(g, k > 0 ? 1 : 0)); } };

test('terazi: her sorunun çözümü vardır, iki kefeli sürüm oyuncağın yanını da ister', () => {
  for (const mode of Object.keys(SCALE)) for (let i = 0; i < 300; i++) {
    const q = newLoad(mode, i % 8); assert.equal(q.solution.reduce((s, k, i) => s + k * q.list[i], 0), q.target); assert.ok(q.solution.filter(Boolean).length >= 2);
    assert.equal(new Set(q.list).size, SCALE[mode].n); assert.equal(q.solution.includes(-1), !!SCALE[mode].both); assert.ok(q.target >= SCALE[mode].from && q.target <= SCALE[mode].to);
  }
  assert.deepEqual(weigh(5, [2, 3, 5]), [0, 0, 1]); assert.equal(weigh(4, [5, 6]), null); assert.deepEqual(weigh(1, [5, 6], true), [-1, 1]);
});

test('terazi: sürükleyerek sekiz oyuncak tartılır, tam puan ve üç yıldız', () => {
  for (const mode of Object.keys(SCALE)) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = weigher(mode, W, H), { g, step } = s;
    for (let k = 0; k < 8; k++) { assert.equal(g.scale_.k, k, `${mode} ${W}`); settleLoad(s); step(80); assert.ok(g.scale_.won, `${mode} ${W}x${H} ${k}`); step(60 * 3 + 40); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('terazi: önce ağırlığa sonra kefeye dokunmak da yeter', () => {
  const s = weigher('iki'), { g, step } = s; settleLoad(s, (s, a, b) => { tap(s, a.x, a.y); s.step(4); tap(s, b.x, b.y); s.step(40); }); step(80); assert.ok(g.scale_.won); assert.equal(g.score, 3);
});

test('terazi: ağır taraf iner, ağırlıklar alınınca kol geri gelir', () => {
  const s = weigher('kolay'), { g, step } = s, S = g.scale_; step(120); const was = S.a; assert.ok(was < -.05, 'başta oyuncak ağır');
  for (const o of [...S.things].reverse()) if (g.scaleDiff() <= 0) pullTo(s, o, panAt(g, 1)); step(20);
  if (!S.won) { step(100); assert.ok(S.a > .01); for (const o of S.things) if (o.side !== null) pullTo(s, o, { x: g.W / 2, y: g.scalePlace().tray.y }); step(180); assert.ok(Math.abs(S.a - was) < .01); assert.ok(S.things.every(o => o.side === null)); }
});

test('terazi: kolay sürümde oyuncağın yanına ağırlık konmaz, ipucu bir puana indirir', () => {
  const s = weigher('kolay'), { g, step } = s, S = g.scale_, h = g.scalePlace().hint; pullTo(s, S.things[0], panAt(g, 0)); assert.equal(S.things[0].side, null); assert.equal(S.moves, 0);
  tap(s, h.x, h.y); assert.equal(S.hints, 1); assert.equal(S.solution[S.glow.t.i], 1); settleLoad(s); step(80); assert.ok(S.won); assert.equal(g.score, 1);
});

test('terazi: kefeler, tepsi, düğme ve robot ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [640, 1280], [720, 960], [720, 1280], [960, 720]]) for (const mode of ['iki', 'zor']) {
    const g = new Game('scale', W, H, null, { touch: true, mode }); g.scaleDeal(0); const P = g.scalePlace();
    for (const a of [-.3, .3]) { g.scale_.a = a; for (const p of g.scalePans()) assert.ok(p.x - P.pw >= 0 && p.x + P.pw <= W && p.y + g.U * .06 < P.tray.y - P.r * .6, `${W}x${H} ${p.y} ${P.tray.y}`); }
    g.scaleHome(); for (const t of g.scale_.things) assert.ok(t.hx - P.r > 0 && t.hx + P.r < W); assert.ok(P.tray.y + P.r * 1.4 < H && P.hint.y + P.hint.r <= H && P.hint.x + P.hint.r <= W); if (H > W) assert.ok(P.hint.y - P.hint.r > P.tray.y + P.r * 1.3, `${W}x${H} düğme tepside`);
  }
});

// Kamerada: gerçekçi el. ip, ağırlığın tutulduğu yerdir (iki parmağın ortası). curled: öbür parmaklar kıvrık kalır.
const scaleHand = (ip, pose, { size = 190, curled = false } = {}) => { let l = handAt(pose, 0, 0, size); if (curled) { const f = handAt('point', 0, 0, size); for (let i = 9; i < 21; i++) l[i] = f[i]; } const x = ip.x - (l[4].x + l[8].x) / 2, y = ip.y - (l[4].y + l[8].y) / 2; l = l.map(p => ({ x: p.x + x, y: p.y + y })); return { l, hs: size * .53 }; };
const scaleCam = (mode, { deep = true, W = 720, H = 1280 } = {}) => {
  const g = new Game('scale', W, H, null, { mode }), h = scaleHand({ x: 90, y: 90 }, 'open'), go = (n = 1, list = [h]) => { for (let i = 0; i < n; i++) g.update(1 / 60, list); }, pose = (...a) => Object.assign(h, scaleHand(...a)); if (deep) g.view = { scene: {} }; g.wait = 0; go(80);
  const take = w => { const at = { x: w.x, y: w.y }; pose(at, 'open'); go(6); pose(at, 'pinch'); go(6); return at; }, move = (a, b, o) => { for (let i = 1; i <= 20; i++) { pose({ x: a.x + (b.x - a.x) * i / 20, y: a.y + (b.y - a.y) * i / 20 }, 'pinch', o); go(); } go(12); }; return { g, h, go, pose, take, move };
};

test('terazi: kamerada tutulan ağırlık el açılınca kefeye bırakılır; ekran dönünce oyun sürer', () => {
  for (const deep of [false, true]) for (const [W, H] of [[1280, 720], [720, 1280]]) { const { g, go, pose, take, move } = scaleCam('kolay', { deep, W, H }), S = g.scale_, w = S.things[0], at = take(w); assert.ok(g.carried(w)); const to = panAt(g, 1); move(at, to); pose(to, 'open'); go(20); assert.equal(w.side, 1, `${deep} ${W}`); assert.ok(!g.carried(w)); assert.equal(g.turned(390, 844).scale_, S); }
});

test('terazi: yalnızca başparmak ve işaret parmağı açılsa da ağırlık bırakılır', () => { const { g, go, pose, take, move } = scaleCam('kolay'), w = g.scale_.things[2], at = take(w), to = panAt(g, 1); move(at, to); pose(to, 'open', { curled: true }); go(12); assert.equal(w.side, 1); });

test('terazi: kefeye tam denk getirmek gerekmez, tepside bırakılan geri döner', () => {
  const { g, go, pose, take, move } = scaleCam('gizli'), S = g.scale_, p = g.scalePans()[1], [a, b] = S.things; let at = take(a), to = { x: p.x + g.U * .15, y: p.y - g.U * .4 }; move(at, to); pose(to, 'open'); go(20); assert.equal(a.side, 1);
  at = take(b); to = { x: at.x + g.U * .1, y: at.y - g.U * .02 }; move(at, to); pose(to, 'open'); go(20); assert.equal(b.side, null); assert.equal(S.moves, 1);
});

test('terazi: kapalı gelen el üstünde durduğu ağırlığı alır, hızla geçerken almaz', () => {
  const { g, go, pose, move } = scaleCam('kolay'), S = g.scale_, y = S.things[0].y, far = { x: 90, y: y - g.U * .4 }; pose(far, 'pinch'); go(40); move(far, { x: S.things[1].x, y }); assert.ok(g.carried(S.things[1])); assert.equal(g.grips.size, 1);
  const q = scaleCam('kolay'); q.pose({ x: 20, y: y - 200 }, 'pinch'); q.go(40); for (let i = 0; i <= 12; i++) { q.pose({ x: 20 + i * 60, y }, 'pinch'); q.go(); } assert.equal(q.g.grips.size, 0);
});

test('terazi: aynı el iki kez görülürse tek ağırlık alınır, kısa süre kaybolan el ağırlığı düşürmez', () => {
  const { g, h, go, take, pose } = scaleCam('kolay'), S = g.scale_, w = S.things[1]; take(w); const twin = scaleHand({ x: w.x + 70, y: w.y }, 'pinch'); go(40, [h, twin]); assert.equal(g.grips.size, 1); go(30, []); assert.ok(g.carried(w));
  const back = scaleHand({ x: w.x + 60, y: w.y - 80 }, 'pinch'); go(10, [back]); assert.ok(g.carried(w)); go(80, []); assert.ok(!g.carried(w)); void pose;
});

test('terazi: el kameraya yaklaşınca ağırlık öne gelir, kefede bırakıldığı yere oturur', () => {
  const sit = size => { const { g, go, pose, take, move } = scaleCam('kolay'), w = g.scale_.things[0], at = take(w), to = panAt(g, 1); move(at, to, { size }); go(40); const z = w.z; pose(to, 'open', { size }); go(60); assert.equal(w.side, 1); return [z, w.hz]; }, near = sit(260), away = sit(150); assert.ok(near[0] > 100 && away[0] < -100); assert.ok(near[1] > away[1]);
});

test('terazi: direğinden tutulan terazi döner, bırakılınca öne gelir; kefelerin yeri ona uyar', () => {
  const { g, go, pose, move } = scaleCam('kolay'), S = g.scale_, P = g.scalePlace(), at = { x: P.x, y: P.top + P.drop * .5 }, was = g.scalePans()[1].x; pose(at, 'open'); go(5); pose(at, 'pinch'); go(3); move(at, { x: at.x + g.U * .3, y: at.y }); assert.ok(S.yaw > .5); assert.ok(g.scalePans()[1].x < was - 20); for (const t of S.things) assert.equal(t.side, null);
  pose({ x: at.x + g.U * .3, y: at.y }, 'open'); go(60 * 8); assert.ok(Math.abs(S.yaw) < .05);
});

test('terazi: üç boyutlu sahnede de dokunarak çözülür, her şey ekrana sığar', () => {
  for (const mode of Object.keys(SCALE)) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = weigher(mode, W, H), { g, step } = s; g.view = { scene: {} }; step(40); settleLoad(s); step(80); assert.ok(g.scale_.won, `${mode} ${W}x${H}`); assert.equal(g.score, 3);
    const P = g.scalePlace(); for (const a of [-.3, .3]) for (const yaw of [-.6, 0, .6]) { Object.assign(g.scale_, { a, yaw }); for (const p of g.scalePans()) assert.ok(p.x - P.pw * .9 >= 0 && p.x + P.pw * .9 <= W && p.y + P.pw * .36 < P.tray.y + P.r * .5, `${W}x${H} ${a} ${yaw} ${p.x} ${p.y}`); }
  }
});

// --- Pizza kesirleri ---
const PIZZA = ['kolay', 'denk', 'topla', 'karisik'], cook = (mode, W = 1280, H = 720) => { const g = new Game('pizza', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(90); return { g, t, step }; };
const chooseSlices = S => { let best = null; const go = (i, sum, list) => { if (sum === S.target && (!best || list.length < best.length)) best = list; if (sum >= S.target || i === S.things.length) return; go(i + 1, sum + S.things[i].n, [...list, S.things[i]]); go(i + 1, sum, list); }; go(0, 0, []); return best; };
const dragSlice = (s, a, to) => { const { g, t, step } = s, from = { x: a.x, y: a.y }; t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 10; i++) { t.move(1, from.x + (to.x - from.x) * i / 10, from.y + (to.y - from.y) * i / 10); step(); } step(8); assert.ok(g.carried(a)); t.release(1); step(40); };
const ringBell = s => { const b = s.g.pizzaPlace().bell; s.step(40); tap(s, b.x, b.y); s.step(2); };

test('pizza: her sipariş dilimlerle tam karşılanır, sürümler farklı şey ister', () => {
  for (const mode of PIZZA) for (let i = 0; i < 400; i++) {
    const q = newOrder(mode, i % 8), n = fewest(q.target, q.cuts); assert.equal(q.cuts.reduce((a, b) => a + b), 24); assert.ok(Number.isFinite(n) && n >= 1 && q.target > 0 && q.target < 24, JSON.stringify(q)); assert.equal(q.parts.reduce((s, [a, b]) => s + a / b, 0).toFixed(6), (q.target / 24).toFixed(6));
    if (mode === 'kolay') assert.equal(q.cuts.length, q.parts[0][1]); if (mode === 'denk') assert.notEqual(q.cuts.length, q.parts[0][1]); if (mode === 'topla') assert.equal(q.parts.length, 2); if (mode === 'karisik') assert.ok(new Set(q.cuts).size > 1 && n >= 2);
  }
});

test('pizza: sürükleyerek sekiz sipariş hazırlanır, tam puan ve üç yıldız', () => {
  for (const mode of PIZZA) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = cook(mode, W, H), { g, step } = s;
    for (let k = 0; k < 8; k++) { const S = g.pizza_; assert.equal(S.k, k, `${mode} ${W}x${H}`); for (const o of chooseSlices(S)) dragSlice(s, o, g.pizzaPlace().plate); assert.equal(g.pizzaSum(), S.target, `${mode} ${W}x${H} ${k}`); ringBell(s); assert.ok(S.won); step(60 * 4); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('pizza: en çok hangisi sürümünde tek doğru vardır, ilk turlarda paylar aynıdır, yanlışta pizzalar görünür', () => {
  for (let i = 0; i < 400; i++) { const c = fractionCards(i % 8); assert.equal(c.length, 3); assert.equal(new Set(c.map(q => q.a / q.b)).size, 3); assert.equal(c.filter(q => q.best).length, 1); assert.ok(c.every(q => q.a < q.b && q.a / q.b <= c.find(o => o.best).a / c.find(o => o.best).b)); if (i % 8 < 3) assert.ok(c.every(q => q.a === 1)); }
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = cook('cok', W, H), { g, step } = s, seen = new Set(); for (let k = 0; k < 8; k++) { const S = g.pizza_; assert.equal(S.k, k); seen.add(S.cards.map(c => c.a + '/' + c.b).sort().join()); const Q = g.pizzaCards(), q = Q.find(q => q.c.best), w = Q.find(q => !q.c.best); if (k === 7) { tap(s, w.x, w.y); step(4); assert.ok(S.pies && w.c.out && !S.won); assert.equal(g.pizzaSpots().length, 2); } tap(s, q.x, q.y); step(2); assert.ok(S.won, `${W}x${H} ${k}`); step(60 * 4); }
    assert.ok(g.over); assert.equal(g.score, 22); assert.equal(seen.size, 8);
  }
  const s = cook('cok'), h = s.g.pizzaAsk(); tap(s, h.x, h.y); s.step(2); assert.ok(s.g.pizza_.pies); const q = s.g.pizzaCards().find(q => q.c.best); tap(s, q.x, q.y); s.step(2); assert.equal(s.g.score, 1);
});

test('pizza: yanlışta tabaktaki kesir siparişle karşılaştırılır, doğruda iki yazılış eşit çıkar', () => {
  const value = o => o.reduce((s, p) => p.length > 1 ? s + p[0] / p[1] : s, 0);
  for (const mode of PIZZA) for (let i = 0; i < 12; i++) {
    const s = cook(mode), { g, step } = s; g.pizzaDeal(i % 8); step(60); const S = g.pizza_, good = chooseSlices(S), odd = S.things.find(t => t.n !== S.target); const put = odd ? [odd] : S.things, sum = put.reduce((a, t) => a + t.n, 0); for (const t of put) g.pizzaPut(t, true); ringBell(s); assert.ok(S.bad); let L = g.pizzaLine(); assert.equal(L[1], sum < S.target ? '<' : '>'); assert.ok(Math.abs(L[0][0] / L[0][1] - sum / 24) < 1e-9);
    for (const t of put) g.pizzaPut(t, false); assert.ok(!g.pizzaLine().some(o => o === '<' || o === '>')); step(60); for (const t of good) g.pizzaPut(t, true); ringBell(s); assert.ok(S.won); L = g.pizzaLine(); if (mode === 'kolay') continue; const e = L.indexOf('='); assert.ok(e > 0); assert.ok(Math.abs(value(L.slice(0, e)) - value(L.slice(e))) < 1e-9, JSON.stringify(L));
  }
});

test('pizza: bir oyunda aynı sipariş iki kez gelmez, denk kesirlerde az dilimli pizza da çıkar', () => {
  let back = 0; for (const mode of PIZZA) for (let i = 0; i < 25; i++) { const { g } = cook(mode), seen = new Set(); for (let k = 0; k < 8; k++) { if (k) g.pizzaDeal(k); const S = g.pizza_; seen.add(S.target + ':' + S.cuts.length + ':' + S.parts.join('+')); if (mode === 'denk' && S.cuts.length < S.parts[0][1]) back++; } assert.ok(seen.size > 7, `${mode} ${seen.size}`); } assert.ok(back > 5);
});

test('pizza: kaybolan el zile basmaz, bir an kaybolan elin beklemesi baştan başlamaz', () => {
  const g = new Game('pizza', 1280, 720, null, { mode: 'kolay' }), h = { id: 1, hs: 90, l: [] }, go = (n, lost) => { for (let i = 0; i < n; i++) { h.lost = lost; g.update(1 / 60, [h]); } }; h.l = gripHand({ x: 60, y: 60 }, false); g.wait = 0; go(60); const S = g.pizza_, P = g.pizzaPlace(); for (const t of chooseSlices(S)) g.pizzaPut(t, true);
  h.l = gripHand(P.bell, false); go(120, true); assert.ok(!S.won); go(40); go(3, true); go(26); assert.ok(S.won);
});

test('pizza: telefonda tabak, kartlar ve soru işareti üst düğmelerin altında kalır, yakındaki büyük el hepsine yetişir', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[568, 320], [667, 375], [844, 390], [932, 430], [360, 640], [390, 844], [768, 1024], [1280, 720]]) for (const mode of ['denk', 'cok']) {
    globalThis.innerWidth = w; globalThis.innerHeight = h; const phone = Math.min(w, h) < 500, wide = w > h, H = wide ? 720 : Math.round(640 * h / w), W = wide ? Math.round(720 * w / h) : 640, px = W / w, g = new Game('pizza', W, H, null, { mode, touch: true }); g.wait = 0; for (let i = 0; i < 60; i++) g.update(1 / 60, []); const P = g.pizzaPlace(), Q = g.pizzaCards(), ask = g.pizzaAsk(), m = `${w}x${h} ${mode}`;
    if (phone && wide && mode === 'denk') assert.ok(P.plate.y - P.R * 1.13 > 114 * px, `${m} tabak`); assert.ok(ask.r > 20 * px || !phone || wide && ask.r > 17 * px, `${m} soru`); assert.ok(ask.y < H - g.U * .33, `${m} soruya yetişme`);
    for (const [i, q] of Q.entries()) { assert.ok(q.x - q.w / 2 > 0 && q.x + q.w / 2 < W && q.y + q.h / 2 < H && q.y - q.h / 2 > (phone ? 114 : 60) * px, `${m} kart ${i}`); assert.ok(q.x + q.w / 2 < W - 74 * px || q.y + q.h / 2 < H - 74 * px, `${m} kayıt düğmesi`); assert.ok(q.y < H - g.U * .33, `${m} karta yetişme`); if (i) assert.ok(q.x - Q[i - 1].x > q.w, `${m} kartlar`); assert.ok(Math.abs(ask.x - q.x) > q.w / 2 + ask.r || Math.abs(ask.y - q.y) > q.h / 2 + ask.r, `${m} soru kart`); }
  } } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

test('pizza: dilime dokunmak onu karşıya geçirir, ikinci dokunuş geri alır', () => {
  const s = cook('denk'), { g, step } = s, S = g.pizza_, o = S.things[0]; tap(s, o.x, o.y); step(50); assert.equal(o.on, true); assert.equal(g.pizzaSum(), o.n); tap(s, o.x, o.y); step(50); assert.equal(o.on, false); assert.equal(g.pizzaSum(), 0);
  for (const q of chooseSlices(S)) { tap(s, q.x, q.y); step(50); } ringBell(s); assert.ok(S.won); assert.equal(g.score, 3);
});

test('pizza: boş tabakta zil sayılmaz, yanlış sipariş puanı düşürür, ipucu bir puan bırakır', () => {
  let s = cook('kolay'), S = s.g.pizza_; ringBell(s); assert.equal(S.wrong, 0); Object.assign(S, { target: 24 }); tap(s, S.things[0].x, S.things[0].y); s.step(50); ringBell(s); assert.equal(S.wrong, 1); assert.ok(S.show > 0 && !S.won); for (const o of S.things) if (!o.on) { tap(s, o.x, o.y); s.step(50); } ringBell(s); assert.ok(S.won); assert.equal(s.g.score, 2);
  s = cook('karisik'); S = s.g.pizza_; const h = s.g.pizzaPlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); for (const o of chooseSlices(S)) { tap(s, o.x, o.y); s.step(50); } ringBell(s); assert.equal(s.g.score, 1);
});

test('pizza: tabak, pizza, fiş, zil ve düğme birbirine binmez, ekrana sığar', () => {
  const far = (a, b, d, m) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > d, m);
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('pizza', W, H, null, { touch: true, mode: 'denk' }), P = g.pizzaPlace(), m = `${W}x${H}`; for (const c of [{ ...P.pie, r: P.R * 1.12 }, { ...P.plate, r: P.R * 1.13 }, P.bell, P.hint]) assert.ok(c.x - c.r >= 0 && c.x + c.r <= W && c.y - c.r > 0 && c.y + c.r <= H, `${m} ${JSON.stringify(c)}`);
    far(P.pie, P.plate, P.R * 2.05, m); far(P.bell, P.plate, P.R * 1.13 + P.bell.r, m); far(P.bell, P.pie, P.R * 1.12 + P.bell.r, m); far(P.bell, P.hint, P.bell.r + P.hint.r, m); far(P.hint, P.plate, P.R * 1.13 + P.hint.r, m); far(P.hint, P.pie, P.R * 1.12 + P.hint.r, m); assert.ok(P.ticket.y + P.ticket.s * .55 < Math.min(P.pie.y, P.plate.y) - P.R, m); assert.ok(P.ticket.x + P.ticket.s * .9 < P.bell.x - P.bell.r || P.bell.y - P.bell.r > P.ticket.y + P.ticket.s * .55, m);
  }
});

test('pizza: kamerada dilim tutulup tabağa bırakılır, zil üstünde beklemek siparişi verir', () => {
  const g = new Game('pizza', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] };
  const pose = (p, shut) => { h.l = gripHand(p, shut); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }, false); g.wait = 0; go(90); const S = g.pizza_, P = g.pizzaPlace();
  for (const o of chooseSlices(S)) { pose({ x: 60, y: 60 }, false); go(40); const from = { x: o.x, y: o.y }; pose(from, false); go(3); pose(from, true); go(6); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (P.plate.x - from.x) * i / 20, y: from.y + (P.plate.y - from.y) * i / 20 }, true); go(1); } go(8); pose(P.plate, false); go(12); assert.equal(o.on, true); }
  pose(P.bell, false); go(70); assert.ok(S.won); assert.equal(g.score, 3); assert.equal(g.turned(390, 844).pizza_, S);
});

// --- Saati kur ---
const watch = (mode, W = 1280, H = 720) => { const g = new Game('hours', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(80); return { g, t, step }; };
// Kolu saat yönünde ya da tersine, yay üzerinde to dakikasına kadar sürükler.
const turnHand = (s, id, from, to, d) => { const { g, t, step } = s, full = id === 'hour' ? 720 : 60, at = v => g.hoursAt(v / full * Math.PI * 2, d); let p = at(from); t.press(1, p.x, p.y); step(2); const n = Math.max(12, Math.ceil(Math.abs(to - from) / full * 60)); for (let i = 1; i <= n; i++) { p = at(from + (to - from) * i / n); t.move(1, p.x, p.y); step(); } step(3); t.release(1); step(30); };
const setClock = s => { const { g } = s, S = g.hours_; if (g.mode.id === 'sonra') { turnHand(s, 'minute', S.now, S.now + S.add, .58); return; } const m = S.target % 60; if (S.now % 60 !== m) turnHand(s, 'minute', S.now % 60, m, .58); if (S.now !== S.target) turnHand(s, 'hour', S.now, S.target, .33); };

test('saati kur: sorular sürüme uyar, dijital yazı doğrudur', () => {
  for (const mode of Object.keys(HOURS)) for (let i = 0; i < 400; i++) { const q = newTime(mode, i % 8); assert.ok(q.target >= 0 && q.target < 720 && (q.options || q.target !== q.from)); assert.equal(q.target % HOURS[mode].step, 0); if (q.add) assert.equal((q.from + q.add + 720) % 720, q.target); if (mode === 'bucuk' && i % 8 < 3) assert.equal(q.target % 60, 30); }
  assert.deepEqual([0, 5, 60, 185, 719, 720].map(digital), ['12:00', '12:05', '1:00', '3:05', '11:59', '12:00']);
});

test('saati kur: kolları çevirerek sekiz saat kurulur, tam puan ve üç yıldız', () => {
  for (const mode of Object.keys(HOURS)) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = watch(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.hours_; assert.equal(S.k, k, `${mode} ${W}x${H}`); if (S.options) { const c = g.hoursPlace().cards[S.options.indexOf(S.target)]; tap(s, c.x, c.y); step(4); } else setClock(s); assert.equal(S.now, S.target, `${mode} ${W}x${H} ${k} ${digital(S.from)} ${S.add} ${digital(S.now)} ${digital(S.target)}`); step(60); assert.ok(S.won); step(60 * 3); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('saati kur: yelkovan on ikiyi geçince saat değişir, akrep dakikayı bozmaz', () => {
  const s = watch('dakika'), { g, step } = s, S = g.hours_; Object.assign(S, { now: 110, view: 110, target: 400 }); step(60); turnHand(s, 'minute', 50, 70, .58); assert.equal(S.now, 130); turnHand(s, 'minute', 10, -10, .58); assert.equal(S.now, 110); turnHand(s, 'hour', 110, 290, .33); assert.equal(S.now, 290); assert.equal(S.moves, 3);
  Object.assign(S, { now: 715, view: 715 }); step(60); turnHand(s, 'minute', 55, 65, .58); assert.equal(S.now, 5);
});

test('saati kur: önce kola sonra sayıya dokunmak da yeter', () => {
  const s = watch('bucuk'), { g, step } = s, S = g.hours_; Object.assign(S, { now: 75, view: 75, target: 510 }); step(60); const at = (h, d) => g.hoursAt(h / 12 * Math.PI * 2, d), touch = p => { tap(s, p.x, p.y); step(30); };
  touch(S.things[1]); touch(at(6, .84)); assert.equal(S.now % 60, 30); touch(S.things[0]); touch(at(8.5, .84)); assert.equal(S.now, 510); step(60); assert.ok(S.won); assert.equal(g.score, 3);
});

test('saati kur: el yalnızca geçerken saat kabul edilmez, ipucu bir puan bırakır, tam saatlerde yelkovan durur', () => {
  let s = watch('tam'), S = s.g.hours_; assert.equal(S.things.length, 1); const p = s.g.hoursAt(0, .33); s.t.press(1, p.x, p.y); s.step(2); for (let i = 1; i <= 60; i++) { const q = s.g.hoursAt(i / 60 * Math.PI * 2, .33); s.t.move(1, q.x, q.y); s.step(); } assert.ok(!S.won && s.g.score === 0); s.t.release(1); s.step(30);
  const h = s.g.hoursPlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); setClock(s); s.step(60); assert.ok(S.won); assert.equal(s.g.score, 1);
});

test('saati kur: saat, kart, robot ve düğme birbirine binmez, ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('hours', W, H, null, { touch: true, mode: 'sonra' }), { face: c, R, card: q, hint: h, bot: b } = g.hoursPlace(), m = `${W}x${H}`; assert.ok(c.x - R * 1.05 >= 0 && c.x + R * 1.05 <= W && c.y + R * 1.05 <= H && R > Math.min(W, H) * .2, m); assert.ok(q.x - q.w / 2 >= 0 && q.y - q.h / 2 > 0, m); assert.ok(q.x + q.w / 2 < c.x - R || q.y + q.h / 2 < c.y - R * 1.05, m);
    assert.ok(Math.hypot(h.x - c.x, h.y - c.y) > R * 1.05 + h.r && h.x + h.r <= W && h.y + h.r <= H, m); assert.ok(Math.hypot(b.x - c.x, b.y - c.y) > R + b.s * .35, m);
  }
});

test('saati kur: kamerada topuz tutulup çevrilir, el açılınca kol yerine oturur', () => {
  const g = new Game('hours', 1280, 720, null, { mode: 'tam' }), h = { hs: 90, l: [] };
  const pose = (p, shut) => { h.l = gripHand(p, shut); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }, false); g.wait = 0; go(80); const S = g.hours_, o = S.things[0], at = v => g.hoursAt(v / 720 * Math.PI * 2, .33); pose({ x: o.x, y: o.y }, false); go(3); pose({ x: o.x, y: o.y }, true); go(6); assert.ok(g.carried(o)); for (let i = 1; i <= 40; i++) { pose(at(S.target * i / 40), true); go(1); } go(8); pose(at(S.target), false); go(12); assert.equal(S.now, S.target); pose({ x: 60, y: 60 }, false); go(60); assert.ok(S.won); assert.equal(g.turned(390, 844).hours_, S);
});

test('saati kur: saat kaç sürümünde üç kart ayrıdır, yanlış kart kapanır ve saatin nasıl okunduğu görünür', () => {
  for (let t = 0; t < 720; t += 5) { const o = readings(t); assert.equal(new Set(o).size, 3, `${t}`); assert.ok(o.includes(t) && o.every(v => v >= 0 && v < 720 && v % 5 === 0), `${t}`); }
  assert.ok(readings(210).includes(375) && readings(210).includes(270));   // 3:30 için 6:15 (kollar karışmış) ve 4:30
  const s = watch('oku'), { g, step } = s, S = g.hours_, card = i => g.hoursPlace().cards[i], bad = S.options.findIndex(v => v !== S.target), ok = S.options.indexOf(S.target);
  tap(s, card(bad).x, card(bad).y); step(4); assert.ok(!S.won && S.out.includes(bad) && S.why < 1); tap(s, card(bad).x, card(bad).y); step(4); assert.equal(S.out.length, 1); tap(s, card(ok).x, card(ok).y); step(4); assert.ok(S.won); assert.equal(g.score, 2);
  const q = watch('oku'), h = q.g.hoursPlace().hint; tap(q, h.x, h.y); q.step(4); const Q = q.g.hours_; assert.ok(Q.out.length === 1 && Q.options[Q.out[0]] !== Q.target);
});

test('saati kur: kamerada karta bakarak beklenince seçilir, kaybolan el seçmez', () => {
  for (const lost of [true, false]) { const g = new Game('hours', 1280, 720, null, { mode: 'oku' }), h = { hs: 90, l: [], lost: false }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; h.l = gripHand({ x: 640, y: 700 }, false); g.wait = 0; go(80); const S = g.hours_, c = g.hoursPlace().cards[S.options.indexOf(S.target)]; h.l = gripHand(c, false); const d = { x: c.x - h.l[8].x, y: c.y - h.l[8].y }; h.l = h.l.map(p => ({ ...p, x: p.x + d.x, y: p.y + d.y })); h.lost = lost; go(30); assert.ok(!S.won); go(50); assert.equal(!!S.won, !lost); }
});

test('saati kur: yan tutulan telefonda saat ve kartlar düğmelerin altında kalmaz, birbirine binmez', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[667, 375], [568, 320], [844, 390], [932, 430]]) for (const touch of [true, false]) for (const mode of ['tam', 'oku', 'sonra']) {
    globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = Math.round(w / h * H), px = W / w, m = `${w}x${h} ${touch} ${mode}`, g = new Game('hours', W, H, null, { touch, mode }), P = g.hoursPlace(), { face: c, R } = P, cards = mode === 'oku' ? P.cards : [P.card];
    assert.ok(c.x + R * 1.05 < W - 300 * px && c.x - R * 1.05 > 0 && c.y - R * 1.05 > 0 && c.y + R * 1.05 < H, `${m} saat`); for (const q of cards) { assert.ok(q.x - q.w / 2 > c.x + R * 1.05 && q.x + q.w / 2 < W, `${m} kart`); assert.ok(q.y - q.h / 2 > 114 * px, `${m} sürüm adı`); assert.ok(q.w > 70 * px && q.h > 40 * px, `${m} kart boyu`); }
    if (cards[1]) assert.ok(cards[1].x - cards[0].x > cards[0].w); const low = cards[0].y + cards[0].h / 2; assert.ok(P.hint.y - P.hint.r > low && P.hint.x + P.hint.r < W - 70 * px && P.bot.y - P.bot.s / 2 > low - 1 && P.bot.x + P.bot.s * .35 < P.hint.x - P.hint.r, `${m} ipucu`); assert.ok(P.chips.y - g.U * .014 > 114 * px && P.chips.y + g.U * .014 < cards[0].y - cards[0].h / 2, `${m} noktalar`);
  } } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

test('taşıma: parmağını kapatmayan oyuncu bıraktığı parçaya bitişik olanı da bekleyerek alır, bıraktığını yanlışlıkla geri almaz', () => {
  const g = new Game('words', 1280, 720, null, { mode: 'harf' }), h = { hs: 90, l: [], lost: false, id: 1 }, a = { r: 40, x: 400, y: 300, hx: 400, hy: 300 }, b = { r: 40, x: 495, y: 300, hx: 495, hy: 300 }, point = (x, y) => { const l = gripHand({ x, y }, false), d = { x: x - l[8].x, y: y - l[8].y }; h.l = l.map(q => ({ ...q, x: q.x + d.x, y: q.y + d.y })); }, go = n => { let out = []; for (let i = 0; i < n; i++) out = out.concat(g.carry(1 / 60, [h], [a, b])); return out; };
  const slide = (x0, y0, x1, y1) => { let out = []; for (let i = 1; i <= 20; i++) { point(x0 + (x1 - x0) * i / 20, y0 + (y1 - y0) * i / 20); out = out.concat(go(1)); } return out; };
  g.touch = false; point(400, 300); go(60); assert.ok(g.carried(a)); slide(400, 300, 400, 200); slide(400, 200, 400, 300); assert.equal(go(70)[0]?.thing, a); go(90); assert.ok(!g.carried(a));   // yerinde bekleyen el geri almaz
  slide(400, 300, 455, 300); slide(455, 300, 400, 300); go(90); assert.ok(!g.carried(a) && !g.carried(b));   // komşuya değip dönünce de
  slide(400, 300, 495, 300); go(70); assert.ok(g.carried(b));
});

test('saati kur: parmağını kapatmayan oyuncu bıraktığı kolun yanındaki öbür kola geçebilir, beklemek kolu oynatmaz', () => {
  const g = new Game('hours', 1280, 720, null, { mode: 'dakika' }), h = { hs: 90, l: gripHand({ x: 60, y: 60 }, false), lost: false }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, point = p => { const l = gripHand(p, false), d = { x: p.x - l[8].x, y: p.y - l[8].y }; h.l = l.map(q => ({ ...q, x: q.x + d.x, y: q.y + d.y })); };
  g.wait = 0; go(80); const S = g.hours_, [hour, minute] = S.things; Object.assign(S, { now: 30, view: 30, target: 400 }); go(40); point({ x: minute.x + 12, y: minute.y }); go(70); assert.ok(g.carried(minute)); assert.equal(S.now, 30);
  for (let i = 1; i <= 40; i++) { point(g.hoursAt((30 - 25 * i / 40) / 60 * Math.PI * 2, .58)); go(1); } go(75); assert.ok(!g.carried(minute)); assert.equal(S.now, 5); for (let i = 0; i <= 10; i++) { point({ x: minute.x + (hour.x - minute.x) * i / 10, y: minute.y + (hour.y - minute.y) * i / 10 }); go(1); } go(70); assert.ok(g.carried(hour));
});

test('saati kur: parmağını kapatmayan oyuncu kolu bir sayı çevirip durunca kol bırakılır, küçük saatte de', () => {
  const g = new Game('hours', 720, 960, null, { mode: 'tam' }), h = { hs: 90, l: [], lost: false }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, point = p => { const l = gripHand(p, false), d = { x: p.x - l[8].x, y: p.y - l[8].y }; h.l = l.map(q => ({ ...q, x: q.x + d.x, y: q.y + d.y })); };
  point({ x: 60, y: 60 }); g.wait = 0; go(80); const S = g.hours_; S.target = 60; point(S.things[0]); go(70); assert.ok(g.carried(S.things[0])); for (let i = 1; i <= 20; i++) { point(g.hoursAt(i / 20 / 12 * Math.PI * 2, .33)); go(1); } go(120); assert.ok(S.won); assert.equal(g.score, 3);
});

test('saati kur: kamerada yakındaki büyük el saatin en altındaki topuza yetişir', () => {
  const g = new Game('hours', 1280, 720, null, { mode: 'dakika' }), low = g.hoursAt(Math.PI, .58), z = 720 * .24; g.wait = 0; assert.ok(low.y < 720 - z * 1.4, `${low.y}`);
});

test('oyun sayfalarındaki kısa bilgilerde doldurulmamış yer kalmaz', () => { for (const c of Array.isArray(CATALOG) ? [CATALOG] : Object.values(CATALOG)) for (const g of c) { assert.equal(typeof g.goal, 'string', g.id); assert.ok(!/[{}]|undefined/.test(g.goal), `${g.id} ${g.goal}`); } });

// --- Örüntü treni ---
const TRAIN = ['renk', 'sekil', 'ikisi', 'sayi'], station = (mode, W = 1280, H = 720) => { const g = new Game('train', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(110); return { g, t, step }; };
const loadWagon = (s, o, to) => { const { g, t, step } = s, from = { x: o.x, y: o.y }; t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 10; i++) { t.move(1, from.x + (to.x - from.x) * i / 10, from.y + (to.y - from.y) * i / 10); step(); } step(6); assert.ok(g.carried(o)); t.release(1); step(6); };
const emptyWagon = S => S.holes.find(i => !S.full.includes(i)), rightLoad = (S, i = emptyWagon(S)) => S.things.find(o => same(o, S.cells[i])), wrongLoad = S => S.things.find(o => !S.holes.some(i => same(o, S.cells[i])));

test('örüntü treni: eksik yerin eşi görünür, doğru yük tepsidedir, yanlış seçenekler dizinin yerine geçmez', () => {
  for (const mode of TRAIN) for (let n = 0; n < 600; n++) {
    const k = n % 8, q = newTrain(mode, k), m = `${mode} ${k} ${JSON.stringify(q)}`; assert.equal(q.cells.length, WAGONS); assert.ok(q.options.length >= 2 && q.options.length <= 4, m); assert.ok(!q.holes.includes(0) || q.holes.length === 2, m);
    for (const h of q.holes) assert.equal(q.options.filter(o => same(o, q.cells[h])).length, q.holes.filter(i => same(q.cells[i], q.cells[h])).length, m);
    if (mode === 'sayi') { const v = q.cells.map(c => c.v), d = v.map((x, i) => x - v[i - 1]).slice(1); assert.ok(d.every(x => x === d[0]) || v.every((x, i) => !i || x === 2 * v[i - 1]), m); assert.ok(v.every(x => x > 0), m); assert.equal(new Set(q.options.map(o => o.v)).size, q.options.length); continue; }
    const [pc, ps] = [q.periods[0], q.periods.at(-1)], open = i => !q.holes.includes(i) && i >= 0 && i < WAGONS; q.cells.forEach((c, i) => { if (i + pc < WAGONS) assert.equal(c.c, q.cells[i + pc].c, m); if (i + ps < WAGONS) assert.equal(c.s, q.cells[i + ps].s, m); }); for (const h of q.holes) for (const p of q.periods) assert.ok([h - p, h + p, h - 2 * p, h + 2 * p].some(open), m);
  }
});

test('örüntü treni: sürükleyerek sekiz tren yolcu edilir, tam puan ve üç yıldız', () => {
  for (const mode of TRAIN) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = station(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.train_; assert.equal(S.k, k, `${mode} ${W}x${H}`); while (!S.won) { const i = emptyWagon(S); loadWagon(s, rightLoad(S), g.trainCell(i)); assert.ok(S.full.includes(i), `${mode} ${W}x${H} ${k}`); } step(60 * 5 + 20); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('örüntü treni: tek boş vagonda dokunmak yeter, iki boş vagonda vagona da dokunulur', () => {
  const s = station('renk'), { g, step } = s, o = rightLoad(g.train_); tap(s, o.x, o.y); step(4); assert.ok(g.train_.won); assert.equal(g.score, 3);
  const z = station('sekil'); for (let i = 0; i < 40 && z.g.train_.holes.length < 2; i++) z.g.trainDeal(6); z.step(110); const S = z.g.train_; assert.equal(S.holes.length, 2); while (!S.won) { const i = emptyWagon(S), p = rightLoad(S), c = z.g.trainCell(i); const both = !S.full.length; tap(z, p.x, p.y); z.step(4); if (both) { assert.equal(z.g.chosen, p); tap(z, c.x, c.y); z.step(4); } assert.ok(S.full.includes(i)); } assert.equal(z.g.score, 3);
});

test('örüntü treni: yanlış yük tepsiye döner ve puanı düşürür, ipucu bir puan bırakır', () => {
  let s = station('renk'), S = s.g.train_, o = wrongLoad(S); loadWagon(s, o, s.g.trainCell(emptyWagon(S))); assert.equal(S.wrong, 1); assert.ok(!S.won && S.things.includes(o)); s.step(60); assert.ok(Math.hypot(o.x - o.hx, o.y - o.hy) < 3); loadWagon(s, rightLoad(S), s.g.trainCell(emptyWagon(S))); assert.equal(s.g.score, 2);
  s = station('sayi'); S = s.g.train_; const h = s.g.trainPlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); assert.equal(S.glow.t, rightLoad(S)); loadWagon(s, rightLoad(S), s.g.trainCell(emptyWagon(S))); assert.equal(s.g.score, 1);
});

test('örüntü treni: tren, tepsi, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) for (const k of [0, 6]) {
    const g = new Game('train', W, H, null, { touch: true, mode: k ? 'ikisi' : 'renk' }); g.trainDeal(k); g.train_.off = 0; g.trainHome(); const P = g.trainPlace(), m = `${W}x${H}`, T = P.tray, S = g.train_, half = T.gap * (S.options.length - 1) / 2 + T.r * 1.45; assert.ok(P.left >= 0 && g.trainCell(5).x + P.c / 2 <= W + 1, m); assert.ok(g.trainCell(5).rail + P.c * .3 < T.y - T.r * 1.3, m); assert.ok(P.rail - P.c * 1.3 > P.chips.y, m); assert.ok(half <= W / 2 && T.y + T.r * 1.3 < H, m); assert.ok(T.gap >= T.r * 2, m);
    if (W > H) { assert.ok(P.hint.x - P.hint.r > W / 2 + half && P.bot.x + P.bot.s * .4 < W / 2 - half, m); assert.ok(T.y + T.r * 1.3 < H * .895, m); } else assert.ok(P.hint.y - P.hint.r > T.y + T.r * 1.3, m);
  }
});

test('örüntü treni: kamerada parça vagonun üstüne gelince konur, yanlışı bekleyince geri döner; ekran dönünce oyun sürer', () => {
  const g = new Game('train', 1280, 720, null, { mode: 'renk' }), h = { hs: 90, l: [] }; const pose = (p, shut) => { h.l = gripHand(p, shut); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }, false); g.wait = 0; go(110); const S = g.train_, carryTo = (o, wait) => { const from = { x: o.x, y: o.y }, to = g.trainCell(emptyWagon(S)); pose(from, false); go(20); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (to.x - from.x) * i / 20, y: from.y + (to.y - from.y) * i / 20 }, false); go(1); } go(wait); };
  const bad = wrongLoad(S); carryTo(bad, 80); assert.equal(S.wrong, 1); pose({ x: 60, y: 60 }, false); go(60); carryTo(rightLoad(S), 25); assert.ok(S.won); assert.equal(g.score, 2); assert.equal(g.turned(390, 844).train_, S);
});

test('örüntü treni: kendi trenini kuran her sırayı seçebilir, sürdürürken yanlış geri döner, kalanını tren doldurur', () => {
  const s = station('kur'), { g, step } = s; for (let k = 0; k < 4; k++) { const S = g.train_, n = [2, 2, 3, 3][k]; assert.equal(S.free, n); assert.ok(!g.trainAsk()); const pick = k === 1 ? [0, 0] : [0, 1, 0].slice(0, n);
    for (let i = 0; i < n * 2; i++) { assert.deepEqual(g.trainOpen(), [i]); if (i === n && k === 2) { const S0 = S.wrong; tap(s, S.things[2].x, S.things[2].y); step(50); assert.equal(S.wrong, S0 + 1); assert.deepEqual(S.why.mates, [0]); } const o = S.things[pick[i % n]]; if (i % 2) loadWagon(s, o, g.trainCell(i)); else { tap(s, o.x, o.y); step(4); } step(45); assert.equal(S.things.length, 4); assert.ok(same(S.cells[i], o)); }
    assert.ok(S.won, `${k}`); assert.equal(S.full.length, WAGONS); S.cells.forEach((c, i) => assert.ok(same(c, S.cells[i % n]))); step(60 * 4); }
  assert.ok(g.over); assert.equal(g.score, 11);
});

test('örüntü treni: yanlışta eş vagonlar ve sayıların adımı görünür, ikinci yanlışta doğru parça parlar', () => {
  for (const mode of ['renk', 'sayi']) { const s = station(mode), S = s.g.train_; for (let n = 1; n < 3; n++) { loadWagon(s, wrongLoad(S), s.g.trainCell(emptyWagon(S))); assert.equal(S.wrong, n); assert.ok(S.why); assert.equal(S.why.mates.length, mode === 'renk' ? 1 : 0); if (n < 2) assert.equal(S.glow, null); s.step(50); } assert.equal(S.glow.t, rightLoad(S)); s.step(400); assert.equal(S.why, null); loadWagon(s, rightLoad(S), s.g.trainCell(emptyWagon(S))); assert.equal(s.g.score, 1); }
});

test('örüntü treni: kamerada yakındaki büyük el de tepsiye ve vagona yetişir', () => {
  for (const mode of [...TRAIN, 'kur']) for (const size of [.12, .24]) for (const [W, H] of [[1280, 720], [1280, 590], [720, 1280], [720, 960]]) {
    const g = new Game('train', W, H, null, { mode }), z = Math.min(W, H) * size, h = { l: [], hs: z }; let x = W / 2, y = H * .6; const go = to => { if (to && h.l[8]) { x += (to.x - h.l[8].x) * .15; y += (to.y - h.l[8].y) * .15; } y = Math.min(H - z * .9, y); h.l = handUp([1, 1, 0, 0, 0], x, y + z * .9, z * 1.9, true); g.update(1 / 60, [h]); };
    go(); g.wait = 0; for (let i = 0; i < 80; i++) go(); const S = g.train_; for (let i = 0; i < 1500 && !S.won; i++) { const o = S.things.find(t => g.carried(t)), hole = g.trainOpen()[0]; go(o ? g.trainCell(hole) : S.free && S.full.length < S.free ? S.things[0] : S.things.find(t => same(t, S.cells[hole]))); } assert.ok(S.won, `${mode} ${size} ${W}x${H}`); }
});

test('örüntü treni: yan tutulan telefonda vagonlar, noktalar ve ipucu düğmelerin altında kalmaz', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[667, 375], [568, 320], [844, 390], [932, 430]]) for (const touch of [true, false]) { globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = Math.round(w / h * H), px = W / w, m = `${w}x${h} ${touch}`, g = new Game('train', W, H, null, { touch, mode: 'ikisi' }); g.trainDeal(6); g.train_.off = 0; g.trainHome(); const P = g.trainPlace(), T = P.tray, half = T.gap * 1.5 + T.r * 1.45, last = g.trainCell(5), top = Math.min(...[0, 5].map(i => g.trainCell(i).y - g.trainCell(i).r));
    assert.ok(top > 114 * px, `${m} sürüm adı`); assert.ok(P.chips.x + 3.5 * g.U * .045 < W - 300 * px && P.chips.x - 3.5 * g.U * .045 > 70 * px, `${m} noktalar`); assert.ok(P.hint.x + P.hint.r < W - 70 * px || P.hint.y + P.hint.r < H - 70 * px && P.hint.y - P.hint.r > 114 * px, `${m} ipucu`); assert.ok(P.hint.x - P.hint.r > T.x + half, `${m} ipucu tepsi`); assert.ok(T.x - half > 0); assert.ok(last.x + last.r < W - 70 * px || last.rail < H - 70 * px, `${m} kayıt`);
    if (touch) assert.ok(T.y - T.r * 1.3 > last.rail + P.c * .28 && T.y + T.r * 1.3 < H, `${m} tepsi`); else assert.ok(T.y + T.r * 1.3 < P.rail - P.c * 1.22 && T.x + half < W - 196 * px, `${m} üst tepsi`); } } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

// ---- röntgen merceği
const xrayer = (mode, { W = 1280, H = 720, touch = false } = {}) => { const g = new Game('xray', W, H, null, { touch, mode }), t = new Touch(); g.wait = 0; return { g, t, step: (n = 1, hands) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 30, hands || (touch ? t.hands(g, 1 / 30) : [])); } }; };
// Kameradaki el: çimdikleyen parmaklar x, y noktasında.
const pinchAt = (h, x, y, shut) => { h.hs = 110; h.l = handAt('open', x, y + 150, 200); const d = shut ? 6 : 60; h.l[4] = { x: x - d, y }; h.l[8] = { x: x + d, y }; return h; };
const pullOpen = (s, h, a, b, extra = []) => { s.step(3, [pinchAt(h, a.x, a.y, false), ...extra]); s.step(3, [pinchAt(h, a.x, a.y, true), ...extra]); for (let i = 1; i <= 12; i++) s.step(1, [pinchAt(h, a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12, true), ...extra]); s.step(12, [pinchAt(h, b.x, b.y, true), ...extra]); s.step(3, [pinchAt(h, b.x, b.y, false), ...extra]); };
const frameOf = w => ({ x: Math.min(w.a.x, w.b.x), y: Math.min(w.a.y, w.b.y), w: Math.abs(w.a.x - w.b.x), h: Math.abs(w.a.y - w.b.y) });
test('röntgen merceği: çimdikle çekilen pencere kalır, köşeden büyür, kenardan taşınır, küçülünce kapanır', () => {
  const s = xrayer('serbest'), { g } = s, h = {}; pullOpen(s, h, { x: 300, y: 200 }, { x: 700, y: 500 }); assert.equal(g.windows.length, 1); let r = frameOf(g.windows[0]); assert.ok(Math.abs(r.x - 300) < 5 && Math.abs(r.w - 400) < 8 && Math.abs(r.h - 300) < 8, JSON.stringify(r)); s.step(60, []); assert.equal(g.windows.length, 1, 'el gidince pencere kalmalı');
  pullOpen(s, h, { x: 700, y: 500 }, { x: 900, y: 600 }); assert.equal(g.windows.length, 1); r = frameOf(g.windows[0]); assert.ok(Math.abs(r.w - 600) < 10, 'köşe ' + r.w);
  pullOpen(s, h, { x: 600, y: 200 }, { x: 700, y: 260 }); assert.equal(g.windows.length, 1); const q = frameOf(g.windows[0]); assert.ok(Math.abs(q.w - r.w) < 2 && Math.abs(q.x - r.x - 100) < 10, 'taşıma ' + q.x);
  pullOpen(s, h, { x: q.x + q.w, y: q.y + q.h }, { x: q.x + 15, y: q.y + 15 }); assert.equal(g.windows.length, 0, 'küçülen pencere kapanmalı');
  for (let i = 0; i < 9; i++) pullOpen(s, h, { x: 100 + i * 100, y: 100 + i * 30 }, { x: 250 + i * 100, y: 330 + i * 30 }); assert.ok(g.windows.length <= 6 && g.windows.length > 2); g.wipe(); assert.equal(g.windows.length, 0);
});
test('röntgen merceği: yumruk pencere açmaz, dört el aynı anda açar', () => {
  const s = xrayer('serbest'), fist = { hs: 100, l: handUp([0, 0, 0, 0, 0], 600, 500, 200) }; fist.l[4] = { ...fist.l[8] }; fist.l[8] = { ...fist.l[5] }; fist.l[4] = { ...fist.l[5] }; s.step(30, [fist]); assert.equal(s.g.windows.length, 0);
  const hs = [0, 1, 2, 3].map(() => ({})), at = (k, shut) => hs.map((h, i) => pinchAt(h, 100 + i * 300 + k * 180, 150 + k * 200, shut)); s.step(3, at(0, false)); for (let i = 0; i <= 12; i++) s.step(1, at(i / 12, true)); s.step(12, at(1, true)); s.step(2, at(1, false)); assert.equal(s.g.windows.length, 4);
});
const facesAt = (...a) => a.map(([x, y, h, o], id) => ({ id, p: faceAt(x, y, h, o) }));
test('röntgen merceği: yüz noktaları aynalı da olsa göz solda, ağız açıklığı doğru okunur', () => {
  const a = readFace(faceAt(400, 300, 200, { open: .2 })), m = readFace(faceAt(400, 300, 200, {}).map(p => ({ x: 800 - p.x, y: p.y }))); assert.ok(a.open > .12 && m.open < .05); for (const f of [a, m]) { assert.ok(f.eyes[0].x < f.eyes[1].x && f.lips[0].x < f.lips[1].x && f.right.x > .9 && f.down.y > .9); assert.ok(!f.eyes[0].shut); } assert.ok(readFace(faceAt(0, 0, 200, { shut: true })).eyes[0].shut);
});
test('röntgen merceği: her görev doğru pencerede biter, yanlışında bitmez', () => {
  const f = (x, o) => readFace(faceAt(x, 300, 200, o)), hand = { id: 1, l: handAt('open', 700, 420, 200) }, P = { faces: [f(300, { open: .2 }), f(520, { open: .2 })], hands: [hand] }, all = { x: 0, y: 0, w: 1280, h: 720 }, l = hand.l, rs = (r, q) => id => TASKS[id].ok(TASKS[id].all ? [r] : r, P, q), whole = rs(all);
  for (const id of ['el', 'kafa', 'agiz', 'elkafa', 'kafalar', 'gulus']) assert.ok(whole(id), id); for (const id of ['gozler', 'disler']) assert.ok(!whole(id), id); assert.ok(!rs(all, { part: 0 })('parmak'));
  assert.ok(rs({ x: 200, y: 260, w: 200, h: 45 })('gozler')); assert.ok(rs({ x: 200, y: 330, w: 200, h: 90 })('disler')); assert.ok(rs({ x: l[4].x - 30, y: l[4].y - 20, w: 60, h: 60 }, { part: 0 })('parmak')); assert.ok(!rs({ x: 200, y: 180, w: 200, h: 250 })('kafalar')); assert.ok(!rs({ x: 200, y: 180, w: 200, h: 250 })('gulus'));
});
test('röntgen merceği: görevli sürümde pencereyi açan aile puan alır, bilgi okunurken süre durur, süre bitince oyun biter', () => {
  const s = xrayer('gorev'), { g } = s, h = {}, still = { hs: 100, l: handAt('open', 900, 560, 180) }; g.faces = facesAt([300, 300, 200, { open: .2 }], [560, 300, 180, { open: .2 }]); s.step(5, [still]); assert.equal(g.quest.id, 'el'); assert.equal(g.score, 0);
  pullOpen(s, h, { x: 760, y: 340 }, { x: 1080, y: 640 }, [still]); assert.equal(g.score, 2); assert.match(g.fact, /27/); const left = g.left; s.step(20, [still]); assert.ok(Math.abs(g.left - left) < .2); s.step(80, [still]); assert.equal(g.windows.length, 0); assert.ok(g.quest && g.quest.id !== 'el');
  g.quest = { id: 'kafalar', part: null, t: 0, near: 0 }; pullOpen(s, h, { x: 150, y: 120 }, { x: 760, y: 520 }, [still]); s.step(10, [still]); assert.equal(g.score, 4); s.step(30 * 200, [still]); assert.ok(g.over);
});
test('röntgen merceği: tek başına oynayana iki kişilik görev çıkmaz, yüz gidince yüz görevi değişir', () => {
  const s = xrayer('gorev'), still = { hs: 100, l: handAt('open', 900, 560, 180) }; s.g.faces = facesAt([300, 300, 200]); s.step(5, [still]); for (let i = 0; i < 300; i++) { s.g.found_ = i % 7 + 1; assert.ok(!['kafalar', 'gulus'].includes(s.g.newQuest().id)); }
  s.g.quest = { id: 'gozler', part: null, t: 0, near: 0 }; s.g.faces = []; s.step(30 * 7, [still]); assert.equal(TASKS[s.g.quest.id].need, 'hand');
});
test('röntgen merceği: kamerasız sürüklenen pencere açılır, çizgi aileyle bütün görevler yapılabilir', () => {
  for (const [W, H] of [[1280, 720], [390, 844]]) {
    const s = xrayer('gorev', { W, H, touch: true }), { g, t } = s; s.step(5); const drag = (a, b) => { t.press(1, a.x, a.y); s.step(2); for (let i = 1; i <= 8; i++) { t.move(1, a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); s.step(); } t.release(1); s.step(2); };
    drag({ x: 5, y: 5 }, { x: W - 5, y: H - 5 }); assert.equal(g.windows.length, 1); s.step(30); assert.ok(g.score > 0, 'el görevi'); s.step(100); const done = new Set();
    for (const id of ['kafa', 'gozler', 'disler', 'agiz', 'elkafa', 'kafalar', 'gulus']) { g.wipe(); g.quest = { id, part: null, t: 0, near: 0 }; const n = g.score, f = g.people.faces[0], q = f.h; if (id === 'gozler') drag({ x: f.c.x - q * .42, y: f.c.y - q * .17 }, { x: f.c.x + q * .42, y: f.c.y + q * .2 }); else if (id === 'disler') drag({ x: f.c.x - q * .42, y: f.c.y + q * .17 }, { x: f.c.x + q * .42, y: f.c.y + q * .75 }); else drag({ x: 2, y: 2 }, { x: W - 2, y: H - 2 }); s.step(30 * 8); if (g.score > n) done.add(id); g.rest = 0; g.over = false; g.left = 60; }
    assert.equal(done.size, 7, `${W}x${H}: ${[...done]}`);
  }
});

// --- Robot sapanı ---
const slingGame = (mode = 'kolay', W = 1280, H = 720) => { const g = new Game('sling', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(4); return { g, t, step }; };
const fling = ({ g, t, step }, pull) => { const V = g.slingView(), a = V.px(REST), b = { x: a.x + pull.x * V.s, y: a.y + pull.y * V.s }; t.press(1, a.x, a.y); step(2); assert.ok(g.sling_.grip); for (let i = 1; i <= 8; i++) { t.move(1, a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); step(); } step(3); t.release(1); step(2); };
const sleepers = w => w.bodies.filter(b => b.type === 'yıldız').length;

test('robot sapanı: kuleler kendiliğinden devrilmez, yıldızlar kendiliğinden uyanmaz', () => {
  LEVELS.forEach((L, k) => { const w = build(k); w.asleep = false; const at = w.bodies.map(b => [b, b.x, b.y]); assert.ok(L.blocks.every(([x, y, a]) => x + a / 2 <= 13 && x - a / 2 > 6), `${k}`); for (let i = 0; i < 480; i++) assert.equal(advance(w, 1 / 120).woke.length, 0, `bölüm ${k + 1}`); for (const [b, x, y] of at) assert.ok(Math.hypot(b.x - x, b.y - y) < .03, `bölüm ${k + 1}`); });
});

test('robot sapanı: her bölüm verilen robotlarla biter', () => {
  const copy = w => { const c = build(0); c.bodies = structuredClone(w.bodies); c.n = w.n; c.asleep = w.asleep; return c; };
  const play = (w, p, kind, at) => { const b = launch(w, p, kind); for (let i = 0; i < 1000; i++) { if (at && b.age >= at) power(w, b); advance(w, 1 / 120); if (!w.bodies.some(o => o.type === 'robot') && (w.asleep || i > 700)) break; } return w; };
  LEVELS.forEach((L, k) => { let w = build(k); for (const kind of L.bots) { let best = null; for (const a of [-5, 5, 15, 25, 35, 45, 55]) for (const f of [.75, .88, 1]) { if (best && !sleepers(best)) break; const r = a * Math.PI / 180, c = play(copy(w), { x: -Math.cos(r) * PULL * f, y: Math.min(1.7, Math.sin(r) * PULL * f) }, kind, kind === 'n' ? 0 : .35); if (!best || sleepers(c) < sleepers(best)) best = c; } w = best; if (!sleepers(w)) break; } assert.equal(sleepers(w), 0, `bölüm ${k + 1}`); });
});

test('robot sapanı: sürükleyip bırakınca robot uçar, yıldız uyanır, sonraki bölüm gelir', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = slingGame('kolay', W, H), { g, step } = s, n = g.sling_.queue.length; fling(s, { x: -1.8, y: .3 }); assert.equal(g.sling_.queue.length, n - 1); assert.equal(g.sling_.phase, 'uçuş'); step(150); assert.equal(g.sling_.phase, 'bitti', `${W}x${H}`); assert.equal(g.score, 10 + 5 * (n - 1)); step(150); assert.equal(g.sling_.at, 1); assert.equal(g.turned(H, W).sling_, g.sling_); }
});

test('robot sapanı: sonuna kadar çekilen robotun arkasında ele yer kalır, kuleler ekrandan taşmaz', () => {
  for (const [W, H] of [[390, 664], [390, 844], [844, 390], [768, 1024], [1280, 720]]) { const V = slingGame('kolay', W, H).g.slingView(), min = Math.min(W, H); assert.ok(V.px({ x: REST.x - PULL, y: REST.y }).x > min * .17, `${W}x${H}`); assert.ok(V.px({ x: 12.4, y: 0 }).x <= W, `${W}x${H}`); }
});

test('robot sapanı: ekranın dışına yuvarlanan yıldız bölümü kilitlemez', () => {
  for (const [W, H] of [[390, 664], [844, 390], [768, 1024], [1280, 720]]) { const V = slingGame('kolay', W, H).g.slingView(); assert.ok(V.px({ x: SEEN - .36, y: 0 }).x < W, `${W}x${H}`); }
  const w = build(0), b = w.bodies.find(b => b.type === 'yıldız'); b.x = SEEN + .1; assert.equal(advance(w, 1 / 120).woke.length, 1);
});

test('robot sapanı: robot sapana gelirken basılı duran parmak onu tutar, ileri çekene hareket yeniden gösterilir', () => {
  const s = slingGame(), { g, t, step } = s, V = g.slingView(), a = V.px(REST); fling(s, { x: -.55, y: .02 }); t.press(1, a.x, a.y); for (let i = 0; i < 400 && g.sling_.phase !== 'nişan'; i++) step(); step(3); assert.ok(g.sling_.grip); t.release(1); step(3); assert.equal(g.sling_.phase, 'nişan');
  fling(s, { x: 1.4, y: .3 }); assert.ok(g.sling_.idle > 9); step(5); assert.equal(g.sling_.phase, 'nişan');
});

test('robot sapanı: az ya da ileri çekince robot harcanmaz', () => {
  const s = slingGame(), n = s.g.sling_.queue.length; for (const p of [{ x: -.2, y: .1 }, { x: 1.4, y: .3 }]) { fling(s, p); assert.equal(s.g.sling_.queue.length, n); assert.equal(s.g.sling_.phase, 'nişan'); s.step(40); }
});

test('robot sapanı: klavyede oklar nişan alır, Enter atar', () => {
  const { g, t, step } = slingGame(), n = g.sling_.queue.length; t.key('ArrowLeft', true, g); step(20); t.key('ArrowLeft', false, g); assert.ok(g.sling_.pull.x < -1.3); t.key('Enter', true, g); step(2); t.key('Enter', false, g); assert.equal(g.sling_.queue.length, n - 1);
  step(60); t.key('Enter', true, g); step(2); assert.equal(g.sling_.queue.length, n - 1, 'uçuşta ikinci robot gitmemeli');
});

test('robot sapanı: mor robot havada üçe bölünür, turuncu hızlanır, çarpmış robotta güç çalışmaz', () => {
  const count = g => g.sling_.w.bodies.filter(b => b.type === 'robot').length, air = kind => { const s = slingGame(); s.g.sling_.queue = [kind, 'n']; fling(s, { x: -1.5, y: .9 }); s.step(12); return s; };
  const u = air('u'); tap(u, 640, 200); u.step(2); assert.equal(count(u.g), 3); tap(u, 640, 200); u.step(2); assert.equal(count(u.g), 3);
  const r = air('r'), b = r.g.sling_.main, v = Math.hypot(b.vx, b.vy); tap(r, 640, 200); r.step(2); assert.ok(Math.hypot(b.vx, b.vy) > v * 1.4); const n = air('n'), m = n.g.sling_.main, w = Math.hypot(m.vx, m.vy); tap(n, 640, 200); n.step(1); assert.ok(Math.hypot(m.vx, m.vy) < w * 1.05);
});

test('robot sapanı: ustada robotlar bitince can gider ve bölüm baştan başlar, üçüncüde oyun biter; kolayda robot eklenir', () => {
  const miss = s => { const at = s.g.sling_; for (let i = 0; i < 9 && s.g.sling_ === at && !s.g.over; i++) { if (at.phase === 'nişan') fling(s, { x: -.14, y: .6 }); s.step(60 * 6); } };
  const z = slingGame('usta'); for (const left of [2, 1, 0]) { miss(z); assert.equal(z.g.lives, left); assert.equal(z.g.score, 0); } assert.ok(z.g.over);
  const e = slingGame(), n = e.g.sling_.queue.length; miss(e); assert.equal(e.g.sling_.at, 0); assert.equal(e.g.sling_.queue.length, n + 1); assert.ok(!e.g.over);
});

test('robot sapanı: kamerada çimdik tutar, parmaklar açılınca son çekişle atar, kaybolan el robotu harcamaz', () => {
  const g = new Game('sling', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, V = g.slingView(), c = V.px(REST), pose = (x, y, shut) => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: x - 60, y: y + (i ? 20 : 120) })); for (const k of [12, 16, 20]) h.l[k] = { x: x - 70, y: y - 90 }; h.l[8] = { x, y: y - (shut ? 5 : 45) }; h.l[4] = { x, y: y + (shut ? 5 : 45) }; }, go = (n, on = true) => { for (let i = 0; i < n; i++) g.update(1 / 30, on ? [h] : []); };
  g.wait = 0; pose(c.x, c.y, false); go(10); const S = g.sling_, n = S.queue.length; assert.ok(!S.grip, 'açık el tutmamalı'); const pull = () => { pose(c.x, c.y, false); go(4); pose(c.x, c.y, true); go(3); assert.ok(S.grip); for (let i = 1; i <= 15; i++) { pose(c.x - 170 * i / 15, c.y + 40 * i / 15, true); go(1); } go(6); };
  pull(); go(30, false); assert.ok(!S.grip); assert.equal(S.queue.length, n); g.wait = 0; go(10); g.wait = 0;
  pull(); const p = { ...S.pull }; pose(c.x - 90, c.y - 60, false); go(4); assert.equal(S.queue.length, n - 1); assert.ok(Math.abs(S.pull.x - p.x) < .15 && Math.abs(S.pull.y - p.y) < .15, 'açılan el nişanı bozdu');
});

test('robot sapanı: cam çarpınca kırılır ve robot yoluna devam eder, yay zıplatır, önceki atışın izi kalır', () => {
  const w = build(12), b = launch(w, { x: -1.8, y: .3 }, 'n'); b.y = -.6; b.x = 6.5; b.vx = 10; b.vy = 0; let broken = 0; for (let i = 0; i < 40 && !broken; i++) broken += advance(w, 1 / 120).broken.length; assert.equal(broken, 1); assert.ok(b.vx > 7); assert.equal(b.hit, 0); let woke = 0; for (let i = 0; i < 240; i++) woke += advance(w, 1 / 120).woke.length; assert.equal(woke, 1);
  const y = build(15), c = launch(y, { x: -1, y: 0 }, 'n'); c.x = 7.7; c.y = -3; c.vx = 0; c.vy = 0; let up = 0; for (let i = 0; i < 160; i++) { advance(y, 1 / 120); up = Math.min(up, c.vy); } assert.ok(up < -4, `${up}`);
  const s = slingGame(); fling(s, { x: -.55, y: .02 }); s.step(200); assert.equal(s.g.sling_.phase, 'nişan'); assert.ok(s.g.sling_.trail.length > 2);
});

// --- Müzik çiz ---
const sheet = (o = {}) => { const g = new Game('sketch', o.W || 1280, o.H || 720, o.sound || null, { touch: o.touch ?? true }), t = new Touch(), step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) g.update(dt, t.hands(g, dt)); }; return { g, t, step }; };
const drawLine = ({ t, step }, pts) => { t.press(1, ...pts[0]); step(2); for (let i = 1; i < pts.length; i++) for (let k = 1; k <= 8; k++) { t.move(1, pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / 8, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / 8); step(); } t.release(1); step(2); };

test('müzik çiz: yükseklik notaya döner, notalar hep aynı diziden gelir', () => {
  assert.equal(pitchAt(0), 84); assert.equal(pitchAt(1), 36); assert.equal(pitchAt(.25), 72); let old = 99; for (let y = 0; y <= 1; y += .01) { const m = pitchAt(y); assert.ok([0, 3, 5, 7, 10].includes(m % 12)); assert.ok(m <= old); old = m; }
});
test('müzik çiz: çizginin her adımı bir nota, halka iki nota, nokta tek nota verir', () => {
  const line = [{ x: 0, y: .25 }, { x: 1, y: .25 }]; for (let k = 0; k < STEPS; k++) assert.deepEqual(notesAt(line, k), [72]);
  const ring = Array.from({ length: 41 }, (_, i) => ({ x: .5 + Math.cos(i / 40 * Math.PI * 2) * .1, y: .5 + Math.sin(i / 40 * Math.PI * 2) * .2 })); assert.equal(notesAt(ring, 12).length, 2); assert.equal(notesAt(ring, 3).length, 0);
  const dot = [{ x: .501, y: .5 }, { x: .503, y: .5 }]; assert.equal(Array.from({ length: STEPS }, (_, k) => notesAt(dot, k).length).reduce((a, b) => a + b), 1);
});
test('müzik çiz: sürükleyince çizgi oluşur, bırakınca biter, temizleyince silinir, ekran dönünce kalır', () => {
  const s = sheet(); drawLine(s, [[200, 500], [500, 200], [900, 420]]); const S = s.g.sketch_; assert.equal(S.strokes.length, 1); const P = S.strokes[0].path; assert.ok(S.strokes[0].done && P.length > 20); assert.ok(Math.abs(P[0].x - 200 / 1280) < .01 && Math.abs(P.at(-1).x - 900 / 1280) < .01 && Math.abs(P.at(-1).y - 420 / 720) < .01);
  s.t.press(2, 300, 300); s.step(2); const r = s.g.turned(720, 1280); assert.equal(r.sketch_, S); r.update(1 / 60, []); assert.ok(S.strokes.every(q => q.done)); r.wipe(); assert.equal(r.sketch_.strokes.length, 0);
  for (let i = 0; i < 40; i++) drawLine(s, [[100 + i * 20, 300], [110 + i * 20, 320]]); assert.equal(S.strokes.length, MOST);
});
test('müzik çiz: tarama her turda aynı ezgiyi doğru anda sıraya koyar, süren nota kesilmez; ses kapalıyken birikmez', () => {
  const play = fps => { const calls = [], ctx = { currentTime: 5, state: 'running' }, s = sheet({ sound: { ctx, fx() {}, neon(m, at, until) { const c = { m, at, until }; calls.push(c); return { until, hold(t) { this.until = c.until = t; }, end() {} }; } } }), run = n => { for (let i = 0; i < n * fps; i++) { ctx.currentTime += 1 / fps; s.g.update(1 / fps, []); } };
    s.g.sketch_ = { strokes: [{ raw: [], done: true, path: [{ x: .25, y: .25 }, { x: .499, y: .25 }] }, { raw: [], done: true, path: [{ x: .75, y: .5 }, { x: .751, y: .5 }] }], time: 0, step: 0, ver: 0 }; run(LOOP * 3 - .2); return { calls, ctx, run, s }; };
  for (const fps of [60, 24, 12]) { const { calls } = play(fps); assert.equal(calls.length, 6, `${fps} kare`); for (let r = 0; r < 3; r++) { const [a, b] = calls.slice(r * 2); assert.equal(a.m, 72); assert.equal(b.m, 60); const t0 = 5 + r * LOOP; assert.ok(Math.abs(a.at - t0 - 6 * STEP) < .06 && Math.abs(a.until - a.at - 6 * STEP) < .06, JSON.stringify(a)); assert.ok(Math.abs(b.at - t0 - 18 * STEP) < .06 && Math.abs(b.until - b.at - STEP) < .06); } }
  const z = play(60); z.calls.length = 0; z.ctx.state = 'suspended'; z.run(LOOP); assert.equal(z.calls.length, 0);
});
test('müzik çiz: kamerada çimdik çizer, açık el ve yumruk çizmez, aynı eli iki kez bulan takip çift çizmez', () => {
  const draw = pose => { const g = new Game('sketch', 1280, 720, null, {}), tr = { l: [], hs: 0 }; for (let i = 0; i < 40; i++) { tr.l = handAt(pose, 400 + i * 10, 500, 200); tr.hs = Math.hypot(tr.l[0].x - tr.l[9].x, tr.l[0].y - tr.l[9].y); g.update(1 / 30, [tr]); } return g; };
  let g = draw('pinch'); assert.equal(g.sketch_.strokes.length, 1); assert.ok(g.sketch_.strokes[0].path.length > 20); assert.equal(draw('open').sketch_.strokes.length, 0); assert.equal(draw('point').sketch_.strokes.length, 0);
  g = new Game('sketch', 1280, 720, null, {}); const two = [0, 6].map(d => ({ l: handAt('pinch', 400 + d, 500, 200), hs: 106 })); for (let i = 0; i < 5; i++) g.update(1 / 30, two); assert.equal(g.sketch_.strokes.length, 1);
  g = new Game('sketch', 1280, 720, null, {}); const far = [300, 900].map(X => ({ l: handAt('pinch', X, 500, 200), hs: 106 })); for (let i = 0; i < 5; i++) g.update(1 / 30, far); assert.equal(g.sketch_.strokes.length, 2);
});

// --- Yüzer mi, batar mı? ---
const POOL = ['kolay', 'boylar', 'sasirtan', 'uclu'], poolside = (mode, W = 1280, H = 720) => { const g = new Game('float', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(90); return { g, t, step }; };
const halfOf = (g, side) => { const K = g.floatPlace().tank; return { x: side === 'up' ? (K.l + K.mid) / 2 : (K.r + K.mid) / 2, y: K.rim + 5 }; }, truth = o => THINGS[o.kind].floats ? 'up' : 'down', other = s => s === 'up' ? 'down' : 'up';
const dunk = (s, o, side) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = halfOf(g, side); t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 10; i++) { t.move(1, from.x + (to.x - from.x) * i / 10, from.y + (to.y - from.y) * i / 10); step(); } step(6); assert.ok(g.carried(o)); t.release(1); step(4); assert.equal(o.side, side); };

test('yüzer mi: sekiz turun eşyaları dengelidir, hamur topundan sonra hamur tekne gelir', () => {
  for (const mode of POOL) for (let n = 0; n < 400; n++) {
    const list = newPool(mode), all = list.flat().map(kindOf), up = all.filter(k => THINGS[k].floats).length, m = `${mode} ${JSON.stringify(list)}`; assert.equal(list.length, 8, m); assert.ok(all.every(k => THINGS[k]), m);
    if (mode === 'uclu') { list.forEach((r, i) => { assert.equal(r.length, 3, m); assert.equal(new Set(r).size, 3, m); const f = r.filter(k => THINGS[k].floats).length; assert.ok(f === 1 || f === 2, m); if (i) assert.ok(!r.some(k => list[i - 1].includes(k)), m); }); continue; }
    if (mode === 'boylar') { const twins = list.filter(([a, b]) => kindOf(a) === kindOf(b)); assert.ok(list.every(r => r.length === 2 && new Set(r).size === 2 && r.some(k => k.endsWith('+')) && r.some(k => k.endsWith('-'))), m); assert.equal(twins.length, 4, m); assert.equal(twins.filter(([a]) => THINGS[kindOf(a)].floats).length, 2, m); assert.equal(list.filter(r => r.some(k => k.endsWith('+') && THINGS[kindOf(k)].floats) && r.some(k => k.endsWith('-') && !THINGS[kindOf(k)].floats)).length, 3, m); assert.equal(new Set(list.map(r => kindOf(r[0]) + kindOf(r[1]))).size, 8, m); continue; }
    assert.equal(up, 4, m); assert.equal(new Set(all).size, 8, m); if (mode === 'sasirtan') assert.equal(all[all.indexOf('hamur') + 1], 'tekne', m);
  }
});

test('yüzer mi: doğru tarafa bırakınca sekiz tur biter, tam puan ve üç yıldız; yüzen üstte, batan dipte kalır', () => {
  for (const mode of POOL) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = poolside(mode, W, H), { g, step } = s, K = g.floatPlace().tank; for (let k = 0; k < 8; k++) { const S = g.float_, m = `${mode} ${W}x${H} ${k}`; assert.equal(S.k, k, m); for (const o of [...S.things]) dunk(s, o, truth(o)); for (let i = 0; i < 400 && !S.won; i++) step(); assert.ok(S.won && !S.wrong, m); step(40);
      for (const o of S.things) { if (THINGS[o.kind].floats) assert.ok(Math.abs(o.y + o.line * o.r - K.top) < o.r * .25, `${m} ${o.kind}`); else assert.ok(Math.abs(o.y + o.low * o.r - K.floor) < 1, `${m} ${o.kind}`); assert.ok(o.x - o.r > K.l - 1 && o.x + o.r < K.r + 1, m); } const seats = S.things.map(o => o.x).sort((a, b) => a - b); seats.slice(1).forEach((x, i) => assert.ok(x - seats[i] > (mode === 'boylar' ? g.floatPlace().r * 1.75 : S.things[0].r * 1.9), m)); step(290); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('yüzer mi: yanlış tahminde de su doğruyu gösterir ve bir puan gelir; ipucu iki puan bırakır', () => {
  let s = poolside('kolay'), S = s.g.float_, o = S.things[0]; dunk(s, o, other(truth(o))); s.step(240); assert.equal(S.wrong, 1); assert.equal(S.truth, truth(o)); assert.equal(s.g.score, 1);
  s = poolside('kolay'); S = s.g.float_; o = S.things[0]; const h = s.g.floatPlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); assert.equal(S.look.t, o); dunk(s, o, truth(o)); s.step(240); assert.equal(s.g.score, 2);
  s = poolside('uclu'); S = s.g.float_; const [a, b, c] = [...S.things]; dunk(s, a, other(truth(a))); dunk(s, b, truth(b)); dunk(s, c, truth(c)); s.step(200); assert.equal(s.g.score, 2);
});

test('yüzer mi: tek eşyada yarıya ya da tabelaya dokunmak yeter, ortaya bırakılan eşya rafa döner', () => {
  const s = poolside('kolay'), { g } = s, S = g.float_, o = S.things[0], p = halfOf(g, truth(o)); tap(s, p.x, p.y + 60); assert.equal(o.side, truth(o)); s.step(240); assert.equal(g.score, 3); s.step(290);
  const Q = g.float_, q = Q.things[0], K = g.floatPlace().tank; assert.equal(Q.k, 1); s.t.press(1, q.x, q.y); s.step(2); for (let i = 1; i < 12; i++) { s.t.move(1, K.mid, q.hy + (K.top - q.hy) * i / 11); s.step(); } s.t.release(1); s.step(60); assert.ok(!q.side); assert.ok(Math.hypot(q.x - q.hx, q.y - q.hy) < 4);
  const sign = g.floatPlace().signs[truth(q)]; tap(s, sign.x, sign.y); assert.equal(q.side, truth(q));
  // Üç eşya varken önce eşyaya, sonra yarıya dokunulur.
  const z = poolside('uclu'), r = z.g.float_.things[1], e = halfOf(z.g, truth(r)); tap(z, r.x, r.y); z.step(3); assert.equal(z.g.chosen, r); tap(z, e.x, e.y + 60); z.step(3); assert.equal(r.side, truth(r));
});

test('yüzer mi: raf, tabelalar, havuz, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const mode of POOL) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('float', W, H, null, { touch: true, mode }); g.floatDeal(0); const P = g.floatPlace(), { tank: K, signs, r } = P, m = `${mode} ${W}x${H}`, half = (K.r - K.l) / 2 - K.dead, n = g.float_.things.length; assert.ok(half >= r * 2.2 * (n > 1 ? 2.6 : 1), m); assert.ok(P.gap * (n - 1) / 2 + r * 1.3 < W / 2, m); assert.ok(P.shelf - r > P.chips.y, m); assert.ok(P.card.x - P.card.w / 2 >= 0 && P.card.x + P.card.w / 2 <= W && P.card.y - P.card.h / 2 > P.chips.y + g.U * .014, m); assert.ok(K.floor - K.top > r * 2.2, m); assert.ok(P.shelf + r * 1.1 < K.rim, m);
    for (const s of Object.values(signs)) { assert.ok(s.x - s.w / 2 >= 0 && s.x + s.w / 2 <= W, m); if (W > H) assert.ok(s.x + s.w / 2 <= K.l + 1 || s.x - s.w / 2 >= K.r - 1, m); else assert.ok(s.y - s.h / 2 > P.shelf + r && s.y + s.h / 2 < K.rim, m); }
    if (W > H) { assert.ok(K.floor + g.U * .035 < H * .895, m); assert.ok(P.hint.y + P.hint.r < signs.up.y - signs.up.h / 2 && P.hint.x + P.hint.r < P.sx - P.gap * (n - 1) / 2 - r * 1.6 && signs.up.y + signs.up.h / 2 < P.bot.y - P.bot.s * .42, m); } else assert.ok(P.hint.y + P.hint.r < P.shelf + r && P.hint.x + P.hint.r < P.chips.x - g.U * .17 && P.bot.y - P.bot.s * .5 > K.floor && P.bot.y + P.bot.s * .5 <= H, m);
  }
});

test('yüzer mi: kamerada eşya bir yarının üstünde bekleyince düşer, geçerken düşmez; ekran dönünce oyun sürer', () => {
  const g = new Game('float', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }); g.wait = 0; go(90); const S = g.float_, o = S.things[0], at = { x: o.x, y: o.y }; pose(at); go(20); assert.ok(g.carried(o)); const wrong = halfOf(g, other(truth(o))), right = halfOf(g, truth(o)), slide = (a, b, n) => { for (let i = 1; i <= n; i++) { pose({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }); go(1); } };
  slide(at, wrong, 12); go(12); slide(wrong, right, 14); assert.ok(!o.side); go(60); assert.equal(o.side, truth(o)); assert.equal(g.turned(390, 844).float_, S); go(200); assert.equal(g.score, 3);
});

test('yüzer mi: her cevabın nedeni on dilde yazar, yanılınan eşyanınki öne geçer, dokununca geçilir', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o && typeof o === 'object' ? o.floatWhy ? o : Object.values(o).map(find).find(Boolean) : null, w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(new Set(w.floatWhy).size, Object.keys(THINGS).length, l); assert.equal(new Set(w.floatSame).size, 2, l); }
  let s = poolside('uclu'), S = s.g.float_; const [a, b, c] = [...S.things]; dunk(s, a, truth(a)); dunk(s, b, other(truth(b))); dunk(s, c, truth(c)); s.step(200); assert.equal(S.why.kind, b.kind); assert.equal(S.why.text, ORGAN_T.floatWhy[Object.keys(THINGS).indexOf(b.kind)]);
  s = poolside('boylar'); S = s.g.float_; const twin = S.things[0]; assert.equal(S.things[1].kind, twin.kind); for (const o of [...S.things]) dunk(s, o, truth(o)); for (let i = 0; i < 400 && !S.won; i++) s.step(); assert.equal(S.why.text, ORGAN_T.floatSame[0]);
  // Yazı okunacak kadar durur; erken dokunuş geçirmez, sonraki geçirir.
  s.step(30); tap(s, 640, 300); s.step(10); assert.equal(s.g.float_, S); s.step(80); tap(s, 640, 300); s.step(3); assert.equal(s.g.float_.k, 1);
  s = poolside('kolay'); S = s.g.float_; dunk(s, S.things[0], truth(S.things[0])); for (let i = 0; i < 400 && !S.won; i++) s.step(); s.step(250); assert.equal(s.g.float_, S); s.step(40); assert.equal(s.g.float_.k, 1);
});

test('yüzer mi: yan tutulan telefonda eşya, açıklama ve ipucu düğmelerin ve sürüm yazısının dışında', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight];
  try { for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) { globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = Math.min(H * w / h, 1280), q = H / h, left = (w - W / q) / 2;
    for (const mode of POOL) { const g = new Game('float', W, H, null, { touch: true, mode }); g.floatDeal(0); const P = g.floatPlace(), px = x => left + x / q, m = `${mode} ${w}x${h}`; for (const o of g.float_.things) assert.ok(px(o.hx + o.r * 1.1) < w - 245 - 48 + 2, `${m} ${px(o.hx + o.r)}`); assert.ok(px(P.card.x + P.card.w / 2) < w - 285 + 2, `${m} kart ${px(P.card.x + P.card.w / 2)}`); assert.ok(P.hint.y / q < h - 90 && P.hint.x < W / 2, m); } } }
  finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

test('yüzer mi: kamerada ipucu yakın bir elin erişeceği yükseklikte, kaybolan el ipucu açmaz', () => {
  for (const mode of POOL) for (const [W, H] of [[1280, 720], [960, 720], [720, 1280], [720, 960], [720, 1560]]) { const g = new Game('float', W, H, null, { mode }); g.floatDeal(0); const P = g.floatPlace(); assert.ok(P.hint.y < H - g.U * .4 && P.tank.rim < H - g.U * .4, `${mode} ${W}x${H}`); }
  const g = new Game('float', 1280, 720, null, { mode: 'kolay' }), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: 640, y: 100 })) }; g.wait = 0; g.floatDeal(0); for (let i = 0; i < 90; i++) g.update(1 / 60, []); const p = g.floatPlace().hint, S = g.float_; h.l = h.l.map((_, i) => ({ x: p.x + (i % 4) * 30, y: p.y + (i === 0 ? 170 : i * 4) })); h.l[8] = { x: p.x, y: p.y }; h.lost = true; for (let i = 0; i < 90; i++) g.update(1 / 60, [h]); assert.equal(S.hints, 0); h.lost = false; for (let i = 0; i < 75; i++) g.update(1 / 60, [h]); assert.equal(S.hints, 1);
});

// --- Molekül fabrikası ---
const LAB = ['resim', 'formul', 'buyuk'], bench = (mode, W = 1280, H = 720) => { const g = new Game('molecule', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(100); return { g, t, step }; };
const need = (g, i = g.moleculeOpen()[0]) => MOLECULES[g.molecule_.m].atoms[i][0], bin = (g, e) => g.molecule_.things.find(o => o.e === e), notNeed = g => g.molecule_.things.find(o => o.e !== need(g));
const plug = (s, o, to) => { const { g, t, step } = s, from = { x: o.x, y: o.y }; t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(30); };

test('molekül fabrikası: her atomun bağ sayısı kolu kadardır, formül atomları sayar, atomlar birbirine binmez', () => {
  for (const M of MOLECULES) {
    const links = M.atoms.map(() => 0); for (const [a, b, n] of M.bonds) { links[a] += n; links[b] += n; const [, x, y] = M.atoms[a], [, u, v] = M.atoms[b], d = Math.hypot(x - u, y - v); assert.ok(d > .95 && d < 1.2, `${M.f} ${a}-${b} ${d}`); } M.atoms.forEach(([e], i) => assert.equal(links[i], ATOMS[e].arms, `${M.f} ${i}`));
    const count = {}; for (const [, e, n] of M.f.matchAll(/([A-Z])(\d*)/g)) count[e] = (count[e] || 0) + (+n || 1); for (const e in ATOMS) assert.equal(M.atoms.filter(a => a[0] === e).length, count[e] || 0, `${M.f} ${e}`);
    M.atoms.forEach(([e, x, y], i) => M.atoms.slice(i + 1).forEach(([f, u, v]) => assert.ok(Math.hypot(x - u, y - v) > ATOMS[e].r + ATOMS[f].r + .1, `${M.f} ${e}${f}`)));
  }
  for (const mode of LAB) for (let n = 0; n < 100; n++) { const list = newOrders(mode); assert.equal(list.length, 8); assert.equal(new Set(list).size, 8); assert.ok(list.every(i => MOLECULES[i])); }
});

test('molekül fabrikası: molekül adları on dilde eksiksizdir', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const text = JSON.stringify((await import(`../src/i18n/diller/${l}.js`))), list = JSON.parse(text.match(/"molecules":(\[[^\]]*\])/)[1]); assert.equal(list.length, MOLECULES.length, l); assert.equal(new Set(list).size, list.length, l); assert.ok(list.every(Boolean), l); }
});

test('molekül fabrikası: sürükleyerek sekiz sipariş kurulur, tam puan ve üç yıldız', () => {
  for (const mode of LAB) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = bench(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.molecule_, m = `${mode} ${W}x${H} ${k}`; assert.equal(S.k, k, m); while (!S.won) { const i = g.moleculeOpen()[0]; plug(s, bin(g, need(g)), g.moleculeAt(i)); assert.ok(S.full.has(i), m); } step(60 * 5 + 130); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('molekül fabrikası: dokununca seçilen atom art arda takılır, tek yer kalınca atoma dokunmak yeter', () => {
  const s = bench('buyuk'), { g, step } = s; g.molecule_.list = MOLECULES.map((_, i) => i); g.moleculeDeal(6); step(100); const S = g.molecule_, h = bin(g, 'H'), hs = MOLECULES[6].atoms.map((a, i) => i).filter(i => MOLECULES[6].atoms[i][0] === 'H'); assert.equal(MOLECULES[S.m].f, 'CH4');
  tap(s, h.x, h.y); step(3); assert.equal(g.chosen, h); for (const i of hs) { const p = g.moleculeAt(i); tap(s, p.x, p.y); step(3); assert.ok(S.full.has(i)); assert.equal(g.chosen, h); } assert.ok(!S.won); step(40); const c = bin(g, 'C'); tap(s, c.x, c.y); step(3); assert.ok(S.won); assert.equal(g.score, 3);
});

test('molekül fabrikası: yanlış atom kutusuna döner ve puanı düşürür, ipucu bir puan bırakır', () => {
  let s = bench('formul'), { g } = s, S = g.molecule_, o = notNeed(g), i = g.moleculeOpen()[0]; plug(s, o, g.moleculeAt(i)); assert.equal(S.wrong, 1); assert.ok(!S.full.has(i)); s.step(60); assert.ok(Math.hypot(o.x - o.hx, o.y - o.hy) < 3); while (!S.won) plug(s, bin(g, need(g)), g.moleculeAt(g.moleculeOpen()[0])); assert.equal(g.score, 2);
  s = bench('formul'); g = s.g; S = g.molecule_; const h = g.moleculePlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); assert.equal(S.glow.e, need(g)); while (!S.won) plug(s, bin(g, need(g)), g.moleculeAt(g.moleculeOpen()[0])); assert.equal(g.score, 1);
});

test('molekül fabrikası: bütün moleküller, kart, kutular, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) for (let k = 0; k < MOLECULES.length; k++) {
    const g = new Game('molecule', W, H, null, { touch: true, mode: 'buyuk' }); g.moleculeDeal(0); g.molecule_.m = k; g.moleculeHome(); const P = g.moleculePlace(), { plate: B, card: C, tray: R } = P, m = `${W}x${H} ${MOLECULES[k].f}`, half = R.gap * 1.5 + R.r * 1.55; assert.ok(B.u > g.U * .09, `${m} ${B.u / g.U}`);
    MOLECULES[k].atoms.forEach(([e], i) => { const p = g.moleculeAt(i), r = ATOMS[e].r * B.u; assert.ok(Math.abs(p.x - B.cx) + r < B.w / 2 && Math.abs(p.y - B.cy) + r < B.h / 2, m); }); assert.ok(B.cy + B.h / 2 < R.y - R.r * 1.4, m); assert.ok(B.cy - B.h / 2 > P.chips.y, m); assert.ok(R.gap > R.r * 2.1 && W / 2 - half > 0, m);
    if (W > H) { assert.ok(C.x - C.w / 2 > B.cx + B.w / 2 && C.x + C.w / 2 < W && C.y - C.h / 2 > H * .29 && (C.y + C.h / 2 < R.y - R.r * 1.4) && C.y + C.h / 2 < P.hint.y - P.hint.r && B.cx - B.w / 2 > W * .1, m); assert.ok(P.hint.x - P.hint.r > W / 2 + half && P.bot.x + P.bot.s * .4 < W / 2 - half, m); assert.ok(R.y + R.r * 1.4 < H * .895, m); } else { assert.ok(C.y - C.h / 2 > P.chips.y && C.y + C.h / 2 < B.cy - B.h / 2, m); assert.ok(P.hint.y - P.hint.r > R.y + R.r * 1.4 && P.bot.y - P.bot.s * .5 > R.y + R.r * 1.3, m); }
  }
});

test('molekül fabrikası: kamerada atom yerinin üstüne gelince takılır, yanlışı bekleyince döner; ekran dönünce oyun sürer', () => {
  const g = new Game('molecule', 1280, 720, null, { mode: 'resim' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }); g.wait = 0; go(100); const S = g.molecule_, bring = (o, wait) => { const from = { x: o.hx, y: o.hy }, to = g.moleculeAt(g.moleculeOpen()[0]); pose({ x: 60, y: 60 }); go(40); pose(from); go(20); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (to.x - from.x) * i / 20, y: from.y + (to.y - from.y) * i / 20 }); go(1); } go(wait); };
  bring(notNeed(g), 85); assert.equal(S.wrong, 1); bring(bin(g, need(g)), 25); assert.equal(S.full.size, 1); assert.equal(g.turned(390, 844).molecule_, S); bring(bin(g, need(g)), 25); assert.ok(S.won); assert.equal(g.score, 2);
});

test('molekül fabrikası: kamerada kutular, yerler ve kartlar elin yetiştiği yerde, hiçbir şey binmez', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [640, 1280], [720, 1280], [720, 960], [960, 720]]) for (const small of [0, 1]) for (const touch of [true, false]) for (const mode of ['buyuk', 'tahmin']) for (let k = 0; k < MOLECULES.length; k++) {
    globalThis.innerWidth = small ? W / 2 : W; globalThis.innerHeight = small ? H / 2 : H; try {
      const g = new Game('molecule', W, H, null, { touch, mode }); g.moleculeDeal(0); const S = g.molecule_; S.m = k; if (S.things.length) g.moleculeHome(); const P = g.moleculePlace(), { plate: B, card: C, text: E, tray: R } = P, m = `${mode} ${W}x${H} ${small} ${touch} ${MOLECULES[k].f}`, box = b => [b.x - b.w / 2, b.y - b.h / 2, b.x + b.w / 2, b.y + b.h / 2], L = [box({ ...B, x: B.cx, y: B.cy }), box(C), box(E)];
      if (S.ask) L.push(...P.cards.map(box)); else { const xs = S.things.map(t => t.hx), ys = S.things.map(t => t.hy); L.push([Math.min(...xs) - R.r * 1.3, Math.min(...ys) - R.r * 1.4, Math.max(...xs) + R.r * 1.3, Math.max(...ys) + R.r * 1.4], [P.hint.x - P.hint.r, P.hint.y - P.hint.r, P.hint.x + P.hint.r, P.hint.y + P.hint.r]); }
      L.forEach((a, i) => { assert.ok(a[0] >= 0 && a[1] >= 0 && a[2] <= W && a[3] <= H, `${m} ${i} ${a.map(Math.round)}`); L.slice(i + 1).forEach((b, j) => assert.ok(a[2] <= b[0] + 1 || b[2] <= a[0] + 1 || a[3] <= b[1] + 1 || b[3] <= a[1] + 1, `${m} ${i} ${i + j + 1} ${a.map(Math.round)} / ${b.map(Math.round)}`)); });
      if (!touch) for (const y of [...MOLECULES[k].atoms.map((_, i) => g.moleculeAt(i).y), ...S.things.map(t => t.hy), ...(S.ask ? P.cards.map(c => c.y) : [P.hint.y])]) assert.ok(y <= H - g.U * .39, `${m} ${y}`);
      MOLECULES[k].atoms.forEach(([e], i) => { const p = g.moleculeAt(i), r = ATOMS[e].r * B.u; assert.ok(Math.abs(p.x - B.cx) + r < B.w / 2 && Math.abs(p.y - B.cy) + r < B.h / 2, m); });
    } finally { delete globalThis.innerWidth; delete globalThis.innerHeight; } }
});
test('molekül fabrikası: yanlış atomun nedeni ve biten molekülün ne olduğu yazar', () => {
  for (const M of MOLECULES) M.atoms.forEach(([e], i) => assert.equal(molLines(M, i), ATOMS[e].arms, M.f));
  const s = bench('formul'), { g } = s; g.molecule_.list[3] = 3; g.moleculeDeal(3); s.step(100); const S = g.molecule_; assert.match(g.moleculeWord(), /çizgileri say/); plug(s, bin(g, 'N'), g.moleculeAt(0)); assert.match(g.moleculeWord(), /Buraya 2 çizgi geliyor.*sayısı 3/); s.step(480); assert.match(g.moleculeWord(), /çizgileri say/); while (!S.won) plug(s, bin(g, need(g)), g.moleculeAt(g.moleculeOpen()[0])); assert.match(g.moleculeWord(), /^Buz, su/);
});
test('molekül fabrikası: "Hangi formül?" on soru, tek doğru kart, benzer yanlışlar', () => {
  for (let i = 0; i < 40; i++) { const l = guessList(); assert.equal(l.length, MOLGUESSES); assert.equal(new Set(l.map(a => a.m)).size, 10); assert.ok(l.slice(0, 5).every(a => a.m < 8) && l.slice(5).every(a => a.m > 7)); for (const a of l) { assert.equal(new Set(a.cards).size, 3); assert.equal(a.cards.filter(c => c === a.m).length, 1); } }
  assert.deepEqual(molCounts(MOLECULES[11]), { C: 1, H: 4, N: 2, O: 1 });
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = bench('tahmin', W, H), { g } = s; for (let k = 0; k < 10; k++) { const S = g.molecule_, c = g.moleculePlace().cards[S.ask.indexOf(S.m)]; assert.equal(S.k, k); assert.match(g.moleculeWord(), /formülü hangisi/); tap(s, c.x, c.y); assert.equal(g.score, k * 2 + 2); s.step(290); } assert.ok(g.over); assert.equal(g.score, 20); }
  const s = bench('tahmin'), { g } = s, S = g.molecule_; S.m = 4; S.ask = [3, 4, 12]; const c = g.moleculePlace().cards[0]; tap(s, c.x, c.y); assert.equal(g.score, 0); assert.equal(g.moleculeSpots().length, 0); assert.match(g.moleculeWord(), /C: 1, +O: 2 += +CO₂/);
});
test('molekül fabrikası: "Hangi formül?" kamerada durunca seçer; kaybolan ve önceden duran el sayılmaz', () => {
  const g = new Game('molecule', 1280, 720, null, { mode: 'tahmin' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 640, y: 600 }, c = g.moleculePlace().cards; pose(c[0]); g.wait = 0; go(120); const S = g.molecule_; assert.equal(S.said, null); pose(away); go(3); for (const b of c) { pose(b); go(8); } assert.equal(S.said, null); pose(away); go(60); h.lost = true; pose(c[1]); go(90); assert.equal(S.said, null); h.lost = false; go(50); assert.equal(S.said, 1);
  go(300); const N = g.molecule_; assert.notEqual(N, S); go(120); assert.equal(N.said, null);
});

// --- Hayvanı evine götür ---
const TOWN = Object.keys(SIZE), village = (mode, W = 1280, H = 720) => { const g = new Game('homes', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(100); return { g, t, step }; };
const house = (g, o) => g.homes_.homes.indexOf(o.kind), otherHouse = (g, o) => g.homes_.homes.findIndex(k => k !== o.kind && !g.homes_.in.has(k));
const lead = (s, o, i) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = g.homesAt(i); t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(30); };

test('hayvanı evine götür: her hayvanın evi turdadır, karışabilecek evler yan yana gelmez, her hayvan görünür', () => {
  for (const mode of TOWN) for (let n = 0; n < 300; n++) {
    const list = newVillage(mode), seen = new Set(), m = `${mode} ${JSON.stringify(list)}`; assert.equal(list.length, 8);
    for (const [i, { homes, pets }] of list.entries()) { assert.equal(homes.length, SIZE[mode], m); assert.equal(new Set(homes).size, homes.length, m); assert.equal(pets.length, mode === 'minik' ? 1 : homes.length, m); assert.ok(pets.every(k => homes.includes(k) && HOMES[k]), m); for (const [a, b] of CLASH) assert.ok(!(homes.includes(a) && homes.includes(b)), m); if (homes.length > 2) mode === 'karisik' ? assert.ok(list[i].swap.length === 2 && list[i].swap[0] !== list[i].swap[1] && list[i].swap.every(k => homes[k]), m) : assert.notDeepEqual(homes, pets, m); if (i && mode === 'minik') assert.notEqual(pets[0], list[i - 1].pets[0], m); pets.forEach(k => seen.add(k)); }
    assert.ok(seen.size >= (mode === 'minik' ? 8 : 11), `${seen.size} ${m}`);
  }
});

test('hayvanı evine götür: sürükleyerek sekiz tur biter, tam puan ve üç yıldız', () => {
  for (const mode of TOWN) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = village(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.homes_, m = `${mode} ${W}x${H} ${k}`; assert.equal(S.k, k, m); while (S.things.length) { const o = S.things.find(o => o.home !== house(g, o)); lead(s, o, house(g, o)); } assert.ok(S.won && !S.wrong, m); step(60 * 3 + 50); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('hayvanı evine götür: tek hayvanda eve dokunmak yeter, çok hayvanda önce hayvana dokunulur', () => {
  const s = village('minik'), { g } = s, h = g.homesAt(house(g, g.homes_.things[0])); tap(s, h.x, h.y); s.step(3); assert.ok(g.homes_.won); assert.equal(g.score, 3);
  const z = village('uclu'), S = z.g.homes_, o = S.things[1], e = z.g.homesAt(house(z.g, o)); tap(z, e.x, e.y); z.step(3); assert.equal(S.in.size, 0); tap(z, o.x, o.y); z.step(3); assert.equal(z.g.chosen, o); tap(z, e.x, e.y); z.step(3); assert.ok(S.in.has(o.kind));
});

test('hayvanı evine götür: yanlış evden geri döner ve puan düşer, ipucu bir puan bırakır', () => {
  let s = village('minik'), S = s.g.homes_, o = S.things[0]; lead(s, o, otherHouse(s.g, o)); assert.equal(S.wrong, 1); s.step(60); assert.ok(Math.hypot(o.x - o.hx, o.y - o.hy) < 3); lead(s, o, house(s.g, o)); assert.equal(s.g.score, 2);
  s = village('minik'); S = s.g.homes_; const h = s.g.homesPlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); assert.equal(S.homes[S.glow.i], S.things[0].kind); lead(s, S.things[0], S.glow.i); assert.equal(s.g.score, 1);
});

test('hayvanı evine götür: evler, hayvanlar, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const mode of TOWN) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('homes', W, H, null, { touch: true, mode }); g.homesDeal(0); const P = g.homesPlace(), S = g.homes_, m = `${mode} ${W}x${H}`, T = P.tray, half = T.gap * (S.list[0].pets.length - 1) / 2 + T.r * 1.45, all = S.homes.map((_, i) => g.homesAt(i)); assert.ok(P.s > g.U * .23, `${m} ${P.s / g.U}`); const mix = mode === 'karisik', low = mix ? W > H ? H * .8 : P.bot.y - P.bot.s * .5 : T.y - T.r * 1.1;
    all.forEach((h, i) => { assert.ok(h.x - h.s / 2 >= 0 && h.x + h.s / 2 <= W && h.y - h.s / 2 > P.chips.y && h.y - h.s / 2 > P.text.y + P.text.h / 2 && h.y + h.s / 2 < low, `${m} ${i}`); for (const o of all.slice(i + 1)) assert.ok(Math.abs(h.x - o.x) >= h.s || Math.abs(h.y - o.y) >= h.s, m); }); if (mix) { if (W > H) assert.ok(all.every(h => h.x + h.s / 2 < P.hint.x - P.hint.r) && P.bot.y - P.bot.s * .5 > all[0].y + P.s / 2 - g.U * .03, m); continue; } assert.ok(half <= W / 2 && (mode === 'minik' || T.gap > T.r * 2), m);
    if (W > H) { assert.ok(P.hint.x - P.hint.r > W / 2 + half && P.bot.x + P.bot.s * .4 < W / 2 - half, m); assert.ok(T.y + T.r * 1.1 < H * .895, m); assert.ok(P.bot.y - P.bot.s * .5 > all[0].y + P.s / 2 - g.U * .03 || all[0].x - P.s / 2 > P.bot.x + P.bot.s / 2, m); } else assert.ok(P.hint.y - P.hint.r > T.y + T.r && P.bot.y - P.bot.s * .5 > T.y + T.r, m);
  }
});

test('hayvanı evine götür: kamerada evin üstüne gelince yerleşir, yanlış evde bekleyince döner; ekran dönünce oyun sürer', () => {
  const g = new Game('homes', 1280, 720, null, { mode: 'uclu' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }); g.wait = 0; go(100); const S = g.homes_, bring = (o, i, wait) => { const from = { x: o.hx, y: o.hy }, to = g.homesAt(i); pose({ x: 60, y: 60 }); go(40); pose(from); go(20); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (to.x - from.x) * i / 20, y: from.y + (to.y - from.y) * i / 20 }); go(1); } go(wait); };
  const [a, b, c] = [...S.things]; bring(a, otherHouse(g, a), 85); assert.equal(S.wrong, 1); bring(a, house(g, a), 25); assert.ok(S.in.has(a.kind)); assert.equal(g.turned(390, 844).homes_, S); bring(b, house(g, b), 25); bring(c, house(g, c), 25); assert.ok(S.won); assert.equal(g.score, 2);
});
test('hayvanı evine götür: karışan evlerde iki hayvan yer değiştirir, evindeki hayvan yerinde kalır, dokunarak da çözülür', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) for (let n = 0; n < 40; n++) { const { g } = village('karisik', W, H), S = g.homes_, away = S.things.filter(t => S.homes[t.home] !== t.kind); assert.equal(S.things.length, 4); assert.equal(away.length, 2); assert.equal(S.homes[away[0].home], away[1].kind); assert.equal(S.homes[away[1].home], away[0].kind); S.things.forEach((a, i) => S.things.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 1.05))); }
  let s = village('karisik'), S = s.g.homes_; const sat = S.things.find(t => S.homes[t.home] === t.kind); lead(s, sat, otherHouse(s.g, sat)); assert.equal(S.wrong, 1); assert.equal(S.why.kind, sat.kind); s.step(60); s.g.homesTry(sat, sat.home); assert.equal(S.wrong, 1);
  s.g.homesHint(); assert.notEqual(S.homes[S.glow.t.home], S.glow.t.kind); assert.equal(S.homes[S.glow.i], S.glow.t.kind);
  s = village('karisik'); S = s.g.homes_; const o = S.things.find(t => S.homes[t.home] !== t.kind), to = s.g.homesAt(house(s.g, o)); tap(s, o.x, o.y); s.step(3); assert.equal(s.g.chosen, o); tap(s, to.x, to.y); s.step(3); assert.ok(S.won); assert.equal(s.g.score, 3); assert.equal(S.in.size, 4);
});
test('hayvanı evine götür: hayvanın nerede yaşadığı yazar, on dilde her hayvanın cümlesi vardır', async () => {
  const s = village('uclu'), { g, step } = s, S = g.homes_, o = S.things[0]; assert.equal(S.why, null); lead(s, o, otherHouse(g, o)); assert.equal(S.why.kind, o.kind); step(230); assert.equal(S.why, null); lead(s, o, house(g, o)); assert.equal(S.why.kind, o.kind);
  const find = o => o?.homesWhy ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null;
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.deepEqual(Object.keys(w.homesWhy).sort(), Object.keys(HOMES).sort(), l); assert.equal(new Set(Object.values(w.homesWhy)).size, 12, l); assert.ok(w.homesAsk, l); }
});
test('hayvanı evine götür: kamerada bütün hayvanlar, evler ve soru düğmesi yakın elin ulaştığı yerdedir', () => {
  for (const mode of TOWN) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const low = H - Math.min(W, H) * .4, g = new Game('homes', W, H, null, { mode }), away = { x: W * .5, y: H * .02 }, go = n => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, [h]); }, h = Object.assign(openHand(away.x, away.y, 90), { id: 1 }), pose = p => h.put(p.x, Math.min(low, p.y)), m = `${mode} ${W}x${H}`;
    pose(away); g.wait = 0; go(100); assert.ok(g.homesPlace().hint.y < low); let n = 0;
    while (!g.over && n++ < 200) { const S = g.homes_, o = S.things.find(t => S.homes[t.home] !== t.kind); if (!o || S.won || S.t < .7) { pose(away); go(20); continue; } pose({ x: o.hx, y: o.hy }); go(20); assert.ok(g.carried(o), `${m} ${o.kind}`); const to = g.homesAt(house(g, o)), c = { ...h.l[8] }; for (let i = 1; i <= 20; i++) { pose({ x: c.x + (to.x - c.x) * i / 20, y: c.y + (to.y - c.y) * i / 20 }); go(1); } go(25); pose(away); go(30); }
    assert.ok(g.over, m); assert.equal(g.score, 24, m);
  }
  const g = new Game('homes', 1280, 720, null, { mode: 'minik' }), p = g.homesPlace().hint, q = Object.assign(openHand(p.x, p.y, 90), { id: 1, lost: true }); g.wait = 0; for (let i = 0; i < 200; i++) g.update(1 / 60, [q]); assert.equal(g.homes_.glow, null, 'kayıp el ipucu açmaz');
});
test('hayvanı evine götür: açık el yanlış hayvanı alınca istediğinin üstünde durup onunla değiştirir', () => {
  for (const mode of ['dortlu', 'karisik']) { const g = new Game('homes', 1280, 720, null, { mode }), h = Object.assign(openHand(640, 20, 90), { id: 1 }), go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; g.wait = 0; go(100); const S = g.homes_, a = S.things.find(t => t.home === undefined || S.homes[t.home] === t.kind), b = S.things.find(t => t !== a); h.put(a.hx, a.hy); go(20); assert.ok(g.carried(a)); h.put(b.hx, b.hy); go(60); assert.ok(!g.carried(a) && g.carried(b), mode); assert.equal(S.wrong, 0, mode); }
});
test('hayvanı evine götür: küçük telefonda yazı, hayvanlar, evler ve düğmeler üst üste binmez', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight];
  try { for (const [W, H] of [[1280, 720], [1280, 676], [1558, 720]]) for (const mode of TOWN) for (const touch of [true, false]) { Object.assign(globalThis, { innerWidth: 667, innerHeight: 375 }); const g = new Game('homes', W, H, null, { touch, mode }); g.homesDeal(0); const P = g.homesPlace(), S = g.homes_, m = `${mode} ${W}x${H} ${touch}`, all = S.homes.map((_, i) => g.homesAt(i)), R = P.tray, X = P.text; assert.ok(X.x + X.w / 2 < W * .47, m); assert.ok(P.s > g.U * .28, `${m} ${P.s / g.U}`);
    for (const a of all) { assert.ok(a.y - a.s / 2 > H * .37 && a.x > 0 && a.x + a.s / 2 < W, m); assert.ok(Math.abs(P.hint.x - a.x) > a.s / 2 + P.hint.r || Math.abs(P.hint.y - a.y) > a.s / 2 + P.hint.r, `${m} soru`); }
    if (mode !== 'karisik') { const n = S.things.length, l = R.x - R.gap * (n - 1) / 2 - R.r; if (touch) assert.ok(all[0].y + P.s / 2 < R.y - R.r, m); else assert.ok(R.y + R.r < all[0].y - P.s / 2 && l > P.hint.x + P.hint.r && R.y - R.r > X.y + X.h / 2 - g.U * .02, m); } } }
  finally { Object.assign(globalThis, { innerWidth: old[0], innerHeight: old[1] }); }
});

// --- Geri dönüşüm ---
const SHIFTS = Object.keys(BINSIZE), depot = (mode, W = 1280, H = 720) => { const g = new Game('recycle', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(140); return { g, t, step }; };
const rightBin = (g, o) => g.recycle_.bins.findIndex(b => takes(b, o.kind)), wrongBin = (g, o) => g.recycle_.bins.findIndex(b => !takes(b, o.kind));
const toBin = (s, o, i) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = g.recycleAt(i); t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(2); };

test('geri dönüşüm: her dilde her atığın tam bir kutusu vardır, kutu adları yazılıdır', async () => {
  for (const [lang, bins] of Object.entries(BINS)) for (const k of Object.keys(WASTE)) assert.equal(Object.keys(bins).filter(b => takes(b, k)).length, 1, `${lang} ${k}`);
  for (const [lang, bins] of Object.entries(BINS)) assert.equal(new Set(Object.values(bins)).size, Object.keys(bins).length, `${lang}: iki kutu aynı renkte`);
});

test('geri dönüşüm: postada her atığın kutusu vardır, her kutuya atık düşer, kutular değişir', () => {
  for (const lang of Object.keys(BINS)) for (const mode of SHIFTS) for (let n = 0; n < 60; n++) {
    const list = newShift(mode, lang), seen = new Set(), m = `${lang} ${mode} ${JSON.stringify(list)}`; assert.equal(list.length, 3);
    for (const { bins, load } of list) { assert.equal(new Set(bins).size, BINSIZE[mode], m); assert.equal(load.length, 6, m); for (const k of load) assert.equal(bins.filter(b => takes(b, k)).length, 1, m); for (const b of bins) { seen.add(b); assert.ok(load.some(k => takes(b, k)), m); } if (mode === 'iki') assert.ok(!bins.includes('rest'), m); }
    assert.ok(seen.size >= Math.min(3, Object.keys(BINS[lang]).length), m);
  }
});

test('geri dönüşüm: sürükleyerek üç posta biter, tam puan ve üç yıldız', () => {
  for (const mode of SHIFTS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = depot(mode, W, H), { g, step } = s; for (let k = 0; k < 18; k++) { const S = g.recycle_, o = S.things.find(t => mode !== 'bul' || t.odd); assert.equal(S.k, k / 6 | 0); toBin(s, o, rightBin(g, o)); assert.ok(!S.things.includes(o), `${mode} ${W}x${H} ${k}`); step(k % 6 === 5 ? 300 : mode === 'bul' ? 130 : 40); }
    assert.ok(g.over); assert.equal(g.score, 36); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('geri dönüşüm: önce atığa, sonra kutuya dokunulur; yanlış kutu geri verir ve puan düşer', () => {
  const s = depot('uc'), { g, step } = s, S = g.recycle_, o = S.things[1], b = g.recycleAt(rightBin(g, o)); tap(s, o.x, o.y); step(3); assert.equal(g.chosen, o); tap(s, b.x, b.y); step(3); assert.ok(!S.things.includes(o)); assert.equal(g.score, 2);
  const q = S.things[0]; step(60); toBin(s, q, wrongBin(g, q)); assert.equal(q.tries, 1); step(60); assert.ok(Math.hypot(q.x - q.hx, q.y - q.hy) < 3); toBin(s, q, rightBin(g, q)); assert.equal(g.score, 3);
});

test('geri dönüşüm: ipucu doğru kutuyu gösterir ve bir puan bırakır', () => {
  const s = depot('dort'), { g, step } = s, S = g.recycle_, h = g.recyclePlace().hint; tap(s, h.x, h.y); step(2); assert.ok(takes(S.bins[S.glow.i], S.glow.t.kind)); const { t: o, i } = S.glow; toBin(s, o, i); assert.equal(g.score, 1); assert.equal(S.glow, null);
});

test('geri dönüşüm: kutular, bant, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const mode of SHIFTS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('recycle', W, H, null, { touch: true, mode }); g.recycleDeal(0); const P = g.recyclePlace(), S = g.recycle_, m = `${mode} ${W}x${H}`, B = P.belt, half = B.gap + B.r * 1.55, all = S.bins.map((_, i) => g.recycleAt(i)); assert.ok(P.s > g.U * .2, `${m} ${P.s / g.U}`);
    all.forEach((b, i) => { assert.ok(b.x - b.s * .46 >= 0 && b.x + b.s * .46 <= W && b.y - b.s * .44 > P.chips.y + g.U * .01 && b.y + b.s / 2 < (mode === 'bul' ? W > H ? H * .895 : P.bot.y - P.bot.s * .5 : B.y - B.r * .9), `${m} ${i} ${b.y + b.s / 2} ${B.y - B.r}`); for (const o of all.slice(i + 1)) assert.ok(Math.abs(b.x - o.x) >= b.s * .95 || Math.abs(b.y - o.y) >= b.s, m); }); assert.ok(half <= W / 2 && B.gap > B.r * 2, m);
    if (W > H) { assert.ok(P.hint.x - P.hint.r > W / 2 + half && P.bot.x + P.bot.s * .4 < W / 2 - half, m); assert.ok(B.y + B.r < H * .895, m); if (mode !== 'bul') assert.ok(P.bot.y - P.bot.s * .5 > all[0].y + P.s / 2 - g.U * .03 || all[0].x - P.s / 2 > P.bot.x + P.bot.s / 2, m); } else assert.ok(P.hint.y - P.hint.r > B.y + B.r && P.bot.y - P.bot.s * .5 > B.y + B.r, m);
  }
});

test('geri dönüşüm: kamerada kutunun üstüne gelince düşer, yanlış kutuda bekleyince döner; ekran dönünce oyun sürer', () => {
  const g = new Game('recycle', 1280, 720, null, { mode: 'uc' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }); g.wait = 0; go(140); const S = g.recycle_, bring = (o, i, wait) => { const from = { x: o.hx, y: o.hy }, to = g.recycleAt(i); pose({ x: 60, y: 60 }); go(60); pose(from); go(20); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (to.x - from.x) * i / 20, y: from.y + (to.y - from.y) * i / 20 }); go(1); } go(wait); };
  const o = S.things[0]; bring(o, wrongBin(g, o), 85); assert.equal(o.tries, 1); bring(o, rightBin(g, o), 25); assert.ok(!S.things.includes(o)); assert.equal(g.score, 1); const r = g.turned(390, 844); assert.equal(r.recycle_, S);
});
test('geri dönüşüm: yanlışı bul sürümünde tek yabancı atık vardır, kendi kutusundaki atık ceza getirmez', async () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) for (let n = 0; n < 40; n++) { const { g } = depot('bul', W, H), S = g.recycle_; assert.equal(S.things.filter(t => !takes(S.bins[t.home], t.kind)).length, 1); assert.ok(S.things.find(t => t.odd && !takes(S.bins[t.home], t.kind))); S.bins.forEach((_, i) => assert.ok(S.things.some(t => t.home === i))); S.things.forEach((a, i) => S.things.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 1.9))); }
  const s = depot('bul'), { g, step } = s, S = g.recycle_, o = S.things.find(t => !t.odd), left = S.things.length; toBin(s, o, o.home === 0 ? 1 : 0); assert.equal(o.tries, 1); assert.equal(S.things.length, left); assert.equal(S.why.kind, o.kind); step(80); g.recycleTry(o, o.home); assert.equal(o.tries, 1); g.recycleHint(); assert.ok(S.glow.t.odd); assert.ok(takes(S.bins[S.glow.i], S.glow.t.kind));
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.wasteWhy ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.deepEqual(Object.keys(w.wasteWhy).sort(), Object.keys(WASTE).sort(), l); assert.ok(w.recycleAsk, l); }
});
test('geri dönüşüm: atık kutuya gidince ya da geri dönünce nedeni yazar, sonra kaybolur', () => {
  const s = depot('uc'), { g, step } = s, S = g.recycle_, o = S.things[0]; assert.equal(S.why, null); toBin(s, o, wrongBin(g, o)); assert.equal(S.why.kind, o.kind); step(230); assert.equal(S.why, null); toBin(s, o, rightBin(g, o)); assert.equal(S.why.kind, o.kind);
});
test('geri dönüşüm: kamerada bütün atıklar, kutular ve soru düğmesi yakın elin ulaştığı yerdedir', () => {
  for (const mode of SHIFTS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const low = H - Math.min(W, H) * .4, g = new Game('recycle', W, H, null, { mode }), h = Object.assign(openHand(W / 2, H * .02), { id: 1 }), away = { x: W * .5, y: H * .02 }, go = n => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, [h]); };
    const pose = p => h.put(p.x, Math.min(low, p.y));
    pose(away); g.wait = 0; go(160); assert.ok(g.recyclePlace().hint.y < low); let n = 0;
    while (!g.over && n++ < 120) { const S = g.recycle_, o = S.things.find(t => mode !== 'bul' || t.odd); if (!o || S.won || S.moving || S.fresh < .6) { pose(away); go(20); continue; } pose({ x: o.hx, y: o.hy }); go(20); const to = g.recycleAt(rightBin(g, o)), c = { ...h.l[8] }; for (let i = 1; i <= 20; i++) { pose({ x: c.x + (to.x - c.x) * i / 20, y: c.y + (to.y - c.y) * i / 20 }); go(1); } go(25); pose(away); go(30); }
    assert.ok(g.over, `${mode} ${W}x${H}`); assert.ok(g.score >= 26, `${mode} ${W}x${H} ${g.score}`);
  }
  const g = new Game('recycle', 1280, 720, null, { mode: 'iki' }), q = { id: 1, hs: 90, lost: true, l: Array.from({ length: 21 }, () => ({ ...g.recyclePlace().hint })) }; g.wait = 0; for (let i = 0; i < 200; i++) g.update(1 / 60, [q]); assert.equal(g.recycle_.glow, null, 'kayıp el ipucu açmaz');
});
test('geri dönüşüm: kamerada açık el yanlış aldığı atığı başkasıyla değiştirebilir', () => {
  for (const mode of ['uc', 'bul']) { const g = new Game('recycle', 1280, 720, null, { mode }), h = Object.assign(openHand(640, 15), { id: 1 }), pose = p => h.put(p.x, p.y), go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 15 }); g.wait = 0; go(160); const S = g.recycle_, b = mode === 'bul' ? S.things.find(t => t.odd) : S.things[1], a = S.things.find(t => t !== b); pose({ x: a.hx, y: a.hy }); go(20); assert.ok(g.carried(a)); pose({ x: b.hx, y: b.hy }); go(60); assert.ok(g.carried(b) && !g.carried(a), mode); assert.equal(a.tries, 0); }
});
test('geri dönüşüm: küçük telefonda yazı, bant, kutular ve düğmeler üst üste binmez', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight];
  try { for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) for (const touch of [true, false]) for (const mode of SHIFTS) { [globalThis.innerWidth, globalThis.innerHeight] = [w, h]; const k = 720 / h, W = w * k, H = 720, g = new Game('recycle', W, H, null, { touch, mode }); g.recycleDeal(0); const P = g.recyclePlace(), B = P.belt, m = `${w}x${h} ${mode} ${touch}`, label = 116 * k, left = W - 216 * k;
    assert.ok(P.text.x + P.text.w / 2 < W * .47 && P.chips.x + g.U * .25 < W * .47, `${m} yazı`); g.recycle_.bins.forEach((_, i) => { const b = g.recycleAt(i); assert.ok(b.y - b.s * .44 >= label - 2 || b.x + b.s * .45 < left, `${m} kutu ${i}`); assert.ok(b.y + b.s / 2 < H * .895 && b.x + b.s * .46 < W, `${m} alt ${i}`); });
    if (mode === 'bul') assert.ok(P.s > g.U * .35, m); else if (!touch) assert.ok(B.x + B.gap + B.r * 1.55 < left && B.x - B.gap - B.r * 1.55 > P.hint.x + P.hint.r, `${m} bant`); } } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

// --- Kelime kur ---
const SPELL = Object.keys(EXTRA), spell = (mode, W = 1280, H = 720) => { const g = new Game('words', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(100); return { g, t, step }; };
const nextTile = g => { const S = g.words_; return S.things.find(o => o.c === S.word[g.wordsNext()]); }, wrongTile = g => { const S = g.words_; return S.things.find(o => o.c !== S.word[g.wordsNext()]); };
const slide = (s, o, i) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = g.wordsAt(i); t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(2); };

test('kelime kur: her dilde her sürüme yeten, sığan ve büyük harfli kelimeler vardır', () => {
  assert.deepEqual(Object.keys(WORDS).sort(), Object.keys(BINS).sort());
  for (const [lang, words] of Object.entries(WORDS)) {
    const list = Object.values(words).map(w => w.join('')); assert.ok(list.length >= 24, `${lang} ${list.length}`); assert.equal(new Set(list).size, list.length, lang);
    for (const w of Object.values(words)) { assert.ok(w.length >= 2 && w.length <= LONGEST, `${lang} ${w.join('')}`); assert.equal(w.join('').toLocaleUpperCase(lang), w.join('')); assert.ok(!w.some(c => /\p{M}/u.test(c)), `${lang} ${w}: ayrık işaret`); }
    const mean = m => pool(m, lang).reduce((s, q) => s + q.word.length, 0) / 12; for (const m of SPELL) assert.equal(pool(m, lang).length, 12, lang); assert.ok(mean('golge') < mean('harf') + .01 && mean('harf') <= mean('uzun'), lang);
  }
});

test('kelime kur: taşlar kelimeyi kurmaya yeter, hazır dizilmez, fazla harf kelimede yoktur', () => {
  for (const lang of Object.keys(WORDS)) for (const mode of SPELL) for (let n = 0; n < 60; n++) {
    const list = newWords(mode, lang); assert.equal(list.length, 8); assert.equal(new Set(list.map(q => q.pic)).size, 8);
    for (const { word, tiles } of list) { const m = `${lang} ${word.join('')} ${tiles}`, left = [...tiles]; for (const c of word) { assert.ok(left.includes(c), m); left.splice(left.indexOf(c), 1); } assert.equal(left.length, EXTRA[mode], m); assert.ok(left.every(c => !word.includes(c)), m); assert.ok(!word.every((c, i) => tiles[i] === c), m); }
  }
});

test('kelime kur: harflere sırayla dokunarak sekiz kelime biter, tam puan ve üç yıldız', () => {
  for (const mode of SPELL) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = spell(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.words_; assert.equal(S.k, k); while (!S.won) { const o = nextTile(g); tap(s, o.x, o.y); step(4); assert.ok(!S.things.includes(o), `${mode} ${W}x${H} ${S.word}`); } assert.equal(S.wrong, 0); step(290); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('kelime kur: harf istenen yere sürüklenir; yanlış yerden geri döner ve puan düşer', () => {
  const s = spell('uzun'), { g, step } = s, S = g.words_, last = S.word.length - 1, o = S.things.find(t => t.c === S.word[last]); slide(s, o, last); assert.ok(S.set[last]); assert.equal(g.wordsNext(), 0);
  const w = wrongTile(g); slide(s, w, 0); assert.equal(S.wrong, 1); step(60); assert.ok(Math.hypot(w.x - w.hx, w.y - w.hy) < 3); while (!S.won) { const o = nextTile(g); tap(s, o.x, o.y); step(4); } assert.equal(g.score, 2);
});

test('kelime kur: ipucu sıradaki harfi gösterir ve bir puan bırakır', () => {
  const s = spell('harf'), { g, step } = s, S = g.words_, h = g.wordsPlace().hint; tap(s, h.x, h.y); step(2); assert.equal(S.hints, 1); assert.equal(S.glow.i, 0); assert.equal(S.glow.t.c, S.word[0]); while (!S.won) { const o = nextTile(g); tap(s, o.x, o.y); step(4); } assert.equal(g.score, 1);
});

test('kelime kur: resim, yerler, harfler, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const [n, extra] of [[2, 0], [3, 0], [5, 0], [6, 0], [7, 0], [7, 2]]) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('words', W, H, null, { touch: true, mode: 'uzun' }); g.wordsDeal(0); const S = g.words_; S.word = Array(n).fill('A'); S.count = n + extra; S.things = Array.from({ length: S.count }, (_, i) => ({ i })); g.wordsHome();
    const P = g.wordsPlace(), m = `${n}+${extra} ${W}x${H}`, first = g.wordsAt(0), end = g.wordsAt(n - 1), T = S.things, r = T[0].r, top = Math.min(...T.map(o => o.hy)) - r, low = Math.max(...T.map(o => o.hy)) + r, right = Math.max(...T.map(o => o.hx)) + r, left = Math.min(...T.map(o => o.hx)) - r;
    assert.ok(P.pic.s > g.U * .22 && P.pic.y - P.pic.s / 2 > P.chips.y + g.U * .015 && P.pic.y + P.pic.s / 2 < P.y - P.s / 2, `${m} resim ${P.pic.s / g.U}`); assert.ok(first.x - P.s / 2 >= 0 && end.x + P.s / 2 <= W && P.y + P.s / 2 < top, `${m} yerler`); assert.ok(r > g.U * .044 && left >= 0 && right <= W, `${m} harfler ${r / g.U}`);
    for (const a of T) for (const b of T) if (a.i < b.i) assert.ok(Math.hypot(a.hx - b.hx, a.hy - b.hy) > r * 2, `${m} harf harfe biniyor`);
    if (W > H) { assert.ok(P.hint.x - P.hint.r > right && P.bot.x + P.bot.s * .4 < left && low < H * .895, m); assert.ok(P.pic.x + P.pic.s / 2 < W * .7 && end.x + P.s / 2 < W * .9, m); } else assert.ok(P.hint.y - P.hint.r > low && P.bot.y - P.bot.s * .5 > low - r * .3, `${m} alt sıra`);
  }
});

test('kelime kur: kamerada harf yerinin üstünde durunca oturur, yanlış yerde bekleyince döner; ekran dönünce oyun sürer', () => {
  const g = new Game('words', 1280, 720, null, { mode: 'harf' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }); g.wait = 0; go(100); const S = g.words_, bring = (o, i, wait) => { const from = { x: o.hx, y: o.hy }, to = g.wordsAt(i); pose({ x: 60, y: 60 }); go(60); pose(from); go(56); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (to.x - from.x) * i / 20, y: from.y + (to.y - from.y) * i / 20 }); go(1); } go(wait); };
  const w = wrongTile(g); bring(w, 0, 85); assert.equal(S.wrong, 1); const o = nextTile(g); bring(o, 0, 30); assert.ok(S.set[0]); assert.equal(g.turned(390, 844).words_, S); while (!S.won) { const o = nextTile(g); bring(o, g.wordsNext(), 30); } assert.equal(g.score, 2);
});

// --- Su altı hazinesi ---
const SEAS = Object.keys(DIVE), dive = (mode, W = 1280, H = 720) => { const g = new Game('sea', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(240); return { g, t, step }; };
const loot = (g, yes) => { const S = g.sea_; return S.loot.findIndex((k, i) => S.want.includes(k) === yes && !S.got.has(i)); };
// Balık varsa önce onu kaçırır, sonra hazineye dokunur.
const fetchLoot = (s, i) => { const { g, step } = s, S = g.sea_, a = g.seaAt(i); for (let n = 0; n < 6 && !S.got.has(i); n++) { tap(s, a.x, a.y); step(26); } };

test('su altı hazinesi: aranan hazineler denizdedir, tekrar etmez, hepsi sırayla aranır', () => {
  for (const mode of SEAS) for (let n = 0; n < 200; n++) {
    const list = newDives(mode), seen = new Set(), M = DIVE[mode]; assert.equal(list.length, 8);
    for (const [i, { want, loot }] of list.entries()) { const m = `${mode} ${want} / ${loot}`; assert.equal(want.length, M.want, m); assert.equal(loot.length, M.n, m); assert.equal(new Set(loot).size, M.n, m); assert.ok(want.every(k => loot.includes(k)), m); if (i) assert.ok(!want.some(k => list[i - 1].want.includes(k)), m); want.forEach(k => seen.add(k)); }
    assert.equal(seen.size, LOOT.length, mode);
  }
});

test('su altı hazinesi: balıklar kaçırılıp hazineler bulununca sekiz dalış biter, tam puan ve üç yıldız', () => {
  for (const mode of SEAS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = dive(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.sea_, m = `${mode} ${W}x${H} ${k}`; assert.equal(S.k, k, m); while (!S.won) { const i = loot(g, true); fetchLoot(s, i); assert.ok(S.got.has(i), m); } assert.equal(S.wrong, 0, m); step(300); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('su altı hazinesi: balığın altındaki hazineye dokunmak yalnızca balığı kaçırır, balık sonra döner', () => {
  const s = dive('suru'), { g, step } = s, S = g.sea_, i = S.loot.findIndex((k, i) => !S.want.includes(k) && g.seaHidden(i)); assert.ok(i >= 0, 'örtülü hazine yok'); const a = g.seaAt(i); tap(s, a.x, a.y); step(20); assert.equal(S.wrong, 0); assert.ok(!g.seaHidden(i)); step(420); assert.ok(g.seaHidden(i));
});

test('su altı hazinesi: yanlış hazine ve ipucu puan düşürür', () => {
  let s = dive('koy'), S = s.g.sea_; const i = loot(s.g, false), a = s.g.seaAt(i); for (let n = 0; n < 6 && !S.wrong; n++) { tap(s, a.x, a.y); s.step(26); } assert.equal(S.wrong, 1); while (!S.won) fetchLoot(s, loot(s.g, true)); assert.equal(s.g.score, 2);
  s = dive('liste'); S = s.g.sea_; s.step(200); assert.equal(S.peek, 0); const h = s.g.seaPlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); assert.ok(S.peek > 2 && S.want.includes(S.loot[S.glow.i])); while (!S.won) fetchLoot(s, loot(s.g, true)); assert.equal(s.g.score, 1);
});

test('su altı hazinesi: hazineler, kart, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const mode of SEAS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('sea', W, H, null, { touch: true, mode }); g.seaDeal(0); const P = g.seaPlace(), S = g.sea_, m = `${mode} ${W}x${H}`, all = S.loot.map((_, i) => g.seaAt(i)), cb = P.card.y + P.card.s * .62; assert.ok(P.r > g.U * .055, `${m} ${P.r / g.U}`); assert.ok(P.card.y - P.card.s * .62 > P.chips.y + g.U * .014, `${m} kart`);
    all.forEach((a, i) => { assert.ok(a.x - a.r >= 0 && a.x + a.r <= W && a.y - a.r > cb, `${m} ${i} üst`); for (const o of all.slice(i + 1)) assert.ok(Math.hypot(a.x - o.x, a.y - o.y) > a.r * 2.02, `${m} biniyor`); assert.ok(Math.hypot(a.x - P.hint.x, a.y - P.hint.y) > a.r + P.hint.r * 1.2, `${m} ipucu`); assert.ok(a.x - a.r > P.bot.x + P.bot.s * .4 || a.y + a.r < P.bot.y - P.bot.s * .45, `${m} robot`); if (W > H) assert.ok(a.y + a.r < H * .875 && (a.x < W * .7 || a.y - a.r > H * .3), `${m} düğmeler`); });
  }
});

test('su altı hazinesi: kamerada el balıkları kaçırır, parmak durunca hazine alınır; ekran dönünce oyun sürer', () => {
  const g = new Game('sea', 1280, 720, null, { mode: 'suru' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 640, y: -200 }); g.wait = 0; go(240); const S = g.sea_; for (const i of S.loot.keys()) { pose(g.seaAt(i)); go(4); } assert.equal(S.wrong + S.got.size, 0, 'geçerken seçti');
  while (!S.won) { const i = loot(g, true); pose({ x: 640, y: -200 }); go(20); pose(g.seaAt(i)); go(75); assert.ok(S.got.has(i)); assert.equal(g.turned(390, 844).sea_, S); } assert.equal(S.wrong, 0); assert.equal(g.score, 3);
});

test('su altı hazinesi: kamerada el suyun önünde, hazinelerin arkasında çizilir', () => {
  assert.ok(GAMES.find(g => g.id === 'sea').behind); const log = [], old = globalThis.document, ctx = (log = []) => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'drawImage' ? () => log.push('resim') : k === 'fillRect' ? () => log.push('deniz') : () => ({ addColorStop() {}, width: 10 }), set: (o, k, v) => (o[k] = v, true) });
  globalThis.document = { createElement: () => ({ getContext: () => ctx() }) };
  try { const g = new Game('sea', 640, 1280, null, { mode: 'koy' }); g.seaDeal(0); g.sea_.t = 2; g.handsBehind = () => log.push('el'); g.seaDraw(ctx(log)); } finally { globalThis.document = old; }
  const el = log.indexOf('el'); assert.ok(el > log.lastIndexOf('deniz') && log.includes('deniz')); assert.ok(log.indexOf('resim') > el);
});

test('su altı hazinesi: üç boyutlu deniz aynı kurallardan beslenir, kamerada el arkada kalır', () => {
  assert.ok(GAMES.find(g => g.id === 'sea').load); const old = globalThis.document, ctx = log => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'drawImage' ? () => log.push('resim') : () => ({ addColorStop() {}, width: 10 }), set: (o, k, v) => (o[k] = v, true) }); globalThis.document = { createElement: () => ({ getContext: () => ctx([]) }) };
  try {
    for (const mode of Object.keys(DIVE)) for (const touch of [true, false]) {
      const g = new Game('sea', touch ? 1280 : 640, touch ? 720 : 1280, null, { mode, touch }), log = [], calls = [], icons = []; g.seaDeal(0); const S = g.sea_; S.t = 3; g.handsBehind = touch ? null : () => log.push('el'); g.view = { scene: { icon: k => (icons.push(k), {}), draw: (x, o) => { calls.push(o); if (o.cam) o.between(); log.push('sahne'); } } };
      g.seaDraw(ctx(log)); let o = calls.pop(); assert.equal(o.cam, !touch); assert.equal(o.fish.length, S.fish.length); assert.deepEqual(o.loot.map(q => q.name), S.loot); assert.deepEqual(icons, S.want); for (const [i, q] of o.loot.entries()) { const a = g.seaAt(i); assert.ok(Math.hypot(q.x - a.x, q.y - a.y) < a.r * .1); } if (!touch) assert.ok(log.indexOf('el') < log.indexOf('sahne') && log.includes('el'));
      // Alınan hazine karta uçar, sonra denizde görünmez.
      const i = S.loot.indexOf(S.want[0]); S.got.set(i, S.t); S.t += .3; g.seaDraw(ctx(log)); o = calls.pop(); assert.ok(o.loot.find(q => q.name === S.want[0]).free); S.t += 1; g.seaDraw(ctx(log)); assert.equal(calls.pop().loot.length, S.loot.length - 1);
    }
  } finally { globalThis.document = old; }
});

// --- Gölgenin eşi ---
const LAMPS = Object.keys(SHADES), lamp = (mode, W = 1280, H = 720) => { const g = new Game('shade', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(140); return { g, t, step }; };
const ownShade = (g, o) => g.shade_.walls.findIndex(w => w.kind === o.kind), otherShade = (g, o) => g.shade_.walls.findIndex(w => w.kind !== o.kind && !g.shade_.in.has(w.kind));
const toShade = (s, o, i) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = g.shadeAt(i); t.press(1, from.x, from.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(30); };

test('gölgenin eşi: her nesnenin gölgesi vardır, fazla gölge doğru sayıdadır, yalnız zor sürümde döner', () => {
  assert.ok(KIN.length === 8 && KIN.every(f => new Set(f).size === 5));
  for (const mode of LAMPS) for (let n = 0; n < 300; n++) {
    const list = newShades(mode), M = SHADES[mode], seen = new Set(), m = `${mode} ${JSON.stringify(list)}`; assert.equal(list.length, 8);
    for (const [i, { walls, things }] of list.entries()) { const w = walls.map(w => w.kind); assert.equal(things.length, M.n, m); assert.equal(w.length, M.n + M.extra, m); assert.equal(new Set(w).size, w.length, m); assert.equal(new Set(things).size, things.length, m); assert.ok(things.every(k => w.includes(k)), m); assert.ok(!things.every((k, i) => k === w[i]), m); assert.ok(walls.every(w => M.turn ? w.a > .5 && w.a < 5.8 : w.a === 0), m); if (mode === 'benzer') assert.ok(KIN.some(f => w.every(k => f.includes(k))), m); else if (i) assert.ok(!w.some(k => list[i - 1].walls.some(o => o.kind === k)), m); w.forEach(k => seen.add(k)); }
    assert.ok(seen.size >= PLAIN.length, `${mode} ${seen.size}`);
  }
});

test('gölgenin eşi: sürükleyerek sekiz tur biter, tam puan ve üç yıldız', () => {
  for (const mode of LAMPS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) {
    const s = lamp(mode, W, H), { g, step } = s; for (let k = 0; k < 8; k++) { const S = g.shade_, m = `${mode} ${W}x${H} ${k}`; assert.equal(S.k, k, m); for (const o of [...S.things]) toShade(s, o, ownShade(g, o)); assert.ok(S.won && !S.wrong, m); step(60 * 3 + 50); }
    assert.ok(g.over); assert.equal(g.score, 24); assert.equal(g.stars.filter(v => g.score >= v).length, 3);
  }
});

test('gölgenin eşi: önce nesneye sonra gölgeye dokunmak yeter, yanlış ve ipucu puan düşürür', () => {
  let s = lamp('kolay'), S = s.g.shade_, o = S.things[1], h = s.g.shadeAt(ownShade(s.g, o)); tap(s, h.x, h.y); s.step(3); assert.equal(S.in.size + S.wrong, 0); tap(s, o.x, o.y); s.step(3); assert.equal(s.g.chosen, o); tap(s, h.x, h.y); s.step(3); assert.ok(S.in.has(o.kind));
  o = S.things[0]; toShade(s, o, otherShade(s.g, o)); assert.equal(S.wrong, 1); s.step(60); assert.ok(Math.hypot(o.x - o.hx, o.y - o.hy) < 3); for (const q of [...S.things]) toShade(s, q, ownShade(s.g, q)); assert.equal(s.g.score, 2);
  s = lamp('donuk'); S = s.g.shade_; h = s.g.shadePlace().hint; tap(s, h.x, h.y); s.step(2); assert.equal(S.hints, 1); assert.equal(S.walls[S.glow.i].kind, S.glow.t.kind); for (const q of [...S.things]) toShade(s, q, ownShade(s.g, q)); assert.equal(s.g.score, 1);
});

test('gölgenin eşi: ışıklar, nesneler, robot ve düğme ekrana sığar, birbirine binmez', () => {
  for (const mode of LAMPS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('shade', W, H, null, { touch: true, mode }); g.shadeDeal(0); const P = g.shadePlace(), S = g.shade_, m = `${mode} ${W}x${H}`, T = P.tray, half = T.gap * (SHADES[mode].n - 1) / 2 + T.r * 1.45, all = S.walls.map((_, i) => g.shadeAt(i)); assert.ok(P.s > g.U * .2, `${m} ${P.s / g.U}`);
    all.forEach((h, i) => { assert.ok(h.x - h.s / 2 >= 0 && h.x + h.s / 2 <= W && h.y - h.s / 2 > P.chips.y && h.y + h.s / 2 < T.y - T.r * 1.1, `${m} ${i}`); for (const o of all.slice(i + 1)) assert.ok(Math.hypot(h.x - o.x, h.y - o.y) >= h.s, m); if (W > H) assert.ok(h.x + h.s / 2 < W * .73 || h.y - h.s / 2 > H * .28, `${m} sürüm yazısı`); }); assert.ok(half <= W / 2 && T.gap > T.r * 2, m);
    if (W > H) assert.ok(P.hint.x - P.hint.r > W / 2 + half && P.bot.x + P.bot.s * .4 < W / 2 - half && T.y + T.r * 1.1 < H * .895, m); else assert.ok(P.hint.y - P.hint.r > T.y + T.r && P.bot.y - P.bot.s * .5 > T.y + T.r, m);
  }
});

test('gölgenin eşi: kamerada gölgenin üstüne gelince yerleşir, yanlışta bekleyince döner; ekran dönünce oyun sürer', () => {
  const g = new Game('shade', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 60, y: 60 }); g.wait = 0; go(100); const S = g.shade_, bring = (o, i, wait) => { const from = { x: o.hx, y: o.hy }, to = g.shadeAt(i); pose({ x: 60, y: 60 }); go(40); pose(from); go(20); assert.ok(g.carried(o)); for (let i = 1; i <= 20; i++) { pose({ x: from.x + (to.x - from.x) * i / 20, y: from.y + (to.y - from.y) * i / 20 }); go(1); } go(wait); };
  const [a, b, c] = [...S.things]; bring(a, otherShade(g, a), 85); assert.equal(S.wrong, 1); bring(a, ownShade(g, a), 25); assert.ok(S.in.has(a.kind)); assert.equal(g.turned(390, 844).shade_, S); bring(b, ownShade(g, b), 25); bring(c, ownShade(g, c), 25); assert.ok(S.won); assert.equal(g.score, 2);
});

// --- Labirent Mimarı ---
const architect = (mode, W = 1280, H = 720) => { const g = new Game('maze', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(50); return { g, t, step }; };
const turnTile = (s, i) => { const a = s.g.mazeAt(i); tap(s, a.x, a.y); s.step(3); };
test('labirent mimarı: üç boyutlu bahçede dokunulan karo döner, sıralar birbirine karışmaz', () => {
  // Sahne satırları basık gösterir: karolar geniş ama alçaktır.
  const s = architect('kolay'), { g } = s, Q = g.maze_, n = Q.n; let seat = null; g.view = { scene: { seat(P) { seat = P; }, see: i => ({ x: 400 + i % n * 100, y: 200 + (i / n | 0) * 70, s: 100, r: 50, v: 35 }) } };
  const i = free(n, Q.tiles, Q.side, 0).find(k => k >= n), was = Q.tiles.map(t => t.rot), a = g.mazeAt(i); assert.equal(seat.side, Q.side); assert.equal(seat.n, n);
  // Karonun üst kenarına yakın dokunuş üstteki karoyu değil bu karoyu çevirir.
  tap(s, a.x, a.y - 28); s.step(3); assert.deepEqual(Q.tiles.map((t, k) => t.rot !== was[k] ? k : -1).filter(k => k >= 0), [i]);
});

test('labirent mimarı: yeni tahtada yol hazır değildir, iki oyuncunun yolu yakın uzunluktadır, uzaklık doğru hesaplanır', t => {
  // Sabit tohum: labirentler her çalışmada aynıdır. Rastgeleyken 480 labirentte ortalama 27 takılma, yüzde bir olasılıkla 40'ı aşıyordu.
  let stuck = 0, seed = 7; t.mock.method(Math, 'random', () => { seed = seed + 0x6D2B79F5 | 0; let v = Math.imul(seed ^ seed >>> 15, 1 | seed); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; });
  for (const n of [4, 5]) for (const side of [true, false]) for (const who of [0, 1]) for (let k = 0; k < 60; k++) {
    const T = newMaze(n, side, who), a = away(n, T, gates(n, side, who)), b = away(n, T, gates(n, side, 1 - who)); assert.ok(b >= 4 && a >= b && a <= b + 1 && a <= 6); assert.ok(!reach(n, T, gates(n, side, 0)).path && !reach(n, T, gates(n, side, 1)).path);
    // Uzaklığı azaltan çevirme vardır ve sonunda yol tamamlanır.
    const G = gates(n, side, who); let d = a; while (d > 0) { const i = T.findIndex(t => { t.rot = t.rot + 1 & 3; const v = away(n, T, G); t.rot = t.rot + 3 & 3; return v < d; }); if (i < 0) { stuck++; break; } T[i].rot = T[i].rot + 1 & 3; d = away(n, T, G); } if (!d && !reach(n, T, G).path) stuck++;
  }
  // Aynı karoyu iki yönde kullanan yol eksik sayılır; bu seyrek olmalı.
  assert.ok(stuck < 40, `takılan ${stuck} / 480`);
});

test('labirent mimarı: rakibin ışığındaki karo çevrilmez, boş dokunuş sırayı geçirmez, sıra değişir', () => {
  for (const side of [true, false]) for (const who of [0, 1]) { const T = newMaze(5, side, 0), G = gates(5, side, who); assert.ok([G.from.i, G.to.i].every(i => free(5, T, side, who).includes(i))); }
  for (let k = 0; k < 40; k++) {
    const s = architect('iki'), { g } = s, Q = g.maze_; for (let m = 0; m < 12 && !Q.end; m++) { const who = Q.turn, can = free(Q.n, Q.tiles, Q.side, who), no = Q.tiles.findIndex((_, i) => !can.includes(i)); if (no >= 0) { const r = Q.tiles[no].rot; turnTile(s, no); assert.equal(Q.tiles[no].rot, r); assert.equal(Q.turn, who); s.step(40); } const i = can[k % can.length], r = Q.tiles[i].rot; turnTile(s, i); assert.equal(Q.tiles[i].rot, r + 1 & 3); if (!Q.end) assert.equal(Q.turn, 1 - who); }
  }
});

test('labirent mimarı: iki kişi oynar, iki el kazanan maçı alır; maç hep biter', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) for (let k = 0; k < 4; k++) { const s = architect('iki', W, H), { g } = s; let guard = 0; while (!g.over && guard++ < 400) { const Q = g.maze_; if (Q.end) { s.step(200); continue; } if (Q.t < .8) { s.step(10); continue; } turnTile(s, robotTurn(Q.turn ? 'kolay' : 'zor', Q.n, Q.tiles, Q.side, Q.turn)); } assert.ok(g.over); const w = g.maze_.wins; assert.ok(Math.max(...w) === 2 || g.maze_.round === 2); assert.equal(g.score, Math.max(...w) * 3); }
});

test('labirent mimarı: robot kurala uyar, kolay robot çoğunlukla yenilir, zor robot yenilebilir', () => {
  const play = mode => { const n = SIZES[mode], side = Math.random() < .5; let turn = Math.random() * 2 | 0; const T = newMaze(n, side, turn); for (let k = 0; k < LIMIT; k++) { const i = robotTurn(turn ? mode : 'zor', n, T, side, turn); if (i >= 0) { assert.ok(free(n, T, side, turn).includes(i)); T[i].rot = T[i].rot + 1 & 3; } for (const w of [turn, 1 - turn]) if (reach(n, T, gates(n, side, w)).path) return w; turn = 1 - turn; } const a = away(n, T, gates(n, side, 0)), b = away(n, T, gates(n, side, 1)); return a < b ? 0 : 1; };
  const wins = mode => { let w = 0; for (let i = 0; i < 120; i++) w += play(mode) === 0; return w; }; const easy = wins('kolay'), hard = wins('zor'); assert.ok(easy > 70, `kolay ${easy}`); assert.ok(hard > 25 && hard < 95, `zor ${hard}`);
  const s = architect('kolay'), Q = s.g.maze_; turnTile(s, free(Q.n, Q.tiles, Q.side, 0)[0]); assert.equal(Q.turn, 1); s.step(150); assert.equal(Q.left, LIMIT - 2); assert.equal(Q.turn, 0);
});

test('labirent mimarı: tahta, evler ve fenerler ekrana sığar, düğmelere binmez', () => {
  for (const mode of ['kolay', 'zor']) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [720, 960], [960, 720]]) {
    const g = new Game('maze', W, H, null, { touch: true, mode }); g.mazeDeal(); const P = g.mazePlace(), Q = g.maze_, m = `${mode} ${W}x${H}`; assert.ok(P.s > g.U * .11, `${m} ${P.s / g.U}`);
    const all = [0, 1].flatMap(w => Object.values(gates(Q.n, Q.side, w)).map(e => g.mazeGate(e))); for (const a of [...all, ...Q.tiles.map((_, i) => g.mazeAt(i))]) { const r = a.s * .44; assert.ok(a.x - r >= 0 && a.x + r <= W && a.y - r > P.chips.y + g.U * .08 && a.y + r < H, m); if (W > H) assert.ok(a.y + r < H * .9 && (a.x + r < W * .73 || a.y - r > H * .28), `${m} düğmeler ${a.x / W} ${a.y / H}`); }
  }
});

test('labirent mimarı: kamerada geçmek çevirmez, durmak bir kez çevirir; ekran dönünce oyun sürer', () => {
  const g = new Game('maze', 1280, 720, null, { mode: 'iki' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ ...p })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 20, y: 700 }); g.wait = 0; go(70); const Q = g.maze_, all = JSON.stringify(Q.tiles.map(t => t.rot)); for (const i of Q.tiles.keys()) { pose(g.mazeAt(i)); go(6); } assert.equal(JSON.stringify(Q.tiles.map(t => t.rot)), all);
  const i = free(Q.n, Q.tiles, Q.side, 0)[3], r = Q.tiles[i].rot; pose({ x: 20, y: 700 }); go(40); pose(g.mazeAt(i)); go(200); assert.equal(Q.tiles[i].rot, r + 1 & 3); assert.equal(g.turned(390, 844).maze_, Q);
});

// --- Tuğla tüneli ---
const wallGame = (mode, W = 1280, H = 720) => { const g = new Game('brick', W, H, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); return g; };
const putPad = (g, u) => { const P = g.brickPlace(); return [{ l: Array.from({ length: 21 }, () => ({ x: P.x + u * P.s, y: g.H * .9 })), hs: 50 }]; };

test('tuğla tüneli: her bölümde ağız vardır ve top bütün tuğlalara ulaşabilir', () => {
  for (let k = 0; k < BRICKS.length; k++) {
    const L = readLevel(k), seen = new Set(), q = []; assert.ok(L.mouths.length && L.mouths.every(m => m.half >= 1.5), `${k}`); assert.ok(L.gold.length >= 3);
    // Topun eni bir kareye sığar ama rahat geçsin diye en az iki kare genişlik aranır.
    const free = (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => x + a < COLS && y + b < ROWS && L.g[(y + b) * COLS + x + a] !== WALL);
    for (const m of L.mouths) q.push([Math.floor(m.x - .5), ROWS - 2]); while (q.length) { const [x, y] = q.pop(), i = y * COLS + x; if (x < 0 || y < 0 || seen.has(i) || !free(x, y)) continue; seen.add(i); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    L.g.forEach((v, i) => { if (v >= BRICK) assert.ok([i, i - 1, i - COLS, i - COLS - 1].some(j => seen.has(j)), `bölüm ${k}, kare ${i % COLS},${i / COLS | 0}`); });
    for (const o of L.guards) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) assert.equal(L.g[y * COLS + x], 0, `bölüm ${k} bekçi`);
  }
  for (const M of Object.values(BRICKING)) assert.equal(M.plan.length, 6);
});

test('tuğla tüneli: topu izleyen oyuncu bütün bölümleri bitirir, üç yıldız alır; top duvarın içine girmez', () => {
  // Hediyenin düşmesi oyunun işi, tutulması şansın: her oyunda bütün türler düşmeli, tohumların toplamında hepsi tutulmalı.
  for (const [mode, W, H] of [['kolay', 1280, 720], ['kolay', 390, 844], ['usta', 1280, 720], ['sakin', 1280, 720]]) {
    const all = mode === 'sakin' ? 3 : 4, got = new Set(); for (const n of [1, 2, 3]) tohumla(n, () => {
    const g = wallGame(mode, W, H), fell = new Set(), take = g.brickTake; if (mode !== 'sakin') g.lives = 99; g.brickTake = function (o, P) { got.add(o.kind); take.call(this, o, P); }; let off = 0;
    while (!g.over && g.t < 1500) {
      const S = g.brick_, b = S.balls.filter(b => b.vy > 0).sort((a, b) => b.y - a.y)[0]; if (Math.random() < .03) off = Math.random() * 4 - 2; g.update(1 / 60, putPad(g, b ? b.x + off : S.mouths[0].x)); for (const o of S.gifts) fell.add(o.kind);
      for (const b of S.balls) { assert.ok(b.x > 0 && b.x < COLS && b.y > 0, `${mode} ${b.x} ${b.y}`); if (b.y < ROWS) assert.notEqual(S.g[Math.floor(b.y) * COLS + Math.floor(b.x)], WALL, `${mode} bölüm ${S.k}`); }
    }
    assert.ok(g.over, `${mode} ${n} bitmedi`); assert.equal(g.stars.filter(v => g.score >= v).length, 3); assert.ok(g.score > g.stars[2]); assert.equal(fell.size, all, `${mode} ${n} düşen: ${[...fell]}`); assert.ok(g.t < 900, `${mode} çok uzun ${g.t | 0}`); (globalThis.wallTimes ||= []).push([mode, W, g.t | 0]);
    }); assert.equal(got.size, all, `${mode} tutulan: ${[...got]}`);
  }
});

test('tuğla tüneli: top düşünce can gider, yeni top gelir; kaçırmaya devam edince oyun biter', () => {
  const g = wallGame('usta'); let n = 3; while (!g.over && g.t < 300) { const b = g.brick_.balls[0]; g.update(1 / 60, putPad(g, b && !b.held && b.x > COLS / 2 ? 0 : COLS)); if (g.lives < n) { n = g.lives; if (!g.over) { assert.equal(g.brick_.balls.length, 1); assert.ok(g.brick_.balls[0].held); } } } assert.ok(g.over); assert.equal(n, 0);
});

test('tuğla tüneli: altın tuğla topu üçe çıkarır; kolayda biten bölüm can verir', () => {
  const g = wallGame('kolay'), S = g.brick_, o = S.gold[0], left = S.left, b = S.balls[0]; g.brickCrack(o.y * COLS + o.x + 1, Object.assign(b, { held: false, vx: 10, vy: -20 })); assert.equal(S.balls.length, 3); assert.equal(S.left, left - 4); assert.equal(g.score, 4);
  g.lives = 1; S.g.forEach((v, i) => { if (v >= BRICK && S.left > S.total * .1) g.brickCrack(i, null); }); for (let i = 0; i < 90; i++) g.update(1 / 60, []); assert.equal(g.lives, 2); assert.equal(S.left, 0); for (let i = 0; i < 120; i++) g.update(1 / 60, []); assert.equal(g.brick_.at, 1);
});

test('tuğla tüneli: parmak, fare ve ok tuşları çubuğu götürür; ekran dönünce bölüm sürer', () => {
  const g = new Game('brick', 1280, 720, null, { touch: true, mode: 'kolay' }), t = new Touch(), step = n => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); const P = g.brickPlace(), S = g.brick_;
  t.press(1, P.x + 10 * P.s, 600); step(40); assert.ok(Math.abs(S.pad.x - 10) < .5); t.release(1); step(2); t.move(2, P.x + 25 * P.s, 500, true); step(40); assert.ok(Math.abs(S.pad.x - 25) < .5); t.key('ArrowLeft', true, g); step(20); assert.ok(S.pad.x < 18); t.key('ArrowLeft', false, g);
  const r = g.turned(390, 844); assert.equal(r.brick_, S);
});

test('tuğla tüneli: tahta ve çubuk ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [640, 1280], [720, 1280], [390, 844], [720, 960], [960, 720]]) { const g = wallGame('kolay', W, H), P = g.brickPlace(), m = `${W}x${H}`; assert.ok(P.x >= 0 && P.x + P.w <= W, m); assert.ok(P.y > 0 && P.y + (P.pad + 1) * P.s <= H * (H > W ? .915 : .89), m); if (W > H) assert.ok(P.x + P.w <= W * .73 && P.x > g.U * .23, m); else assert.ok(P.y > g.U * .22, m); }
});
test('tuğla tüneli: yan tutulan telefonda tahta düğmelerin altında kalmaz', () => {
  const w = globalThis.innerWidth, h = globalThis.innerHeight; Object.assign(globalThis, { innerWidth: 844, innerHeight: 390 }); try { const g = wallGame('kolay', 1280, 590), P = g.brickPlace(); assert.ok(P.x + P.w <= 1280 - 590 * .85); assert.ok(P.x > 590 * .23); } finally { Object.assign(globalThis, { innerWidth: w, innerHeight: h }); }
});
test('tuğla tüneli: hediyeler düşer, çubukla yakalanınca işe yarar, kaçınca bir şey olmaz', () => {
  const at = (kind, miss) => { const g = wallGame('kolay'), S = g.brick_; for (let i = 0; i < 100; i++) g.update(1 / 60, putPad(g, 18)); S.balls = [{ x: 5, y: 15, vx: 0, vy: 0, held: true, trail: [] }]; S.hold = 99; S.gifts = [{ kind, x: miss ? 34 : 18, y: ROWS + 2, t: 0 }]; for (let i = 0; i < 150; i++) g.update(1 / 60, putPad(g, 18)); return { g, S }; };
  let s = at('uzun'); assert.equal(s.g.brickWide(), BRICKING.kolay.pad * 1.45); s.S.wide = .001; s.g.update(1 / 60, []); assert.equal(s.g.brickWide(), BRICKING.kolay.pad);
  s = at('kalkan'); assert.equal(s.S.shield, 1); const P = s.g.brickPlace(); s.S.balls = [{ x: 3, y: P.pad, vx: 0, vy: 15, trail: [] }]; for (let i = 0; i < 20; i++) s.g.update(1 / 60, putPad(s.g, 30)); assert.equal(s.S.shield, 0); assert.equal(s.g.lives, 3); assert.ok(s.S.balls[0].vy < 0, 'kalkan topu geri yollamalı'); s.S.balls = [{ x: 3, y: P.pad, vx: 0, vy: 15, trail: [] }]; for (let i = 0; i < 40; i++) s.g.update(1 / 60, putPad(s.g, 30)); assert.equal(s.g.lives, 2, 'kalkan bir kez kurtarır');
  s = at('toplar'); assert.ok(s.S.balls.length >= 3); const lost = at('uzun', true); assert.equal(lost.S.wide, 0); assert.equal(lost.S.gifts.length, 0); assert.equal(lost.g.lives, 3);
  const g = wallGame('kolay'), S = g.brick_; S.balls[0].held = false; const kinds = []; S.g.forEach((v, i) => { if (v === BRICK && kinds.length < 5) { g.brickCrack(i, S.balls[0]); if (S.gifts.length) kinds.push(S.gifts.pop().kind); } }); assert.ok(kinds.length >= 3); kinds.forEach((k, i) => assert.notEqual(k, kinds[i - 1]));
});
test('tuğla tüneli: sarı ok topun ineceği yeri doğru gösterir', () => {
  const g = wallGame('kolay'), S = g.brick_, P = g.brickPlace(); for (const vx of [-14, -6, 0, 9, 14]) { S.hold = 0; const b = { x: 20, y: ROWS + 2, vx, vy: 9, in: true, trail: [] }; S.balls = [b]; S.dry = 0; let last = b.x, first = null; for (let i = 0; i < 200 && b.vy > 0; i++) { if (i === 12) first = g.brickLanding(b, P); last = b.x; g.brickMove(b, 1 / 60, P); if (b.y > P.pad - R_) break; } assert.ok(Math.abs(first - last) < 2.2, `${vx}: ${first} ${last}`); }
});
const R_ = .42;
test('tuğla tüneli: sakinde top hiç düşmez, can yoktur; kıpırdamayan da takılmaz', () => {
  const g = wallGame('sakin'); assert.equal(g.lives, 0); for (let i = 0; i < 60 * 90; i++) { g.update(1 / 60, putPad(g, 0)); assert.ok(g.brick_.balls.length || g.brick_.done, 'top düştü'); } assert.ok(!g.over); assert.ok(g.score > 0);
});
test('tuğla tüneli: bölüm bitince kalan can puan verir, on dilde yazısı var', async () => {
  const g = wallGame('usta'), S = g.brick_; S.g.forEach((v, i) => { if (v >= BRICK) g.brickCrack(i, null); }); const was = g.score; S.done = .001; S.left = 1; S.g[COLS + 1] = BRICK; for (let i = 0; i < 70; i++) g.update(1 / 60, []); assert.equal(g.score, was + 1 + 30);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(t.play.brickGifts).size, 4, l); assert.match(t.play.brickLives, /\{n\}/); assert.deepEqual(Object.keys(t.play.versions.brick), ['kolay', 'usta', 'sakin']); assert.equal(t.games.brick.tips.length, 7); }
});

test('ses: oyunların istediği her efekt var, her oyunun fon müziği bellidir', () => {
  const dir = new URL('../src/engine/', import.meta.url), wanted = new Set(GAMES.map(g => g.start || 'go'));
  for (const f of readdirSync(dir)) for (const [, args] of readFileSync(new URL(f, dir), 'utf8').matchAll(/this\.say\(([^,)]*)/g)) for (const [, n] of args.matchAll(/'([a-z]+)'/g)) wanted.add(n);
  assert.ok(wanted.size > 10); assert.deepEqual([...wanted].filter(n => !EFFECTS.includes(n)), []);
  for (const g of GAMES) { const t = tuneOf(g); assert.equal(t === null, !!g.music || ['simon', 'free'].includes(g.id), g.id); if (t) assert.ok(TUNES[t], g.id); }
  for (const [id, t] of Object.entries(TUNES)) {
    assert.ok([8, 16].includes(t.chords.length) && t.chords.every(Boolean), id); assert.equal(t.notes.length, t.chords.length * 8, id);
    // Vurgulu yerlerde ezgi akora uyar: ölçü başındaki nota her zaman akor sesidir.
    t.chords.forEach((c, b) => { const n = t.notes[b * 8]; if (n) assert.ok([...c, c[0] + 7].some(m => (m - n.m) % 12 === 0), `${id} ölçü ${b + 1}`); });
  }
  assert.equal(paceOf({ level: 1, left: 0, def: {} }), 1); assert.ok(paceOf({ level: 5, left: 5, def: { time: 60 } }) < 1.3);
});

// --- Pusula Kaptanı ---
const captain = (mode, W = 1280, H = 720) => { const g = new Game('compass', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(50); return { g, t, step }; };
const hitWheel = s => { const w = s.g.compassPlace().wheel; tap(s, w.x, w.y); s.step(1); };
// İbre hedefe en çok err derece yaklaşınca dümene basar.
const steer = (s, err = 3, miss = false) => { const { g } = s, Q = g.compass_; for (let i = 0; i < 1500 && !Q.sail && !Q.end; i++) { const d = off(Q.solo ? Q.idx * 45 : Q.ang, g.compassGoal()); if (Q.aim === null && Q.t > .8 && (miss ? d > 30 : d <= err) && (!Q.solo || Q.dwell > .3)) hitWheel(s); else s.step(1); } };

test('pusula kaptanı: yön hesabı doğru, haritadaki duraklar ayrık ve sekiz yöndedir', () => {
  const o = { x: 3, y: 3 }; for (const [x, y, a] of [[3, 1, 0], [5, 1, 45], [5, 3, 90], [3, 5, 180], [1, 3, 270]]) assert.ok(off(bearing(o, { x, y }), a) < .01); assert.equal(off(350, 10), 20); assert.deepEqual([0, 6, 7, 11, 12, 17, 18, 180].map(starsFor), [3, 3, 2, 2, 1, 1, 0, 0]);
  for (const dirs of [[0, 90, 180, 270], [0, 45, 90, 135, 180, 225, 270, 315], null]) for (let k = 0; k < 80; k++) { const { P, isles } = newChart(dirs); assert.equal(P.length, 4); for (const p of [...P, ...isles]) assert.ok(p.x >= .5 && p.x <= MAPW - .5 && p.y >= .5 && p.y <= MAPH - .5); P.forEach((p, i) => P.slice(i + 1).forEach(q => assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 1.3))); if (dirs) for (let i = 0; i < 3; i++) assert.ok(dirs.some(d => off(d, bearing(P[i], P[i + 1])) < .01)); }
});

test('pusula kaptanı: tek başına üç harita biter, hatasız oyun tam puan alır; yanlış yön gemiyi geri getirir', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) { const s = captain('kolay', W, H), { g } = s; for (let k = 0; k < 40 && !g.over; k++) { if (g.compass_.end) s.step(200); else { steer(s); s.step(150); } } assert.ok(g.over); assert.equal(g.score, 27); }
  const s = captain('kolay'), { g } = s, Q = g.compass_; steer(s, 3, true); assert.equal(Q.sail.stars, 0); assert.ok(off(Q.hint, g.compassGoal()) < .01); s.step(100); assert.equal(Q.legs[0], 0); assert.equal(g.score, 0); assert.deepEqual(g.compassShip(0), Q.P[0]); steer(s); s.step(150); assert.equal(Q.legs[0], 1); assert.equal(g.score, 2); assert.equal(Q.hint, null);
});

test('pusula kaptanı: iki kişi sırayla oynar, eşit sıra kullanır, iki harita alan kazanır', () => {
  const s = captain('iki'), { g } = s, Q = g.compass_; steer(s); assert.equal(Q.turn, 0); s.step(150); assert.equal(Q.turn, 1); steer(s, 3, true); s.step(120); assert.equal(Q.turn, 0); assert.deepEqual(Q.legs, [1, 0]); assert.deepEqual(Q.turns, [1, 1]);
  let guard = 0; while (!g.over && guard++ < 80) { const q = g.compass_; if (q.end) { assert.equal(q.turns[0], q.turns[1]); s.step(200); continue; } steer(s, 3, q.turn === 1); s.step(150); } assert.ok(g.over); assert.deepEqual(g.compass_.wins, [2, 0]); assert.equal(g.score, 6);
  // Kimse şamandıraya ulaşamasa da maç biter.
  const z = captain('iki'); guard = 0; while (!z.g.over && guard++ < 120) { if (z.g.compass_.end) z.step(200); else { steer(z, 3, true); z.step(120); } } assert.ok(z.g.over); assert.equal(z.g.score, 0);
});

test('pusula kaptanı: robot kendi oynar, bazen kaçırır; sıra ondayken dümen çalışmaz', () => {
  let n = 0, hit = 0; for (let i = 0; i < 4000; i++) { n++; hit += starsFor(Math.abs(robotSlip())) > 0; } assert.ok(hit / n > .64 && hit / n < .76, hit / n);
  const s = captain('robot'), { g } = s, Q = g.compass_; steer(s); while (Q.turn === 0) s.step(1); hitWheel(s); assert.equal(Q.sail, null); s.step(420); assert.equal(Q.turns[1], 1); assert.equal(Q.turn, 0);
  let guard = 0; while (!g.over && guard++ < 200) { if (g.compass_.end || g.compass_.turn) s.step(60); else { steer(s); s.step(150); } } assert.ok(g.over); assert.ok(g.compass_.wins[0] >= 1); assert.ok(g.score >= 12);
});

test('pusula kaptanı: kamerada dümene girmek bir kez basar, içinde kalmak ve kaybolan el basmaz', () => {
  const g = new Game('compass', 1280, 720, null, { mode: 'iki' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ ...p })); }, go = (n, hands = [h]) => { for (let i = 0; i < n; i++) g.update(1 / 60, hands); }, w = g.compassPlace().wheel;
  g.wait = 0; pose(w); go(60); const Q = g.compass_; assert.equal(Q.sail, null); go(20, []); go(20); assert.equal(Q.sail, null, 'el dümende belirdi'); pose({ x: 100, y: 600 }); go(5); pose(w); h.lost = true; go(5); assert.equal(Q.sail, null); h.lost = false; pose({ x: 100, y: 600 }); go(5); pose(w); go(2); assert.ok(Q.sail); go(200); assert.equal(Q.turns[0], 1); assert.equal(Q.turns[1], 0); assert.equal(g.turned(390, 844).compass_, Q);
});

test('pusula kaptanı: harita, pusula ve dümen ekrana sığar, birbirine ve düğmelere binmez; boşluk tuşu basar', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) {
    const g = new Game('compass', W, H, null, { touch: true, mode: 'iki' }), P = g.compassPlace(), m = `${W}x${H}`, b = P.s * .3; assert.ok(P.s > g.U * .06, `${m} ${P.s / g.U}`); assert.ok(P.x - b >= 0 && P.x + P.w + b <= W && P.y - b > P.chips.y + g.U * .05 && P.y + P.h + b <= H * .95, m);
    for (const c of [P.dial, P.wheel]) { assert.ok(c.r > g.U * .09, `${m} ${c.r / g.U}`); assert.ok(c.x + c.r <= W && c.y + c.r <= H * .9, m); assert.ok(W > H ? c.x - c.r > P.x + P.w + b && c.y - c.r > H * .28 : c.y - c.r > P.y + P.h + b, m); } assert.ok(Math.hypot(P.dial.x - P.wheel.x, P.dial.y - P.wheel.y) > P.dial.r + P.wheel.r, m);
  }
  const s = captain('iki'); s.t.key(' ', true, s.g); s.step(1); assert.ok(s.g.compass_.sail);
});

// --- Gölge kuklası ---
const shader = (mode, W = 1280, H = 720) => { const g = new Game('puppet', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const pickHand = (s, k) => { const b = s.g.puppetPlace().buttons[PUPPETS[s.g.mode.id].pool.indexOf(k)]; tap(s, b.x, b.y); s.step(1); };
const until = (s, phase, n = 900) => { while (s.g.puppet_.phase !== phase && !s.g.over && n--) s.step(1); };

test('gölge kuklası: el resimleri doğru hayvanı verir, el eğik, küçük ya da sol el olsa da', () => {
  for (const k of ['tavsan', 'kus', 'kirpi', 'kopek', 'zurafa']) for (const s of [60, 140]) for (const f of [1, -1]) for (const turn of k === 'kopek' ? [-.3, 0, .3] : [-.4, 0, .4]) { const c = Math.cos(turn), z = Math.sin(turn), l = poseOf(k, 0, 0, s).map(p => ({ x: 300 + f * (p.x * c - p.y * z), y: 300 + p.x * z + p.y * c })); assert.equal(shapeOf(l), k, `${k} ${s} ${f} ${turn}`); }
  const l = poseOf('kopek', 0, 0, 100); assert.equal(shapeOf(l, PUPPETS.kolay.pool), 'kus');   // köpeğin olmadığı sürümde yan duran açık el kuştur
});

test('gölge kuklası: doğru el seçilir, hayvan yemeğine götürülür; hatasız oyun tam puan alır', () => {
  for (const [mode, best] of [['kolay', 18], ['usta', 32], ['dizi', 24]]) for (const [W, H] of [[1280, 720], [640, 1280]]) {
    const s = shader(mode, W, H), { g } = s; let guard = 0, was = null; while (!g.over && guard++ < 400) { const Q = g.puppet_; if (Q.phase === 'pose') { assert.notEqual(Q.want, was); was = Q.want; pickHand(s, Q.want); } else if (Q.phase === 'walk') { const f = g.puppetFood(); tap(s, f.x, f.y); s.step(20); } else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, best, mode);
  }
});

test('gölge kuklası: yanlış el ilerletmez, ustada ipucu açılır, dizi baştan gösterilir', () => {
  const s = shader('usta'), Q = s.g.puppet_; pickHand(s, PUPPETS.usta.pool.find(k => k !== Q.want)); assert.equal(Q.phase, 'pose'); assert.ok(Q.hint); s.step(50); pickHand(s, Q.want); assert.equal(Q.phase, 'grow'); assert.equal(s.g.score, 1);
  const z = shader('usta'), R = z.g.puppet_; assert.ok(!R.hint); z.step(450); assert.ok(R.hint);
  const d = shader('dizi'); until(d, 'pose'); const D = d.g.puppet_; pickHand(d, D.want); until(d, 'pose'); assert.equal(D.k, 1); const had = d.g.score; pickHand(d, PUPPETS.dizi.pool.find(k => k !== D.want)); assert.equal(D.phase, 'show'); assert.equal(D.k, 0); until(d, 'pose'); pickHand(d, D.want); assert.equal(d.g.score, had, 'aynı hayvan iki kez puan vermez'); until(d, 'pose'); pickHand(d, D.want); assert.equal(d.g.score, had + 1);
});

test('gölge kuklası: hayvan bekletilirse yemeğine kendisi gider', () => { const s = shader('kolay'), Q = s.g.puppet_; pickHand(s, Q.want); until(s, 'walk'); s.step(500); assert.equal(Q.phase, 'walk'); s.step(240); assert.notEqual(s.g.puppet_.phase, 'walk'); });

test('gölge kuklası: kamerada biçim tutulunca canlanır, gelip geçen biçim ve kaybolan el sayılmaz; ekran dönünce sürer', () => {
  const g = new Game('puppet', 1280, 720, null, { mode: 'usta' }), h = { hs: 120, l: [] }, go = (n, k, x = 500, y = 350) => { for (let i = 0; i < n; i++) { h.l = poseOf(k, x, y, 120); g.update(1 / 60, [h]); } }; g.wait = 0; go(8, 'kus'); const Q = g.puppet_, other = PUPPETS.usta.pool.find(k => k !== Q.want);
  go(20, Q.want); go(60, other); assert.equal(Q.phase, 'pose'); h.lost = true; go(120, Q.want); assert.equal(Q.phase, 'pose'); h.lost = false; go(50, Q.want); assert.equal(Q.phase, 'grow'); go(60, Q.want); assert.equal(Q.phase, 'walk'); const f = g.puppetFood(); for (let i = 0; i < 120 && Q.phase === 'walk'; i++) { h.l = poseOf('kus', 0, 0, 120); const o = h.l[9], dx = f.x - o.x, dy = f.y - o.y; h.l = h.l.map(p => ({ x: p.x + dx, y: p.y + dy })); g.update(1 / 60, [h]); } assert.equal(Q.phase, 'eat'); assert.equal(g.turned(390, 844).puppet_, Q);
  const w = new Game('puppet', 1280, 720, null, { mode: 'usta' }); w.wait = 0; for (let i = 0; i < 8; i++) w.update(1 / 60, [{ hs: 120, l: poseOf('kus', 500, 350, 120) }]); const W = w.puppet_, no = PUPPETS.usta.pool.find(k => k !== W.want); for (let i = 0; i < 100; i++) w.update(1 / 60, [{ hs: 120, l: poseOf(no, 500, 350, 120) }]); assert.ok(W.hint); assert.equal(W.phase, 'pose');
});

test('gölge kuklası: kart, hayvan ve el düğmeleri ekrana sığar, birbirine binmez', () => {
  for (const mode of ['kolay', 'usta', 'dizi']) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) {
    const g = new Game('puppet', W, H, null, { touch: true, mode }), P = g.puppetPlace(), m = `${mode} ${W}x${H}`, z = P.size / 2, n = mode === 'dizi' ? 4 : 2; assert.ok(P.area.y1 > P.area.y0 && P.area.x1 > P.area.x0, m); assert.ok(P.area.x0 - z >= 0 && P.area.x1 + z <= W, m); assert.ok(P.area.y0 - z > P.card.y + P.card.h / 2 - g.U * .02, m); assert.ok(P.area.y1 + z < H * .97, m);
    const w = P.card.h * (.95 * n + .15) / 2; assert.ok(P.card.x - w > (W > H ? W * .08 : 0) && P.card.x + w < (W > H ? W * .73 : W), m); P.buttons.forEach((b, i) => { assert.ok(b.r > g.U * .055, `${m} ${b.r / g.U}`); assert.ok(b.x - b.r >= 0 && b.x + b.r <= (W > H ? W * .85 : W) && b.y + b.r < H * .9, m); if (i) assert.ok(b.x - P.buttons[i - 1].x > b.r * 2, m); });
  }
});

// --- Robotun yolu ---
const coder = (mode, W = 1280, H = 720) => { const g = new Game('route', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const pressOn = (s, id) => { const b = s.g.routeSpots().find(b => b.id === id); assert.ok(b, `düğme yok: ${id}`); tap(s, b.x, b.y); s.step(1); };
const lineUp = (s, prog) => prog.forEach((c, k) => { const Q = s.g.route_; if (Q.prog[k] === c) return; if (Q.at !== k) pressOn(s, 'kutu' + k); pressOn(s, c); });

test('robotun yolu: komutlar doğru çalışır, kaya ve kenar durdurur', () => {
  const L = { start: { i: 0, d: 1 }, star: 7, rocks: [6] }; assert.deepEqual(routeRun(L, [1, 1, 2]).got, 2); assert.equal(routeRun(L, [2, 1, 1]).bump, 1); assert.equal(routeRun(L, [0]).bump, 0); assert.equal(routeRun(L, [3]).bump, 0); assert.equal(routeRun(L, ['F', 'F', 'R', 'F']).got, 3); assert.equal(routeRun(L, ['L', 'F']).bump, 1); assert.deepEqual(routeRun(L, [1, null, 2]).trace.length, 2);
});

test('robotun yolu: her harita çözülür, yıldızın yeni yeri tek komutla ulaşılır', () => {
  for (const mode in ROUTES) for (const long of ROUTES[mode].long) for (let i = 0; i < 40; i++) { const { rocks, turns } = ROUTES[mode], L = newLevel(long, rocks, turns), p = routeSolve(L, turns); assert.equal(p.length, long); assert.equal(routeRun(L, p).got, long - 1); assert.ok(!L.rocks.includes(L.star) && !L.rocks.includes(L.start.i)); const O = routeMoves(L, p, turns); assert.ok(O.length >= 2); for (const o of O) { assert.equal(o.prog.filter((c, k) => c !== p[k]).length, 1); const Z = { ...L, star: o.star }; assert.ok(routeRun(Z, o.prog).got >= 0); assert.equal(routeRun(Z, p).got, -1); } }
});

test('robotun yolu: hatasız oyun tam puan alır, yıldız değişince bir kutu düzeltilir', () => {
  for (const mode of ['kolay', 'zor']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = coder(mode, W, H), { g } = s; let guard = 0; while (!g.over && guard++ < 600) { const Q = g.route_; if (Q.phase === 'plan') { lineUp(s, Q.answer); pressOn(s, 'git'); } else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('robotun yolu: yanlış yolda robot başa döner, puan azalır, ipucu açılır; silme çalışır', () => {
  const s = coder('kolay'), { g } = s, Q = g.route_, L = Q.level; Q.level = { start: { i: 0, d: 1 }, star: 7, rocks: [5] }; Q.answer = [1, 1, 2]; pressOn(s, 2); pressOn(s, 'git'); s.step(60); assert.equal(Q.phase, 'back'); s.step(90); assert.equal(Q.phase, 'plan'); assert.equal(Q.bad, 0); assert.equal(Q.at, 0); assert.equal(Q.hint, null);
  pressOn(s, 1); assert.equal(Q.prog[0], 1); pressOn(s, 'git'); s.step(150); assert.equal(Q.tries, 2); assert.deepEqual(Q.hint, [1, 1, 2]); pressOn(s, 3); assert.equal(Q.prog[1], 3); pressOn(s, 'kutu0'); pressOn(s, 'sil'); assert.deepEqual(Q.prog, [3, null, null]); pressOn(s, 'sil'); assert.deepEqual(Q.prog, [null, null, null]); assert.ok(!g.routeSpots().some(b => b.id === 'git'));
  for (const c of [1, 1, 2]) pressOn(s, c); pressOn(s, 'git'); s.step(100); assert.equal(g.score, 1);
});

test('robotun yolu: iki kişide yıldızın yerini öbür oyuncu seçer, roller değişir', () => {
  const s = coder('iki'), { g } = s; let guard = 0, picks = 0; while (!g.over && guard++ < 700) { const Q = g.route_; assert.equal(Q.who, Q.round % 2); if (Q.phase === 'plan') { lineUp(s, Q.answer); pressOn(s, 'git'); } else if (Q.phase === 'pick') { picks++; const o = Q.options.at(-1); pressOn(s, 'yer' + o.star); assert.equal(Q.level.star, o.star); } else s.step(10); } assert.ok(g.over); assert.equal(picks, 4); assert.deepEqual(g.route_.pts, [12, 12]); assert.equal(g.score, 12);
});

test('robotun yolu: ok tuşları komut dizer, boşluk çalıştırır', () => {
  const s = coder('zor'), Q = s.g.route_; for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowRight']) { s.t.key(k, true, s.g); s.step(1); s.t.key(k, false, s.g); s.step(1); } assert.deepEqual(Q.prog.slice(0, 3), ['F', 'L', 'R']); s.t.key(' ', true, s.g); s.step(1); assert.equal(Q.phase, 'run');
  const z = coder('kolay'); z.t.key('ArrowDown', true, z.g); z.step(1); assert.equal(z.g.route_.prog[0], 2);
});
test('robotun yolu: üç boyutlu bahçede kareler sahnenin gösterdiği yerdedir, sahne yoksa düz tahta kalır', () => {
  const { g } = coder('kolay'), flat = g.routeCell(7), seats = []; g.view = { scene: { seat: (B, W, H, cam) => seats.push([B.s, W, H, cam]), see: i => ({ x: 100 + i, y: 200 + i }) } }; const c = g.routeCell(7), { s } = g.routePlace().board;
  assert.equal(c.x, 107); assert.equal(c.y, 207); assert.ok(c.r > s * .35 && c.r < s / 2); assert.deepEqual(seats.at(-1), [s, 1280, 720, false]); g.view = null; assert.deepEqual(g.routeCell(7), flat);
});

test('robotun yolu: kamerada geçmek seçmez, durmak ekler, biraz daha durmak aynı oku bir kez daha ekler; kaybolan el sayılmaz', () => {
  const g = new Game('route', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 20, y: 700 }); g.wait = 0; go(8); const Q = g.route_, b = id => g.routePlace().buttons.find(b => b.id === id);
  for (const c of [0, 1, 2, 3]) { pose(b(c)); go(8); } pose({ x: 20, y: 700 }); go(60); assert.equal(Q.prog[0], null); h.lost = true; pose(b(1)); go(60); assert.equal(Q.prog[0], null); h.lost = false; go(40); assert.equal(Q.prog[0], 1); assert.equal(Q.prog[1], null); go(70); assert.equal(Q.prog[1], 1); assert.equal(g.turned(390, 844).route_, Q);
});

test('robotun yolu: tahta, kutular ve düğmeler ekrana sığar, birbirine binmez', () => {
  for (const mode in ROUTES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) {
    const g = new Game('route', W, H, null, { touch: true, mode }), P = g.routePlace(), m = `${mode} ${W}x${H}`, B = P.board, S = P.slots, bw = B.s * 5, bh = B.s * 4; assert.ok(B.s > g.U * .07, `${m} ${B.s / g.U}`); assert.ok(S.s > g.U * .075, `${m} ${S.s / g.U}`); assert.ok(B.x >= B.s * .08 && B.x + bw < W && B.y > g.U * (mode === 'iki' ? .17 : .15) && B.y + bh < H * .92, m); assert.ok(S.x > 0 && S.x + S.s * 7 < W, m); assert.ok(W > H ? S.x > B.x + bw && S.y > H * .28 : S.y > B.y + bh, m);
    P.buttons.forEach((b, i) => { assert.ok(b.r > g.U * .055, `${m} ${b.r / g.U}`); assert.ok(b.x - b.r > (W > H ? B.x + bw : 0) && b.x + b.r < W && b.y - b.r > S.y + S.s && b.y + b.r < H * .91, `${m} ${b.id}`); P.buttons.forEach((c, j) => { if (j > i) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) > b.r + c.r, `${m} ${b.id} ${c.id}`); }); });
  }
});

// --- Küçük kasiyer ---
const till = (mode, W = 1280, H = 720) => { const g = new Game('cashier', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const payWith = (s, id) => { const b = s.g.cashierSpots().find(b => b.id === id); assert.ok(b, `yer yok: ${id}`); tap(s, b.x, b.y); s.step(1); };
const toPlan = s => { let n = 0; while (s.g.cashier_.phase !== 'plan' && !s.g.over && n++ < 900) { if (s.g.cashier_.phase === 'pick') payWith(s, 'raf1'); s.step(2); } };

test('küçük kasiyer: en az para sayısı doğru, her tutar tablaya sığar', () => {
  for (const mode in TILLS) { const { money, rounds } = TILLS[mode], best = [0]; for (let v = 1; v <= 60; v++) best[v] = 1 + Math.min(...money.filter(m => m <= v).map(m => best[v - m])); for (let v = 1; v <= 60; v++) { const f = fewCoins(v, money); assert.equal(f.reduce((a, b) => a + b), v); assert.equal(f.length, best[v]); } for (const [given, low, high] of rounds) for (let p = low * (TILLS[mode].items || 1); p <= high * (TILLS[mode].items || 1); p++) { const need = given ? given - p : p; assert.ok(need > 0 && best[need] <= 6, `${mode} ${given} ${p}`); } }
});

test('küçük kasiyer: hatasız ve az parayla oyun tam puan alır', () => {
  for (const mode of ['kolay', 'topla', 'zor']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = till(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 20) { toPlan(s); if (g.over) break; for (const v of fewCoins(g.cashierNeed(), TILLS[mode].money)) payWith(s, v); payWith(s, 'git'); assert.equal(g.cashier_.phase, 'won'); } assert.ok(g.over, mode); assert.equal(g.score, 24); }
});

test('küçük kasiyer: yanlış tutar yön gösterir, puan azalır; para geri alınır', () => {
  const s = till('zor'), { g } = s; toPlan(s); const Q = g.cashier_; Q.given = 10; Q.price = 6; assert.ok(!g.cashierSpots().some(b => b.id === 'git')); payWith(s, 5); payWith(s, 'git'); assert.equal(Q.off, 1); assert.equal(Q.phase, 'bad'); toPlan(s); payWith(s, 'para0'); assert.deepEqual(Q.tray, []); payWith(s, 1); payWith(s, 'git'); assert.equal(Q.off, -1); toPlan(s); payWith(s, 1); payWith(s, 1); payWith(s, 2); payWith(s, 'sil'); payWith(s, 1); payWith(s, 'git'); assert.equal(Q.phase, 'won'); assert.equal(Q.thrift, false); assert.equal(g.score, 1);
});

test('küçük kasiyer: tabla dolunca para konmaz, silme çalışır', () => {
  const s = till('kolay'), { g } = s; toPlan(s); for (let i = 0; i < 8; i++) payWith(s, 1); assert.ok(!g.cashierSpots().some(b => typeof b.id === 'number')); payWith(s, 'sil'); assert.equal(g.cashier_.tray.length, 7); assert.ok(g.cashierSpots().some(b => b.id === 1));
});

test('küçük kasiyer: iki kişide oyuncağı öbür oyuncu seçer, roller değişir', () => {
  const s = till('iki'), { g } = s; let picks = 0, n = 0; while (!g.over && n++ < 2000) { const Q = g.cashier_; assert.equal(Q.who, Q.round % 2); if (Q.phase === 'pick') { picks++; assert.equal(new Set(Q.prices).size, 3); payWith(s, 'raf2'); assert.equal(Q.price, Q.prices[2]); assert.equal(Q.item, Q.goods[2]); } else if (Q.phase === 'plan') { for (const v of fewCoins(g.cashierNeed(), TILLS.iki.money)) payWith(s, v); payWith(s, 'git'); } else s.step(5); } assert.ok(g.over); assert.equal(picks, 6); assert.deepEqual(g.cashier_.pts, [12, 12]); assert.equal(g.score, 12);
});

test('küçük kasiyer: sayı tuşları para koyar, Enter verir', () => {
  const s = till('kolay'), { g } = s; toPlan(s); const Q = g.cashier_; for (const k of ['1', '3']) { s.t.key(k, true, g); s.step(1); s.t.key(k, false, g); s.step(1); } assert.deepEqual(Q.tray, [1, 5]); Q.price = 6; s.t.key('Enter', true, g); s.step(1); assert.equal(Q.phase, 'won');
});

test('küçük kasiyer: kamerada geçmek seçmez, durmak koyar, biraz daha durmak bir tane daha koyar; kaybolan el sayılmaz', () => {
  const g = new Game('cashier', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 20, y: 700 }, b = id => g.cashierSpots().find(b => b.id === id); pose(away); g.wait = 0; go(70); const Q = g.cashier_; assert.equal(Q.phase, 'plan');
  for (const v of [1, 2, 5]) { pose(b(v)); go(8); } pose(away); go(60); assert.equal(Q.tray.length, 0); h.lost = true; pose(b(2)); go(60); assert.equal(Q.tray.length, 0); h.lost = false; go(40); assert.deepEqual(Q.tray, [2]); go(64); assert.deepEqual(Q.tray, [2, 2]); pose(away); go(5); pose(b('sil')); go(200); assert.deepEqual(Q.tray, [2]); assert.equal(g.turned(390, 844).cashier_, Q);
});

test('küçük kasiyer: müşteri, fiş, tabla ve düğmeler ekrana sığar, birbirine binmez', () => {
  for (const mode in TILLS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) {
    const g = new Game('cashier', W, H, null, { touch: true, mode }), P = g.cashierPlace(), m = `${mode} ${W}x${H}`, T = P.tray, S = P.scene, U = g.U; assert.ok(S.h > U * .28, `${m} sahne ${S.h / U}`); assert.ok(T.x > 0 && T.x + T.w < W && T.h > U * .15, `${m} ${T.h / U}`); assert.ok(W > H ? S.x + S.w < T.x && T.y > H * .19 : S.y + S.h < T.y, m); assert.ok(P.bill.x + P.bill.w <= S.x + S.w && P.buyer.x - P.buyer.z / 2 >= S.x - 1, m); for (const f of P.shelf) assert.ok(f.x - f.r >= S.x && f.x + f.r <= S.x + S.w && f.y - f.r * 1.2 >= S.y && f.y + f.r * 1.2 <= S.y + S.h, m);
    P.buttons.forEach((b, i) => { assert.ok(b.r > U * .055, `${m} ${b.id} ${b.r / U}`); assert.ok(b.x - b.r > (W > H ? S.x + S.w : 0) && b.x + b.r < W && b.y - b.r > T.y + T.h && b.y + b.r < H * .92, `${m} ${b.id}`); P.buttons.forEach((c, j) => { if (j > i) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) > b.r + c.r, `${m} ${b.id} ${c.id}`); }); });
  }
});

test('küçük kasiyer: topla sürümünde iki oyuncağın fiyatı toplanır, iki fiyat da fişte ayrı durur', () => {
  for (let i = 0; i < 40; i++) { const s = till('topla'), Q = s.g.cashier_; toPlan(s); assert.equal(Q.prices.length, 2); assert.notEqual(Q.goods[0], Q.goods[1]); assert.equal(s.g.cashierNeed(), Q.prices[0] + Q.prices[1]); payWith(s, 10); payWith(s, 10); payWith(s, 10); payWith(s, 'git'); assert.equal(Q.phase, 'bad'); assert.equal(Q.off, 1); }
});

test('küçük kasiyer: dört paraya kadar tabladaki paralar iridir, ipucu paraları da tablaya sığar', () => {
  const s = till('zor'), { g } = s; toPlan(s); const Q = g.cashier_; Q.tray = [1, 2, 5, 10]; const big = g.cashierCoin(0).r; Q.tray.push(1); assert.ok(big > g.cashierCoin(0).r * 1.6); const T = g.cashierPlace().tray; for (const n of [4, 8]) { Q.tray = Array(n).fill(1); for (let k = 0; k < n; k++) { const c = g.cashierCoin(k); assert.ok(c.x - c.r > T.x && c.x + c.r < T.x + T.w && c.y - c.r > T.y && c.y + c.r < T.y + T.h, `${n} ${k}`); } }
  Object.assign(Q, { given: 50, price: 11, tries: 2, tray: [] }); assert.deepEqual(g.cashierRest(), [20, 10, 5, 2, 2]); assert.ok(!g.cashierWide()); Q.tray = [1]; assert.deepEqual(g.cashierRest(), []);
  Object.assign(Q, { given: 10, price: 4 }); for (const [tray, extra] of [[[5, 1], []], [[5, 1, 2], [2]], [[5, 5, 1], [1]], [[10], [0]], [[2, 1], []]]) { Q.tray = tray; const e = g.cashierExtra(); assert.equal(e.length, extra.length, `${tray}`); if (tray.length !== 3 || tray[1] !== 5) assert.deepEqual(e, extra); }
});

test('küçük kasiyer: yan tutulan telefonda paralar, tabla ve düğmeler üst düğmelerin ve kayıt düğmesinin altında kalmaz', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[667, 375], [568, 320], [844, 390], [932, 430]]) for (const touch of [true, false]) for (const mode in TILLS) {
    globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = Math.round(w / h * H), px = W / w, m = `${w}x${h} ${touch} ${mode}`, g = new Game('cashier', W, H, null, { touch, mode }), P = g.cashierPlace(), T = P.tray, clear = (x1, y1, x2, y2) => y1 > 114 * px && y2 < H && (x2 < W - 70 * px || y2 < H - 70 * px);
    assert.ok(clear(T.x, T.y, T.x + T.w, T.y + T.h) && T.x > P.scene.x + P.scene.w && T.h > 40 * px, `${m} tabla`); P.buttons.forEach((b, i) => { assert.ok(b.r > 20 * px && clear(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r), `${m} ${b.id}`); assert.ok(b.y + b.r < T.y || b.y - b.r > T.y + T.h, `${m} ${b.id} tabla`); P.buttons.forEach((c, j) => { if (j > i) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) > b.r + c.r, `${m} ${b.id} ${c.id}`); }); });
  } } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

test('küçük kasiyer: kamerada yakındaki büyük el bütün paralara ve düğmelere yetişir', () => {
  for (const mode in TILLS) for (const [W, H] of [[1280, 720], [960, 720], [720, 960], [720, 1280]]) { const g = new Game('cashier', W, H, null, { mode }), P = g.cashierPlace(); for (const b of P.buttons) assert.ok(b.y < H - g.U * .24 * 1.35, `${mode} ${W}x${H} ${b.id} ${b.y}`); assert.ok(P.tray.y + P.tray.h < H && P.buttons.every(b => b.y + b.r < P.tray.y || b.y - b.r > P.tray.y + P.tray.h), `${mode} ${W}x${H}`); assert.ok(P.scene.h > g.U * .28); }
});

// --- Koordinat hazinesi ---
const digger = (mode, W = 1280, H = 720) => { const g = new Game('treasure', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const digAt = (s, p) => { const c = s.g.treasureAt(p); tap(s, c.x, c.y); s.step(1); assert.equal(s.g.treasure_.phase, 'dig'); assert.deepEqual({ x: s.g.treasure_.dig.x, y: s.g.treasure_.dig.y }, { x: p.x, y: p.y }); s.step(50); };

test('koordinat hazinesi: ipuçları ızgaranın içinde, tekrarsız ve doğru yere götürür', () => {
  for (const mode in SANDS) for (let i = 0; i < 150; i++) {
    const R = SANDS[mode], C = newClues(R), inside = p => p.x >= R.x[0] && p.x <= R.x[1] && p.y >= R.y[0] && p.y <= R.y[1]; assert.equal(C.length, R.hidden || R.points + R.paths); assert.equal(new Set(C.map(c => c.at.x + ',' + c.at.y)).size, C.length); for (const c of C) { assert.ok(inside(c.at)); if (c.from) { assert.ok(inside(c.from)); assert.ok(c.dx && c.dy); assert.equal(c.from.x + c.dx, c.at.x); assert.equal(c.from.y + c.dy, c.at.y); } else if (!R.hidden) assert.notEqual(c.at.x, c.at.y); }
    if (mode === 'zor') assert.equal(new Set(C.slice(0, 4).map(c => Math.sign(c.at.x) + ',' + Math.sign(c.at.y))).size, 4);
  }
});

test('koordinat hazinesi: hatasız oyun tam puan alır', () => {
  for (const mode of ['kolay', 'zor']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = digger(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 300) { if (g.treasure_.phase === 'plan') { digAt(s, g.treasure_.clue.at); assert.equal(g.treasure_.phase, 'won'); } else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 24); }
});

test('koordinat hazinesi: yanlış kazı puanı azaltır, aynı yer bir daha kazılmaz', () => {
  const s = digger('kolay'), { g } = s, Q = g.treasure_; Q.clue = { at: { x: 3, y: 1 } }; digAt(s, { x: 1, y: 3 }); assert.equal(Q.phase, 'miss'); assert.equal(Q.tries, 1); assert.equal(Q.holes[0].d, 4); s.step(90); assert.equal(Q.phase, 'plan'); assert.ok(!g.treasureSpots().some(b => b.id === '1,3')); digAt(s, { x: 0, y: 0 }); s.step(90); digAt(s, { x: 5, y: 5 }); s.step(90); digAt(s, { x: 3, y: 1 }); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
});

test('koordinat hazinesi: iki kişide her kazıda sıra değişir, sayı kalan adımdır, bulan üç puan alır', () => {
  const s = digger('iki'), { g } = s; const Q = g.treasure_; Q.clue.at = { x: 2, y: 2 }; assert.equal(Q.who, 0); digAt(s, { x: 5, y: 5 }); assert.equal(Q.holes[0].d, 6); assert.equal(Q.who, 1); s.step(90); digAt(s, { x: 2, y: 2 }); assert.deepEqual(Q.pts, [0, 3]); s.step(120); assert.equal(g.treasure_.who, 1); assert.equal(g.treasure_.holes.length, 0);
  let n = 0; while (!g.over && n++ < 900) { const Z = g.treasure_; if (Z.phase !== 'plan') { s.step(5); continue; } const ok = g.treasureSpots().filter(b => Z.holes.every(h => steps(b.p, h) === h.d)); assert.ok(ok.length); digAt(s, ok[0].p); assert.ok(Z.holes.length < 7); } assert.ok(g.over); const p = g.treasure_.pts; assert.equal(p[0] + p[1], 15); assert.equal(g.score, Math.max(...p));
});

test('koordinat hazinesi: kamerada geçmek kazmaz, durmak kazar; kaybolan el sayılmaz', () => {
  const g = new Game('treasure', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 1240, y: 700 }); g.wait = 0; go(8); const Q = g.treasure_; Q.clue = { at: { x: 2, y: 1 } };
  for (let x = -4; x <= 4; x++) { pose(g.treasureAt({ x, y: 1 })); go(8); } assert.equal(Q.phase, 'plan'); assert.equal(Q.holes.length, 0); h.lost = true; pose(g.treasureAt({ x: -2, y: 1 })); go(80); assert.equal(Q.phase, 'plan'); h.lost = false; go(52); assert.equal(Q.phase, 'dig'); go(300); assert.equal(Q.holes.length, 1); assert.equal(Q.phase, 'plan'); pose({ x: 1240, y: 700 }); go(5); pose(g.treasureAt({ x: 2, y: 1 })); go(100); assert.equal(Q.phase, 'won'); assert.equal(g.score, 2); assert.equal(g.turned(390, 844).treasure_, Q);
});

test('koordinat hazinesi: ızgara ve ipucu ekrana sığar, noktalar seçilecek kadar aralıklı', () => {
  for (const mode in SANDS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) {
    const g = new Game('treasure', W, H, null, { touch: true, mode }), P = g.treasurePlace(), m = `${mode} ${W}x${H}`, C = P.clue; assert.ok(P.s > g.U * .079, `${m} ${P.s / g.U}`); assert.ok(P.x >= 0 && P.x + P.w <= W + .01 && (P.y > H * .13 || W > H && P.x >= W * .09) && P.y + P.h < H * .88, `${m} ${P.y / H} ${(P.y + P.h) / H}`); assert.ok(W > H ? P.x + P.w < C.x : C.y + C.h < P.y, m); assert.ok(C.x + C.w < W, m); for (const p of points(SANDS[mode])) { const c = g.treasureAt(p); assert.ok(c.x > P.x + P.s * .3 && c.x < P.x + P.w - P.s * .3 && c.y > P.y + P.s * .3 && c.y < P.y + P.h - P.s * .3, m); }
  }
});

test('koordinat hazinesi: yerini söyle sürümünde önce kırmızı, sonra mavi sayı seçilir', () => {
  const s = digger('oku'), { g } = s, Q = g.treasure_, pick = (axis, v) => { const c = g.treasureNum(axis, v); tap(s, c.x, c.y); s.step(1); }; Q.clue = { at: { x: 4, y: 1 } }; assert.ok(g.treasureSpots().every(b => b.axis === 'x')); pick('x', 1); assert.equal(Q.px, 1); assert.equal(Q.phase, 'plan'); pick('y', 4); assert.deepEqual(Q.dig, { x: 1, y: 4 }); s.step(50); assert.equal(Q.phase, 'miss'); assert.equal(Q.px, null); s.step(90);
  pick('x', 1); assert.ok(!g.treasureSpots().some(b => b.id === 'y4')); pick('x', 4); assert.equal(Q.px, 4); pick('y', 1); s.step(50); assert.equal(Q.phase, 'won'); assert.equal(g.score, 2);
  let n = 0; while (!g.over && n++ < 400) { const Z = g.treasure_; if (Z.phase !== 'plan') { s.step(10); continue; } pick('x', Z.clue.at.x); pick('y', Z.clue.at.y); s.step(50); assert.equal(Z.phase, 'won'); } assert.ok(g.over); assert.equal(g.score, 23);
});

test('koordinat hazinesi: hazine bulununca parmak yerinde kalırsa yeni soruda orası kazılmaz', () => {
  const g = new Game('treasure', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 1240, y: 700 }); g.wait = 0; go(8); pose(g.treasureAt(g.treasure_.clue.at)); go(100); assert.equal(g.treasure_.phase, 'won'); go(100); h.lost = true; go(5); h.lost = false; go(120); const Q = g.treasure_; assert.equal(Q.round, 1); assert.equal(Q.phase, 'plan'); assert.equal(Q.holes.length, 0);
});

test('koordinat hazinesi: el kısa süre kaybolunca bekleme silinmez', () => {
  const g = new Game('treasure', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 1240, y: 700 }); g.wait = 0; go(8); pose(g.treasureAt({ x: 2, y: 3 })); go(38); h.lost = true; go(15); h.lost = false; go(14); assert.equal(g.treasure_.phase, 'dig');
});

test('koordinat hazinesi: yan telefonda ipucu açıkta kalır, kamerada büyük el bütün noktalara yetişir', () => {
  const w0 = globalThis.innerWidth, h0 = globalThis.innerHeight;
  try { for (const touch of [true, false]) for (const [w, h] of [[568, 320], [667, 375], [844, 390], [1280, 720], [1024, 768], [390, 844], [360, 640], [768, 1024]]) for (const mode in SANDS) {
    globalThis.innerWidth = w; globalThis.innerHeight = h; const q = 720 / Math.min(w, h), W = w * q, H = h * q, g = new Game('treasure', W, H, null, { touch, mode }), P = g.treasurePlace(), C = P.clue, m = `${mode} ${w}x${h} ${touch}`; assert.ok(P.s > g.U * .078, `${m} ${P.s / g.U}`);
    if (w > h && h < 500) { assert.ok((P.x + P.w) / q < w - 245, `${m} ızgara ${(P.x + P.w) / q}`); if (!SANDS[mode].hidden) assert.ok(C.y / q > 114, `${m} ipucu`); else assert.ok((P.chips.y - g.U * .06) / q > 114, m); if (SANDS[mode].hidden) assert.ok(P.chips.x - g.U * .27 > P.x + P.w && P.chips.x + g.U * .27 < W, `${m} puan`); }
    if (!touch) { const low = SANDS[mode].read ? g.treasureNum('x', 0).y : Math.max(...points(SANDS[mode]).map(p => g.treasureAt(p).y)); assert.ok(low < H - g.U * .39, `${m} ${(H - low) / g.U}`); }
  } } finally { if (w0 === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = w0; if (h0 === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = h0; }
});

// --- Çarpım düellosu ---
const tugger = (mode, W = 1280, H = 720) => { const g = new Game('tug', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const tapCard = (s, ok, side = 0) => { const c = s.g.tugSpots().find(c => c.side === side && (c.v === s.g.tug_.task.n) === ok); assert.ok(c); tap(s, c.x, c.y); s.step(1); };

test('çarpım düellosu: kartlar farklı, tek doğru var, sayılar tablodan', () => {
  for (const mode in TABLES) for (const T of TABLES[mode].tables) for (let i = 0, last; i < 200; i++) { const q = newTask(T, last); assert.equal(q.a * q.b, q.n); assert.ok(T.includes(q.a) || T.includes(q.b)); assert.ok(q.a >= 2 && q.b >= 2 && q.a <= 10 && q.b <= 10); if (last) assert.notEqual(q.n, last.n); for (const n of [3, 4]) { const c = newCards(q, n); assert.equal(c.length, n); assert.equal(new Set(c).size, n); assert.equal(c.filter(v => v === q.n).length, 1); assert.ok(c.every(v => v > 1)); } last = q; }
});

test('çarpım düellosu: hep önce bilen üç raundu alır', () => {
  for (const mode of ['kolay', 'zor']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = tugger(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { if (g.tug_.phase === 'ask') tapCard(s, true); else s.step(5); } assert.ok(g.over); assert.deepEqual(g.tug_.wins, [3, 0]); assert.equal(g.score, 42); }
});

test('çarpım düellosu: hiç oynanmazsa robot kazanır, oyun biter', () => {
  const s = tugger('kolay'); s.step(60 * 300); assert.ok(s.g.over); assert.deepEqual(s.g.tug_.wins, [0, 3]); assert.equal(s.g.score, 0);
});

test('çarpım düellosu: yanlış kart bekletir, bilinemeyen soru geri gelir', () => {
  const s = tugger('kolay'), { g } = s, Q = g.tug_, first = Q.task; Q.bot = 99; tapCard(s, false); assert.equal(Q.phase, 'ask'); assert.equal(g.tugSpots().length, 0); s.step(85); assert.equal(g.tugSpots().length, 3); tapCard(s, true); assert.equal(Q.p, 1); assert.equal(Q.again.length, 1); s.step(75); Q.bot = 99; tapCard(s, true); s.step(75); Q.bot = 99; if (Q.task !== first) { tapCard(s, true); s.step(75); } assert.equal(Q.task, first);
});

test('çarpım düellosu: iki kişide her kart kendi oyuncusunun, uzayan raunt biter', () => {
  const s = tugger('iki'), { g } = s, Q = g.tug_; tapCard(s, false, 0); assert.ok(g.tugSpots().every(c => c.side === 1)); tapCard(s, true, 1); assert.equal(Q.p, -1); assert.deepEqual(Q.pts, [0, 1]); s.step(75); let k = 0, n = 0; while (Q.bout === 0 && n++ < 900) { if (Q.phase === 'ask') tapCard(s, true, k++ % 2); else s.step(5); } assert.ok(k >= 10 && k <= 14, k); while (!g.over && n++ < 2000) { if (g.tug_.phase === 'ask') tapCard(s, true, 1); else s.step(5); } assert.ok(g.over); assert.equal(Q.wins[0] + Q.wins[1], 3); assert.equal(g.score, Math.max(...Q.pts));
  const z = tugger('iki'), i = z.g.tugSpots().findIndex(c => c.side === 1 && c.v === z.g.tug_.task.n); tapCard(z, false, 0); z.t.key(String(i + 1), true, z.g); z.step(1); assert.equal(z.g.tug_.won, 1);
});

test('çarpım düellosu: kamerada geçmek seçmez, durmak seçer; kaybolan el sayılmaz', () => {
  const g = new Game('tug', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) { if (g.tug_) g.tug_.bot = 99; g.update(1 / 60, [h]); } }; pose({ x: 20, y: 700 }); g.wait = 0; go(8); const Q = g.tug_, right = g.tugSpots().find(c => c.v === Q.task.n);
  for (const c of g.tugSpots()) { pose(c); go(9); } assert.deepEqual(Q.out, []); assert.equal(Q.phase, 'ask'); pose({ x: 20, y: 700 }); go(40); h.lost = true; pose(right); go(60); assert.equal(Q.phase, 'ask'); h.lost = false; go(30); assert.equal(Q.phase, 'show'); assert.equal(Q.p, 1); assert.equal(g.turned(390, 844).tug_, Q);
});

test('çarpım düellosu: soru, halat ve kartlar ekrana sığar, birbirine binmez', () => {
  for (const mode in TABLES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) {
    const g = new Game('tug', W, H, null, { touch: true, mode }), { ask: a, rope: r, cards: C } = g.tugPlace(), m = `${mode} ${W}x${H}`; assert.ok(a.y - a.h / 2 >= (W > H ? 0 : g.U * .3) && a.y + a.h / 2 < r.y - r.z * .42, `${m} soru`); assert.ok(W < H || a.x + a.w / 2 < W * .63, m); assert.ok(r.z > g.U * .16, `${m} ${r.z / g.U}`); for (const c of C) { assert.ok(c.h > g.U * .09 && c.w > g.U * .13, `${m} ${c.w / g.U} ${c.h / g.U}`); assert.ok(c.x - c.w / 2 > 0 && c.x + c.w / 2 < W && c.y - c.h / 2 > r.y + r.z * .5 && c.y + c.h / 2 < H * .89, `${m} kart`); } C.forEach((c, i) => C.forEach((d, j) => { if (j > i) assert.ok(Math.abs(c.x - d.x) >= c.w || Math.abs(c.y - d.y) >= c.h, m); }));
  }
});

test('çarpım düellosu: ipucundaki iki kolay çarpım toplanınca sonucu verir', () => {
  for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) { const S = splitTask({ a, b, n: a * b }); assert.equal(S.x + S.y, a * b); assert.equal(S.k * S.o, S.x); assert.equal(S.m * S.o, S.y); assert.equal((S.k + S.m) * S.o, a * b); assert.equal(S.first ? S.k + S.m : S.o, a); assert.ok(S.k > 0 && S.m > 0 && S.k <= 5 && S.m <= 5); }
});

test('çarpım düellosu: soru gelirken kartın üstünde duran parmak okumadan seçmez', () => {
  const g = new Game('tug', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) { if (g.tug_) g.tug_.bot = 99; g.update(1 / 60, [h]); } }, c = g.tugPlace().cards[1]; pose(c); g.wait = 0; go(60); const Q = g.tug_; assert.equal(Q.phase, 'ask'); assert.deepEqual(Q.out, []);
  pose({ x: 20, y: 700 }); go(20); pose(c); go(40); assert.ok(Q.phase === 'show' || Q.out.length === 1);   // çekilip geri gelince hemen seçer
});

test('çarpım düellosu: el kısa süre kaybolunca bekleme silinmez', () => {
  const g = new Game('tug', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) { if (g.tug_) g.tug_.bot = 99; g.update(1 / 60, [h]); } }; pose({ x: 20, y: 700 }); g.wait = 0; go(8); const Q = g.tug_; pose(g.tugSpots().find(c => c.v === Q.task.n)); go(20); h.lost = true; go(12); h.lost = false; go(12); assert.equal(Q.phase, 'show');
});

test('çarpım düellosu: yanlışta robot bekler, sakin sürümde yalnızca ikinci yanlışta çeker', () => {
  const s = tugger('kolay'), Q = s.g.tug_; Q.slip = false; Q.bot = .2; tapCard(s, false); assert.equal(Q.wrong, 1); s.step(200); assert.equal(Q.phase, 'ask'); s.step(120); assert.equal(Q.won, 1); assert.ok(Q.learn);
  const z = tugger('sakin'), q = z.g.tug_; z.step(60 * 60); assert.equal(q.phase, 'ask'); assert.equal(q.p, 0); tapCard(z, false); assert.equal(q.p, 0); z.step(85); tapCard(z, false); assert.equal(q.p, -1); assert.ok(q.learn); z.step(60 * LEARN - 10); assert.equal(q.phase, 'show'); z.step(20); assert.equal(q.phase, 'ask');
  let n = 0; while (!z.g.over && n++ < 900) { if (q.phase === 'ask') tapCard(z, true); else z.step(5); } assert.ok(z.g.over); assert.deepEqual(q.wins, [3, 0]);
});

test('çarpım düellosu: yakında sorulan sonuç hemen yeniden sorulmaz', () => {
  for (const mode of ['kolay', 'zor', 'sakin']) { const s = tugger(mode), Q = s.g.tug_, seen = []; let n = 0; while (!s.g.over && n++ < 900) { if (Q.phase === 'ask') { assert.ok(!seen.slice(-4).includes(Q.task.n), `${mode} ${seen} ${Q.task.n}`); seen.push(Q.task.n); tapCard(s, true); } else s.step(5); } assert.equal(seen.length, 12); }
});

test('çarpım düellosu: küçük telefonda soru düğmelerin, kartlar kayıt düğmesinin altında kalmaz', () => {
  const w0 = globalThis.innerWidth, h0 = globalThis.innerHeight;
  try { for (const [w, h] of [[568, 320], [667, 375], [844, 390], [932, 430]]) for (const mode in TABLES) { globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = H * w / h, k = w / W, g = new Game('tug', W, H, null, { touch: true, mode }), { ask: a, rope: r, cards: C } = g.tugPlace(), m = `${mode} ${w}x${h}`; assert.ok((a.x + a.w / 2) * k < w - 245, `${m} soru ${(a.x + a.w / 2) * k}`); assert.ok((r.y - r.z / 2) * k >= 112, `${m} robot ${(r.y - r.z / 2) * k}`); for (const c of C) assert.ok((c.y + c.h / 2) * k < h - 72 || (c.x + c.w / 2) * k < w - 74, `${m} kart ${(c.y + c.h / 2) * k}`); assert.ok(C[0].h * k > 50, m); assert.ok(a.x - a.w / 2 > W * .1, m); } }
  finally { if (w0 === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = w0; if (h0 === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = h0; }
});

test('çarpım düellosu: kamerada büyük görünen el bütün kartlara yetişir, bir şey üst üste binmez', () => {
  const w0 = globalThis.innerWidth, h0 = globalThis.innerHeight;
  try { for (const [w, h] of [[1280, 720], [1024, 768], [667, 375], [568, 320], [390, 844], [360, 640], [768, 1024]]) for (const mode in TABLES) { globalThis.innerWidth = w; globalThis.innerHeight = h; const q = 720 / Math.min(w, h), W = w * q, H = h * q, g = new Game('tug', W, H, null, { mode }), { ask: a, rope: r, cards: C } = g.tugPlace(), m = `${mode} ${w}x${h}`; for (const c of C) { assert.ok(c.y < H - g.U * .34, `${m} ${c.y / H}`); assert.ok(c.y - c.h / 2 > a.y + a.h * .9, m); assert.ok(Math.abs(c.y - r.y) > c.h / 2 + r.z * .42, `${m} halat`); } assert.ok(r.y + r.z * .5 < H, m); } }
  finally { if (w0 === undefined) delete globalThis.innerWidth; else globalThis.innerWidth = w0; if (h0 === undefined) delete globalThis.innerHeight; else globalThis.innerHeight = h0; }
});

// --- Işık ve ayna ---
const mirrorer = (mode, W = 1280, H = 720) => { const g = new Game('prism', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const turnMirror = (s, i) => { const c = s.g.prismAt(s.g.prism_.level.mirrors[i]); tap(s, c.x, c.y); s.step(1); };

test('ışık ve ayna: ışık düz gider, aynada döner, kayada durur, camda bölünür', () => {
  for (const w of [0, 1]) for (let d = 0; d < 4; d++) { const b = bounce(d, w); assert.equal((b - d + 4) % 2, 1); assert.equal(bounce((b + 2) % 4, w), (d + 2) % 4); }
  const L = { lamps: [{ x: -1, y: 2, d: 1 }], mirrors: [{ x: 3, y: 2 }], rocks: [], gems: [{ x: 3, y: 0, c: 0 }] }; assert.ok(lightsUp(L, [0])); assert.ok(!lightsUp(L, [1])); L.rocks = [{ x: 3, y: 1 }]; assert.ok(!lightsUp(L, [0])); L.rocks = []; L.gems.push({ x: 5, y: 2, c: 0 }); assert.ok(!lightsUp(L, [0])); L.mirrors[0].glass = true; assert.ok(lightsUp(L, [0])); L.gems[1].c = 1; assert.ok(!lightsUp(L, [0]));
  const loop = { lamps: [{ x: -1, y: 1, d: 1 }], mirrors: [{ x: 1, y: 1, glass: true }, { x: 3, y: 1 }, { x: 3, y: 3 }, { x: 1, y: 3 }], rocks: [], gems: [] }; for (let i = 0; i < 16; i++) assert.ok(traceLight(loop, [0, 1, 2, 3].map(k => i >> k & 1)).segs.length < 40);
});

test('ışık ve ayna: her harita çözülür, söylenen sayıda çevirme gerekir', () => {
  for (const mode in MIRRORS) for (const m of MIRRORS[mode].maps) for (let i = 0; i < 25; i++) { const L = newCave(m, MIRRORS[mode].lights), A = mirrorAnswers(L), all = [...L.mirrors, ...L.rocks, ...L.gems].map(o => o.x + ',' + o.y); assert.equal(new Set(all).size, all.length); assert.ok(!lightsUp(L, L.start)); assert.equal(Math.min(...A.map(a => a.filter((v, k) => v !== L.start[k]).length)), m[1]); assert.equal(L.gems.length, (MIRRORS[mode].lights || 1) + (m[3] || 0)); if (mode === 'iki') assert.equal(new Set(L.gems.map(g => g.c)).size, 2); }
});

test('ışık ve ayna: en az çevirmeyle oynayan tam puan alır', () => {
  for (const mode in MIRRORS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = mirrorer(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.prism_; if (Q.phase === 'plan') { const w = nearest(Q.level.answers, Q.ways); turnMirror(s, w.findIndex((v, i) => v !== Q.ways[i])); } else s.step(5); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('ışık ve ayna: fazla çevirme yıldız götürür, takılana ipucu gelir', () => {
  const s = mirrorer('kolay'), { g } = s, Q = g.prism_; assert.equal(g.prismStars(), 3); assert.equal(g.prismHint(), -1); Q.flips = Q.level.par + 1; assert.equal(g.prismStars(), 2); Q.flips = Q.level.par + 3; assert.equal(g.prismStars(), 1); assert.equal(g.prismHint(), -1); Q.flips = Q.level.par + 4; const h = g.prismHint(); assert.ok(h >= 0); assert.notEqual(nearest(Q.level.answers, Q.ways)[h], Q.ways[h]); Q.flips = 0; Q.idle = 31; assert.ok(g.prismHint() >= 0);
});

test('ışık ve ayna: kamerada geçmek çevirmez, durmak bir kez çevirir; kaybolan el sayılmaz', () => {
  const g = new Game('prism', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 1200, y: 700 }; pose(away); g.wait = 0; go(8); const Q = g.prism_, L = Q.level, i = L.mirrors.findIndex((_, k) => !lightsUp(L, Q.ways.map((v, j) => j === k ? 1 - v : v)));
  for (const b of g.prismSpots()) { pose(b); go(8); } assert.equal(Q.flips, 0); pose(away); go(40); h.lost = true; pose(g.prismAt(L.mirrors[i])); go(60); assert.equal(Q.flips, 0); h.lost = false; go(40); assert.equal(Q.flips, 1); go(150); assert.equal(Q.flips, 1); assert.equal(g.turned(390, 844).prism_, Q);
});

test('ışık ve ayna: tahta ve fenerler ekrana sığar, aynalar seçilecek kadar büyük', () => {
  for (const mode in MIRRORS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) { const g = new Game('prism', W, H, null, { touch: true, mode }), P = g.prismPlace(), m = `${mode} ${W}x${H}`; assert.ok(P.s > g.U * .115, `${m} ${P.s / g.U}`); assert.ok(P.x - P.s * .95 >= 0 && P.x + P.s * 6.95 <= (W > H ? W * .77 : W), m); assert.ok(P.y > (W > H ? H * .16 : P.stars.y + P.stars.r) && P.y + P.s * 5 < H * .88, `${m} ${P.y}`); }
});

// --- Dişli çarklar ---
const gearer = (mode, W = 1280, H = 720) => { const g = new Game('gears', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const peg = (s, c) => { const p = s.g.gearsAt(c); tap(s, p.x, p.y); s.step(1); };

test('dişli çarklar: komşular ters döner, üç dişli birbirine değerse sıkışır', () => {
  for (let a = 0; a < 25; a++) { assert.ok(GEAR_NEAR[a].length >= 2 && GEAR_NEAR[a].length <= 6); for (const b of GEAR_NEAR[a]) assert.ok(GEAR_NEAR[b].includes(a)); }
  const L = { motor: 0, goals: [{ c: 3, dir: -1 }], pegs: [1, 2, 5, 6] }; let M = gearMachine(L, [1, 2]); assert.deepEqual([0, 1, 2, 3].map(c => M.sign.get(c)), [1, -1, 1, -1]); assert.ok(gearsWork(L, [1, 2])); assert.ok(!gearsWork(L, [1])); L.goals[0].dir = 1; assert.ok(!gearsWork(L, [1, 2]));
  M = gearMachine(L, [1, 5]); assert.ok(M.jam); assert.ok(M.clash.size >= 2); assert.ok(!gearMachine(L, [1, 7]).sign.has(20));
});

test('dişli çarklar: her makine çözülür, söylenen sayıda dişli yeter ve daha azı yetmez', () => {
  for (const mode in GEARS) for (const m of GEARS[mode].maps) for (let i = 0; i < 12; i++) { const L = newMachine(m, GEARS[mode]), all = [L.motor, ...L.goals.map(g => g.c), ...L.pegs]; assert.equal(new Set(all).size, all.length); assert.equal(all.length, 25 - m[1]); assert.equal(L.goals.length, GEARS[mode].goals || 1); assert.ok(!gearsWork(L, [])); for (const a of L.answers) { assert.equal(a.length, m[0]); assert.ok(a.every(c => L.pegs.includes(c))); assert.ok(gearsWork(L, a)); } assert.equal(gearAnswers(L, m[0] - 1).length, 0); if (mode === 'iki') assert.ok(L.goals[0].c % 5 < 2 && L.goals[1].c % 5 > 2); }
});

test('dişli çarklar: en az dişliyle kuran tam puan alır', () => {
  for (const mode in GEARS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = gearer(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.gears_; if (Q.phase === 'plan') peg(s, Q.level.answers[0].find(c => !Q.placed.includes(c))); else s.step(5); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('dişli çarklar: dişli takılır ve çıkar, fazlası yıldız götürür, takılana ipucu gelir', () => {
  const s = gearer('zor'), { g } = s, Q = g.gears_, c = Q.level.answers[0][0]; peg(s, c); assert.deepEqual(Q.placed, [c]); s.step(20); peg(s, c); assert.deepEqual(Q.placed, []); assert.equal(g.gearsHint(), -1); Q.idle = 31; assert.ok(Q.level.answers.some(a => a.includes(g.gearsHint())));
  const bad = Q.level.pegs.find(p => !Q.level.answers.some(a => a.includes(p))); Q.placed = [bad]; assert.equal(g.gearsHint(), bad); Q.placed = Q.level.pegs.slice(0, Q.level.par + 1); assert.equal(g.gearsStars(), 2); Q.placed = Q.level.pegs.slice(0, Q.level.par + 3); assert.equal(g.gearsStars(), 1);
});

test('dişli çarklar: kamerada geçmek takmaz, durmak bir kez takar; kaybolan el sayılmaz', () => {
  const g = new Game('gears', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 1200, y: 700 }; pose(away); g.wait = 0; go(8); const Q = g.gears_, c = Q.level.pegs[0];
  for (const b of g.gearsSpots()) { pose(b); go(8); } assert.equal(Q.moves, 0); pose(away); go(40); h.lost = true; pose(g.gearsAt(c)); go(60); assert.equal(Q.moves, 0); h.lost = false; go(40); assert.deepEqual(Q.placed, [c]); go(150); assert.equal(Q.moves, 1); assert.equal(g.turned(390, 844).gears_, Q);
});

test('dişli çarklar: makine ekrana sığar, delikler seçilecek kadar büyük', () => {
  for (const mode in GEARS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) { const g = new Game('gears', W, H, null, { touch: true, mode }), P = g.gearsPlace(), m = `${mode} ${W}x${H}`; assert.ok(P.s > g.U * .13, `${m} ${P.s / g.U}`); assert.ok(P.x >= 0 && P.x + P.w <= (W > H ? W * .77 : W), m); assert.ok(P.y > (W > H ? H * .16 : P.stars.y + P.stars.r) && P.y + P.h < H * .88, `${m} ${P.y}`); for (let c = 0; c < 25; c++) { const p = g.gearsAt(c); assert.ok(p.x - P.s * .54 > P.x && p.x + P.s * .54 < P.x + P.w && p.y - P.s * .54 > P.y && p.y + P.s * .54 < P.y + P.h, m + c); } }
});

// --- Atom kur ---
const atomer = (mode, W = 1280, H = 720) => { const g = new Game('atom', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const particle = (s, id) => { const b = s.g.atomSpots().find(b => b.id === id); tap(s, b.x, b.y); s.step(1); };

test('atom kur: parçacık sayıları, yük yazısı ve kabuklar doğru', () => {
  assert.deepEqual(atomNeed([6, 12]), { p: 6, n: 6, e: 6 }); assert.deepEqual(atomNeed([11, 23, 1]), { p: 11, n: 12, e: 10 }); assert.deepEqual(atomNeed([8, 16, -2]), { p: 8, n: 8, e: 10 }); assert.deepEqual([1, 2, -1, -3, 0].map(chargeText), ['⁺', '²⁺', '⁻', '³⁻', '']); assert.deepEqual([0, 1, 2, 9, 10].map(i => shellOf(i).s), [0, 0, 1, 1, 2]);
  for (const mode in ATOM_RULES) for (const list of ATOM_RULES[mode]) for (const a of list) { const n = atomNeed(a); for (const k of ['p', 'n', 'e']) assert.ok(n[k] >= 0 && n[k] <= ATOM_MOST[k]); assert.equal(!!a[2], mode === 'iyon'); if (mode === 'iyon') assert.ok([0, 2, 10].includes(n.e)); assert.ok(ATOM_SYMBOLS[a[0] - 1]); }
});

test('atom kur: geri almadan kuran tam puan alır, bütün ekranlarda oynanır', () => {
  for (const mode in ATOM_RULES) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = atomer(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.atom_, k = ['e', 'n', 'p'].find(k => Q.have[k] < Q.want[k]); if (Q.phase === 'plan') particle(s, k + '+'); else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 18, mode); }
});

test('atom kur: eksi geri alır ve yıldız götürür, takılana ipucu gelir', () => {
  const s = atomer('zor'), { g } = s, Q = g.atom_; particle(s, 'p-'); assert.equal(Q.back, 0); particle(s, 'p+'); assert.equal(Q.have.p, 1); assert.equal(g.atomStars(), 3); particle(s, 'p-'); assert.equal(Q.have.p, 0); assert.equal(g.atomStars(), 2); Q.back = 3; assert.equal(g.atomStars(), 1); assert.equal(g.atomHint(), null); Q.idle = 21; assert.equal(g.atomHint(), 'p+'); Q.have.p = Q.want.p + 1; assert.equal(g.atomHint(), 'p-'); Q.have = { ...Q.want, e: Q.want.e - 1 }; assert.equal(g.atomHint(), 'e+');
});

test('atom kur: kamerada geçmek eklemez, durdukça eklenir; kaybolan el sayılmaz, kolayda sayı dolunca durur', () => {
  const g = new Game('atom', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 640, y: 40 }; pose(away); g.wait = 0; go(5); g.atom_.k = 3; g.atomDeal(); const Q = g.atom_, at = id => g.atomSpots().find(b => b.id === id);
  for (const b of g.atomSpots()) { pose(b); go(8); } assert.deepEqual(Q.have, { p: 0, n: 0, e: 0 }); pose(away); go(5); h.lost = true; pose(at('p+')); go(60); assert.equal(Q.have.p, 0); h.lost = false; go(40); assert.equal(Q.have.p, 1); go(32); assert.equal(Q.have.p, 2); go(400); assert.equal(Q.have.p, Q.want.p); pose(away); go(3); pose(at('p+')); go(60); assert.ok(Q.have.p >= Q.want.p); assert.equal(g.turned(390, 844).atom_, Q);
});

test('atom kur: atom, kart ve düğmeler ekrana sığar, birbirine binmez', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('atom', W, H, null, { touch: true, mode: 'kolay' }); g.wait = 0; g.update(1 / 60, []); const P = g.atomPlace(), m = `${W}x${H}`, B = P.rows; assert.ok(P.R > g.U * .19, `${m} ${P.R / g.U}`); assert.ok(P.x - P.R >= 0 && P.y - P.R >= 0 && P.y + P.R < H * .88, m); if (W > H) assert.ok(P.x - P.R > P.card.x + P.card.s / 2 && P.x + P.R < B[0].x - B[0].w / 2 && B[0].y - B[0].h / 2 > H * .29 && P.card.x - P.card.s / 2 > 0, m); else assert.ok(P.y - P.R > P.card.y + P.card.s / 2, m);
    for (const b of B) assert.ok(b.x - b.w / 2 > 0 && b.x + b.w / 2 < W && b.y + b.h / 2 < H * .86, m); const S = g.atomSpots(); for (const a of S) { assert.ok(a.r > g.U * .035, `${m} ${a.id} ${a.r / g.U}`); for (const b of S) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 1.05, `${m} ${a.id} ${b.id}`); } }
});

// --- pH renkleri ---
const sorter = (mode, W = 1280, H = 720) => { const g = new Game('acid', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const pickTube = (s, i) => { const b = s.g.acidSpots().find(b => b.id === i); tap(s, b.x, b.y); s.step(1); };
const swapStep = Q => { const want = [...Q.ph].sort((a, b) => a - b), i = Q.ph.findIndex((v, k) => v !== want[k]); return [i, Q.ph.indexOf(want[i])]; };

test('pH renkleri: en az yer değiştirme sayısı doğru, sıvılar artan pH sırasında', () => {
  assert.equal(fewestSwaps([1, 2, 3]), 0); assert.equal(fewestSwaps([2, 1, 3]), 1); assert.equal(fewestSwaps([2, 3, 1]), 2); assert.equal(fewestSwaps([4, 3, 2, 1]), 2); assert.ok(inOrder(LIQUIDS)); assert.equal(LIQUIDS[7], 7); assert.notEqual(tone(1), tone(13));
  for (const mode in ACIDS) for (const m of ACIDS[mode].maps) for (let i = 0; i < 40; i++) { const { ph, par } = newShelf(m, ACIDS[mode]), s = [...ph].sort((a, b) => a - b); assert.equal(ph.length, m[0]); assert.ok(!inOrder(ph)); assert.equal(par, fewestSwaps(ph)); s.forEach((v, k) => k && assert.ok(v - s[k - 1] >= m[1] - 1e-9)); if (mode === 'zor') assert.ok(ph.every(v => LIQUIDS.includes(v))); else assert.ok(ph.every(v => v >= 1 && v <= 13)); }
});

test('pH renkleri: en az değiştirmeyle sıralayan tam puan alır', () => {
  for (const mode in ACIDS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = sorter(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.acid_; if (Q.phase === 'plan') { const [i, j] = swapStep(Q); pickTube(s, i); assert.equal(Q.pick, i); pickTube(s, j); } else s.step(8); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('pH renkleri: aynı tüp seçimi bırakır, damla renkleri açar ve yıldız götürür, takılana ipucu gelir', () => {
  const s = sorter('zor'), { g } = s, Q = g.acid_; assert.equal(Q.open, false); pickTube(s, 1); pickTube(s, 1); assert.equal(Q.pick, null); assert.equal(Q.swaps, 0); assert.equal(g.acidStars(), 3); pickTube(s, 'drop'); assert.ok(Q.open); assert.equal(g.acidStars(), 2); assert.ok(!g.acidSpots().some(b => b.id === 'drop')); assert.deepEqual(g.acidHint(), []); Q.idle = 26; assert.deepEqual(g.acidHint(), swapStep(Q)); Q.swaps = Q.par + 5; assert.equal(g.acidStars(), 1); assert.ok(sorter('kolay').g.acid_.open);
});

test('pH renkleri: kamerada geçmek seçmez, durmak bir kez seçer; kaybolan el sayılmaz', () => {
  const g = new Game('acid', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 900, y: 60 }; pose(away); g.wait = 0; go(5); const Q = g.acid_, S = g.acidSpots();
  for (const b of S) { pose(b); go(8); } assert.equal(Q.pick, null); assert.equal(Q.open, false); pose(away); go(40); h.lost = true; pose(S[0]); go(60); assert.equal(Q.pick, null); h.lost = false; go(40); assert.equal(Q.pick, 0); go(150); assert.equal(Q.pick, 0); assert.equal(Q.swaps, 0); pose(S[1]); go(40); assert.equal(Q.swaps, 1); assert.equal(g.turned(390, 844).acid_, Q);
});

test('pH renkleri: tüpler ekrana sığar, birbirine ve düğmelere binmez', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const n of [3, 5, 7]) { const g = new Game('acid', W, H, null, { touch: true, mode: 'zor' }); g.wait = 0; g.update(1 / 60, []); Object.assign(g.acid_, { ph: LIQUIDS.slice(0, n), slide: Array(n).fill(0) }); const P = g.acidPlace(), S = g.acidSpots(), m = `${W}x${H} ${n}`; assert.equal(S.length, n + 1); for (const a of S) { assert.ok(a.x - a.w / 2 >= 0 && a.x + a.w / 2 <= W && a.y - a.h / 2 > 0 && a.y + a.h / 2 < H * .88, `${m} ${a.id}`); assert.ok(Math.min(a.w, a.h) > g.U * .083, `${m} ${a.id} ${Math.min(a.w, a.h) / g.U}`); for (const b of S) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2, `${m} ${a.id} ${b.id}`); } if (W > H) assert.ok(S[0].y - S[0].h / 2 > H * .3, m); else assert.ok(P.bar.x + P.bar.w < S[0].x - S[0].w / 2, m); }
});

// --- Karışımı ayır ---
const splitter = (mode, W = 1280, H = 720) => { const g = new Game('split', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const useTool = (s, id) => { const b = s.g.splitSpots().find(b => b.id === id); tap(s, b.x, b.y); s.step(1); };

test('karışımı ayır: araçlar gerçek yöntemler gibi davranır', () => {
  assert.equal(splitAct('magnet', ['iron', 'sand']).out, 'iron'); assert.equal(splitAct('magnet', ['sand', 'salt']), null); assert.equal(splitAct('sieve', ['pebble', 'sand', 'water']).out, 'pebble'); assert.equal(splitAct('paper', ['sand', 'salt', 'water']).out, 'sand'); assert.equal(splitAct('paper', ['salt', 'water']), null); assert.equal(splitAct('paper', ['sand', 'iron', 'water']), null); assert.equal(splitAct('paper', ['sand', 'salt']), null); assert.equal(splitAct('heat', ['salt', 'water']).out, 'water'); assert.equal(splitAct('heat', ['oil', 'water']), null); assert.equal(splitAct('funnel', ['oil', 'water', 'salt']).out, 'oil'); assert.equal(splitAct('funnel', ['oil', 'water', 'sand']), null); assert.deepEqual(splitAct('pour', ['sand', 'salt']), { out: null, rest: ['sand', 'salt', 'water'] }); assert.equal(splitAct('pour', ['salt', 'water']), null);
  assert.equal(splitSteps(['sand', 'salt'], 6), 3); assert.equal(splitSteps(['sand', 'salt'], 5), Infinity); assert.ok(!splitHelps('heat', ['sand', 'salt', 'water'], 5)); assert.ok(splitHelps('paper', ['sand', 'salt', 'water'], 5));
});

test('karışımı ayır: her karışım çözülür, kolay sürüm tek adımdır', () => {
  for (const mode in SPLITS) { const R = SPLITS[mode]; assert.equal(R.maps.length, 8); for (const l of R.maps) for (const s of l) { const n = splitSteps(s, R.tools); assert.ok(s.every(k => STUFF.includes(k)) && n >= 1 && n < 9, s.join()); if (mode === 'kolay') assert.equal(n, 1); assert.ok(TOOLS.slice(0, R.tools).some(t => splitHelps(t, s, R.tools)) && TOOLS.slice(0, R.tools).some(t => !splitHelps(t, s, R.tools))); } }
});

test('karışımı ayır: yanlışsız oynayan tam puan alır, her madde kavanoza girer', () => {
  for (const mode in SPLITS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = splitter(mode, W, H), { g } = s, n = SPLITS[mode].tools; let k = 0; while (!g.over && k++ < 900) { const Q = g.split_; if (Q.phase === 'plan') useTool(s, TOOLS.slice(0, n).filter(t => splitHelps(t, Q.mix, n)).at(-1)); else s.step(8); if (Q.phase === 'won') assert.deepEqual([...Q.jars].sort(), [...Q.all].sort()); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('karışımı ayır: yanlış araç yıldız götürür, karışım bozulmaz, ipucu gelir', () => {
  const s = splitter('zor'), { g } = s, Q = g.split_; assert.deepEqual(Q.mix.length, 2); useTool(s, 'magnet'); assert.equal(Q.wrong, 1); assert.equal(Q.phase, 'plan'); assert.equal(Q.mix.length, 2); assert.equal(g.splitStars(), 2); assert.equal(g.splitHint(), null); s.step(20); useTool(s, 'paper'); assert.equal(g.splitHint(), 'funnel'); s.step(20); useTool(s, 'sieve'); assert.equal(g.splitStars(), 1); const f = splitter('zor').g; f.split_.idle = 21; assert.equal(f.splitHint(), 'funnel');
});

test('karışımı ayır: kamerada geçmek çalıştırmaz, durmak bir kez çalıştırır; kaybolan el sayılmaz', () => {
  const g = new Game('split', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 640, y: 500 }; pose(away); g.wait = 0; go(5); const Q = g.split_, S = g.splitSpots();
  for (const b of S) { pose(b); go(8); } assert.equal(Q.wrong, 0); assert.equal(Q.phase, 'plan'); pose(away); go(40); h.lost = true; pose(S[0]); go(60); assert.equal(Q.wrong, 0); h.lost = false; go(45); assert.equal(Q.wrong, 1); go(200); assert.equal(Q.wrong, 1); assert.equal(g.turned(390, 844).split_, Q);
});

test('karışımı ayır: kap, liste, kavanozlar ve araçlar birbirine binmez', () => {
  for (const mode in SPLITS) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('split', W, H, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const P = g.splitPlace(), S = g.splitSpots(), m = `${mode} ${W}x${H}`, L = P.list, pot = P.pot; assert.equal(S.length, SPLITS[mode].tools); assert.ok(pot.x - pot.w * .54 > L.x + L.w && pot.x + pot.w * .54 <= (W > H ? P.jars.x : W), `${m} kap`); assert.ok(pot.h > g.U * .26, `${m} ${pot.h / g.U}`); assert.ok(L.y + L.h * (mode === 'kolay' ? 3 : 5) < (W > H ? S[0].y - S[0].h / 2 : P.jars.y - P.jars.s / 2), `${m} liste`); if (W > H) assert.ok(P.jars.y - P.jars.s / 2 > H * .29, m); assert.ok(P.jars.y + P.jars.s / 2 < S[0].y - S[0].h / 2 && pot.y + pot.h / 2 < (W > H ? S[0].y - S[0].h / 2 : P.jars.y - P.jars.s / 2), `${m} kavanoz`);
    for (const a of S) { assert.ok(a.x - a.w / 2 >= 0 && a.x + a.w / 2 <= W && a.y + a.h / 2 < H * .88, `${m} ${a.id}`); assert.ok(Math.min(a.w, a.h) > g.U * .13, `${m} ${a.id}`); for (const b of S) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2, m); } }
});
test('karışımı ayır: kamerada araçlar elin yetiştiği yerdedir, hiçbir şey binmez', () => {
  for (const mode of [...Object.keys(SPLITS), 'tahmin']) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [720, 960]]) for (const small of [0, 1]) {
    globalThis.innerWidth = small ? W / 2 : W; globalThis.innerHeight = small ? H / 2 : H; try {
      for (const touch of [true, false]) { const g = new Game('split', W, H, null, { touch, mode }); g.wait = 0; g.split(0, []); if (mode === 'tahmin') { g.split_.ask = ['sand', 'pebble', 'salt', 'water']; } const P = g.splitPlace(), { pot, jars: J, text: E, list: L } = P, S = g.splitSpots(), m = `${mode} ${W}x${H} ${small} ${touch}`, box = b => [b.x - b.w / 2, b.y - b.h / 2, b.x + b.w / 2, b.y + b.h / 2], B = [...S.map(box), box({ ...pot, w: pot.w * 1.08 }), box(E), [L.x, L.y, L.x + L.w, L.y + L.h * (mode === 'kolay' ? 3 : 5)], [J.x, J.y - J.s / 2, J.x + J.w, J.y + J.s / 2]];
        if (!touch) for (const b of S) assert.ok(b.y < H - g.U * .4, `${m} ${b.id} ${b.y}`); assert.ok(pot.h > g.U * .17, `${m} kap ${pot.h / g.U}`);
        B.forEach((a, i) => { assert.ok(a[0] >= 0 && a[1] >= 0 && a[2] <= W && a[3] <= H, `${m} ${i} ${a.map(Math.round)}`); B.slice(i + 1).forEach((b, k) => assert.ok(a[2] <= b[0] + 1 || b[2] <= a[0] + 1 || a[3] <= b[1] + 1 || b[3] <= a[1] + 1, `${m} ${i} ${i + k + 1} ${a.map(Math.round)} / ${b.map(Math.round)}`)); }); }
    } finally { delete globalThis.innerWidth; delete globalThis.innerHeight; } }
});
test('karışımı ayır: her araç için neden yazar', () => {
  assert.equal(splitWhy('paper', ['salt', 'water']), 'melted'); assert.equal(splitWhy('paper', ['sand', 'salt']), 'dry'); assert.equal(splitWhy('paper', ['iron', 'sand', 'water']), 'twoSolids'); assert.equal(splitWhy('paper', ['oil', 'salt', 'water']), 'oily'); assert.equal(splitWhy('heat', ['sand', 'salt', 'water'], false), 'back'); assert.equal(splitWhy('heat', ['oil', 'water']), 'hotOil'); assert.equal(splitWhy('funnel', ['oil', 'water', 'sand']), 'clog'); assert.equal(splitWhy('funnel', ['sand', 'water']), 'noOil'); assert.equal(splitWhy('pour', ['salt', 'water']), 'wet');
  const s = splitter('kolay'), { g } = s; Object.assign(g.split_, { mix: ['salt', 'water'], all: ['salt', 'water'] }); assert.match(g.splitWord(), /hangi araç/); useTool(s, 'paper'); assert.match(g.splitWord(), /^Tuz kaybolmadı/); s.step(20); useTool(s, 'heat'); assert.match(g.splitWord(), /^Su buhar/);
  for (const mode in SPLITS) for (const l of SPLITS[mode].maps) for (const m of l) { const seen = new Set(), go = S => { const key = [...S].sort().join(); if (S.length < 2 || seen.has(key)) return; seen.add(key); for (const t of TOOLS.slice(0, SPLITS[mode].tools)) { const ok = splitHelps(t, S, SPLITS[mode].tools), w = splitWhy(t, S, ok); assert.equal(TOOLS.includes(w), ok); if (w === 'noSalt') assert.ok(!S.includes('salt'), key); if (w === 'noIron') assert.ok(!S.includes('iron'), key); if (w === 'noPebble') assert.ok(!S.includes('pebble'), key); if (w === 'twoSolids') assert.ok(['iron', 'sand', 'pebble'].filter(k => S.includes(k)).length > 1, key); if (w === 'back') assert.ok(S.length > 2, key); if (w === 'pour') assert.ok(S.includes('salt'), key); if (ok) go(splitAct(t, S).rest); } }; go(m); }
});
test('karışımı ayır: ipucu her adımda yeniden iki yanlış bekler', () => {
  const s = splitter('zor'), { g } = s, Q = g.split_; Object.assign(Q, { mix: ['sand', 'salt', 'water'], all: ['sand', 'salt', 'water'] }); useTool(s, 'magnet'); s.step(20); useTool(s, 'sieve'); assert.equal(g.splitHint(), 'paper'); s.step(20); useTool(s, 'paper'); s.step(100); assert.equal(Q.phase, 'plan'); assert.equal(g.splitHint(), null); assert.equal(g.splitStars(), 1);
});
test('karışımı ayır: "Ne çıkar?" soruları kurallarla aynı, üçünde hiçbir şey çıkmaz', () => {
  for (let i = 0; i < 40; i++) { const l = splitList(); assert.equal(l.length, 10); assert.equal(l.filter(a => !splitAct(a.tool, a.S)).length, 3); assert.ok(l.slice(0, 2).every(a => splitAct(a.tool, a.S)?.out)); l.forEach((a, k) => { if (k) assert.notEqual(a.tool, l[k - 1].tool); }); for (const t in SPLITASKS) assert.equal(l.filter(a => a.tool === t).length, 2); }
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = splitter('tahmin', W, H), { g } = s; for (let k = 0; k < 10; k++) { const Q = g.split_; assert.equal(Q.k, k); assert.match(g.splitWord(), /neyi ayırır/); useTool(s, Q.answer); assert.equal(g.score, k * 2 + 2); assert.notEqual(Q.why, null); s.step(340); } assert.ok(g.over); assert.equal(g.score, 20); }
  const s = splitter('tahmin'), { g } = s, Q = g.split_; useTool(s, Q.ask.find(k => k !== Q.answer)); assert.equal(g.score, 0); assert.equal(g.splitSpots().length, 0); s.step(100); assert.deepEqual(Q.jars, [Q.answer]);
});
test('karışımı ayır: kartın üstünde kalan parmak yeni soruyu cevaplamaz', () => {
  for (const mode of ['tahmin', 'kolay']) { const g = new Game('split', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 500 }); g.wait = 0; go(3); const Q = g.split_, S = g.splitSpots(); if (mode === 'tahmin') pose(S[0]); else pose(S.find(b => splitHelps(b.id, Q.mix, 4))); go(50); assert.notEqual(Q.phase, 'plan'); go(330); if (g.split_ === Q) go(60); const N = g.split_; assert.notEqual(N, Q, mode); pose(g.splitSpots()[0]); N.lock = null; go(120); assert.equal(N.phase, 'plan'); assert.equal(N.wrong, 0); pose({ x: 640, y: 500 }); go(5); pose(g.splitSpots()[0]); go(50); assert.ok(N.phase !== 'plan' || N.wrong === 1, mode); }
});

// --- Ritmi tekrarla ---
const drummer = (mode, W = 1280, H = 720) => { const g = new Game('echo', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
// Sırası gelen vuruşları istenen anda çalar. warp: kalıptaki sekizliği çalınan zamana çevirir.
const playEcho = (s, warp = a => a) => { const { g } = s, Q = g.echo_; let k = 0; while (Q.phase === 'show' && k++ < 900) s.step(); s.step(5); const from = Q.t; for (const n of [...Q.notes]) { while (Q.t < from + warp(n.at) * g.echoLen() - 1e-6) s.step(); const p = g.echoSpots()[n.d]; s.t.press(1, p.x, p.y); s.t.release(1); s.step(); if (Q.phase !== 'turn') break; } };

test('ritmi tekrarla: kalıplar birden çok davul kullanır ve giderek uzar', () => {
  for (const mode in ECHOES) { const R = ECHOES[mode]; assert.equal(R.maps.length, 8); if (R.free) continue; const size = m => Math.max(...m.map(b => [...b].filter(c => c === 'x').length)); assert.ok(size(R.maps[7]) > size(R.maps[0]), mode);
    for (const m of R.maps) for (const b of m) { assert.match(b, /^x[x-]*x$/); const l = echoDeal(b, R.pads.map((_, i) => i)); assert.ok(l.length >= (R.calm ? 2 : 3) && l[0].at === 0 && new Set(l.map(n => n.d)).size > 1); assert.ok(l.every((n, i) => !i || n.at > l[i - 1].at)); if (mode === 'kolay') assert.ok(!b.includes('xx')); } }
});

test('ritmi tekrarla: kayma ölçüsü hızdan ve gecikmeden etkilenmez, yanlış aralığı bulur', () => {
  const w = [0, 2, 3, 6]; for (const f of [a => a, a => a + 5, a => a * 1.2 + 1, a => a * .85]) assert.ok(drift(w, w.map(f)).every(v => Math.abs(v) < 1e-9)); assert.ok(drift(w, [0, 1, 3, 6]).some(v => Math.abs(v) > .6)); const slow = drift([0, 2, 4], [0, 8, 16]); assert.ok(slow.some(v => Math.abs(v) > 1), 'çok yavaş çalmak ritimde sayılmaz');
});

test('ritmi tekrarla: ritimde çalan tam puan alır, biraz yavaş ya da hızlı çalmak bozmaz', () => {
  for (const mode in ECHOES) if (!ECHOES[mode].free) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = drummer(mode, W, H), { g } = s, warp = a => a * ({ 1280: 1, 640: 1.15, 720: .9 }[W]); let k = 0; while (!g.over && k++ < 60) { playEcho(s, warp); assert.equal(g.echo_.wrong, 0); s.step(30); assert.equal(g.echo_.phase, 'won'); assert.equal(g.echoStars(), 3, `${mode} ${W}`); s.step(140); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('ritmi tekrarla: sırası doğru ama ritmi bozuk çalan daha az yıldız alır, takılmaz', () => {
  const s = drummer('kolay'), { g } = s; g.echo_.k = 0; g.echoDeal(); const Q = g.echo_, a = Q.notes.map(n => n.at); playEcho(s, v => a.indexOf(v) * 2); s.step(30); assert.equal(Q.phase, 'won'); assert.ok(g.echoStars() < 3 && g.score >= 1); assert.equal(g.series, 0);
});

test('ritmi tekrarla: yanlış davulda robot yeniden çalar, beklemek ceza değildir', () => {
  const s = drummer('zor'), { g } = s, Q = g.echo_; while (Q.phase === 'show') s.step(); const p = g.echoSpots()[(Q.notes[0].d + 1) % 3]; tap(s, p.x, p.y); assert.equal(Q.phase, 'miss'); assert.equal(Q.wrong, 1); s.step(95); assert.equal(Q.phase, 'show'); assert.equal(Q.got.length, 0); assert.equal(g.echoStars(), 2);
  while (Q.phase === 'show') s.step(); s.step(430); assert.equal(Q.phase, 'show'); assert.equal(Q.wrong, 1); playEcho(s); s.step(30); assert.equal(Q.phase, 'won'); assert.equal(g.score, 2);
});

test('ritmi tekrarla: robot çalarken vurmak sayılmaz, sesler sırayla ve bir kez gelir', () => {
  const s = drummer('usta'), { g } = s, log = []; g.sound = { drum: (n, v, kit, wait) => log.push([n, wait]), fx() {} }; g.echoShow(); const Q = g.echo_; s.step(20); const p = g.echoSpots()[0]; tap(s, p.x, p.y); assert.equal(Q.got.length, 0); assert.equal(Q.wrong, 0); while (Q.phase === 'show') s.step(); assert.deepEqual(log.map(l => l[0]), Q.notes.map(n => ['floor', 'tom1', 'snare', 'hat'][n.d])); assert.ok(log.every(l => l[1] >= 0 && l[1] < .13));
});

test('ritmi tekrarla: kamerada davulun üstünde duran el vurmaz, inen el bir kez vurur, kaybolan el sayılmaz', () => {
  const g = new Game('echo', 1280, 720, null, { mode: 'kolay' }), h = hand(0, 0, 160), move = (x, y) => { h.l = handAt('open', x, y, 160); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; g.wait = 0; move(640, 250); go(3); const Q = g.echo_, p = g.echoSpots()[Q.notes[0].d]; move(p.x, p.y + 80); while (Q.phase === 'show') go(1); go(60); assert.equal(Q.got.length + Q.wrong, 0, 'duran el vurdu');
  move(p.x, p.y - 330); go(20); assert.equal(Q.got.length + Q.wrong, 0, 'kalkan el vurdu'); for (let y = p.y - 330; y <= p.y + 90; y += 30) { move(p.x, y); go(1); } go(15); assert.equal(Q.got.length, 1); assert.equal(Q.wrong, 0);
  h.lost = true; const n = Q.got.length + Q.wrong; move(p.x, p.y - 330); go(15); for (let y = p.y - 330; y <= p.y + 90; y += 30) { move(p.x, y); go(1); } assert.equal(Q.got.length + Q.wrong, n); assert.equal(g.turned(390, 844).echo_, Q);
});

test('ritmi tekrarla: robot biter bitmez vurulan ilk davul da sayılır', () => {
  const s = drummer('kolay'), { g } = s, Q = g.echo_, end = .9 + Q.notes.at(-1).at * g.echoLen(); while (Q.t < end + .3) s.step(); assert.equal(Q.phase, 'show'); const p = g.echoSpots()[Q.notes[0].d]; tap(s, p.x, p.y); assert.equal(Q.phase, 'turn'); assert.equal(Q.got.length, 1); assert.equal(Q.wrong, 0);
});

test('ritmi tekrarla: iki yanlıştan sonra robot yavaşlar ve sıradaki davulu gösterir', () => {
  const s = drummer('zor'), { g } = s, Q = g.echo_, len = g.echoLen(); for (let i = 0; i < 2; i++) { while (Q.phase !== 'turn') s.step(); assert.equal(g.echoNext(), null); const p = g.echoSpots()[(Q.notes[0].d + 1) % 3]; tap(s, p.x, p.y); s.step(5); } assert.ok(g.echoLen() > len * 1.2); while (Q.phase !== 'turn') s.step(); assert.equal(g.echoNext(), Q.notes[0].d); s.t.clear(); g.echoShow(); playEcho(s); s.step(30); assert.equal(Q.phase, 'won'); assert.ok(Q.off.every(v => Math.abs(v) < .3));
});

test('ritmi tekrarla: sakin sürümde yanlış davul ceza değil, ritim aranmaz, hep biter', () => {
  const s = drummer('sakin'), { g } = s; let guard = 0; while (!g.over && guard++ < 9000) { const Q = g.echo_, d = g.echoNext(); if (d == null) { s.step(); continue; } const w = g.echoSpots()[1 - d], p = g.echoSpots()[d]; tap(s, w.x, w.y); s.step(9); assert.equal(Q.wrong, 0); tap(s, p.x, p.y); s.step(20 + guard % 3 * 40); } assert.ok(g.over); assert.equal(g.score, 24);
});

test('ritmi tekrarla: çocuğun ritmini robot aynı davullar ve aralıklarla çalar', () => {
  const s = drummer('sen'), { g } = s, log = []; g.sound = { drum: (n, v, kit, wait) => log.push([n, g.clock + wait]), fx() {} }; s.step(600); assert.equal(g.echo_.phase, 'turn', 'çalmadan beklenir');
  const Q = g.echo_, gaps = [0, 20, 9, 40, 14], d = [3, 0, 2, 2, 1]; gaps.forEach((n, i) => { s.step(n); const p = g.echoSpots()[d[i]]; tap(s, p.x, p.y); }); assert.equal(Q.notes.length, 5); const mine = log.splice(0); while (Q.phase === 'turn') s.step(); assert.equal(Q.phase, 'show'); while (Q.phase === 'show') s.step();
  assert.deepEqual(log.map(l => l[0]), mine.map(l => l[0])); log.forEach((l, i) => assert.ok(Math.abs(l[1] - log[0][1] - (mine[i][1] - mine[0][1])) < .02, `${i}`)); assert.equal(g.score, 3); s.step(200); assert.equal(g.echo_.k, 1); assert.equal(g.echo_.notes.length, 0);
  const p = g.echoSpots()[0]; for (let i = 0; i < 40 && g.echo_.phase === 'turn'; i++) { tap(s, p.x, p.y); s.step(12); } assert.ok(g.echo_.notes.length <= 16 && g.echo_.phase === 'show');
});

test('ritmi tekrarla: kaybolup davulun içinde dönen el vurmuş sayılmaz', () => {
  const g = new Game('echo', 1280, 720, null, { mode: 'kolay' }), h = hand(0, 0, 160), go = (x, y, lost) => { h.l = handAt('open', x, y, 160); h.lost = lost; g.update(1 / 60, [h]); }; g.wait = 0; go(640, 200); const Q = g.echo_, p = g.echoSpots()[Q.notes[0].d]; while (Q.phase === 'show') go(640, 200); go(p.x, 200, true); go(p.x, p.y + 40); go(p.x, p.y + 40); go(p.x, p.y + 40); assert.equal(Q.got.length + Q.wrong, 0);
});

test('ritmi tekrarla: yeni sürümlerin yazıları on dilde', async () => {
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(t.play.echoWords.length, 8, l); assert.ok(t.play.echoCalm && t.play.echoFree && t.play.versions.echo.sen && t.play.versions.echo.sakin, l); assert.equal(t.games.echo.tips.length, 7, l); }
});

test('ritmi tekrarla: davullar, şerit, robot ve yazı birbirine binmez', () => {
  for (const mode in ECHOES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('echo', W, H, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const P = g.echoPlace(), S = g.echoSpots(), m = `${mode} ${W}x${H}`, L = P.lane, B = P.robot; assert.equal(S.length, ECHOES[mode].pads.length); assert.ok(L.x >= 0 && L.x + L.w <= W, m); assert.ok(P.text.y + P.text.z * .6 < L.y && P.text.x - P.text.w / 2 > B.x + B.z * .4, `${m} yazı`); if (W > H) { assert.ok(L.y > H * .29 && B.x + B.z / 2 < L.x + 1, `${m} şerit`); } else assert.ok(B.y + B.z / 2 <= L.y + 2, `${m} robot`);
    for (const a of S) { assert.ok(a.r > g.U * .1, `${m} ${a.r / g.U}`); assert.ok(a.x - a.r >= 0 && a.x + a.r <= W && a.y - a.r * .5 > L.y + L.h && a.y + a.r * .8 < H * .88, `${m} ${a.i}`); for (const b of S) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= a.r + b.r || Math.abs(a.y - b.y) >= a.r * 1.2, m); } }
});

// --- Besin zinciri ---
const feeder = (mode, W = 1280, H = 720) => { const g = new Game('chain', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const pickCard = (s, id) => { const b = s.g.chainSpots().find(b => b.id === id); tap(s, b.x, b.y); s.step(1); };

test('besin zinciri: ilişkiler tutarlı, karşılıklı yeme yok', () => {
  for (const map of [EATS, ALSO]) for (const k in map) for (const v of map[k]) { assert.ok(BEINGS.includes(k) && BEINGS.includes(v), k); assert.ok(!might(v, k), `${k} ${v}`); } assert.ok(!Object.keys(ALSO).some(k => ALSO[k].some(v => EATS[k]?.includes(v)))); assert.deepEqual(BEINGS.filter(k => !EATS[k]), ['ot', 'yosun']);
});

test('besin zinciri: her zincirin tek doğru cevabı var, bitkiyle başlar', () => {
  for (const mode in CHAINS) { const R = CHAINS[mode]; assert.equal(R.maps.length, 8); const seen = new Set(); let last; for (const m of R.maps) for (let i = 0; i < 25; i++) { const { line, cards } = newChain(m, last); last = line; seen.add(line.join()); assert.equal(line.length, m[0]); assert.equal(cards.length, m[0] + m[1]); assert.equal(new Set(cards).size, cards.length); assert.ok(!EATS[line[0]]); assert.ok(line.every((k, j) => !j || eats(k, line[j - 1])), line.join()); assert.deepEqual(chains(cards, m[0]), [line]); } assert.ok(seen.size > 12, `${mode} ${seen.size}`); }
});

test('besin zinciri: yanlışsız oynayan tam puan alır', () => {
  for (const mode in CHAINS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = feeder(mode, W, H), { g } = s; let k = 0; while (!g.over && k++ < 900) { const Q = g.chain_; if (Q.phase === 'plan') pickCard(s, Q.low ? affected(Q.line, Q.low, Q.ask)[0] : Q.line[Q.got.length]); else s.step(8); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('besin zinciri: yanlış kart yerleşmez, nedeni yazar, iki yanlıştan sonra ipucu gelir', () => {
  const s = feeder('zor'), { g } = s, Q = g.chain_; Object.assign(Q, { line: ['ot', 'cekirge', 'kurbaga', 'yilan', 'kartal'], deck: ['yilan', 'ot', 'kartal', 'tavsan', 'cekirge', 'kurbaga'], got: [] }); pickCard(s, 'yilan'); assert.equal(Q.wrong, 1); assert.equal(g.chainWord(), 'Önce bitkiyi bul'); assert.equal(Q.got.length, 0); assert.equal(g.chainHint(), null); pickCard(s, 'ot'); assert.deepEqual(Q.got, ['ot']); assert.equal(g.chainSpots().some(b => b.id === 'ot'), false);
  pickCard(s, 'tavsan'); assert.equal(g.chainWord(), 'Yer ama zincir yarım kalır', 'tavşan ot yer'); assert.equal(g.chainHint(), null, 'sayaç her halkada baştan başlar'); assert.equal(g.chainStars(), 1); pickCard(s, 'kartal'); assert.equal(g.chainWord(), 'Kartal otu yemez'); assert.equal(g.chainHint(), 'cekirge'); assert.equal(g.chainStars(), 1); for (const k of ['cekirge', 'kurbaga', 'yilan', 'kartal']) pickCard(s, k); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
  const e = feeder('kolay').g; assert.equal(e.chain_.got.length, 1); assert.ok(!e.chain_.deck.includes(e.chain_.line[0])); e.chain_.idle = 21; assert.equal(e.chainHint(), e.chain_.line[1]);
});

test('besin zinciri: kamerada geçmek seçmez, durmak bir kez seçer; kaybolan el sayılmaz', () => {
  const g = new Game('chain', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 640, y: 150 }; pose(away); g.wait = 0; go(5); const Q = g.chain_, S = g.chainSpots(), bad = S.find(b => b.id !== Q.line[0]);
  for (const b of S) { pose(b); go(8); } assert.equal(Q.wrong + Q.got.length, 0); pose(away); go(40); h.lost = true; pose(bad); go(60); assert.equal(Q.wrong, 0); h.lost = false; go(45); assert.equal(Q.wrong, 1); go(200); assert.equal(Q.wrong, 1); assert.equal(g.turned(390, 844).chain_, Q);
});

test('besin zinciri: halkalar, kartlar ve yazı ekrana sığar, birbirine binmez', () => {
  for (const mode in CHAINS) for (let k = 0; k < 8; k++) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('chain', W, H, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); g.chain_.k = k - 1; g.chainDeal(); const P = g.chainPlace(), Q = g.chain_, A = Q.line.map((_, i) => P.slot(i)), B = Q.deck.map((_, i) => P.card(i)), m = `${mode} ${k} ${W}x${H}`, all = [...A, ...B];
    for (const a of all) { assert.ok(a.x - a.w / 2 >= -1 && a.x + a.w / 2 <= W + 1 && a.y + a.h / 2 < H * .88, m); assert.ok(a.y - a.h / 2 > P.text.y + P.text.z * .5, `${m} yazı`); if (W > H) assert.ok(a.y - a.h / 2 > H * .29, m); for (const b of all) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 1 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 1, m); }
    for (const b of B) assert.ok(Math.min(b.w, b.h) > g.U * .13, `${m} ${b.w / g.U} ${b.h / g.U}`); for (const a of A) assert.ok(Math.min(a.w, a.h) > g.U * .1, `${m} halka ${a.w / g.U} ${a.h / g.U}`); }
});
test('besin zinciri: her doğru ve yanlış seçimin nedeni cümleyle yazar, sonra soru geri gelir', () => {
  const s = feeder('zor'), { g } = s, Q = g.chain_; Object.assign(Q, { line: ['ot', 'cekirge', 'kurbaga', 'yilan', 'kartal'], deck: ['yilan', 'ot', 'kartal', 'yosun', 'cekirge', 'kurbaga'], got: [] });
  pickCard(s, 'yosun'); assert.equal(g.chainWord(), 'Yosun: başka yerde yaşar', 'yosun da bitkidir, "önce bitkiyi bul" denmez'); pickCard(s, 'ot'); assert.equal(g.chainWord(), 'Bitkiler besinini güneş ışığıyla yapar'); pickCard(s, 'cekirge'); assert.equal(g.chainWord(), 'Çekirge otu yer'); s.step(240); assert.equal(g.chainWord(), 'Çekirge: Bunu kim yer?'); pickCard(s, 'kurbaga'); assert.equal(g.chainWord(), 'Kurbağa çekirgeyi yer');
  for (const [a, list] of Object.entries(EATS)) for (const b of list) assert.ok(!/undefined|\{|^ /.test(linkText(a, b)), a + b);
});
test('besin zinciri: canlı azalınca onu yiyen aç kalır, onun yediği çoğalır', () => {
  assert.deepEqual(affected(['ot', 'cekirge', 'kurbaga', 'yilan', 'kartal'], 'kurbaga', 0), ['yilan', 'kartal']); assert.deepEqual(affected(['ot', 'cekirge', 'kurbaga', 'yilan', 'kartal'], 'kurbaga', 1), ['cekirge']);
  const s = feeder('azalan'), { g } = s, Q = g.chain_; assert.equal(Q.deck.length, 0); Object.assign(Q, { line: ['ot', 'cekirge', 'kurbaga', 'yilan'], got: ['ot', 'cekirge', 'kurbaga', 'yilan'], low: 'kurbaga' }); assert.equal(g.chainWord(), 'Kurbağa azaldı. Kim aç kalır?'); assert.ok(!g.chainSpots().some(b => b.id === 'kurbaga'), 'azalan canlının kendisi seçilmez');
  pickCard(s, 'ot'); assert.equal(g.chainWord(), 'Bitkiler besinini güneş ışığıyla yapar'); pickCard(s, 'cekirge'); assert.equal(g.chainWord(), 'Çekirge kurbağayı yemez'); assert.equal(g.chainHint(), 'yilan'); pickCard(s, 'yilan'); assert.equal(g.chainWord(), 'Yılan kurbağayı yer. Yemeği azaldı, aç kalır.'); assert.equal(Q.fate.yilan, -1); s.step(260);
  assert.equal(Q.ask, 1); assert.equal(g.chainWord(), 'Kurbağa azaldı. Kim çoğalır?'); assert.equal(g.chainHint(), null); pickCard(s, 'cekirge'); assert.equal(g.chainWord(), 'Kurbağa çekirgeyi yer. Onu yiyen azaldı, çoğalır.'); s.step(260); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
  for (let i = 0; i < 60; i++) for (let k = 0; k < 8; k++) { g.chain_.k = k - 1; g.chainDeal(); const { line, low } = g.chain_, at = line.indexOf(low); assert.ok(at > 0 && at < line.length - 1); for (const q of [0, 1]) { const a = affected(line, low, q); assert.ok(a.includes(line[at + (q ? -1 : 1)])); assert.ok(a.length < line.length - 1, 'en az bir yanlış cevap'); } }
});
test('besin zinciri: kamerada seçilecek her şey yakın elin yetiştiği yerde, telefonda düğmelerin dışında', () => {
  const { innerWidth, innerHeight } = globalThis;
  try {
    for (const [w, h, W, H] of [[1280, 720, 1280, 720], [667, 375, 1280, 720], [568, 320, 1278, 720], [844, 390, 1558, 720], [390, 844, 720, 1558], [360, 640, 720, 1280], [768, 1024, 720, 960]]) for (const mode in CHAINS) for (let k = 0; k < 8; k++) for (const touch of [true, false]) {
      Object.assign(globalThis, { innerWidth: w, innerHeight: h }); const g = new Game('chain', W, H, null, { touch, mode }); g.wait = 0; g.chain_ = null; g.chainDeal(); g.chain_.k = k - 1; g.chainDeal(); const P = g.chainPlace(), Q = g.chain_, m = `${mode} ${k} ${w}x${h} ${touch}`, px = w / W, slots = Q.line.map((_, i) => P.slot(i)), cards = Q.deck.map((_, i) => P.card(i)), all = [...slots, ...cards];
      if (!touch) for (const b of g.chainSpots()) assert.ok(b.y <= H - g.U * .4 + 1, `${m} ${b.id} ${b.y / H}`);
      for (const a of all) { assert.ok(a.y - a.h / 2 >= P.text.y + P.text.h / 2 - 1 && a.y + a.h / 2 < H * .89 && a.x - a.w / 2 >= -1 && a.x + a.w / 2 <= W + 1, m); for (const b of all) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 1 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 1, m); }
      if (W > H && h < 500) { assert.ok((P.text.x + P.text.w / 2) * px < w - 206 + 1 || (P.text.y - P.text.h / 2) * px > 114, m); assert.ok((P.stars.x + P.stars.r * 3.6) * px < w * .47, m); for (const a of all) { assert.ok((a.y - a.h / 2) * px >= 114, m); assert.ok(a.x + a.w / 2 < W * .875 || a.y + a.h / 2 < H * .78, `${m} kayıt düğmesi`); } }
    }
  } finally { Object.assign(globalThis, { innerWidth, innerHeight }); }
});

// --- Güneş sistemi ---
const orbiter = (mode, W = 1280, H = 720) => { const g = new Game('solar', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(80); return { g, t, step }; };
const toOrbit = (s, o, i) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = g.solarPlace().at(i); t.press(1, from.x, from.y); step(2); for (let k = 1; k <= 8; k++) { t.move(1, from.x + (to.x - from.x) * k / 8, from.y + (to.y - from.y) * k / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(2); };
const orderOf = k => PLANETS.indexOf(k), answerPlanet = (s, k) => { const p = s.g.solarSpots().find(b => b.id === k); tap(s, p.x, p.y); s.step(2); };

test('güneş sistemi: turlar kurallara uyar, büyüklük sırası doğru', () => {
  assert.deepEqual(PLANETS.toSorted((a, b) => GLOBES[b] - GLOBES[a]), ['jupiter', 'saturn', 'uranus', 'neptun', 'dunya', 'venus', 'mars', 'merkur']); assert.ok(FACTS.every(k => PLANETS.includes(k)));
  for (const mode in TRIPS) for (let i = 0; i < 40; i++) { const R = TRIPS[mode], list = newTrip(mode); if (R.sizes) { assert.deepEqual(list.map(q => q.row.length), R.sizes); for (const q of list) { const by = [...q.row].sort((a, b) => KM[a] - KM[b]); assert.equal(q.right, q.big ? by.at(-1) : by[0]); assert.equal(new Set(q.row).size, q.row.length); for (let j = 1; j < by.length; j++) assert.ok(KM[by[j]] > KM[by[j - 1]] * 1.1, 'boyları ayırt edilir'); } continue; } const asks = list.filter(q => q.ask !== undefined); assert.equal(list.length, 8); list.forEach((q, k) => { if (R.maps[k]) { assert.equal(new Set(q.put).size, R.maps[k]); assert.ok(q.put.some((p, j) => j && orderOf(p) < orderOf(q.put[j - 1])), 'sıralı gelmez'); } else assert.ok(R.facts.includes(q.ask)); }); assert.equal(new Set(asks.map(q => FACTS[q.ask])).size, asks.length); }
});

test('güneş sistemi: yanlışsız oynayan tam puan alır', () => {
  for (const mode in TRIPS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = orbiter(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 700) { const Q = g.solar_; if (Q.phase !== 'plan') s.step(10); else if (Q.right) answerPlanet(s, Q.right); else { s.step(40); const o = Q.things[0]; toOrbit(s, o, orderOf(o.kind)); assert.ok(Q.in.has(o.kind)); } assert.equal(Q.wrong, 0); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('güneş sistemi: yanlış yörüngede yönü söyler, gezegen geri döner, ipucu gelir', () => {
  const s = orbiter('kolay'), { g } = s, Q = g.solar_; Q.things = ['mars', 'jupiter'].map((kind, i) => ({ kind, i, r: 1, x: 640, y: 600, on: 0 })); Q.in = new Map(PLANETS.filter(k => k !== 'mars' && k !== 'jupiter').map(k => [k, -9])); s.step(60); const [m, j] = Q.things;
  toOrbit(s, m, 4); assert.equal(Q.wrong, 1); assert.equal(Q.why, 1, 'Mars daha yakın'); assert.equal(Q.in.has('mars'), false); s.step(60); assert.ok(Math.hypot(m.x - m.hx, m.y - m.hy) < 3); toOrbit(s, j, 3); assert.equal(Q.why, 0, 'Jüpiter daha uzak'); s.step(60); assert.equal(g.solarHint(), null);
  tap(s, m.x, m.y); s.step(3); assert.equal(g.chosen, m); const p = g.solarPlace().at(3); tap(s, p.x, p.y); s.step(3); assert.ok(Q.in.has('mars')); Q.slips.jupiter = 2; tap(s, j.x, j.y); s.step(3); assert.equal(g.solarHint(), 'jupiter'); const q = g.solarPlace().at(4); tap(s, q.x, q.y); s.step(3); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
});

test('güneş sistemi: soruda yanlış cevap yıldız götürür, sonra ipucu çıkar', () => {
  const s = orbiter('zor'), { g } = s; g.solarDeal(); const Q = g.solar_, right = FACTS[Q.ask], bad = PLANETS.find(k => k !== right); answerPlanet(s, bad); assert.equal(Q.wrong, 1); assert.equal(g.solarHint(), null); answerPlanet(s, bad); assert.equal(g.solarHint(), right); answerPlanet(s, right); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
});

test('güneş sistemi: kamerada durunca tutar ve bırakır; geçerken yerleşmez, kaybolan el sayılmaz', () => {
  const g = new Game('solar', 1280, 720, null, { mode: 'kolay' }), h = { id: 1, hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; h.c = p; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 40 }); g.wait = 0; go(90);
  const Q = g.solar_, o = Q.things[0], P = g.solarPlace(), i = orderOf(o.kind); h.lost = true; pose({ x: o.hx, y: o.hy }); go(60); assert.ok(!g.carried(o)); h.lost = false; go(20); assert.ok(g.carried(o)); for (let k = 0; k < 8; k++) { pose(P.at(k)); go(12); } assert.equal(Q.wrong, 0); assert.ok(!Q.in.has(o.kind)); pose(P.at(i)); go(60); assert.ok(Q.in.has(o.kind)); assert.equal(g.turned(390, 844).solar_, Q);
  const z = new Game('solar', 1280, 720, null, { mode: 'zor' }); z.wait = 0; z.solarDeal(); z.solarDeal(); const S = z.solar_, w = PLANETS.findIndex(k => k !== FACTS[S.ask]); pose({ x: 640, y: 40 }); for (let k = 0; k < 80; k++) z.update(1 / 60, [h]); pose(z.solarPlace().at(w)); for (let k = 0; k < 200; k++) z.update(1 / 60, [h]); assert.equal(S.wrong, 1);
});

// Kamera sürümü: tek el, işaret parmağının ucu p noktasında.
const starHand = (mode, W = 1280, H = 720) => { const g = new Game('solar', W, H, null, { mode }), h = { id: 1, hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { x: p.x, y: p.y }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; h.c = p; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: W / 2, y: 5 }); g.wait = 0; g.update(1 / 60, [h]); return { g, h, pose, go }; };

test('güneş sistemi: kamerada her şey yakın bir elin de erişeceği yükseklikte', () => {
  for (const mode in TRIPS) for (const [W, H] of [[1280, 720], [960, 720], [640, 960], [720, 960], [720, 1280], [720, 1560]]) { const { g } = starHand(mode, W, H); for (let k = 0; k < 8; k++) { g.solar_.k = k - 1; g.solarDeal(); const Q = g.solar_, P = g.solarPlace(), m = `${mode} ${k} ${W}x${H}`; for (const s of g.solarSpots()) { const y = s.hy ?? s.y; assert.ok(y - s.r * .9 <= H - g.U * .4, `${m} ${s.id || s.kind} ${y}`); }
    const A = PLANETS.map((_, i) => P.at(i)); for (const t of Q.things) { for (const a of A) assert.ok(Math.hypot(a.x - t.hx, a.y - t.hy) > P.big + t.r * .9, `${m} tabla yörüngeye biner`); assert.ok(Math.abs(t.hy - P.text.y) > t.r + P.text.z * .9, `${m} yazı`); } } }
});

test('güneş sistemi: soru gelince altında duran parmak okumadan cevap vermiş sayılmaz', () => {
  for (const mode of ['zor', 'boy']) { const s = starHand(mode), { g } = s; g.solarDeal(); const Q = g.solar_, bad = g.solarSpots().find(b => b.id !== Q.right), right = () => g.solarSpots().find(b => b.id === Q.right); s.pose(bad); s.go(240); assert.equal(Q.wrong, 0, mode); s.pose({ x: 640, y: 5 }); s.go(10); s.pose(right()); s.go(20); s.h.lost = true; s.go(12); s.h.lost = false; s.go(18); assert.equal(Q.phase, 'won', 'kısa kayıp beklemeyi silmez'); assert.equal(Q.wrong, 0); }
});

test('güneş sistemi: gerçek boylar turunda önce hepsi aynı boyda, sonra gerçek oranında', () => {
  for (const [W, H] of [[1280, 720], [1280, 590], [640, 1280], [720, 960]]) { const s = orbiter('boy', W, H), { g } = s; for (let k = 0; k < 8; k++) { g.solar_.k = k - 1; g.solarDeal(); const Q = g.solar_, A = g.solarRow(), B = g.solarRow(1), m = `${W}x${H} ${Q.row}`; assert.equal(new Set(A.map(a => a.r)).size, 1); const side = a => a.r * (a.id === 'saturn' ? 2.1 : 1); for (const L of [A, B]) L.forEach((a, i) => { assert.ok(a.x - side(a) > 0 && a.x + side(a) < W, m); if (i) assert.ok(L[i - 1].x + side(L[i - 1]) < a.x - side(a), `${m} çakışma`); });
    const top = B.reduce((a, b) => a.r > b.r ? a : b); for (const b of B) if (b.r > g.U * .0061) assert.ok(Math.abs(b.r / top.r - KM[b.id] / KM[top.id]) < 1e-9); } }
  const s = orbiter('boy'), { g } = s, Q = g.solar_; answerPlanet(s, Q.row.find(k => k !== Q.right)); assert.equal(g.solarWord(), ORGAN_T.solarWords[Q.big ? 8 : 9]); answerPlanet(s, Q.right); assert.equal(Q.phase, 'won'); assert.equal(g.score, 2); assert.equal(g.solarWord(), ORGAN_T.solarWords[10]);
});

test('güneş sistemi: yerine konan gezegenin ve sorunun ardından kısa bilgi yazar', () => {
  assert.equal(ORGAN_T.solarWhy.length, FACTS.length); const s = orbiter('zor'), { g } = s, o = g.solar_.things[0]; toOrbit(s, o, orderOf(o.kind)); assert.ok(g.solarWord() === ORGAN_T.solarWhy[g.solar_.fact] && FACTS[g.solar_.fact] === o.kind); s.step(330); assert.equal(g.solarWord(), ORGAN_T.solarWords[0]);
  g.solarDeal(); const { ask, right } = g.solar_; answerPlanet(s, right); assert.equal(g.solarWord(), ORGAN_T.solarWhy[ask]);
});

test('güneş sistemi: yan duran telefonda yazı ve gezegenler düğmelerin altında kalmaz', () => {
  const w = globalThis.innerWidth, h = globalThis.innerHeight; try { for (const [iw, ih] of [[667, 375], [568, 320], [844, 390]]) for (const touch of [true, false]) for (const mode in TRIPS) { globalThis.innerWidth = iw; globalThis.innerHeight = ih; const H = 720, W = Math.round(H * iw / ih), q = H / ih, g = new Game('solar', W, H, null, { touch, mode }); g.solarDeal(); for (let k = 0; k < 8; k++) { g.solar_.k = k - 1; g.solarDeal(); const P = g.solarPlace(), m = `${mode} ${k} ${iw} ${touch}`; assert.ok(P.text.x + P.text.w / 2 <= W - 255 * q + 1 || P.text.y - P.text.z * 1.2 > 60 * q && P.text.x + P.text.w / 2 < W - 210 * q, `${m} yazı`);
    for (const s of g.solarSpots()) { const x = s.hx ?? s.x, y = s.hy ?? s.y, r = s.r * .8; assert.ok(!(x + r > W - 206 * q && y - r < 112 * q), `${m} sürüm adı ${s.id || s.kind}`); assert.ok(!(x + r > W - 74 * q && y + r > H - 74 * q), `${m} kayıt düğmesi`); } } } } finally { globalThis.innerWidth = w; globalThis.innerHeight = h; }
});

test('güneş sistemi: gezegenler, tabla ve yazılar ekrana sığar, birbirine binmez', () => {
  for (const mode in TRIPS) for (let k = 0; k < 8; k++) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('solar', W, H, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); g.solar_.k = k - 1; g.solarDeal(); const P = g.solarPlace(), Q = g.solar_, m = `${mode} ${k} ${W}x${H}`, A = PLANETS.map((p, i) => ({ ...P.at(i), r: P.big })), B = Q.things.map(t => ({ x: t.hx, y: t.hy, r: t.r * 1.08 })), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    for (const a of A) { assert.ok(a.x + a.r <= W + 1 && a.x - a.r > 0, m); assert.ok(a.y - a.r > P.text.y + P.text.z * .6, `${m} yazı`); } A.forEach((a, i) => A.forEach((b, j) => i < j && assert.ok(D(a, b) > a.r * 1.7, `${m} ${i} ${j}`))); const low = Math.max(...A.map(a => a.y + a.r + g.U * .032));
    for (const b of B) { assert.ok(b.x - b.r > 0 && b.x + b.r < W && b.y + b.r * 1.35 < H * .885, `${m} tabla ${b.y}`); assert.ok(b.y - b.r * .85 > low - 1, `${m} tabla üst ${b.y - b.r} ${low}`); for (const c of B) if (c !== b) assert.ok(D(b, c) > b.r * 1.4, m); } if (Q.ask !== undefined) { assert.ok(P.card.y - P.card.h / 2 > low - 1, `${m} kart ${P.card.y - P.card.h / 2} ${low}`); assert.ok(P.card.y + P.card.h / 2 < H * .88, m); } }
});

// --- Haritada bul ---
const mapper = (mode, W = 1280, H = 720) => { const g = new Game('atlas', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const pointAt = (s, k) => { const p = s.g.atlasXY(spotOf(k)); tap(s, p.x, p.y); s.step(2); };

test('haritada bul: sorular kurallara uyar, seçenekler birbirinden ayrı', () => {
  for (const mode in ATLAS) for (let i = 0; i < 40; i++) { const R = ATLAS[mode], list = newAtlas(mode); assert.equal(list.length, 12); assert.equal(new Set(list.map(q => q.target)).size, 12); for (const q of list) { assert.equal(q.cards.length, R.n); assert.ok(q.cards.includes(q.target)); assert.ok(q.cards.every(k => R.pools[q.view].includes(k))); q.cards.forEach((a, m) => q.cards.forEach((b, n) => m < n && assert.ok(apartOnMap(q.view, a, b) >= MAP_GAP, `${a} ${b}`))); } }
  // Sınırı tartışmalı ülkeler sorulmaz ve veride durmaz.
  for (const k of ['RU', 'UA', 'IL', 'PS', 'CY', 'IN', 'PK', 'CN', 'TW', 'MA', 'EH', 'RS', 'XK', 'GE', 'AM', 'AZ']) assert.ok(!(k in COUNTRIES), k);
});

test('haritada bul: her yerin adı on dilde var, işareti kendi bölgesinde', async () => {
  for (const mode in ATLAS) for (const [v, pool] of Object.entries(ATLAS[mode].pools)) for (const k of pool) { const [a, b, c, d] = VIEWS[v], [x, y] = spotOf(k); assert.ok(x > a && x < c && y > b && y < d, `${v} ${k}`); }
  const need = new Set(Object.values(ATLAS).filter(R => !R.cities).flatMap(R => Object.values(R.pools).flat())); for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.atlasWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, D = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(D.cities.length, Object.keys(CITIES).length, l); for (const k of need) assert.ok(D.countries[k], `${l} ${k}`); }
});

test('haritada bul: yanlışsız oynayan tam puan alır', () => {
  for (const mode in ATLAS) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = mapper(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 700) { const Q = g.atlas_; if (Q.phase === 'plan' && g.atlasCam().still) { pointAt(s, Q.target); assert.equal(Q.wrong.length, 0, `${mode} ${Q.target}`); } else s.step(6); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('haritada bul: yanlış yer adıyla kalır, bir daha seçilmez, sonra ipucu çıkar', () => {
  const s = mapper('zor'), { g } = s, Q = g.atlas_, [a, b] = Q.cards.filter(k => k !== Q.target); pointAt(s, a); assert.deepEqual(Q.wrong, [a]); pointAt(s, a); assert.deepEqual(Q.wrong, [a]); assert.equal(g.atlasHint(), null); pointAt(s, b); assert.equal(g.atlasHint(), Q.target); assert.equal(g.atlasSpots().length, 4); pointAt(s, Q.target); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1); tap(s, 5, 5); s.step(5); assert.equal(g.score, 1);
});

test('haritada bul: ülkenin içi de sayılır; kamerada geçmek seçmez, kaybolan el sayılmaz', () => {
  const g = new Game('atlas', 1280, 720, null, { mode: 'kolay' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 20 }); g.wait = 0; go(5); const Q = g.atlas_; Object.assign(Q, { view: 'dunya', target: 'BR', cards: ['BR', 'AU', 'US', 'ZA'] }); Q.list[0].view = 'dunya'; go(60);
  assert.equal(g.atlasOver(g.atlasXY([120, -28])), 'AU'); assert.equal(g.atlasOver(g.atlasXY([-30, 0])), null); for (const k of Q.cards) { pose(g.atlasXY(spotOf(k))); go(10); } assert.equal(Q.wrong.length, 0); assert.equal(Q.phase, 'plan'); h.lost = true; pose(g.atlasXY(spotOf('AU'))); go(60); assert.equal(Q.wrong.length, 0); h.lost = false; go(40); assert.deepEqual(Q.wrong, ['AU']); go(120); assert.equal(Q.wrong.length, 1); assert.equal(g.turned(390, 844).atlas_, Q);
});

test('haritada bul: her ekranda işaretler görünür yerde ve parmakla ayrılır', () => {
  for (const mode in ATLAS) for (const v in ATLAS[mode].pools) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('atlas', W, H, null, { touch: true, mode }), P = g.atlasPlace(); g.atlasDeal(); g.atlas_.view = g.atlas_.list[0].view = v; g.atlas_.list[0].cards = ATLAS[mode].pools[v]; const m = `${mode} ${v} ${W}x${H}`; for (const k of ATLAS[mode].pools[v]) { const p = g.atlasXY(spotOf(k)); assert.ok(p.x > 8 && p.x < W - 8, `${m} ${k}`); assert.ok(p.y > P.text.y + P.text.z * .6 && p.y < H * .885, `${m} ${k} ${p.y / H}`); } }
});

test('haritada bul: dik ekranda harita seçeneklere yaklaşır, hepsi görünür kalır', () => {
  for (const mode in ATLAS) for (let i = 0; i < 25; i++) { const g = new Game('atlas', 640, 1280, null, { touch: true, mode }); g.wait = 0; g.atlasDeal(); const Q = g.atlas_; for (Q.k = 0; Q.k < 12; Q.k++) { const q = Q.list[Q.k], wide = new Game('atlas', 640, 1280, null, { touch: true, mode }).atlasView({ view: q.view, cards: ATLAS[mode].pools[q.view] }), C = g.atlasView(q); assert.ok(C.s * C.k >= wide.s * wide.k * .93, `${q.view} ${q.cards}`); if (q.view === 'dunya') assert.ok(C.s > wide.s * 1.3, `${q.cards}`); Q.t = 9; for (const k of q.cards) { const p = g.atlasXY(spotOf(k)); assert.ok(p.x > 8 && p.x < 632 && p.y > g.atlasPlace().text.y && p.y < 1280 * .885, `${q.view} ${k}`); } } }
});

// --- Tohumdan çiçeğe ---
const gardener = (mode, W = 1280, H = 720) => { const g = new Game('grow', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(80); return { g, t, step }; };
const plantAt = (s, o, i) => { const { g, t, step } = s, from = { x: o.x, y: o.y }, to = g.growPlace().slot(i); t.press(1, from.x, from.y); step(2); for (let k = 1; k <= 8; k++) { t.move(1, from.x + (to.x - from.x) * k / 8, from.y + (to.y - from.y) * k / 8); step(); } step(4); assert.ok(g.carried(o)); t.release(1); step(2); };

test('tohumdan çiçeğe: turlar kurallara uyar, sıra hep baştan sona büyür', () => {
  for (const mode in GARDEN) for (let i = 0; i < 60; i++) { const list = newGarden(mode); assert.equal(list.length, 8); for (const r of list) if (GARDEN[mode].gap) { const all = new Set([r.pics[r.miss], ...r.extra]); assert.equal(all.size, 3); assert.ok(r.extra.every(k => !r.pics.includes(k) && k !== 'y-filiz')); assert.equal(r.extra.filter(k => PLANT_KINDS.some(p => LIVES[p].includes(k))).length, 1); for (const k of r.extra) for (const l of LIFE_KINDS) assert.notEqual(LIVES[l].indexOf(k), r.miss, `${r.life} ${k}`); } assert.equal(new Set(list.slice(0, 7).map(r => r.life)).size, 7); list.forEach((r, j) => { const all = LIVES[r.life]; assert.equal(r.pics.length, Math.min(GARDEN[mode].n, all.length)); assert.equal(r.pics[0], all[0]); assert.equal(r.pics.at(-1), all.at(-1)); const at = r.pics.map(p => all.indexOf(p)); assert.deepEqual(at, [...at].sort((a, b) => a - b)); if (j) assert.notEqual(r.life, list[j - 1].life); }); }
});

test('tohumdan çiçeğe: canlıların adı on dilde var, resimleri yerinde', async () => {
  const { existsSync } = await import('node:fs'); for (const k of new Set(Object.values(LIVES).flat())) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.growWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, D = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(D.growNames.length, LIFE_KINDS.length, l); assert.equal(D.growWords.length, 6, l); assert.equal(D.growSteps.length, GROW_STEPS.length, l); assert.ok(D.growSteps.every(Boolean), l); for (const k of LIFE_KINDS) assert.equal(new Set(LIVES[k].map(p => D.growSteps[GROW_STEPS.indexOf(p)])).size, LIVES[k].length, `${l} ${k}`); }
});

test('tohumdan çiçeğe: yanlışsız oynayan tam puan alır', () => {
  for (const mode in GARDEN) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = gardener(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.grow_; if (Q.phase === 'plan' && Q.t > 1.5) { const o = Q.things.find(o => o.at >= 0); plantAt(s, o, o.at); assert.equal(Q.wrong, 0); } else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('tohumdan çiçeğe: yanlış yer kabul edilmez, söz doğru yönü söyler, sonra ipucu çıkar', () => {
  const s = gardener('zor'), { g } = s, Q = g.grow_, first = Q.things.find(o => o.at === 0), last = Q.things.find(o => o.at === 3); s.step(30); plantAt(s, first, 2); assert.equal(Q.wrong, 1); assert.equal(Q.why, 0); assert.ok(Q.things.includes(first)); s.step(60); plantAt(s, first, 1); s.step(60); assert.equal(Q.wrong, 2); assert.equal(g.growHint(), -1); tap(s, first.x, first.y); assert.equal(g.growHint(), 0); const to = g.growPlace().slot(0); tap(s, to.x, to.y); assert.ok(Q.in.has(0)); s.step(60); plantAt(s, last, 1); assert.equal(Q.why, 1); assert.equal(g.growStars(), 1);
});

test('tohumdan çiçeğe: kamerada resim ele gelir ve durunca yerleşir, geçerken yerleşmez, kaybolan el sayılmaz', () => {
  const g = new Game('grow', 1280, 720, null, { mode: 'kolay' }), h = { id: 1, hs: 90, c: { x: 0, y: 0 }, l: [] }, pose = p => { h.c = { ...p }; h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i === 4 ? -80 : i && i !== 8 ? 30 : 0), y: p.y + (i === 0 ? 170 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 30 }); g.wait = 0; go(90); const Q = g.grow_, o = Q.things.find(o => o.at === 2), P = g.growPlace(); assert.deepEqual([...Q.in.keys()], [0]);
  h.lost = true; pose(o); go(40); assert.ok(!g.carried(o)); h.lost = false; go(30); assert.ok(g.carried(o)); pose(P.slot(1)); go(18); assert.equal(Q.wrong, 0); pose(P.slot(2)); go(80); assert.ok(Q.in.has(2)); assert.equal(Q.wrong, 0); assert.equal(g.turned(390, 844).grow_, Q);
});

test('tohumdan çiçeğe: her ekranda kartlar ayrı durur, yazının altında ve düğmelerin üstünde kalır', () => {
  for (const mode in GARDEN) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('grow', W, H, null, { touch: true, mode }); g.growDeal(); for (let k = 0; k < 8; k++) { g.grow_.k = k; const P = g.growPlace(), { pics, given, extra } = g.grow_.list[k], all = [...pics.map((_, i) => P.slot(i)), ...(extra ? [0, 1, 2] : pics.slice(given)).map((_, i) => P.tray(i))], m = `${mode} ${W}x${H} ${pics.length}`; assert.ok(P.r > g.U * .07, `${m} ${P.r}`); all.forEach((a, i) => { assert.ok(a.x - P.r > 2 && a.x + P.r < W - 2, m); assert.ok(a.y - P.r > P.text.y + P.text.z * .55, `${m} yazı`); assert.ok(a.y + P.r < H * .885, `${m} alt`); all.slice(i + 1).forEach(b => { assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > P.r * 2.04, `${m} çakışma`); if (W === 1280) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 95, m); }); }); } }
});

test('tohumdan çiçeğe: eksik resim sürümünde başka canlının resmi kabul edilmez, sonra doğru resim parlar', () => {
  const s = gardener('eksik'), { g } = s, Q = g.grow_, { miss, pics } = Q.list[0], bad = Q.things.filter(o => o.at < 0), good = Q.things.find(o => o.at >= 0); assert.equal(Q.in.size, pics.length - 1); assert.equal(good.at, miss); assert.equal(g.growWord(), ORGAN_T.growWords[5]);
  plantAt(s, bad[0], miss); assert.equal(Q.wrong, 1); assert.equal(g.growWord(), ORGAN_T.growWords[4]); assert.ok(!g.growGlow(good)); s.step(170); plantAt(s, bad[1], miss); assert.ok(g.growGlow(good)); assert.ok(!g.growGlow(bad[0])); s.step(60); plantAt(s, good, miss); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
});

test('tohumdan çiçeğe: tutulan resmin ve büyüyen canlının her adımının adı yazar, dokununca geçilir', () => {
  const name = k => ORGAN_T.growSteps[GROW_STEPS.indexOf(k)], s = gardener('zor'), { g } = s, Q = g.grow_, pics = Q.list[0].pics; tap(s, Q.things[0].x, Q.things[0].y); s.step(4); assert.equal(g.growWord(), name(Q.things[0].kind)); while (Q.phase === 'plan') { const o = Q.things[0]; plantAt(s, o, o.at); s.step(20); }
  const seen = []; for (let i = 0; i < 60 * 9 && g.grow_ === Q; i++) { const w = g.growWord(); if (seen.at(-1) !== w) seen.push(w); s.step(); } assert.deepEqual(seen, [...pics.map(name), ORGAN_T.growWords[3].replace('{x}', ORGAN_T.growNames[LIFE_KINDS.indexOf(Q.list[0].life)])]);
  const R = g.grow_; s.step(60); while (R.phase === 'plan') { const o = R.things[0]; plantAt(s, o, o.at); s.step(20); } tap(s, 640, 60); assert.equal(g.growStep(), 0); s.step(60); tap(s, 640, 60); assert.ok(g.growWord().includes(ORGAN_T.growNames[LIFE_KINDS.indexOf(R.list[1].life)])); s.step(5); tap(s, 640, 60); s.step(2); assert.equal(g.grow_.k, 2);
});

test('tohumdan çiçeğe: yan ekranda kamerada bütün kartlar yakın bir elin erişeceği yükseklikte', () => {
  for (const mode in GARDEN) for (const [W, H] of [[1280, 720], [960, 720], [1280, 590], [720, 1280], [720, 960], [720, 1560]]) { const g = new Game('grow', W, H, null, { mode }); g.growDeal(); const P = g.growPlace(), Q = g.grow_, all = [...Q.list[0].pics.map((_, i) => P.slot(i)), ...Q.things.map(o => P.tray(o.i))]; for (const a of all) assert.ok(a.y - P.r * 1.15 < H - g.U * .4, `${mode} ${W}x${H} ${a.y / H}`); all.forEach((a, i) => all.slice(i + 1).forEach(b => assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > P.r * 2.04, `${mode} ${W}x${H}`))); }
});

test('tohumdan çiçeğe: yan tutulan telefonda kartlar sürüm yazısının altında, kayıt düğmesinin dışında', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight];
  try { for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) for (const touch of [true, false]) for (const mode in GARDEN) { globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = Math.min(H * w / h, 1280), q = H / h, left = (w - W / q) / 2, g = new Game('grow', W, H, null, { touch, mode }); g.growDeal(); for (let k = 0; k < 8; k++) { g.grow_.k = k; const P = g.growPlace(), { pics, given, extra } = g.grow_.list[k], n = extra ? 3 : pics.length - given, m = `${mode} ${w}x${h} ${touch}`;
    for (let i = 0; i < pics.length; i++) assert.ok((P.slot(i).y - P.r) / q > 113, `${m} yazı`); for (let i = 0; i < n; i++) { const a = P.tray(i); assert.ok(left + (a.x + P.r) / q < w - 74 || (a.y + P.r) / q < h - 74, `${m} kayıt`); } assert.ok(left + (P.text.x + P.text.w / 2) / q < w - 206, `${m} söz`); assert.ok(P.r / q > 20, `${m} ${P.r / q}`); } } }
  finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

test('tohumdan çiçeğe: kamerada yanlış alınan resim, başka resmin üstünde durunca değişir', () => {
  const g = new Game('grow', 1280, 720, null, { mode: 'eksik' }), h = { id: 1, hs: 90, c: { x: 0, y: 0 }, l: [] }, pose = p => { h.c = { ...p }; h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i === 4 ? -80 : i && i !== 8 ? 30 : 0), y: p.y + (i === 0 ? 170 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 30 }); g.wait = 0; go(90); const Q = g.grow_, bad = Q.things.find(o => o.at < 0), good = Q.things.find(o => o.at >= 0);
  pose({ x: bad.hx, y: bad.hy }); go(30); assert.ok(g.carried(bad)); pose({ x: good.hx, y: good.hy }); go(90); assert.ok(g.carried(good)); assert.ok(!g.carried(bad)); assert.equal(Q.wrong, 0); pose(g.growPlace().slot(Q.list[0].miss)); go(80); assert.equal(Q.phase, 'won'); assert.equal(g.score, 3);
});

// --- Hava nasıl? ---
const dresser = (mode, W = 1280, H = 720) => { const g = new Game('weather', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const wearOne = (s, ok) => { const b = s.g.weatherSpots().find(b => b.ok === ok); tap(s, b.x, b.y); s.step(2); return b; };

test('hava nasıl: turlar kurallara uyar, yanlış giysi o havada gerçekten yanlıştır', () => {
  for (const k of SKY_KEYS) assert.ok(!SKIES[k].yes.some(c => SKIES[k].no.includes(c)), k);
  for (const mode in CLOSET) for (let i = 0; i < 60; i++) { const list = newForecast(mode); assert.equal(list.length, 8); for (const k of SKY_KEYS) assert.ok(list.filter(r => r.sky === k || r.skies?.includes(k)).length >= 2); list.forEach((r, j) => { if (j) r.skies ? assert.notDeepEqual(r.skies, list[j - 1].skies) : assert.notEqual(r.sky, list[j - 1].sky); const all = r.steps.flat(); r.steps.forEach(s => assert.equal(new Set(s.map(o => o.kind)).size, s.length)); if (!r.skies) assert.equal(new Set(all.map(o => o.kind)).size, all.length); r.steps.forEach((s, n) => { const [a, b] = CLOSET[mode].steps[n]; assert.equal(s.filter(o => o.ok).length, a); assert.equal(s.filter(o => !o.ok).length, b); }); r.steps.forEach((s, n) => { for (const o of s) assert.ok(SKIES[r.skies?.[n] || r.sky][o.ok ? 'yes' : 'no'].includes(o.kind)); }); if (r.skies) { assert.notEqual(r.skies[0], r.skies[1]); assert.ok(r.steps[1].some(o => !o.ok && o.kind === r.steps[0].find(q => q.ok).kind), 'giyilen giysi ikinci adımda yanlış seçenektir'); } }); }
});

test('hava nasıl: resimler yerinde, yazılar on dilde var', async () => {
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'weather').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.weatherWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).weatherWords.length, 7, l); }
});

test('hava nasıl: yanlışsız oynayan tam puan alır', () => {
  for (const mode in CLOSET) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = dresser(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { if (g.weatherSpots().length && g.weather_.st > .5) { wearOne(s, true); assert.equal(g.weather_.wrong, 0); } else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('hava nasıl: yanlış giysi giyilmez, iki yanlıştan sonra ipucu çıkar', () => {
  const s = dresser('usta'), { g } = s, Q = g.weather_; wearOne(s, false); assert.equal(Q.worn.length, 0); assert.equal(Q.wrong, 1); assert.equal(g.weatherHint(), -1); wearOne(s, false); assert.ok(Q.opts[g.weatherHint()].ok); assert.equal(g.weatherStars(), 1); wearOne(s, true); assert.equal(Q.worn.length, 1); assert.equal(g.weatherSpots().length, 5); tap(s, 640, 20); s.step(3); assert.equal(Q.worn.length, 1); assert.equal(Q.wrong, 2);
});

test('hava nasıl: kamerada giysi yüzü izler, geçen ve kaybolan el seçmez, yüz gidince maskot gelir', () => {
  const g = new Game('weather', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = (n, f = 640) => { for (let i = 0; i < n; i++) { g.faces = f ? [{ id: 0, p: faceAt(f, 300, 150) }, { id: 1, p: faceAt(200, 300, 60) }] : []; g.update(1 / 60, [h]); } }; pose({ x: 640, y: 30 }); g.wait = 0; go(60); const Q = g.weather_, P = g.weatherPlace();
  Q.opts = [{ kind: 'bere', ok: true }, { kind: 'simit', ok: false }, { kind: 'mont', ok: true }, { kind: 'tisort', ok: false }]; for (let i = 0; i < 4; i++) { pose(P.at(i)); go(9); } assert.equal(Q.wrong + Q.worn.length, 0); pose({ x: 640, y: 30 }); go(30); h.lost = true; pose(P.at(0)); go(60); assert.equal(Q.worn.length, 0); h.lost = false; go(45); assert.deepEqual(Q.worn.map(w => w.kind), ['bere']);
  const [a] = g.weatherOn('bere'); assert.ok(Math.abs(a.x - 640) < 5); assert.ok(a.y < 260); const [m] = g.weatherOn('mont'); assert.ok(m.y > 400 && m.s > a.s); go(60, 800); assert.ok(Math.abs(g.weatherOn('bere')[0].x - 800) < 5); assert.equal(g.weatherOn('eldiven').length, 1); go(80, 0); assert.equal(Q.face, null); assert.equal(g.weatherOn('eldiven').length, 2); assert.equal(g.turned(390, 844).weather_, Q);
});

test('hava nasıl: her ekranda seçenekler ayrı durur, yazının altında ve düğmelerin üstünde kalır', () => {
  for (const mode in CLOSET) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('weather', W, H, null, { touch: true, mode }); g.weatherDeal(); const P = g.weatherPlace(), S = g.weatherSpots(), m = `${mode} ${W}x${H}`; assert.ok(P.r > g.U * .07, `${m} ${P.r}`); S.forEach((a, i) => { assert.ok(a.x - a.r > 0 && a.x + a.r < W, m); assert.ok(a.y - a.r > P.text.y + P.text.z * .55, `${m} yazı`); assert.ok(a.y + a.r < H * .89, `${m} alt`); S.slice(i + 1).forEach(b => { const d = Math.hypot(a.x - b.x, a.y - b.y); assert.ok(d > a.r * 2.05, `${m} çakışma`); if (W === 1280) assert.ok(d >= 95, m); }); }); }
});
test('hava nasıl: kamerada giysiler yakın elin ulaştığı yerdedir, küçük telefonda yazı ve düğmelerle çakışmaz', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight];
  try { for (const mode in CLOSET) { for (const [W, H] of [[1280, 720], [1280, 590], [640, 1280], [720, 960]]) { const g = new Game('weather', W, H, null, { mode }); g.weatherDeal(); g.weather_.opts = g.weather_.list[0].steps.at(-1).map(q => ({ ...q })); const S = g.weatherSpots(), P = g.weatherPlace(); for (const [i, a] of S.entries()) { assert.ok(a.y <= H - g.U * .395, `${mode} ${W}x${H} ${a.y / H}`); assert.ok(a.y - a.r > P.text.y + P.text.z * .55); for (const b of S.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 2.02, `${mode} ${W}x${H} çakışma`); } }
    Object.assign(globalThis, { innerWidth: 667, innerHeight: 375 });
    for (const [W, H] of [[1280, 720], [1280, 676], [1558, 720]]) for (const touch of [true, false]) { const g = new Game('weather', W, H, null, { touch, mode }), m = `${mode} ${W}x${H} ${touch}`; g.weatherDeal(); g.weather_.opts = g.weather_.list[0].steps.at(-1).map(q => ({ ...q })); const P = g.weatherPlace(), S = g.weatherSpots(); assert.ok(P.text.x + P.text.w / 2 < W * .47 && P.stars.x + P.stars.r * 4 < W * .45, m); for (const [i, a] of S.entries()) { assert.ok(a.y - a.r > H * .305, `${m} üst`); assert.ok(a.y + a.r < H * .775 || a.x + a.r < W * .875, `${m} kayıt`); for (const b of S.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 2.02, `${m} çakışma`); } }
    Object.assign(globalThis, { innerWidth: old[0], innerHeight: old[1] }); } }
  finally { Object.assign(globalThis, { innerWidth: old[0], innerHeight: old[1] }); }
});
test('hava nasıl: giysinin ne işe yaradığı yazar, hava değişince giyilenler çıkar ve yeni havaya göre seçilir', async () => {
  const s = dresser('degisen'), { g } = s, Q = g.weather_, [A, B] = Q.list[0].skies; assert.equal(Q.sky, A); wearOne(s, true); assert.equal(g.weatherWord(), ORGAN_T.weatherWhy[Q.list[0].steps[0].find(o => o.ok).kind]); assert.equal(Q.worn.length, 1); s.step(170); assert.equal(Q.sky, B); assert.equal(Q.worn.length, 0); assert.equal(Q.phase, 'plan'); assert.equal(g.weatherSpots().length, 4); s.step(150); assert.equal(g.weatherWord(), ORGAN_T.weatherWords[SKY_KEYS.indexOf(B)]);
  wearOne(s, false); assert.equal(g.weatherWord(), ORGAN_T.weatherWords[3 + SKY_KEYS.indexOf(B)]); wearOne(s, true); wearOne(s, true); assert.equal(Q.phase, 'won'); s.step(120); assert.equal(g.weatherWord(), ORGAN_T.weatherWords[6]);
  const find = o => o?.weatherWhy ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, all = [...new Set(SKY_KEYS.flatMap(k => SKIES[k].yes))].sort(); for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.deepEqual(Object.keys(w.weatherWhy).sort(), all, l); assert.equal(new Set(Object.values(w.weatherWhy)).size, all.length, l); assert.ok(w.weatherShift, l); }
});
test('hava nasıl: maskot sevinince giysinin kolu da kalkar, şemsiyeyi elinde tutar; kamerada şemsiye oyuncunun elindedir', () => {
  const g = new Game('weather', 1280, 720, null, { touch: true, mode: 'usta' }); g.weatherDeal(); const Q = g.weather_, near = () => { const [u] = g.weatherOn('semsiye'), h = g.weatherOn('eldiven')[1], grip = { x: u.x - Math.sin(u.a) * u.s * .3, y: u.y + Math.cos(u.a) * u.s * .3 }; return Math.hypot(grip.x - h.x, grip.y - h.y) < u.s * .1; };
  assert.equal(g.weatherPose(), 'uzgun'); assert.deepEqual(g.weatherOn('yagmurluk')[0].up, [0, 0]); Q.worn = [{ kind: 'semsiye' }]; assert.equal(g.weatherPose(), 'merhaba'); assert.deepEqual(g.weatherOn('mont')[0].up, [0, 1]); assert.ok(near()); Q.phase = 'won'; assert.deepEqual(g.weatherOn('yagmurluk')[0].up, [1, 1]); assert.ok(near());
  Q.face = { h: 200, a: 0, gone: 0, top: { x: 640, y: 160 }, chin: { x: 640, y: 360 }, c: { x: 640, y: 260 } }; Q.hands = [{ hs: 90, c: { x: 900, y: 400 }, l: Array.from({ length: 21 }, () => ({ x: 900, y: 400 })) }]; const [u] = g.weatherOn('semsiye'); assert.ok(Math.hypot(u.x - Math.sin(u.a) * u.s * .3 - 900, u.y + Math.cos(u.a) * u.s * .3 - 400) < 2); Q.hands = []; assert.ok(g.weatherOn('semsiye')[0].x > 640);
});

// --- İlk ses ---
const listener = (mode, W = 1280, H = 720) => { const g = new Game('onset', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const hearPick = (s, ok) => { const b = s.g.onsetSpots().find(b => b.o?.ok === ok); tap(s, b.x, b.y); s.step(2); return b; };

test('ilk ses: Japonca anahtarlar hiragana yazılır, きつね sorusunda ギター çeldirici olmaz', () => {
  for (const o of ONSET.ja) assert.match(o.key, /^[ぁ-ゖ]$/, `${o.word}: ${o.key}`);
  assert.ok(alike('き', ONSET.ja.find(o => o.word === 'ギター').key, 'ja')); let seen = 0;
  for (const m of Object.keys(SOUND_RULES)) for (let i = 0; i < 200; i++) for (const q of newSounds(m, 'ja')) if (q.key === 'き') { seen++; assert.ok(!q.opts.some(o => o.word === 'ギター'), m); } assert.ok(seen > 20);
});
test('ilk ses: on dilde kelimeler resimlerle eşleşir ve sorular kurallara uyar', async () => {
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'onset').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) {
    assert.ok(ONSET[l].length >= 38 && ONSET[l].every(o => SOUND_PICS.includes(o.pic) && o.word && o.key), l); assert.equal(new Set(ONSET[l].map(o => o.word)).size, ONSET[l].length, l);
    for (const mode in SOUND_RULES) for (let i = 0; i < 40; i++) { const list = newSounds(mode, l), R = SOUND_RULES[mode]; assert.equal(list.length, 8); assert.equal(new Set(list.map(q => q.card.pic)).size, 8, `${l} ${mode} kart`); list.forEach((q, j) => { if (j) assert.notEqual(q.key, list[j - 1].key); const yes = q.opts.filter(o => o.ok); assert.equal(q.opts.length, R.n); assert.ok(yes.length >= R.yes[0] && yes.length <= R.yes[1]); assert.equal(new Set([q.card, ...q.opts].map(o => o.pic)).size, R.n + 1); for (const o of q.opts) assert.ok(o.ok ? o.key === q.key : !alike(o.key, q.key, l), `${l} ${q.card.word} ${o.word}`); }); }
    const find = o => o?.onsetWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).onsetWords; assert.equal(w.length, 4, l); assert.ok(w[1].includes('{n}') && w[2].includes('{x}') && w[3].includes('{x}'), l);
  }
  assert.ok(alike('k', 'g', 'tr') && alike('s', 'sch', 'de') && alike('か', 'が', 'ja') && alike('ch', 'tr', 'vi') && !alike('a', 'k', 'tr'));
});

test('ilk ses: yalnızca cihazda duran ses kullanılır', () => {
  const v = (lang, localService) => ({ lang, localService }); assert.equal(voiceFor('tr', [v('tr-TR', false), v('en-US', true)]), null); assert.equal(voiceFor('tr', [v('tr-TR', false), v('tr_TR', true)]).lang, 'tr_TR'); assert.equal(voiceFor('en', [v('en-GB', true), v('en-US', true)]).lang, 'en-US'); assert.equal(voiceFor('pt', []), null);
});

test('ilk ses: yanlışsız oynayan tam puan alır', () => {
  for (const mode in SOUND_RULES) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = listener(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { if (g.onsetSpots().length && g.onset_.t > .5) { hearPick(s, true); assert.equal(g.onset_.wrong, 0); } else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 24, mode); }
});

test('ilk ses: yanlış resim yıldız düşürür, iki yanlıştan sonra ipucu çıkar', () => {
  const s = listener('usta'), { g } = s, Q = g.onset_; hearPick(s, false); assert.equal(Q.wrong, 1); assert.equal(g.onsetHint(), -1); assert.equal(g.onsetSpots().length, 5); hearPick(s, false); assert.ok(Q.opts[g.onsetHint()].ok); assert.equal(g.onsetStars(), 1); const left = g.onsetLeft(); hearPick(s, true); assert.equal(g.onsetLeft(), left - 1); tap(s, 640, 20); s.step(3); assert.equal(Q.wrong, 2);
});

test('ilk ses: kamerada geçen ve kaybolan el seçmez, duran el bir kez seçer', () => {
  const g = new Game('onset', 1280, 720, null, { mode: 'usta' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 20 }); g.wait = 0; go(60); const Q = g.onset_, P = g.onsetPlace(), picked = () => Q.opts.filter(o => o.at).length;
  for (let i = 0; i < 6; i++) { pose(P.at(i)); go(9); } assert.equal(picked(), 0); pose({ x: 640, y: 20 }); go(40); h.lost = true; pose(P.at(1)); go(60); assert.equal(picked(), 0); h.lost = false; go(120); assert.equal(picked(), 1); assert.ok(Q.opts[1].at); assert.equal(g.turned(390, 844).onset_, Q);
});

test('ilk ses: her ekranda kart ve resimler ayrı durur, yazının altında ve düğmelerin üstünde kalır', () => {
  for (const mode in SOUND_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('onset', W, H, null, { touch: true, mode }); g.onsetDeal(); g.onset_.voice = true; const P = g.onsetPlace(), S = g.onsetSpots(), m = `${mode} ${W}x${H}`; assert.equal(S.length, SOUND_RULES[mode].n + 1); assert.ok(P.r > g.U * .08, `${m} ${P.r}`); assert.ok(P.card.y - P.card.r > P.text.y + P.text.z * .55, `${m} yazı`); S.forEach((a, i) => { assert.ok(a.x - a.r > 0 && a.x + a.r < W, m); assert.ok(a.y + a.r < H * .89, `${m} alt`); S.slice(i + 1).forEach(b => { assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > a.r + b.r, `${m} çakışma`); if (W === 1280) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 95, m); }); }); }
});

// --- Sözcük eşleri ---
const pupil = (mode, W = 1280, H = 720, kind = 'en') => { const g = new Game('lingo', W, H, null, { touch: true, mode, kind }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const pickWord = (s, ok, w = 0) => { const b = s.g.lingoSpots().find(b => b.w === w && b.o?.ok === ok); tap(s, b.x, b.y); s.step(2); return b; };

test('sözcük eşleri: on dilde sözcükler tekrarsızdır, her dil çiftinde yeterince resim vardır', async () => {
  for (const a of LINGO_LANGS) { const v = Object.values(LEXICON[a]); assert.equal(new Set(v).size, v.length, a); assert.ok(Object.keys(LEXICON[a]).every(k => SOUND_PICS.includes(k)), a); for (const b of LINGO_LANGS) if (a !== b) assert.ok(lingoPool(a, b).length >= 35, a + b); }
  assert.equal(romaji('きかんしゃ'), 'kikansha'); assert.equal(romaji('ちょうちょ'), 'choucho'); assert.equal(romaji('ボール'), 'booru'); assert.equal(romaji('ロケット'), 'roketto'); assert.equal(romaji('トランペット'), 'toranpetto'); assert.equal(romaji('マッチ'), 'matchi'); assert.equal(romaji('ざっし'), 'zasshi'); assert.ok(Object.values(LEXICON.ja).every(w => /^[a-z]{3,}$/.test(romaji(w))));
  for (const l of LINGO_LANGS) { const L = (await import(`../src/i18n/diller/${l}.js`)), find = (o, k) => o?.[k] ? o : o && typeof o === 'object' ? Object.values(o).map(v => find(v, k)).find(Boolean) : null, w = find({ ...L }, 'lingoWords').lingoWords, V = find({ ...L }, 'versions').versions.lingo; assert.equal(w.length, 4, l); assert.ok(w[2].includes('{l}'), l); for (const k of LINGO_LANGS) assert.ok(V[k], l + k); assert.ok(V.title, l); }
});

test('sözcük eşleri: altı yeni sözcük, sonra yanılınanlar; hiçbiri art arda gelmez', () => {
  for (let i = 0; i < 12; i++) { const s = pupil('resim', 1280, 720, LINGO_LANGS.filter(l => l !== 'tr')[i % 9]), { g } = s, seen = []; let n = 0, k = -1; while (!g.over && n++ < 900) { const Q = g.lingo_; if (g.lingoSpots().length && Q.t > .5) { if (Q.k !== k) { k = Q.k; seen.push(Q.pic); assert.equal(Q.sides[0].opts.filter(o => o.ok).length, 1); assert.equal(new Set(Q.sides[0].opts.map(o => o.pic)).size, 4); if (k === 1 || k === 3) { pickWord(s, false); continue; } } pickWord(s, true); } else s.step(10); } assert.ok(g.over); assert.equal(seen.length, 10); assert.equal(new Set(seen.slice(0, 6)).size, 6); assert.ok(seen.slice(6).includes(seen[1]) && seen.slice(6).includes(seen[3])); assert.equal(new Set(seen.slice(6)).size, 4); seen.forEach((p, j) => assert.notEqual(p, seen[j - 1])); assert.equal(g.score, 28); }
});

test('sözcük eşleri: yanlışsız oynayan tam puan alır', () => {
  for (const mode of ['resim', 'ceviri', 'sozcuk']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = pupil(mode, W, H, 'ja'), { g } = s; let n = 0; while (!g.over && n++ < 900) if (g.lingoSpots().length && g.lingo_.t > .5) pickWord(s, true); else s.step(10); assert.ok(g.over, mode); assert.equal(g.score, 30, mode); }
});

test('sözcük eşleri: iki kişide ilk bulan puanı alır, yanılan kısa süre bekler', () => {
  const s = pupil('iki'), { g } = s; let Q = g.lingo_; pickWord(s, false, 0); assert.ok(Q.sides[0].wait > 1); assert.equal(g.lingoSpots().filter(b => b.w === 0).length, 0); assert.equal(g.lingoSpots().filter(b => b.w === 1).length, 3); pickWord(s, true, 1); assert.deepEqual(Q.pts, [0, 1]); assert.equal(Q.phase, 'won');
  let n = 0; while (!g.over && n++ < 900) { Q = g.lingo_; if (g.lingoSpots().length && Q.t > .5) pickWord(s, true, Q.k % 3 ? 0 : 1); else s.step(10); } assert.ok(g.over); assert.deepEqual(Q.pts, [6, 3]); assert.equal(g.score, 6);
});

test('sözcük eşleri: kamerada geçen ve kaybolan el seçmez, iki el aynı anda oynayabilir', () => {
  const g = new Game('lingo', 1280, 720, null, { mode: 'iki' }), hand = () => ({ hs: 90, l: [] }), a = hand(), b = hand(), pose = (h, p) => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [a, b]); }; pose(a, { x: 300, y: 20 }); pose(b, { x: 900, y: 20 }); g.wait = 0; go(60); const Q = g.lingo_, P = g.lingoPlace(), right = w => Q.sides[w].opts.findIndex(o => o.ok), wrong = w => Q.sides[w].opts.findIndex(o => !o.ok);
  for (let i = 0; i < 3; i++) { pose(a, P.at(i, 0)); pose(b, P.at(i, 1)); go(9); } assert.ok(Q.sides.every(s => s.opts.every(o => !o.at))); pose(a, { x: 300, y: 20 }); pose(b, { x: 900, y: 20 }); go(40);
  a.lost = true; pose(a, P.at(right(0), 0)); go(60); assert.equal(Q.phase, 'plan'); a.lost = false; pose(a, P.at(wrong(0), 0)); go(10); pose(b, P.at(right(1), 1)); go(45); assert.equal(Q.phase, 'won'); assert.equal(Q.by, 1); assert.ok(Q.sides[0].wait > 0); assert.equal(g.turned(390, 844).lingo_, Q);
});

test('sözcük eşleri: iki yanlıştan sonra ipucu çıkar', () => { const s = pupil('ceviri'), { g } = s; pickWord(s, false); assert.ok(!g.lingoHint()); pickWord(s, false); assert.ok(g.lingoHint()); assert.equal(g.lingoStars(), 1); tap(s, 640, 20); s.step(3); assert.equal(g.lingo_.wrong, 2); });

test('sözcük eşleri: her ekranda seçenekler ayrı durur, yazının altında ve düğmelerin üstünde kalır', () => {
  for (const mode of ['resim', 'ceviri', 'sozcuk', 'iki']) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('lingo', W, H, null, { touch: true, mode }); g.lingoDeal(); g.lingo_.voice = true; const P = g.lingoPlace(), S = g.lingoSpots(), m = `${mode} ${W}x${H}`; assert.ok(P.hh > g.U * .042 && P.hw > g.U * .07, `${m} ${P.hw} ${P.hh}`); assert.ok(P.ask.y - P.ask.hh > P.text.y + P.text.z * .55, `${m} yazı`); S.forEach((a, i) => { assert.ok(a.x - a.hw > 0 && a.x + a.hw < W, m); if (mode === 'iki' && a.o) assert.ok(a.w ? a.x - a.hw > W / 2 : a.x + a.hw < W / 2, m); assert.ok(a.y + a.hh < H * .89, `${m} alt`); S.slice(i + 1).forEach(b => { assert.ok(Math.abs(a.x - b.x) > a.hw + b.hw || Math.abs(a.y - b.y) > a.hh + b.hh, `${m} çakışma`); if (W === 1280) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (H < 700 ? 85 : 95), `${m} ara`); }); }); }
});

// --- Dedektif odası ---
const sleuthing = (mode, W = 1280, H = 720) => { const g = new Game('sleuth', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const pressSpot = (s, id) => { const b = s.g.sleuthSpots().find(b => b.id === id); assert.ok(b, id); tap(s, b.x, b.y); s.step(2); }, dialIn = (s, code, w = 0) => { code.forEach((v, i) => { for (let k = 0; k < 9 && s.g.sleuth_.sides[w].dial[i] !== v; k++) pressSpot(s, `${w}:${i}:1`); }); pressSpot(s, w + ':kol'); }, searchRoom = s => { const Q = s.g.sleuth_; Q.things.forEach((o, i) => { if (o.clue >= 0) pressSpot(s, 'e' + i); }); s.step(130); assert.equal(Q.phase, 'coz'); };

test('dedektif odası: her şifre yalnızca kâğıtlarda yazandan çözülür', async () => {
  for (const mode in SLEUTH_RULES) for (let i = 0; i < 400; i++) { const c = newCase(mode), n = SLEUTH_RULES[mode].n; assert.equal(c.code.length, n); assert.equal(new Set(c.code).size, n); const got = c.clues.map(k => k.kind === 'komsu' ? null : solveClue(k)); c.clues.forEach((k, j) => { if (k.kind === 'komsu') { assert.notEqual(k.of, j); assert.notEqual(got[k.of], null); got[j] = solveClue(k, got); } }); assert.deepEqual(got, c.code, JSON.stringify(c)); assert.ok(c.clues.filter(k => k.kind === 'komsu').length === (mode === 'zor' ? 1 : 0)); for (const k of c.clues) { if (k.kind === 'zar') assert.ok(k.a >= 1 && k.a <= 6 && k.b >= 1 && k.b <= 6); if (k.row) assert.ok(k.row.filter(v => v === null).length === 1 && k.row.every(v => v === null || v > 0)); } }
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'sleuth').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.sleuthWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).sleuthWords; assert.equal(w.length, 6, l); assert.ok(w[0].includes('{n}'), l); }
});

test('dedektif odası: yanlışsız çözen tam puan alır', () => {
  for (const mode of ['kolay', 'zor']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = sleuthing(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 900) { const Q = g.sleuth_; if (Q.phase === 'ara' && Q.t > .5 && g.sleuthLeft()) searchRoom(s); else if (Q.phase === 'coz' && Q.t > .5) dialIn(s, Q.code); else s.step(10); } assert.ok(g.over, mode); assert.equal(g.score, 15, mode); }
});

test('dedektif odası: boş eşya ceza vermez, yanlış şifre yıldız düşürür ve haneleri gösterir', () => {
  const s = sleuthing('kolay'), { g } = s, Q = g.sleuth_; pressSpot(s, 'e' + Q.things.findIndex(o => o.clue < 0)); assert.equal(g.sleuthLeft(), 3); assert.equal(g.sleuthStars(), 3); searchRoom(s); s.step(40); const bad = [Q.code[0], Q.code[1], Q.code[2] % 9 + 1]; dialIn(s, bad); assert.equal(Q.phase, 'coz'); assert.deepEqual(Q.sides[0].ok, [true, true, false]); assert.equal(g.sleuthStars(), 2); assert.equal(g.sleuthHint(), -1); s.step(40); pressSpot(s, '0:kol'); assert.equal(g.sleuthHint(), 2); s.step(40); pressSpot(s, '0:2:-1'); assert.equal(Q.sides[0].dial[2], Q.code[2]); pressSpot(s, '0:kol'); assert.equal(Q.phase, 'won'); assert.equal(g.score, 1);
});

test('dedektif odası: iki kişide ilk çözen puanı alır, yanılan bekler', () => {
  const s = sleuthing('iki'), { g } = s; let Q = g.sleuth_; assert.equal(Q.phase, 'coz'); pressSpot(s, '0:kol'); assert.ok(Q.sides[0].wait > 2); assert.ok(g.sleuthSpots().every(b => b.w === 1)); dialIn(s, Q.code, 1); assert.deepEqual(Q.pts, [0, 1]); let n = 0; while (!g.over && n++ < 900) { Q = g.sleuth_; if (Q.phase === 'coz' && Q.t > .5) dialIn(s, Q.code, Q.k % 2); else s.step(10); } assert.ok(g.over); assert.deepEqual(Q.pts, [2, 3]); assert.equal(g.score, 3);
});

test('dedektif odası: kamerada geçen ve kaybolan el seçmez, okta duran parmak rakamı ilerletir, kol bir kez çekilir', () => {
  const g = new Game('sleuth', 1280, 720, null, { mode: 'iki' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, off = { x: 640, y: 20 }; pose(off); g.wait = 0; go(60); const Q = g.sleuth_, S = Q.sides[0], at = id => g.sleuthSpots().find(b => b.id === id);
  for (const b of g.sleuthSpots()) { pose(b); go(6); } assert.deepEqual(S.dial, [1, 1, 1]); assert.equal(S.wait, 0); pose(off); go(40); h.lost = true; pose(at('0:0:1')); go(60); assert.equal(S.dial[0], 1); h.lost = false; go(100); assert.equal(S.dial[0], 4); pose(off); go(40); pose(at('0:kol')); go(40); assert.ok(S.wait > 2); go(200); assert.equal(S.wait, 0); assert.ok(S.no > 3); assert.equal(g.turned(390, 844).sleuth_, Q);
});

test('dedektif odası: her ekranda eşyalar, kâğıtlar ve oklar ayrı durur', () => {
  for (const mode in SLEUTH_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('sleuth', W, H, null, { touch: true, mode }); g.sleuthDeal(); const P = g.sleuthPlace(), m = `${mode} ${W}x${H}`; for (const phase of mode === 'iki' ? ['coz'] : ['ara', 'coz']) { g.sleuth_.phase = phase; const S = g.sleuthSpots(), all = [...S, ...(phase === 'coz' ? g.sleuth_.clues.map((_, i) => ({ ...P.cards.at(i), hw: P.cards.hw, hh: P.cards.hh })) : [])]; all.forEach((a, i) => { assert.ok(a.x - a.hw > 0 && a.x + a.hw < W, `${m} ${phase} yan ${i}`); assert.ok(a.y - a.hh > P.text.y + P.text.z * .55, `${m} yazı ${i}`); assert.ok(a.y + a.hh < H * .89, `${m} alt ${i}`); all.slice(i + 1).forEach(b => { assert.ok(Math.abs(a.x - b.x) >= a.hw + b.hw || Math.abs(a.y - b.y) >= a.hh + b.hh, `${m} ${phase} çakışma ${a.id} ${b.id}`); if (W === 1280 && H === 720 && a.id && b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 95, `${m} ara ${a.id} ${b.id} ${Math.hypot(a.x - b.x, a.y - b.y)}`); }); }); for (const b of S) assert.ok(b.hh > g.U * .025 && b.hw > g.U * .038, `${m} küçük ${b.id} ${b.hw} ${b.hh}`); } }
});

// --- Dinozor kazısı ---
const digging = (mode, W = 1280, H = 720) => { const g = new Game('dig', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(40); return { g, t, step }; };
// Kazı alanını soldan sağa, yukarıdan aşağıya basılı parmakla süpürür; until doğru olunca durur.
const sweepAll = (s, until) => { const { site: S } = s.g.digPlace(), r = DIG_RULES[s.g.mode.id].brush * S.h; s.t.press(1, S.x - S.w * .45, S.y - S.h * .42); s.step(2); let side = 1; for (let y = S.y - S.h * .42; y < S.y + S.h * .46 && !until(); y += r * 1.3, side = -side) for (let k = 0; k <= 12 && !until(); k++) { s.t.move(1, S.x + side * S.w * .45 * (k / 6 - 1), y); s.step(1); } s.t.release(1); s.step(2); };
const pickDino = (s, id) => { const b = s.g.digSpots().find(b => b.dino === id); assert.ok(b, id); tap(s, b.x, b.y); s.step(2); };

test('dinozor kazısı: kartlar doğru dinozoru bir kez içerir, resimler ve on dilin adları hazırdır', async () => {
  for (const mode in DIG_RULES) for (let i = 0; i < 300; i++) { const d = i % FOSSILS.length, c = newDig(mode, d), me = FOSSILS[d]; assert.equal(c.length, DIG_RULES[mode].cards); assert.equal(new Set(c).size, c.length); assert.ok(c.includes(me.id)); const like = c.filter(id => me.like.includes(id)).length; if (mode === 'bas') assert.ok(SKULLS.every(g => c.filter(id => g.includes(id)).length < 2)); else if (mode === 'kolay') assert.equal(like, 0); else assert.ok(like >= 1); }
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'dig').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k); for (const f of FOSSILS) for (const l of f.like) assert.ok(FOSSILS.some(o => o.id === l && o !== f));
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.digWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(w.digWords.length, 5, l); assert.equal(new Set(w.digWhy).size, FOSSILS.length, l); assert.equal(w.digWhy.length, FOSSILS.length, l); assert.equal(new Set(w.digNames).size, FOSSILS.length, l); }
});

test('dinozor kazısı: toprağı süpürüp doğru bilen her ekranda tam puan alır', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = digging('kolay', W, H), { g } = s; let n = 0; const seen = new Set(); while (!g.over && n++ < 900) { const Q = g.dig_; seen.add(Q.me); if (Q.phase === 'kaz' && Q.t > .4 && Q.ask === 0) { assert.equal(g.digSpots().length, 0); sweepAll(s, () => Q.phase !== 'kaz'); assert.equal(Q.phase, 'sor', `${W}x${H} ${Q.dug}`); } else if (Q.phase === 'sor' && Q.t > 1) pickDino(s, Q.me); else s.step(10); } assert.ok(g.over); assert.equal(g.score, 15); assert.equal(seen.size, 5); }
});

test('dinozor kazısı: zor sürümde az kazan çok yıldız alır, yanlış kart yıldız düşürür', () => {
  for (const [until, wrong, stars] of [[.2, 0, 3], [.5, 0, 2], [.9, 0, 1], [.2, 1, 2], [.2, 3, 1]]) { const s = digging('zor'), { g } = s, Q = g.dig_; s.step(30); sweepAll(s, () => Q.dug >= until); assert.equal(Q.phase, 'kaz'); for (let i = 0; i < wrong; i++) { pickDino(s, Q.cards.find(c => c !== Q.me && !Q.out.includes(c))); s.step(5); } assert.equal(g.digSpots().length, 4 - wrong); if (wrong > 1) assert.equal(Q.cards[g.digHint()], Q.me); pickDino(s, Q.me); assert.equal(Q.phase, 'won'); assert.equal(g.score, stars, `${until} ${wrong}`); s.step(60); assert.ok(Q.sand.every(v => v === 0)); }
});

test('dinozor kazısı: duran, kaybolan ve bir anda sıçrayan el toprak kaldırmaz', () => {
  const g = new Game('dig', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }, pose = (x, y) => { h.l = Array.from({ length: 21 }, (_, i) => ({ x, y: y + (i === 0 ? 90 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose(20, 20); g.wait = 0; go(60); const Q = g.dig_, { site: S, card: c } = g.digPlace();
  pose(S.x, S.y); go(30); assert.equal(Q.dug, 0); h.lost = true; pose(S.x + 60, S.y); go(5); assert.equal(Q.dug, 0); h.lost = false; go(3); pose(S.x + 120, S.y); go(3); assert.ok(Q.dug > .01); const d = Q.dug; go(60); assert.equal(Q.dug, d);
  // Kartın üstünden geçmek seçmez, beklemek seçer; parmak çekilmeden ikinci kez seçilmez.
  const w = Q.cards.findIndex(id => id !== Q.me), p = c.at(w); pose(p.x, p.y); go(8); pose(20, 20); go(40); assert.equal(Q.out.length, 0); pose(p.x, p.y); go(50); assert.deepEqual(Q.out, [Q.cards[w]]); go(100); assert.equal(Q.out.length, 1); const r = c.at(Q.cards.indexOf(Q.me)); pose(r.x, r.y); go(50); assert.equal(Q.phase, 'won'); assert.equal(g.turned(390, 844).dig_, Q);
});

test('dinozor kazısı: her ekranda kazı alanı ve kartlar ayrı durur', () => {
  for (const mode in DIG_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('dig', W, H, null, { touch: true, mode }); g.digDeal(); for (const ask of [0, 1]) { const P = g.digPlace(ask), n = DIG_RULES[mode].cards, m = `${mode} ${W}x${H} ${ask}`, all = [{ ...P.site, hw: P.site.w / 2, hh: P.site.h / 2 }, ...(ask ? Array.from({ length: n }, (_, i) => ({ ...P.card.at(i), hw: P.card.hw, hh: P.card.hh })) : [])]; all.forEach((a, i) => { assert.ok(a.x - a.hw > 0 && a.x + a.hw < W * .98, `${m} yan ${i}`); assert.ok(a.y - a.hh > P.text.y + P.text.z * .5, `${m} yazı ${i}`); assert.ok(a.y + a.hh < H * .89, `${m} alt ${i}`); if (i) assert.ok(a.hw > g.U * .09 && a.hh > g.U * .09, `${m} küçük ${a.hw} ${a.hh}`); all.slice(i + 1).forEach((b, j) => { assert.ok(Math.abs(a.x - b.x) >= a.hw + b.hw || Math.abs(a.y - b.y) >= a.hh + b.hh, `${m} çakışma ${i} ${j}`); if (W === 1280 && H === 720) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 95); }); }); } }
});

test('dinozor kazısı: küçük telefonda yazı, kartlar ve düğmeler üst üste binmez', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight];
  try { for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) for (const touch of [true, false]) for (const mode in DIG_RULES) { [globalThis.innerWidth, globalThis.innerHeight] = [w, h]; const k = 720 / h, W = w * k, H = 720, g = new Game('dig', W, H, null, { touch, mode }); g.digDeal(); const P = g.digPlace(1), n = DIG_RULES[mode].cards, m = `${w}x${h} ${mode}`; const label = 116 * k;
    assert.ok(P.top >= label, `${m} sürüm yazısı`); assert.ok(P.text.x + P.text.w / 2 < W * .47, `${m} yazı ile büyüteç`); assert.ok(P.text.y + P.text.h / 2 < P.site.y - P.site.h / 2, `${m} yazı ile kazı`);
    for (let i = 0; i < n; i++) { const c = P.card.at(i); assert.ok(c.y - P.card.hh >= label && c.x + P.card.hw < W - 74 * k, `${m} kart ${i}`); assert.ok(c.x - P.card.hw > P.site.x + P.site.w / 2, `${m} kart kazıda`); } } } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});

test('dinozor kazısı: kamerada ekranın altına inmeden kazı biter, kayıp el halka çizmez', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) for (const mode of ['kolay', 'bas']) { const g = new Game('dig', W, H, null, { mode }), h = { hs: 90, l: [] }, low = H - g.U * .4, pose = (x, y) => { h.l = Array.from({ length: 21 }, (_, i) => ({ x, y: Math.min(low, y) + (i === 0 ? 90 : 0) })); }; g.wait = 0; pose(20, 20); for (let i = 0; i < 40; i++) g.update(1 / 60, [h]); const Q = g.dig_, S = g.digPlace().site;
    for (let y = S.y - S.h * .45; y < S.y + S.h * .5 && Q.phase === 'kaz'; y += S.h * .1) for (let k = 0; k <= 24; k++) { pose(S.x + S.w * .45 * Math.cos(k / 12 * Math.PI), y); g.update(1 / 60, [h]); }
    assert.equal(Q.phase, 'sor', `${W}x${H} ${Q.dug}`); for (let i = 0; i < 60; i++) g.update(1 / 60, []); for (const b of g.digSpots()) assert.ok(b.y - b.hh * .6 < low, 'kart erişimi');
    let arcs = 0; const x = new Proxy({}, { get: (_, k) => k === 'arc' ? () => arcs++ : () => {}, set: () => true }); h.lost = true; g.digFront(x, [h]); assert.equal(arcs, 0); h.lost = false; g.digFront(x, [h]); assert.ok(arcs > 0); }
});

test('dinozor kazısı: başını bul sürümü her ekranda biter, yanlış baş yıldız düşürür', () => {
  for (const f of FOSSILS) { const [a, b, r] = DIG_HEADS[f.id]; assert.ok(Math.abs(a) < 80 && Math.abs(b) < 80 && r > 15 && r < 50, f.id); }
  for (const [W, H] of [[1280, 720], [640, 1280]]) { const s = digging('bas', W, H), { g } = s; let n = 0, wrong = 0; while (!g.over && n++ < 900) { const Q = g.dig_; if (Q.phase === 'kaz' && Q.t > .4 && Q.ask === 0) { sweepAll(s, () => Q.phase !== 'kaz'); assert.equal(Q.phase, 'sor'); assert.equal(g.digWord(), ORGAN_T.digWords[4]); assert.equal(g.digCloseups().length, Q.ask < .9 ? 0 : 3); } else if (Q.phase === 'sor' && Q.t > 1) { if (!wrong++) pickDino(s, Q.cards.find(c => c !== Q.me)); else pickDino(s, Q.me); } else s.step(10); } assert.ok(g.over); assert.equal(g.score, 14); }
});

test('dinozor kazısı: duran çocuğa kalan toprak gösterilir, bilinince film dokununca geçer', () => {
  const s = digging('kolay'), { g } = s, Q = g.dig_, S = g.digPlace().site; for (let r = 0; r < 6; r++) { const y = S.y - S.h / 2 + S.h * (r + .5) / 12; g.digSweep({ x: S.x - S.w * .45, y }, { x: S.x + S.w * .45, y: y + 1 }); } assert.ok(Q.dug > .3 && Q.dug < .7); assert.ok(g.digLeft().v > 0); sweepAll(s, () => Q.phase !== 'kaz'); s.step(60); pickDino(s, Q.me); assert.equal(Q.phase, 'won'); s.step(30); assert.equal(g.dig_, Q); s.step(60); tap(s, S.x, S.y); s.step(2); assert.notEqual(g.dig_, Q);
});

// --- Sihirli fener ---
const lighting = (mode, W = 1280, H = 720) => { const g = new Game('lamp', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(60); return { g, t, step }; };
const lightOn = (s, id) => { const b = s.g.lampSpots().find(b => b.id === id); assert.ok(b, id); tap(s, b.x, b.y); s.step(2); };
// Gördüğü hayvanı bekler, görmediği yeri geçer; saklanma yerlerini önceden bilmez.
const huntNight = s => { const { g } = s, Q = g.lamp_, hard = g.mode.id === 'renk'; for (let r = 0; r < 4 && Q.phase === 'ara'; r++) for (let i = 0; i < LAMP_SPOTS && Q.phase === 'ara'; i++) { lightOn(s, 'y' + i); s.step(18); const here = () => Q.beasts.find(b => b.at === i && !b.found); if (hard && here()) for (let c = 0; c < 3 && g.lampBlack(); c++) lightOn(s, 'f' + (Q.color + 1) % 3); for (let n = 0; n < 70 && here() && Q.phase === 'ara'; n++) s.step(1); } };

test('sihirli fener: her gecenin hayvanları ayrı yerdedir, on dilin yazıları hazırdır', async () => {
  for (const mode in LAMP_RULES) for (let r = 0; r < 60; r++) { const g = new Game('lamp', 1280, 720, null, { touch: true, mode }); for (let k = 0; k < 5; k++) { g.lampDeal(); const B = g.lamp_.beasts; assert.equal(B.length, LAMP_RULES[mode].n[k]); assert.equal(new Set(B.map(b => b.at)).size, B.length); assert.equal(new Set(B.map(b => b.pic)).size, B.length); assert.ok(B.every(b => b.at < LAMP_SPOTS && (mode === 'renk' ? b.c >= 0 && b.c < 3 : b.c === -1))); assert.equal(B.filter(b => b.shy).length, k >= LAMP_RULES[mode].shy ? 1 : 0); if (mode === 'renk') assert.equal(new Set(B.map(b => b.c)).size, 3); } }
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'lamp').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.lampWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null, w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).lampWords; assert.equal(w.length, 4, l); assert.ok(w[0].includes('{n}'), l); }
});

test('sihirli fener: ormanı sırayla tarayan pil yarılanmadan hepsini bulur', () => {
  for (const mode in LAMP_RULES) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = lighting(mode, W, H), { g } = s; let n = 0; while (!g.over && n++ < 200) { const Q = g.lamp_; if (Q.phase === 'ara' && Q.t > .8) { huntNight(s); assert.equal(Q.phase, 'sabah', `${mode} ${W}x${H} ${Q.k}`); } else s.step(10); } assert.ok(g.over); assert.equal(g.score, 15, `${mode} ${W}x${H}`); }
});

test('sihirli fener: ürkek hayvan bir kez kaçar, biten pil yalnızca yıldız düşürür', () => {
  const s = lighting('kolay'), { g } = s; g.lampDeal(); g.lampDeal(); const Q = g.lamp_; assert.equal(Q.k, 2); Q.light = { x: 0, y: 0 }; s.step(60); const b = Q.beasts.find(b => b.shy), from = b.at; lightOn(s, 'y' + from); s.step(30); assert.notEqual(b.at, from); assert.equal(b.found, 0); assert.equal(b.shy, false); s.step(50); lightOn(s, 'y' + b.at); s.step(60); assert.ok(b.found); Q.power = 0; assert.equal(g.lampStars(), 1); huntNight(s); assert.equal(Q.phase, 'sabah'); assert.equal(g.score, 1);
});

test('sihirli fener: hayvan yalnızca kendi renginde bulunur', () => {
  const s = lighting('renk'), { g } = s, Q = g.lamp_, b = Q.beasts[0], wrong = (b.c + 1) % 3; lightOn(s, 'f' + wrong); assert.equal(Q.color, wrong); const light = { ...Q.light }; lightOn(s, 'y' + b.at); s.step(120); assert.equal(b.found, 0); assert.ok(g.lampBlack()); assert.notDeepEqual(Q.light, light); lightOn(s, 'f' + b.c); assert.ok(!g.lampBlack()); s.step(60); assert.ok(b.found);
});

test('sihirli fener: kamerada kaybolan el bulmaz, renk düğmesi beklemeyle basılır', () => {
  const g = new Game('lamp', 1280, 720, null, { mode: 'renk' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, off = { x: 640, y: 20 }; pose(off); g.wait = 0; go(90); const Q = g.lamp_, P = g.lampPlace(), b = Q.beasts[0]; Q.color = b.c; const next = (b.c + 1) % 3;
  pose(P.lamps[next]); go(10); assert.equal(Q.color, b.c); go(40); assert.equal(Q.color, next); pose(off); go(20); pose(P.lamps[b.c]); go(60); assert.equal(Q.color, b.c); pose(P.at(b.at)); h.lost = true; go(90); assert.equal(b.found, 0); h.lost = false; go(90); assert.ok(b.found); assert.equal(g.turned(390, 844).lamp_, Q);
});

test('sihirli fener: her ekranda saklanma yerleri ve renk düğmeleri ayrı durur', () => {
  for (const mode in LAMP_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('lamp', W, H, null, { touch: true, mode }); g.lampDeal(); const P = g.lampPlace(), S = g.lampSpots(), m = `${mode} ${W}x${H}`; assert.equal(S.length, LAMP_SPOTS + (mode === 'renk' ? 3 : 0)); S.forEach((a, i) => { assert.ok(a.x - a.r > 0 && a.x + a.r < W * .98, `${m} yan ${a.id}`); assert.ok(a.y - a.r > P.text.y + P.text.z * .5, `${m} yazı ${a.id}`); assert.ok(a.y + a.r < H * .89, `${m} alt ${a.id}`); assert.ok(a.r > g.U * .055, `${m} küçük ${a.id} ${a.r / g.U}`); S.slice(i + 1).forEach(b => { const d = Math.hypot(a.x - b.x, a.y - b.y); assert.ok(d > (a.r + b.r) * .9, `${m} çakışma ${a.id} ${b.id}`); if (W === 1280 && H === 720) assert.ok(d >= 95, `${m} ara ${a.id} ${b.id} ${d}`); }); }); }
});

// --- Nokta ve kutu ---
const fencing = (mode, W = 1280, H = 720) => { const g = new Game('boxes', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(40); return { g, t, step }; };
const putFence = (s, i) => { const c = s.g.boxesSpots().find(c => c.i === i); assert.ok(c, 'çit ' + i); tap(s, c.x, c.y); s.step(1); assert.equal(s.g.boxes_.up[i], 1); };
// Tahtayı tek başına, robotun kendi kurallarıyla oynatır; kazananı verir.
const boxMatch = (a, b, first) => { const R = BOX_RULES.zor, F = fences(R.cols, R.rows), n = 15, up = F.map(() => 0), pts = [0, 0], S = () => { const q = Array(n).fill(0); F.forEach((f, i) => { if (up[i]) f.boxes.forEach(b => q[b]++); }); return q; }; let who = first, before = S(); while (up.includes(0)) { const i = robotFence(who ? b : a, F, up, n); assert.equal(up[i], 0); up[i] = 1; const now = S(), got = now.filter((v, k) => v === 4 && before[k] < 4).length; before = now; pts[who] += got; if (!got) who = 1 - who; } assert.equal(pts[0] + pts[1], n); return pts; };

test('nokta ve kutu: her bahçenin dört çiti vardır, on dilin yazıları hazırdır', async () => {
  for (const mode in BOX_RULES) { const { cols, rows } = BOX_RULES[mode], F = fences(cols, rows), n = Array(cols * rows).fill(0); F.forEach(f => { assert.ok(f.boxes.length === 1 || f.boxes.length === 2); f.boxes.forEach(b => n[b]++); }); assert.ok(n.every(v => v === 4)); assert.equal(F.length, cols * (rows + 1) + rows * (cols + 1)); assert.equal(n.length % 2, 1); }
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'boxes').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const find = o => o?.boxesWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).boxesWords.length, 9, l); }
});

test('nokta ve kutu: zor robot kolayı açıkça yener, hazır bahçeyi almadan geçmez', () => {
  // Zor robot maçların %87,7'sini alır (347 bin maçta ölçüldü). 200 maçta şans payı büyüktü, 2000 maçta %82,5 sınırına şansla inilmez.
  let won = 0; for (let i = 0; i < 2000; i++) { const p = boxMatch('zor', 'kolay', i % 2); if (p[0] > p[1]) won++; } assert.ok(won > 1650, String(won));
  const F = fences(3, 3), up = F.map(() => 0), four = F.map((f, i) => [f, i]).filter(([f]) => f.boxes.includes(0)).map(([, i]) => i); four.slice(0, 3).forEach(i => { up[i] = 1; }); for (let i = 0; i < 40; i++) assert.equal(robotFence('zor', F, up, 9), four[3]); assert.equal(gift(F, F.map(() => 0), 9, 0), 0); const two = F.map(() => 0); four.slice(0, 2).forEach(i => { two[i] = 1; }); assert.ok(gift(F, two, 9, four[2]) >= 1);
});

test('nokta ve kutu: iki kişide kapatan bahçeyi alır ve bir daha oynar, sonunda çok bahçesi olan kazanır', () => {
  const s = fencing('iki'), { g } = s, Q = g.boxes_, box = Q.F.map((f, i) => [f, i]).filter(([f]) => f.boxes.includes(0)).map(([, i]) => i); assert.equal(Q.turn, 0); putFence(s, box[0]); assert.equal(Q.turn, 1); putFence(s, box[1]); putFence(s, box[2]); assert.equal(Q.turn, 1); putFence(s, box[3]); assert.equal(Q.turn, 1); assert.deepEqual(Q.pts, [0, 1]); assert.equal(Q.own[0], 1);
  let n = 0; while (Q.phase === 'oyun' && n++ < 60) putFence(s, g.boxesSpots()[0].i); assert.equal(Q.pts[0] + Q.pts[1], 15); assert.equal(g.score, Math.max(...Q.pts)); assert.equal(Q.pts[Q.won], g.score); s.step(200); assert.ok(g.over);
});

test('nokta ve kutu: robota karşı maç her ekranda biter, sıra robottayken dokunuş sayılmaz', () => {
  for (const mode of ['kolay', 'zor']) for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const s = fencing(mode, W, H), { g } = s; let n = 0, mine = 0; while (!g.over && n++ < 3000) { const Q = g.boxes_; if (g.boxesMine()) { const before = Q.pts[0], i = robotFence('zor', Q.F, Q.up, Q.n); putFence(s, i); mine += Q.pts[0] - before; } else { if (Q.phase === 'oyun') assert.equal(g.boxesSpots().length, 0); s.step(10); } } assert.ok(g.over, mode); assert.equal(g.score, mine + 3 * g.boxes_.wins[0]); assert.equal(g.boxes_.wins[0] + g.boxes_.wins[1], BOX_RULES[mode].boards); }
});

test('nokta ve kutu: kamerada geçen ve kaybolan el çit çekmez, bekleyen çeker', () => {
  const g = new Game('boxes', 1280, 720, null, { mode: 'iki' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 20 }); g.wait = 0; go(40); const Q = g.boxes_, S = g.boxesSpots(); for (const c of S) { pose(c); go(5); } assert.ok(Q.up.every(v => !v)); pose({ x: 640, y: 20 }); go(40); h.lost = true; pose(S[4]); go(80); assert.ok(!Q.up[4]); h.lost = false; go(45); assert.ok(Q.up[4]); assert.equal(Q.up.filter(Boolean).length, 1); go(100); assert.equal(Q.up.filter(Boolean).length, 1); assert.equal(g.turned(390, 844).boxes_, Q);
});

test('nokta ve kutu: tahta her ekrana sığar, çitler ayrı durur', () => {
  for (const mode in BOX_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('boxes', W, H, null, { touch: true, mode }); g.boxesDeal(); g.boxes_.t = 1; g.boxes_.turn = 0; const P = g.boxesPlace(), S = g.boxesSpots(), m = `${mode} ${W}x${H}`; assert.equal(S.length, g.boxes_.F.length); assert.ok(P.x0 - P.s * .08 > 0 && P.x0 + P.w + P.s * .08 < W, `${m} yan`); assert.ok(P.y0 - P.s * .08 > P.text.y + P.text.z * .5, `${m} yazı`); assert.ok(P.y0 + P.h + P.s * .08 < H * .895, `${m} alt`); S.forEach((a, i) => S.slice(i + 1).forEach(b => { const d = Math.hypot(a.x - b.x, a.y - b.y); assert.ok(d > a.r * 1.9, `${m} ara`); if (W === 1280 && H === 720) assert.ok(d >= 95, `${m} ${d}`); })); assert.ok(P.s > g.U * .1, `${m} küçük ${P.s / g.U}`); }
});

// --- Bilgi düellosu ---
const factor = (mode, W = 1280, H = 720) => { const g = new Game('facts', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const factCard = (s, side, right) => { const Q = s.g.facts_, c = s.g.factsSpots().find(c => c.side === side && (c.v === QUESTIONS[Q.n][0]) === right && !Q.bad.includes(c.id)); assert.ok(c); tap(s, c.x, c.y); s.step(1); return c; };

test('bilgi düellosu: kırk sorunun üçer ayrı cevabı, resimleri ve on dilde yazısı var', async () => {
  const { existsSync } = await import('node:fs'); assert.equal(QUESTIONS.length, 40); for (const f of QUESTIONS) { assert.equal(new Set(f).size, 3); const pics = f.filter(v => /^[a-z]/.test(v)); assert.ok(pics.length === 0 || pics.length === 3); for (const k of pics) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k); }
  const find = o => o?.factsAsk ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null;
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(new Set(w.factsAsk).size, 40, l); assert.equal(w.factsWords.length, 5, l); assert.equal(new Set(w.factsWhy).size, 40, l); for (const y of w.factsWhy) assert.ok(y.length > 8 && y.length < 80, `${l} ${y}`); QUESTIONS.forEach((f, i) => { if (!/^[a-z]/.test(f[0])) assert.ok(!w.factsAsk[i].includes(f[0]) || i === 32, `${l} ${i} cevabı söylüyor`); }); }
});

test('bilgi düellosu: önce bilenin roketi ilerler, yanlış dokunan o soruda bekler', () => {
  const s = factor('iki'), { g } = s, Q = g.facts_; factCard(s, 0, false); assert.ok(Q.out[0]); assert.equal(g.factsSpots().filter(c => c.side === 0).length, 0); factCard(s, 1, true); assert.deepEqual(Q.at, [0, 1]); assert.equal(Q.phase, 'show'); const n = Q.n; s.step(260); assert.equal(Q.phase, 'ask'); assert.notEqual(Q.n, n);
  factCard(s, 0, false); factCard(s, 1, false); assert.equal(Q.won, -1); assert.deepEqual(Q.at, [0, 1]); s.step(260); assert.equal(Q.phase, 'ask');
  let k = 0; while (!g.over && k++ < 160) { if (Q.phase === 'ask') factCard(s, 0, true); s.step(20); } assert.ok(g.over); assert.equal(g.score, 7); assert.deepEqual(Q.wins, [1, 0]);
});

test('bilgi düellosu: robota karşı bilen kazanır, hiç dokunmayan kaybeder, sorular yarışta tekrarlanmaz', () => {
  for (const mode of ['kolay', 'zor']) { const s = factor(mode), { g } = s, Q = g.facts_, seen = []; let k = 0; while (!g.over && k++ < 600) { if (Q.phase === 'ask') { seen.push(Q.n); factCard(s, 0, true); } s.step(10); } assert.ok(g.over); assert.equal(g.score, 20); assert.equal(new Set(seen).size, seen.length); assert.ok(seen.every(n => (n < 20) === (mode === 'kolay')));
    // Robot şanssız gidip art arda yanılırsa yarış 400 saniyeyi geçebilir; takılmayı toplam süre değil her sorunun süresi gösterir.
    const b = factor(mode), D = b.g.facts_; let n = 0, on = 0, last = D.n, won = D.race; while (!b.g.over && n++ < 60 * 2000) { b.step(1); if (D.n !== last || D.race !== won) { last = D.n; won = D.race; on = 0; } assert.ok(++on < 60 * 30, `${mode}: soru ilerlemiyor`); } assert.ok(b.g.over, mode); assert.equal(b.g.score, 0); assert.deepEqual(b.g.facts_.wins, [0, 2]); }
});

test('bilgi düellosu: kamerada geçen, kaybolan ve önceden duran parmak cevap vermez, bekleyen verir', () => {
  const g = new Game('facts', 1280, 720, null, { mode: 'iki' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, away = { x: 640, y: 20 }; pose(away); g.wait = 0; go(3); const Q = g.facts_, S = () => g.factsSpots();
  for (const c of S()) { pose(c); go(6); pose(away); go(3); } assert.ok(!Q.out[0] && !Q.out[1] && Q.phase === 'ask'); h.lost = true; pose(S()[0]); go(60); assert.equal(Q.phase, 'ask'); assert.ok(!Q.out[0]); h.lost = false; pose(away); go(20);
  const c = S().find(c => c.side === 0 && c.v === QUESTIONS[Q.n][0]); pose(c); go(40); assert.equal(Q.at[0], 1); go(270); assert.equal(Q.phase, 'ask'); assert.ok(!Q.out[0]); assert.equal(Q.at[0], 1); go(120); assert.ok(!Q.out[0]); assert.equal(Q.at[0], 1);
  const d = S().find(c => c.side === 0 && c.v === QUESTIONS[Q.n][0]); pose(away); go(3); pose(d); go(40); assert.equal(Q.at[0], 2); assert.equal(g.turned(390, 844).facts_, Q);
});

test('bilgi düellosu: sakin sürümde rakip ve süre yok, doğru kart bulunana kadar denenir', () => {
  const s = factor('sakin'), { g } = s, Q = g.facts_; s.step(60 * 40); assert.equal(Q.phase, 'ask'); assert.deepEqual(Q.at, [0, 0]); const n = Q.n; factCard(s, 0, false); assert.equal(Q.phase, 'ask'); assert.equal(g.factsSpots().length, 2, 'yanlış kart kalkar'); factCard(s, 0, true); assert.deepEqual(Q.at, [1, 0]); assert.equal(g.score, 0, 'ilk denemede bilinen puan verir'); assert.ok(Q.deck.includes(n), 'bilinemeyen soru yeniden gelir');
  let k = 0; while (!g.over && k++ < 400) { if (Q.phase === 'ask') factCard(s, 0, true); s.step(10); } assert.ok(g.over); assert.equal(g.score, 7);
});

test('bilgi düellosu: cevaptan sonra açıklama okunacak kadar durur, dokununca geçer', () => {
  const s = factor('kolay'), { g } = s, Q = g.facts_; factCard(s, 0, true); s.step(200); assert.equal(Q.phase, 'show'); s.step(70); assert.equal(Q.phase, 'ask'); factCard(s, 0, true); s.step(30); tap(s, 640, 30); s.step(1); assert.equal(Q.phase, 'show', 'hemen geçmez'); s.step(70); tap(s, 640, 30); s.step(2); assert.equal(Q.phase, 'ask');
});

test('bilgi düellosu: robot yanılınca oyuncuya en az sekiz saniye kalır', () => {
  const s = factor('kolay'), { g } = s, Q = g.facts_; Q.t = 14; Q.bot = .01; Q.slip = true; s.step(2); assert.ok(Q.out[1]); s.step(60 * 7); assert.equal(Q.phase, 'ask'); s.step(80); assert.equal(Q.phase, 'show'); assert.equal(Q.won, -1);
});

test('bilgi düellosu: kamerada titreyen ya da bir an kaybolan parmak yanlış saymaz, bekleme silinmez', () => {
  const g = new Game('facts', 1280, 720, null, { mode: 'sakin' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; pose({ x: 640, y: 700 }); g.wait = 0; go(2); const Q = g.facts_, bad = g.factsSpots().find(c => c.v !== QUESTIONS[Q.n][0]); Q.rest = null;
  for (let i = 0; i < 20; i++) { pose({ x: bad.x, y: bad.y - bad.h * (i % 2 ? .47 : .53) }); go(10); } pose(bad); go(60); assert.equal(Q.bad.length, 0, 'kenarda titreyen parmak'); pose({ x: 640, y: 700 }); go(5); const c = g.factsSpots().find(c => c.v === QUESTIONS[Q.n][0]); pose(c); go(18); h.lost = true; go(12); h.lost = false; go(16); assert.equal(Q.phase, 'show');
});

test('bilgi düellosu: kamerada kartlar yakın bir elin erişeceği yükseklikte, yan telefonda düğmelerin dışında', () => {
  for (const mode in FACT_RULES) for (const [W, H] of [[1280, 720], [960, 720], [640, 960], [720, 960], [720, 1280], [720, 1560]]) { const g = new Game('facts', W, H, null, { mode }), P = g.factsPlace(), m = `${mode} ${W}x${H}`; for (const c of P.cards) { assert.ok(c.y <= H - g.U * .4, `${m} erişim`); assert.ok(c.y - c.h / 2 > P.ask.y + P.ask.h / 2, `${m} soru`); assert.ok(c.y + c.h / 2 < P.race.y + P.race.h * .08, `${m} yarış`); } assert.ok(P.race.y + P.race.h < H * .9, m); }
  const w = globalThis.innerWidth, h = globalThis.innerHeight; try { for (const [iw, ih] of [[667, 375], [568, 320], [844, 390]]) for (const touch of [true, false]) for (const mode in FACT_RULES) { globalThis.innerWidth = iw; globalThis.innerHeight = ih; const H = 720, q = H / ih, W = Math.round(iw * q), P = new Game('facts', W, H, null, { touch, mode }).factsPlace(), m = `${mode} ${iw} ${touch}`; assert.ok(P.ask.x + P.ask.w / 2 < W - 245 * q, `${m} soru`); for (const c of [...P.cards, { x: P.race.x + P.race.w / 2, y: P.race.y + P.race.h / 2, w: P.race.w, h: P.race.h }]) { assert.ok(c.y - c.h / 2 > 112 * q || c.x + c.w / 2 < W - 206 * q, `${m} sürüm adı`); assert.ok(c.y + c.h / 2 < H - 74 * q || c.x + c.w / 2 < W - 74 * q, `${m} kayıt düğmesi`); assert.ok(c.y + c.h / 2 < H); } } } finally { globalThis.innerWidth = w; globalThis.innerHeight = h; }
});

test('bilgi düellosu: soru, yarış ve kartlar her ekrana sığar', () => {
  for (const mode in FACT_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const g = new Game('facts', W, H, null, { touch: true, mode }), { ask: a, race: r, cards: C } = g.factsPlace(), m = `${mode} ${W}x${H}`; assert.ok(a.y - a.h / 2 >= (W > H ? 0 : g.U * .3), `${m} soru`); assert.ok(a.y + a.h / 2 < r.y + r.h * .1, `${m} yarış`); assert.equal(C.length, mode === 'iki' ? 6 : 3); C.forEach((c, i) => { assert.ok(c.x - c.w / 2 > 0 && c.x + c.w / 2 < W && c.y - c.h / 2 > r.y + r.h && c.y + c.h / 2 < H * .895, `${m} kart`); assert.ok(Math.min(c.w, c.h) > g.U * .11, `${m} küçük`); C.slice(i + 1).forEach(b => assert.ok(Math.abs(b.x - c.x) >= (b.w + c.w) / 2 || Math.abs(b.y - c.y) >= (b.h + c.h) / 2, `${m} üst üste`)); }); }
  const x = { measureText(s) { return { width: s.length * parseFloat(this.font.split(' ')[1]) * .55 }; } }, o = wrapText(x, 'En quelle année a-t-on marché sur la Lune pour la première fois ?', 540, 120, 44); assert.ok(o.lines.length > 1 && o.lines.length * o.z * 1.12 <= 120 && o.z > 20);
});

// ---- Yakından bak
const NEARS = ['solar', 'homes', 'chain', 'dig', 'grow', 'recycle', 'weather', 'sea', 'seek', 'float'];
test('Yakından bak: on oyunun her sürümünde bakılacak nesne vardır, resmi durur', () => {
  // Kanca her karede bağımsız değişkensiz çağrılır: aynı adlı başka bir yöntem oyunu durdurur.
  assert.deepEqual(GAMES.filter(g => Game.prototype[g.id + 'Closeups']).map(g => g.id).sort(), [...NEARS].sort()); for (const id of NEARS) assert.equal(Game.prototype[id + 'Closeups'].length, 0, id);
  for (const id of NEARS) for (const m of GAMES.find(g => g.id === id).modes) {
    const g = new Game(id, 720, 1280, null, { touch: true, mode: m.id }); g.wait = 0; let list = []; for (let i = 0; i < 90; i++) { g.update(1 / 30, []); list = g[id + 'Closeups'](); if (list.length) break; }
    if (id === 'dig' && m.id !== 'zor') { assert.equal(list.length, 0, 'kazı bitmeden dinozorlar gösterilmez'); g.dig_.phase = 'sor'; for (let i = 0; i < 40; i++) g.update(1 / 30, []); list = g.digCloseups(); }
    assert.ok(list.length, `${id} ${m.id}`); for (const o of list) { assert.ok(existsSync(new URL('../public/' + spriteFile(o.name), import.meta.url)), o.name); if (['chain', 'dig'].includes(id)) assert.ok(o.label, o.name); }
  }
  for (const k of ['gunes', ...PLANETS]) assert.ok(existsSync(new URL(`../public/${spriteFile('kure-' + k)}`, import.meta.url)), k);
});
test('Yakından bak: adsız sürümde gezegenin adı yazmaz, yerindeki gezegene dokununca açılır', () => {
  assert.ok(orbiter('kolay').g.solarCloseups().every(o => o.label)); assert.ok(orbiter('usta').g.solarCloseups().every(o => !o.label));
  const s = orbiter('kolay'), { g } = s, k = PLANETS.find(k => g.solar_.in.has(k)), p = g.solarPlace().at(PLANETS.indexOf(k)); tap(s, p.x, p.y); s.step(2); assert.equal(g.look, 'g-' + k); assert.equal(g.solar_.wrong, 0);
});
test('Yakından bak: kamerada yerindeki gezegenin üstünde durunca bir kez açılır, geçerken açılmaz', () => {
  const g = new Game('solar', 1280, 720, null, { mode: 'kolay' }), h = { id: 1, hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x + (i % 4 - 1.5) * 40, y: p.y + (i === 0 ? 100 : i >= 8 ? -80 : 0) })); h.l[8] = { ...p }; h.l[4] = { x: p.x - 90, y: p.y + 40 }; }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); };
  pose({ x: 640, y: 40 }); g.wait = 0; g.met = true; go(60); const i = PLANETS.findIndex(k => g.solar_.in.has(k)); pose(g.solarPlace().at(i)); go(30); assert.ok(!g.look); pose({ x: 640, y: 40 }); go(5); pose(g.solarPlace().at(i)); go(100); assert.equal(g.look, 'g-' + PLANETS[i]); g.look = null; go(200); assert.ok(!g.look, 'el çekilmeden yeniden açılmaz');
});
test('Yakından bak: el çevirir, iki el ve çimdik yaklaştırır, sınırlar aşılmaz', () => {
  const W = 1280, H = 720, list = [{ name: 'g-mars' }, { name: 'g-dunya' }], mk = () => { const c = new Closeup(list); c.step(1 / 30, [], W, H); return c; }, hand = (pose, x, y) => { const l = handAt(pose, x, y, 200); return { l, hs: Math.hypot(l[9].x - l[0].x, l[9].y - l[0].y) }; }, move = (h, pose, x, y) => Object.assign(h, hand(pose, x, y));
  let c = mk(), h = hand('open', 560, 460); c.step(1 / 30, [h], W, H); let y = c.yaw; for (let i = 1; i <= 10; i++) { move(h, 'open', 560 + i * 12, 460); c.step(1 / 30, [h], W, H); } assert.ok(c.yaw > y + .4); assert.equal(c.want, 1, 'tek el boyu değiştirmez');
  y = c.yaw; c.step(1 / 30, [], W, H); assert.ok(c.yaw > y, 'bırakınca biraz daha döner'); for (let i = 0; i < 200; i++) c.step(1 / 30, [], W, H); y = c.yaw; c.step(1 / 30, [], W, H); assert.ok(c.yaw - y < .001, 'sonra durur');
  c = mk(); const a = hand('open', 500, 460), b = hand('open', 780, 460); c.step(1 / 30, [a, b], W, H); y = c.yaw; move(a, 'open', 360, 460); move(b, 'open', 920, 460); c.step(1 / 30, [a, b], W, H); assert.ok(Math.abs(c.want - 2) < .05); assert.equal(c.yaw, y, 'iki el çevirmez');
  c = mk(); h = hand('open', 640, 460); const hold = (pose, n, x = 640) => { for (let i = 0; i < n; i++) { move(h, pose, x, 460); c.step(1 / 30, [h], W, H); } }; hold('open', 5); hold('pinch', 5); assert.equal(c.want, 1); hold('open', 5); assert.ok(c.want > 1.3, 'çimdiği açmak yaklaştırır');
  c = mk(); hold('open', 5); hold('pinch', 5); for (let i = 1; i <= 8; i++) hold('pinch', 1, 640 + i * 14); hold('open', 5, 752); assert.equal(c.want, 1, 'tutup çevirdikten sonra açılan el boyu değiştirmez');
  for (let i = 0; i < 20; i++) c.closer(2); assert.equal(c.want, NEAREST); for (let i = 0; i < 20; i++) c.closer(.5); assert.equal(c.want, FARTHEST); for (let i = 0; i < 90; i++) c.step(1 / 30, [], W, H, { keys: { x: 0, y: 1 } }); assert.ok(c.pitch <= TILT); c.next(-1); assert.equal(c.item.name, 'g-dunya'); assert.equal(c.want, 1);
  const f = { x: 640, y: 380 }; c = mk(); c.step(1 / 30, [f], W, H, { touch: true }); y = c.yaw; f.x += 40; c.step(1 / 30, [f], W, H, { touch: true }); assert.ok(c.yaw > y);
});

// --- Maske atölyesi ---
const masker = (mode, W = 1280, H = 720) => { const g = new Game('mask', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const maskPut = (s, right = true) => { const Q = s.g.mask_, slot = s.g.maskSlot(), c = s.g.maskSpots().find(c => !Q.want || (c.k === Q.want[slot]) === right); assert.ok(c, slot); tap(s, c.x, c.y); s.step(1); return c; };
const maskReady = s => { let n = 0; while (s.g.mask_.phase !== 'plan' || s.g.mask_.t < .45) { s.step(1); assert.ok(n++ < 600 && !s.g.over); } };

test('maske atölyesi: turlarda doğru parça hep vardır, resimler ve on dilin yazıları yerinde', async () => {
  const { existsSync } = await import('node:fs'); for (const k of GAMES.find(g => g.id === 'mask').art) assert.ok(existsSync(new URL(`../public/sprites/${k}.webp`, import.meta.url)), k);
  for (const mode in MASK_RULES) for (let i = 0; i < 60; i++) { const R = MASK_RULES[mode], list = newMasks(mode); assert.equal(list.length, R.n); for (const { want, opts } of list) { assert.equal(opts.length, R.slots.length); opts.forEach((o, j) => { assert.equal(new Set(o).size, o.length); assert.ok(o.length === 2 || o.length === 4); o.forEach(k => assert.ok(PARTS[R.slots[j]].includes(k))); if (want) assert.ok(o.includes(want[R.slots[j]])); }); } if (mode === 'hayvan') assert.equal(new Set(list.map(l => l.want.kulak)).size, 6); }
  const find = o => o?.maskWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).maskWords.length, 9, l);
});

test('maske atölyesi: serbest tasarımda her seçim doğrudur, bitiren üç yıldız alır', () => {
  const s = masker('serbest'), { g } = s; for (let k = 0; k < 5; k++) { for (const slot of MASK_RULES.serbest.slots) { maskReady(s); assert.equal(g.maskSlot(), slot); const c = maskPut(s); assert.equal(g.mask_.worn[slot].k, c.k); } assert.equal(g.mask_.phase, 'won'); s.step(230); } assert.ok(g.over); assert.equal(g.score, 15); assert.equal(g.stars[2], 15);
});

test('maske atölyesi: yanlış parça takılmaz, iki yanlıştan sonra ipucu çıkar, yanlışsız oyun tam puandır', () => {
  for (const mode of ['hayvan', 'akilda']) { const s = masker(mode), { g } = s; if (mode === 'akilda') { assert.equal(g.mask_.phase, 'look'); assert.equal(g.maskSpots().length, 0); } let n = 0; while (!g.over && n++ < 60) { maskReady(s); maskPut(s); if (g.mask_.phase === 'won') s.step(230); } assert.ok(g.over); assert.equal(g.score, 18); }
  const s = masker('hayvan'), { g } = s; maskReady(s); maskPut(s, false); assert.deepEqual(g.mask_.worn, {}); assert.equal(g.maskHint(), -1); s.step(20); maskPut(s, false); assert.equal(g.mask_.opts[g.maskHint()], g.mask_.want.kulak); assert.equal(g.maskStars(), 1);
});

test('maske atölyesi: maske yüzü izler, geçen ve kaybolan el seçmez, yüz gidince maskot gelir', () => {
  const g = new Game('mask', 1280, 720, null, { mode: 'serbest' }), h = { hs: 90, l: [] }, pose = p => { h.l = Array.from({ length: 21 }, (_, i) => ({ x: p.x, y: p.y + (i === 0 ? 90 : 0) })); }, go = (n, f = 640) => { for (let i = 0; i < n; i++) { g.faces = f ? [{ id: 0, p: faceAt(f, 320, 170, { roll: .2 }) }, { id: 1, p: faceAt(200, 300, 60) }] : []; g.update(1 / 60, [h]); } }; pose({ x: 640, y: 30 }); g.wait = 0; go(40); const Q = g.mask_, S = g.maskSpots();
  assert.ok(Math.abs(Q.face.nose.x - 640) < 40 && Math.abs(Q.face.a - .2) < .05); go(80, 760); assert.ok(Math.abs(Q.face.nose.x - 760) < 40); for (const c of S) { pose(c); go(5); } assert.deepEqual(Q.worn, {}); pose({ x: 640, y: 30 }); go(30); h.lost = true; pose(S[1]); go(80); assert.deepEqual(Q.worn, {}); h.lost = false; go(40); assert.equal(Q.worn.kulak.k, S[1].k);
  go(200); assert.equal(Q.worn.burun, undefined, 'duran parmak ikinci parçayı seçmez'); go(80, 0); assert.equal(Q.face, null); assert.equal(g.turned(390, 844).mask_, Q);
});

test('maske atölyesi: seçenekler, örnek ve maskot her ekranda ayrı durur', () => {
  for (const mode in MASK_RULES) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = masker(mode, W, H), { g } = s, m = `${mode} ${W}x${H}`; maskReady(s); const P = g.maskPlace(), S = g.maskSpots(), M = MASK_RULES[mode].show && P.model; for (const a of S) { assert.ok(a.x - a.r >= 0 && a.x + a.r <= W && a.y - a.r > P.text.y + P.text.z * .5 && a.y + a.r < H * .895, `${m} sığar`); assert.ok(a.r > g.U * .07, `${m} küçük`); if (M) assert.ok(Math.hypot(a.x - M.x, a.y - M.y) > a.r + M.r, `${m} örnek`); } S.forEach((a, i) => S.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 2.1, `${m} ara`))); if (M) assert.ok(M.y + M.r < H * .895 && M.y - M.r > P.text.y + P.text.z * .5, `${m} örnek yeri`); }
});

// --- Heykel ol ---
const dancer = (mode, W = 1280, H = 720) => { const g = new Game('statue', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); return { g, t, step }; };
const danceOn = s => { let n = 0; while (s.g.statue_.phase === 'dance') { const c = s.g.statueSpots()[0]; if (c && n % 12 === 0) tap(s, c.x, c.y); s.step(1); assert.ok(n++ < 3000 && !s.g.over); } };

test('heykel ol: dans, donma ve bitiş; hep duran oyuncu bütün heykelleri kazanır', () => {
  for (const mode in STATUES) { const s = dancer(mode), { g } = s, R = STATUES[mode]; let notes = 0; for (let k = 0; k < R.n; k++) { assert.equal(g.statue_.k, k); assert.equal(g.hush, false); danceOn(s); assert.equal(g.hush, true, 'müzik susar'); assert.ok(g.statue_.got >= LEAST_NOTES); notes += g.statue_.got; assert.deepEqual(g.statueSpots(), []); s.step(Math.ceil((R.grace + R.still) * 60) + 4); assert.equal(g.statue_.phase, 'won', mode); s.step(140); } assert.ok(g.over); assert.equal(g.score, notes + R.n * 3); }
});

test('heykel ol: nota yakalanmadan müzik susmaz, robot kendi kendine yıldız vermez', () => {
  const s = dancer('kolay'); s.step(60 * 40); assert.equal(s.g.statue_.phase, 'dance'); assert.equal(s.g.score, 0); assert.ok(s.g.statue_.notes.length <= 3);
});

test('heykel ol: süre tanınırken kıpırdamak serbest, sonra başka yere basmak ya da kaymak turu bitirir, oyun sürer', () => {
  const s = dancer('orta'), { g, t } = s; danceOn(s); t.press(1, 300, 300); s.step(10); t.move(1, 700, 400); s.step(50); assert.equal(g.statue_.phase, 'freeze'); s.step(30); assert.equal(g.statue_.phase, 'freeze'); t.move(1, 706, 403); s.step(5); assert.equal(g.statue_.phase, 'freeze', 'küçük titreme sayılmaz'); t.move(1, 900, 400); s.step(2); assert.equal(g.statue_.phase, 'lost'); assert.equal(g.statue_.stars[0], false); t.release(1); s.step(150); assert.equal(g.statue_.phase, 'dance'); assert.equal(g.statue_.k, 1);
  danceOn(s); s.step(60); tap(s, 640, 360); assert.equal(g.statue_.phase, 'lost');
});

test('heykel ol: kamerada titreyen el heykeldir, uzağa giden el değildir, kaybolan elin süresi işlemez', () => {
  const run = (move, lost = () => false) => { const g = new Game('statue', 1280, 720, null, { mode: 'zor' }), h = { hs: 90, l: [] }; g.wait = 0; let i = 0; const at = (x, y) => { h.l = Array.from({ length: 21 }, (_, j) => ({ x: x + j % 3, y: y + j })); }; at(640, 400); g.update(1 / 60, [h]); while (g.statue_.phase === 'dance') { const c = g.statueSpots()[0]; if (c) at(c.x, c.y); g.update(1 / 60, [h]); assert.ok(i++ < 3000); } for (let k = 0; k < 320 && g.statue_.phase === 'freeze'; k++) { const [x, y] = move(k); h.lost = lost(k); at(640 + x, 400 + y); g.update(1 / 60, [h]); } return g.statue_; };
  for (let k = 0; k < 20; k++) assert.equal(run(() => [(Math.random() - .5) * 24, (Math.random() - .5) * 24]).phase, 'won'); assert.equal(run(k => [k > 60 ? 60 : 0, 0]).phase, 'lost'); assert.equal(run(k => [k * .6, 0]).phase, 'lost', 'yavaş kayma da sayılır');
  const Q = run(() => [0, 0], k => k > 60); assert.equal(Q.phase, 'freeze'); assert.ok(Q.still < 1);
});

test('heykel ol: notalar her ekranda sığar, birbirinden ve robottan ayrıdır, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = dancer('zor', W, H), { g } = s, m = `${W}x${H}`; for (let k = 0; k < 40; k++) { s.step(8); const P = g.statuePlace(), S = g.statueSpots(); for (const a of S) { assert.ok(a.x - a.r >= 0 && a.x + a.r <= W && a.y - a.r * 1.17 > P.text.y + P.text.z * .5 && a.y + a.r < H * .895, `${m} sığar`); assert.ok(Math.hypot(a.x - P.bot.x, a.y - P.bot.y) > P.bot.z * .56 + a.r * .8, `${m} robot`); S.filter(b => b.id > a.id).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 2.1, `${m} ara`)); } if (k % 4 === 3 && S[0]) { tap(s, S[0].x, S[0].y); if (g.statue_.phase !== 'dance') break; } } const P = g.statuePlace(); assert.ok(P.bot.y + P.bot.z * .5 < H * .895 && P.bot.x - P.bot.z / 2 >= 0, `${m} kaide`); }
  const s = dancer('zor'); danceOn(s); assert.equal(s.g.turned(720, 1280).statue_, s.g.statue_); const find = o => o?.statueWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).statueWords.length, 5, l);
});

// --- Açı ustası ---
const angler = (mode, W = 1280, H = 720) => { const g = new Game('angles', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(30); return { g, t, step }; };
const openTo = (s, a) => { const q = s.g.angleAt(20, .85), p = s.g.angleAt(a, .85); s.t.press(1, q.x, q.y); s.step(3); s.t.move(1, p.x, p.y); s.step(3); s.t.release(1); s.step(50); };

test('açı ustası: sorular doğrudur, eksik açı toplamı tamamlar', () => {
  for (const mode in ANGLES) for (let i = 0; i < 200; i++) { const L = newAngles(mode); assert.equal(L.length, ANGLE_ROUNDS); assert.equal(new Set(L.map(q => q.want)).size, L.length); for (const q of L) { assert.ok(q.want >= 20 && q.want <= 165 && q.want % 5 === 0, `${mode} ${q.want}`); if (q.kind) { assert.equal(q.given.reduce((a, b) => a + b, q.want), q.sum); assert.equal(q.sum, q.kind === 'dik' ? 90 : 180); assert.ok(q.given.every(a => a >= 20)); } } }
  assert.deepEqual([0, 3, 4, 7, 8, 12, 13].map(n => worth('kur', n)), [3, 3, 2, 2, 1, 1, 0]);
});

test('açı ustası: doğru açı üç puan, uzak açı puan vermez, sekiz soruda biter', () => {
  for (const mode in ANGLES) if (mode !== 'oku') { const s = angler(mode), { g } = s; for (let k = 0; k < ANGLE_ROUNDS; k++) { const Q = g.angle_; assert.equal(Q.k, k); assert.equal(Q.dir, k % 2 ? -1 : 1); openTo(s, Q.want); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 3, `${mode} ${Q.want} ${Q.a}`); s.step(200); } assert.ok(g.over); assert.equal(g.score, 24); }
  const s = angler('goz'), Q = s.g.angle_; openTo(s, Q.want > 90 ? Q.want - 40 : Q.want + 40); assert.equal(Q.n, 0); assert.equal(s.g.score, 0); s.step(200); assert.equal(s.g.angle_.k, 1);
});

test('açı ustası: parmak basılıyken cevap verilmez, yeniden tutunca düzeltilir, boş duran oyun beklemede kalır', () => {
  const s = angler('kur'), { g, t } = s, Q = g.angle_; s.step(600); assert.equal(Q.phase, 'plan'); const a = g.angleAt(100, .85), b = g.angleAt(Q.want, .85); t.press(1, a.x, a.y); s.step(300); assert.equal(Q.phase, 'plan'); t.release(1); s.step(20); assert.equal(Q.phase, 'plan'); t.press(1, b.x, b.y); s.step(5); t.release(1); s.step(60); assert.equal(Q.n, 3);
});

test('açı ustası: klavyede oklar çeneyi döndürür, Enter cevap verir', () => {
  const s = angler('eksik'), { g, t } = s; for (let k = 0; k < 2; k++) { const Q = g.angle_, key = Q.dir > 0 ? 'ArrowLeft' : 'ArrowRight'; t.key(key, true, g); let n = 0; while (Q.a < Q.want - 1) { s.step(1); assert.ok(n++ < 900); } t.key(key, false, g); s.step(120); assert.equal(Q.phase, 'plan', 'ok bırakınca cevap verilmez'); t.key('Enter', true, g); s.step(2); t.key('Enter', false, g); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 3); s.step(200); }
});

test('açı ustası: kamerada duran parmak cevap verir, gezen ve kaybolan vermez', () => {
  const g = new Game('angles', 1280, 720, null, { mode: 'kur' }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = (n, f) => { for (let i = 0; i < n; i++) { if (f) at(f(i)); g.update(1 / 60, [h]); } }; at({ x: 60, y: 60 }); g.wait = 0; go(40); const Q = g.angle_; assert.ok(Q.rest);
  go(240, i => g.angleAt(20 + i * .55, .8)); assert.equal(Q.phase, 'plan', 'gezen parmak'); h.lost = true; go(200, () => g.angleAt(Q.want, .8)); assert.equal(Q.phase, 'plan', 'kaybolan el'); h.lost = false; go(160, () => { const p = g.angleAt(Q.want, .8); return { x: p.x + Math.random() * 6 - 3, y: p.y + Math.random() * 6 - 3 }; }); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 3);
});

test('açı ustası: iletki, tabela ve yazı her ekranda sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = angler('eksik', W, H), { g } = s, P = g.anglePlace(), m = `${W}x${H}`; assert.ok(P.v.x - P.R * 1.2 >= 0 && P.v.x + P.R * 1.2 <= W && P.v.y + P.R * .1 < H * .896, `${m} iletki`); assert.ok(P.v.y - P.R * 1.2 > P.text.y + P.text.z * .5, `${m} üst`); assert.ok(P.R > g.U * .31, `${m} küçük ${P.R / g.U}`); const S = P.sign; assert.ok(S.x + S.r * 1.15 <= W && S.y - S.r > P.text.y + P.text.z * .5, `${m} tabela`); for (let a = 0; a <= 180; a += 5) { const p = g.angleAt(a, 1.12); assert.ok(Math.abs(p.x - S.x) > S.r * 1.15 || Math.abs(p.y - S.y) > S.r, `${m} tabela ve iletki`); } g.angleSpots().forEach((a, i, L) => L.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > g.U * .1))); assert.equal(g.turned(H, W).angle_, g.angle_); }
  const find = o => o?.angleWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const w = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).angleWords; assert.equal(w.length, 14, l); for (const i of [0, 1, 6]) assert.ok(w[i].includes('{n}'), l); }
});

test('açı ustası: okuma kartlarında doğrusu ve öbür sıranın sayısı vardır, ilk seçişte üç puan gelir', () => {
  for (let a = 20; a <= 160; a += 5) if (a !== 90) for (let i = 0; i < 20; i++) { const c = readCards(a); assert.equal(new Set(c).size, 3); assert.ok(c.includes(a) && c.includes(180 - a) && c.every(n => n >= 10 && n <= 170), `${a} ${c}`); }
  const s = angler('oku'), { g, t } = s, pick = n => { const c = g.angleSpots().find(c => c.n === n); t.press(1, c.x, c.y); s.step(2); t.release(1); s.step(2); };
  s.step(30); let Q = g.angle_; assert.equal(g.angleWord(), ORGAN_T.angleWords[9]); pick(180 - Q.want); assert.equal(Q.phase, 'plan'); assert.equal(g.angleWord(), ORGAN_T.angleWords[10], 'öbür sıra anlatılır'); assert.equal(g.angleSpots().length, 2); pick(Q.want); assert.equal(Q.n, 1);
  for (let k = 1; k < ANGLE_ROUNDS; k++) { s.step(230); Q = g.angle_; assert.equal(Q.k, k); pick(Q.want); assert.equal(Q.n, 3); assert.equal(Q.view, Q.want); } s.step(230); assert.ok(g.over); assert.equal(g.score, 22);
  const b = angler('oku'), q = b.g.angle_; b.step(30); for (let i = 0; i < 2; i++) { const c = b.g.angleSpots().find(c => c.n !== q.want); b.t.press(1, c.x, c.y); b.step(2); b.t.release(1); b.step(2); } assert.equal(q.phase, 'show'); assert.equal(q.n, 0);
});

test('açı ustası: okumada kart parmak durunca seçilir, eski yerinde kalan parmak yeni soruyu okumadan cevaplamaz', () => {
  const g = new Game('angles', 1280, 720, null, { mode: 'oku' }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; at({ x: 640, y: 300 }); g.wait = 0; go(60);
  const Q = g.angle_, c = g.angleSpots().find(c => c.n === Q.want); at(c); go(40); assert.equal(Q.phase, 'plan'); h.lost = true; go(20); assert.ok(Q.hold > .4, 'kısa kayıp beklemeyi silmez'); h.lost = false; go(45); assert.equal(Q.n, 3);
  const e = new Game('angles', 720, 1280, null, { mode: 'oku' }), mid = e.anglePlace().cards[1]; e.wait = 0; at(mid); for (let i = 0; i < 150; i++) e.update(1 / 60, [h]); assert.equal(e.angle_.miss.length + e.angle_.got.length, 0, 'ilk soruda kartın yerinde duran parmak'); at(c);
  while (g.angle_.k === 0) go(1); go(150); assert.equal(g.angle_.phase, 'plan', 'duran parmak'); assert.equal(g.angle_.miss.length, 0); at({ x: 640, y: 300 }); go(5); at(g.angleSpots().find(c => c.n === g.angle_.want)); go(80); assert.equal(g.angle_.n, 3);
});

test('açı ustası: kamerada önceki cevapta duran parmak yeni soruda çeneyi tutmaz, kısa kayıp beklemeyi silmez', () => {
  const g = new Game('angles', 1280, 720, null, { mode: 'kur' }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }; at({ x: 60, y: 60 }); g.wait = 0; go(40); at(g.angleAt(g.angle_.want, .8)); go(50); h.lost = true; go(20); assert.ok(g.angle_.hold > .1); h.lost = false; go(100); assert.equal(g.angle_.phase, 'show');
  while (g.angle_.k === 0) go(1); go(150); assert.ok(g.angle_.rest); assert.equal(g.angle_.phase, 'plan'); at(g.angleAt(g.angle_.want, .8)); go(170); assert.equal(g.angle_.phase, 'show'); assert.equal(g.angle_.n, 3);
});

test('açı ustası: kamerada büyük el küçük açılara da yetişir, okuma kartları her ekranda sığar', () => {
  for (const [W, H] of [[1280, 720], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const cam of [true, false]) { const g = new Game('angles', W, H, null, { mode: 'oku', touch: !cam }), m = `${W}x${H} ${cam}`; g.wait = 0; for (let i = 0; i < 60; i++) g.update(1 / 60, [{ hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: 5 })) }]); const P = g.anglePlace(), low = H - g.U * .4; if (cam) assert.ok(Math.asin((P.v.y - low) / (P.R * 1.6)) * 180 / Math.PI < 20, `${m} küçük açı`);
    for (const c of P.cards) { assert.ok(c.x - c.w / 2 >= 0 && c.x + c.w / 2 <= W && c.y - c.h / 2 > g.U * .15, `${m} sığar`); if (cam) assert.ok(c.y - c.h * .25 < low, `${m} kart yüksekliği`); for (let a = 0; a <= 180; a += 5) { const p = g.angleAt(a, 1.12); assert.ok(Math.abs(p.x - c.x) > c.w / 2 || Math.abs(p.y - c.y) > c.h / 2, `${m} iletki ${a}`); } } P.cards.slice(1).forEach((c, i) => assert.ok(Math.abs(c.x - P.cards[i].x) > c.w || Math.abs(c.y - P.cards[i].y) > c.h, `${m} ayrı`)); }
});

test('açı ustası: cevaptan sonra eksik açının işlemi ya da açının adı yazar', () => {
  const s = angler('eksik'), Q = s.g.angle_; openTo(s, Q.want); assert.ok(s.g.angleWord().endsWith(`${Q.sum} − ${Q.given.join(' − ')} = ${Q.want}°`)); const k = angler('kur'), q = k.g.angle_; openTo(k, q.want); assert.ok(k.g.angleWord().endsWith(ORGAN_T.angleWords[q.want < 90 ? 11 : q.want > 90 ? 13 : 12]));
});

// --- Grafik çizeri ---
const grapher = (mode, W = 1280, H = 720) => { const g = new Game('graph', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(30); return { g, t, step }; };
const drawIt = (s, f, n = 40) => { const { q } = s.g.graph_, at = i => { const x = q.a + (q.b - q.a) * i / n; return s.g.graphTo({ x, y: f(x) }); }, p = at(0); s.t.press(1, p.x, p.y); s.step(2); for (let i = 1; i <= n; i++) { const r = at(i); s.t.move(1, r.x, r.y); s.step(1); } s.t.release(1); s.step(3); };

test('grafik çizeri: fonksiyonlar ızgarada kesintisiz durur, yazıları kuralla aynıdır', () => {
  const value = (s, x) => Function('x', 'return ' + s.replaceAll('−', '-').replace(/\|([^|]+)\|/, 'Math.abs($1)').replace(/√\(([^)]+)\)/, 'Math.sqrt($1)').replace(/\(([^()]*)\)²/, '(($1)**2)').replace('x²', '(x**2)').replace('x³', '(x**3)').replace(/(\d) (sin|cos) x/, '$1*Math.$2(x)').replace(/(\d)x/, '$1*x'))(x);
  for (const mode of GRAPH_MODES) for (let i = 0; i < 80; i++) { const L = newGraphs(mode); assert.equal(L.length, GRAPH_ROUNDS); assert.equal(new Set(L.map(q => q.s)).size, L.length); for (const q of L) { if (mode === 'kural') { assert.equal(q.cards.length, 3); assert.equal(new Set(q.cards.map(c => c.s)).size, 3); assert.ok(q.cards.some(c => c.s === q.s)); for (const c of q.cards) { const [u, v] = graphReach(c.f); assert.ok(v - u > 2, `${c.s} görünür`); for (const x of [-2, .5, 3]) assert.ok(Math.abs(c.f(x) - value(c.s, x)) < 1e-6, c.s); assert.ok(c.s === q.s || [-1, 0, 1].some(x => Math.abs(c.f(x) - q.f(x)) > .9), `${c.s} ${q.s} ayrı`); } } assert.ok(Math.abs(q.f(q.key.x) - q.key.y) < 1e-9, `${q.s} noktası`); assert.ok(q.b - q.a >= 2.8, `${q.s} ${q.a} ${q.b}`); for (let k = 0; k <= 50; k++) { const x = q.a + (q.b - q.a) * k / 50; assert.ok(Math.abs(q.f(x)) <= 4.001, q.s); assert.ok(Math.abs(q.f(x) - value(q.s, x)) < 1e-6, q.s); } assert.ok(helpers(q, mode).length >= 2 && helpers(q, mode).every(p => Math.abs(p.y) <= 4.001), q.s); } }
});

test('grafik çizeri: doğru eğri tam puan, kaymış eğri az puan, yanlış eğri sıfır alır', () => {
  for (const mode of GRAPH_MODES) if (mode !== 'kural') { const s = grapher(mode), { g } = s; for (let k = 0; k < GRAPH_ROUNDS; k++) { const Q = g.graph_; assert.equal(Q.k, k); drawIt(s, Q.q.f); assert.equal(Q.phase, 'show', Q.q.s); assert.equal(Q.n, 3, Q.q.s); assert.ok(Q.like >= 95); s.step(256); } assert.ok(g.over); assert.equal(g.score, 18); }
  const d = f => { const s = grapher('dogru'), Q = s.g.graph_; drawIt(s, x => f(Q.q.f(x), x)); return Q; }; assert.equal(d(y => Math.max(-4, Math.min(4, y + .6))).n, 2); const Q = d((y, x) => -y); assert.equal(Q.n, 0); assert.ok(Q.like < 60);
});

test('grafik çizeri: başka yere dokunmak başlatmaz, iki dokunuş doğru çizer, geri gidilen yer silinir', () => {
  const s = grapher('dogru'), { g, t } = s, Q = g.graph_, { q } = Q, m = g.graphTo({ x: (q.a + q.b) / 2, y: 0 }); tap(s, m.x, m.y); assert.equal(Q.ink.length, 0); s.step(300); assert.equal(Q.phase, 'plan'); const a = g.graphTo({ x: q.a, y: q.f(q.a) }), b = g.graphTo({ x: q.b, y: q.f(q.b) }); tap(s, a.x, a.y); assert.equal(Q.ink.length, 1); tap(s, b.x, b.y); s.step(3); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 3); s.step(256);
  const R = g.graph_, go = x => { const p = g.graphTo({ x, y: R.q.f(x) }); t.move(1, p.x, p.y); s.step(1); }, p = g.graphTo({ x: R.q.a, y: R.q.f(R.q.a) }); t.press(1, p.x, p.y); s.step(1); for (let i = 1; i <= 10; i++) go(R.q.a + i * .3); const end = R.ink.at(-1).x; for (let i = 10; i >= 4; i--) go(R.q.a + i * .3); assert.ok(R.ink.at(-1).x < end - 1.5); assert.ok(R.ink.every((p, i, L) => !i || p.x > L[i - 1].x));
});

test('grafik çizeri: kamerada parmak başlangıçta durunca çizer, kaybolan el çizmez', () => {
  const g = new Game('graph', 1280, 720, null, { mode: 'parabol' }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = (n, f) => { for (let i = 0; i < n; i++) { if (f) at(f(i)); g.update(1 / 60, [h]); } }; at({ x: 20, y: 20 }); g.wait = 0; go(40); const Q = g.graph_, { q } = Q, to = x => g.graphTo({ x, y: q.f(x) + (Math.random() - .5) * .08 });
  go(10, () => to(q.a)); assert.equal(Q.ink.length, 0, 'geçen parmak'); go(40, () => to(q.a)); assert.ok(Q.ink.length); const half = (q.a + q.b) / 2; go(120, i => to(q.a + (half - q.a) * i / 119)); const n = Q.ink.length; h.lost = true; go(60, () => ({ x: 900, y: 200 })); assert.equal(Q.ink.length, n); h.lost = false; go(150, i => to(half + (q.b - half) * i / 149)); go(40, () => to(q.b)); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 3, `${q.s} ${Q.like}`);
});

test('grafik çizeri: ızgara, denklem ve yazı her ekranda sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = grapher('parabol', W, H), { g } = s, P = g.graphPlace(), m = `${W}x${H}`, a = g.graphTo({ x: -5.2, y: 4.1 }), b = g.graphTo({ x: 5.2, y: -4.1 }), S = P.sign; const over = (p, q) => Math.abs(p.x - q.x) < (p.w + q.w) / 2 && Math.abs(p.y - q.y) < (p.h + q.h) / 2, T = { ...P.text, h: P.text.z * 1.14 * P.text.n }, G = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: b.x - a.x, h: b.y - a.y }; assert.ok(a.x >= 0 && b.x <= W && a.y > P.dots.y && b.y < H * .897, `${m} ızgara`); assert.ok(!over(T, G) && !over(T, S) && T.x + T.w / 2 <= W, `${m} yazı`); if (W > H) assert.ok(P.bot.x + P.bot.z / 2 < a.x + 5, `${m} robot`); assert.ok(P.u > g.U * .055, `${m} küçük ${P.u / g.U}`); assert.ok(S.x + S.w / 2 <= W && S.y - S.h / 2 > 0, `${m} tabela`); assert.ok(b.x <= S.x - S.w / 2 || a.y >= S.y + S.h / 2, `${m} tabela ızgarada`); assert.equal(g.turned(H, W).graph_, g.graph_); }
  const find = o => o?.graphWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).graphWords.length, 10, l);
});
test('grafik çizeri: kuralı bul sürümünde ilk seçişte üç, ikincide bir puan gelir, yanlış kuralın eğrisi görünür', () => {
  const pick = (s, ok) => { const c = s.g.graphSpots().find(c => (c.q.s === s.g.graph_.q.s) === ok); tap(s, c.x, c.y); s.step(2); }, s = grapher('kural'), { g } = s; s.step(30); assert.equal(g.graphWord(), ORGAN_T.graphWords[7]); pick(s, false); assert.equal(g.graph_.phase, 'plan'); assert.ok(g.graph_.other); assert.equal(g.graphWord(), ORGAN_T.graphWords[8]); assert.equal(g.graphSpots().length, 2); pick(s, true); assert.equal(g.graph_.n, 1); assert.equal(g.graphWord(), ORGAN_T.graphWords[9]);
  for (let k = 1; k < GRAPH_ROUNDS; k++) { s.step(280); assert.equal(g.graph_.k, k); pick(s, true); assert.equal(g.graph_.n, 3); } s.step(280); assert.ok(g.over); assert.equal(g.score, 16);
  const z = grapher('kural'); z.step(30); pick(z, false); pick(z, false); assert.equal(z.g.graph_.phase, 'show'); assert.equal(z.g.graph_.n, 0);
});

test('grafik çizeri: kuralı bul kartları her ekranda sığar, kamerada parmak durunca seçilir, duran parmak okumadan seçmez', () => {
  for (const [W, H] of [[1280, 720], [960, 720], [640, 1280], [720, 1280], [720, 960]]) { const { g } = grapher('kural', W, H), P = g.graphPlace(), a = g.graphTo({ x: -5.2, y: 4.12 }), m = `${W}x${H}`; assert.ok(P.u > g.U * .05, m); P.cards.forEach((c, i) => { assert.ok(c.x - c.w / 2 >= 0 && c.x + c.w / 2 <= W, `${m} kenar`); assert.ok(c.y + c.h / 2 < a.y || c.x + c.w / 2 < a.x, `${m} ızgara`); assert.ok(c.y - c.h * .25 < H - g.U * .4, `${m} yükseklik`); assert.ok(!i || Math.abs(c.x - P.cards[i - 1].x) > c.w || Math.abs(c.y - P.cards[i - 1].y) > c.h, `${m} ayrı`); }); }
  const g = new Game('graph', 1280, 720, null, { mode: 'kural' }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = n => { for (let i = 0; i < n; i++) g.update(1 / 60, [h]); }, card = () => g.graphSpots().find(c => c.q.s === g.graph_.q.s); g.wait = 0; at(g.graphPlace().cards[1]); go(150); assert.equal(g.graph_.phase, 'plan'); assert.equal(g.graph_.miss.length, 0); at({ x: 700, y: 60 }); go(5);
  at(card()); go(40); h.lost = true; go(20); assert.ok(g.graph_.hold > .4, 'kısa kayıp'); h.lost = false; go(45); assert.equal(g.graph_.n, 3); while (g.graph_.k === 0) go(1); go(150); assert.equal(g.graph_.miss.length + (g.graph_.phase === 'show'), 0, 'duran parmak');
});

test('grafik çizeri: kamerada yakındaki el ızgaranın altına da yetişir, uzaktaki elin parmağı yerinde yazar', () => {
  for (const [W, H] of [[1280, 720], [960, 720], [720, 1280], [720, 960]]) { const g = new Game('graph', W, H, null, { mode: 'dogru' }), hand = (x, y, arm) => ({ hs: arm * .5, l: Array.from({ length: 21 }, (_, i) => ({ x, y: i ? y : y + arm })) }); g.wait = 0; for (let i = 0; i < 40; i++) g.update(1 / 60, [hand(5, 5, g.U * .4)]); const P = g.graphPlace(), low = g.graphPen(hand(W / 2, H - g.U * .4, g.U * .4), P), top = g.graphTo({ x: 0, y: 4 }, P); assert.ok(low.y <= -3.99, `${W}x${H} ${low.y}`); assert.ok(Math.abs(g.graphPen(hand(W / 2, top.y, g.U * .4), P).y - 4) < .01, 'üst yerinde'); }
  const g = new Game('graph', 1280, 720, null, { mode: 'dogru' }), h = { hs: 40, l: Array.from({ length: 21 }, (_, i) => ({ x: 640, y: i ? 400 : 480 })) }; g.wait = 0; for (let i = 0; i < 40; i++) g.update(1 / 60, [h]); assert.ok(Math.abs(g.graphPen(h, g.graphPlace()).y - g.graphFrom({ x: 640, y: 400 }).y) < .01);
});

test('grafik çizeri: kamerada kaybolup uzakta beliren el çizgiyi oraya atlatmaz, yakınından sürdürür', () => {
  const g = new Game('graph', 1280, 720, null, { mode: 'dogru' }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = (n, f) => { for (let i = 0; i < n; i++) { if (f) at(g.graphTo(f(i))); g.update(1 / 60, [h]); } }; at({ x: 640, y: 10 }); g.wait = 0; go(40); const Q = g.graph_, { q } = Q, P = x => ({ x, y: q.f(x) });
  go(20, () => P(q.a)); h.lost = true; go(12); h.lost = false; go(12); assert.ok(Q.ink.length, 'kısa kayıp başlangıcı silmez'); go(60, i => P(q.a + i / 60)); h.lost = true; go(10); h.lost = false; const n = Q.ink.length; go(30, () => ({ x: q.b, y: -q.f(q.b) })); assert.equal(Q.ink.length, n); assert.equal(Q.phase, 'plan'); go(200, i => P(q.a + 1 + (q.b - q.a - 1) * Math.min(1, i / 160))); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 3);
  const e = new Game('graph', 720, 1280, null, { mode: 'dogru' }); e.wait = 0; for (let i = 0; i < 30; i++) e.update(1 / 60, [h]); const E = e.graph_, stop = E.q.b - .5, to = (n, f) => { for (let i = 0; i < n; i++) { at(e.graphTo({ x: f(i), y: E.q.f(f(i)) })); e.update(1 / 60, [h]); } }; to(60, () => E.q.a); to(180, i => E.q.a + (stop - E.q.a) * i / 179); assert.equal(E.phase, 'plan'); to(120, () => stop); assert.equal(E.phase, 'show', 'bitişe varamayan el'); assert.equal(E.n, 3);
});

// --- Kaldıraç ---
const leverer = (mode, W = 1280, H = 720) => { const g = new Game('lever', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(30); return { g, t, step }; };
const putAt = (s, at) => { const p = s.g.leverAt(at); tap(s, p.x, p.y); s.step(50); };

test('kaldıraç: her sorunun tek doğru yeri vardır, başlangıç yeri yanlıştır', () => {
  for (const mode of LEVER_MODES) for (let i = 0; i < 80; i++) { const L = newLevers(mode); assert.equal(L.length, LEVER_ROUNDS); for (const q of L) { const S = spotsOf(mode, q), good = S.filter(s => { const [l, r] = sides(q, s); return l === r; }), m = `${mode} ${JSON.stringify(q)}`; assert.deepEqual(good, [q.sol], m); assert.ok(S.includes(q.at) && q.at !== q.sol, m); assert.ok(q.items.every(o => o.w >= 1 && o.w <= 12 && Math.abs(o.s) <= 5 && o.toy), m); assert.equal(new Set(q.items.map(o => o.toy)).size, q.items.length); } }
});

test('kaldıraç: ilk denemede üç, ikincide iki, üçüncüde bir puan; üç yanlıştan sonra doğrusu görünür', () => {
  for (const mode of LEVER_MODES) { const s = leverer(mode), { g } = s; for (let k = 0; k < LEVER_ROUNDS; k++) { const Q = g.lever_; assert.equal(Q.k, k); putAt(s, Q.q.sol); assert.equal(Q.phase, 'drop'); assert.equal(Q.n, 3); s.step(90); assert.ok(Math.abs(Q.tilt) < .1, 'denge'); s.step(125); } assert.ok(g.over); assert.equal(g.score, 18); }
  for (const miss of [1, 2, 3]) { const s = leverer('agirlik'), { g } = s, Q = g.lever_, bad = spotsOf('agirlik', Q.q).find(v => v !== Q.q.sol), [l, r] = sides(Q.q, bad); for (let i = 0; i < miss; i++) { putAt(s, bad); assert.equal(Q.way, Math.sign(r - l)); s.step(60); assert.ok(Q.tilt * Q.way > .08, 'yatar'); s.step(110); } if (miss < 3) { assert.equal(Q.phase, 'plan'); putAt(s, Q.q.sol); assert.equal(g.score, 3 - miss); } else { assert.equal(Q.at, Q.q.sol); assert.ok(Q.told); assert.equal(g.score, 0); s.step(200); assert.equal(g.lever_.k, 1); } }
});

test('kaldıraç: kendiliğinden cevap verilmez, sürüklerken beklenir, oklar ve Enter çalışır', () => {
  const s = leverer('destek'), { g, t } = s, Q = g.lever_; s.step(400); assert.equal(Q.phase, 'plan'); const p = g.leverAt(Q.q.sol); t.press(1, p.x, p.y); s.step(120); assert.equal(Q.phase, 'plan', 'basılıyken'); assert.equal(Q.at, Q.q.sol); t.release(1); s.step(50); assert.equal(Q.phase, 'drop');
  const u = leverer('agirlik'), R = u.g.lever_, from = R.at, to = R.q.sol, L = []; for (let i = 0; i < Math.abs(to - from); i++) { u.g.arrow = { x: Math.sign(to - from), y: 0 }; u.g.update(1 / 60, []); u.g.arrow = null; u.g.update(1 / 60, []); L.push(R.at); } assert.equal(R.at, to, L.join()); for (let i = 0; i < 90; i++) u.g.update(1 / 60, []); assert.equal(R.phase, 'plan'); u.g.fire_ = true; u.g.update(1 / 60, []); assert.equal(R.phase, 'drop'); assert.equal(R.n, 3);
});

test('kaldıraç: kamerada duran parmak cevap verir; gezen, kaybolan ve önceki turdan kalan vermez', () => {
  for (const mode of LEVER_MODES) { const g = new Game('lever', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = (n, f) => { for (let i = 0; i < n; i++) { if (f) at(f(i)); g.update(1 / 60, [h]); } }; at({ x: 30, y: 30 }); g.wait = 0; go(60); const Q = g.lever_, shake = s => { const p = g.leverAt(s); return { x: p.x + Math.random() * 16 - 8, y: p.y + Math.random() * 16 - 8 }; }; assert.equal(Q.phase, 'plan');
    go(240, i => g.leverAt(-5 + (i % 80) / 8)); assert.equal(Q.phase, 'plan', 'gezen'); h.lost = true; go(200, () => shake(Q.q.sol)); assert.equal(Q.phase, 'plan', 'kaybolan'); h.lost = false; go(110, () => shake(Q.q.sol)); assert.equal(Q.phase, 'drop'); assert.equal(Q.n, 3);
    const last = Q.q.sol; go(400, () => shake(last)); assert.equal(g.lever_.k, 1); assert.equal(g.lever_.phase, 'plan', 'kalan parmak'); }
});

test('kaldıraç: tahta, yükler ve hesap her ekranda sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of LEVER_MODES) { const s = leverer(mode, W, H), { g } = s, P = g.leverPlace(), m = `${W}x${H} ${mode}`; assert.ok(P.x - P.u * 5.45 > 0 && P.x + P.u * 5.45 < W, `${m} en`); assert.ok(P.sum.y + P.sum.z * .6 < H * .897, `${m} hesap`); const low = P.text.y + P.text.z * .6; for (const at of spotsOf(mode, g.lever_.q)) for (const way of [-1, 1]) { g.lever_.at = at; const a = g.leverLimit(P, way), f = g.lever_.q.m ? 0 : at; assert.ok(a > .07, `${m} az yatar ${a}`); assert.ok(P.y - Math.sin(a) * P.u * (5 + way * f) - P.z * 1.42 > low, `${m} yazı ${at}`); } if (W >= 1280) assert.ok(P.u >= 95, m); assert.equal(g.turned(H, W).lever_, g.lever_); }
  const find = o => o?.leverWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).leverWords.length, 8, l);
});

// --- Yörünge ---
const launcher = (mode, W = 1280, H = 720) => { const g = new Game('orbit', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(30); return { g, t, step }; };
const flyTo = (s, v) => { const Q = s.g.orbit_, a = s.g.orbitTo(Q.q.start), b = s.g.orbitTip(v); s.t.press(1, a.x, a.y); s.step(2); s.t.move(1, b.x, b.y); s.step(2); s.t.release(1); s.step(2); };
const settle = (s, k) => { for (let i = 0; i < 2600 && !s.g.over && !k(); i++) s.step(); };
const nudge = (v, f, a = 0) => ({ x: (v.x * Math.cos(a) - v.y * Math.sin(a)) * f, y: (v.x * Math.sin(a) + v.y * Math.cos(a)) * f });

test('yörünge: her sorunun doğru hızı yörüngeye oturur, üç yıldızdan geçer ve ekranda kalır', () => {
  for (const mode of ORBIT_MODES) for (let i = 0; i < 60; i++) { const L = newOrbits(mode); assert.equal(L.length, ORBIT_ROUNDS); for (const q of L) { const s = { ...q.start, vx: q.v0.x, vy: q.v0.y }, near = q.stars.map(() => 9); let low = 9, high = 0; for (let k = 0; k < 1500; k++) { fall(s, q.mu, .01); const r = Math.hypot(s.x, s.y); low = Math.min(low, r); high = Math.max(high, r); q.stars.forEach((p, j) => { near[j] = Math.min(near[j], Math.hypot(p.x - s.x, p.y - s.y)); }); } assert.ok(near.every(d => d < .02), `${mode} ${near}`); assert.ok(low > q.r + .2 && high < .86, `${mode} ${low} ${high}`); assert.ok(Math.hypot(q.v0.x, q.v0.y) < 2.3 && Math.hypot(q.v0.x, q.v0.y) > .6); } }
});

test('yörünge: doğru okla bütün yıldızlar toplanır, elin küçük sapması affedilir', () => {
  for (const mode of ORBIT_MODES) for (const off of [[1, 0], [1.08, 0], [.93, 0], [1, .08], [1.04, -.06]]) { const s = launcher(mode), { g } = s; for (let k = 0; k < ORBIT_ROUNDS; k++) { const Q = g.orbit_; assert.equal(Q.k, k); s.step(30); flyTo(s, nudge(Q.q.v0, ...off)); assert.equal(Q.phase, 'fly'); settle(s, () => Q.end); assert.equal(Q.end, 'tam', `${mode} ${off} ${Q.end} ${Q.hit}`); settle(s, () => g.orbit_ !== Q); } assert.ok(g.over); assert.equal(g.score, 15); }
});

test('yörünge: yavaş uydu düşer, hızlısı kaçar, üç denemeden sonra doğrusu görünür', () => {
  const s = launcher('cember'), { g } = s, Q = g.orbit_, v = Q.q.v0; flyTo(s, nudge(v, .48)); settle(s, () => Q.end); assert.equal(Q.end, 'düştü'); settle(s, () => Q.phase === 'plan'); assert.equal(Q.tries, 1); assert.equal(Q.old.length, 1); s.step(30);
  flyTo(s, nudge(v, 1.6)); settle(s, () => Q.end); assert.equal(Q.end, 'kaçtı'); settle(s, () => Q.phase === 'plan'); s.step(30); flyTo(s, nudge(v, -1.6)); settle(s, () => Q.phase === 'show'); assert.equal(Q.phase, 'show'); assert.equal(g.score, Q.n); assert.ok(Q.n < 3); settle(s, () => g.orbit_.k === 1); assert.equal(g.orbit_.k, 1);
});

test('yörünge: kısa çekiş fırlatmaz, kendiliğinden başlamaz; oklar ve Enter çalışır', () => {
  const s = launcher('elips'), { g } = s, Q = g.orbit_; s.step(400); assert.equal(Q.phase, 'plan'); flyTo(s, { x: .2, y: 0 }); assert.equal(Q.phase, 'plan'); g.fire_ = true; g.update(1 / 60, []); assert.equal(Q.phase, 'plan', 'ok seçilmeden Enter');
  for (let i = 0; i < 400; i++) { const d = Q.v ? { x: Q.q.v0.x - Q.v.x, y: Q.q.v0.y - Q.v.y } : { x: 0, y: 1 }; g.arrow = { x: Math.abs(d.x) > .02 ? Math.sign(d.x) : 0, y: Math.abs(d.y) > .02 ? Math.sign(d.y) : 0 }; g.update(1 / 60, []); } g.arrow = null; g.fire_ = true; g.update(1 / 60, []); assert.equal(Q.phase, 'fly'); settle(s, () => Q.end); assert.equal(Q.end, 'tam');
});

test('yörünge: kamerada uydu tutulmadan ok çıkmaz, duran parmak fırlatır, kaybolan el fırlatmaz', () => {
  for (const mode of ORBIT_MODES) { const g = new Game('orbit', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, at = p => { h.l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })); }, go = (n, f) => { for (let i = 0; i < n; i++) { if (f) at(f(i)); g.update(1 / 60, [h]); } }, shake = p => ({ x: p.x + Math.random() * 12 - 6, y: p.y + Math.random() * 12 - 6 }); at({ x: 30, y: 30 }); g.wait = 0; go(240); const Q = g.orbit_, tip = () => g.orbitTip(Q.q.v0), s0 = () => g.orbitTo(Q.q.start); assert.equal(Q.phase, 'plan'); assert.ok(!Q.v);
    go(40, () => shake(s0())); assert.ok(Q.on, 'tutuldu'); go(200, () => shake(s0())); assert.equal(Q.phase, 'plan', 'uydunun üstünde bekleyen'); go(40, i => ({ x: s0().x + (tip().x - s0().x) * i / 39, y: s0().y + (tip().y - s0().y) * i / 39 })); h.lost = true; go(30, () => tip()); assert.equal(Q.phase, 'plan'); assert.ok(Q.on, 'kısa kayıp'); h.lost = false; go(130, () => shake(tip())); assert.equal(Q.phase, 'fly'); for (let i = 0; i < 1200 && !Q.end; i++) go(1); assert.equal(Q.end, 'tam', mode); }
  const g = new Game('orbit', 1280, 720, null, { mode: 'cember' }), h = { hs: 90, l: Array.from({ length: 21 }, () => ({ x: 20, y: 20 })), lost: false }; g.wait = 0; for (let i = 0; i < 60; i++) g.update(1 / 60, [h]); const p = g.orbitTo(g.orbit_.q.start); h.l = Array.from({ length: 21 }, () => p); for (let i = 0; i < 60; i++) g.update(1 / 60, [h]); assert.ok(g.orbit_.on); h.lost = true; for (let i = 0; i < 90; i++) g.update(1 / 60, [h]); assert.ok(!g.orbit_.on, 'uzun kayıp bırakır');
});

test('yörünge: sahne her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = launcher('elips', W, H), { g } = s, P = g.orbitPlace(), m = `${W}x${H}`; assert.ok(P.x - P.S * .97 >= 0 && P.y + P.S * .97 < H * .897, `${m} sahne`); assert.ok(P.y - P.S * .97 > P.text.y + P.text.z * .5, `${m} yazı`); assert.ok(P.S > g.U * .28, `${m} küçük ${P.S / g.U}`); assert.ok(P.left.y + P.left.dy * 2 + P.left.z / 2 < H && P.left.x + P.left.z / 2 < (W > H ? P.x - P.S : W), `${m} haklar`); assert.ok(g.orbitSpots().length >= 4); assert.equal(g.turned(H, W).orbit_, g.orbit_); }
  const find = o => o?.orbitWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).orbitWords.length, 8, l);
});
// --- Köprü mühendisi ---
const span = (mode, W = 1280, H = 720) => { const g = new Game('bridge', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, press = id => { const p = g.bridgeSpots().find(s => s.id === id); t.press(1, p.x, p.y); step(2); t.release(1); step(2); }; g.wait = 0; step(40); return { g, t, step, press, until: k => { for (let i = 0; i < 1500 && !g.over && !k(); i++) step(); } }; };
// Verilen çubuk sayısıyla ayakta kalan en küçük köprü, oyunun kendi çözümünden bağımsız aranır.
const spanBest = L => { const p = spanPlan(L), n = p.slots.length; return Array.from({ length: 1 << n }, (_, i) => p.slots.map((_, j) => j).filter(j => i >> j & 1)).sort((a, b) => a.length - b.length).find(s => s.length <= L.most && spanHolds(p, [...p.road, ...s.map(j => p.slots[j])], L.limit)); };

test('köprü mühendisi: her bölüm verilen çubuklarla kurulur, ilk denemede on beş puan gelir', () => {
  for (const [mode, levels] of Object.entries(SPANS)) { const s = span(mode), { g } = s; levels.forEach((L, k) => { const Q = g.bridge_, best = spanBest(L); assert.equal(Q.k, k); assert.ok(best, `${mode} ${k}`); for (const i of best) s.press(i); assert.deepEqual([...Q.on].sort((a, b) => a - b), best, `${mode} ${k}`); s.press('go'); assert.equal(Q.phase, 'ride'); s.until(() => Q.phase !== 'ride'); assert.equal(Q.phase, 'won', `${mode} ${k}`); assert.equal(Q.n, 3); s.until(() => g.bridge_ !== Q); if (!g.over) s.step(30); }); assert.ok(g.over); assert.equal(g.score, 15); }
});

test('köprü mühendisi: eksik köprü yıkılır, çubuklar kalır, üçüncüden sonra çözüm gösterilir ve o da ayakta kalır', () => {
  for (const [mode, levels] of Object.entries(SPANS)) { const s = span(mode), { g } = s; levels.forEach((L, k) => { const Q = g.bridge_; s.press(spanBest(L)[0]); const kept = [...Q.on]; if (spanHolds(Q.p, [...Q.p.road, ...kept.map(j => Q.p.slots[j])], L.limit)) { s.press('go'); s.until(() => g.bridge_ !== Q); s.step(30); return; } for (let i = 1; i <= SPAN_TRIES; i++) { s.press('go'); s.until(() => Q.phase === 'fall'); assert.equal(Q.phase, 'fall', `${mode} ${k}`); assert.equal(Q.tries, i); for (let j = 0; j < 100; j++) { s.step(); assert.ok((Q.fall?.pts || []).every(p => Number.isFinite(p.x + p.y) && Math.abs(p.x) < 20 && Math.abs(p.y) < 20), 'savrulma'); } s.until(() => Q.phase !== 'fall'); if (i < SPAN_TRIES) { assert.equal(Q.phase, 'plan'); assert.deepEqual(Q.on, kept); s.step(30); } } assert.ok(Q.told); assert.equal(Q.fall, null, 'yıkık köprü çizilmez'); s.until(() => Q.phase !== 'ride'); assert.equal(Q.phase, 'won', `${mode} ${k} çözüm`); assert.equal(Q.n, 0); s.until(() => g.bridge_ !== Q); if (!g.over) s.step(30); }); assert.ok(g.over); }
});

test('köprü mühendisi: ikinci deneme iki puandır, çubuk sayısı aşılmaz, basılan çubuk sökülür, araba kendi başına yola çıkmaz', () => {
  const s = span('kolay'), { g } = s, Q = g.bridge_; s.step(600); assert.equal(Q.phase, 'plan'); s.press('go'); assert.equal(Q.phase, 'plan', 'çubuksuz'); s.press(0); s.press(1); s.press(1); assert.deepEqual(Q.on, [0]); s.press('go'); s.until(() => Q.phase === 'fall'); s.until(() => Q.phase === 'plan'); s.step(30); s.press(1); s.press(2); s.press('go'); s.until(() => Q.phase === 'won'); assert.equal(g.score, 2);
  s.until(() => g.bridge_ !== Q); s.step(30); const R = g.bridge_; assert.equal(R.L.most, 2); for (const i of [0, 1, 2]) s.press(i); assert.deepEqual(R.on, [0, 1]); assert.ok(R.empty > 0);
});

test('köprü mühendisi: kamerada bekleyen parmak bir kez takar, titreme bozmaz, kaybolan el saymaz', () => {
  for (const mode of Object.keys(SPANS)) { const g = new Game('bridge', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, go = (n, p) => { for (let i = 0; i < n; i++) { if (p) { const q = { x: p.x + Math.random() * 14 - 7, y: p.y + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); } g.update(1 / 60, [h]); } }, away = { x: 60, y: 60 }, spot = id => g.bridgeSpots().find(s => s.id === id); go(1, away); g.wait = 0; go(60, away); const Q = g.bridge_; assert.equal(Q.phase, 'plan'); go(20, spot(0)); go(20, away); assert.deepEqual(Q.on, [], 'geçen el'); go(200, spot(0)); assert.deepEqual(Q.on, [0], 'tek kez'); go(10, away); go(80, spot(0)); assert.deepEqual(Q.on, [], 'söküldü'); h.lost = true; go(200, spot(1)); assert.deepEqual(Q.on, []); h.lost = false; go(10, away); for (const i of spanBest(Q.L)) { go(80, spot(i)); go(5, away); } go(110, spot('go')); assert.equal(Q.phase, 'ride'); for (let i = 0; i < 600 && Q.phase === 'ride'; i++) go(1, away); assert.equal(Q.phase, 'won', mode); }
});

test('köprü mühendisi: her bölüm her ekrana sığar, noktalar birbirinden ayrılır, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const [mode, levels] of Object.entries(SPANS)) { const s = span(mode, W, H), { g } = s; levels.forEach((L, k) => { g.bridge_.k = k - 1; g.bridgeDeal(); const P = g.bridgePlace(), Q = g.bridge_, m = `${W}x${H} ${mode} ${k}`, at = Q.p.nodes.map(p => g.bridgeAt(p, P)), spots = g.bridgeSpots(); assert.ok(at.every(p => p.x > W * .02 && p.x < W * .98 && p.y < H * .897), `${m} sahne`); assert.ok(Math.min(...at.map(p => p.y)) - P.u * .1 > P.text.y + P.text.z * .5, `${m} yazı`); assert.ok(P.go.y + P.go.r < H * .9 && P.go.x + P.go.r < W, `${m} düğme`);
    spots.forEach((a, i) => spots.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > g.U * .058, `${m} ${a.id} ${b.id} ${Math.hypot(a.x - b.x, a.y - b.y) / g.U}`))); assert.ok(P.y - P.u * .95 > P.text.y, `${m} robot`); }); assert.equal(g.turned(H, W).bridge_, g.bridge_); }
  const find = o => o?.bridgeWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).bridgeWords.length, 8, l);
});
// --- Mıknatıs labirenti ---
const cellMid = (a, i) => ({ x: i % a + .5, y: (i / a | 0) + .5 }), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Topun biraz önünden giden el. where: sıradaki kareleri gezer.
const leader = (g, goals) => { const { M } = g.magnet_; let from = M.start, path = [], k = 0, n = 0; return () => { const b = g.magnet_.ball; while (n < goals.length && (!path.length || gap(b, cellMid(M.a, goals[n])) < .33)) { if (path.length) { from = goals[n++]; if (n >= goals.length) break; } path = magnetPath(M, from, goals[n]); k = 0; } while (k < path.length - 1 && gap(b, cellMid(M.a, path[k])) < .35) k++; const c = cellMid(M.a, path[k]), d = gap(b, c) || 1; return g.magnetAt({ x: b.x + (c.x - b.x) / d * .7, y: b.y + (c.y - b.y) / d * .7 }); }; };
const magnetGame = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('magnet', W, H, null, { touch, mode }), h = { hs: 90, l: [] }, go = (n, f) => { for (let i = 0; i < n && !g.over; i++) { const p = f?.(); if (p) h.l = Array.from({ length: 21 }, () => p); g.update(1 / 60, p ? [h] : []); } }; go(1, () => ({ x: 1, y: 1 })); g.wait = 0; go(1); return { g, h, go }; };

test('mıknatıs labirenti: her labirentte robota ve yıldızlara yol var, tuzaklar yolun üstünde değil', () => {
  for (const [mode, { size, pits, reds }] of Object.entries(MAGNET_MAZES)) for (let i = 0; i < 200; i++) { const [a, b] = size[i % 5], M = newMagnetMaze(mode, i % 5); assert.equal(M.a * M.b, a * b); assert.equal(M.open.size, a * b - 1); assert.equal(M.stars.length, 2); assert.equal(M.pits.length, pits); assert.equal(M.reds.length, reds); assert.equal(new Set([M.start, M.exit, ...M.stars, ...M.pits, ...M.reds]).size, 4 + pits + reds); for (const s of [M.exit, ...M.stars]) assert.ok(magnetPath(M, M.start, s, [...M.pits, ...M.reds])); const ball = { ...cellMid(M.a, M.start), vx: 0, vy: 0 }; for (let k = 0; k < 300; k++) magnetRoll(ball, M, null, 1 / 60); assert.ok(gap(ball, cellMid(M.a, M.start)) < .05, 'el yokken top durur'); }
});

test('mıknatıs labirenti: top duvardan geçmez, yavaş karelerde bile', () => {
  for (const dt of [1 / 60, 1 / 15, .05]) for (let i = 0; i < 40; i++) { const M = newMagnetMaze('zor', i % 5), ball = { ...cellMid(M.a, M.start), vx: 0, vy: 0 }; let hand = { x: 1, y: 1 }, was = M.start; for (let k = 0; k < 600; k++) { if (k % 12 === 0) hand = { x: ball.x + Math.random() * 3 - 1.5, y: ball.y + Math.random() * 3 - 1.5 }; magnetRoll(ball, M, hand, dt); assert.ok(ball.x > STEEL_R && ball.x < M.a - STEEL_R && ball.y > STEEL_R && ball.y < M.b - STEEL_R); const now = (ball.y | 0) * M.a + (ball.x | 0); if (now !== was) { const p = magnetPath(M, was, now); assert.ok(p.length <= 3, `duvardan geçti ${p}`); was = now; } } }
});

test('mıknatıs labirenti: topu önden götüren el bütün yıldızları toplar, yatayda ve dikeyde', () => {
  for (const mode of Object.keys(MAGNET_MAZES)) for (const [W, H] of [[1280, 720], [640, 1280]]) { const { g, go } = magnetGame(mode, W, H); for (let k = 0; k < 5; k++) { const Q = g.magnet_; assert.equal(Q.k, k); const f = leader(g, [...Q.M.stars, Q.M.exit]); for (let i = 0; i < 3600 && Q.phase === 'roll'; i++) go(1, f); assert.equal(Q.phase, 'won', `${mode} ${k}`); assert.equal(Q.n, 3); for (let i = 0; i < 200 && g.magnet_ === Q && !g.over; i++) go(1); } assert.ok(g.over); assert.equal(g.score, 15); }
});

test('mıknatıs labirenti: çukur ve kırmızı mıknatıs başa döndürür, yıldız kalır, süre bitince sıradaki gelir', () => {
  const { g, go } = magnetGame('zor'), Q = g.magnet_, { M } = Q; for (const [trap, why] of [[M.pits[0], 3], [M.reds[0], 4]]) { const f = leader(g, [trap]); for (let i = 0; i < 2400 && Q.phase === 'roll'; i++) go(1, f); assert.equal(Q.phase, 'lost'); assert.equal(Q.why, why); const n = Q.got.length; go(90); assert.equal(Q.phase, 'roll'); assert.ok(gap(Q.ball, cellMid(M.a, M.start)) < .05); assert.equal(Q.got.length, n); }
  // Yanından geçen topu kırmızı mıknatıs kendine çeker.
  const near = Array.from({ length: M.a * M.b }, (_, i) => i).find(i => magnetPath(M, M.reds[0], i).length === 2), ball = { ...cellMid(M.a, near), vx: 0, vy: 0 }; for (let i = 0; i < 240; i++) magnetRoll(ball, M, null, 1 / 60); assert.ok(gap(ball, cellMid(M.a, M.reds[0])) < .38); const score = g.score; for (let i = 0; i < 4000 && Q.phase === 'roll'; i++) go(1); assert.equal(Q.phase, 'won'); assert.equal(Q.end, 7); assert.equal(g.score, score); go(130); assert.equal(g.magnet_.k, 1);
});

test('mıknatıs labirenti: uzak ve kaybolan el topu götürmez, kamerada da oynanır, fare basmadan götürür', () => {
  const { g, h, go } = magnetGame('kolay', 1280, 720, false), Q = g.magnet_, s = cellMid(Q.M.a, Q.M.start); go(40, () => ({ x: 5, y: 5 })); h.lost = true; const f = leader(g, [...Q.M.stars, Q.M.exit]); go(120, f); assert.ok(gap(Q.ball, s) < .02, 'kayıp el'); h.lost = false; for (let i = 0; i < 3000 && Q.phase === 'roll'; i++) go(1, f); assert.equal(Q.n, 3);
  const m = new Game('magnet', 1280, 720, null, { touch: true, mode: 'kolay' }), t = new Touch(); m.wait = 0; m.update(1 / 60, []); const lead = leader(m, [...m.magnet_.M.stars, m.magnet_.M.exit]), R = m.magnet_; for (let i = 0; i < 3000 && R.phase === 'roll'; i++) { const p = lead(); t.move(1, p.x, p.y, true); m.update(1 / 60, t.hands(m, 1 / 60)); } assert.equal(R.n, 3);
});

test('mıknatıs labirenti: her labirent her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(MAGNET_MAZES)) { const { g } = magnetGame(mode, W, H); for (let k = 0; k < 5; k++) { g.magnet_.k = k - 1; g.magnetDeal(); const P = g.magnetPlace(), { a, b } = g.magnet_.M, p = g.magnetAt({ x: 0, y: 0 }), q = g.magnetAt({ x: a, y: b }), m = `${W}x${H} ${mode} ${k}`, e = P.u * .12; assert.ok(p.x - e >= 0 && q.x + e <= W && q.y + e < H * .905, `${m} sahne ${(q.y + e) / H}`); assert.ok(p.y - e > P.text.y + P.text.z * .5, `${m} yazı`); assert.ok(P.u > g.U * .12, `${m} küçük ${P.u / g.U}`); const r = g.magnetFrom(g.magnetAt({ x: 1.2, y: 2.3 })); assert.ok(Math.abs(r.x - 1.2) + Math.abs(r.y - 2.3) < 1e-6); } assert.equal(g.turned(H, W).magnet_, g.magnet_); }
  const find = o => o?.magnetWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).magnetWords.length, 8, l);
});
// --- Element avı ---
const elements = (mode, W = 1280, H = 720) => { const g = new Game('periodic', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, press = Z => { const p = g.periodicAt(Z); t.press(1, p.x, p.y); step(2); t.release(1); step(2); }, next = Q => { for (let i = 0; i < 400 && g.periodic_ === Q && !g.over; i++) step(); step(30); }; g.wait = 0; step(40); return { g, t, step, press, next }; };

test('element avı: tablo gerçek periyodik tablonun ana gruplarıdır, sorular tekrarsızdır', () => {
  assert.equal(MARKS.join(' '), 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'); const at = Object.fromEntries(MARKS.map((m, i) => [m, elementPlace(i + 1).join()])); assert.equal(at.H, '0,0'); assert.equal(at.He, '7,0'); for (const [col, list] of [[0, 'Li Na'], [1, 'Be Mg'], [2, 'B Al'], [3, 'C Si'], [4, 'N P'], [5, 'O S'], [6, 'F Cl'], [7, 'Ne Ar']]) list.split(' ').forEach((m, r) => assert.equal(at[m], `${col},${r + 1}`));
  assert.deepEqual(HINTED.map(z => MARKS[z - 1]), 'H He Li C N O F Ne Al Si S Cl'.split(' ')); for (const mode of ELEMENT_MODES) for (let i = 0; i < 50; i++) { const l = newAsks(mode); assert.equal(new Set(l).size, ELEMENT_ASKS); if (mode === 'ipucu') assert.ok(l.every(z => HINTED.includes(z))); }
});

test('element avı: ilk seferde iki, ikincide bir puan; iki yanlıştan sonra doğrusu görünür', () => {
  for (const mode of ELEMENT_MODES) { const s = elements(mode), { g } = s; for (let k = 0; k < ELEMENT_ASKS; k++) { const Q = g.periodic_; assert.equal(Q.k, k); s.press(Q.z); assert.equal(Q.phase, 'show'); assert.equal(Q.n, 2); s.next(Q); } assert.ok(g.over); assert.equal(g.score, 20); }
  const s = elements('ad'), { g } = s, Q = g.periodic_, no = [1, 2, 3].filter(z => z !== Q.z); s.press(no[0]); assert.equal(Q.phase, 'ask'); s.press(no[0]); assert.equal(Q.wrong.length, 1, 'aynı yanlış iki kez sayılmaz'); s.press(Q.z); assert.equal(g.score, 1); s.next(Q); const R = g.periodic_, bad = [1, 2, 3].filter(z => z !== R.z); s.press(bad[0]); s.press(bad[1]); assert.equal(R.phase, 'show'); assert.equal(R.n, 0); assert.equal(g.score, 1); s.next(R); assert.equal(g.periodic_.k, 2);
});

test('element avı: soru kendiliğinden geçmez, boşluğa dokunmak sayılmaz', () => {
  const s = elements('yer'), { g, t } = s, Q = g.periodic_; s.step(1800); assert.equal(g.periodic_, Q); assert.equal(Q.phase, 'ask'); const a = g.periodicPlace().ask; t.press(1, a.x, a.y); s.step(4); t.release(1); s.step(4); assert.equal(Q.wrong.length, 0); assert.equal(Q.phase, 'ask');
});

test('element avı: kamerada bekleyen parmak seçer, geçen ve kaybolan el seçmez, yanlış kutu yeniden sayılmaz', () => {
  for (const mode of ELEMENT_MODES) { const g = new Game('periodic', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 14 - 7, y: p.y + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); g.update(1 / 60, [h]); } }, away = { x: 20, y: 20 }; go(1, away); g.wait = 0; go(40, away); const Q = g.periodic_, bad = Q.z === 5 ? 6 : 5; for (let z = 3; z < 11; z++) go(8, g.periodicAt(z)); go(20, away); assert.equal(Q.wrong.length, 0, 'geçen el'); h.lost = true; go(120, g.periodicAt(Q.z)); assert.equal(Q.phase, 'ask'); h.lost = false; go(300, g.periodicAt(bad)); assert.deepEqual(Q.wrong, [bad]); assert.equal(Q.phase, 'ask'); go(90, g.periodicAt(Q.z)); assert.equal(Q.phase, 'show'); assert.equal(g.score, 1); }
  // Kutunun kenarında titreyen parmak da seçebilir.
  const g = new Game('periodic', 1280, 720, null, { mode: 'ad' }), h = { hs: 90, l: [{}] }; h.l = Array.from({ length: 21 }, () => ({ x: 20, y: 20 })); g.update(1 / 60, [h]); g.wait = 0; for (let i = 0; i < 40; i++) g.update(1 / 60, [h]); const Q = g.periodic_, p = g.periodicAt(Q.z), w = g.periodicPlace().w; for (let i = 0; i < 200 && Q.phase === 'ask'; i++) { const x = p.x + (i % 8 === 7 ? w * .56 : w * .4) * (Q.z === 2 || Q.z % 8 === 2 ? -1 : 1); h.l = Array.from({ length: 21 }, () => ({ x, y: p.y })); g.update(1 / 60, [h]); } assert.equal(Q.phase, 'show'); assert.equal(Q.n, 2);
});

test('element avı: tablo her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const s = elements('ad', W, H), { g } = s, P = g.periodicPlace(), m = `${W}x${H}`; assert.ok(P.x >= 0 && P.y + P.h * 3 < H * .897, `${m} sığmıyor`); assert.ok(P.y > P.dots.y + g.U * .02, `${m} noktalar`); assert.ok(P.w >= W * .1 && P.h > g.U * .15, `${m} küçük ${P.w} ${P.h}`); for (const [i] of MARKS.entries()) for (const [j] of MARKS.entries()) if (i !== j) { const a = g.periodicAt(i + 1), b = g.periodicAt(j + 1); assert.ok(Math.abs(a.x - b.x) > P.w * .99 || Math.abs(a.y - b.y) > P.h * .99); } const a = g.periodicAt(1), b = g.periodicAt(2); assert.ok(P.ask.x - P.ask.w / 2 > a.x + P.w / 2 && P.ask.x + P.ask.w / 2 < b.x - P.w / 2 && P.ask.y + P.ask.h / 2 < P.y + P.h, `${m} soru`); assert.equal(g.turned(H, W).periodic_, g.periodic_); }
  const find = o => o?.elementWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }), names = [...t.elements, ...t.elementsMore]; assert.equal(t.elementWords.length, 9, l); assert.equal(new Set(names).size, 18, l); assert.equal(new Set(t.elementClues).size, HINTED.length, l); HINTED.forEach((z, i) => assert.ok(!t.elementClues[i].toLowerCase().includes(names[z - 1].toLowerCase()), `${l} ipucu cevabı söylüyor: ${names[z - 1]}`)); } assert.equal(elementName(11), 'Sodyum'); assert.equal(elementName(17), 'Klor');
});
// --- Denklemi dengele ---
const lab = (mode, W = 1280, H = 720) => { const g = new Game('equation', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, press = id => { const p = g.equationSpots().find(s => s.id === id); t.press(1, p.x, p.y); step(2); t.release(1); step(2); }, next = Q => { for (let i = 0; i < 400 && g.equation_ === Q && !g.over; i++) step(); step(30); }; g.wait = 0; step(40); return { g, t, step, press, next }; };

test('denklemi dengele: her denklemin yazılan çözümü doğrudur ve en küçük tam sayılardır, baştan dengeli olan yoktur', () => {
  const div = (a, b) => b ? div(b, a % b) : a, seen = new Set(); for (const [mode, groups] of Object.entries(EQUATIONS)) { assert.equal(groups.reduce((s, g) => s + Math.min(2, g.length), 0), EQUATION_ROUNDS, mode); for (const e of groups.flat()) { assert.ok(!seen.has(e)); seen.add(e); const terms = parseEquation(e), n = terms.map(t => t.n); assert.ok(terms.length >= 2 && terms.length <= 4); assert.ok(terms.every(t => t.n <= EQUATION_MOST)); assert.ok(tally(terms, n).every(([, a, b]) => a === b), e); assert.equal(n.reduce(div), 1, e); assert.ok(!tally(terms, n.map(() => 1)).every(([, a, b]) => a === b), e);
    // Başka bir en küçük çözüm yok: oyuncunun bulduğu doğru sayılmamazlık etmez.
    const all = []; const walk = (h, i) => { if (i === n.length) { if (h.reduce(div) === 1 && tally(terms, h).every(([, a, b]) => a === b)) all.push(h.join()); return; } for (let v = 1; v <= EQUATION_MOST; v++) walk([...h, v], i + 1); }; walk([], 0); assert.deepEqual(all, [n.join()], e);
    for (const { f } of terms) { const m = moleculeShape(f), c = {}; for (const [a] of m.atoms) c[a] = (c[a] || 0) + 1; assert.deepEqual(c, atomsIn(f), f); } } }
  assert.deepEqual(atomsIn('C2H4O2'), { C: 2, H: 4, O: 2 });
});

test('denklemi dengele: doğru sayılar üç puan getirir, fazla deneme puanı düşürür, oyun on sekizle biter', () => {
  for (const mode of Object.keys(EQUATIONS)) { const s = lab(mode), { g } = s; for (let k = 0; k < EQUATION_ROUNDS; k++) { const Q = g.equation_; assert.equal(Q.k, k); Q.terms.forEach((m, i) => { for (let j = 1; j < m.n; j++) s.press(i + '+'); }); assert.equal(Q.phase, 'won', Q.list[k]); assert.equal(Q.n, 3); s.next(Q); } assert.ok(g.over); assert.equal(g.score, 18); }
  const s = lab('orta'), { g } = s, Q = g.equation_; for (let i = 0; i < 3; i++) { s.press('0+'); s.press('0-'); } assert.equal(g.equationStars(), 3 - (6 - Q.terms.reduce((a, t) => a + t.n - 1, 0) > 2)); for (let i = 0; i < 6; i++) { s.press('0+'); s.press('0-'); } assert.equal(g.equationStars(), 1);
});

test('denklemi dengele: katı alınmış sayılar dengeli ama bitmiş sayılmaz, sayı birin altına ve üst sınırın üstüne çıkmaz', async () => {
  const { T: Texts } = await import('../src/i18n/oyun.js');
  const s = lab('kolay'), { g } = s, Q = g.equation_; Q.terms = parseEquation('2 H2 + O2 = 2 H2O'); Q.have = [3, 2, 4]; s.press('0+'); assert.equal(g.equationState(), 'büyük'); assert.equal(Q.phase, 'plan'); assert.equal(g.equationWord(), Texts.equationWords[3]); s.press('0-'); s.press('0-'); s.press('1-'); s.press('2-'); assert.equal(Q.phase, 'plan'); s.press('2-'); assert.equal(Q.phase, 'won');
  const r = lab('zor'), R = r.g.equation_; r.press('0-'); assert.equal(R.have[0], 1); assert.equal(R.moves, 0); R.terms[0].n = 99; for (let i = 0; i < 12; i++) r.press('0+'); assert.ok(R.have[0] <= EQUATION_MOST);
});

test('denklemi dengele: kendiliğinden bir şey olmaz, uzun bekleyince ipucu parlar', () => {
  const s = lab('orta'), { g } = s, Q = g.equation_; assert.equal(g.equationHint(), null); s.step(1300); assert.equal(Q.phase, 'plan'); assert.ok(Q.have.every(n => n === 1)); for (let i = 0; i < 30 && Q.phase === 'plan'; i++) { Q.idle = 20; const h = g.equationHint(); assert.ok(h); s.press(h); } assert.equal(Q.phase, 'won'); assert.equal(Q.n, 3);
});

test('denklemi dengele: kamerada bekleyen parmak birer birer ekler, geçen ve kaybolan el eklemez', () => {
  for (const mode of Object.keys(EQUATIONS)) { const g = new Game('equation', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 12 - 6, y: p.y + Math.random() * 12 - 6 }; h.l = Array.from({ length: 21 }, () => q); g.update(1 / 60, [h]); } }, away = { x: 20, y: 20 }, at = id => g.equationSpots().find(s => s.id === id); go(1, away); g.wait = 0; go(40, away); const Q = g.equation_; for (const s of g.equationSpots()) go(15, s); assert.ok(Q.have.every(n => n === 1), 'geçen el'); h.lost = true; go(200, at('0+')); assert.equal(Q.have[0], 1); h.lost = false; go(10, away); Q.terms.forEach((m, i) => { for (let k = 0; k < 900 && Q.phase === 'plan' && Q.have[i] < m.n; k++) go(1, at(i + '+')); go(5, away); }); assert.equal(Q.phase, 'won', mode); assert.equal(Q.n, 3); }
});

test('denklemi dengele: her denklem her ekrana sığar, düğmeler ayrıdır, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(EQUATIONS)) { const { g } = lab(mode, W, H); for (const e of EQUATIONS[mode].flat()) { g.equation_.terms = parseEquation(e); const P = g.equationPlace(), m = `${W}x${H} ${e}`, spots = g.equationSpots(); assert.equal(spots.length, g.equation_.terms.length * 2); for (const s of spots) assert.ok(s.x - s.r > 0 && s.x + s.r < W && s.y + s.r < P.sums.y, `${m} düğme`); assert.ok(spots[0].r > g.U * .045, `${m} küçük ${spots[0].r / g.U}`); spots.forEach((a, i) => spots.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r * 2, `${m} ${a.id} ${b.id}`))); for (const c of P.terms) assert.ok(c.y - c.h / 2 > P.text.y + P.text.z * .5 && c.x - c.w / 2 > 0, `${m} kart`); assert.ok(P.sums.y + P.sums.h / 2 < H * .897, `${m} terazi`); } assert.equal(g.turned(H, W).equation_, g.equation_); }
  const find = o => o?.equationWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).equationWords.length, 6, l);
});

test('maskot oyuncu: parçalar, takip çizgileri ve yüz', async () => {
  const { KUKLA, Mood, drawKukla, drawLines } = await import('../src/engine/kukla.js'), { SHEETS } = await import('../src/engine/kukla-data.js'), sharp = (await import('sharp')).default;
  for (const [who, name] of Object.entries(KUKLA)) {
    const file = new URL('../public/' + spriteFile(name), import.meta.url), m = await sharp(readFileSync(file)).metadata(), { at, pts } = SHEETS[who];
    for (const n of ['govde', 'ustkol', 'onkol', 'uyluk', 'baldir', 'ayak', 'el', 'yumruk', 'eldiven', 'bak', 'kirp', 'sevinc', 'saskin']) { const [x, y, w, h] = at[n]; assert.ok(x + w <= m.width && y + h <= m.height, `${who} ${n}`); }
    assert.equal(pts.el.length, 21);
  }
  assert.deepEqual(GAMES.find(g => g.id === 'pose').art, [KUKLA.buyuk]);
  // Resim inmediyse çizilmez, çağıran düz figüre döner; çizgiler yine görünür.
  let dots = 0; const x = new Proxy({}, { get: (_, k) => k === 'arc' ? () => dots++ : () => {}, set: () => true }), p = bodyAt({}, 400, 300, 400); assert.equal(drawKukla(x, p, 400), false); drawLines(x, p, 400); assert.ok(dots >= 16 + 42, `${dots} nokta`);
  const d = new Mood(), g = { id: 'keeper', clock: 1, score: 0, lives: 3 }; assert.equal(d.see(g, 0, 400).face, 'bak'); assert.equal(d.see(g, 0, 400).hands, 'eldiven');
  g.clock = 1.1; g.score = 1; assert.equal(d.see(g, 0, 400).face, 'sevinc'); g.clock = 1.2; g.lives = 2; assert.equal(d.see(g, 0, 400).face, 'saskin'); g.clock = 2.5; assert.equal(d.see(g, 0, 400).face, 'bak');
});

// --- Katı, sıvı, gaz ---
const boiler = (mode, W = 1280, H = 720) => { const g = new Game('matter', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, warm = u => { const { bar } = g.matterPlace(), y = bar.y + bar.h * (1 - u); t.press(1, bar.x, y); step(2); t.release(1); step(1); }, aim = () => { const Q = g.matter_; return [Q.m / 2 - .03, (Q.m + Q.b) / 2, .97, Q.m, Q.b][Q.goal]; }; g.wait = 0; step(3); return { g, t, step, warm, aim }; };

test('katı, sıvı, gaz: ısıya göre hâl doğrudur, erirken ve kaynarken sıcaklık değişmez', () => {
  assert.deepEqual([0, .2, .3, .5, .7, .8, 1].map(u => stateAt(u, .3, .7)), [0, 0, 3, 1, 4, 2, 2]); for (const { at } of MATTER_THINGS) { assert.ok(at[0] < at[1] && at[1] < at[2] && at[2] < at[3] && at[0] >= -273); let last = -999; for (let u = 0; u <= 1.0001; u += .01) { const d = degrees(u, .3, .7, at); assert.ok(d >= last); last = d; } assert.equal(degrees(0, .3, .7, at), at[0]); assert.equal(degrees(.3, .3, .7, at), at[1]); assert.equal(degrees(.35, .3, .7, at), at[1]); assert.equal(degrees(.66, .3, .7, at), at[2]); assert.equal(degrees(.74, .3, .7, at), at[2]); assert.equal(degrees(1, .3, .7, at), at[3]); }
});

test('katı, sıvı, gaz: istenen hâlde tutunca üç puan gelir, oyun sekiz turda biter, aynı hâl hazır gelmez', () => {
  for (const mode of Object.keys(MATTER_RULES)) { const s = boiler(mode), { g } = s; for (let k = 0; k < MATTER_ROUNDS; k++) { const Q = g.matter_; assert.equal(Q.k, k); assert.notEqual(g.matterState(), Q.goal, 'hazır'); assert.ok(MATTER_RULES[mode].goals.includes(Q.goal)); s.warm(s.aim()); s.step(300); assert.equal(Q.phase === 'won' || g.over, true, `${mode} ${k}`); assert.equal(Q.n, 3); for (let i = 0; i < 400 && g.matter_ === Q && !g.over; i++) s.step(); } assert.ok(g.over, mode); assert.equal(g.score, 24); }
});

test('katı, sıvı, gaz: yanlış ısıda beklemek kazandırmaz, geçerken uğramak yetmez, geciken az puan alır ve yön okunu görür', () => {
  const s = boiler('kolay'), { g } = s, Q = g.matter_; Q.goal = 1; s.warm(0); s.step(240); assert.equal(g.matterState(), 0); assert.equal(Q.phase, 'plan'); s.warm(1); s.step(200); assert.equal(g.matterState(), 2); assert.equal(Q.phase, 'plan', 'sıvıdan geçti'); s.step(700); assert.equal(g.matterHint(), -1); assert.equal(g.matterStars(), 2); s.warm(.5); s.step(200); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 2);
  const z = boiler('zor'), R = z.g.matter_; R.goal = 3; z.warm(0); z.step(900); assert.equal(z.g.matterHint(), 1);
});

test('katı, sıvı, gaz: tanecikler katıda yerinde durur, sıvıda altta toplanır, gazda bütün kaba yayılır', () => {
  const s = boiler('kolay'), { g } = s, Q = g.matter_, go = u => { Q.goal = 9; s.warm(u); s.step(420); }, all = k => assert.ok(Q.bits.every(p => p.s === k && p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1.05)), travel = () => { const a = Q.bits.map(p => [p.x, p.y]); s.step(90); return Q.bits.reduce((m, p, i) => m + Math.hypot(p.x - a[i][0], p.y - a[i][1]), 0) / MATTER_COUNT; };
  for (let round = 0; round < 2; round++) { go(0); all(0); assert.equal(new Set(Q.bits.map(p => p.home)).size, MATTER_COUNT); const a = travel(); assert.ok(a < .03, `katı ${a}`); go(.5); all(1); const top = Math.min(...Q.bits.map(p => p.y)); assert.ok(top > .55, `sıvı ${top}`); const b = travel(); go(1); all(2); assert.ok(Math.min(...Q.bits.map(p => p.y)) < .35); const c = travel(); assert.ok(a < b && b < c, `${a} ${b} ${c}`); }
  go(Q.m); const n = Q.bits.filter(p => p.s === 0).length; assert.ok(n > 6 && n < 18, `erirken ${n}`); go(Q.b); assert.ok(Q.bits.some(p => p.s === 2) && Q.bits.some(p => p.s === 1));
});

test('katı, sıvı, gaz: kamerada el yüksekliği ısıdır, kaybolan ve olmayan el kazandırmaz', () => {
  for (const mode of Object.keys(MATTER_RULES)) { const g = new Game('matter', 1280, 720, null, { mode }), h = { hs: 90, l: [] }, go = (n, u, hands = [h]) => { const { bar } = g.matterPlace(); for (let i = 0; i < n; i++) { const q = { x: 300 + Math.random() * 10, y: bar.y + bar.h * (1 - u) + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); g.update(1 / 60, hands); } }; go(1, .5); g.wait = 0; go(5, .5); const Q = g.matter_, u = [Q.m / 2 - .03, (Q.m + Q.b) / 2, .95, Q.m, Q.b][Q.goal]; h.lost = true; go(200, u); assert.equal(Q.phase, 'plan'); h.lost = false; go(3, u); for (let i = 0; i < 200; i++) g.update(1 / 60, []); assert.equal(Q.phase, 'plan', 'el yok'); go(260, u); assert.equal(Q.phase, 'won', mode); assert.equal(Q.n, 3); }
});

test('katı, sıvı, gaz: klavye ısıyı değiştirir, her ekrana sığar, on dilin yazıları tamdır', async () => {
  const s = boiler('kolay'); s.step(30); s.t.key('ArrowUp', true, s.g); s.step(60); s.t.key('ArrowUp', false, s.g); assert.ok(s.g.matter_.want > .6); s.t.key('1', true, s.g); s.t.key('1', false, s.g); s.t.clear(); s.warm(0); s.step(120); assert.ok(s.g.matter_.u < .1);
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const { g } = boiler('orta', W, H), { jar: j, bar: b, card: c, flame: f, text } = g.matterPlace(), m = `${W}x${H}`; assert.ok(j.w > g.U * .3, `${m} kap ${j.w / g.U}`); assert.ok(b.h > g.U * .28, `${m} çubuk ${b.h / g.U}`); assert.ok(f.y + f.z * .3 < H * .9, `${m} ocak`); assert.ok(b.x - b.w * 1.1 > j.x + j.w * 1.04 && b.x + b.w * 1.2 < W, `${m} çubuk yeri`); assert.ok(text.y + text.z * .5 < Math.min(c.y, j.y), `${m} yazı`); assert.ok(W > H ? c.x + c.w < j.x - j.w * .04 : c.y + c.h < j.y - j.w * .04, `${m} kart`); assert.equal(g.turned(H, W).matter_, g.matter_); }
  const find = o => o?.matterWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.deepEqual([t.matterWords, t.matterThings, t.matterGoals, t.matterStates, t.matterFacts, t.matterPoints].map(a => a.length), [5, MATTER_THINGS.length, 5, 3, 5, 2], l); }
});
// --- Mikrop avı ---
// Merceğin camı sapın ucundadır: parmak, cam istenen yere gelene kadar kaydırılır, gerçek oyuncu gibi.
const GERM_SIZES = [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]];
const basin = (mode, W = 1280, H = 720) => {
  const g = new Game('germs', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); };
  const aim = (b, n = 90, near = GERM_NEAR) => { const p = g.germsPlace().at(b.x, b.y); let x = p.x, y = p.y; t.press(1, x, y); for (let i = 0; i < n && !b.found; i++) { g.germs_.wish = near; step(); const q = g.germsPlace().at(b.x, b.y), L = g.germs_.lens; x = Math.min(W - 1, Math.max(1, x + (q.x - L.x) * .3)); y = Math.min(H - 1, Math.max(1, y + (q.y - L.y) * .3)); t.move(1, x, y); } t.release(1); step(2); };
  const scrub = () => { const { cells } = g.germsStage(); for (let k = 0; k < 5; k++) for (const [i, [u, v]] of cells.entries()) if (g.germs_.phase === 'wash' && g.germs_.foam[i] < 1) { const p = g.germsPlace().at(u, v); t.press(1, p.x, p.y); step(k ? 9 : 2); t.release(1); } step(2); };
  g.wait = 0; step(3); return { g, t, step, aim, scrub };
};

test('mikrop avı: kirli yerler elin üstünde ve birbirinden ayrıdır, aşamalar gittikçe yaklaşır', () => {
  assert.equal(GERM_ROUNDS, 3); for (const S of GERM_STAGES) { for (const [x, y] of S.spots) assert.ok(S.on(x, y, .01), `${S.id} ${x} ${y}`); assert.ok(S.spots.length >= 7 && S.cells.length > 60 && S.cells.length < 141, `${S.id} ${S.cells.length}`); }
  const power = []; for (const [mode, r] of Object.entries(GERM_RULES)) for (let i = 0; i < 40; i++) { const { g } = basin(mode); for (let k = 0; k < GERM_ROUNDS; k++) { if (k) g.germsDeal(); const Q = g.germs_; assert.equal(Q.k, k); assert.equal(Q.bugs.length, r.n); Q.lens = null; power[k] = g.germsPower(); Q.bugs.forEach((a, i) => Q.bugs.slice(i + 1).forEach(c => assert.ok(Math.hypot(a.x - c.x, a.y - c.y) > a.r * 1.1, `${mode} ${k}`))); } }
  assert.ok(power[0] * 2 < power[1] && power[1] * 2 < power[2], power.join()); for (const r of Object.values(GERM_RULES)) assert.ok(r.need[0] <= r.need[1] && r.need[1] <= r.need[2] && r.need[2] < GERM_NEAR);
});

test('mikrop avı: her aşama bulunup yıkanır, üç aşamadan sonra oyun biter', () => {
  for (const [mode, r] of Object.entries(GERM_RULES)) for (const [W, H] of [[1280, 720], [720, 1280]]) { const s = basin(mode, W, H), { g } = s; for (let k = 0; k < GERM_ROUNDS; k++) { const Q = g.germs_; assert.equal(Q.k, k); for (const b of Q.bugs) if (!b.found) s.aim(b); assert.ok(Q.bugs.every(b => b.found), `${mode} ${W} ${k} ${Q.bugs.map(b => [b.x, b.y, b.found])}`); assert.equal(Q.phase, 'wash'); s.step(40); s.scrub(); assert.equal(Q.phase, 'rinse', `${mode} ${k} ${g.germsPart()}`); assert.equal(Q.n, 3); for (let i = 0; i < 500 && g.germs_ === Q && !g.over; i++) s.step(); } assert.ok(g.over, mode); assert.equal(g.score, GERM_ROUNDS * (r.n * 2 + 3)); }
});

test('mikrop avı: uzak mercek bulmaz ve yaklaş der, ipucu çıkınca uzaklık aranmaz, elin dışı köpüklenmez', () => {
  const s = basin('zor'), { g } = s, Q = g.germs_, b = Q.bugs[0]; s.aim(b, 120, .9); assert.ok(!b.found); assert.ok(Q.close > 0); assert.equal(g.germsWord(), (Q.close = 1, g.germsWord())); s.step(600); assert.ok(Q.hint); s.aim(b, 120, .9); assert.ok(b.found); assert.equal(g.score, 1); assert.ok(!Q.hint);
  for (const b of Q.bugs) b.found = true; s.step(50); assert.equal(Q.phase, 'wash'); s.t.press(1, 5, 715); s.step(60); s.t.release(1); s.step(2); assert.equal(g.germsPart(), 0);
});

test('mikrop avı: kamerasız yaklaştırma düğmeyle, tuşla, tekerlekle, iki parmakla ve Enter ile olur', () => {
  const near = f => { const s = basin('orta'); s.t.press(1, 640, 500); s.step(5); const a = s.g.germs_.wish; f(s); return s.g.germs_.wish / a; };
  assert.ok(near(s => { const p = s.g.germsPads().find(b => b.s > 0), x = s.g.germs_.lens.gx; s.t.press(2, p.x, p.y); s.step(20); assert.ok(Math.abs(s.g.germs_.lens.gx - x) < 1, 'düğme merceği oynatmaz'); s.t.release(2); s.step(3); }) > 1.2);
  assert.ok(near(s => { const p = s.g.germsPads().find(b => b.s < 0); s.t.press(2, p.x, p.y); s.step(20); }) < .8); assert.ok(near(s => { assert.ok(s.t.key('+', true, s.g)); s.step(20); s.t.key('+', false, s.g); s.step(20); }) > 1.2); assert.ok(near(s => { s.t.key('-', true, s.g); s.step(20); }) < .8);
  assert.ok(near(s => { assert.ok(s.t.roll(-200, s.g)); s.step(2); }) > 1.15); assert.ok(!new Touch().roll(-200, new Game('dig', 1280, 720, null, { touch: true }))); assert.ok(near(s => { s.t.press(2, 740, 500); s.step(2); s.t.move(2, 790, 500); s.step(2); }) > 1.4);
  // Parmak kalktıktan sonra yalnız düğmeye basmak da merceği büyütür.
  for (const mouse of [false, true]) { const { g, t, step } = basin('orta'); t.press(1, 640, 500, mouse); step(5); t.release(1); step(5); const L = g.germs_.lens, R = L.R, p = g.germsPads().find(b => b.s > 0); t.press(mouse ? 1 : 2, p.x, p.y, mouse); step(30); assert.ok(L.R > R * 1.2, `${mouse} ${L.R / R}`); }
  const s = basin('orta'); s.t.key('ArrowUp', true, s.g); s.step(5); s.t.key('ArrowUp', false, s.g); s.t.key('Enter', true, s.g); s.step(60); assert.ok(s.g.germs_.wish > 1.6); s.t.key('Enter', false, s.g); s.step(120); assert.ok(Math.abs(s.g.germs_.wish - 1) < .05);
  for (let i = 0; i < 50; i++) { s.t.roll(300, s.g); s.step(); } assert.ok(s.g.germs_.wish >= GERM_FAR);
});

test('mikrop avı: kamerada mercek sapından tutulur, el yaklaşınca büyür, kaybolan el bulmaz', () => {
  // Yumruk: başparmak yukarıda, serçe altta. Sağ el aynada sağdadır, cam sol yukarı uzanır.
  const fist = (x, y, z) => { const l = Array.from({ length: 21 }, () => ({ x, y, z: 0 })), put = (i, a, b) => { l[i] = { x: x + a * z, y: y + b * z, z: 0 }; }; put(0, .75, .25); put(5, 0, -.3); put(9, -.05, -.1); put(13, -.05, .1); put(17, 0, .3); put(4, -.15, -.35); put(8, -.1, -.2); return { l, hs: z }; };
  const g = new Game('germs', 720, 1280, null, { mode: 'orta' }), h = fist(520, 1000, 90), go = (n, x, y, z) => { for (let i = 0; i < n; i++) { Object.assign(h, fist(x + Math.random() * 4 - 2, y + Math.random() * 4 - 2, z * (1 + Math.random() * .02))); g.update(1 / 60, [h]); } }; go(1, 520, 1000, 90); g.wait = 0; go(60, 520, 1000, 90); const Q = g.germs_, L = Q.lens, R = L.R;
  assert.ok(Math.abs(L.k - 1) < .1, `${L.k}`); assert.ok(L.x < L.gx - R * .5 && L.y < L.gy - R * .5, 'cam sol yukarıda'); assert.ok(Math.hypot(L.gx - 520, L.gy - 1000) < 60, 'sap elde'); go(60, 520, 1000, 125); assert.ok(L.R > R * 1.4, 'yaklaşınca büyür'); go(60, 520, 1000, 70); assert.ok(L.R < R * .85, 'uzaklaşınca küçülür');
  // Çok yaklaşıp sınırı aşan el geri çekilince mercek hemen küçülür.
  go(60, 520, 1000, 260); assert.ok(L.k > GERM_NEAR * .97); go(40, 520, 1000, 200); assert.ok(L.k < GERM_NEAR * .8);
  const b = Q.bugs.find(b => !b.found); b.held = 0; const chase = n => { let x = L.gx, y = L.gy; go(60, x, y, 400); for (let i = 0; i < n && !b.found; i++) { const p = g.germsPlace().at(b.x, b.y); x += (p.x - L.x) * .12; y += (p.y - L.y) * .12; go(1, x, y, 400); } }; h.lost = true; chase(200); assert.ok(!b.found); h.lost = false; chase(400); assert.ok(b.found);
});

test('mikrop avı: el her ekrana sığar, ekran dönünce yer karışmaz, on dilin yazıları tamdır', async () => {
  for (const [W, H] of GERM_SIZES) for (const flip of [false, true]) { const { g } = basin('kolay', W, H), m = `${W}x${H}`; for (let k = 0; k < GERM_ROUNDS; k++) { if (k) g.germsDeal(); g.germs_.flip = flip; const S = g.germsStage(), P = g.germsPlace(), { card: c, text } = P; for (const [u, v] of [...S.spots, ...S.cells]) { const p = P.at(u, v), [a, b] = P.back(p.x, p.y); assert.ok(Math.abs(a - u) + Math.abs(b - v) < 1e-9); assert.ok(p.x > 0 && p.x < W && p.y > text.y + text.z * .5 && p.y < H, `${m} ${S.id} ${u} ${v} ${p.x} ${p.y}`); assert.ok(p.x < c.x || p.x > c.x + c.w || p.y < c.y || p.y > c.y + c.h, `${m} kart`); for (const q of g.germsPads()) assert.ok(Math.hypot(q.x - p.x, q.y - p.y) > q.r, `${m} ${S.id} düğme`); }
    assert.ok(P.Y - S.win[2] * P.s >= H, `${m} ${S.id} el alt kenara iner`); assert.ok(P.s * (S.span[3] - S.span[2]) > g.U * .6, `${m} küçük`); assert.ok(W >= H || text.y + text.z / 2 < c.y); for (const q of g.germsPads()) assert.ok(q.x + q.r < W && q.x - q.r > 0 && q.y - q.r > g.U * .12 && (q.y + q.r < c.y || q.x - q.r > c.x + c.w), `${m} düğme yeri`); } assert.equal(g.turned(H, W).germs_, g.germs_); }
  const find = o => o?.germsWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.deepEqual([t.germsWords.length, t.germsFacts.length], [5, 6], l); }
});

test('mikrop avı: mercek her ekranda ve her sürümde bütün mikroplara yetişir', () => {
  // Alt kenara yakın orta yerde cam elin üstünde kalıyor, bileğin ortasındaki mikrop bulunamıyordu.
  for (const mode of Object.keys(GERM_RULES)) for (const [W, H] of GERM_SIZES) { const s = basin(mode, W, H), { g } = s; for (let k = 0; k < GERM_ROUNDS; k++) { if (k) g.germsDeal(); const Q = g.germs_; for (const [x, y] of GERM_STAGES[k].spots) { const b = { x, y, x0: x, y0: y, r: 0, kind: 0, a: 0, held: 0, found: false, age: 0 }; Q.phase = 'find'; Q.bugs = [b]; s.aim(b, 150); assert.ok(b.found, `${mode} ${W}x${H} aşama ${k} ${x} ${y}`); } } }
});
// Kameradaki oyuncu: bilek görüntünün altından çıkamaz, el bu yüzden alt kenara inemez.
const doctor = (mode, W, H, size) => {
  const g = new Game('germs', W, H, null, { mode }), z = Math.min(W, H) * size, a = { l: [], hs: z }, rest = { l: [], hs: z }, pose = (h, up, x, y) => { h.l = handUp(Array(5).fill(up), x, Math.min(H, y + z * .9), z * 1.9, true); };
  let x = W * .5, y = H * .6; const go = (n, up, move, other) => { for (let i = 0; i < n && !g.over; i++) { const d = move?.(); if (d === false) return; if (d) { x = Math.min(W, Math.max(0, x + d[0])); y = Math.min(H - z * .9, Math.max(0, y + d[1])); } pose(a, up, x, y); pose(rest, 0, W * .12, H - z * .9); g.update(1 / 60, other ? [rest, a] : [a]); } };
  const find = (b, n, other) => go(n, 0, () => { if (b.found) return false; const L = g.germs_.lens, p = g.germsPlace().at(b.x, b.y); return L ? [(p.x - L.x) * .1, (p.y - L.y) * .1] : null; }, other);
  const wash = n => go(n, 1, () => { const Q = g.germs_; if (Q.phase !== 'wash') return false; const { cells } = g.germsStage(), i = Q.foam.findIndex(f => f < 1), p = g.germsPlace().at(...cells[i < 0 ? 0 : i]); return [(p.x - a.l[8].x) * .15, (p.y - a.l[8].y) * .15]; });
  go(1, 0); g.wait = 0; go(5, 0); return { g, go, find, wash };
};

test('mikrop avı: kamerada mercek alttaki mikroplara da yetişir, elin bileği görüntüden çıkmadan', () => {
  for (const size of [.09, .14, .24]) for (const mode of Object.keys(GERM_RULES)) for (const [W, H] of [[1280, 720], [1280, 590], [720, 1280], [960, 720]]) { const { g, find } = doctor(mode, W, H, size); for (let k = 0; k < GERM_ROUNDS; k++) { if (k) g.germsDeal(); const Q = g.germs_; for (const [x, y] of GERM_STAGES[k].spots) { const b = { x, y, x0: x, y0: y, r: 0, kind: 0, a: 0, held: 0, found: false, age: 0 }; Q.phase = 'find'; Q.hint = true; Q.bugs = [b]; find(b, 300); assert.ok(b.found, `${size} ${mode} ${W}x${H} aşama ${k} ${x} ${y}`); } } }
});

test('mikrop avı: kamerada büyük görünen el de bütün eli köpükler, köşede kalan yer oyunu durdurmaz', () => {
  for (const size of [.09, .24]) for (const [W, H] of [[1280, 720], [720, 1280]]) { const { g, wash } = doctor('kolay', W, H, size); for (let k = 0; k < GERM_ROUNDS; k++) { if (k) g.germsDeal(); const Q = g.germs_; for (const b of Q.bugs) b.found = true; wash(1); g.update(1 / 60, []); Q.t = 0; Q.phase = 'wash'; wash(2400); assert.equal(Q.phase, 'rinse', `${size} ${W}x${H} aşama ${k} ${g.germsPart()}`); } }
});

test('mikrop avı: uzaktan bulan çocuk aynı aşamada her mikrop için yeniden beklemez', () => {
  const { g, find } = doctor('zor', 1280, 720, .14), Q = g.germs_; Q.hint = true; const t = g.t; for (const b of Q.bugs) find(b, 240); assert.ok(Q.bugs.every(b => b.found)); assert.ok(g.t - t < 16, `${g.t - t}`); assert.equal(g.score, Q.bugs.length); g.germsDeal(); assert.ok(g.germsNeed() > 1);
});

test('mikrop avı: masada duran el merceği tutmaz, gezinen ele geçer', () => {
  const s = doctor('kolay', 1280, 720, .14), { g } = s, Q = g.germs_; Q.lens = null; s.go(1, 0, null, true); assert.ok(Q.lens.gx > 400, 'yukarıdaki el tutar'); Object.assign(Q.lens, { gx: 1280 * .12, gy: 640 }); s.go(150, 0, null, true); assert.ok(Q.lens.gx < 300); let i = 0; s.go(90, 0, () => [i++ % 30 < 15 ? 14 : -14, 0], true); assert.ok(Q.lens.gx > 400, `${Q.lens.gx}`);
  // Mercek elindeyken duran çocuğun yanındaki kısa kıpırtı merceği almaz.
  const b = Q.bugs[0]; s.find(b, 300, true); assert.ok(b.found);
});
test('mikrop avı: yan tutulan telefonda yazı, el ve noktalar düğmelerin ve sürüm adının altında kalmaz', () => {
  const old = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[667, 375], [568, 320], [844, 390], [932, 430]]) { globalThis.innerWidth = w; globalThis.innerHeight = h; const H = 720, W = Math.round(w / h * H), px = W / w, m = `${w}x${h}`, { g } = basin('zor', W, H);
    for (const flip of [false, true]) for (let k = 0; k < GERM_ROUNDS; k++) { if (k) g.germsDeal(); else { g.germs_ = null; g.germsDeal(); } g.germs_.flip = flip; const P = g.germsPlace(), S = g.germsStage(), t = P.text; assert.ok(t.x + t.w / 2 <= W - 300 * px && t.x - t.w / 2 >= 70 * px && t.y + t.h / 2 < 60 * px, `${m} yazı`); assert.ok(P.dots.y - g.U * .02 > 114 * px && P.dots.y < H * .6, `${m} noktalar`);
      for (const [u, v] of [...S.spots, ...S.cells]) { const p = P.at(u, v); assert.ok(p.x < W - 185 * px || p.y > 120 * px, `${m} ${S.id} sürüm adı`); assert.ok(p.x > P.card.x + P.card.w && p.y > 0, `${m} kart`); } assert.ok(P.s * (S.span[3] - S.span[2]) > g.U * .55, `${m} ${S.id} küçük`); } }
    globalThis.innerWidth = 768; globalThis.innerHeight = 1024; const t = basin('kolay', 720, 960).g.germsPlace().text; assert.ok(t.x - t.w / 2 >= 0 && t.x + t.w / 2 <= 720, 'tablette yazı kesilmez'); } finally { [globalThis.innerWidth, globalThis.innerHeight] = old; }
});
// --- İçimde ne var? ---
const clinic = (mode, W = 1280, H = 720) => { const g = new Game('organs', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, look = (i, n = 80, k = 0) => { const p = g.organsAt(ORGANS[i].at[k]); t.press(1, p.x, p.y); step(n); t.release(1); step(2); }; g.wait = 0; step(30); return { g, t, step, look }; };

test('içimde ne var: doğru organda bekleyince üç puan gelir, altı organ da birer kez sorulur', () => {
  for (const mode of Object.keys(ORGAN_RULES)) { const s = clinic(mode), { g } = s, seen = new Set(); for (let k = 0; k < ORGAN_ROUNDS; k++) { const Q = g.organs_; assert.equal(Q.k, k); seen.add(Q.goal); s.look(Q.goal, 80, k % ORGANS[Q.goal].at.length); assert.equal(Q.phase, 'won', `${mode} ${ORGANS[Q.goal].id}`); assert.equal(Q.n, 3); for (let i = 0; i < 400 && g.organs_ === Q && !g.over; i++) s.step(); s.step(30); } assert.equal(seen.size, ORGANS.length); assert.ok(g.over); assert.equal(g.score, 18); }
});

test('içimde ne var: geçerken bakmak cevap sayılmaz, yanlış organ puanı düşürür ve bir kez sayılır, sonra ipucu çıkar', () => {
  const s = clinic('orta'), { g } = s, Q = g.organs_, others = ORGANS.map((_, i) => i).filter(i => i !== Q.goal); for (let i = 0; i < ORGANS.length; i++) s.look(i, 40); assert.equal(Q.wrong, 0); assert.equal(Q.phase, 'plan'); s.look(others[0], 80); assert.equal(g.organsWord(), ORGAN_T.organsWords[3]); s.look(others[0], 60); s.look(others[0], 400); assert.equal(Q.wrong, 1); assert.ok(!g.organsHint()); s.look(others[1], 90); assert.equal(Q.wrong, 2); assert.ok(g.organsHint()); s.look(Q.goal); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 1);
});

test('içimde ne var: organlar kişinin kendi yanındadır, kalp ortada sola yakın, karaciğer sağdadır', () => {
  const { g } = clinic('kolay'), b = g.organsBody(), at = id => g.organsAt(ORGANS.find(o => o.id === id).at[0]); assert.ok(at('kalp').x > b.x && at('mide').x > b.x && at('karaciger').x < b.x, 'karşıdaki çocuk'); assert.ok(at('beyin').y < b.y - b.h * .5 && at('kalp').y < at('mide').y && at('mide').y < at('bagirsak').y);
  g.touch = false; Object.assign(g.organs_, { own: true, face: { x: 600, y: 300, h: 100, k: .8, gone: 0 } }); assert.ok(at('kalp').x < 600 && at('karaciger').x > 600, 'aynadaki oyuncu');
});

test('içimde ne var: kamerada organlar yüze göre yerleşir, çok yakında ve yüzsüz çizilmiş çocuk gelir, kaybolan el bakmaz', () => {
  for (const mode of Object.keys(ORGAN_RULES)) { const g = new Game('organs', 1280, 720, null, { mode }), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, x, y, face) => { g.faces = face ? [{ p: faceAt(...face) }] : []; for (let i = 0; i < n; i++) { const q = { x: x + Math.random() * 12 - 6, y: y + Math.random() * 12 - 6 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, far = [700, 230, 130], near = [640, 380, 420]; go(1, 20, 20); g.wait = 0; go(60, 20, 20, far); assert.ok(g.organsBody().own); go(60, 20, 20, near); assert.ok(!g.organsBody().own); assert.ok(ORGAN_T.organsWords.includes(g.organsWord())); go(120, 20, 20, null); assert.equal(g.organs_.face, null);
    go(60, 20, 20, far); const Q = g.organs_, p = g.organsAt(ORGANS[Q.goal].at[0]); assert.ok(g.organsAt(ORGANS[5].at[0]).y < 720 * .885); h.lost = true; go(120, p.x, p.y, far); assert.equal(Q.phase, 'plan'); h.lost = false; go(100, p.x, p.y, far); assert.equal(Q.phase, 'won', mode); assert.equal(Q.n, 3); }
});

test('içimde ne var: üç boyutlu organlar mercekte kişinin yerinde çizilir, bulununca öne gelir, açılmazsa düz çizim kalır', () => {
  const s = clinic('kolay'), { g } = s, calls = [], x = new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 40 }) : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: () => true }), Q = g.organs_, old = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => x }) }; try { g.organsDraw(x, .016); assert.equal(calls.length, 0);
  g.view = { scene: { parts: {}, render: o => { calls.push(o); return {}; } } }; const p = g.organsAt(ORGANS[Q.goal].at[0]); s.t.press(1, p.x, p.y); s.step(20); g.organsDraw(x, .016); const lens = calls.at(-1); assert.ok(lens.box.w > 0 && lens.box.w === lens.box.h && lens.B.h > g.organsBody().h, 'mercek büyütür'); assert.ok(Math.hypot(lens.box.x + lens.box.w / 2 - p.x, lens.box.y + lens.box.h / 2 - p.y) < g.U * .2);
  s.step(90); assert.equal(Q.phase, 'won'); g.organsDraw(x, .016); assert.equal(calls.at(-1).only, Q.goal); } finally { globalThis.document = old; }
});

test('içimde ne var: çocuk her ekrana sığar, organlar ayırt edilir, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const { g } = clinic('kolay', W, H), { card: c, text, low } = g.organsPlace(), m = `${W}x${H}`, pts = ORGANS.flatMap((o, i) => o.at.map(a => ({ ...g.organsAt(a), i }))), b = g.organsBody(); assert.ok(b.h > g.U * .13, `${m} küçük ${b.h / g.U}`); for (const p of pts) { assert.ok(p.x > b.h * .5 && p.x < W - b.h * .5 && p.y < low, `${m} ${ORGANS[p.i].id}`); assert.ok(p.x - b.h * .4 > c.x + c.w || p.y - b.h * .3 > c.y + c.h, `${m} kart ${ORGANS[p.i].id}`); assert.equal(g.organsUnder(p), p.i); for (const q of pts) if (q.i !== p.i) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > b.h * .4, `${m} ${ORGANS[p.i].id} ${ORGANS[q.i].id}`); } assert.ok(b.y - b.h * 1.2 > text.y + text.z * .5, `${m} baş`); assert.ok(text.y + text.z / 2 < c.y); assert.equal(g.turned(H, W).organs_, g.organs_); }
  const find = o => o?.organsWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.deepEqual([t.organsWords, t.organsNames, t.organsFinds, t.organsClues, t.organsFacts].map(a => a.length), [5, 6, 6, 6, 6], l); }
});
// --- Hece vagonu ---
const ride = (mode, W = 1280, H = 720) => { const g = new Game('syllables', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, go = i => { const p = g.syllablesSpots()[i]; t.press(1, p.x, p.y); step(2); t.release(1); step(1); }; g.wait = 0; step(2); return { g, t, step, go }; };
const nextRow = s => { for (let i = 0; i < 900 && !(s.g.syllables_.row?.hit === -1); i++) s.step(); return s.g.syllables_.row; };
const crate = (s, good = true) => { const R = nextRow(s), Q = s.g.syllables_, want = Q.word.parts[Q.got]; s.go(R.parts.findIndex(p => (p === want) === good)); for (let i = 0; i < 900 && R.hit < 0; i++) s.step(); };

test('hece vagonu: heceler sırayla toplanınca altı kelime biter, yanılmadan her biri üç puandır', () => {
  for (const mode of Object.keys(RIDE_RULES)) { const s = ride(mode), { g } = s; let last = 0; for (let k = 0; k < RIDE_ROUNDS; k++) { const Q = g.syllables_, n = Q.word.parts.length; assert.equal(Q.k, k); assert.ok(n >= last); last = n; for (let i = 0; i < n; i++) { assert.equal(Q.got, i); crate(s); } assert.equal(Q.phase, 'won'); assert.equal(Q.n, 3); for (let i = 0; i < 400 && g.syllables_ === Q && !g.over; i++) s.step(); } assert.ok(g.over); assert.equal(g.score, 18); }
});

test('hece vagonu: yanlış hece puanı düşürür, doğrusu yeniden gelir ve kartta görünür', () => {
  const s = ride('orta'), { g } = s, Q = g.syllables_; crate(s, false); assert.equal(Q.got, 0); assert.equal(Q.wrong, 1); assert.ok(Q.help); assert.equal(g.syllablesWord(), ORGAN_T.syllablesWords[3]); assert.ok(nextRow(s).parts.includes(Q.word.parts[0])); for (let i = 0; i < Q.word.parts.length; i++) crate(s); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 2);
});

test('hece vagonu: oyuncu gelmeden hece toplanmaz, avuç titrerken ray değişmez, kaybolan el sayılmaz', () => {
  const s = ride('kolay'); s.step(1200); assert.equal(s.g.syllables_.wrong + s.g.syllables_.got, 0);
  for (const mode of Object.keys(RIDE_RULES)) { const g = new Game('syllables', 1280, 720, null, { mode }), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, x) => { for (let i = 0; i < n; i++) { const q = { x: x + Math.random() * 24 - 12, y: 400 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, P = () => g.syllablesPlace(), n = RIDE_RULES[mode].lanes; go(1, P().cx); g.wait = 0; go(3, g.syllablesSpots()[0].x); assert.equal(g.syllables_.lane, 0); const seen = new Set(); for (let i = 0; i < 90; i++) { go(1, g.syllablesSpots()[0].x + P().lane * .5); seen.add(g.syllables_.lane); } assert.equal(seen.size, 1, 'sınırda titreme'); go(3, g.syllablesSpots()[n - 1].x); assert.equal(g.syllables_.lane, n - 1);
    h.lost = true; const Q = g.syllables_; Q.row = null; Q.gap = 0; go(900, g.syllablesSpots()[0].x); assert.equal(g.syllables_.lane, n - 1); assert.equal(Q.got + Q.wrong, 0); assert.equal(g.syllablesWord(), ORGAN_T.syllablesWords[4]); }
});

test('hece vagonu: on dilde kelimeler ve çeldiriciler doğrudur, yazılar tamdır', async () => {
  const { existsSync } = await import('node:fs'); assert.equal(Object.keys(RIDE_WORDS).length, 10);
  for (const [lang, all] of Object.entries(RIDE_WORDS)) { assert.equal(new Set(all.map(w => w.pic)).size, all.length, lang); for (const w of all) { assert.ok(existsSync(`public/sprites/${w.pic}.webp`), w.pic); assert.ok(w.parts.length >= 2 && w.parts.length <= 4 && w.parts.every(Boolean), `${lang} ${w.parts}`); }
    for (const [mode, r] of Object.entries(RIDE_RULES)) { assert.ok(ridePool(mode, lang).length >= 8, `${lang} ${mode}`); for (const w of ridePool(mode, lang)) for (let k = 0; k < w.parts.length; k++) { const row = newRow(w, k, r.lanes, lang); assert.equal(row.length, r.lanes); assert.equal(new Set(row).size, r.lanes); assert.equal(row.filter(p => p === w.parts[k]).length, 1); } }
    // İlk ses oyunundaki adlarla aynı resim aynı kelimedir.
    for (const w of all) { const o = ONSET[lang].find(n => n.pic === w.pic); if (o) assert.equal(w.parts.join(lang === 'vi' ? ' ' : '').toLocaleLowerCase(lang), o.word.toLocaleLowerCase(lang), `${lang} ${w.pic}`); } }
  const find = o => o?.syllablesWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).syllablesWords.length, 5, l);
});

test('hece vagonu: raylar, kart ve vagon her ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(RIDE_RULES)) { const { g } = ride(mode, W, H), P = g.syllablesPlace(), c = P.card, m = `${W}x${H} ${mode}`; for (const p of g.syllablesSpots()) { assert.ok(p.x - P.lane * .41 > (P.tall ? 0 : c.x + c.w) && p.x + P.lane * .41 < W, m); assert.ok(p.y < H * .9 && P.lane > g.U * .22, m); } assert.ok(P.near - P.far > g.U * .26, `${m} yol kısa ${(P.near - P.far) / g.U}`); for (const w of [2, 3, 4]) { g.syllables_.word = { pic: 'elma', parts: Array(w).fill('a') }; const C = g.syllablesCard(); for (const s of C.slots) assert.ok(s.x - s.w / 2 >= c.x && s.x + s.w / 2 <= c.x + c.w + 1 && s.y + s.h * .7 < c.y + c.h, `${m} vagon`); assert.ok(C.slots[0].h > g.U * .05, `${m} küçük ${C.slots[0].h / g.U}`); } assert.equal(g.turned(H, W).syllables_, g.syllables_); }
});
// --- Hikâye sırala ---
const tale = (mode, W = 1280, H = 720) => { const g = new Game('story', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, pick = v => { const s = g.storySpots().find(p => g.story_.tiles[p.i] === v); t.press(1, s.x, s.y); step(2); t.release(1); step(4); }; g.wait = 0; step(30); return { g, t, step, pick }; };

test('hikâye sırala: olay sırasıyla seçince beş ayrı hikâye biter, her biri üç puandır', () => {
  for (const [mode, right] of Object.entries(TALE_RULES)) { const s = tale(mode), { g } = s, seen = new Set(); for (let k = 0; k < TALE_ROUNDS; k++) { const Q = g.story_; assert.equal(Q.k, k); seen.add(Q.id); assert.notDeepEqual(Q.tiles, right); assert.deepEqual([...Q.tiles].sort(), right); for (const v of right) s.pick(v); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 3); for (let i = 0; i < 600 && g.story_ === Q && !g.over; i++) s.step(); s.step(30); } assert.equal(seen.size, TALE_ROUNDS); assert.ok(g.over); assert.equal(g.score, 15); }
});

test('hikâye sırala: yanlış resim yerinde kalır, puan düşer, iki yanlıştan sonra ipucu gelir', () => {
  const s = tale('zor'), { g } = s, Q = g.story_; s.pick(4); assert.equal(Q.put.length, 0); assert.equal(Q.wrong, 1); assert.equal(g.storyWord(), ORGAN_T.storyWords[4]); assert.ok(!g.storyHint()); s.pick(2); assert.equal(Q.wrong, 2); assert.ok(g.storyHint()); for (const v of [0, 1, 2, 3, 4]) s.pick(v); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 1);
});

test('hikâye sırala: kamerada bekleyerek seçilir, geçerken seçilmez, kaybolan el sayılmaz, yanlışta duran el bir kez sayılır', () => {
  for (const [mode, right] of Object.entries(TALE_RULES)) { const g = new Game('story', 1280, 720, null, { mode }), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 14 - 7, y: p.y + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, off = { x: 20, y: 20 }, at = v => g.storySpots().find(p => g.story_.tiles[p.i] === v); go(1, off); g.wait = 0; go(40, off); const Q = g.story_; for (const p of g.storySpots()) go(25, p); assert.equal(Q.put.length + Q.wrong, 0); h.lost = true; go(120, at(0)); assert.equal(Q.put.length, 0); h.lost = false; go(200, at(4)); assert.equal(Q.wrong, 1); for (const v of right) go(60, at(v)); assert.equal(Q.phase, 'won', mode); }
});

test('hikâye sırala: resimler her ekrana sığar, on dilin cümleleri tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(TALE_RULES)) { const { g } = tale(mode, W, H), P = g.storyPlace(), m = `${W}x${H} ${mode}`, U = g.U, all = [...P.slots, ...P.tray]; for (const [i, a] of all.entries()) { assert.ok(a.x - a.s / 2 > 0 && a.x + a.s / 2 < W * (W > H && a.y > H * .6 ? .915 : 1) && a.y + a.s / 2 < (W > H ? H * .885 : H - U * .22), `${m} taşma`); assert.ok(a.y - a.s / 2 > P.text.y + P.text.z * .5, `${m} yazı`); for (const b of all.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= (a.s + b.s) / 2 || Math.abs(a.y - b.y) >= (a.s + b.s) / 2, `${m} üst üste`); } assert.ok(P.tray[0].s > U * .17, `${m} küçük ${P.tray[0].s / U}`); const F = P.film; assert.ok(F.y + F.s / 2 - P.line.z * .3 < P.line.y - P.line.z * .5 && F.y - F.s / 2 - P.line.z * .3 > P.text.y + P.text.z * .5, `${m} film`); if (P.bot) assert.ok(P.bot.x + P.bot.s / 2 < P.slots[0].x - P.slots[0].s * .6, `${m} robot`); assert.equal(g.turned(H, W).story_, g.story_); }
  const find = o => o?.storyWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(t.storyWords.length, 5, l); assert.equal(t.storyLines.length, TALES.length, l); }
});
// --- Yazım avcısı ---
const hunt = (mode, W = 1280, H = 720) => { const g = new Game('typo', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, pick = i => { const s = g.typoSpots().find(p => p.i === i); t.press(1, s.x, s.y); step(2); t.release(1); step(4); }, goal = () => g.typo_.s.clean ? g.typo_.s.words.length : g.typo_.s.at; g.wait = 0; step(30); return { g, t, step, pick, goal }; };

test('yazım avcısı: her dilde her sürümün sekiz cümlesi var, tek yanlış sözcük doğrusundan farklıdır', () => {
  assert.equal(Object.keys(SENTENCES).length, 10); for (const [l, by] of Object.entries(SENTENCES)) for (const mode of ['kolay', 'orta', 'zor']) { assert.equal(by[mode].length, 8, `${l} ${mode}`); assert.equal(new Set(by[mode].map(s => s.words.join(' '))).size, 8); for (const s of by[mode]) { const m = `${l} ${s.words.join(' ')}`; assert.ok(s.at >= 0 && s.words.length >= 3 && s.words.length <= 8, m); assert.notEqual(s.bad, s.words[s.at], m); assert.ok(!/[{}/|]/.test(s.words.join(' ') + s.bad), m); assert.ok(!s.words.includes(s.bad), m); assert.match(s.words.join(' '), /[.!?。]$/, m); } }
});

test('yazım avcısı: yanlış sözcük yakalanınca böcek kavanoza girer, altı cümle on sekiz puandır', () => {
  for (const mode of ['kolay', 'orta', 'zor']) { const s = hunt(mode), { g } = s, clean = g.typo_.list.filter(q => q.clean).length; assert.equal(clean, mode === 'zor' ? 2 : 0); assert.ok(!g.typo_.list[0].clean); for (let k = 0; k < HUNT_ROUNDS; k++) { const Q = g.typo_; assert.equal(Q.k, k); assert.equal(g.typoWords().includes(Q.s.bad), !Q.s.clean); s.pick(s.goal()); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 3); assert.deepEqual(g.typoWords(), Q.s.words); for (let i = 0; i < 400 && g.typo_ === Q && !g.over; i++) s.step(); s.step(30); } assert.ok(g.over); assert.equal(g.score, 18); assert.equal(g.typo_.bugs.length, 6 - clean); }
});

test('yazım avcısı: doğru sözcük seçilince puan düşer, iki yanlıştan sonra ipucu gelir', () => {
  const s = hunt('zor'), { g } = s, Q = g.typo_, n = Q.s.words.length; s.pick(n); assert.equal(Q.wrong, 1); assert.equal(g.typoWord(), ORGAN_T.typoWords[6]); assert.ok(!g.typoHint()); s.pick(Q.s.at ? 0 : 1); assert.equal(Q.wrong, 2); assert.equal(g.typoWord(), ORGAN_T.typoWords[4]); assert.ok(g.typoHint()); s.pick(Q.s.at); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 1);
});

test('yazım avcısı: kamerada bekleyerek seçilir, geçerken seçilmez, kaybolan el sayılmaz', () => {
  for (const mode of ['kolay', 'orta', 'zor']) { const g = new Game('typo', 1280, 720, null, { mode }), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 14 - 7, y: p.y + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, off = { x: 20, y: 20 }; go(1, off); g.wait = 0; go(40, off); const Q = g.typo_, at = i => g.typoSpots().find(p => p.i === i); for (const p of g.typoSpots()) go(25, p); assert.equal(Q.phase, 'plan'); assert.equal(Q.wrong, 0); h.lost = true; go(120, at(Q.s.at)); assert.equal(Q.phase, 'plan'); h.lost = false; go(200, at(Q.s.at ? 0 : 1)); assert.equal(Q.wrong, 1); go(80, at(Q.s.at)); assert.equal(Q.phase, 'won', mode); }
});

test('yazım avcısı: on dilin bütün cümleleri her ekrana sığar', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of ['kolay', 'orta', 'zor']) { const { g } = hunt(mode, W, H), U = g.U; for (const [l, by] of Object.entries(SENTENCES)) for (const s of by[mode]) { g.typo_.s = { ...s, clean: false }; const P = g.typoPlace(), all = g.typoSpots(), m = `${W}x${H} ${l} ${s.words.join(' ')}`; assert.equal(all.length, s.words.length + (mode === 'zor')); for (const [i, a] of all.entries()) { assert.ok(a.x - a.w / 2 > (P.bot ? P.bot.x + P.bot.s / 2 : 0) && a.x + a.w / 2 < W * (W > H ? .915 : 1), `${m} yan`); assert.ok(a.y - a.h / 2 > P.text.y + P.text.z * .5 && a.y + a.h / 2 <= (W > H ? H * .885 : H - U * .24), `${m} dik`); assert.ok(a.h > U * .085, `${m} küçük ${a.h / U}`); for (const b of all.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - .01 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - .01, `${m} üst üste`); } } assert.equal(g.turned(H, W).typo_, g.typo_); }
  const find = o => o?.typoWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of Object.keys(SENTENCES)) assert.equal(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).typoWords.length, 7, l);
});
// --- Uzay istasyonu ---
const crew = (mode, W = 1280, H = 720) => { const g = new Game('station', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, tap = p => { t.press(1, p.x, p.y); step(2); t.release(1); step(2); }, pick = id => tap(g.stationSpots()[g.station_.tray.indexOf(id)]); g.wait = 0; step(30); return { g, t, step, tap, pick }; };

test('uzay istasyonu: doğru modüller takılınca altı görev on sekiz puanla biter', () => {
  for (const [mode, R] of Object.entries(CREW_RULES)) { const s = crew(mode), { g } = s; for (let k = 0; k < CREW_ROUNDS; k++) { const Q = g.station_; assert.equal(Q.k, k); assert.equal(Q.tray.length, Math.min(R.n, 8 - k)); assert.equal(Q.tray.filter(m => m === Q.id).length, 1); assert.ok(!Q.built.some(b => b.port === Q.port || Q.tray.includes(b.id))); s.pick(Q.id); assert.equal(Q.phase, 'carry'); Q.next = 99; s.tap(g.stationSpots()[0]); for (let i = 0; i < 600 && Q.phase === 'carry'; i++) s.step(); assert.equal(Q.phase, 'won', `${mode} ${k}`); assert.equal(Q.n, 3); for (let i = 0; i < 400 && g.station_ === Q && !g.over; i++) s.step(); s.step(30); } assert.ok(g.over); assert.equal(g.score, 18); assert.equal(new Set(g.station_.built.map(b => b.port)).size, 6); }
});

test('uzay istasyonu: yanlış modül takılmaz ve puan düşürür, hızlı geçen yük takılmaz', () => {
  const s = crew('orta'), { g } = s, Q = g.station_, bad = Q.tray.filter(m => m !== Q.id); s.pick(bad[0]); assert.equal(Q.phase, 'pick'); assert.equal(Q.wrong, 1); assert.ok(!g.stationHint()); s.pick(bad[1]); assert.ok(g.stationHint()); s.pick(Q.id); assert.equal(Q.phase, 'carry'); const p = g.stationPlace().ports[Q.port], u = g.U; Object.assign(Q.load, { x: p.x - u * .3, y: p.y, vx: u * 3, vy: 0 }); Q.aim = { x: p.x + u, y: p.y + g.stationPlace().lift }; s.step(25); assert.equal(Q.phase, 'carry'); s.tap(g.stationSpots()[0]); for (let i = 0; i < 900 && Q.phase === 'carry'; i++) s.step(); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 1);
});

test('uzay istasyonu: göktaşı çarpınca yük savrulur, bir puan gider, beklenirse çarpmaz', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) { const s = crew('zor', W, H), { g } = s, Q = g.station_; s.pick(Q.id); for (let i = 0; i < 400 && !Q.rocks.length; i++) s.step(); const r = Q.rocks[0]; assert.ok(r); assert.equal(Q.hits, 0); Object.assign(Q.load, { x: r.x, y: r.y }); s.step(); assert.equal(Q.hits, 1); assert.equal(g.stationWord(), ORGAN_T.stationWords[4]); assert.equal(g.stationStars(), 2); const w = crew('zor', W, H); w.pick(w.g.station_.id); w.step(900); assert.equal(w.g.station_.hits, 0); }
});

test('uzay istasyonu: kamerada bekleyerek seçilir, titreyen elle takılır, kaybolan el sayılmaz', () => {
  for (const mode of Object.keys(CREW_RULES)) { const g = new Game('station', 1280, 720, null, { mode }), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 14 - 7, y: p.y + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, off = { x: 640, y: 30 }; go(1, off); g.wait = 0; go(40, off); const Q = g.station_, at = () => g.stationSpots()[Q.tray.indexOf(Q.id)]; for (const p of g.stationSpots()) go(25, p); assert.equal(Q.phase, 'pick'); assert.equal(Q.wrong, 0); h.lost = true; go(120, at()); assert.equal(Q.phase, 'pick'); h.lost = false; go(60, at()); assert.equal(Q.phase, 'carry'); Q.next = 99; const a = Q.load, b = g.stationSpots()[0], x0 = a.x, y0 = a.y; for (let i = 1; i <= 60; i++) go(1, { x: x0 + (b.x - x0) * i / 60, y: y0 + (b.y - y0) * i / 60 }); go(400, b); assert.equal(Q.phase === 'won' || Q !== g.station_, true, mode); assert.equal(g.score, 3); }
});

test('uzay istasyonu: istasyon ve modüller her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(CREW_RULES)) { const { g } = crew(mode, W, H), P = g.stationPlace(), m = `${W}x${H} ${mode}`, U = g.U, s = P.s, hub = { l: P.hub.x - s * 1.68, r: P.hub.x + s * 1.68, t: P.hub.y - s * 1.43, b: P.hub.y + s * 1.43 }, low = W > H ? H * .885 : H - U * .22, top = P.text.y + P.text.z * .5; assert.ok(hub.l > 0 && hub.r < W * (W > H ? .915 : 1) && hub.t > top && hub.b < low + (W > H ? H * .02 : 0), `${m} istasyon ${JSON.stringify(hub)}`); assert.ok(s > U * .13, `${m} küçük ${s / U}`); for (const [i, a] of P.tray.entries()) { assert.ok(a.x - a.s * .56 > 0 && a.y - a.s * .5 > top && a.y + a.s * .58 < low + (W > H ? H * .03 : 0), `${m} modül`); assert.ok(a.s > U * .145, `${m} modül küçük ${a.s / U}`); assert.ok(a.x + a.s * .56 < hub.l || a.y - a.s * .5 > hub.b, `${m} çakışma`); for (const b of P.tray.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= a.s * 1.08 || Math.abs(a.y - b.y) >= a.s * 1.12, `${m} üst üste`); } assert.equal(g.turned(H, W).station_, g.station_); }
  const find = o => o?.stationWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(t.stationWords.length, 5, l); assert.ok(t.stationWords[3].includes('{x}'), l); assert.equal(new Set(t.stationNames).size, 8, l); assert.equal(new Set(t.stationNeeds).size, 8, l); }
});
// --- Zaman yolcusu ---
const trip = (mode, W = 1280, H = 720) => { const g = new Game('timetrip', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, pick = id => { const Q = g.timetrip_, s = g.timetripSpots().find(p => Q.items[p.i] === id); t.press(1, s.x, s.y); step(2); t.release(1); step(4); }; g.wait = 0; step(70); return { g, t, step, pick }; };

test('zaman yolcusu: yabancı nesneler o çağdan sonra ortaya çıkmıştır, dinozor yalnızca insanlı çağda yabancıdır', () => {
  for (const [e, E] of ERAS.entries()) { assert.equal(E.own.length, 4); if (e) assert.ok(E.year > ERAS[e - 1].year); for (const k of E.own) if (AGE_FIRST[k]) assert.ok(AGE_FIRST[k] <= E.year, `${E.id} ${k}`); for (const mode of ['kolay', 'orta', 'zor']) for (let i = 0; i < 10; i++) { const all = strangers(e, mode); assert.ok(all.length >= 3, `${E.id} ${mode}`); for (const k of all) { assert.ok(!E.own.includes(k)); if (k.startsWith('d-')) assert.ok(e > 0 && mode === 'zor'); else assert.ok(AGE_FIRST[k] > E.year, `${E.id} ${k}`); } } }
});

test('zaman yolcusu: yabancılar yakalanınca altı ayrı çağ on sekiz puanla biter', () => {
  for (const [mode, R] of Object.entries(AGE_RULES)) { const s = trip(mode), { g } = s, seen = new Set(); for (let k = 0; k < AGE_ROUNDS; k++) { const Q = g.timetrip_; assert.equal(Q.k, k); seen.add(Q.e); assert.equal(Q.odd.length, R.odd); assert.equal(Q.items.length, R.odd + R.own); assert.equal(new Set(Q.items).size, Q.items.length); for (const id of Q.odd) { s.pick(id); assert.equal(g.timetripWord(), g.timetripFact(id)); assert.ok(!/[{}]|undefined/.test(g.timetripWord())); } assert.equal(Q.phase, 'won'); assert.equal(Q.n, 3); for (let i = 0; i < 400 && g.timetrip_ === Q && !g.over; i++) s.step(); s.step(70); } assert.equal(seen.size, 6); assert.ok(g.over); assert.equal(g.score, 18); }
});

test('zaman yolcusu: o çağın nesnesi seçilirse puan düşer, iki yanlıştan sonra ipucu gelir', () => {
  const s = trip('orta'), { g } = s, Q = g.timetrip_, own = Q.items.filter(i => !Q.odd.includes(i)); s.pick(own[0]); assert.equal(Q.wrong, 1); assert.equal(g.timetripWord(), ORGAN_T.timetripWords[5]); assert.ok(!g.timetripHint()); s.pick(own[1]); assert.ok(g.timetripHint()); s.pick(Q.odd[0]); assert.equal(Q.phase, 'won'); assert.equal(Q.n, 1);
});

test('zaman yolcusu: kamerada bekleyerek seçilir, geçerken seçilmez, kaybolan el sayılmaz', () => {
  for (const mode of Object.keys(AGE_RULES)) { const g = new Game('timetrip', 1280, 720, null, { mode }), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 14 - 7, y: p.y + Math.random() * 14 - 7 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, off = { x: 20, y: 20 }; go(1, off); g.wait = 0; go(80, off); const Q = g.timetrip_, at = id => g.timetripSpots().find(p => Q.items[p.i] === id); for (const p of g.timetripSpots()) go(25, p); assert.equal(Q.got.length + Q.wrong, 0); h.lost = true; go(120, at(Q.odd[0])); assert.equal(Q.got.length, 0); h.lost = false; go(200, at(Q.items.find(i => !Q.odd.includes(i)))); assert.equal(Q.wrong, 1); for (const id of Q.odd) go(70, at(id)); assert.equal(Q.phase, 'won', mode); }
});

test('zaman yolcusu: nesneler her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(AGE_RULES)) { const { g } = trip(mode, W, H), P = g.timetripPlace(), m = `${W}x${H} ${mode}`, U = g.U, all = [...P.cells, P.gate]; for (const [i, a] of all.entries()) { assert.ok(a.x - a.s * .5 > 0 && a.x + a.s * .5 < W * (W > H ? .915 : 1), `${m} yan`); assert.ok(a.y - a.s * .5 > P.text.y + P.text.z * .5, `${m} yazı`); if (i < P.cells.length) assert.ok(a.y + a.s * .5 < (W > H ? H * .89 : H - U * .22) && a.s > U * .23, `${m} boy ${a.s / U}`); for (const b of all.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (a.s + b.s) / 2, `${m} üst üste`); } assert.equal(g.turned(H, W).timetrip_, g.timetrip_); }
  const find = o => o?.timetripWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(t.timetripWords.length, 6, l); assert.ok(t.timetripWords.slice(0, 2).every(w => w.includes('{e}')) && t.timetripWords.slice(2, 4).every(w => w.includes('{x}') && w.includes('{y}')), l); assert.equal(new Set(t.timetripEras).size, ERAS.length, l); assert.equal(new Set(t.timetripThings).size, Object.keys(AGE_FIRST).length, l); }
});
// --- Hayvan gözü ---
const peek = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('eyes', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, press = p => { t.press(1, p.x, p.y); step(2); t.release(1); step(4); }, pick = who => press(g.eyesSpots()[g.eyes_.plan[g.eyes_.k].opts.indexOf(who)]), spot = () => { const V = g.eyesView(), G = g.eyes_.S.goal; return { x: V.x + G.x * V.k, y: V.y + G.y * V.k }; }; g.wait = 0; step(60); return { g, step, press, pick, spot }; };

test('hayvan gözü: plan her göze bir kez sorar, kolayda sorulan göz önce tanıtılır', () => {
  for (const mode of ['kolay', 'orta', 'zor']) for (let i = 0; i < 40; i++) { const P = eyePlan(mode); assert.equal(P.length, EYE_ROUNDS); for (const [k, R] of P.entries()) { assert.ok(R.opts.includes(R.who)); assert.equal(new Set(R.opts).size, R.opts.length); if (mode === 'kolay' && R.kind === 'guess') assert.ok(P.slice(0, k).some(q => q.kind === 'find' && q.who === R.who)); } if (mode !== 'kolay') assert.equal(new Set(P.map(R => R.who)).size, EYE_ROUNDS); assert.equal(P.filter(R => R.kind === 'pick').length, mode === 'zor' ? 3 : 0); }
});

test('hayvan gözü: renk çevirisi hayvanların bilinen farklarını gösterir', () => {
  const o = { t: .3, uv: .1 }, gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), red = [232, 64, 47], green = [150, 105, 47], blue = [47, 107, 255]; assert.ok(gap(SEE.kopek(...red, o), SEE.kopek(...green, o)) < gap(red, green) * .35); assert.ok(gap(SEE.kopek(...red, o), SEE.kopek(...blue, o)) > 120);
  const f = SEE.fok(...red, o); assert.ok(f[0] === f[1] && f[1] === f[2]); assert.ok(SEE.ari(255, 210, 31, { t: .3, uv: .95 })[2] > SEE.ari(255, 210, 31, { t: .3, uv: .25 })[2] + 100); const hot = SEE.yilan(...green, { t: 1, uv: 0 }), cold = SEE.yilan(...green, { t: .1, uv: 0 }); assert.ok(hot[0] > cold[0] + 150); assert.deepEqual(SEE.yilan(1, 2, 3, { t: .5 }), SEE.yilan(200, 100, 50, { t: .5 })); assert.ok(SEE.gece(...red, o)[0] < SEE.kedi(...red, o)[0] / 2);
});

test('hayvan gözü: doğru oynanınca üç sürüm de on sekiz puanla biter', () => {
  for (const mode of ['kolay', 'orta', 'zor']) { const s = peek(mode), { g } = s; for (let k = 0; k < EYE_ROUNDS; k++) { const Q = g.eyes_, R = Q.plan[k]; assert.equal(Q.k, k); if (R.kind === 'find') { s.press(s.spot()); s.step(60); } else s.pick(R.who); assert.equal(Q.phase, 'won', `${mode} ${R.kind}`); assert.equal(Q.n, 3); assert.equal(g.eyesWord(), g.eyesFact(R.who)); for (let i = 0; i < 400 && g.eyes_ === Q && !g.over; i++) s.step(); s.step(60); } assert.ok(g.over); assert.equal(g.score, 18); }
});

test('hayvan gözü: yanlış hayvan puan düşürür, iki yanlıştan sonra ipucu gelir; mercek başka yerdeyken bulunmuş sayılmaz', () => {
  const s = peek('orta'), { g } = s, Q = g.eyes_, R = Q.plan[0], no = R.opts.filter(o => o !== R.who); s.pick(no[0]); assert.equal(Q.wrong, 1); assert.equal(g.eyesWord(), ORGAN_T.eyesWords[7]); assert.ok(!g.eyesHint()); s.pick(no[1]); assert.ok(g.eyesHint()); s.pick(R.who); assert.equal(Q.n, 1);
  const f = peek('kolay'), p = f.spot(), B = f.g.eyesPlace().box; f.press({ x: p.x > B.x + B.w / 2 ? B.x + 20 : B.x + B.w - 20, y: B.y + 30 }); f.step(200); assert.equal(f.g.eyes_.phase, 'plan'); f.step(1200); assert.ok(f.g.eyesHint()); f.press(p); f.step(70); assert.equal(f.g.eyes_.n, 2);
});

test('hayvan gözü: kamerada mercek parmağı izler, kart bekleyerek seçilir, kaybolan el sayılmaz', () => {
  for (const mode of ['kolay', 'orta', 'zor']) { const { g, spot } = peek(mode, 1280, 720, false), h = { hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p) => { for (let i = 0; i < n; i++) { const q = { x: p.x + Math.random() * 12 - 6, y: p.y + Math.random() * 12 - 6 }; h.l = Array.from({ length: 21 }, () => q); h.c = q; g.update(1 / 60, [h]); } }, off = { x: 12, y: 12 }; go(1, off); g.wait = 0; go(80, off); const Q = g.eyes_, R = Q.plan[0]; if (R.kind === 'find') { h.lost = true; go(100, spot()); assert.equal(Q.phase, 'plan'); h.lost = false; go(80, spot()); } else { for (const p of g.eyesSpots()) go(25, p); assert.equal(Q.wrong, 0); const p = g.eyesSpots()[R.opts.indexOf(R.who)]; h.lost = true; go(120, p); assert.equal(Q.phase, 'plan'); h.lost = false; go(200, g.eyesSpots()[R.opts.findIndex(o => o !== R.who)]); assert.equal(Q.wrong, 1); go(80, p); } assert.equal(Q.phase, 'won', mode); }
});

test('hayvan gözü: resim, kartlar ve aranan şey her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const kind of ['find', 'guess', 'pick']) for (const n of kind === 'find' ? [1] : [3, 4]) { const { g } = peek('orta', W, H), Q = g.eyes_, opts = [0, 1, 2, 3].slice(0, n), m = `${W}x${H} ${kind} ${n}`, U = g.U; Q.plan[0] = { kind, who: 0, opts }; const P = g.eyesPlace(), low = W > H ? H * .89 : H - U * .22; for (const [i, a] of P.cells.entries()) { assert.ok(a.x - a.s * .5 > 0 && a.x + a.s * .5 < W * (W > H ? .915 : 1) && a.y - a.s * .5 > P.text.y + P.text.z * .5 && a.y + a.s * .5 < low, `${m} kart`); assert.ok(a.s > U * .17, `${m} boy ${a.s / U}`); if (P.box) assert.ok(a.x - a.s * .5 >= P.box.x + P.box.w || a.y - a.s * .5 >= P.box.y + P.box.h, `${m} resim`); for (const b of P.cells.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (a.s + b.s) / 2, `${m} üst üste`); }
    if (P.box) { const B = P.box, V = g.eyesView(P); assert.ok(B.x > 0 && B.x + B.w < W && B.y > P.text.y + P.text.z * .5 && B.y + B.h < low, `${m} kutu`); for (let who = 0; who < 5; who++) for (let i = 0; i < 10; i++) { const G = eyeScene(who, true).goal; assert.ok(G.y > V.top + 6 && G.y < 100 && G.x > 8 && G.x < 152, `${m} hedef ${who}`); } } assert.equal(g.turned(H, W).eyes_, g.eyes_); }
  const find = o => o?.eyesWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(t.eyesWords.length, 8, l); assert.ok(t.eyesWords[6].includes('{a}'), l); assert.equal(new Set(t.eyesNames).size, BEASTS.length, l); assert.equal(new Set(t.eyesFacts).size, BEASTS.length, l); }
});
// --- Dama ---
const draughts = (mode, W = 1280, H = 720) => { const g = new Game('checkers', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, tap = i => { const p = g.checkersAt(i); t.press(1, p.x, p.y); step(2); t.release(1); step(4); }, drag = (a, b) => { const p = g.checkersAt(a), q = g.checkersAt(b); t.press(1, p.x, p.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, p.x + (q.x - p.x) * i / 8, p.y + (q.y - p.y) * i / 8); step(); } t.release(1); step(4); }, put = o => { const Q = g.checkers_; Q.B = Array(Q.n ** 2).fill(0); for (const [i, v] of Object.entries(o)) Q.B[i] = v; Q.men = Q.B.flatMap((v, at) => v ? [{ at, v }] : []); Q.moves = null; step(2); }; g.wait = 0; step(40); return { g, step, tap, drag, put }; };

test('dama: kurallar doğru işler: çapraz gidiş, zorunlu alma, art arda atlama, dama olma', () => {
  const B = damaSetup(8, 3); assert.equal(B.filter(v => v > 0).length, 12); assert.equal(B.filter(v => v < 0).length, 12); assert.ok(B.every((v, i) => !v || ((i >> 3) + i % 8) % 2)); assert.equal(damaLegal(B, 8, 0).length, 7); assert.equal(damaLegal(B, 8, 1).length, 7); const s = damaSetup(6, 2); assert.equal(s.filter(v => v > 0).length, 6);
  const at = o => { const b = Array(64).fill(0); for (const [i, v] of Object.entries(o)) b[i] = v; return b; }, one = at({ 44: 1, 35: -1, 62: 1 }); assert.deepEqual(damaLegal(one, 8, 0), [{ from: 44, to: 26, eat: 35 }]);
  const two = at({ 44: 1, 35: -1, 19: -1 }), T = damaTurns(two, 8, 0); assert.equal(T.length, 1); assert.deepEqual(T[0].path.map(m => m.to), [26, 12]); assert.equal(T[0].B.filter(Boolean).length, 1);
  assert.ok(damaLegal(at({ 26: 1, 35: -1 }), 8, 0).every(m => m.eat < 0), 'taş geriye almaz'); assert.equal(damaLegal(at({ 26: 2, 35: -1 }), 8, 0)[0].eat, 35); const up = damaPlay(at({ 12: 1 }), 8, { from: 12, to: 3, eat: -1 }); assert.equal(up.B[3], 2); assert.ok(up.crown);
  const crown = damaPlay(at({ 17: 1, 10: -1, 12: -1 }), 8, { from: 17, to: 3, eat: 10 }); assert.ok(crown.crown && !crown.on, 'dama olunca sıra biter'); assert.equal(damaLegal(at({ 1: 1 }), 8, 0).length, 0);
});

test('dama: robot alınacak taşı alır, tuzağa taş vermez; zor robot kolayı yener', () => {
  const at = o => { const b = Array(64).fill(0); for (const [i, v] of Object.entries(o)) b[i] = v; return b; }; for (let i = 0; i < 10; i++) assert.equal(damaRobot('zor', at({ 19: -1, 28: 1, 1: -1, 62: 1 }), 8, 1).path[0].eat, 28); for (let i = 0; i < 10; i++) assert.notEqual(damaRobot('zor', at({ 19: -1, 3: -1, 35: 1, 44: 1, 37: 1, 46: 1 }), 8, 1).path[0].to, 28);
  let won = 0; for (let k = 0; k < 6; k++) { let b = damaSetup(6, 2), side = 0, q = 0; const strong = k % 2; for (;;) { if (!damaTurns(b, 6, side).length) { won += 1 - side === strong; break; } if (q > 40) { won += Math.sign(b.reduce((s, v) => s + v, 0)) === (strong ? -1 : 1); break; } const m = damaRobot(side === strong ? 'zor' : 'kolay', b, 6, side, 30); q = m.path[0].eat < 0 ? q + 1 : 0; b = m.B; side = 1 - side; } } assert.ok(won >= 3, `${won}/6`);
});

test('dama: taş sürüklenerek ve dokunarak oynanır, yanlış kareye bırakılan taş geri döner, sonra robot oynar', () => {
  const { g, step, tap, drag } = draughts('orta'), Q = g.checkers_; let [m] = g.checkersMoves(); drag(m.from, m.from - 16); step(20); assert.equal(Q.turn, 0); assert.equal(Q.no < 1, true); drag(m.from, m.to); assert.equal(Q.B[m.to], 1); assert.equal(Q.turn, 1); assert.equal(g.checkersSpots().length, 0); step(200); assert.equal(Q.turn, 0); assert.equal(Q.B.filter(v => v < 0).length, 12); [m] = g.checkersMoves(); tap(m.from); assert.equal(g.chosen?.at, m.from); assert.ok(g.checkersSpots().some(p => p.i === m.to)); tap(m.to); assert.equal(Q.turn, 1); for (const v of Q.men) assert.equal(Q.B[v.at], v.v);
});

test('dama: art arda alma, kazanma ve puan; hamlesiz kalan kaybeder; uzun süre alınmazsa çok taşı olan kazanır', () => {
  let s = draughts('zor'), { g } = s; s.put({ 44: 1, 35: -1, 19: -1 }); assert.ok(g.checkersMust()); assert.equal(g.checkersWord(), ORGAN_T.checkersWords[2]); s.drag(44, 26); assert.equal(g.checkers_.chain, 26); assert.equal(g.checkersWord(), ORGAN_T.checkersWords[3]); s.step(30); s.drag(26, 12); assert.equal(g.checkers_.phase, 'bitti'); assert.equal(g.checkers_.won, 0); assert.equal(g.score, 7); s.step(260); assert.ok(g.over);
  s = draughts('zor'); s.put({ 17: 1, 8: -1, 1: -1, 33: 1, 3: -1 }); s.g.checkers_.quiet = 39; s.drag(33, 26); assert.equal(s.g.checkers_.phase, 'bitti'); assert.equal(s.g.checkers_.won, 1);
  s = draughts('iki'); s.put({ 44: 1, 35: -1, 1: -1 }); s.drag(44, 26); assert.equal(s.g.checkers_.turn, 1); s.step(30); assert.equal(s.g.checkersWord(), ORGAN_T.checkersWords[8]); assert.ok(s.g.checkersSpots().length); s.drag(1, 10); assert.equal(s.g.checkers_.turn, 0);
});

test('dama: üç boyutlu sahnede taş ve kare ekrandaki yerinden tutulur, sahne iki tahta boyunda da çalışır', () => {
  for (const mode of ['kolay', 'orta']) { const { g, step, tap, drag } = draughts(mode), Q = g.checkers_, P = g.checkersPlace(), { n } = Q; let built = 0; g.view = { scene: { seat() { built++; }, see: (i, man) => ({ x: P.x + (i % n + .5) * P.s, y: P.y + ((i / n | 0) * .84 + 1.2 - (man ? .2 : 0)) * P.s }) } }; step(60); assert.ok(built);
    const back = () => { for (let i = 0; i < 600 && !g.checkersMine(); i++) step(); step(60); }; let [m] = g.checkersMoves(); const o = Q.men.find(q => q.at === m.from), a = g.checkersAt(m.from, P, true); assert.ok(Math.abs(o.hy - a.y) < 1e-6 && a.y < g.checkersAt(m.from).y); tap(m.from); assert.equal(g.chosen?.at, m.from); tap(m.to); assert.equal(Q.last.from, m.from); assert.ok(Q.B[m.to] > 0);
    back(); [m] = g.checkersMoves(); drag(m.from, m.to); assert.equal(Q.B[m.from], 0, mode); assert.equal(Q.last.from, m.from); }
});

test('dama: iki robot oynayınca bütün sürümler biter', () => {
  for (const mode of ['kolay', 'orta', 'iki']) { const { g, step, drag } = draughts(mode), Q = g.checkers_; for (let i = 0; i < 3000 && Q.phase === 'oyun'; i++) { if (g.checkersMine()) { const m = damaRobot('orta', Q.B, Q.n, Q.turn, 20).path[0], ok = g.checkersMoves().find(v => v.from === m.from) || g.checkersMoves()[0]; drag(ok.from, ok.to); } step(20); } assert.equal(Q.phase, 'bitti', mode); assert.ok(!/undefined/.test(g.checkersWord())); step(300); assert.ok(g.over); }
});

test('dama: kamerada taş çimdikle taşınır, açık el geçerken taş almaz', () => {
  const g = new Game('checkers', 1280, 720, null, { mode: 'orta' }), h = { id: 1, hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p, shut) => { for (let i = 0; i < n; i++) { h.l = gripHand(p, shut); h.c = { x: p.x, y: p.y + 90 }; h.p = h.l; h.pc = h.c; g.update(1 / 60, [h]); } }, off = { x: 1150, y: 300 }; go(1, off); g.wait = 0; go(60, off); const Q = g.checkers_, [m] = g.checkersMoves(), a = g.checkersAt(m.from), b = g.checkersAt(m.to); go(20, a); go(20, off); assert.equal(g.grips.size, 0); go(5, a); go(8, a, true); assert.equal(g.grips.size, 1); go(12, b, true); go(15, b); assert.equal(Q.turn, 1); assert.equal(Q.B[m.to], 1);
});

test('dama: tahta, taşlar ve yazı her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const mode of Object.keys(DAMA_RULES)) { const { g } = draughts(mode, W, H), P = g.checkersPlace(), m = `${W}x${H} ${mode}`, U = g.U, e = P.s * .25; assert.ok(P.x - e > 0 && P.y - e > 0 && P.x + P.w + e < W && P.y + P.w + e < (W > H ? H : H - U * .22), `${m} tahta`); assert.ok(P.s > U * .07, `${m} kare ${P.s / U}`); if (W > H) assert.ok(P.x - e > W * .11 && P.x + P.w + e < Math.min(W * .64, P.text.x - P.text.w / 2) && P.chips.y - P.chips.h > H * .3, `${m} yan`); else assert.ok(P.y - e > P.text.y + P.text.z * .6, `${m} yazı`); assert.equal(g.turned(H, W).checkers_, g.checkers_); }
  const find = o => o?.checkersWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(new Set(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).checkersWords).size, 12, l);
});
// --- Satranç ---
const fen = f => { const [b, t, c, e] = f.split(' '), B = []; for (const ch of b.replaceAll('/', '')) if (+ch) B.push(...Array(+ch).fill(0)); else { const k = 'pnbrqk'.indexOf(ch.toLowerCase()) + 1; B.push(ch < 'a' ? k : -k); } return { B, turn: t === 'w' ? 1 : -1, c: ['K', 'Q', 'k', 'q'].reduce((s, x, i) => s + (c.includes(x) ? 1 << i : 0), 0), ep: e === '-' ? -1 : (8 - e[1]) * 8 + 'abcdefgh'.indexOf(e[0]), half: 0 }; };
const perft = (S, d) => { const L = chessLegal(S); return d < 2 ? L.length : L.reduce((n, m) => n + perft(chessMake(S, m), d - 1), 0); };
const chessGame = (mode, W = 1280, H = 720, f) => { const g = new Game('chess', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, sq = v => typeof v === 'string' ? (8 - v[1]) * 8 + 'abcdefgh'.indexOf(v[0]) : v, tap = v => { const p = g.chessAt(sq(v)); t.press(1, p.x, p.y); step(2); t.release(1); step(4); }, drag = (a, b) => { const p = g.chessAt(sq(a)), q = g.chessAt(sq(b)); t.press(1, p.x, p.y); step(2); for (let i = 1; i <= 8; i++) { t.move(1, p.x + (q.x - p.x) * i / 8, p.y + (q.y - p.y) * i / 8); step(); } t.release(1); step(4); }; g.wait = 0; step(40); if (f) { g.chess_ = null; g.chessSet(fen(f)); g.chess_.men = g.chess_.S.B.flatMap((v, at) => v ? [{ at, v }] : []); step(40); } return { g, step, tap, drag }; };

test('satranç: hamle sayıları bilinen satranç sayılarıyla aynıdır (rok, geçerken alma, vezir çıkma, şah koruma)', () => {
  assert.equal(perft(chessStart(), 3), 8902); assert.equal(perft(fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'), 2), 2039); assert.equal(perft(fen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'), 3), 2812);
});

test('satranç: mat, pat, tekrar, az taş ve elli hamle tanınır', () => {
  const end = f => chessEnd(fen(f)); assert.equal(end('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq -'), 'mat'); assert.equal(end('7k/5Q2/6K1/8/8/8/8/8 b - -'), 'pat'); assert.equal(end('7k/8/6K1/8/8/8/8/6N1 b - -'), 'az'); assert.equal(end('7k/8/6K1/8/8/8/8/6R1 b - -'), null); assert.equal(chessEnd({ ...fen('7k/8/6K1/8/8/8/8/6R1 b - -'), half: 100 }), 'elli'); const S = chessStart(); assert.equal(chessEnd(S, new Map([[chessKey(S), 3]])), 'tekrar');
});

test('satranç: robot tek hamlelik matı görür, vezirini boşa vermez; beş seviye de kurallı oynar', () => {
  for (const l of [2, 3, 4]) for (let i = 0; i < 4; i++) { const S = fen('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - -'); if (l > 2) assert.equal(chessEnd(chessMake(S, chessRobot(S, l))), 'mat'); } for (let i = 0; i < 4; i++) { const S = fen('4k3/8/2p5/3q4/4P3/8/8/4K3 b - -'), m = chessRobot(S, 3); assert.equal(S.B[m.from], -5); }
  for (const l of [0, 1, 2, 3]) { let S = chessStart(); const seen = new Map(); for (let k = 0; k < 30 && !chessEnd(S, seen); k++) { const m = chessRobot(S, l, seen), ok = chessLegal(S).some(v => v.from === m.from && v.to === m.to); assert.ok(ok, `seviye ${l + 1}`); S = chessMake(S, m); } }
});

test('satranç: sürükleyerek ve dokunarak oynanır, olmayan hamle geri döner, sonra robot oynar', () => {
  const { g, step, tap, drag } = chessGame('s2'); drag('e2', 'e5'); assert.equal(g.chess_.S.turn, 1); assert.ok(g.chess_.no < 1); step(30); drag('e2', 'e4'); assert.equal(g.chess_.S.B[36], 1); assert.equal(g.chess_.S.turn, -1); assert.equal(g.chessSpots().length, 0); for (let i = 0; i < 400 && g.chess_.S.turn < 0; i++) step(); step(60); assert.equal(g.chess_.S.turn, 1);
  tap('g1'); assert.equal(g.chosen?.at, 62); assert.equal(g.chessWord(), ORGAN_T.chessHow[1]); const to = g.chessSpots().map(p => p.i); assert.ok(to.length >= 2); tap(to[0]); assert.equal(g.chess_.S.B[to[0]], 2); for (const m of g.chess_.men) assert.equal(g.chess_.S.B[m.at], m.v); assert.equal(g.chess_.men.length, g.chess_.S.B.filter(Boolean).length);
});

test('satranç: üç boyutlu sahnede kare ve taş ekrandaki yerinden tutulur, seçili taşın hedefi öndeki taştan önce gelir', () => {
  const { g, step, tap, drag } = chessGame('s2'), P = g.chessPlace(); let built = 0; g.view = { scene: { build() { built++; }, see: (i, y) => ({ x: P.x + (i % 8 + .5) * P.s, y: P.y + ((i >> 3) * .84 + 1.3 - y * .27) * P.s }) } }; step(60); assert.ok(built);
  const m = g.chess_.men.find(m => m.at === 62), a = g.chessAt(62, P, true); assert.ok(Math.abs(m.hy - a.y) < 1e-6 && a.y < g.chessAt(62).y); tap('g1'); assert.equal(g.chosen?.at, 62); tap('f3'); assert.equal(g.chess_.S.B[45], 2); assert.equal(g.chess_.S.B[53], 1);
  for (let i = 0; i < 400 && g.chess_.S.turn < 0; i++) step(); step(60); drag('e2', 'e4'); assert.equal(g.chess_.S.B[36], 1);
});

test('satranç: şah, mat, rok, geçerken alma ve vezir çıkma oyunda işler', () => {
  let s = chessGame('s5', 1280, 720, '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - -'); s.drag('d1', 'd8'); assert.equal(s.g.chess_.end, 'mat'); assert.equal(s.g.chessWord(), ORGAN_T.chessWords[3]); assert.equal(s.g.score, 10); s.step(300); assert.ok(s.g.over);
  s = chessGame('iki', 1280, 720, '4k3/3p4/8/4P3/8/8/8/R3K2R w KQ -'); s.drag('e1', 'g1'); assert.equal(s.g.chess_.S.B[61], 4); assert.ok(s.g.chess_.men.some(m => m.at === 61 && m.v === 4)); s.step(30); s.drag('d7', 'd5'); s.step(30); s.drag('e5', 'd6'); assert.equal(s.g.chess_.S.B[27], 0); assert.equal(s.g.chess_.got[0], 1); assert.ok(!s.g.chess_.men.some(m => m.at === 27));
  s = chessGame('iki', 1280, 720, '7k/P7/8/8/8/8/8/K7 w - -'); s.drag('a7', 'a8'); assert.equal(s.g.chess_.S.B[0], 5); assert.equal(s.g.chessWord(), ORGAN_T.chessWords[11]); assert.ok(s.g.chess_.check); s.step(130); assert.equal(s.g.chessWord(), ORGAN_T.chessWords[2]);
  s = chessGame('iki', 1280, 720, '7k/8/6K1/8/8/8/5Q2/8 w - -'); s.drag('f2', 'f7'); assert.equal(s.g.chess_.end, 'pat'); assert.equal(s.g.chessWord(), ORGAN_T.chessWords[6]);
});

test('satranç: kamerada taş çimdikle taşınır, kaybolan el taş almaz', () => {
  const g = new Game('chess', 1280, 720, null, { mode: 's1' }), h = { id: 1, hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p, shut) => { for (let i = 0; i < n; i++) { h.l = gripHand(p, shut); h.c = { x: p.x, y: p.y + 90 }; h.p = h.l; h.pc = h.c; g.update(1 / 60, [h]); } }, off = { x: 1150, y: 300 }, a = () => g.chessAt(52), b = () => g.chessAt(36); go(1, off); g.wait = 0; go(60, off); h.lost = true; go(8, a(), true); assert.equal(g.grips.size, 0); h.lost = false; go(20, off); go(5, a()); go(8, a(), true); assert.equal(g.grips.size, 1); go(12, b(), true); go(15, b()); assert.equal(g.chess_.S.B[36], 1); assert.equal(g.chess_.S.turn, -1);
});

test('satranç: tahta her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) { const { g } = chessGame('s1', W, H), P = g.chessPlace(), e = P.s * .25; assert.ok(P.x - e > 0 && P.y - e > 0 && P.x + P.w + e < W && P.y + P.w + e < (W > H ? H : H - g.U * .22) && P.s >= g.U * .07, `${W}x${H}`); assert.equal(g.turned(H, W).chess_, g.chess_); }
  const find = o => o?.chessWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(new Set(t.chessWords).size, 12, l); assert.equal(new Set(t.chessHow).size, 6, l); }
});
// --- Robot Deposu ---
const depotGame = (mode, W = 1280, H = 720) => { const g = new Game('depot', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }, drag = (o, i) => { const q = g.depotBay(i); t.press(1, o.x, o.y); step(2); for (let k = 1; k <= 8; k++) { t.move(1, o.x + (q.x - o.x) * .4, o.y + (q.y - o.y) * .4); t.move(1, q.x, q.y); step(); } t.release(1); step(4); }, tap = p => { t.press(1, p.x, p.y); step(2); t.release(1); step(4); }; g.wait = 0; step(60); return { g, step, drag, tap, item: k => g.depot_.things.find(o => o.kind === k) }; };

test('robot deposu: siparişler raftaki ürünlerden kurulur, zorda ikisi adresle yazılır', () => {
  for (const mode of Object.keys(DEPOT)) for (let k = 0; k < 40; k++) { const R = DEPOT[mode], shelf = GOODS.slice(0, R.rows * R.cols), o = depotOrder(mode, shelf); assert.equal(new Set(o.map(l => l.kind)).size, R.lines.length); assert.deepEqual(o.map(l => l.need).sort(), [...R.lines].sort()); assert.equal(o.filter(l => l.slot >= 0).length, R.codes); for (const l of o) { assert.ok(shelf.includes(l.kind)); if (l.slot >= 0) assert.equal(shelf[l.slot], l.kind); } }
  assert.equal(depotCode(0, 4), 'A1'); assert.equal(depotCode(6, 4), 'B3'); assert.equal(depotCode(11, 4), 'C4');
});

test('robot deposu: her sürüm sonuna kadar oynanır, yanlışsız oyun üç yıldız alır', () => {
  for (const mode of Object.keys(DEPOT)) {
    const s = depotGame(mode), { g } = s; let n = 0; while (!g.depot_.end && n++ < 80) { const i = g.depot_.bays.findIndex(b => b.phase === 'dur'); if (i < 0) { s.step(10); continue; } const l = g.depot_.bays[i].order.find(l => l.got < l.need); if (l.slot >= 0) assert.equal(s.item(l.kind).slot, l.slot); const had = l.got; s.drag(s.item(l.kind), i); assert.equal(l.got, had + 1); }
    assert.ok(g.depot_.end); assert.ok(g.score >= g.stars[2], `${mode} ${g.score}`); s.step(240); assert.ok(g.over); if (mode !== 'iki') assert.equal(g.depot_.sent, DEPOT[mode].orders); else assert.equal(Math.max(...g.depot_.won), FIRST_DEPOT);
  }
});

test('robot deposu: yanlış kamyon ürünü geri verir ve puanı düşürür, dokunarak da taşınır', () => {
  const s = depotGame('kolay'), { g } = s, b = g.depot_.bays[0], bad = g.depot_.things.find(o => !b.order.some(l => l.kind === o.kind)); s.drag(bad, 0); assert.equal(g.score, 0); assert.ok(g.depot_.no < 1); assert.equal(g.depotWord(), ORGAN_T.depotWords[2]); s.step(60);
  const home = g.depotSlot(bad.slot); assert.ok(Math.hypot(bad.x - home.x, bad.y - home.y) < 3); s.tap(s.item(b.order[0].kind)); assert.equal(g.chosen?.kind, b.order[0].kind); s.tap(g.depotBay(0)); assert.equal(b.order[0].got, 1); assert.equal(g.score, 1); s.drag(s.item(b.order[1].kind), 0); assert.equal(g.score, 3); assert.equal(b.phase, 'hazir'); s.step(200); assert.notEqual(g.depot_.bays[0], b); assert.equal(g.depot_.bays[0].phase, 'dur');
});

test('robot deposu: robot yalnızca siparişte olmayan ürünlerin yerini değiştirir', () => {
  for (let k = 0; k < 30; k++) { const { g } = depotGame('zor'), Q = g.depot_, was = g.depotShelf(); g.depotSwap(); const now = g.depotShelf(), moved = was.filter((v, i) => v !== now[i]), busy = Q.bays.flatMap(b => b.order.map(l => l.kind)); assert.ok(moved.length === 2 || moved.length === 0); for (const v of moved) assert.ok(!busy.includes(v)); assert.equal(new Set(now).size, now.length); }
});

test('robot deposu: kamerada çimdikle taşınır, doğru kamyonda kendiliğinden yüklenir, kaybolan el almaz', () => {
  const g = new Game('depot', 1280, 720, null, { mode: 'kolay' }), h = { id: 1, hs: 90, l: [], c: { x: 0, y: 0 } }, go = (n, p, shut) => { for (let i = 0; i < n; i++) { h.l = gripHand(p, shut); h.c = { x: p.x, y: p.y + 90 }; h.p = h.l; h.pc = h.c; g.update(1 / 60, [h]); } }, off = { x: 1200, y: 330 }; go(1, off); g.wait = 0; go(60, off); const l = g.depot_.bays[0].order[0], o = g.depot_.things.find(t => t.kind === l.kind), p = { x: o.x, y: o.y }; h.lost = true; go(8, p, true); assert.equal(g.grips?.size || 0, 0); h.lost = false; go(20, off); go(5, p); go(8, p, true); assert.equal(g.grips.size, 1); go(40, g.depotBay(0), true); assert.equal(l.got, 1); assert.equal(g.grips.size, 0);
});

test('robot deposu: üç boyutlu sahne ürünleri ve kamyonları kurallardaki yerlerinde alır', () => {
  const { g } = depotGame('kolay'), Q = g.depot_, P = g.depotPlace(), b = Q.bays[0], x = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => (o[k] = v, true) }), was = globalThis.document; let got; const look = () => { g.depotDeep(x, { render: o => (got = o, {}) }, P, null); return got; };
  globalThis.document = { createElement: () => ({ getContext: () => x }) }; try {
    look(); assert.equal(got.things.length, Q.things.length); for (const [i, o] of got.things.entries()) { assert.ok(Math.hypot(o.x - Q.things[i].x, o.y - Q.things[i].y) < 1); assert.deepEqual(o.home, g.depotSlot(Q.things[i].slot)); } got.bays.forEach((q, i) => { assert.equal(q.x, g.depotBay(i).x); assert.equal(q.off, 0); });
    // Sipariş ilerleyince kapıdaki yazı yenilenir; kamyon giderken uzaklaşır.
    const key = got.bays[0].key; g.depotTry(Q.things.find(o => o.kind === b.order[0].kind), 0); assert.notEqual(look().bays[0].key, key); b.phase = 'git'; b.t = .4; assert.ok(look().bays[0].off > .2); b.t = .8; assert.equal(look().bays[0].off, 1); Q.tip = { i: 1, kind: Q.bays[1].order[0].kind }; look(); assert.ok(got.bays[1].glow); assert.equal(got.things.filter(o => o.tip).length, 1);
  } finally { globalThis.document = was; }
});

test('robot deposu: raf ve kamyonlar her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const mode of Object.keys(DEPOT)) for (const [W, H] of [[1280, 720], [1280, 640], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [720, 960]]) for (const touch of [true, false]) { const g = new Game('depot', W, H, null, { touch, mode }), P = g.depotPlace(), S = P.shelf; assert.ok(P.r >= g.U * .045, `${mode} ${W}x${H} ${P.r / g.U}`); for (let i = 0; i < P.R.bays; i++) { const b = g.depot_ ? 0 : { x: P.cx + (i - (P.R.bays - 1) / 2) * P.step, y: P.cy }; assert.ok(b.x - P.bw / 2 > 0 && b.x + P.bw / 2 < W && b.y - P.bh / 2 >= S.y + S.h && b.y + P.bh / 2 < H * (W > H ? .95 : .9), `${mode} ${W}x${H}`); } assert.ok(P.step >= P.bw); }
  const find = o => o?.depotWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(new Set(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).depotWords).size, 9, l);
});

// ---- Balon patlat
const popGame = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('pop', W, H, null, { mode, touch }); g.wait = 0; g.next = 99; return g; };
const finger = (x, y, o = {}) => ({ l: Array.from({ length: 21 }, () => ({ x, y, z: 0 })), hs: 80, tap: true, ...o });
const airball = (g, o) => { const r = g.U * .1, i = { own: true, kind: 'balon1', type: '', gold: false, c: 1, col: '#1e7bff', r, x: g.W / 2, y: g.H * .6, vy: 0, w: 0, a: 0, left: 1, hitAt: -9, ...o }; g.items.push(i); return i; };
test('balon patlat: yıldızlı balon ekrandaki bütün balonları patlatır, ekranın altındakine dokunmaz', () => {
  const g = popGame('klasik'), s = airball(g, { type: 'yıldızlı', x: 300 }), a = airball(g, { x: 700 }), b = airball(g, { x: 1100, gold: true }), low = airball(g, { x: 900, y: g.H * 1.2 });
  g.update(.016, [finger(s.x, s.y)]); assert.ok(s.dead); assert.equal(g.score, 1); assert.ok(!a.dead);
  for (let i = 0; i < 90; i++) g.update(.016, []); assert.ok(a.dead && b.dead && !low.dead); assert.equal(g.score, 7);
});
test('balon patlat: dev balon ayrı ayrı üç dokunuşta patlar, tek dokunuş sayılmaz', () => {
  const g = popGame('klasik'), d = airball(g, { type: 'dev', left: 3, r: g.U * .185 }), hit = () => g.update(.016, [finger(d.x, d.y)]);
  hit(); hit(); hit(); assert.equal(d.left, 2); for (let i = 0; i < 25; i++) g.update(.016, []); hit(); assert.equal(d.left, 1); assert.ok(!d.dead); for (let i = 0; i < 25; i++) g.update(.016, []); hit(); assert.ok(d.dead); assert.equal(g.score, 7);
});
test('balon patlat: renk avında doğru renk puan, yanlış renk can götürür; duran parmağa değen balon sayılmaz', () => {
  const g = popGame('renk'); g.update(.016, []); const Q = g.pop_; assert.equal(g.lives, 3); assert.equal(g.left, 0); Q.safe = 0; const wrong = (Q.want + 1) % 5;
  const a = airball(g, { c: wrong }); const still = finger(a.x, a.y, { tap: false }); g.update(.016, [still]); g.update(.016, [still]); assert.equal(g.lives, 3); assert.ok(!a.dead);
  g.update(.016, [finger(a.x, a.y)]); assert.equal(g.lives, 2); assert.ok(a.dead); assert.equal(g.score, 0);
  const b = airball(g, { c: wrong }); g.update(.016, [finger(b.x, b.y)]); assert.equal(g.lives, 2, 'yanlıştan hemen sonra bir daha can gitmez'); b.dead = true;
  const first = Q.want; for (let i = 0; i < 5; i++) { const c = airball(g, { c: Q.want }); g.update(.016, [finger(c.x, c.y)]); assert.ok(c.dead); } assert.notEqual(Q.want, first); assert.ok(Q.safe > 1); assert.equal(g.score, 8);
});
test('balon patlat: sakin sürümde bütün el sayılır, hız artmaz, balondan armağan düşer', () => {
  const g = popGame('sakin'); assert.equal(g.left, 60); const a = airball(g, { r: g.U * .15 }), h = finger(20, 20, { tap: false }); h.l[0] = { x: a.x, y: a.y, z: 0 }; g.update(.016, [h]); assert.ok(a.dead); assert.equal(g.pop_.gifts.length, 1);
  g.next = 0; for (let i = 0; i < 3500; i++) { g.update(.016, []); for (const b of g.items) { assert.ok(b.vy <= g.U * .19 + .01); assert.equal(b.type === 'dev' || b.type === 'yıldızlı', false); } } assert.equal(g.level, 1); assert.equal(g.lives, 0);
});
test('balon patlat: balon düğmelerin altına girmeden solar, ortadan serbestçe çıkar', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) { const g = popGame('klasik', W, H), a = airball(g, { x: g.U * .3, y: g.U * .14 }); g.update(.016, [finger(a.x, a.y)]); assert.equal(g.score, 0); a.vy = g.U; g.update(.05, []); assert.ok(a.dead); }
  const g = popGame('klasik'), a = airball(g, { x: 500, y: 60 }); g.update(.016, [finger(a.x, a.y)]); assert.equal(g.score, 1);
});
test('balon patlat: balonlar ekranın yanından taşmaz; eski rekor klasik sürümde kalır; tanıtımda özel balon çıkmaz', () => {
  for (const mode of ['klasik', 'sakin', 'renk']) for (const [W, H] of [[1280, 720], [390, 844]]) { const g = popGame(mode, W, H); g.next = 0; for (let i = 0; i < 2400 && !g.over; i++) { g.update(.016, []); for (const b of g.items) assert.ok(b.x > b.r * .9 && b.x < W - b.r * .9, `${mode} ${b.x}`); } }
  const old = globalThis.localStorage; Object.defineProperty(globalThis, 'localStorage', { value: { getItem: k => k === 'rekor-pop' ? '41' : null, setItem() {} }, configurable: true, writable: true });
  try { const g = popGame('klasik', 1280, 720, false); g.met = true; g.update(.016, [finger(1, 1)]); assert.equal(g.best, 41); const c = popGame('sakin', 1280, 720, false); c.met = true; c.update(.016, [finger(1, 1)]); assert.equal(c.best, 0); } finally { Object.defineProperty(globalThis, 'localStorage', { value: old, configurable: true, writable: true }); }
  const d = new Game('pop', 600, 400, null); d.demo = true; d.wait = 0; for (let i = 0; i < 3000; i++) { d.left = 99; d.t = 20; d.update(.016, []); assert.ok(d.items.every(b => b.type === '' || b.type === 'altın')); }
});
test('balon patlat: renk avında üst üste duran balonlarda dokunuş istenen renge sayılır, tabelanın arkası can götürmez', () => {
  for (const wrongFirst of [true, false]) { const g = popGame('renk'); g.update(.016, []); const Q = g.pop_; Q.safe = 0; const put = c => airball(g, { c }), bad = (Q.want + 1) % 5; let a, b; if (wrongFirst) { b = put(bad); a = put(Q.want); } else { a = put(Q.want); b = put(bad); }
    g.update(.016, [finger(a.x, a.y)]); assert.ok(a.dead); assert.ok(!b.dead); assert.equal(g.lives, 3); assert.equal(g.score, 1); }
  for (const [W, H] of [[390, 844], [1280, 720]]) { const g = popGame('renk', W, H); g.update(.016, []); const Q = g.pop_, S = g.popSign(); Q.safe = 0; airball(g, { c: (Q.want + 1) % 5, x: S.X, y: S.Y }); g.update(.016, [finger(S.X, S.Y)]); assert.equal(g.lives, 3); }
});
test('balon patlat: sakin sürümde balonları çabuk bitiren çocuk uzun süre boş ekrana bakmaz', () => {
  const g = popGame('sakin'); g.update(.016, []); for (let i = 0; i < 60; i++) g.update(.016, []); assert.ok(g.items.length >= 3);
});

// ---- Ayakla top sektir
const juggler = (mode, W = 1280, H = 720) => { const g = new Game('kick', W, H, null, { mode, touch: true }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) { g.body = t.body(g, 1 / 60); g.update(1 / 60, []); } }; while (g.t <= 0) step(); return { g, t, step }; };
const ball = (g, o) => { const b = { kind: 'futbol', r: g.S * .085, x: g.W / 2, y: 0, vx: 0, vy: g.S * .3, a: 0, cool: 0, ...o }; g.items = [b]; return b; };
test('top sektir: dokunulan yükseklik ayağı, dizi ya da kafayı seçer; kafa 2, ayak ve diz 1 puan', () => {
  for (const [W, H] of [[1280, 720], [390, 844]]) for (const [y, part, points] of [[-.46, 'kafa', 2], [0, 'diz', 1], [.35, 'ayak', 1]]) {
    const { g, t, step } = juggler('klasik', W, H), hipY = g.base.hip, x = W / 2 + g.S * .25; g.kick_.starIn = 99; g.next = 99; g.items = []; let part_ = ''; const real = g.kickScore; g.kickScore = function (p, ...a) { part_ = p; return real.call(this, p, ...a); };
    t.press(1, x, hipY + y * g.S); step(25); ball(g, { x, y: hipY + y * g.S - g.S * .3 }); for (let i = 0; i < 60 && !g.score; i++) step(); assert.equal(part_, part, `${W} ${part}`); assert.equal(g.score, points, `${W} ${part}`);
  }
});
test('top sektir: duran oyuncunun ayağı ve dizi puan vermez', () => {
  for (const mode of ['klasik', 'kolay', 'numara']) for (const side of [-1, 1]) { const { g, step } = juggler(mode); g.kick_.starIn = 99; g.next = 99; ball(g, { x: g.W / 2 + side * g.S * .07, y: g.base.hip }); for (let i = 0; i < 200; i++) { step(); g.next = 99; } assert.equal(g.score, 0, mode); }
});
test('top sektir: numara sürümünde istenen yer 3, başka yer 1 puan verir, istek her doğruda değişir', () => {
  const { g } = juggler('numara'), Q = g.kick_, b = ball(g, { y: 200 }); for (let i = 0; i < 30; i++) { const want = Q.want, s = g.score, bonus = (Q.run + 1) % 5 ? 0 : 3; g.kickScore(want, b, Q, JUGGLE.numara); assert.equal(g.score - s, 3 + bonus); assert.notEqual(Q.want, want); }
  const s = g.score, want = Q.want; g.kickScore(want === 'diz' ? 'ayak' : 'diz', b, Q, JUGGLE.numara); assert.equal(g.score - s, 1); assert.equal(Q.want, want);
});
test('top sektir: kolayda kamerasız oyuncunun sarkık elleri topu tutmaz, ayağına basan oyuncu puan toplar', () => {
  for (const [W, H] of [[844, 390], [390, 844], [1280, 720]]) {
    const { g, t, step } = juggler('kolay', W, H); let id = 0, up = 0; for (let i = 0; i < 60 * 40 && !g.over; i++) { const b = g.items[0], S = g.S; if (b?.vy > 0 && !up && b.y + b.vy * .1 > g.base.foot - S * .25) { t.press(++id, b.x, Math.min(H - 2, g.base.foot - S * .12)); up = 15; } if (up && --up === 0) t.release(id); step(); }
    assert.ok(g.score >= 20, `${W}x${H} puan ${g.score}`);
  }
});
test('top sektir: dik telefonda yakın duran, kıpırdamayan oyuncunun üstünde top sonsuza dek sekmez; havada bekleyen ayak puan toplamaz', () => {
  for (const [W, H, tall] of [[390, 844, .8], [1280, 720, .85]]) for (const mode of ['klasik', 'numara']) for (const leg of [{ tr: 4, sr: 2 }, { tr: 35, sr: -20 }]) {
    const g = new Game('kick', W, H, null, { mode }), s = H * tall, p = bodyAt({ ar: 15, fr: 10, al: 15, fl: 10, tl: 4, sl: 2, ...leg }, W / 2, H * .95 - s * .55, s); g.wait = 0; for (let i = 0; i < 30 * 90 && !g.over; i++) { g.body = { p, prev: p }; g.update(1 / 30, []); }
    assert.ok(g.over, `${W} ${mode} bitmedi`); assert.ok(g.score <= 9, `${W} ${mode} puan ${g.score}`);
  }
});
test('top sektir: kolayda düşen top can götürmez, süre biter; klasikte yıldız 3 puan verir, düşünce seri sıfırlanır', () => {
  const a = juggler('kolay'); for (let i = 0; i < 3 && !a.g.over; i++) { a.g.next = 0; a.step(2); Object.assign(a.g.items[0], { x: a.g.S * .2, y: a.g.floor }); a.step(30); assert.ok(!a.g.over); } a.step(61 * 60); assert.ok(a.g.over); assert.equal(a.g.lives, 0);
  const { g, step } = juggler('klasik'), Q = g.kick_; Q.star = { x: 300, y: 200, t: 1 }; ball(g, { x: 300, y: 200 }); step(); assert.equal(g.score, 3); assert.equal(Q.star, null); Q.run = 4; g.items[0].y = g.floor + g.S; step(); assert.equal(Q.run, 0); assert.equal(g.lives, 2); assert.equal(Q.gone.length, 1);
});

// ---- Kaleci
const goalie = (mode, W = 1280, H = 720) => { const g = new Game('keeper', W, H, null, { mode, touch: true }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) { g.body = t.body(g, 1 / 60); g.update(1 / 60, []); } }; while (!g.keeper_) step(); g.shots = []; g.next = 99; return { g, t, step }; };
const shot = (g, o = {}) => { const s = { x: g.W / 2 + g.S * .45, y: g.base.hip - g.S * .3, sx: g.W / 2, sy: g.goal().t + g.S * .2, t: 0, T: .6, a: 0, gold: false, curve: 0, ...o }; g.shots.push(s); return s; };

test('kaleci: altın şut 3, öteki 1 puan verir; kaçan şut klasikte can götürür, kolayda ve penaltıda götürmez', () => {
  for (const [mode, gold, pts] of [['klasik', false, 1], ['klasik', true, 3], ['kolay', false, 1], ['penalti', true, 3]]) { const { g, t, step } = goalie(mode), s = shot(g, { gold }); t.press(1, s.x, s.y); step(45); assert.equal(g.score, pts, mode); assert.equal(g.keeper_.marks.at(-1), true); assert.equal(g.series, 1); }
  for (const [mode, lives] of [['klasik', 2], ['kolay', 0], ['penalti', 0]]) { const { g, step } = goalie(mode); shot(g, { x: g.goal().r - g.S * .12, y: g.goal().t + g.S * .15 }); step(60); assert.equal(g.score, 0, mode); assert.equal(g.lives, lives, mode); assert.ok(!g.over); assert.equal(g.pops.some(p => p.t === texts('tr').play.goal), mode !== 'kolay', mode); }
});
test('kaleci: penaltı tam on atıştır, son atış altındır, ekran dönse de sayı şaşmaz', () => {
  let { g, step } = goalie('penalti'); const golds = []; g.next = 0; for (let i = 0, turned = false; i < 60 * 90 && !g.over; i++) { step(); const s = g.shots?.[0]; if (s && !golds.includes(s)) golds.push(s); if (!turned && g.keeper_.marks.length === 4 && s) { turned = true; golds.pop(); const t = new Touch(); g = g.turned(720, 1280, {}); const ink = new Proxy({}, { get: () => () => {}, set: () => true }); g.base = { hip: 700, nose: 400, foot: 1100, S: 700 }; g.S = 700; g.floor = 1150; g.keeperDraw(ink); g.base = null; step = () => { g.body = t.body(g, 1 / 60); g.update(1 / 60, []); }; } }
  assert.ok(g.over); assert.equal(g.keeper_.marks.length, PENALTIES); assert.deepEqual(golds.map(s => s.gold), Array.from({ length: PENALTIES }, (_, i) => i === PENALTIES - 1));
});
test('kaleci: şutlar kaleye gelir, oyuncunun üstüne düşmez ve yer olmayan yana çekilmez', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390], [768, 1024]]) for (const mode of Object.keys(KEEPER)) { const { g } = goalie(mode, W, H), R = KEEPER[mode], o = g.goal(), S = g.S; for (const at of [o.l + S * .1, W / 2, o.r - S * .1]) for (let i = 0; i < 80; i++) { const s = g.keeperAim(R, { x: at, y: g.base.hip }); assert.ok(s.x > o.l && s.x < o.r && s.y > o.t && s.y < o.b); assert.ok(s.y >= g.keeperClear(s.x)); assert.ok(Math.abs(s.x - at) > S * .25, `${mode} ${W} ${Math.abs(s.x - at) / S}`); } const k = g.keeperShooter(); assert.ok(Math.abs(k.x - W / 2) - k.r > S * .08 && k.x - k.r > 0 && k.x + k.r < W, `robot ${W}`); }
});
test('kaleci: kıpırdamadan duran oyuncu emeksiz kurtaramaz, dik telefonda yakın dursa da; uzanan el kurtarır', () => {
  const stand = { rest: { ar: 15, fr: 10, al: 15, fl: 10, tr: 5, tl: 5 }, open: { ar: 95, fr: 95, al: 95, fl: 95, tr: 14, tl: 14 } };
  for (const [W, H, tall] of [[1280, 720, .5], [1280, 720, .85], [390, 844, .45], [390, 844, .8], [768, 1024, .7]]) for (const mode of Object.keys(KEEPER)) for (const [k, q] of Object.entries(stand)) {
    const g = new Game('keeper', W, H, null, { mode }), s = H * tall, p = bodyAt(q, W / 2, H * .95 - s * .55, s), own = [...p]; const step = b => { g.body = { p: b, prev: b }; g.update(1 / 30, []); }; for (let i = 0; i < 90 && !g.keeper_; i++) step(p); if (k === 'open' && !g.keeper_) continue;
    let saved = 0; for (let i = 0; i < 60; i++) { const o = g.keeperAim(KEEPER[mode], { x: W / 2, y: g.base.hip }), hip = { x: W / 2, y: g.base.hip }; if (g.keeperBlocks(o, p, hip, g.S * KEEPER[mode].reach)) saved++; assert.ok(o.x > g.goal().l && o.x < g.goal().r && o.y >= g.keeperClear(o.x), `${W} ${tall} ${mode}`); own[19] = { ...p[19], x: o.x, y: o.y }; assert.ok(g.keeperBlocks(o, own, hip, g.S * KEEPER[mode].reach)); }
    assert.ok(saved <= 3, `${W}x${H} ${tall} ${mode} ${k}: ${saved}`);
  }
});
test('kaleci: hızlı uzanan el ve az geç kalan el sayılır, çok geç kalan sayılmaz', () => {
  for (const [late, pts] of [[0, 1], [.08, 1], [.3, 0]]) { const g = new Game('keeper', 1280, 720, null, { mode: 'klasik' }), a = bodyAt({}, X, HIP, S), b = bodyAt({ ar: 90, fr: 90 }, X, HIP, S); let prev = null; const go = p => { g.body = { p, prev }; prev = p; g.update(.02, []); }; while (!g.keeper_) go(a); g.next = 99; g.shots = [{ x: b[19].x, y: b[19].y, sx: 640, sy: 100, t: 0, T: .4, a: 0, curve: 0 }]; const T0 = g.t; for (let i = 0; i < 60; i++) go(g.t - T0 >= .4 + late - .001 ? b : a); assert.equal(g.score, pts, String(late)); }
});
test('kaleci: iki elle tutmak 1 puan ekler, yirminci kurtarış eksik canı geri verir ama üçü geçmez', () => {
  const { g } = goalie('klasik'), Q = g.keeper_, p = bodyAt({}, 640, g.base.hip, g.S), s = shot(g), hip = { x: 640, y: g.base.hip }; for (const i of [19, 20]) p[i] = { x: s.x, y: s.y, v: 1 }; g.keeperSave(s, p, hip, Q, KEEPER.klasik); assert.equal(g.score, 2);
  g.lives = 2; Q.saves = 19; g.keeperSave(shot(g), bodyAt({}, 640, g.base.hip, g.S), hip, Q, KEEPER.klasik); assert.equal(g.lives, 3); Q.saves = 39; g.keeperSave(shot(g), p, hip, Q, KEEPER.klasik); assert.equal(g.lives, 3);
});
test('kaleci: kamerasız klasik oyun gittikçe hızlanır ve biter, kolay oyunu sürenin sonunda biter', () => {
  const tired = mode => { const { g, t, step } = goalie(mode), seen = new Set(); g.next = 0; for (let i = 0; i < 60 * 200 && !g.over; i++) { const s = g.shots.find(s => s.t > .45 && !seen.has(s)); if (s) { seen.add(s); t.press(1, s.x, s.y); } step(); } return g; };
  const a = tired('klasik'); assert.ok(a.over, 'bitmedi'); assert.ok(a.score >= 15, `puan ${a.score}`); const b = tired('kolay'); assert.ok(b.over); assert.ok(b.t < 61); assert.ok(b.score >= 12, `puan ${b.score}`);
});

// ---- Zıpla ve eğil
const runner = (mode, W = 1280, H = 720) => { const g = new Game('dodge', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) { g.body = t.body(g, 1 / 60); g.update(1 / 60, []); said(g); } }; g.wait = 0; g.next = 99; step(2); return { g, t, step }; };
const RUN_SIZES = [[1280, 720], [1280, 640], [640, 1280], [960, 1280], [1280, 960], [720, 720]];
test('zıpla ve eğil: klasikte üç çarpma bitirir, kolayda can gitmez, parkur otuz engelde biter', () => {
  const idle = mode => { const s = runner(mode); s.g.next = 0; s.step(60 * 90); return s.g; };
  const k = idle('klasik'); assert.ok(k.over && k.dodge_.marks === 3 && k.score === 0); const e = idle('kolay'); assert.ok(e.over && e.dodge_.marks > 12 && e.lives === 0 && e.t > 59); const p = idle('parkur'); assert.ok(p.over); assert.equal(p.dodge_.marks, COURSE);
});
test('zıpla ve eğil: oyuncu oyun sırasında geri ya da öne gitse de zıplaması ve eğilmesi sayılır, ayakta duruşu sayılmaz', () => {
  // Alçakta duran kamera: ayaklar yerinde kalır, boy değişir. low: çömelme, up: zıplama (boyun katı).
  const W = 1280, H = 720, pose = (k, up = 0, low = 0) => { const s = H * .7 * k; return bodyAt({ ar: 15, fr: 10, al: 15, fl: 10, tr: 4, sr: 2, tl: 4, sl: 2 }, W / 2, H * .94 - s * .55 - up * s, s).map((q, i) => ({ ...q, y: q.y + (i < 25 ? low * s : 0) })); };
  for (const mode of Object.keys(DODGE)) for (const to of [.78, 1.2]) {
    const g = new Game('dodge', W, H, null, { mode }), go = p => { g.body = { p, prev: p }; g.update(1 / 30, []); }; while (!g.dodge_) go(pose(1)); g.walls = [];
    for (let i = 0; i < 180; i++) { g.next = 99; go(pose(1 + (to - 1) * Math.min(1, i / 120))); }
    const meet = (kind, act) => { if (g.def.lives) g.lives = 3; g.walls = [{ kind, side: 1, t: 0, T: 1 }]; const n = g.dodge_.clean; for (let i = 0; i < 50; i++) { g.next = 99; go(act(i / 30)); } return g.dodge_.clean > n; }, still = () => pose(to);
    assert.ok(!meet('üst', still), `${mode} ${to} duran eğildi`); assert.ok(!meet('alt', still), `${mode} ${to} duran zıpladı`);
    assert.ok(meet('alt', t => pose(to, t > .8 && t < 1.2 ? Math.sin((t - .8) / .4 * Math.PI) * .12 : 0)), `${mode} ${to} zıplama`); assert.ok(meet('üst', t => pose(to, 0, t > .8 && t < 1.4 ? .2 : 0)), `${mode} ${to} eğilme`);
  }
  // Uzun süre çömelik kalmak ölçüyü bozmaz.
  const g = new Game('dodge', W, H, null, { mode: 'kolay' }), go = p => { g.next = 99; g.body = { p, prev: p }; g.update(1 / 30, []); }; while (!g.dodge_) go(pose(1)); const nose = g.base.nose; for (let i = 0; i < 150; i++) go(pose(1, 0, .2)); assert.ok(Math.abs(g.base.nose - nose) < g.S * .02);
});
test('zıpla ve eğil: kıpırdamadan duran oyuncu dar ekranda da yıldız alamaz', () => {
  for (const [W, H, tall] of [[390, 844, .75], [1280, 720, .7]]) for (const mode of ['kolay', 'parkur']) { const g = new Game('dodge', W, H, null, { mode }), s = H * tall, p = bodyAt({ ar: 15, fr: 10, al: 15, fl: 10, tr: 4, tl: 4 }, W / 2, H * .94 - s * .55, s); for (let i = 0; i < 30 * 70 && !g.over; i++) { g.body = { p, prev: p }; g.update(1 / 30, []); } assert.ok(g.over); assert.equal(g.score, 0, `${W} ${mode}`); }
});
test('zıpla ve eğil: her engel doğru hareketle geçilir, ikili engel iki hareketi birden ister', () => {
  for (const mode of ['klasik', 'kolay', 'parkur']) for (const [W, H] of RUN_SIZES) for (const side of [1, -1]) for (const [kind, pair, acts, ok] of [['alt', 0, [[0, -1]], 1], ['üst', 0, [[0, 1]], 1], ['yan', 0, [[-side, 0]], 1], ['yan', 0, [[side, 0]], 0], ['alt', 0, [[0, 1]], 0], ['üst', 0, [[0, -1]], 0], ['alt', 1, [[0, -1], [-side, 0]], 2], ['üst', 1, [[0, 1], [-side, 0]], 2], ['alt', 1, [[0, -1]], 0], ['üst', 1, [[-side, 0]], 0]]) {
    const s = runner(mode, W, H); s.g.walls = [{ kind, side, pair: !!pair, t: 0, T: 1 }]; s.step(46); for (const a of acts) s.t.act(...a); s.step(50); assert.equal(s.g.score, ok, `${mode} ${W}x${H} ${kind} ${pair} ${side}`);
  }
});
test('zıpla ve eğil: erken zıplayana erken olduğu söylenir, engel varınca başlayan zıplama sayılır', () => {
  const s = runner('klasik'); s.g.walls = [{ kind: 'alt', side: 1, t: 0, T: 1 }]; s.step(8); s.t.act(0, -1); s.step(64); assert.equal(s.g.lives, 2); assert.ok(s.g.pops.some(p => p.t === 'Erken!'));
  const z = runner('klasik'); z.g.walls = [{ kind: 'alt', side: 1, t: 0, T: 1 }]; z.step(60); z.t.act(0, -1); z.step(20); assert.equal(z.g.score, 1); assert.equal(z.g.lives, 3);
});
test('zıpla ve eğil: yıldıza yalnızca hareketi yapan yetişir, her ekranda', () => {
  for (const [W, H] of RUN_SIZES) for (const kind of ['alt', 'yan']) for (const move of [true, false]) for (let i = 0; i < 6; i++) {
    const s = runner('klasik', W, H), g = s.g; let w; do { g.walls = []; g.dodge_.starIn = 0; g.dodge_.last = []; g.dodgeNew(g.dodge_, { ...g.dodgeRules(), side: 0 }, { x: W / 2 }); w = g.walls[0]; } while (w.kind !== kind); assert.ok(w.star, 'yıldız yok'); w.pair = false; w.t = w.T - .28;
    assert.ok(w.star.x > g.S * .08 && w.star.x < W - g.S * .08 && w.star.y > 0); if (move) s.t.act(...kind === 'alt' ? [0, -1] : [-w.side, 0]); s.step(40); assert.equal(!!w.star.got, move, `${W}x${H} ${kind} ${move}`); assert.equal(g.score, move ? 3 : 0);
  }
});
test('zıpla ve eğil: levha ekrana sığar, puanı ve düğmeleri örtmez, dokununca hareketi yapar', () => {
  for (const [W, H] of RUN_SIZES) for (const side of [1, -1]) for (const [kind, pair] of [['alt'], ['üst'], ['yan'], ['alt', true], ['üst', true]]) {
    const s = runner('klasik', W, H), g = s.g, w = { kind, side, pair, t: 0, T: 1 }; g.walls = [w]; const C = g.dodgeCards(w); assert.equal(C.length, pair ? 2 : 1);
    for (const c of C) assert.ok(c.x - c.r >= 0 && c.x + c.r <= W && c.y - c.r * 1.2 > g.U * .3 && c.y + c.r * 1.5 < H - g.U * .16, `${W}x${H} ${kind}`); if (pair) assert.ok(Math.abs(C[0].x - C[1].x) > C[0].r * 2);
    s.step(44); C.forEach((c, i) => { s.t.press(i + 1, c.x, c.y); s.t.release(i + 1); }); s.step(50); assert.equal(g.score, pair ? 2 : 1, `${W}x${H} ${kind} ${pair}`);
  }
});
test('zıpla ve eğil: aynı engel üç kez üst üste gelmez, arka arkaya duvarlar oyuncunun duracağı yana göre kurulur', () => {
  const s = runner('parkur'), g = s.g, R = { ...g.dodgeRules(), side: 0 }; let kinds = [];
  for (let i = 0; i < 3000; i++) { if (g.walls.length > 1) g.walls.shift(); const wall = g.walls.findLast(w => w.kind === 'yan' || w.pair); g.dodgeNew(g.dodge_, R, { x: 640 }); const w = g.walls.at(-1); if (wall) assert.equal(w.side, -wall.side); kinds = [...kinds, w.kind].slice(-3); assert.ok(kinds.length < 3 || new Set(kinds).size > 1 || kinds[0] === 'yan', kinds.join()); }
});
test('zıpla ve eğil: ekran dönünce parkur kaldığı yerden sürer, can geri gelir, eski rekor klasikte kalır, on dilde yazısı var', async () => {
  const s = runner('parkur'); s.g.dodge_.marks = 17; const r = s.g.turned(720, 1280); assert.equal(r.dodge_.marks, 17); assert.equal(r.mode.id, 'parkur');
  const c = runner('klasik'); c.g.lives = 2; c.g.dodge_.clean = 19; c.g.walls = [{ kind: 'alt', side: 1, t: 0, T: 1 }]; c.step(46); c.t.act(0, -1); c.step(40); assert.equal(c.g.lives, 3);
  const old = globalThis.localStorage; globalThis.localStorage = { getItem: k => k === 'rekor-dodge-dokun' ? '37' : null, setItem() {} }; try { assert.equal(runner('klasik').g.best, 37); assert.equal(runner('kolay').g.best, 0); } finally { if (old === undefined) delete globalThis.localStorage; else globalThis.localStorage = old; }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.match(t.play.tooSoon, /\S/); assert.deepEqual(Object.keys(t.play.versions.dodge), ['klasik', 'kolay', 'parkur']); assert.equal(t.games.dodge.tips.length, 7); }
});
// ---- Yumruk ve tekme
const boxer = (mode, W = 1280, H = 720) => { const g = new Game('fight', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) { g.body = t.body(g, 1 / 60); g.update(1 / 60, []); said(g); } }, hit = p => { t.press(1, p.x, p.y); step(2); t.release(1); step(3); }; g.wait = 0; g.next = 99; step(2); return { g, t, step, hit }; };
test('yumruk ve tekme: hedefler her ekranda sığar, puanın ve düğmelerin altına girmez, oyuncunun yüzüne gelmez, vurulunca sayılır', () => {
  for (const mode of ['klasik', 'kolay', 'kombo']) for (const [W, H] of RUN_SIZES) for (let k = 0; k < 40; k++) {
    const s = boxer(mode, W, H), { g } = s, Q = g.fight_, hip = { x: W / 2, y: g.base.hip }; Q.clean = k % 8; Q.done = 5; g.fightNew(Q, g.fightRules(), hip, 1); const P = [...g.pads_]; assert.ok(P.length, `${mode} ${W}x${H} hedef yok`);
    for (const p of P) { assert.ok(p.x >= p.r * .99 && p.x <= W - p.r * .99 && p.y >= p.r * .99 && p.y <= H - p.r * .99, 'taşıyor'); assert.ok(p.y - p.r >= g.keeperClear(p.x) - 1, `${W}x${H} düğme altında`); assert.ok(Math.hypot(p.x - W / 2, p.y - g.base.nose) > p.r + g.S * .06, 'yüzde'); for (const o of P) if (o !== p) assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > p.r + o.r, 'üst üste'); }
    s.step(40); for (const p of P) { s.hit(p); s.step(8); } assert.equal(g.pads_.length, 0, `${mode} ${W}x${H} vurulamadı: ${JSON.stringify(P.map(p => [p.foot, p.x | 0, p.y | 0]))}`); assert.ok(g.score > 0);
  }
});
test('yumruk ve tekme: kenarda durana hedef boş yanda çıkar', () => {
  for (const mode of ['klasik', 'kolay']) for (const x of [.12, .88]) { const { g } = boxer(mode); for (let i = 0; i < 200; i++) { g.pads_ = []; const p = g.fightSpot(i % 2 > 0, g.fightRules(), { x: 1280 * x }); assert.ok(p && Math.abs(p.x - 1280 * x) >= g.S * .27, `${mode} ${x}`); } }
});
test('yumruk ve tekme: kombo sırayla vurulur, temiz kombo fazladan puan verir ve uzar, kaçan kombo kısaltır', () => {
  const s = boxer('kombo'), { g } = s, Q = g.fight_, mk = (x, y, n) => ({ foot: false, r: g.S * .1, x: 640 + x * g.S, y: g.base.nose + y * g.S, n, age: 1, life: 9 }); Q.size = 2; g.pads_ = [mk(.4, 0, 1), mk(-.4, .1, 2)]; const [a, b] = g.pads_;
  s.hit(b); assert.equal(g.pads_.length, 2, 'sırası gelmeyen sayılmaz'); assert.ok(b.wobble > 0); s.step(20); s.hit(a); assert.equal(g.score, 1); s.step(5); s.hit(b); assert.equal(g.score, 4); assert.equal(Q.clean, 1);
  Q.clean = 8; g.fightNew(Q, g.fightRules(), { x: 640 }, 1); assert.equal(g.pads_.length, 5); for (const p of g.pads_) p.age = p.life; s.step(1); assert.equal(g.pads_.length, 0); assert.equal(Q.clean, 7); assert.equal(g.pops.filter(p => p.t === 'Kaçtı').length, 1);
});
test('yumruk ve tekme: beşli kombo geniş ekranda beş, dar ekranda en az üç hedefle gelir', () => {
  for (const [W, H] of RUN_SIZES) { const { g } = boxer('kombo', W, H), Q = g.fight_; for (let i = 0; i < 400; i++) { g.pads_ = []; Q.clean = 8; Q.done = i % 2 ? 1 : 5; g.fightNew(Q, g.fightRules(), { x: W / 2 }, 1); assert.ok(W > H * 1.5 ? g.pads_.length === 5 : g.pads_.length >= 3, `${W}x${H} ${g.pads_.length}`); assert.deepEqual(g.pads_.map(p => p.n), g.pads_.map((_, i) => i + 1)); } }
});
test('yumruk ve tekme: ikili hedef iki eli birden ister, altın 3 puandır, kaçan hedef seriyi bitirir', () => {
  const pair = wait => { const s = boxer('klasik'), { g } = s, mk = x => ({ foot: false, pair: 1, r: g.S * .1, x: 640 + x * g.S, y: g.base.nose, age: 1, life: 9 }); g.pads_ = [mk(.4), mk(-.4)]; const [a, b] = g.pads_; s.hit(a); assert.equal(g.score, 0); s.step(wait); s.hit(b); return g; };
  assert.equal(pair(10).score, 5); const late = pair(100); assert.equal(late.score, 0); assert.equal(late.pads_.length, 2);
  const s = boxer('klasik'), { g } = s; g.pads_ = [{ foot: true, gold: true, r: g.S * .1, x: 640 + g.S * .36, y: g.base.foot - g.S * .2, age: 2, life: 9 }]; s.hit(g.pads_[0]); assert.equal(g.score, 3); g.series = 4; g.lastGood = g.clock; g.pads_ = [{ foot: false, r: 40, x: 200, y: 300, age: 3, life: 3 }]; s.step(1); assert.equal(g.streak(1, 1), 1.04);
});
test('yumruk ve tekme: kamerada yanlış uzuv ve yavaş dokunuş cevapsız kalmaz, hedef belirirken orada duran el uyarı almaz', () => {
  const run = (foot, age, path, mode = 'klasik') => { const g = new Game('fight', 1280, 720, null, { mode }); let prev = null; const said_ = new Set(); for (let i = 0; i < 80; i++) { const p = bodyAt({}, X, HIP, S), q = path(i, g); if (q) { p[19] = p[15] = { ...q, v: 1 }; } g.body = { p, prev }; prev = p; g.update(.04, []); if (!g.fight_ && g.base) { g.wait = 0; g.next = 99; } if (i === 30) g.pads_ = [{ foot, r: 43, x: 850, y: 300, age, life: 9 }]; if (i < 30) g.next = 99, g.pads_ = []; for (const o of g.pops) said_.add(o.t); } return { g, said: said_ }; };
  const still = i => ({ x: 850, y: 300 }), slow = i => i < 32 ? { x: 850, y: 520 } : { x: 850, y: Math.max(300, 520 - (i - 32) * 5) }, fast = i => i < 34 ? { x: 850, y: 500 } : { x: 850, y: i % 2 ? 300 : 420 };
  const born = run(false, 0, still); assert.equal(born.g.score, 0); assert.ok(!born.said.has('Hızlı vur!')); const s = run(false, 1, slow); assert.equal(s.g.score, 0); assert.ok(s.said.has('Hızlı vur!')); const w = run(true, 1, fast); assert.equal(w.g.score, 0); assert.ok(w.said.has('Tekme')); assert.ok(run(false, 1, fast).g.score > 0); assert.ok(run(false, 1, slow, 'kolay').g.score > 0, 'kolayda yavaş da sayılır');
});
test('yumruk ve tekme: ekran dönünce ilerleme sürer, eski rekor klasikte kalır, on dilde yazısı var', async () => {
  const s = boxer('kombo'); s.g.fight_.clean = 5; const r = s.g.turned(720, 1280); assert.equal(r.fight_.clean, 5); assert.equal(r.mode.id, 'kombo');
  const old = globalThis.localStorage; globalThis.localStorage = { getItem: k => k === 'rekor-fight-dokun' ? '37' : null, setItem() {} }; try { assert.equal(boxer('klasik').g.best, 37); assert.equal(boxer('kolay').g.best, 0); } finally { if (old === undefined) delete globalThis.localStorage; else globalThis.localStorage = old; }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.match(t.play.hitFast + t.play.fightComboHow, /\S/); assert.equal(t.play.comboDone.split('{n}').length, 3, l); assert.deepEqual(Object.keys(t.play.versions.fight), ['klasik', 'kolay', 'kombo']); assert.equal(t.games.fight.tips.length, 7); }
});
// ---- Poz ver
const poser = (mode, W = 1280, H = 720) => {
  const g = new Game('pose', W, H, null, { touch: true, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) { g.body = t.body(g, 1 / 60); g.update(1 / 60, []); said(g); } }; g.wait = 0; step(2);
  const strike = q => { const goal = bodyAt(q, W / 2, H * .9 - t.S * .585, t.S); for (const j of [19, 20, 27, 28]) { const from = g.body.p[j], to = goal[j]; t.press(1, from.x, from.y); step(1); for (let i = 1; i <= 5; i++) { t.move(1, from.x + (to.x - from.x) * i / 5, from.y + (to.y - from.y) * i / 5); step(1); } t.release(1); step(1); } }; return { g, t, step, strike };
};
// Kameradaki oyuncu: q(g, i) her karede duruşu verir.
const poseCam = (mode, q, n, { x = 640, W = 1280, H = 720, S = 430, y = 330 } = {}) => { const g = new Game('pose', W, H, null, { mode }), words = new Set(); let prev = null; for (let i = 0; i < n && !g.over; i++) { const p = bodyAt(q(g, i), x, y, S); g.body = { p, prev }; prev = p; g.update(.04, []); said(g); for (const o of g.pops) words.add(o.t); } return { g, words }; };
const REST_POSE = { ar: 12, fr: 8, al: 12, fl: 8, tr: 4, sr: 2, tl: 4, sl: 2 }, poseGap = (a, b) => Math.abs((a - b + 540) % 360 - 180);
test('poz ver: hiçbir poz başka bir pozun ya da düz durmanın yerine sayılmaz', () => {
  const all = [REST_POSE, { ...REST_POSE, ar: 28, fr: 40, al: 28, fl: 40 }, ...POSES.map(q => ({ ...REST_POSE, ...q }))];
  for (const R of Object.values(POSING)) for (const [i, a] of all.entries()) for (const [j, b] of all.entries()) { if (i >= j || j < 2 || (R.leg === Infinity && (a.level || b.level))) continue; for (const c of [b, flipPose(b)]) assert.ok(['ar', 'fr', 'al', 'fl', 'tr', 'sr', 'tl', 'sl'].some(k => poseGap(a[k], c[k]) > (k[0] === 't' || k[0] === 's' ? R.leg : R.arm) + 5), `${i - 2} ile ${j - 2} aynı sayılır`); }
});
test('poz ver: kart her ekranda sığar, düğmelerin altına girmez, içindeki figür taşmaz ve oyuncunun kolları karta değmez', () => {
  for (const [W, H] of [...RUN_SIZES, [1280, 590], [590, 1280], [720, 960], [1024, 768]]) { const { g, t } = poser('klasik', W, H);
    for (const left of [false, true]) { const B = g.poseBox(left); assert.ok(B.x >= 0 && B.y >= 0 && B.x + B.w <= W && B.y + B.h <= H, `${W}x${H} taşıyor`); for (const x of [B.x, B.x + B.w]) assert.ok(B.y >= g.keeperClear(x), `${W}x${H} düğme altında`);
      for (const q of POSES) for (const z of [q, flipPose({ ...REST_POSE, ...q })]) { const p = bodyAt({ ...REST_POSE, ...z }, B.x + B.w / 2, B.y + B.f * .76, B.f); for (const o of p) assert.ok(o.x > B.x && o.x < B.x + B.w && o.y > B.y && o.y < B.y + B.f * 1.42, `figür karttan taşıyor ${JSON.stringify(q)}`); } }
    const B = g.poseBox(); for (const q of POSES) for (const z of [q, flipPose({ ...REST_POSE, ...q })]) for (const o of bodyAt({ ...REST_POSE, ...z }, W / 2, H * .9 - t.S * .585, t.S)) { assert.ok(o.x > 0 && o.x < W && o.y > 0 && o.y < H, `${W}x${H} oyuncu taşıyor`); assert.ok(o.x < B.x || o.y > B.y + B.h, `${W}x${H} oyuncu karta değiyor`); } }
});
test('poz ver: kenarda ya da dar görüntüde duran oyuncudan görüntünün dışına uzanması istenmez, kart öbür yana geçer', () => {
  for (const [o, side] of [[{ x: 940 }, true], [{ x: 330 }, false], [{ x: 640 }, false], [{ x: 320, W: 640, H: 1280, S: 900, y: 640 }, false]]) { const s = poseCam('klasik', () => ({}), 125, o), { g } = s; assert.ok(g.pose_); const hip = { x: o.x, y: g.base.hip }; for (let i = 0; i < 200; i++) { const q = g.posePick(i % 3, hip); assert.ok(bodyAt(q, hip.x, hip.y, g.S).every(p => p.x > -g.S * .02 && p.x < g.W + g.S * .02), `poz ${q.n}`); } assert.equal(g.pose_.left, side); }
});
test('poz ver: yatay telefonda kamerasız oyuncunun elleri düğmelerin altına girmez', () => {
  const was = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[568, 320], [667, 375], [740, 360], [844, 390], [932, 430]]) { globalThis.innerWidth = w; globalThis.innerHeight = h; const { g } = poser('klasik', w, h), S = g.poseBox().S, hip = h * .9 - S * .585;
    // Düğmeler on dilde sağdan en çok 297 piksel yer kaplar ve 60 piksel iner; elin halkası 14 piksel.
    for (const q of POSES.flatMap(q => [q, flipPose(q)])) for (const i of [19, 20]) { const p = bodyAt({ ...q }, g.poseX(), hip, S)[i]; assert.ok(p.x + 14 < w - 297 || p.y - 14 > 60, `${w} ${p.x | 0} ${p.y | 0}`); assert.ok(p.x > 4 && p.y > 0); } } } finally { [globalThis.innerWidth, globalThis.innerHeight] = was; }
});
test('poz ver: oynarken kameraya yaklaşan oyuncudan görüntünün dışına uzanması istenmez, yaklaşma ölçülür', () => {
  const g = new Game('pose', 390, 844, null, { mode: 'kolay' }), at = s => bodyAt({ ar: 12, fr: 8, al: 12, fl: 8, tr: 4, tl: 4 }, 195, 800 - s * .55, s), go = s => { const p = at(s); g.body = { p, prev: p }; g.update(1 / 30, []); }; g.wait = 0; while (!g.pose_) go(370); const all = new Set(), near = new Set();
  for (let i = 0; i < 300; i++) all.add(g.posePick(0, { x: 195, y: 600 }).n); assert.ok(all.has(0), 'uzakta kollar yana açılır'); for (let i = 0; i < 90; i++) go(370 + i * 3); for (let i = 0; i < 60; i++) go(640); assert.ok(Math.abs(g.pose_.size - 640 / 370) < .13, String(g.pose_.size));
  for (let i = 0; i < 300; i++) near.add(g.posePick(0, { x: 195, y: 500 }).n); assert.ok(!near.has(0) && !near.has(1), 'yakında yana açılan kol sorulmaz'); assert.ok(near.size > 2);
});
test('poz ver: pozlar kolaydan zora gider, aynı poz hemen geri gelmez, kolayda yalnızca kollar istenir', () => {
  for (let k = 0; k < 10; k++) { const seen = []; poseCam('klasik', g => { if (g.want && seen.at(-1) !== g.want) seen.push(g.want); return g.want || {}; }, 1500); assert.ok(seen.slice(0, 3).every(q => q.level === 0)); assert.ok(seen.length > 14, 'poz ' + seen.length); assert.ok(seen.some(q => q.level === 1) && seen.some(q => q.level === 2)); for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i].n, seen[i - 1].n); }
  const s = poseCam('kolay', g => { if (g.want) assert.equal(g.want.level, 0); return { ...g.want, tr: 25, sr: 25, tl: 25, sl: 25 }; }, 2000); assert.ok(s.g.over); assert.ok(s.g.score > 30, 'bacak duruşu kolayda sayılmamalı ' + s.g.score);
});
test('poz ver: süre bitince neyin eksik olduğu yazar, kolayda can gitmez', () => {
  assert.ok(poseCam('klasik', () => ({}), 400).words.has('Kollarına bak!'));
  const leg = poseCam('klasik', (g, i) => { if (g.pose_) g.pose_.made = 5; return g.want && g.want.level ? { ...g.want, ...{ tr: 4, sr: 2, tl: 4, sl: 2 } } : g.want || {}; }, 900); assert.ok(leg.words.has('Bacaklarına bak!'));
  const easy = poseCam('kolay', () => ({}), 1000); assert.equal(easy.g.lives, 0); assert.ok(easy.g.t > 30 && easy.words.has('Kollarına bak!'));
});
test('poz ver: sınırda titreyen kol yeşili söndürmez, peş peşe beş poz fazladan puan verir', () => {
  const g = poseCam('klasik', g => g.want ? { ...g.want, ar: g.want.ar + ((g.shiver = !g.shiver) ? 28 : 33) } : {}, 260).g; assert.ok(g.score >= 2, 'titreyen kol sayılmadı');
  const s = poseCam('klasik', g => g.want || {}, 420).g; assert.ok(s.pose_.run >= 5 && s.score >= s.pose_.made * 2 + 3); assert.equal(s.bestSeries, s.pose_.run);
});
test('poz ver: dansta pozlar gösterilir, akıldan yapılan dans fazladan puan verir, altı dans biter', () => {
  const s = poseCam('dans', g => g.pose_?.phase === 'do' && g.want || {}, 6000), { g } = s; assert.ok(g.over); assert.equal(g.pose_.dance, 6); assert.equal(g.pose_.clean, 6); assert.equal(g.score, 18 * 3 + 18);
  const lazy = poseCam('dans', () => ({}), 9000).g; assert.ok(lazy.over && lazy.score === 0 && lazy.pose_.clean === 0);
  const slow = poseCam('dans', g => g.pose_?.phase === 'do' && g.pose_.hinted && g.want || {}, 9000).g; assert.ok(slow.over); assert.equal(slow.score, 18, 'ipucuyla yapılan poz 1 puan'); assert.equal(slow.pose_.clean, 0);
});
test('poz ver: kamerasız her sürüm sürükleyerek oynanır', () => {
  for (const mode of ['klasik', 'kolay', 'dans']) for (const [W, H] of [[1280, 720], [1280, 590], [590, 1280], [960, 720]]) { const s = poser(mode, W, H), { g } = s; let done = 0; for (let n = 0; n < 60 && done < 8 && !g.over; n++) { for (let i = 0; i < 700 && !(g.want && g.pose_.phase === 'do') && !g.over; i++) s.step(1); if (!g.want) break; const was = g.score; s.strike(g.want); s.step(50); if (g.score > was) done++; } assert.ok(done >= 8, `${mode} ${W}x${H} ${done} poz, puan ${g.score}`); }
});
test('poz ver: ekran dönünce ilerleme sürer, eski rekor klasikte kalır, on dilde yazısı var', async () => {
  const s = poser('dans'); s.step(600); s.g.pose_.dance = 3; const r = s.g.turned(720, 1280); assert.equal(r.pose_.dance, 3); assert.equal(r.mode.id, 'dans');
  const old = globalThis.localStorage; globalThis.localStorage = { getItem: k => k === 'rekor-pose-dokun' ? '37' : null, setItem() {} }; try { assert.equal(poser('klasik').g.best, 37); assert.equal(poser('kolay').g.best, 0); } finally { if (old === undefined) delete globalThis.localStorage; else globalThis.localStorage = old; }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(t.play.poseNames).size, POSES.length, l); assert.equal(t.play.poseWords.length, 5); assert.match(t.play.poseWords[4], /\{n\}/); assert.match(t.play.poseDanceHow, /\S/); assert.deepEqual(Object.keys(t.play.versions.pose), ['klasik', 'kolay', 'dans']); assert.equal(t.games.pose.tips.length, 7); }
});
// ---- Bateri
const batterist = (mode, W = 1280, H = 720) => { const g = new Game('drums', W, H, null, { mode, touch: true }), t = new Touch(), log = [], notes = []; g.sound = { drum: (n, v, kit) => log.push([n, kit]), note: (f, v, d, wait) => notes.push([g.drums_.clock + wait, f]), fx() {} }; const step = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) g.update(dt, t.hands(g, dt)); }; step(2); return { g, t, log, notes, step, hit: n => { const d = g.drumSet().find(d => d.n === n); t.press(1, d.x, d.y); step(); t.release(1); step(8); } }; };

test('bateri: davulun gövdesine dokunmak da çalar, tek dokunuş tek davul çalar ve her sürüm kendi sesini kullanır', () => {
  for (const [W, H] of [[1280, 720], [1280, 590], [590, 1280], [720, 960]]) { const s = batterist('rock', W, H), { g, t, log, step } = s; for (const d of g.drumSet()) for (const f of CYMBAL.has(d.n) || d.n === 'kick' ? [0] : [0, .7]) { log.length = 0; t.press(1, d.x, d.y + d.rx * f); step(); t.release(1); step(12); assert.deepEqual(log, [[d.n, 'rock']], `${d.n} ${W}x${H} ${f}`); } }
  for (const [mode, kit] of [['elektronik', 'elektronik'], ['dunya', 'dunya'], ['ogren', 'rock'], ['grup', 'rock']]) { const s = batterist(mode); s.hit('snare'); assert.deepEqual(s.log, [['snare', kit]]); }
});
const CYMBAL = new Set(['crash', 'ride', 'hat']);
test('bateri: ziller sağ üstteki düğmelerin altında kalmaz ve davullar ekrana sığar', () => {
  for (const [W, H] of [[1280, 720], [1280, 590], [590, 1280], [720, 960]]) { const { g } = batterist('ogren', W, H), U = g.U, P = g.drumsStrip(); for (const d of g.drumSet()) { assert.ok(d.x - d.rx > 0 && d.x + d.rx < W && d.y + d.rx < H, `${d.n} ${W}`); if (CYMBAL.has(d.n)) assert.ok(d.y - d.rx * .55 > (W > H ? U * .165 : P.y + P.h), `${d.n} ${W}x${H}`); } }
});
test('bateri: ritim öğrenirken yalnızca doğru davul ilerletir, iki davul her sırayla olur, altı ritim biter', () => {
  const s = batterist('ogren'), { g } = s, Q = g.drums_; assert.deepEqual(g.drumsWant(), ['kick']); s.hit('floor'); assert.equal(Q.at, 0); s.hit('kick'); assert.equal(Q.at, 2, 'boş vuruş atlanır');
  for (let guard = 0; guard < 300 && !g.party; guard++) { const w = g.drumsWant(); s.hit(w.at(guard % 2 ? 0 : -1)); } assert.ok(g.party > 0); assert.equal(Q.beat, 0); assert.equal(Q.loop, 0);
  for (const b of BEATS) { assert.equal(b.length, 8); assert.ok(b[0].length); for (const l of b) for (const n of l) assert.ok(g.drumSet().some(d => d.n === n)); } assert.ok(LOOPS > 0);
});
test('bateri: eşlik kare hızı değişse de vuruşu kaçırmaz, duraklamadan sonra yığılmaz', () => {
  for (const dt of [1 / 60, 1 / 25, 1 / 9]) { const s = batterist('grup'); s.notes.length = 0; s.step(Math.round(8 / dt), dt); const at = [...new Set(s.notes.map(n => Math.round(n[0] / EIGHTH)))]; for (const [t] of s.notes) assert.ok(Math.abs(t / EIGHTH - Math.round(t / EIGHTH)) < .35, `${dt} ${t / EIGHTH}`); assert.ok(at.length > 8 / EIGHTH * .8, `${at.length}`); }
  const s = batterist('grup'); s.step(60); s.notes.length = 0; s.step(1, 5); assert.ok(s.notes.length <= 8, `${s.notes.length} nota yığıldı`);
});
test('bateri: grupla çalarken zamanında vuruş yeşil halka verir, arada kalan vermez', () => {
  const s = batterist('grup'), { g } = s, Q = g.drums_, d = g.drumSet()[0]; Q.clock = EIGHTH * 10 + .03; g.drumsTime(d, Q); assert.equal(Q.run, 1); Q.clock = EIGHTH * 10.5; g.drumsTime(d, Q); assert.equal(Q.run, 0);
});
// Kamerada açık el: işaret ve orta parmağın ucu (x, y) noktasında, başparmak ile serçe parmak yanlara açık.
const openHand = (x, y, hs = 90) => { const t = { hs, l: null }; t.put = (X, Y) => { t.l = Array.from({ length: 21 }, (_, i) => ({ x: X + ({ 4: -.9, 16: .5, 20: .9 }[i] || 0) * hs, y: Y + (i < 4 || i % 4 ? hs * .8 : 0) })); }; t.put(x, y); return t; };
const camDrums = (mode, W = 1280, H = 720) => { const g = new Game('drums', W, H, null, { mode }), log = []; g.sound = { drum: n => log.push(n), note() {}, fx() {} }; const go = (h, x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) { h.put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); g.update(1 / 30, [h]); } }; return { g, log, go, D: n => g.drumSet().find(d => d.n === n) }; };
test('bateri: davulun önünden yana geçen el çalmaz, yukarıdan inen çalar', () => {
  for (const n of ['snare', 'tom1', 'floor']) { const s = camDrums('rock'), d = s.D(n), h = openHand(d.x - d.rx * 2, d.y); s.go(h, d.x - d.rx * 2, d.y, d.x - d.rx * 2, d.y, 8); s.log.length = 0; s.go(h, d.x - d.rx * 2, d.y - 4, d.x + d.rx * 1.6, d.y + 4, 8); assert.ok(!s.log.includes(n), `${n} yandan çaldı`);
    const v = camDrums('rock'), k = openHand(d.x, d.y - 130); v.go(k, d.x, d.y - 130, d.x, d.y - 130, 8); v.log.length = 0; v.go(k, d.x - 25, d.y - 130, d.x, d.y, 4); assert.ok(v.log.includes(n), `${n} inerken çalmadı`); }
});
test('bateri: açık elin başparmağı ve serçe parmağı yandaki davulu çalmaz', () => {
  for (const [W, H] of [[1280, 720], [720, 1280]]) for (const n of ['snare', 'tom1', 'tom2', 'kick', 'floor']) { const s = camDrums('rock', W, H), d = s.D(n), h = openHand(d.x, d.y - d.ry - 20, 160), y = d.y - d.ry - 20; s.go(h, d.x, y, d.x, y, 10); s.log.length = 0; s.go(h, d.x, y, d.x, d.y, 3); s.go(h, d.x, d.y, d.x, d.y, 6); assert.deepEqual(s.log, [n], `${n} ${W}`); }
});
test('bateri: yan telefonda zil sürüm adının, ritim şeridi düğmelerin altına girmez', () => {
  const was = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [w, h] of [[568, 320], [667, 375], [740, 360], [844, 390], [932, 430]]) { globalThis.innerWidth = w; globalThis.innerHeight = h; const g = new Game('drums', w, h, null, { mode: 'ogren' }), P = g.drumsStrip(), set = g.drumSet(), ride = set.find(d => d.n === 'ride');
    // Düğmeler on dilde sağdan en çok 297 piksel, sürüm adı üstten 114 piksel yer kaplar.
    assert.ok(P.x + P.w + g.U * .031 < w - 297, `${w} şerit`); assert.ok(ride.y - ride.rx * .38 > 114, `${w} zil ${ride.y - ride.rx * .38 | 0}`);
    for (const a of set) for (const b of set) if (a !== b) assert.ok(Math.hypot((a.x - b.x) / (a.rx + b.rx), (a.y - b.y) / (a.ry + b.ry)) > .8, `${w} ${a.n} ${b.n}`); } } finally { [globalThis.innerWidth, globalThis.innerHeight] = was; }
});
test('bateri: ekran dönünce öğrenilen ritim yerinde kalır', () => { const s = batterist('ogren'); s.hit('kick'); s.hit('snare'); const g = s.g.turned(720, 1280, {}); assert.equal(g.drums_.at, 4); });

const farmer = (mode, W = 1280, H = 720, touch = true) => {
  const g = new Game('harvest', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1, hs) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, touch ? t.hands(g, 1 / 60) : hs || []); }; g.wait = 0; g.met = true; step(1); const Q = g.harvest_, n = HARVEST[mode].n;
  const rest = () => { let k = 0; while (Q.phase !== 'oyna' && !g.over && k++ < 1500) step(); }, put = rows => { rest(); Q.cells = rows.flatMap((r, y) => r.map((k, x) => ({ id: 1000 + y * n + x, k, x, y, X: x, Y: y, v: 0, land: 9, wet: false }))); Q.want = null; Q.pick = -1; };
  return { g, t, Q, n, step, rest, put };
};
// Üçlüsü olmayan zemin: her kare 0, 1, 2, 3 sırasıyla kayar.
const field = n => Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => (x + y * 2) % 4));
test('bahçe hasadı: üçlüler, dörtlüler ve kesişen beşliler bulunur, yıldız sayılmaz', () => {
  const g = [0, 0, 0, 1, 1, 2, 0, 3, 1, 1, 3, 0, 2, 1, 1, 2, 3, 3, 1, 1, 9, 9, 9, 0, 0]; const s = cropGroups(g, 5).map(a => a.sort((p, q) => p - q)); assert.equal(s.length, 3); assert.deepEqual(s.find(a => a[0] === 0), [0, 1, 2, 6, 11]);
  assert.deepEqual(s.find(a => a[0] === 3), [3, 8, 13, 18]); assert.deepEqual(s.find(a => a[0] === 4), [4, 9, 14, 19]); const grid = Array(16).fill(0).map((_, i) => [0, 0, 0, 1, 0, 1, 2, 3, 0, 2, 1, 3, 1, 3, 2, 2][i]); assert.deepEqual(cropGroups(grid, 4).map(a => a.sort((p, q) => p - q)), [[0, 1, 2, 4, 8]]);
});
test('bahçe hasadı: dağıtılan tahtada hazır üçlü yok, en az iki hamle var', () => { for (const { n, kinds } of Object.values(HARVEST)) for (let i = 0; i < 60; i++) { const g = dealCrop(n, kinds); assert.equal(cropGroups(g, n).length, 0); assert.ok(cropMoves(g, n).length > 1); assert.ok(g.every(k => k >= 0 && k < kinds)); for (const [a, b] of cropMoves(g, n)) assert.ok(cropWorks(g, a, b, n)); } });
test('bahçe hasadı: kaydırınca üçlü toplanır, boşa hamlede ürünler geri döner', () => {
  for (const [W, H] of [[1280, 720], [768, 1024], [390, 844]]) {
    const { g, t, Q, n, step, rest, put } = farmer('klasik', W, H), F = field(n); F[2][0] = F[2][1] = 4; F[1][2] = 4; put(F); assert.equal(cropGroups(g.harvestGrid(), n).length, 0); const was = Q.left, a = g.harvestAt(n + 2), c = g.harvestPlace().c;
    t.press(1, a.x, a.y); step(2); t.move(1, a.x + 3, a.y + c * .7); step(1); assert.equal(Q.phase, 'değiş'); assert.equal(Q.left, was - 1); t.release(1); step(16); assert.ok(Q.got >= 3, `${W} toplandı`); rest(); assert.equal(Q.cells.length, n * n); assert.equal(new Set(Q.cells.map(q => q.y * n + q.x)).size, n * n); assert.equal(cropGroups(g.harvestGrid(), n).length, 0);
    put(field(n)); const G = g.harvestGrid(), bad = [...Array(n * n - 1).keys()].find(i => i % n < n - 1 && !cropWorks(G, i, i + 1, n)), left = Q.left, p = g.harvestAt(bad); t.press(2, p.x, p.y); step(1); t.move(2, p.x + c * .8, p.y); step(1); t.release(2); assert.equal(Q.phase, 'geri'); rest(); assert.deepEqual(g.harvestGrid(), G); assert.equal(Q.left, left, 'boşa hamle sayılmaz');
  }
});
test('bahçe hasadı: iki ürüne sırayla dokununca ve klavyeyle de değişir', () => {
  const { g, t, Q, n, step, rest, put } = farmer('sure'), F = field(n); F[2][0] = F[2][1] = 4; F[1][2] = 4; put(F); const tap = i => { const p = g.harvestAt(i); t.press(1, p.x, p.y); step(2); t.release(1); step(2); }; tap(n + 2); assert.equal(Q.pick, n + 2); tap(2 * n + 2); assert.equal(Q.pick, -1); step(16); assert.ok(Q.got >= 3); rest();
  const m = cropMoves(g.harvestGrid(), n)[0], was = Q.moves, go = i => { t.key('ArrowLeft', true, g); step(1); t.key('ArrowLeft', false, g); Object.assign(t.cur, g.harvestAt(i)); step(1); t.key(' ', true, g); step(2); t.key(' ', false, g); step(2); }; go(m[0]); assert.equal(Q.pick, m[0]); go(m[1]); assert.equal(Q.moves, was + 1);
});
test('bahçe hasadı: dörtlü sulu ürün yapar, sulu ürün satırı ve sütunu toplar; beşli yıldız yapar, yıldız bir türün hepsini toplar', () => {
  { const { g, Q, n, step, put } = farmer('sure'), F = field(n); F[2][0] = F[2][1] = F[2][3] = 4; F[1][2] = 4; put(F); g.harvestSwap(n + 2, 2 * n + 2); step(12); assert.equal(Q.cells.filter(c => c.wet).length, 1); assert.deepEqual([Q.cells.find(c => c.wet).x, Q.cells.find(c => c.wet).y], [2, 2]); }
  { const { g, Q, n, step, put } = farmer('sure'), F = field(n); F[2][0] = F[2][1] = 4; F[1][2] = 4; put(F); Q.cells.find(c => c.x === 0 && c.y === 2).wet = true; g.harvestSwap(n + 2, 2 * n + 2); step(12); assert.ok(Q.got >= 2 * n - 1, `${Q.got}`); assert.ok(!Q.cells.some(c => c.y === 2 || c.x === 0)); }
  { const { g, Q, n, step, put } = farmer('sure'), F = field(n); F[2][0] = F[2][1] = F[2][3] = F[2][4] = 4; F[1][2] = 4; put(F); g.harvestSwap(n + 2, 2 * n + 2); step(12); assert.equal(Q.cells.filter(c => c.k === HARVEST_STAR).length, 1); }
  { const { g, Q, n, step, put } = farmer('sure'), F = field(n), many = F.flat().filter(k => k === 1).length; assert.equal(F[0][1], 1); F[0][0] = HARVEST_STAR; put(F); g.harvestSwap(0, 1); step(12); assert.ok(Q.got >= many + 1); assert.ok(!Q.cells.some(c => c.k === 1 || c.k === HARVEST_STAR)); }
});
test('bahçe hasadı: hamle kalmayınca robot kasayı sallar, yeni tahta gelir', () => {
  const { g, Q, n, step, rest } = farmer('kolay'); rest(); const dead = Array.from({ length: n * n }, (_, i) => 10 + i); Q.cells.forEach(c => { c.k = dead[c.y * n + c.x]; }); assert.equal(cropMoves(g.harvestGrid(), n).length, 0); Q.phase = 'düş'; step(2); assert.equal(Q.phase, 'karış'); step(80); rest(); assert.ok(cropMoves(g.harvestGrid(), n).length > 0); assert.equal(g.lives, g.def.lives ?? g.lives);
});
test('bahçe hasadı: sipariş tamamlanınca yenisi gelir; hamle bitince can gider ve aynı sipariş baştan başlar', () => {
  const { g, Q, n, step, rest, put } = farmer('klasik'); rest(); const first = Q.need.map(q => q.k); Q.need.forEach(q => { q.left = 0; }); Q.phase = 'düş'; step(2); assert.equal(Q.stage, 1); assert.equal(Q.left, HARVEST.klasik.levels[1][1]); assert.ok(first.length); assert.equal(g.lives, 3);
  const same = Q.need.map(q => q.k); Q.need[0].left = 1; Q.left = 0; Q.phase = 'düş'; step(2); assert.equal(Q.phase, 'bitti'); assert.equal(g.lives, 2); step(120); rest(); assert.deepEqual(Q.need.map(q => q.k), same); assert.ok(Q.need.every(q => q.left === q.all)); assert.equal(Q.left, HARVEST.klasik.levels[1][1]); put(field(n));
  Q.stage = HARVEST.klasik.levels.length - 1; Q.need.forEach(q => { q.left = 0; }); Q.phase = 'düş'; step(2); assert.ok(Q.end); step(300); assert.ok(g.over); assert.equal(g.lives, 2);
});
test('bahçe hasadı: canlar bitince oyun biter, kolayda yüz ürünle tamam olur', () => { { const { g, Q, step, rest } = farmer('klasik'); rest(); g.lives = 1; Q.left = 0; Q.phase = 'düş'; step(200); assert.ok(g.over); } { const { g, Q, step, rest } = farmer('kolay'); rest(); Q.got = 100; Q.phase = 'düş'; step(300); assert.ok(g.over); } });
test('bahçe hasadı: kamerada parmak bekleyince tutar, komşuya geçince değiştirir; kaybolan el sayılmaz', () => {
  for (const [W, H] of [[1280, 720], [390, 844]]) for (const row of [0, 4]) {
    const { g, Q, n, step, rest, put } = farmer('klasik', W, H, false), arm = Math.min(W, H) * .4, hand = (X, Y, lost) => ({ id: 1, lost, hs: 90, l: Array.from({ length: 21 }, (_, i) => ({ x: X, y: i === 8 ? Y : Y + arm, z: 0 })) }), pen = p => { let best = null; for (let y = 0; y < H - arm + 1; y += 2) { const q = g.harvestPen(hand(p.x, y), g.harvestPlace()); if (!best || Math.abs(q.y - p.y) < best.d) best = { d: Math.abs(q.y - p.y), y }; } return best; };
    step(1, [hand(5, 5)]); let k = 0; while (Q.phase !== 'oyna' && k++ < 900) step(1, [hand(5, 5)]); const F = field(n); put(F); Q.arm = arm; const a = row * n + 2, b = a + 1, A = pen(g.harvestAt(a)), B = pen(g.harvestAt(b)); assert.ok(A.d < 4, `${W} ${row} erişim ${A.d}`);
    step(40, [hand(g.harvestAt(a).x, A.y, true)]); assert.equal(Q.pick, -1, 'kayıp el'); step(12, [hand(g.harvestAt(a).x, A.y)]); assert.equal(Q.pick, -1, 'erken'); step(16, [hand(g.harvestAt(a).x, A.y)]); assert.equal(Q.pick, a, `${W} ${row}`); step(1, [hand(g.harvestAt(b).x, B.y)]); assert.equal(Q.pick, -1); assert.ok(['değiş', 'geri'].includes(Q.phase)); rest;
  }
});
test('bahçe hasadı: her ekranda kasa, robot ve yazı sığar', () => { const was = [globalThis.innerWidth, globalThis.innerHeight]; try { for (const [W, H] of [[1280, 720], [1920, 1080], [768, 1024], [1024, 768], [390, 844], [360, 640], [640, 960], [720, 1280], [667, 375], [844, 390]]) { globalThis.innerWidth = W; globalThis.innerHeight = H; for (const mode of Object.keys(HARVEST)) for (const touch of [true, false]) { const P = farmer(mode, W, H, touch).g.harvestPlace(), U = Math.min(W, H); assert.ok(P.x >= 0 && P.y >= 0 && P.x + P.s <= W && P.y + P.s <= H, `${W}x${H} kasa`); if (P.tall) assert.ok(P.y + P.s < H - U * .15, 'kayıt düğmesi'); else { assert.ok(P.x + P.s < W * .83); if (!touch) assert.ok(P.y + P.s < H * .87, 'kamerada kayıt düğmesi'); } assert.ok(P.c >= Math.min(44, U * .11), `${W}x${H} kare ${P.c | 0}`); assert.ok(P.bot.y - P.bot.z / 2 > U * .09 && P.bot.x - P.bot.z / 2 > -U * .02, `${W}x${H} robot`); } } } finally { [globalThis.innerWidth, globalThis.innerHeight] = was; } });

const cubist = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('cubes', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1, hs) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, touch ? t.hands(g, 1 / 60) : hs || []); }; g.wait = 0; g.met = true; step(2); const put = rows => { g.cubes_.cells = rows.flatMap((r, y) => r.map((v, x) => ({ id: 100 + y * 4 + x, v, x, y, fx: x, fy: y, m: 1, age: 1, pop: 1 }))).filter(c => c.v); }; return { g, t, Q: g.cubes_, step, put, key: k => { t.key(k, true, g); step(2); t.key(k, false, g); step(14); } }; };
const iced = (rows, dir, ten) => { const r = slideCubes(rows.flatMap((q, y) => q.map((v, x) => ({ v, x, y }))).filter(c => c.v), CUBE_DIRS[dir], ten), out = Array.from({ length: 4 }, () => [0, 0, 0, 0]); for (const { c, x, y } of r.keep) out[y][x] = r.made.find(m => m.c === c)?.v || c.v; return { out, ...r }; };
test('buz küpleri: aynı sayılar birleşir, bir küp bir kaydırmada bir kez birleşir, kayılan yöndeki çift önce birleşir', () => {
  const Z = [0, 0, 0, 0]; assert.deepEqual(iced([[2, 2, 2, 2], Z, Z, Z], 'sağ').out[0], [0, 0, 4, 4]); assert.deepEqual(iced([[2, 2, 2, 0], Z, Z, Z], 'sağ').out[0], [0, 0, 2, 4]); assert.deepEqual(iced([[2, 2, 4, 0], Z, Z, Z], 'sol').out[0], [4, 4, 0, 0]); assert.deepEqual(iced([[4, 0, 0, 0], [0, 0, 0, 0], [4, 0, 0, 0], [8, 0, 0, 0]], 'aşağı').out.map(r => r[0]), [0, 0, 8, 8]); assert.equal(iced([[2, 4, 8, 16], Z, Z, Z], 'yukarı').moved, false);
});
test('buz küpleri: onlukta toplamı on olan iki küp eriyip gider, yerleri boşalır', () => {
  const Z = [0, 0, 0, 0], a = iced([[7, 3, 5, 5], Z, Z, Z], 'sol', true); assert.deepEqual(a.out[0], [0, 0, 0, 0]); assert.equal(a.made.length, 2); assert.equal(a.gone.length, 4); const b = iced([[1, 7, 3, 2], Z, Z, Z], 'sol', true); assert.deepEqual(b.out[0], [1, 2, 0, 0]); assert.deepEqual(iced([[4, 4, 0, 6], Z, Z, Z], 'sağ', true).out[0], [0, 0, 0, 4]);
});
test('buz küpleri: parmak kaydırınca ve oka basınca küpler gider, basılı parmak ikinci kez kaydırmaz', () => {
  for (const [W, H] of [[1280, 720], [390, 844]]) { const { g, t, Q, step, put, key } = cubist('klasik', W, H); put([[2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]); t.press(1, W / 2, H / 2); t.move(1, W / 2 + 90, H / 2 + 12); step(14); assert.equal(Q.moves, 1); assert.ok(Q.cells.some(c => c.id === 100 && c.x === 3)); t.move(1, W / 2 + 200, H / 2 + 20); step(14); assert.equal(Q.moves, 1); t.release(1); step(3); t.press(2, W / 2, H / 2); t.move(2, W / 2, H / 2 + 90); t.release(2); step(14); assert.equal(Q.moves, 2, 'bir kareden kısa kaydırma'); put([[0, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]); key('ArrowLeft'); assert.equal(Q.moves, 3); t.press(3, 100, 300); step(2); t.release(3); step(5); assert.equal(Q.moves, 3, 'dokunuş kaydırmaz'); assert.equal(g.cubes_, Q); }
});
test('buz küpleri: kamerada parmak halkadan çıkınca bir kez kayar, ortaya dönünce yeniden; kaybolan el sayılmaz', () => {
  const { g, Q, step, put } = cubist('klasik', 1280, 720, false), P = g.cubesPlace().pad, h = { l: Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 })), hs: 90 }, at = (x, y, n = 12) => { h.l = h.l.map(() => ({ x: P.x + x * P.r, y: P.y + y * P.r, z: 0 })); step(n, [h]); }, one = () => put([[0, 0, 0, 0], [0, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
  one(); at(2, 0); assert.equal(Q.moves, 0, 'ortaya uğramadan kaymaz'); at(0, 0); at(1.4, .2); assert.equal(Q.moves, 1); at(1.8, 0); at(.8, 0); at(-.3, 1.5, 1); assert.equal(Q.moves, 1); at(.1, 0); one(); at(0, -1.4); assert.equal(Q.moves, 2); assert.deepEqual(Q.dir, [0, -1]); at(0, 0); one(); h.lost = true; at(1.6, 0); assert.equal(Q.moves, 2); assert.ok(P.y + P.r <= 720 - 720 * .4);
});
test('buz küpleri: yer kalmayınca robot küçük küpleri kırar; kolayda can gitmez, klasikte gider ve üçüncüde oyun biter', () => {
  const dead = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 64]], full = [[0, 2, 4, 8], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 64]];
  for (const mode of ['kolay', 'klasik']) { const { g, Q, step, put, key } = cubist(mode); let guard = 0; while (Q.phase !== 'kir' && guard++ < 60) { put(mode === 'kolay' ? full.map(r => r.map(v => v * 4)) : full.map(r => r.map(v => v * 8))); key('ArrowLeft'); } assert.equal(Q.phase, 'kir'); assert.equal(Q.cells.length, 16); step(60); assert.equal(Q.cells.length, 13); step(60); assert.equal(Q.phase, 'oyna'); if (mode === 'klasik') { assert.equal(g.lives, 2); for (let i = 0; i < 400 && !g.over; i++) { if (Q.phase === 'oyna') put(full.map(r => r.map(v => v * 8))); key('ArrowLeft'); } assert.ok(g.over); assert.equal(g.lives, 0); } } assert.ok(cubesStuck(dead.flatMap((r, y) => r.map((v, x) => ({ v, x, y }))))); assert.ok(!cubesStuck(dead.flatMap((r, y) => r.map((v, x) => ({ v: 5, x, y }))), true));
});
// Yapay oyuncu: önce aşağı ve sağa, birleşme çoksa ona kaydırır.
const slides = (mode, luck = 0) => { const { g, Q, step } = cubist(mode); let n = 0; while (!g.over && n++ < 6000) { if (Q.phase === 'oyna' && !Q.end) { const ten = CUBES[mode].ten, o = Object.keys(CUBE_DIRS).map(d => { const r = slideCubes(Q.cells, CUBE_DIRS[d], ten); return { d, s: r.moved ? r.made.length * 3 + (16 - r.keep.length) + { aşağı: 1.6, sağ: 1.2, sol: .4, yukarı: -3 }[d] : -99 }; }).filter(c => c.s > -99).sort((a, b) => b.s - a.s); g.cubesGo(Math.random() < luck ? o[Math.floor(Math.random() * o.length)].d : o[0].d); } step(10); } return { score: g.score, end: !!Q.end, over: g.over, top: Q.top, moves: Q.moves, stars: g.stars }; };
test('buz küpleri: kolay sürüm rastgele kaydıranla bile biter, onluk dikkatli oyuncuyla biter', () => {
  for (const n of [1, 2, 3, 4, 5]) { const a = tohumla(n, () => slides('kolay', 1)); assert.ok(a.end && a.over, `${n} ${JSON.stringify(a)}`); assert.ok(a.score >= a.stars[2], `${n} ${JSON.stringify(a)}`); const c = tohumla(n, () => slides('klasik')); assert.ok(c.over, `${n} ${JSON.stringify(c)}`); }
  const ends = Array.from({ length: 30 }, (_, n) => tohumla(n, () => slides('onluk', .3).end)).filter(Boolean).length; assert.ok(ends >= 10, `onluk 30 oyunun ${ends} tanesinde bitti`);
});
test('buz küpleri: her sürümde her ekranda çizilir, on söz on dilde ayrıdır', async () => {
  for (const [W, H] of [[1280, 720], [667, 375], [390, 844], [768, 1024]]) for (const mode of Object.keys(CUBES)) for (const touch of [true, false]) { const { g, Q, step } = cubist(mode, W, H, touch); const P = g.cubesPlace(); assert.ok(g.cubesWord()); Q.phase = 'kir'; assert.ok(g.cubesWord()); assert.ok(P.by + P.s / 2 < H && P.pad.y - P.pad.r > P.text.y, `${W}x${H}`); assert.equal(g.turned(H, W, { touch, mode }).cubes_, Q); step(3); }
  for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const m = await import(`../src/i18n/diller/${l}.js`), w = Object.values(m).flatMap(v => [v, ...Object.values(v || {})]).find(v => v?.cubesWords)?.cubesWords; assert.equal(new Set(w).size, 10, l); for (const i of [8, 9]) assert.ok(w[i].includes('{a}') && w[i].includes('{b}'), l); }
});

const convoy = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('snake', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, touch ? t.hands(g, 1 / 60) : []); }, near = () => { const S = g.snake_; return g.snakeSpots().sort((a, b) => Math.hypot(a.x - S.head.x, a.y - S.head.y) - Math.hypot(b.x - S.head.x, b.y - S.head.y))[0]; }; g.wait = 0; g.met = true; step(3); return { g, t, S: g.snake_, step, near }; };
test('robot konvoyu: sakin sürüm her ekranda sonuna kadar oynanır, can gitmez', () => {
  for (const [W, H] of [[1280, 720], [640, 1280], [720, 960]]) { const { g, t, S, step, near } = convoy('sakin', W, H); for (let i = 0; i < 9000 && !S.end; i++) { const p = near(); t.move(9, p.x, p.y, true); step(); } assert.ok(S.end, `${W}x${H} ${S.got}`); assert.equal(S.cars.length, CONVOY.sakin.goal); step(200); assert.ok(g.over); assert.ok(g.score >= g.stars[2]); }
});
test('robot konvoyu: konvoy başın izinden aralıklı gider', () => {
  const { g, t, S, step } = convoy('sakin'); S.food = []; S.cars = [0, 1, 2, 3, 4, 5]; for (let i = 0; i < 500; i++) { t.move(9, 640 + Math.cos(i / 60) * 330, 440 + Math.sin(i / 30) * 120, true); step(); }
  const c = [S.head, ...g.snakeCars()], r = g.snakePlace().r; assert.equal(c.length, 7); for (let i = 1; i < 7; i++) { const d = Math.hypot(c[i].x - c[i - 1].x, c[i].y - c[i - 1].y); assert.ok(d > r * 1.3 && d < r * 2.8, `${i} ${d / r}`); }
});
test('robot konvoyu: duvara çarpınca can gider, konvoyun yarısı kalır, robot ortadan yeniden başlar', () => {
  const { g, S, t, step } = convoy('klasik'); S.food = []; S.cars = [0, 1, 2, 3, 4, 5, 6]; t.key('ArrowRight', true, g); step(400); t.key('ArrowRight', false, g); assert.equal(g.lives, 2); assert.equal(S.why, 3); assert.equal(S.cars.length, 4); const h = g.snakeAt({ u: .5, v: .5 }); 
  const o = convoy('klasik'); o.S.food = []; o.t.key('ArrowLeft', true, o.g); o.step(5); o.t.key('ArrowLeft', false, o.g); while (o.g.lives === 3) o.step(); o.step(80); assert.equal(o.S.go, false); assert.ok(Math.hypot(o.S.head.x - h.x, o.S.head.y - h.y) < 2); o.step(200); assert.equal(o.g.lives, 2);
  const q = convoy('sakin'); q.S.food = []; q.t.key('ArrowRight', true, q.g); q.step(600); assert.ok(!q.g.over && q.S.phase === 'yuru'); const P = q.g.snakePlace(); assert.ok(q.S.head.x <= P.x + P.w);
});
test('robot konvoyu: kendi kuyruğuna çarpmak klasikte can götürür, sakinde götürmez', () => {
  for (const mode of ['klasik', 'sakin']) { const { g, t, S, step } = convoy(mode); S.food = []; S.cars = Array.from({ length: 16 }, (_, i) => i % 8); t.press(1, S.head.x + 300, S.head.y); step(260 / (mode === 'klasik' ? 2 : 1)); for (let i = 0; i < 200 && S.phase === 'yuru'; i++) { t.move(1, S.head.x + Math.cos(S.ang + 1.4) * 200, S.head.y + Math.sin(S.ang + 1.4) * 200); step(); } if (mode === 'klasik') { assert.equal(S.why, 4); assert.equal(g.lives, 2); } else assert.equal(S.phase, 'yuru'); }
});
test('robot konvoyu: kamerada el kaybolunca robot durur, duvara gitmez; el dönünce yürür', () => {
  const { g, S } = convoy('klasik', 1280, 720, false), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 })), c: { x: 0, y: 0 } }, go = (n, on, lost) => { for (let i = 0; i < n; i++) { h.l.forEach(p => { p.x = 1200; p.y = 300; }); h.p = h.l; h.pc = h.c; h.lost = lost; g.update(1 / 60, on ? [h] : []); } }; S.food = [];
  go(60, true); const x = S.head.x; assert.ok(x > 700); go(60, false); const stop = S.head.x; go(300, false); assert.ok(Math.abs(S.head.x - stop) < 2); assert.equal(g.lives, 3); go(300, true, true); assert.ok(Math.abs(S.head.x - stop) < 3); go(60, true); assert.ok(S.head.x > stop + 60);
});
test('robot konvoyu: parmak alanın dışında kalsa da robot duvara sürülmez', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) for (const [u, v] of [[.5, 0], [0, .5], [1, .5], [.99, .01]]) { const { g, t, S, step } = convoy('klasik', W, H); S.food = []; t.press(1, W * u, H * v); step(1200); assert.equal(g.lives, 3, `${W} ${u} ${v}`); }
});
test('robot konvoyu: kutular robotların üstüne gelmez, önce yumuşaktır, sonra can götürür', () => {
  for (let k = 0; k < 12; k++) { const { g, S } = convoy('engelli', ...[[1280, 720], [640, 1280]][k % 2]); for (let i = 0; i < 7; i++) { g.snakeCrates(); const P = g.snakePlace(); assert.equal(S.crates.length, CRATES[S.map].length); for (const c of S.crates) { const q = g.snakeAt(c, P); assert.ok(q.x - P.box > P.x && q.y - P.box / 2 > P.y && q.y + P.box / 2 < P.y + P.h); for (const f of g.snakeSpots()) assert.ok(Math.hypot(f.x - q.x, f.y - q.y) > P.box, 'robot kutuda'); } } }
  const { g, S, t, step } = convoy('engelli'); g.snakeCrates(); S.food = []; const q = g.snakeAt(S.crates[0]); S.head = { x: q.x + 90, y: q.y }; S.trail = [{ ...S.head }]; t.key('ArrowLeft', true, g); step(30); assert.equal(g.lives, 3); assert.equal(S.phase, 'yuru');
  t.key('ArrowLeft', false, g); S.head = { x: q.x + 200, y: q.y }; S.trail = [{ ...S.head }]; S.crates[0].age = 3; S.ang = Math.PI; t.key('ArrowLeft', true, g); step(80); assert.equal(S.why, 5); assert.equal(g.lives, 2);
});
test('robot konvoyu: kamerada toplanacaklar parmağın eriştiği yerdedir, yıldız üç puan verir', () => {
  for (const [W, H] of [[1280, 720], [1280, 590], [640, 1280], [720, 960]]) for (let k = 0; k < 30; k++) { const { g } = convoy('klasik', W, H, false), P = g.snakePlace(); assert.equal(g.snakeSpots().length, 2); for (const p of g.snakeSpots()) assert.ok(p.y < H - g.U * .42 && p.y > P.y && p.x > P.x && p.x < P.x + P.w, `${W}x${H}`); }
  const { g, S, t, step } = convoy('klasik'); S.food = []; const p = { x: S.head.x + 120, y: S.head.y }, P = g.snakePlace(); S.star = { u: (p.x - P.x) / P.w, v: (p.y - P.y) / P.h, left: 9 }; t.key('ArrowRight', true, g); step(60); assert.equal(S.star, null); assert.equal(g.score, 3);
});
test('robot konvoyu: her sürümde her ekranda çizilir, dokuz söz on dilde ayrıdır', async () => {
  const find = o => o?.snakeWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) assert.equal(new Set(find({ ...(await import(`../src/i18n/diller/${l}.js`)) }).snakeWords).size, 9, l);
  for (const mode of Object.keys(CONVOY)) for (const [W, H] of [[1280, 720], [1280, 590], [640, 1280], [720, 960]]) for (const touch of [true, false]) { const g = new Game('snake', W, H, null, { touch, mode }), P = g.snakePlace(); g.wait = 0; g.met = true; g.update(1 / 60, []); assert.ok(g.snake_); g.snakeWord(); assert.ok(P.y + P.h <= H && P.h > g.U * .5); assert.ok(P.text.y + P.text.z * 1.3 < P.y, `${W}x${H}`); }
});
test('robot konvoyu: üç boyutlu sahnede parmağın yeri, alandaki aynı yere düşer', async () => {
  const { Winter } = await import('../src/engine/snake3d.js'), { PerspectiveCamera } = await import('three');
  for (const [W, H] of [[1280, 720], [667, 375], [568, 320], [390, 844], [360, 640], [768, 1024]]) for (const touch of [{}, null]) {
    const g = new Game('snake', W, H, null, { mode: 'klasik' }), at = `${W}x${H} ${touch ? 'dokunma' : 'kamera'}`; g.touch = touch; const P = g.snakePlace(), s = Object.assign(Object.create(Winter.prototype), { P, W, H, w: P.w / P.r, d: P.h / P.r, cam: new PerspectiveCamera() }); s.frame(W, H, touch);
    for (const x of [-99, 0, 99]) { s.place(x); for (const u of [.1, .5, .9]) for (const v of [.05, .5, .95]) { const o = { x: P.x + u * P.w, y: P.y + v * P.h }, b = s.aim(s.see(o, 0)); assert.ok(Math.hypot(b.x - o.x, b.y - o.y) < 1, `${at} ${JSON.stringify([o, b])}`); } }
    // Kamera robotu izleyince alanın her yeri ekranda kalır, uzak kenar yazının altındadır.
    for (const u of [.04, .5, .96]) for (const v of [.02, .5, .98]) { const q = s.seeFrom({ x: P.x + u * P.w, y: P.y + v * P.h }); assert.ok(q.x > 0 && q.x < W && q.y > P.text.y && q.y < H, `${at} ${u} ${v} ${JSON.stringify(q)}`); }
  }
});
test('robot konvoyu: sahne açıkken robot parmağın gösterdiği yere gider', () => {
  const g = new Game('snake', 1280, 720, null, { mode: 'sakin' }), k = .5; g.touch = {}; g.view = { scene: { near: 1, build() {}, see: o => ({ x: o.x * k, y: o.y * k }), seeFrom: o => ({ x: o.x * k + 200, y: o.y * k + 100 }), aim: o => ({ x: o.x / k, y: o.y / k }) } };
  const p = { x: 500 * k, y: 400 * k, z: 0 }, h = { id: 1, hs: 90, l: Array(21).fill(p), p: Array(21).fill(p), c: p, pc: p }; for (let i = 0; i < 400 && !g.snake_; i++) g.update(1 / 60, [h]); const S = g.snake_; S.food.forEach(f => { f.u = .95; f.v = .9; }); for (let i = 0; i < 300; i++) g.update(1 / 60, [h]); assert.ok(Math.hypot(S.head.x - 500, S.head.y - 400) < g.snakePlace().r * 2, JSON.stringify(S.head));
  const f = g.snakeAt(S.food[0]), q = g.snakeSpots()[0]; assert.ok(Math.abs(q.x - f.x * k) < .01 && Math.abs(q.y - f.y * k) < .01);

});
// ---- Kuş uçuşu
const skyRaw = (() => { const b = readFileSync(new URL('../public/ucus/arazi.bin', import.meta.url)); return new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); })();
const fly = (kind, W = 1280, H = 720, touch = true, mode = 'gorev') => { const g = new Game('flight', W, H, null, { touch, kind, mode }), t = new Touch(), land = new Land(skyRaw, BIRDS[kind].amp, BIRDS[kind].sea); g.view = { scene: { world: () => land } }; g.wait = 0; g.flightEnter(); const Q = g.flight_, hand = (x, y) => { const p = { x: W * (.5 + x * (H > W ? .3 : .22)), y: H * (.52 + y * .23) }; return { l: Array.from({ length: 21 }, () => ({ ...p })), c: p, hs: 90 }; }; return { g, t, Q, land, hand, step: (n, h) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, h ? [h] : touch ? t.hands(g, 1 / 60) : []); } }; };
test('kuş uçuşu: el aşağı inince süzülüp hızlanır, yana gidince döner, kalkınca yükselir', () => {
  for (const kind of Object.keys(BIRDS)) for (const [W, H] of [[1280, 720], [640, 1280]]) for (const touch of [true, false]) {
    const sky = (x, y, n = 50) => { const f = fly(kind, W, H, touch, 'serbest'); f.Q.y += 120; const a = f.Q.a, y0 = f.Q.y, v = f.Q.v; f.step(n, f.hand(x, y)); return { turn: f.Q.a - a, up: f.Q.y - y0, v: f.Q.v - v, fold: f.Q.fold, bank: f.Q.bank }; };
    const flat = sky(0, 0), dive = sky(0, 1), right = sky(1, .5), left = sky(-1, .5), up = fly(kind, W, H, touch, 'serbest'); assert.ok(Math.abs(flat.turn) < .01 && Math.abs(flat.up) < 8, kind);
    assert.ok(dive.up < -7 && dive.v > 3 && dive.fold > .4, `${kind} dalış ${JSON.stringify(dive)}`); assert.ok(right.turn > .25 && right.bank > .5 && right.up < -3 && left.turn < -.25 && left.up < -3, kind + ' süzülürken dönüş');
    const y = up.Q.y; up.step(60, up.hand(0, -1)); assert.ok(up.Q.y > y + 5 && up.Q.flap > .5, kind + ' yükselme');
  }
});
test('kuş uçuşu: yere, suya ve dağa girmez; el yokken düz uçar', () => {
  for (const kind of Object.keys(BIRDS)) for (let k = 0; k < 4; k++) { const f = fly(kind, 1280, 720, true, 'serbest'); for (let s = 0; s < 60; s++) { f.step(60, f.hand(Math.random() * 2 - 1, s % 4 ? 1 : Math.random() * 2 - 1)); assert.ok(f.Q.y >= f.land.top(f.Q.x, f.Q.z) + 1.4 && Number.isFinite(f.Q.x + f.Q.z + f.Q.v), kind); assert.ok(f.Q.cam.y > f.land.top(f.Q.cam.x, f.Q.cam.z) + .5, kind + ' kamera yerin altında'); } }
  const f = fly('kartal', 1280, 720, true, 'serbest'); f.step(60, f.hand(1, 1)); f.g.wait = 0; for (let i = 0; i < 200; i++) f.g.update(1 / 60, []); const a = f.Q.a; for (let i = 0; i < 60; i++) f.g.update(1 / 60, []); assert.ok(Math.abs(f.Q.a - a) < .02);
});
test('kuş uçuşu: ok tuşları ve tutulan parmak uçurur, parmak kalkınca kuş düzelir', () => {
  const f = fly('kartal', 1280, 720, true, 'serbest'); f.t.key('ArrowRight', true, f.g); f.step(60); assert.ok(f.Q.bank > .5); f.t.key('ArrowRight', false, f.g); f.step(120); assert.ok(Math.abs(f.Q.bank) < .05); f.t.key('ArrowDown', true, f.g); const y = f.Q.y; f.step(60); assert.ok(f.Q.y < y - 8);
  const q = fly('marti', 390, 844, true, 'serbest'); q.t.press(1, 60, 440); q.step(60); assert.ok(q.Q.bank < -.5); q.t.release(1); q.step(150); assert.ok(Math.abs(q.Q.bank) < .05, 'parmak kalkınca');
});
test('kuş uçuşu: her kuşun işaretleri uçarak alınır, yıldızlara yetişilir', () => {
  const clamp = v => Math.min(1, Math.max(-1, v)), push = v => Math.sign(v) * (Math.abs(v) * .9 + .1);
  for (const kind of Object.keys(BIRDS)) for (const [W, H] of [[1280, 720], [640, 1280]]) { const scores = []; for (let k = 0; k < 7; k++) { const f = fly(kind, W, H, false); let h = null; for (let i = 0; i < 95 * 60 && !f.g.over; i++) { if (i % 6 === 0) { const Q = f.Q, o = Q.targets[0], dx = o.x - Q.x, dz = o.z - Q.z, a = Math.atan2(dx, -dz) - Q.a, e = Math.atan2(Math.sin(a), Math.cos(a)), y = BIRDS[kind].job === 'hava' && !o.prey ? o.ground + 60 : o.y; h = f.hand(push(clamp(e * 1.6)), push(clamp(-Math.atan2(y - Q.y, Math.max(5, Math.hypot(dx, dz))) * 1.6))); } f.step(1, h); assert.ok(f.Q.targets.length >= 2); if (BIRDS[kind].job === 'balik') for (const o of f.Q.targets) assert.ok(Number.isFinite(o.y)); } assert.ok(f.g.over); scores.push(f.g.score); }
    scores.sort((a, b) => a - b); assert.ok(scores[3] >= 8 && scores[6] <= 40, `${kind} ${W}x${H}: ${scores}`); }
});
test('kuş uçuşu: el yerinde kalıp yana yatınca da döner, cevap yarım saniyeden kısadır', () => {
  const lean = (f, deg, x = 0) => { const h = f.hand(x, 0), a = deg * Math.PI / 180, l = h.l.map(p => ({ ...p })); l[0] = { x: h.c.x - Math.sin(a) * 60, y: h.c.y + Math.cos(a) * 60 }; l[9] = { x: h.c.x + Math.sin(a) * 60, y: h.c.y - Math.cos(a) * 60 }; return { ...h, l }; };
  for (const [W, H] of [[1280, 720], [640, 1280]]) for (const s of [1, -1]) { const f = fly('kartal', W, H, false, 'serbest'), a = f.Q.a; f.step(24, lean(f, 40 * s)); assert.ok(f.Q.bank * s > .6, 'yatış ' + f.Q.bank); f.step(36, lean(f, 40 * s)); assert.ok((f.Q.a - a) * s > .6, 'dönüş'); }
  const g = fly('kartal', 1280, 720, false, 'serbest'), b = g.Q.a; g.step(60, lean(g, 8)); assert.ok(Math.abs(g.Q.a - b) < .01, 'azıcık eğik el düz uçar'); const q = fly('marti', 1280, 720, false, 'serbest'), w = q.g.flightWish([lean(q, 180)]); assert.ok(w.y > .7, 'parmaklar yere bakınca dalar');
  // El kameradan çıkınca dönüş bir anda kesilmez, ama sürüp de gitmez.
  const c = fly('kartal', 1280, 720, false, 'serbest'); c.step(30, c.hand(1, 0)); const e = c.Q.a; c.g.wait = 0; for (let i = 0; i < 20; i++) c.g.update(1 / 60, []); assert.ok(c.Q.a > e + .3); for (let i = 0; i < 120; i++) c.g.update(1 / 60, []); assert.ok(Math.abs(c.Q.bank) < .05);
});
test('kuş uçuşu: av kaçar, yerinden çıkmaz, kovalayan yakalar, bırakan bir şey yitirmez', () => {
  for (const kind of Object.keys(BIRDS)) { let got = 0, all = 0; for (let k = 0; k < 6; k++) { const f = fly(kind, 1280, 720, false), clamp = v => Math.min(1, Math.max(-1, v)), push = v => Math.sign(v) * (Math.abs(v) * .9 + .1); let h = null; for (let i = 0; i < 80 * 60 && !f.g.over; i++) { const Q = f.Q, o = Q.targets[0]; if (i % 6 === 0) { const dx = o.x - Q.x, dz = o.z - Q.z, a = Math.atan2(dx, -dz) - Q.a, y = BIRDS[kind].job === 'hava' && !o.prey ? o.ground + 60 : o.y; h = f.hand(push(clamp(Math.atan2(Math.sin(a), Math.cos(a)) * 1.6)), push(clamp(-Math.atan2(y - Q.y, Math.max(5, Math.hypot(dx, dz))) * 1.6))); } const was = f.g.score; f.step(1, h);
    if (o.prey && o.run) { const g = f.land.at(o.x, o.z); if (o.prey.on === 'yer') assert.ok(g > -1.5, kind + ' av suda ' + g); if (o.prey.on === 'su') assert.ok(g < 1, kind + ' av karada ' + g); assert.ok(o.run < 16.5 && Number.isFinite(o.x + o.y + o.z)); } if (o.prey && o.done) { all++; if (o.caught) { got++; assert.equal(f.g.score, was + 3); } else assert.equal(f.g.score, was); } } } assert.ok(got >= 4 && got >= all * .6, `${kind}: ${got}/${all}`); }
});
test('kuş uçuşu: kamera görüntüsü sol altta, ekranın içinde ve kamerayla aynı orandadır', () => {
  for (const [W, H] of [[390, 844], [844, 390], [768, 1024], [1920, 1080]]) { const M = fly('kartal', W, H, false).g.flightMirrorAt(), U = Math.min(W, H); assert.ok(M.x > 0 && M.y > H * .3 && M.x + M.w < W * .42 && M.y + M.h < H, `${W}x${H}`); assert.ok(Math.abs(M.w / M.h - W / H) < .01 && M.w * M.h > Math.PI * (U * .115) ** 2 * 1.8); }
});
test('kuş uçuşu: işaretin yeri ekranda doğru yerdedir, sürü en çok sekiz leylektir, ekran dönünce sürer', () => {
  const c = { x: 0, y: 0, z: 0, a: 0, p: 0, r: 0, fov: 60 }, m = project(800, 600, c, 0, 0, -10); assert.ok(Math.abs(m.x - 400) < .01 && Math.abs(m.y - 300) < .01 && Math.abs(m.d - 10) < .01); assert.ok(project(800, 600, c, 2, 1, -10).x > 400 && project(800, 600, c, 2, 1, -10).y < 300 && project(800, 600, c, 0, 0, 10).d < 0);
  const f = fly('leylek'); for (let i = 0; i < 12; i++) { const o = f.Q.targets[0]; f.g.flightGot(o); } assert.equal(f.Q.flock.length, 8); f.step(200); for (const b of f.Q.flock) assert.ok(Math.hypot(b.x - f.Q.x, b.z - f.Q.z) < 40);
  const g = f.g.turned(640, 1280, {}); assert.equal(g.flight_, f.Q); assert.equal(g.kind.id, 'leylek');
});
// ---- Telli Hayvanlar
const zoo = (mode, o = {}) => {
  const heard = [], sound = { wire: (k, m, v) => heard.push([k, m, v]), fx() {} }, g = new Game('crawl', o.W || 1280, o.H || 720, sound, { mode, touch: o.touch }), t = new Touch(), step = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); };
  const drag = (a, b, n = 12) => { t.press(1, ...a); step(); for (let i = 1; i <= n; i++) { t.move(1, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); step(); } t.release(1); step(2); }; return { g, t, step, drag, heard };
};
const handIn = (pose, x, y, s = 200) => { const l = handAt(pose, x, y, s); return { l, hs: Math.hypot(l[0].x - l[9].x, l[0].y - l[9].y) }; };
const awake = s => s.g.crawl_.list.filter(a => !a.gone);
test('telli hayvanlar: uzun hayvan kalın, kısa hayvan ince ses verir; ezgilerin bütün notaları sırada var', () => {
  assert.equal(pitchOf(0), CRAWL_NOTES.at(-1)); assert.equal(pitchOf(9), CRAWL_NOTES[0]); for (let r = .2; r < 1.2; r += .05) assert.ok(pitchOf(r) >= pitchOf(r + .05)); assert.equal(LONG_ONES.length, ROW.length); assert.equal(new Set(LONG_ONES.map(b => b.wire)).size, 8);
  for (const m of GAMES.find(g => g.id === 'crawl').modes) if (m.song) for (const n of SONGS[m.song].notes) assert.ok(n.m == null || ROW.includes(n.m), m.id);
  for (const l of LANGS) { const [a, b] = texts(l).play.crawlNames; assert.equal(a.length, 8, l); assert.equal(b.length, 8, l); }
});
test('telli hayvanlar: iki el çimdikleyip açılınca hayvan gerilir, bırakınca kalır, parmakla çalınır', () => {
  const s = zoo('serbest'), { g, heard } = s, A = { l: [], hs: 0 }, B = { l: [], hs: 0 }, go = (pa, xa, pb, xb, y = 620) => { Object.assign(A, handIn(pa, xa, y)); Object.assign(B, handIn(pb, xb, y)); g.update(1 / 30, [A, B]); };
  for (let i = 0; i < 5; i++) go('open', 560, 'open', 800); assert.equal(awake(s).length, 1); for (let i = 0; i < 8; i++) go('pinch', 560, 'pinch', 800); assert.equal(awake(s).length, 2); for (let i = 0; i < 20; i++) go('pinch', 560 - i * 12, 'pinch', 800 + i * 12);
  const a = g.crawl_.list[1]; assert.ok(a.heldp && a.heldq); assert.ok(heard.length > 2, 'gerilirken duyulmalı'); for (let i = 0; i < 4; i++) go('open', 320, 'open', 1040); assert.ok(!a.heldp && !a.heldq && !a.gone); const long = a.m, [p, q] = g.crawlEnds(a); assert.ok(q.x - p.x > 500);
  // El kalkar, sonra bir parmak gövdenin üstünden geçer.
  for (let i = 0; i < 40; i++) g.update(1 / 30, []); const n = heard.length, C = handIn('point', 640, 900), dy = (p.y + q.y) / 2 - C.l[8].y; const at = y => { Object.assign(C, handIn('point', 640, 900 + dy + y)); g.update(1 / 30, [C]); }; for (let i = 0; i < 9; i++) at(-120 + i); const m = heard.length; at(110); assert.ok(heard.length > m); assert.ok(heard.slice(n).some(h => h[1] === long && h[0] === LONG_ONES[1].wire)); assert.ok(Number.isFinite(a.amp) && a.amp > 0);
});
test('telli hayvanlar: kamerasız sürükleyince hayvan gerilir, dokununca çalar, ucundan çekilince nota değişir', () => {
  for (const [W, H] of [[1280, 720], [720, 1280]]) {
    const s = zoo('serbest', { touch: true, W, H }), { g, drag, heard } = s; s.step(); g.wipe(); s.step(150); assert.equal(g.crawl_.list.length, 0); drag([W * .2, H * .6], [W * .8, H * .6]); assert.equal(awake(s).length, 1); const a = awake(s)[0]; assert.equal(a.m, pitchOf(W * .6 / 720) + (LONG_ONES[a.B].shift || 0));
    s.step(8); let n = heard.length; s.t.press(1, W / 2, H * .6); s.step(); s.t.release(1); s.step(8); assert.equal(heard.length, n + 1); assert.equal(awake(s).length, 1, 'dokunuş yeni hayvan açmaz'); n = heard.length; drag([W / 2, H * .5], [W / 2, H * .7], 3); assert.equal(awake(s).length, 1); assert.equal(heard.length, n + 1, 'bir geçiş bir ses');
    const was = a.m; drag([W * .8, H * .6], [W * .45, H * .6]); assert.ok(a.m > was); drag([W * .45, H * .6], [W * .22, H * .6]); assert.ok(a.gone, 'kısalan gider');
    for (let i = 0; i < 12; i++) drag([W * .1, H * (.2 + i * .05)], [W * .6, H * (.2 + i * .05)], 6); assert.ok(awake(s).length <= HERD); const t = g.turned(H, W); assert.equal(t.crawl_, g.crawl_); t.update(1 / 60, []);
  }
});
test('telli hayvanlar: arpta tek süpürüş sekiz sesi sırayla verir, ezgi parlayan hayvanla baştan sona çalınır', () => {
  for (const [W, H] of [[1280, 720], [720, 1280]]) {
    const s = zoo('arp', { touch: true, W, H }); s.step(); const P = s.g.crawlSpots(); assert.equal(P.length, 8); for (const p of P) assert.ok(p.x > 60 && p.x < W - 60 && p.y > 0 && p.y < H); const e = [P[0], P[7]], d = W > H ? [40, 0] : [0, -40]; s.drag([e[0].x - d[0], e[0].y - d[1]], [e[1].x + d[0], e[1].y + d[1]], 40); assert.deepEqual(s.heard.map(h => h[1]), ROW.map((m, i) => m)); assert.equal(s.g.crawl_.list.length, 8);
    const z = zoo('yildiz', { touch: true, W, H }); z.step(); const list = z.g.crawlSong(); z.t.press(1, z.g.crawlSpots()[7].x, z.g.crawlSpots()[7].y); z.step(); z.t.release(1); z.step(8); assert.equal(z.g.crawl_.i, 0, 'yanlış hayvan ilerletmez');
    for (const n of list) { const p = z.g.crawlSpots()[z.g.crawlWant()]; z.t.press(1, p.x, p.y); z.step(); z.t.release(1); z.step(8); assert.equal(z.heard.at(-1)[1], n.m); assert.equal(z.heard.at(-1)[0], 'akustik'); } assert.ok(z.g.crawl_.won); z.step(330); assert.equal(z.g.crawl_.i, 0); assert.ok(!z.g.crawl_.won);
  }
});
// --- Robot koşusu ---
// Yapay oyuncu: güvenli şeride geçer, çitten zıplar, kemerde kayar. by: 'dokun' (kaydırma), 'tuş' ya da 'el' (kamera).
const runBot = (mode, by, { W = 1280, H = 720, secs = 200, idle = false } = {}) => {
  const g = new Game('runner', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), done = new Set(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H / 2 })), c: { x: W / 2, y: H / 2 } }; g.wait = 0; let side = 0, lift = 0, hold = 0;
  const move = (dx, dy) => { if (by === 'tuş') g.runnerDo(dx, dy); else { t.press(1, W / 2, H / 2); t.move(1, W / 2 + dx * W * .2, H / 2 + dy * H * .2); g.update(1 / 600, t.hands(g, 1 / 600)); t.release(1); t.hands(g, 1 / 600); } };
  for (let i = 0; i < secs * 60 && !g.over; i++) {
    const Q = g.runner_, o = !idle && Q?.rows.find(o => !o.done && o.at > Q.d), left = o && (o.at - Q.d) / Q.v;
    if (o && by !== 'el') { if (left < .9 && Q.lane !== o.safe) move(o.safe - Q.lane, 0); if (left < .32 && !done.has(o)) { done.add(o); const w = o.what[Q.lane + 1]; if (w) move(0, w === 'r-çit' ? -1 : 1); } }
    if (o && by === 'el') { if (left < 1.1) side = o.safe; if (left < .42 && !done.has(o)) { done.add(o); const w = o.what[o.safe + 1]; lift = w === 'r-çit' ? -1 : w ? 1 : 0; hold = .4; } }
    if ((hold -= 1 / 60) < 0) lift = 0; h.c.x += (W * (.5 + side * .25) - h.c.x) * .22; h.c.y += (H * (.5 + lift * .21) - h.c.y) * .22; h.l.forEach(q => { q.x = h.c.x; q.y = h.c.y; });
    g.update(1 / 60, by === 'el' ? [h] : t.hands(g, 1 / 60));
  }
  return g;
};
test('robot koşusu: her engel sırası tek hareketle geçilir, ilk üç sıra hareketleri öğretir', () => {
  for (let k = 0; k < 400; k++) { let from = 0; for (let no = 0; no < 12; no++) { const r = runRow(no, from, .75); assert.ok(Math.abs(r.safe - from) <= 1); assert.notEqual(r.what[r.safe + 1], 'r-kule'); assert.equal(r.what.length, 3); if (!no) assert.notEqual(r.safe, from); if (no === 1) assert.ok(r.what.every(w => w === 'r-çit')); if (no === 2) assert.ok(r.what.every(w => w === 'r-kemer')); from = r.safe; } }
});
test('robot koşusu: dikkatli oyuncu dokunarak, tuşla ve elle her sürümü can kaybetmeden bitirir, üç yıldız alır', () => {
  for (const by of ['dokun', 'tuş', 'el']) for (const mode of Object.keys(RUNS)) for (const [W, H] of [[1280, 720], [720, 1280]]) { const g = runBot(mode, by, { W, H, secs: 110 }); assert.ok(g.score >= g.stars[2], `${mode} ${by} ${W} ${g.score}`); if (mode !== 'sakin') assert.equal(g.lives, 3, `${mode} ${by} ${W}`); if (mode === 'klasik') assert.ok(!g.over); else assert.ok(g.over); if (mode === 'bayrak') assert.ok(g.runner_.end && g.runner_.d >= RACE); }
});
test('robot koşusu: hiçbir şey yapmayan oyuncu klasikte üç can kaybeder, sakin sürüm süresi dolana kadar sürer', () => {
  const g = runBot('klasik', 'dokun', { idle: true }); assert.ok(g.over); assert.ok(g.t < 40); assert.ok(g.lives <= 0); const s = runBot('sakin', 'dokun', { idle: true, secs: 59 }); assert.ok(!s.over); assert.ok(runBot('sakin', 'dokun', { idle: true, secs: 70 }).over);
});
test('robot koşusu: kalkan bir çarpmayı karşılar, mıknatıs yandaki pili çeker', () => {
  const at = () => { const g = new Game('runner', 1280, 720, null, { touch: true, mode: 'klasik' }), step = n => { for (let i = 0; i < n; i++) g.update(1 / 60, []); }; g.wait = 0; step(2); g.runner_.rows = []; g.runner_.things = []; g.runner_.made = 1e6; return { g, Q: g.runner_, step }; }, wall = Q => Q.rows.push({ safe: 0, what: ['r-kule', 'r-kule', 'r-kule'], at: Q.d + 2, no: 9, due: 0, done: false });
  { const { g, Q, step } = at(); Q.shield = true; wall(Q); step(60); assert.equal(g.lives, 3); assert.equal(Q.shield, false); step(90); wall(Q); step(60); assert.equal(g.lives, 2); }
  for (const pull of [0, 8]) { const { g, Q, step } = at(); Q.magnet = pull; Q.things.push({ kind: 'pil', lane: 1, x: 1, y: 0, at: Q.d + 5 }); step(90); assert.equal(g.score, pull ? 1 : 0); }
});
test('robot koşusu: kaybolan el şerit değiştirmez, titreyen el zıplatmaz', () => {
  const g = new Game('runner', 1280, 720, null, { mode: 'sakin' }), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: 640, y: 360 })), c: { x: 640, y: 360 } }, go = (n, x, y) => { for (let i = 0; i < n; i++) { h.l = h.l.map(() => ({ x: x + (i % 2 ? 12 : -12), y: y + (i % 3 - 1) * 14 })); h.c = { ...h.l[0] }; g.update(1 / 60, [h]); } }; g.wait = 0;
  go(60, 640, 360); assert.equal(g.runner_.lane, 0); assert.equal(g.runner_.leap, -1); assert.equal(g.runner_.duck, 0); h.lost = true; go(20, 1100, 360); assert.equal(g.runner_.lane, 0); h.lost = false; go(5, 1100, 360); assert.equal(g.runner_.lane, 1); go(20, 200, 360); assert.equal(g.runner_.lane, -1); go(6, 200, 150); assert.ok(g.runner_.leap >= 0);
});
test('robot koşusu: ekran dönünce koşu sürer, on dilde sürüm yazıları var', async () => {
  const g = runBot('bayrak', 'tuş', { secs: 15 }), d = g.runner_.d, t = g.turned(720, 1280, {}); assert.equal(t.runner_.d, d); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.runner), Object.keys(RUNS), l); assert.ok(o.play.runnerFlag && o.play.runnerCalm && o.play.touch.runner && o.games.runner.tips.length > 2, l); }
});
test('robot koşusu: telefonda kısa ya da uzun dokunuş, parmak kalkınca bir kez sayılır', () => {
  for (const mouse of [false, true]) for (const n of [0, 5, 12]) for (const [x, want] of [[100, [-1, 0]], [640, [0, -1]], [1200, [1, 0]]]) {
    const g = new Game('runner', 1280, 720, null, { touch: true, mode: 'klasik' }), t = new Touch(), did = []; g.wait = 0; g.runnerDo = (...a) => did.push(a); const step = k => { while (k--) g.update(1 / 60, t.hands(g, 1 / 60)); }; step(2); t.press(1, x, 400, mouse); step(n); t.release(1); step(3); assert.deepEqual(did, [want], `${mouse} ${n} ${x}`);
  }
});
// --- Pervaneli robot ---
// Yapay oyuncu: sıradaki aralığın ortasının biraz altına inince iter. by: 'dokun', 'tuş' ya da 'el' (kamera).
const flyBot = (mode, by, { W = 1280, H = 720, secs = 60, idle = false } = {}) => {
  const g = new Game('copter', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H / 2 })), c: { x: W / 2, y: H / 2 } }; g.wait = 0; let cool = 0;
  for (let i = 0; i < secs * 60 && !g.over; i++) {
    const Q = g.copter_, o = Q?.gates.find(o => o.at > Q.d - 1), y = o && o.at - Q.d < 5 ? o.y : Math.min(6, Math.max(4, o?.y ?? 5)); cool -= 1 / 60;
    if (Q && !idle && by !== 'el' && cool <= 0 && (!Q.go || Q.y < y - .35 && Q.vy < 1)) { cool = .12; if (by === 'tuş') { t.key(' ', true, g); t.key(' ', false, g); } else t.press(1, W / 2, H / 2); }
    if (by === 'el') { h.c.y += ((.5 - (y - 5) / 15) * H - h.c.y) * .15; h.l.forEach(q => { q.y = h.c.y; }); } g.update(1 / 60, by === 'el' ? [h] : t.hands(g, 1 / 60)); t.release(1);
  }
  return g;
};
test('pervaneli robot: her aralık ekranın içinde kalır, daralır ama robotun sığacağından az olmaz', () => {
  for (const R of Object.values(FLIGHTS)) for (let k = 0; k < 200; k++) { let from = 5; for (let no = 0; no < 60; no++) { const g = newGap(no, from, R); assert.ok(g.gap >= 3); assert.ok(g.y - g.gap / 2 > FLOOR && g.y + g.gap / 2 < TOP); assert.ok(Math.abs(g.y - from) <= R.step + 1e-9); from = g.y; } }
});
test('pervaneli robot: dikkatli oyuncu dokunarak, tuşla ve elle uçar, dik ve yatık ekranda', () => {
  for (const by of ['dokun', 'tuş', 'el']) for (const mode of Object.keys(FLIGHTS)) for (const [W, H] of [[1280, 720], [720, 1280]]) { const g = flyBot(mode, by, { W, H, secs: 62 }); assert.ok(g.score >= g.stars[1], `${mode} ${by} ${W} ${g.score}`); }
});
test('pervaneli robot: hiç dokunulmazsa klasikte canlar biter, sakin sürüm süresi dolana kadar sürer', () => {
  const g = flyBot('klasik', 'dokun', { idle: true }); assert.ok(g.over); assert.ok(g.lives <= 0); const one = flyBot('tek', 'dokun', { idle: true }); assert.ok(one.over && one.t < 12); const s = flyBot('sakin', 'dokun', { idle: true, secs: 70 }); assert.ok(s.over && s.t >= 59.9);
});
test('pervaneli robot: bir dokunuş bir kez iter, basılı tutmak yükseltmez; çarpınca kısa süre korunur', () => {
  const g = new Game('copter', 1280, 720, null, { touch: true, mode: 'klasik' }), t = new Touch(); g.wait = 0; const step = n => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; let n = 0; const push = g.copterPush; g.copterPush = function () { n++; push.call(this); };
  step(5); assert.equal(g.copter_.go, false); t.press(1, 300, 300); step(30); assert.equal(n, 1); t.release(1); step(2); assert.equal(n, 1); t.key('ArrowUp', true, g); t.key('ArrowUp', true, g); assert.equal(n, 2); t.key('ArrowUp', false, g); t.key('ArrowLeft', true, g); assert.equal(n, 2);
  g.copterHit(); assert.equal(g.lives, 2); g.copter_.y = FLOOR; step(2); assert.equal(g.lives, 2);
});
test('pervaneli robot: ekran dönünce uçuş sürer, on dilde sürüm yazıları var', async () => {
  const g = flyBot('klasik', 'tuş', { secs: 12 }), t = g.turned(720, 1280, {}); assert.equal(t.copter_.d, g.copter_.d); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.copter), Object.keys(FLIGHTS), l); assert.ok(o.play.copterOne && o.play.copterCalm); }
});
// --- Pil labirenti ---
// Yapay oyuncu: en yakın pile en kısa yoldan gider, bulutun ondan önce varacağı kareye girmez; bulutlar uyuşukken yakındakini kovalar. slip: yanlış yöne sapma payı.
const hedgeBot = (mode, by, { W = 1280, H = 720, secs = 420, start = 0, slip = 0, rnd = Math.random } = {}) => {
  const g = new Game('hedge', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }; let hits = 0, last = ''; g.wait = 0; g.hedge_ = g.hedgeStart(start); const log = [];
  const spread = (Q, from) => { const d = new Map(from.map(([x, z]) => [x + ',' + z, 0])), q = [...from]; while (q.length) { const [x, z] = q.shift(), k = d.get(x + ',' + z); for (const [a, b] of Hedge.WAYS) { const n = `${x + a},${z + b}`; if (!Q.wall[z + b]?.[x + a] && Q.wall[z + b] && !d.has(n)) { d.set(n, k + 1); q.push([x + a, z + b]); } } } return d; };
  for (let i = 0; i < secs * 60 && !g.over; i++) {
    const Q = g.hedge_; if (!Q.win) { const [a, b] = Q.dir == null || Q.way < .02 ? [0, 0] : Hedge.WAYS[Q.dir], here = `${Q.x},${Q.z},${Q.dir},${Math.floor(Q.t * 6)}`; if (here !== last) { last = here;
      const at = [Q.x + a, Q.z + b], foes = Q.foes.filter(f => !f.gone && f.up <= 0 && f.wait <= 0 || f.up > 0 && f.wait < 1).map(f => [Math.round(g.hedgeAt(f).x), Math.round(g.hedgeAt(f).z)]), risk = spread(Q, foes), mine = new Map([[at.join(), [0, null]]]), q = [at], nap = Q.nap > 1.2; let goal = null; while (q.length && !goal) { const [x, z] = q.shift(), [d, first] = mine.get(x + ',' + z); if (d && (Q.cells.has(x + ',' + z) || nap && risk.get(x + ',' + z) === 0)) { goal = first; break; } Hedge.WAYS.forEach(([a, b], k) => { const n = `${x + a},${z + b}`; if (Q.wall[z + b]?.[x + a] !== false || mine.has(n) || !nap && foes.length && risk.get(n) <= Math.min(5, d + 1) + 1) return; mine.set(n, [d + 1, first ?? k]); q.push([x + a, z + b]); }); }
      if (goal == null) goal = [0, 1, 2, 3].filter(k => g.hedgeOpen(Q, ...at, k)).sort((m, n) => (risk.get(`${at[0] + Hedge.WAYS[n][0]},${at[1] + Hedge.WAYS[n][1]}`) ?? 99) - (risk.get(`${at[0] + Hedge.WAYS[m][0]},${at[1] + Hedge.WAYS[m][1]}`) ?? 99))[0]; if (rnd() < slip) goal = Math.floor(rnd() * 4);
      if (by === 'el') { h.c.x = W / 2 + Hedge.WAYS[goal][0] * 200; h.c.y = H * .55 + Hedge.WAYS[goal][1] * 200; h.l.forEach(q => { q.x = h.c.x; q.y = h.c.y; }); } else { const k = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'][goal]; t.key(k, true, g); t.key(k, false, g); } } }
    const was = Q.hit; g.update(1 / 60, by === 'el' ? [h] : t.hands(g, 1 / 60)); if (Q.hit > was) hits++; if (g.hedge_ !== Q) log.push(+Q.t.toFixed(0));
  }
  return { g, hits, log };
};
const seeded = (s, f) => { const old = Math.random; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = old; } };
test('pil labirenti: altı labirentte çıkmaz yok, her pile varılır, iki yarı birbirinin aynası', () => {
  assert.equal(Hedge.LEVELS.length, 6); for (const L of Hedge.LEVELS) { const M = Hedge.plan(L), seen = new Set([M.start.join()]), q = [M.start]; let open = 0, forks = 0; while (q.length) { const [x, z] = q.pop(); for (const [a, b] of M.ways(x, z)) { const n = [x + a, z + b]; if (!seen.has(n.join())) { seen.add(n.join()); q.push(n); } } }
    M.wall.forEach((r, z) => r.forEach((w, x) => { assert.equal(w, r[M.W - 1 - x]); if (w) return; open++; assert.ok(x > 0 && z > 0 && x < M.W - 1 && z < M.D - 1); const k = M.ways(x, z).length; assert.ok(k > 1, `${x},${z}`); forks += k > 2; })); assert.equal(seen.size, open); assert.ok(forks >= L.n * L.m * .5); assert.deepEqual(Hedge.plan(L).wall, M.wall); }
});
test('pil labirenti: dikkatli oyuncu tuşla ve elle bütün sürümleri oynar, dik ve yatık ekranda', () => {
  let s = 5; for (const by of ['tuş', 'el']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Hedge.RULES)) { const { g } = seeded(s++, () => hedgeBot(mode, by, { W, H, secs: 900, slip: .12 })); assert.ok(g.over, `${mode} ${by}`); assert.ok(g.score >= g.stars[1], `${mode} ${by} ${W} ${g.score}`); }
});
test('pil labirenti: kaydırma, sürekli sürükleme, dokunuş ve ok tuşu yön verir; duvara yön verilince yoluna devam eder', () => {
  const start = () => { const g = new Game('hedge', 1280, 720, null, { touch: true, mode: 'klasik' }), t = new Touch(); g.wait = 0; return { g, t, step: k => { while (k--) g.update(1 / 60, t.hands(g, 1 / 60)); } }; };
  for (const mouse of [false, true]) { const s = start(); s.step(2); const Q = s.g.hedge_; assert.equal(Q.go, false); s.t.press(1, 600, 400, mouse); s.step(1); s.t.move(1, 500, 405, mouse); s.step(3); assert.equal(Q.dir, 1); s.t.move(1, 640, 400, mouse); s.step(2); assert.equal(Q.dir, 3); s.t.move(1, 640, 300, mouse); s.step(2); assert.equal(Q.want, 0); s.t.release(1); s.step(2); assert.equal(Q.want, 0); assert.equal(Q.dir, 3); }
  const s = start(); s.step(2); const p = s.g.hedgePoint(...s.g.hedge_.start); s.t.press(1, p.x - 200, p.y); s.t.release(1); s.step(2); assert.equal(s.g.hedge_.dir, 1); s.t.key('ArrowRight', true, s.g); s.step(1); assert.equal(s.g.hedge_.dir, 3);
});
test('pil labirenti: bulut can götürür ama üst üste götürmez, büyük pilden sonra puan verir, bitince can geri gelir', () => {
  const g = new Game('hedge', 1280, 720, null, { touch: true, mode: 'klasik' }), step = k => { while (k--) g.update(1 / 60, []); }; g.wait = 0; step(1); const Q = g.hedge_, f = Q.foes[0], on = () => Object.assign(f, { x: Q.x, z: Q.z, dir: null, old: null, way: 0, up: 0, wait: 0, gone: 0 }); Q.go = true; on(); step(1); assert.equal(g.lives, 2); on(); step(30); assert.equal(g.lives, 2);
  Q.nap = 5; const s0 = g.score; on(); step(1); assert.equal(g.score, s0 + 5); assert.ok(f.gone > 0); on(); step(1); assert.equal(g.score, s0 + 15); step(200); assert.equal(f.gone, 0); assert.equal(g.lives, 2);
  Q.cells.clear(); step(150); assert.equal(g.hedge_.level, 1); assert.equal(g.lives, 3);
  const c = new Game('hedge', 1280, 720, null, { touch: true, mode: 'sakin' }); c.wait = 0; c.update(1 / 60, []); const P = c.hedge_; assert.equal(P.foes.length, 2); P.go = true; Object.assign(P.foes[0], { x: P.x, z: P.z, up: 0, wait: 0 }); c.update(1 / 60, []); assert.ok(P.hit > 0); assert.equal(c.over, false);
});
test('pil labirenti: ekran dönünce labirent sürer, on dilde sürüm yazıları var', async () => {
  const { g } = seeded(3, () => hedgeBot('klasik', 'tuş', { secs: 12 })), t = g.turned(720, 1280, {}); assert.equal(t.hedge_, g.hedge_); assert.equal(t.score, g.score); g.hedge_.want = null;
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.hedge), Object.keys(Hedge.RULES), l); assert.ok(o.play.hedgeHunt && o.play.hedgeCalm && o.play.touch.hedge && o.games.hedge); }
});
// --- Karşıya geç ---
// Yapay oyuncu: birkaç adım sonrasını dener, güvenli yoldan ilerler. slip: ara sıra bakmadan atlar. by: 'tuş' ya da 'el' (kamera).
const striderSafe = (r, x, t) => { if (r.kind === 'yol') return !r.list.some(o => Math.abs(Strider.place(r, o, t) - x) < o.len / 2 + .32); if (r.kind === 'ray') { const T = Strider.train(r, t); return !(T && T.x != null && Math.abs(T.x - x) < Strider.TRAIN.len / 2 + .4); } return true; };
const striderPlan = (Q, D = Strider.HOP + 1 / 30, want = 3) => {
  let q = [{ x: Q.x, n: Q.n, a: null }]; const seen = new Set();
  for (let i = 0; i < 34 && q.length; i++) { const next = []; for (const s of q) for (const d of [0, -1, 1, 3, 2]) {
    const t = Q.t + i * D, old = Q.path.at(s.n); let { x, n } = s; if (d < 0) { if (old.kind === 'dere' && !old.still) x += old.v * D; } else { n += [1, 0, -1, 0][d]; x += [0, -1, 0, 1][d]; if (n < 0) continue; }
    const r = Q.path.at(n); if (d >= 0 && (r.kind !== 'dere' || r.still)) x = Math.round(x); if (Math.abs(x) > Strider.EDGE + (r.kind === 'dere' && !r.still ? .5 : 0) || r.kind === 'cim' && r.what.has(x)) continue; if (r.kind === 'dere' && !(r.still ? r.what.has(x) : r.list.some(o => Math.abs(Strider.place(r, o, t + D) - x) < o.len / 2 - .05))) continue;
    if (![0, .25, .5, .75, 1].every(u => striderSafe(u < .5 ? old : r, x, t + u * D) && (u !== .5 || striderSafe(old, s.x, t + u * D) && striderSafe(r, x, t + u * D)))) continue; const k = `${n},${Math.round(x * 3)}`; if (seen.has(k + ',' + i)) continue; seen.add(k + ',' + i); const a = s.a ?? d; if (n >= Q.n + want) return a; next.push({ x, n, a }); } q = next; }
  return q[0]?.a ?? null;
};
const striderBot = (mode, by, { W = 1280, H = 720, slip = .04, rest = .2, secs = 400, rows = 1e9 } = {}) => {
  const g = new Game('strider', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }, U = Math.min(W, H); g.wait = 0; let wait = 0, on = 0; const step = () => g.update(1 / 60, by === 'el' ? [h] : t.hands(g, 1 / 60)); step();
  for (let i = 0; i < secs * 60 && !g.over && g.strider_.best < rows; i++) {
    const Q = g.strider_; wait -= 1 / 60; let d = null; if (Q.k >= 1 && !Q.hit && wait <= 0) { d = Math.random() < slip ? 0 : striderPlan(Q); if (d != null && d >= 0) wait = Strider.HOP + .03 + rest * Math.random(); }
    if (by === 'el') { if (d != null && d >= 0) on = 6; else if (--on <= 0) d = -1; if (d != null) { h.c.x = W / 2 + (d === 1 ? -1 : d === 3 ? 1 : 0) * U * .2; h.c.y = H * .55 + (d === 0 ? -1 : d === 2 ? 1 : 0) * U * .2; h.l.forEach(q => { q.x = h.c.x; q.y = h.c.y; }); } } else if (d != null && d >= 0) { const k = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'][d]; t.key(k, true, g); t.key(k, false, g); } step();
  }
  return g;
};
test('karşıya geç: yol her zaman geçilir; bakarak giden oyuncu üç canla 150 sırayı aşar', () => {
  for (const s of [1, 2, 3, 4, 5, 6]) for (const mode of ['klasik', 'sakin']) { const g = seeded(s * 977, () => striderBot(mode, 'tuş', { slip: 0, rest: 0, rows: 150, secs: 900 })); if (mode === 'klasik') assert.ok(g.strider_.best >= 150, `${mode} ${s}: ${g.strider_.best}`); else assert.ok(g.strider_.best > 80, `${mode} ${s}: ${g.strider_.best}`); }
  for (const s of [1, 2, 3]) seeded(s * 31, () => { for (const soft of [false, true]) { const P = new Strider.Path(soft); P.at(400); for (const r of P.rows) { if (r.kind === 'cim') assert.ok(r.what.size < 9); if (r.still) assert.ok(r.what.size >= 1); if (r.list) { assert.ok(r.list.length >= 2 && Math.abs(r.v) > .3, `${r.n}`); const l = r.list.map(o => [o.x - o.len / 2, o.x + o.len / 2]).sort((a, b) => a[0] - b[0]); l.forEach((o, i) => { const gap = (l[i + 1]?.[0] ?? l[0][0] + Strider.RING) - o[1]; assert.ok(gap > (r.kind === 'yol' ? 2.4 : .9), `${r.kind} ${gap}`); }); } if (soft) assert.notEqual(r.kind, 'ray'); } } });
});
test('karşıya geç: ara sıra şaşıran oyuncu tuşla ve elle bütün sürümleri oynar, dik ve yatık ekranda', () => {
  let s = 11; for (const by of ['tuş', 'el']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Strider.RULES)) { const g = seeded(s++, () => striderBot(mode, by, { W, H, slip: .03, rest: .25 })); assert.ok(g.over, `${mode} ${by}`); assert.ok(g.score >= g.stars[0], `${mode} ${by} ${W} ${g.score}`); }
});
test('karşıya geç: dokunuş ileri, kaydırma yana ve geri götürür; bir kaydırma bir adımdır', () => {
  for (const mouse of [false, true]) { const g = new Game('strider', 1280, 720, null, { touch: true, mode: 'klasik' }), t = new Touch(), step = n => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; step(2); const Q = g.strider_; for (let i = 0; i < 9; i++) Q.path.rows[i] = { n: i, kind: 'cim', what: new Map(), seed: 1 };
    t.press(1, 600, 400, mouse); step(2); t.release(1); step(14); assert.equal(Q.n, 1); assert.equal(g.score, 1); t.press(2, 600, 400, mouse); step(1); t.move(2, 700, 410); step(3); t.move(2, 900, 420); step(20); assert.deepEqual([Q.x, Q.n], [1, 1]); t.release(2); step(5); assert.deepEqual([Q.x, Q.n], [1, 1]);
    t.press(3, 600, 400, mouse); step(1); t.move(3, 500, 400); t.release(3); step(14); assert.deepEqual([Q.x, Q.n], [0, 1]); t.press(4, 600, 300, mouse); step(1); t.move(4, 600, 420); step(14); t.release(4); step(2); assert.deepEqual([Q.x, Q.n], [0, 0]); assert.equal(g.score, 1);
    for (const [k, x, n] of [['ArrowUp', 0, 1], ['ArrowRight', 1, 1], [' ', 1, 2], ['ArrowLeft', 0, 2], ['ArrowDown', 0, 1]]) { t.key(k, true, g); step(30); t.key(k, false, g); step(2); assert.deepEqual([Q.x, Q.n], [x, n], k); } }
});
test('karşıya geç: araba ve su can götürür, robot son güvenli yere döner; kütük robotu taşır, ağaç yolu keser', () => {
  const make = (mode = 'klasik') => { const g = new Game('strider', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.strider_; for (let i = 0; i < 40; i++) Q.path.rows[i] = { n: i, kind: 'cim', what: new Map(), seed: 1 }; return { g, Q, step: n => { while (n--) g.update(1 / 60, []); } }; };
  for (const mode of ['klasik', 'sakin']) { const { g, Q, step } = make(mode); Q.path.rows[1] = { n: 1, kind: 'yol', v: 1, from: 0, list: [{ kind: 'araba', len: 1.75, x: 13, tone: 0 }] }; g.striderGo(0); step(14); assert.equal(Q.how, 'araba'); assert.equal(g.lives, mode === 'klasik' ? 2 : 0); step(80); assert.deepEqual([Q.x, Q.n, Q.hit], [0, 0, 0]); assert.equal(g.over, false); }
  let { g, Q, step } = make(); Q.path.rows[1] = { n: 1, kind: 'dere', v: 1, from: 0, seed: 1, list: [{ kind: 'tomruk', len: 3, x: 13 - Q.t }] }; g.striderGo(0); step(60); assert.equal(Q.n, 1); assert.ok(Q.x > .7 && Q.x < 1.1, Q.x); assert.equal(g.lives, 3); g.striderGo(0); step(14); assert.equal(Q.n, 2); assert.equal(Q.x, 1); assert.deepEqual(Q.safe, { x: 1, n: 2 });
  Q.path.rows[3] = { n: 3, kind: 'dere', still: true, seed: 1, what: new Map([[0, 'yaprak']]) }; g.striderGo(0); step(14); assert.equal(Q.how, 'su'); assert.equal(g.lives, 2); step(80); assert.deepEqual([Q.x, Q.n], [1, 2]); Q.path.rows[2].what.set(0, 'cam'); g.striderGo(1); step(14); assert.deepEqual([Q.x, Q.n], [1, 2]);
  ({ g, Q, step } = make()); const r = Q.path.rows[1] = { n: 1, kind: 'ray', dir: 1, every: 8, from: 0 }; let warned = 0; for (let t = 0; t < 8; t += .05) { const T = Strider.train(r, t); if (T && T.x == null) warned += .05; if (T?.x != null) assert.ok(warned > 1.3); } g.striderGo(0); step(60 * 9); assert.equal(g.lives, 2);
});
test('karşıya geç: ekran dönünce oyun sürer, düz çizim çalışır, on dilde yazılar var', async () => {
  const g = seeded(3, () => striderBot('klasik', 'tuş', { slip: 0, rest: .1, rows: 30 })), t = g.turned(720, 1280, {}); assert.equal(t.strider_.best, g.strider_.best); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.strider), Object.keys(Strider.RULES), l); assert.ok(o.play.striderRush && o.play.striderCalm && o.play.touch.strider && o.games.strider); }
});
// --- Bulut adaları ---
const { LEVELS: ISLES, RULES: ISLE_RULES, lay } = Isles;
// Yapay oyuncu: sağa gider, kenarda ve böceğin önünde zıplar, havadayken ineceği adanın ortasına yönelir. by: 'tuş' ya da 'el' (kamera).
const isleBot = (mode, by, { W = 1280, H = 720, secs = 200, start = 0 } = {}) => {
  const g = new Game('isles', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .6 })), c: { x: W / 2, y: H * .6 } }; g.wait = 0; g.update(1 / 60, by === 'el' ? [h] : t.hands(g, 1 / 60)); if (start) g.isles_ = g.islesStart(start); let falls = 0; const fell = g.islesFell; g.islesFell = function () { falls++; fell.call(this); };
  for (let i = 0; i < secs * 60 && !g.over; i++) {
    const Q = g.isles_; let x = 1, up = false; if (Q.on !== null && !Q.win) { const I = Q.isles[Q.on], n = Q.isles[Q.on + 1], edge = I.x + I.w / 2; if (n) { const b = Q.bugs.find(b => !b.out && b.isle === Q.on && b.x > Q.x && b.x - Q.x < 1.75), far = n.move && (n.x - n.w / 2 - Q.x > 3 || n.y - Q.y > 1.4); up = !!b; if (I.spring === null && Q.x > edge - .95 && far) x = 0; else if (I.spring === null && Q.x > edge - .35) up = true; } }
    if (Q.on === null && !Q.win) { const at = y => { const d = Q.vy * Q.vy + 2 * Isles.PULL * (Q.y - y); return d < 0 ? -1 : (Q.vy + Math.sqrt(d)) / Isles.PULL; }, T = Q.isles.map(I => ({ I, t: at(I.y) })).filter(({ I, t }) => t > 0 && Q.x + Isles.RUN * t > I.x - I.w / 2 + .1 && Q.x - 4 * t < I.x + I.w / 2 - .1).at(-1); if (T) { const X = Q.x + Q.vx * T.t; x = X < Math.min(T.I.x, T.I.x + T.I.w / 2 - .5) ? 1 : X > T.I.x + T.I.w / 2 - .5 ? -1 : 0; } }
    if (by === 'el') { h.c.x = W * (.5 + x * .3); h.c.y = H * (up ? .2 : .6); h.l.forEach(q => { q.x = h.c.x; q.y = h.c.y; }); } else { t.held.clear(); if (x) t.held.add(x > 0 ? 'ArrowRight' : 'ArrowLeft'); if (up) g.islesJump(); if (up || Q.on === null) t.held.add(' '); } g.update(1 / 60, by === 'el' ? [h] : t.hands(g, 1 / 60));
  }
  return { g, falls };
};
test('bulut adaları: her adaya zıplanarak varılır, pil havada erişilecek yerdedir', () => {
  const reach = (dy, v = Isles.JUMP) => Isles.RUN * (v + Math.sqrt(v * v - 2 * Isles.PULL * dy)) / Isles.PULL; assert.equal(ISLES.length, 6);
  for (const R of Object.values(ISLE_RULES)) ISLES.forEach((L, no) => { const M = lay(no, R); assert.ok(M.cells.length >= 9); M.isles.forEach((I, i) => { assert.equal(I.w, Isles.WIDTH[I.size]); if (!i) return; const B = M.isles[i - 1], gap = I.x0 - I.w / 2 - B.x0 - B.w / 2, dy = I.y0 - B.y0 + (I.move === 'v' ? .3 : 0), v = B.spring === null ? Isles.JUMP : 14.4; assert.ok(gap >= 1 && gap < reach(dy, v) - .5, `${no + 1}. bölüm ${i}. ada ${gap} ${dy}`); }); assert.equal(M.top.move, ''); });
});
test('bulut adaları: dikkatli oyuncu tuşla ve elle bütün sürümleri oynar, dik ve yatık ekranda', () => {
  for (const by of ['tuş', 'el']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(ISLE_RULES)) { const { g } = isleBot(mode, by, { W, H }); assert.ok(g.over, `${mode} ${by}`); assert.ok(g.score >= g.stars[1], `${mode} ${by} ${W} ${g.score}`); }
});
test('bulut adaları: sakin sürümde yalnızca sağa gitmek yeter, düşen robot geri gelir ve can gitmez', () => {
  for (let no = 0; no < ISLES.length; no++) { const g = new Game('isles', 1280, 720, null, { touch: true, mode: 'sakin' }), t = new Touch(); g.wait = 0; g.isles_ = g.islesStart(no); assert.equal(g.isles_.bugs.length, 0); t.held.add('ArrowRight'); let i = 0; for (; i < 60 * 60 && g.isles_.level === no && !g.over && !g.isles_.win; i++) g.update(1 / 60, t.hands(g, 1 / 60)); assert.ok(g.isles_.win, `bölüm ${no + 1}`); }
  const g = new Game('isles', 1280, 720, null, { touch: true, mode: 'sakin' }); g.wait = 0; g.update(1 / 60, []); Object.assign(g.isles_, { x: 5, y: -9, on: null, vy: -5 }); g.update(1 / 60, []); assert.ok(g.isles_.y > 0); assert.equal(g.over, false);
});
test('bulut adaları: parmak basılı tutunca yürür, yukarı kaydırınca, ikinci parmakla ve kısa dokunuşla zıplar', () => {
  const start = () => { const g = new Game('isles', 1280, 720, null, { touch: true, mode: 'klasik' }), t = new Touch(); g.wait = 0; let n = 0; const j = g.islesJump; g.islesJump = function () { n++; j.call(this); }; return { g, t, n: () => n, step: k => { while (k--) g.update(1 / 60, t.hands(g, 1 / 60)); } }; };
  let s = start(); s.step(2); s.t.press(1, 1100, 500); s.step(20); assert.ok(s.g.isles_.vx > 3); assert.equal(s.n(), 0); s.t.move(1, 1100, 400); s.step(2); assert.equal(s.n(), 1); assert.ok(s.g.isles_.vy > 0); s.step(20); assert.equal(s.n(), 1); s.t.press(2, 900, 300); s.step(2); assert.equal(s.n(), 2); s.t.release(2); s.t.release(1); s.step(30); assert.ok(Math.abs(s.g.isles_.vx) < 1);
  for (const mouse of [false, true]) { s = start(); s.step(2); s.t.press(1, 1100, 500, mouse); s.step(5); s.t.release(1); s.step(3); assert.equal(s.n(), 1); assert.ok(s.g.isles_.vy > 0 && s.g.isles_.vx > 1); }
  s = start(); s.step(2); s.t.press(1, 60, 500); s.step(6); assert.ok(s.g.isles_.vx < -1);
});
test('bulut adaları: böceğin üstüne basmak puan, yandan değmek can götürür; bayrak can geri verir', () => {
  const g = new Game('isles', 1280, 720, null, { touch: true, mode: 'klasik' }); g.wait = 0; g.isles_ = g.islesStart(5); const Q = g.isles_, b = Q.bugs[0]; Object.assign(Q, { x: b.x, y: b.y + 1, on: null, vy: -3 }); const s0 = g.score; for (let i = 0; i < 20 && !b.out; i++) g.update(1 / 60, []); assert.ok(b.out); assert.equal(g.score, s0 + 2); assert.equal(g.lives, 3);
  g.isles_ = g.islesStart(5); const P = g.isles_, c = P.bugs[0]; Object.assign(P, { x: c.x - .6, y: c.y, on: 0 }); g.update(1 / 60, []); assert.equal(g.lives, 2); g.update(1 / 60, []); assert.equal(g.lives, 2);
  g.isles_ = g.islesStart(1); const E = g.isles_; Object.assign(E, { x: E.flag + .1, y: E.top.y0, on: E.top.no }); for (let i = 0; i < 150; i++) g.update(1 / 60, []); assert.equal(g.isles_.level, 2); assert.equal(g.lives, 3);
});
test('bulut adaları: ekran dönünce bölüm sürer, on dilde sürüm yazıları var', async () => {
  const { g } = isleBot('klasik', 'tuş', { secs: 12 }), t = g.turned(720, 1280, {}); assert.equal(t.isles_.x, g.isles_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.isles), Object.keys(ISLE_RULES), l); assert.ok(o.play.islesHunt && o.play.islesCalm && o.play.touch.isles && o.games.isles); }
});

// Robot rallisi: err oyuncunun direksiyon hatası, by oynama biçimi. Yapay oyuncu virajı görür, orta çizgide kalmaya çalışır.
const racerBot = (mode, by = 'tekerlek', { W = 1280, H = 720, err = .8, idle = false, secs = 700, stop = () => false } = {}) => {
  const g = new Game('racer', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }; g.wait = 0; let e = 0, wide = 0; const key = (k, on) => t.key(k, on, g); g.places = [];
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.racer_; let w = 0; if (Q && !idle) { const me = Q.cars[0], k = Racer.where(Q.M, me.s + 4.5).k; if (Math.random() < .03) e = (Math.random() - .5) * err; w = Math.max(-1, Math.min(1, -me.x * .25 - k * me.v * me.v * .2 / 10.5 + e)); if (Math.abs(me.x) > Racer.HALF) wide++; if (Q.end && Q !== g.seen) { g.seen = Q; g.places.push(Q.place); } }
    if (by === 'tekerlek') { g.racerWheel = w; g.update(1 / 60, []); } else if (by === 'el') { h.c.x = W / 2 + w * Math.min(W, H * 1.2) * .26; for (const p of h.l) p.x = h.c.x; g.update(1 / 60, [h]); } else { key('ArrowLeft', w < -.35); key('ArrowRight', w > .35); g.update(1 / 60, t.hands(g, 1 / 60)); }
  }
  g.wide = wide / 60; return g;
};
test('robot rallisi: üç pist kapanır, kendine yaklaşmaz, virajlar dönülebilir', () => {
  for (const T of Racer.TRACKS) { const M = Racer.measure(T.points); assert.ok(M.len > 400 && M.len < 900, M.len); assert.ok(Math.max(...M.pts.map(p => Math.abs(p.k))) < 1 / 9, 'çok keskin viraj'); for (let i = 0; i < M.N; i += 3) for (let j = i + 40; j < M.N - Math.max(0, 40 - i); j += 3) assert.ok(Math.hypot(M.pts[i].x - M.pts[j].x, M.pts[i].z - M.pts[j].z) > Racer.WALL * 2 + 6); const a = Racer.where(M, 0, 1), b = Racer.where(M, M.len, 1); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < .01); for (const [u, x] of [...T.gates, ...T.pils]) assert.ok(u >= 0 && u < 1 && Math.abs(x) < Racer.HALF - 1); }
});
test('robot rallisi: iyi süren çoğunlukla kazanır, kötü süren de bitirir, hiç dönmeyen sonuncu olur', () => {
  let won = 0; for (const s of [3, 14, 25]) { const g = seeded(s, () => racerBot('klasik', 'tekerlek', { err: .4 })); assert.ok(g.over); assert.equal(g.places.length, 3); won += g.places.filter(p => p === 1).length; assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); assert.ok(g.t < 260, g.t); } assert.ok(won >= 5, `${won} / 9`);
  const weak = seeded(8, () => racerBot('klasik', 'tekerlek', { err: 3 })); assert.ok(weak.over && weak.score >= weak.stars[0], weak.score); const none = seeded(9, () => racerBot('klasik', 'tekerlek', { idle: true })); assert.ok(none.over, 'dönmeyenin de yarışı biter'); assert.deepEqual(none.racer_.place, 4); assert.ok(none.t < 330, none.t); assert.ok(none.score < none.stars[1]);
});
test('robot rallisi: elle, dokunuşla ve ok tuşlarıyla her sürüm biter, sayılar bozulmaz', () => {
  let s = 21; for (const by of ['el', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Racer.RULES)) { const g = seeded(s++, () => racerBot(mode, by, { W, H, err: .5 })); assert.ok(g.over, `${mode} ${by}`); assert.ok(g.score >= g.stars[0], `${mode} ${by} ${W}: ${g.score}`); for (const c of g.racer_.cars) for (const k of ['s', 'x', 'v', 'vx', 'yaw']) assert.ok(Number.isFinite(c[k]), k); assert.ok(g.wide < g.t * .3, `${mode} ${by}: ${g.wide} sn yol dışında`); }
  const g = new Game('racer', 800, 600, null, { touch: true, mode: 'klasik' }), t = new Touch(); g.wait = 0; g.update(1 / 60, []); t.press(1, 760, 300); t.hands(g, 1 / 60); assert.equal(g.racerWheel, 1); t.move(1, 40, 300); t.hands(g, 1 / 60); assert.equal(g.racerWheel, -1); t.release(1); t.hands(g, 1 / 60); t.hands(g, 1 / 60); assert.equal(g.racerWheel, 0);
});
test('robot rallisi: sakin sürümde hiç dönmeyen de yolda kalır', () => { const g = seeded(5, () => racerBot('sakin', 'tekerlek', { idle: true })); assert.ok(g.over); assert.ok(g.wide < 2, g.wide); assert.ok(g.score >= g.stars[1]); });
test('robot rallisi: hız kapısı hızlandırır, çimen yavaşlatır, pil sayılır', () => {
  const make = x => { const g = new Game('racer', 1280, 720, null, { touch: true, mode: 'klasik' }); g.wait = 0; g.update(1 / 60, []); const Q = g.racer_; Q.cars.slice(1).forEach((c, i) => { c.s = 200 + i * 9; }); Object.assign(Q.cars[0], { s: Q.gates[0].s - 4, x, v: 26 }); return { g, Q, me: Q.cars[0] }; }, run = (o, n) => { while (n--) { o.me.x = o.x0; o.me.vx = 0; o.g.update(1 / 60, []); } };
  const a = make(0); a.x0 = a.Q.gates[0].x; run(a, 40); assert.ok(a.me.boost > 0 && a.me.v > 29, a.me.v); assert.equal(a.g.score, 1); const b = make(0); b.x0 = Racer.HALF + 1.2; run(b, 90); assert.ok(b.me.v < 17 && b.me.off, b.me.v); assert.equal(b.g.score, 0);
  const c = make(0); c.Q.gates = []; const p = c.Q.pils[0]; c.me.s = p.s - 3; c.x0 = p.x; run(c, 50); assert.equal(c.Q.got, 4); assert.equal(c.g.score, 1);
});
test('robot rallisi: ekran dönünce yarış sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => racerBot('klasik', 'tekerlek', { stop: g => g.t > 20 })), t = g.turned(720, 1280, {}); assert.equal(t.racer_.cars[0].s, g.racer_.cars[0].s); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.racer), Object.keys(Racer.RULES), l); assert.ok(o.play.racerRush && o.play.racerCalm && o.play.touch.racer && o.games.racer); }
});

// Yaylı robot: err oyuncunun nişan hatası, by oynama biçimi. Yapay oyuncu varabileceği en yüksek bulutu seçer.
const hopperBot = (mode, by = 'yer', { W = 1280, H = 720, err = .5, idle = false, secs = 200, stop = () => false } = {}) => {
  const g = new Game('hopper', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }; g.wait = 0; let e = 0, aim = null; g.falls = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.hopper_; let x = null; if (Q && !idle) { const top = Q.vy > 0 ? Q.y + Q.vy * Q.vy / 2 / Hopper.PULL : Q.y, c = Q.clouds.filter(c => !c.gone && c.y > Q.cam - 3 && c.y < top - .1).sort((a, b) => b.y - a.y)[0]; if (c !== aim) { aim = c; e = (Math.random() - .5) * err; } if (c) x = Hopper.spot(c, Q.t + .15) + e; if (Q.lift > 0 && !g.was) g.falls++; g.was = Q.lift > 0; }
    if (by === 'yer') { g.hopperGo = x === null ? null : { x }; g.update(1 / 60, []); } else if (by === 'el') { h.c.x = W / 2 + (x ?? 0) / Hopper.HALF * Math.min(W, H * 1.1) * .32; for (const p of h.l) p.x = h.c.x; g.update(1 / 60, [h]); } else { const d = x === null ? 0 : x - Q.x; t.key('ArrowLeft', d < -.2, g); t.key('ArrowRight', d > .2, g); g.update(1 / 60, t.hands(g, 1 / 60)); }
  }
  return g;
};
test('yaylı robot: her bulut bir öncekinden sıçrayıp varılacak yerdedir', () => {
  for (const s of [1, 2, 3]) for (const [mode, R] of Object.entries(Hopper.RULES)) seeded(s, () => { const g = new Game('hopper', 1280, 720, null, { touch: true, mode }), Q = g.hopperStart(), all = [...Q.clouds]; for (let i = 0; i < 60; i++) { g.hopperGrow(Q, R); Q.cam += 8; all.push(...Q.clouds); } const list = [...new Set(all)].sort((a, b) => a.no - b.no); assert.ok(list.length > 180); list.forEach((c, i) => { if (!i) return; const b = list[i - 1]; assert.ok(c.y - b.y < Hopper.REACH - .25, `${mode} ${c.no}: ${c.y - b.y}`); assert.ok(Math.abs(c.x) + (c.amp || 0) <= Hopper.HALF + .01, `${mode} ${c.no}`); assert.ok(!(c.kind === 'ince' && b.kind === 'ince')); if (mode === 'sakin') assert.notEqual(c.kind, 'ince'); }); });
});
test('yaylı robot: iyi oynayan yükselir, duran klasikte biter, sakin sürümde can gitmez', () => {
  for (const s of [3, 14, 25]) { const g = seeded(s, () => hopperBot('klasik', 'yer', { err: .3 })); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); } const none = seeded(9, () => hopperBot('klasik', 'yer', { idle: true, secs: 400 })); assert.ok(none.over, 'yükselmeyenin de oyunu biter'); assert.ok(none.score < none.stars[0], none.score);
  const calm = seeded(4, () => hopperBot('sakin', 'yer', { err: 5 })); assert.ok(calm.over); assert.ok(Math.abs(calm.t - 75) < 3 || calm.score > 0);
});
test('yaylı robot: elle ve ok tuşlarıyla her sürüm oynanır, sayılar bozulmaz', () => {
  let s = 21; for (const by of ['el', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Hopper.RULES)) { const g = seeded(s++, () => hopperBot(mode, by, { W, H, secs: 90 })); assert.ok(mode === 'klasik' || g.over, `${mode} ${by}`); assert.ok(g.score >= g.stars[0], `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'vx', 'vy', 'cam']) assert.ok(Number.isFinite(g.hopper_[k]), k); }
  const g = new Game('hopper', 800, 600, null, { touch: true, mode: 'klasik' }), t = new Touch(); g.wait = 0; g.update(1 / 60, []); t.press(1, 560, 300); t.hands(g, 1 / 60); assert.ok(g.hopperGo.x > 1); t.move(1, 240, 300); t.hands(g, 1 / 60); assert.ok(g.hopperGo.x < -1); t.release(1); t.hands(g, 1 / 60); t.hands(g, 1 / 60); assert.equal(g.hopperGo, null);
});
test('yaylı robot: ince bulut bir kez taşır, yaylı bulut yükseğe atar, şimşek can götürür', () => {
  const make = kind => { const g = new Game('hopper', 1280, 720, null, { touch: true, mode: 'klasik' }); g.wait = 0; g.update(1 / 60, []); const Q = g.hopper_; Q.clouds.push({ no: 1, x: 0, y: 1.5, w: 1.2, kind, at: 0, push: 0, gone: 0 }); Q.clouds = Q.clouds.filter(c => c.no < 1 || c.kind === kind && c.y === 1.5); Q.from = { x: 0, y: 99 }; Q.cells = []; Object.assign(Q, { y: 2, vy: -1 }); return { g, Q, c: Q.clouds[1] }; }, run = (g, n) => { while (n--) g.update(1 / 60, []); };
  const a = make('ince'); run(a.g, 20); assert.ok(a.c.gone > 0); assert.equal(a.g.score, 1); assert.equal(a.Q.last.no, 0); const b = make('yay'); run(b.g, 14); assert.ok(b.Q.vy > Hopper.JUMP); const c = make('bulut'); c.Q.storms.push({ x: 0, y: 3, amp: 0, v: 1, at: 0 }); run(c.g, 5); assert.equal(c.g.lives, 2); assert.ok(c.Q.lift > 0); run(c.g, 90); assert.equal(c.g.lives, 2, 'dönüşte kısa süre korunur');
});
test('yaylı robot: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => hopperBot('klasik', 'yer', { stop: g => g.t > 12 })), t = g.turned(720, 1280, {}); assert.equal(t.hopper_.y, g.hopper_.y); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.hopper), Object.keys(Hopper.RULES), l); assert.ok(o.play.hopperRush && o.play.hopperCalm && o.play.touch.hopper && o.games.hopper); }
});

// --- Misket Dörtlüsü ---
const fourGame = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('four', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1, hs) => { for (let i = 0; i < n && !g.over; i++) g.update(1 / 60, touch ? t.hands(g, 1 / 60) : hs || []); }, tap = c => { const p = g.fourAt(c, 1); t.press(1, p.x, p.y); step(2); t.release(1); step(2); }; g.wait = 0; g.met = true; step(40); return { g, t, Q: () => g.four_, step, tap }; };
const fourBoard = (n, m, cols, who = 1) => { const B = Array(n * m).fill(0); for (const c of cols) { B[c + fourRow(B, n, m, c) * n] = who; who = -who; } return B; };

test('misket dörtlüsü: dörtlü dört yönde de tanınır, üçlü yetmez', () => {
  assert.equal(fourLines(7, 6).length, 69); assert.equal(fourWinner(fourBoard(7, 6, [0, 0, 1, 1, 2, 2]), 7, 6), null); assert.deepEqual(fourWins(fourBoard(7, 6, [0, 0, 1, 1, 2, 2]), 7, 6, 1), [3]);
  assert.ok(fourWinner(fourBoard(7, 6, [0, 0, 1, 1, 2, 2, 3]), 7, 6)); assert.ok(fourWinner(fourBoard(7, 6, [0, 1, 0, 1, 0, 1, 0]), 7, 6)); assert.ok(fourWinner(fourBoard(7, 6, [0, 1, 1, 2, 2, 3, 2, 3, 3, 5, 3]), 7, 6)); assert.ok(fourWinner(fourBoard(7, 6, [6, 5, 5, 4, 4, 3, 4, 3, 3, 1, 3]), 7, 6));
  const full = fourBoard(7, 6, [2, 2, 2, 2, 2, 2]); assert.equal(fourRow(full, 7, 6, 2), -1); assert.ok(!fourOpen(full, 7, 6).includes(2));
});

test('misket dörtlüsü: robot dolu tüpe oynamaz, zor robot dördü kaçırmaz ve önünü keser', () => {
  for (const mode of ['kolay', 'orta', 'zor']) { const { n, m } = FOUR[mode], B = Array(n * m).fill(0); let who = 1; while (fourOpen(B, n, m).length) { const c = robotDrop(mode, B, who, 5), r = fourRow(B, n, m, c); assert.ok(r >= 0, mode); B[c + r * n] = who; who = -who; } }
  const was = Math.random; Math.random = () => .5; try { assert.equal(robotDrop('zor', fourBoard(7, 6, [0, 6, 0, 6, 0]), -1), 0); assert.equal(robotDrop('zor', fourBoard(7, 6, [6, 0, 6, 0, 5, 0, 5]), -1), 0); } finally { Math.random = was; }
});

test('misket dörtlüsü: dokunarak misket düşer, parmak kaydırılınca başka tüp seçilir, robot cevap verir', () => {
  for (const [W, H] of [[1280, 720], [768, 1024], [640, 1280]]) { const { g, t, Q, step, tap } = fourGame('kolay', W, H); tap(2); assert.equal(Q().B[2], 1); assert.equal(Q().turn, -1); tap(4); assert.equal(Q().balls.filter(b => b.who > 0).length, 1, 'sıra robottayken'); step(150); assert.equal(Q().turn, 1); assert.equal(Q().balls.length, 2);
    const a = g.fourAt(0, 2), b = g.fourAt(5, 2); t.press(3, a.x, a.y); step(3); assert.equal(Q().col, 0); t.move(3, b.x, b.y); step(2); t.release(3); step(3); assert.equal(Q().balls.at(-1).c, 5); assert.equal(Q().balls.at(-1).who, 1); step(60); assert.equal(Q().balls.at(-1).y, Q().balls.at(-1).r); }
});

test('misket dörtlüsü: iki el alan maçı alır, dolu tüp misket kabul etmez, berabere de biter', () => {
  const { g, Q, step, tap } = fourGame('iki'); const play = cs => { for (const c of cs) { tap(c); step(40); } }; play([0, 1, 0, 1, 0, 1, 0]); assert.deepEqual(Q().wins, [1, 0]); assert.equal(g.fourWord(), ORGAN_T.fourWords[9]); step(200); assert.equal(Q().round, 1); assert.equal(Q().turn, -1); play([6, 0, 0, 0, 0, 0, 0]); assert.equal(Q().balls.length, 7); play([0]); assert.equal(Q().balls.length, 7); assert.ok(Q().no < 1);
  play([1, 2, 1, 2, 1, 2, 1, 2].slice(Q().turn > 0 ? 1 : 0)); assert.equal(Q().phase, 'son'); step(260); if (Math.max(...g.four_.wins) >= 2) assert.ok(g.over); else assert.equal(g.four_.round, 2); assert.ok(g.score >= 5);
  { const { g, Q, step } = fourGame('kolay'); const q = Q(); q.B = [1, -1, 1, -1, 1, 1, -1, 1, 1, -1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, -1, 1, 1, 1, 0, -1, 1, 1, -1, -1]; g.fourDrop(0); assert.equal(q.phase, 'son'); assert.equal(g.score, 2); assert.equal(g.fourWord(), ORGAN_T.fourWords[6]); step(300); assert.equal(g.four_.round, 1); }
});

test('misket dörtlüsü: kamerada parmak tüpün önünde durunca düşer, kaybolan el ve geçen el düşürmez', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) { const { g, Q, step } = fourGame('iki', W, H, false), hand = (c, lost) => { const p = g.fourAt(c, 3); return [{ id: 1, lost, hs: 90, l: Array.from({ length: 21 }, () => ({ x: p.x, y: p.y, z: 0 })) }]; };
    step(80, hand(3, true)); assert.equal(Q().balls.length, 0); for (const c of [0, 1, 2, 3, 4, 5]) step(12, hand(c)); assert.equal(Q().balls.length, 0); step(46, hand(5)); assert.equal(Q().balls.length, 1); assert.equal(Q().balls[0].c, 5); step(34 + 60, hand(5)); assert.equal(Q().balls.length, 1, 'aynı tüpte hemen ikinci düşmez'); step(60, hand(5)); assert.equal(Q().balls.length, 2); }
});

test('misket dörtlüsü: her ekrana sığar, uyarı üçlüyü gösterir, on dilin yazıları tamdır', async () => {
  for (const touch of [true, false]) for (const mode of ['kolay', 'orta']) for (const [W, H] of [[1280, 720], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [768, 1024]]) { const { g } = fourGame(mode, W, H, touch), P = g.fourPlace(), low = P.y + P.h + P.s * .95; assert.ok(P.x - P.s * .3 > 0 && P.x + P.w + P.s * .3 < W && P.y - P.s * .6 > 0 && low < (touch ? H : W > H ? H * .88 : H - g.U * .2), `${W}x${H} ${touch} ${low}`); assert.ok(P.s > g.U * .075); assert.equal(g.turned(H, W).four_, g.four_); }
  const { g, Q } = fourGame('kolay'); Q().B = fourBoard(6, 5, [0, 1, 0, 1, 5, 1]); Q().balls.length = 6; assert.deepEqual(g.fourAlarm().stop, [1]); assert.equal(g.fourWord(), ORGAN_T.fourWords[3]);
  const find = o => o?.fourWords ? o : o && typeof o === 'object' ? Object.values(o).map(find).find(Boolean) : null; for (const l of ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) { const t = find({ ...(await import(`../src/i18n/diller/${l}.js`)) }); assert.equal(new Set(t.fourWords).size, 12, l); }
});

// Tepe arabası: late yapay oyuncunun gecikmesi (kare), by oynama biçimi. Havada burnu yola çevirir, yerde gaz verir.
const climberBot = (mode, by = 'gaz', { W = 1280, H = 720, late = 8, full = false, idle = false, secs = 400, stop = () => false } = {}) => {
  const g = new Game('climber', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }, past = []; g.wait = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.climber_; let v = 0; if (Q && !idle) { const air = Q.wheels.every(w => !w.on), e = Math.atan(Climber.slope(Q, Q.x + Q.vx * .5)) - Q.a; v = air && !full ? Math.max(-1, Math.min(1, e * 3 - Q.w * 1.2)) : 1; } past.push(v); v = past[Math.max(0, past.length - 1 - late)];
    if (by === 'gaz') { g.climberGas = v; g.update(1 / 60, []); } else if (by === 'el') { h.c.x = W / 2 + v * Math.min(W, H * 1.2) * .22; for (const p of h.l) p.x = h.c.x; g.update(1 / 60, [h]); } else { t.key('ArrowLeft', v < -.3, g); t.key('ArrowRight', v > .3, g); g.update(1 / 60, t.hands(g, 1 / 60)); }
  }
  return g;
};
test('tepe arabası: iyi oynayan yol alır, hep gaza basan devrilip biter, duran da biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => climberBot('klasik')); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); assert.ok(g.over, 'yol zorlaşır, oyun biter'); const f = seeded(s, () => climberBot('klasik', 'gaz', { full: true })); assert.ok(f.over); }
  const none = seeded(9, () => climberBot('klasik', 'gaz', { idle: true, secs: 900 })); assert.ok(none.over, 'gaz vermeyenin de oyunu biter'); assert.equal(none.score, 0); const calm = seeded(4, () => climberBot('sakin', 'gaz', { full: true })); assert.ok(calm.over && calm.score >= calm.stars[2], calm.score); assert.ok(Math.abs(calm.climber_.a) < 1.2, 'sakin sürümde araba devrilmez');
});
test('tepe arabası: elle ve ok tuşlarıyla her sürüm oynanır, sayılar bozulmaz', () => {
  let s = 31; for (const by of ['el', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Climber.RULES)) { const g = seeded(s++, () => climberBot(mode, by, { W, H, late: 4, secs: 60 })); assert.ok(g.score >= g.stars[0], `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'a', 'vx', 'vy', 'w']) assert.ok(Number.isFinite(g.climber_[k]), k); }
  const g = new Game('climber', 800, 600, null, { touch: true, mode: 'klasik' }), t = new Touch(), go = (n = 1) => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; go(40); t.press(1, 700, 400); go(60); assert.equal(g.climberGas, 1); assert.ok(g.climber_.vx > 2, g.climber_.vx); t.press(2, 100, 400); go(); assert.equal(g.climberGas, -1, 'son basan parmak geçerli'); t.release(2); t.release(1); go(2); assert.equal(g.climberGas, 0);
});
test('tepe arabası: araba yere gömülmez, ters kalınca can gider ve doğrulur, pil yakıtı doldurur', () => {
  for (const s of [1, 2, 3]) seeded(s, () => climberBot('klasik', 'gaz', { secs: 90, stop: g => { const Q = g.climber_; if (Q) for (const o of [-1, 1]) { const x = Q.x + Math.cos(Q.a) * o * Climber.AXLE, y = Q.y + Math.sin(Q.a) * o * Climber.AXLE; assert.ok(y > Climber.ground(Q, x) - .15, `${s}: ${x.toFixed(1)} m`); } return false; } }));
  const g = seeded(6, () => climberBot('klasik', 'gaz', { secs: 1 })), Q = g.climber_; Q.a = Math.PI; Q.inv = 0; for (let i = 0; i < 6; i++) g.update(1 / 60, []); assert.equal(g.lives, 2); for (let i = 0; i < 150; i++) g.update(1 / 60, []); assert.equal(g.lives, 2); assert.ok(Math.abs(Q.a) < .6, Q.a); Q.fuel = .3; Q.cells = [{ x: Q.x, y: Q.y + .2 }]; const p = g.score; g.update(1 / 60, []); assert.equal(Q.fuel, 1); assert.ok(g.score >= p + 2);
});
test('tepe arabası: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => climberBot('klasik', 'gaz', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.climber_.x, g.climber_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.climber), Object.keys(Climber.RULES), l); assert.ok(o.play.climberRush && o.play.climberCalm && o.play.touch.climber && o.games.climber); }
});

// Uzay kalkanı: sp geminin en çok hızı, err nişan hatası, by oynama biçimi. Yapay oyuncu en öndeki taşın biraz önüne gider.
const meteorBot = (mode, by = 'sürükle', { W = 1280, H = 720, sp = 4, err = .8, idle = false, secs = 600, stop = () => false } = {}) => {
  const g = new Game('meteor', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), h = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: W / 2, y: H * .55 })), c: { x: W / 2, y: H * .55 } }; g.wait = 0; let to = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.meteor_; let v = 0; if (Q && !idle) { if (i % 30 === 0) { const m = [...Q.rocks].sort((a, b) => a.r - b.r || Math.abs(Meteor.spot(Q, a).x - Q.x) - Math.abs(Meteor.spot(Q, b).x - Q.x))[0]; if (m) { const p = Meteor.spot(Q, m); to = p.x + Q.dir * 1.2 * p.z / Meteor.LIGHT + (Math.random() - .5) * err; } } const d = Math.max(-Meteor.HALF, Math.min(Meteor.HALF, to)) - Q.want; v = Math.sign(d) * Math.min(Math.abs(d), sp / 60); }
    if (by === 'sürükle') { g.meteorBy = v; g.update(1 / 60, []); } else if (by === 'el') { h.c.x += v / Meteor.HALF * Math.min(W, H * 1.2) * .32; for (const p of h.l) p.x = h.c.x; g.update(1 / 60, [h]); } else { t.key('ArrowLeft', v < -.04, g); t.key('ArrowRight', v > .04, g); g.update(1 / 60, t.hands(g, 1 / 60)); }
  }
  return g;
};
test('uzay kalkanı: iyi oynayan yıldız alır, duran da biter, sakin sürümde parça düşmez', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => meteorBot('klasik')); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); assert.ok(g.over, 'dalgalar hızlanır, oyun biter'); const none = seeded(s, () => meteorBot('klasik', 'sürükle', { idle: true })); assert.ok(none.over, 'duranın da oyunu biter'); assert.ok(none.score < none.stars[1], none.score); }
  let bits = 0; const calm = seeded(4, () => meteorBot('sakin', 'sürükle', { sp: 2.5, err: 1.2, stop: g => { bits += g.meteor_?.bits.length || 0; return false; } })); assert.equal(bits, 0); assert.ok(calm.over && calm.score >= calm.stars[0], calm.score);
});
test('uzay kalkanı: elle ve ok tuşlarıyla her sürüm oynanır, basınca gemi sıçramaz', () => {
  let s = 31; for (const by of ['el', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Meteor.RULES)) { const g = seeded(s++, () => meteorBot(mode, by, { W, H, secs: 60 })); assert.ok(g.score >= 40, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'z', 'ox', 'bank']) assert.ok(Number.isFinite(g.meteor_[k]), k); assert.ok(Math.abs(g.meteor_.x) <= Meteor.HALF); }
  const g = new Game('meteor', 800, 600, null, { touch: true, mode: 'klasik' }), t = new Touch(), go = (n = 1) => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; go(); t.press(1, 700, 300); go(); assert.equal(g.meteor_.want, 0); t.move(1, 600, 300); go(); assert.ok(g.meteor_.want < -1, g.meteor_.want); const w = g.meteor_.want; t.release(1); go(); t.press(2, 750, 300); go(); assert.ok(Math.abs(g.meteor_.want - w) < .01);
});
test('uzay kalkanı: ışık taşı dağıtır, demirli taş iki vuruş ister, kalkan parçayı tutar, üsse varan sıra can götürür', () => {
  const make = (rocks, o = {}) => { const g = new Game('meteor', 1280, 720, null, { touch: true, mode: 'klasik' }); g.wait = 0; g.update(1 / 60, []); Object.assign(g.meteor_, { rocks: rocks.map(m => ({ c: 2.5, r: 0, hp: 1, hard: false, hit: 0, s: .5, ...m })), come: 0, z: 8, ox: 0, bits: [], shots: [], fire: 9, wait: 99, dir: 1, ...o }); return g; }, run = (g, n) => { while (n--) g.update(1 / 60, []); }, shot = () => ({ x: 0, z: 6, vx: 0 });
  const a = seeded(1, () => { const g = make([{}, { c: 0, r: 3 }], { shots: [shot()] }); run(g, 12); return g; }); assert.equal(a.score, 1); assert.equal(a.meteor_.rocks.length, 1); const b = seeded(1, () => { const g = make([{ hp: 2, hard: true }, { c: 0, r: 3 }], { shots: [shot()] }); run(g, 12); return g; }); assert.equal(b.score, 0); assert.equal(b.meteor_.rocks[0].hp, 1);
  const c = seeded(2, () => { const g = make([{ r: 4 }], { bits: [{ x: 0, z: 4, v: 5, s: 0 }] }); run(g, 30); return g; }); assert.equal(c.lives, 3); assert.equal(c.meteor_.domes[1].hp, 3); const d = seeded(2, () => { const g = make([{ r: 4 }], { bits: [{ x: 1.7, z: 4, v: 5, s: 0 }], x: 1.7, want: 1.7 }); run(g, 60); return g; }); assert.equal(d.lives, 2);
  const e = seeded(3, () => { const g = make([{ r: 0 }, { r: 1 }], { z: 1.4 }); run(g, 2); return g; }); assert.equal(e.lives, 2); assert.ok(Meteor.spot(e.meteor_, e.meteor_.rocks[0]).z > 12); const f = seeded(3, () => { const g = make([{}], { shots: [shot()] }); run(g, 12); return g; }); assert.equal(f.score, 6); assert.equal(f.meteor_.no, 1);
});
test('uzay kalkanı: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => meteorBot('klasik', 'sürükle', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.meteor_.x, g.meteor_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.meteor), Object.keys(Meteor.RULES), l); assert.ok(o.play.meteorRush && o.play.meteorCalm && o.play.touch.meteor && o.games.meteor); }
});

// Kancalı robot: rel ipin bırakıldığı açı, off sapması, by oynama biçimi. Yapay oyuncu robot ileri yükselirken bırakır, biraz sonra yeniden tutar.
const fistHand = (shut, W, H) => ({ id: 1, hs: 90, c: { x: W / 2, y: H / 2 }, l: handUp(shut ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], W / 2, H * .6, 90) });
const swingBot = (mode, by = 'dokun', { W = 1280, H = 720, off = .25, idle = false, secs = 600, stop = () => false } = {}) => {
  const g = new Game('swing', W, H, null, { touch: by !== 'el', mode }), t = new Touch(); g.wait = 0; let hold = false, was = false, rel = .72, wait = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.swing_; if (Q && !idle) { if (Q.auto && !hold) hold = Q.t > .3; else if (hold && Q.on && Q.a > rel && Q.w > 0) { hold = false; wait = .2 + Math.random() * off * .5; rel = .72 + (Math.random() - .5) * off; } else if (!hold && !Q.on && (wait -= 1 / 60) <= 0 && !Q.lift) hold = true; }
    if (by === 'el') { g.update(1 / 60, [fistHand(hold, W, H)]); continue; } if (hold !== was) { if (by === 'tuş') t.key(' ', hold, g); else if (hold) t.press(1, W / 2, H / 2); else t.release(1); was = hold; } g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('kancalı robot: iyi oynayan yıldız alır, duran da biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => swingBot('klasik', 'dokun', { off: .5 })); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const none = seeded(s, () => swingBot('klasik', 'dokun', { idle: true })); assert.ok(none.over, 'duranın da oyunu biter'); assert.ok(none.score < none.stars[0], none.score); }
  const late = seeded(4, () => swingBot('klasik', 'dokun', { off: .9 })); assert.ok(late.over, 'halkalar seyrekleşir, oyun biter');
});
test('kancalı robot: yumrukla, dokunarak ve tuşla her sürüm oynanır', () => {
  let s = 51; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Swing.RULES)) { const g = seeded(s++, () => swingBot(mode, by, { W, H, secs: 40 })); assert.ok(g.swing_.best >= 12, `${mode} ${by} ${W}: ${g.swing_.best}`); for (const k of ['x', 'y', 'vx', 'vy', 'a', 'w', 'len']) assert.ok(Number.isFinite(g.swing_[k]), k); }
  assert.ok(Swing.curled(fistHand(true, 800, 600).l) < 1.2); assert.ok(Swing.curled(fistHand(false, 800, 600).l) > 1.5); assert.ok(Swing.curled(Array.from({ length: 21 }, () => ({ x: 5, y: 5 }))) > 1.5, 'bozuk el yumruk sayılmaz');
});
test('kancalı robot: bırakınca ileri uçar, çatlak halkada ip kopar, çiçek zıplatır, suya düşmek can götürür', () => {
  const make = (mode = 'klasik') => { const g = new Game('swing', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); return g; }, run = (g, n, h) => { while (n--) { g.swingHold = h; g.update(1 / 60, []); } };
  const a = seeded(1, () => { const g = make(); run(g, 1, true); while (g.swing_.a < .7) run(g, 1, true); run(g, 1, false); return g; }); assert.equal(a.swing_.on, null); assert.ok(a.swing_.vx > 3 && a.swing_.vy > 1); run(a, 12, false); run(a, 30, true); assert.ok(a.swing_.best >= 1); assert.ok(a.score >= 1);
  const b = seeded(2, () => { const g = make(); g.swing_.on.kind = 'catlak'; run(g, Math.ceil(Swing.WEAK * 60) + 2, true); return g; }); assert.ok(b.swing_.rings[0].gone > 0, 'ip kopar'); const c = seeded(2, () => { const g = make('sakin'); run(g, 600, true); return g; }); assert.ok(c.swing_.on, 'sakin sürümde ip kopmaz');
  const d = seeded(3, () => { const g = make(), Q = g.swing_; Object.assign(Q, { on: null, auto: false, x: 3, y: 4, vx: 0, vy: 0, blooms: [{ x: 3, y: .95, w: 1.5, push: 0, at: 0 }], cells: [], hoops: [] }); run(g, 50, false); return g; }); assert.ok(d.swing_.vy > 0); assert.equal(d.lives, 3);
  const e = seeded(3, () => { const g = make(), Q = g.swing_; Object.assign(Q, { on: null, auto: false, x: 3, y: 4, vx: 0, vy: 0, blooms: [], cells: [], hoops: [] }); run(g, 50, false); return g; }); assert.equal(e.lives, 2); run(e, 90, false); assert.ok(e.swing_.on && e.swing_.auto, 'ip geri çeker'); const f = seeded(3, () => { const g = make(), Q = g.swing_; Object.assign(Q, { on: null, auto: false, x: 3, y: 5, vx: 6, vy: 2, hoops: [{ x: 4, y: 5.2, done: false }], cells: [] }); run(g, 20, false); return g; }); assert.equal(f.score, 5);
});
test('kancalı robot: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => swingBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.swing_.x, g.swing_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.swing), Object.keys(Swing.RULES), l); assert.ok(o.play.swingRush && o.play.swingCalm && o.play.touch.swing && o.games.swing); }
});

// --- Bahçe Sudokusu ---
const sudokuGame = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('sudoku', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1, hands) => { while (n--) g.update(1 / 60, hands || (touch ? t.hands(g, 1 / 60) : [])); }, tap = p => { t.press(9, p.x, p.y); step(2); t.release(9); step(3); }; g.wait = 0; g.met = true; step(2); const Q = () => g.sudoku_, home = v => g.sudokuHome(v - 1), gaps = () => Q().B.flatMap((v, i) => v ? [] : [i]), done = () => { for (let i; Q().phase === 'oyna' && (i = gaps()[0]) !== undefined;) { tap(home(Q().S[i])); tap(g.sudokuAt(i)); if (g.chosen) tap({ x: 3, y: 3 }); } }; return { g, t, Q, step, tap, home, gaps, done }; };

test('bahçe sudokusu: her tahta kurala uyar, boşu tam sayıdadır ve tahminsiz çözülür', () => {
  for (const [mode, L] of Object.entries(SUDOKU)) for (let s = 0; s < 12; s++) L.gaps.forEach((n, r) => seeded(s * 7 + r + 1, () => {
    const { B, S } = sudokuPuzzle(mode, r); assert.equal(B.filter(v => !v).length, n, mode); for (const set of sudokuGroups(L)) for (const q of set) assert.equal(new Set(q.map(i => S[i])).size, L.n, mode); assert.ok(S.every(v => v >= 1 && v <= L.n)); assert.deepEqual(sudokuSolve(B, L, L.n > 4), S, mode); assert.ok(B.every((v, i) => !v || v === S[i]));
  }));
  // Çözüm tektir: bütün olasılıkları deneyen ayrı bir sayaçla.
  const count = (B, L) => { const i = B.indexOf(0); if (i < 0) return 1; let n = 0; for (const v of sudokuFits(B, L, i)) { B[i] = v; n += count(B, L); B[i] = 0; if (n > 1) break; } return n; }; for (const mode of ['resim', 'dort', 'alti']) for (let s = 1; s < 9; s++) seeded(s, () => { const { B } = sudokuPuzzle(mode, 1); assert.equal(count([...B], SUDOKU[mode]), 1, mode); });
  const L = SUDOKU.dort, B = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; assert.deepEqual([3, 12, 5, 10].map(i => sudokuClash(B, L, i, 1)?.kind), [0, 1, 2, undefined]); assert.equal(sudokuNext(B, L), null);
});

test('bahçe sudokusu: önce taşa ya da önce yere dokunarak ve sürükleyerek konur, yanlış taş oturmaz', () => {
  for (const [W, H] of [[1280, 720], [768, 1024], [640, 1280]]) for (const mode of ['resim', 'alti', 'dokuz']) {
    const { g, t, Q, step, tap, home, gaps } = sudokuGame(mode, W, H), [a, b, c] = gaps(), S = Q().S; tap(home(S[a])); assert.equal(g.chosen?.v, S[a]); tap(g.sudokuAt(a)); assert.equal(Q().B[a], S[a], `${mode} ${W}`); assert.equal(g.score, SUDOKU_FIRST); if (g.chosen) tap({ x: 3, y: 3 }); assert.equal(g.chosen, null);
    tap(g.sudokuAt(b)); assert.equal(Q().pick, b); const wrong = Q().things.find(k => k.v !== S[b] && g.sudokuLeft(k.v))?.v; if (wrong) tap(home(wrong)); else g.sudokuPut(b, S[b] % Q().L.n + 1); assert.equal(Q().B[b], 0); assert.equal(g.score, SUDOKU_FIRST); assert.ok(Q().no < 1); assert.ok(ORGAN_T.sudokuWords.slice(2, 6).includes(g.sudokuWord()));
    const h = home(S[b]), p = g.sudokuAt(b); step(40); t.press(3, h.x, h.y); step(3); t.move(3, (h.x + p.x) / 2, (h.y + p.y) / 2); step(3); t.move(3, p.x, p.y); step(20); assert.equal(Q().over_, b); t.release(3); step(2); assert.equal(Q().B[b], S[b]); assert.equal(g.score, SUDOKU_FIRST + SUDOKU_AGAIN);
    if (c !== undefined) { tap(g.sudokuAt(c)); tap(home(S[c])); assert.equal(Q().B[c], S[c]); assert.equal(g.chosen, null, 'yere önce dokunana taş yapışmaz'); }
  }
});

test('bahçe sudokusu: bütün tahtalar bitince oyun biter, hatasız oynayan üç yıldız alır, takılana yer parlar', () => {
  for (const mode of Object.keys(SUDOKU)) { const { g, Q, step, done } = sudokuGame(mode), L = SUDOKU[mode], sum = L.gaps.reduce((a, b) => a + b, 0); L.gaps.forEach((_, r) => { assert.equal(Q().round, r); done(); assert.equal(Q().phase, 'bitti'); assert.equal(g.sudokuWord(), ORGAN_T.sudokuWords[r < L.gaps.length - 1 ? 6 : 7]); step(230); }); assert.ok(g.over, mode); assert.equal(g.score, sum * SUDOKU_FIRST + L.gaps.length * SUDOKU_FULL); assert.ok(g.score >= g.stars[2]); assert.ok(sum * SUDOKU_AGAIN + L.gaps.length * SUDOKU_FULL >= g.stars[0] && sum * SUDOKU_AGAIN + L.gaps.length * SUDOKU_FULL < g.stars[1], mode); }
  const { g, Q, step } = sudokuGame('resim'); step(60 * 10); const { at, v } = Q().tip; assert.equal(Q().S[at], v); assert.equal(Q().B[at], 0); assert.equal(g.sudokuWord(), ORGAN_T.sudokuWords[10]); g.sudokuPut(at, v); assert.equal(Q().tip, null);
});

test('bahçe sudokusu: kamerada çimdikle taşınır, kaybolan el taş koymaz, sayı tuşları taşı seçer', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) { const { g, Q, step, gaps, home } = sudokuGame('resim', W, H, false), hs = 90, hand = (p, shut, lost = false) => { const l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y + hs, z: 0 })); l[8] = { x: p.x, y: p.y, z: 0 }; l[0] = { x: p.x, y: p.y + hs * 1.7, z: 0 }; l[9] = { x: p.x, y: p.y + hs * .7, z: 0 }; l[4] = { x: p.x + (shut ? 4 : hs * .9), y: p.y, z: 0 }; return [{ id: 1, lost, hs, l, c: { x: p.x, y: p.y + hs * .6 }, pc: { x: p.x, y: p.y + hs * .6 } }]; }, i = gaps()[0], v = Q().S[i], a = home(v), b = g.sudokuAt(i);
    step(60, hand(a, false, true)); assert.equal(g.grips.size, 0); step(8, hand(a, false)); step(12, hand(a, true)); assert.equal(g.grips.size, 1); for (let k = 1; k <= 20; k++) step(1, hand({ x: a.x + (b.x - a.x) * k / 20, y: a.y + (b.y - a.y) * k / 20 }, true)); step(20, hand(b, true)); assert.equal(Q().over_, i); step(30, hand(b, false)); assert.equal(Q().B[i], v, `${W}`); }
  const { g, t, Q, step, tap, gaps } = sudokuGame('dokuz'), i = gaps()[0], v = Q().S[i]; t.key(String(v), true, g); step(2); t.key(String(v), false, g); step(2); assert.equal(g.chosen?.v, v); tap(g.sudokuAt(i)); assert.equal(Q().B[i], v);
});

test('bahçe sudokusu: her ekrana sığar, biten taş alınmaz, ekran dönünce sürer, on dilin yazıları tamdır', async () => {
  for (const touch of [true, false]) for (const mode of Object.keys(SUDOKU)) for (const [W, H] of [[1280, 720], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [768, 1024]]) { const { g } = sudokuGame(mode, W, H, touch), P = g.sudokuPlace(), T = P.tray, low = T.y + T.rows * T.g / 2, name = `${mode} ${W}x${H} ${touch}`; assert.ok(P.x > 0 && P.x + P.w < W && T.x - T.cols * T.g / 2 > 0 && T.x + T.cols * T.g / 2 < W, name); assert.ok(low < (touch ? H : W > H ? H * .9 : H - g.U * .2), name + low); if (W > H) assert.ok(T.x - T.cols * T.g / 2 > P.x + P.w + g.U * .03, name); else assert.ok(T.y - T.rows * T.g / 2 > P.y + P.w + g.U * .04, name); assert.ok(P.w > g.U * .44 && P.s > g.U * .057, name + P.w / g.U); assert.equal(g.turned(H, W).sudoku_, g.sudoku_); }
  const { g, Q, step, tap, home } = sudokuGame('dort'); const v = 1; Q().S.forEach((k, i) => { if (k === v) Q().B[i] = v; }); step(2); tap(home(v)); assert.equal(g.chosen, null);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(o.play.sudokuWords).size, 11, l); assert.deepEqual(Object.keys(o.play.versions.sudoku), Object.keys(SUDOKU), l); }
});

// Roket çantası: yapay oyuncu önündeki engelin geniş tarafına, engel yoksa sıradaki pile yönelir. by oynama biçimi, err elinin sapması, every kaç karede bir karar verdiği.
const jetWant = Q => { const x = Q.d, o = Q.bars.filter(b => !b.off && b.x > x - 1.5 && b.x < x + 7).sort((a, b) => a.x - b.x)[0], n = Q.drones.find(d => d.warn <= 0 && d.x > x - .5 && d.x < x + 7.7); let y; if (n) y = n.y > 4.3 ? n.y - 2.6 : n.y + 2.2; else if (o) { const h = o.w ? o.l / 2 : Math.abs(Math.sin(o.a)) * o.l / 2, up = Jet.HIGH - o.y - h, down = o.y - h; y = up > down ? (Jet.HIGH + o.y + h) / 2 : down / 2; } else { const c = Q.cells.filter(c => c.x > x + .6 && !c.got).sort((a, b) => a.x - b.x)[0]; y = c ? c.y : 3; } return Math.max(0, Math.min(Jet.TOP, y - Jet.MID)); };
const jetBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .3, every = 6, idle = false, secs = 900, stop = () => false } = {}) => {
  const g = new Game('jetpack', W, H, null, { touch: by !== 'el', mode }), t = new Touch(); g.wait = 0; let want = 2, on = false, was = false;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.jetpack_; if (Q && !idle) { if (i % every === 0) want = jetWant(Q) + (Math.random() - .5) * 2 * err; on = Q.y + Q.vy * .22 < want; }
    if (by === 'el') { const y = H * (.80 - .58 * want / Jet.TOP); g.update(1 / 60, idle ? [] : [{ id: 1, hs: 90, c: { x: W / 2, y }, l: handUp([1, 1, 1, 1, 1], W / 2, y, 90) }]); continue; }
    if (on !== was) { if (by === 'tuş') t.key(' ', on, g); else if (on) t.press(1, W / 2, H / 2); else t.release(1); was = on; } g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('roket çantası: iyi oynayan yıldız alır, duranın oyunu biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => jetBot('klasik')); assert.ok(g.over, 'hız artar, oyun biter'); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const none = seeded(s, () => jetBot('klasik', 'dokun', { idle: true })); assert.ok(none.over, 'duranın da oyunu biter'); assert.ok(none.score < none.stars[0], none.score); }
});
test('roket çantası: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 71; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Jet.RULES)) { const g = seeded(s++, () => jetBot(mode, by, { W, H, secs: 40 })); assert.ok(g.score >= 25, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['d', 'v', 'y', 'vy', 'fire']) assert.ok(Number.isFinite(g.jetpack_[k]), k); assert.ok(g.jetpack_.y >= 0 && g.jetpack_.y <= Jet.TOP); }
});
test('roket çantası: çarpan can kaybeder, kalkan korur, sakin sürüm bitmez, mıknatıs çeker', () => {
  const make = (mode = 'klasik') => { const g = new Game('jetpack', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); Object.assign(g.jetpack_, { made: 1e6, bars: [], cells: [], drones: [], gifts: [] }); return g; }, run = (g, n, on = false) => { while (n--) { g.jetpackFire = on; g.update(1 / 60, []); } }, drone = g => g.jetpack_.drones.push({ x: g.jetpack_.d + 2, y: Jet.MID, v: 4, warn: 0, at: 0 });
  const a = make(); drone(a); run(a, 60); assert.equal(a.lives, 2); assert.ok(a.jetpack_.inv > 0, 'kısa süre dokunulmaz'); const b = make(); b.jetpack_.shield = true; drone(b); run(b, 60); assert.equal(b.lives, 3); assert.equal(b.jetpack_.shield, false); const c = make('sakin'); for (let i = 0; i < 6; i++) { drone(c); run(c, 150); } assert.ok(!c.over, 'sakin sürüm çarpınca bitmez');
  const far = m => { const g = make(); g.jetpack_.magnet = m; g.jetpack_.cells.push({ x: g.jetpack_.d + 3, y: 4.2 }); run(g, 70); return g.score; }; assert.equal(far(0), 0); assert.equal(far(5), 1); const d = make(); run(d, 40, true); assert.ok(d.jetpack_.y > 1); run(d, 200, true); assert.equal(d.jetpack_.y, Jet.TOP); run(d, 120); assert.equal(d.jetpack_.y, 0);
});
test('roket çantası: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => jetBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.jetpack_.d, g.jetpack_.d); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.jetpack), Object.keys(Jet.RULES), l); assert.ok(o.play.jetpackRush && o.play.jetpackCalm && o.play.touch.jetpack && o.games.jetpack); }
});

// Ritim zıplayışı: yapay oyuncu engelin adımında dokunur; err saniye olarak en çok sapması, by oynama biçimi.
const beatBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .05, idle = false, secs = 600, sound = null, stop = () => false } = {}) => {
  const g = new Game('rhythm', W, H, sound, { touch: by !== 'el', mode }), t = new Touch(); g.wait = 0; let last = -9, aim = null, shut = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.rhythm_; let hit = false; if (Q && !idle) for (const k of [Math.floor(Q.q + .5), Math.floor(Q.q + .5) + 1]) { if (k <= last || !Q.items.some(o => o.n === k && o.kind !== 'davul') || Q.items.some(o => o.n === k && o.kind === 'davul')) continue; aim ??= k + (Math.random() + Math.random() - 1) * err / (60 / Beat.BPM * Q.span / (g.pace || 1)); if (Q.q >= aim) { hit = true; last = k; aim = null; } break; }
    if (by === 'el') { if (hit) shut = 14; g.update(1 / 60, [fistHand(shut-- > 0, W, H)]); continue; } if (hit) { if (by === 'tuş') t.key(' ', true, g); else t.press(1, W / 2, H / 2); } g.update(1 / 60, t.hands(g, 1 / 60)); if (hit) { if (by === 'tuş') t.key(' ', false, g); else t.release(1); }
  }
  return g;
};
test('ritim zıplayışı: vuruşta zıplayan hiçbir engele çarpmaz, her bölüm geçilir', () => {
  for (const s of [3, 6]) { const g = seeded(s, () => beatBot('klasik', 'dokun', { err: 0, secs: 180 })); assert.ok(!g.over && g.lives === 3, `${s}: ${g.lives}`); assert.ok(g.rhythm_.q > 280); }
  for (const p of Beat.PARTS.flat()) { assert.equal(p.length, 8, p); assert.match(p, /[.=]$|k\.$|kk$/); const l = Beat.lay(p, 8); assert.ok(l.every(o => o.q >= 8 && (o.to ?? o.q) <= 16), p); for (const b of l.filter(o => o.kind === 'kutu')) assert.ok(b.to > b.q + .5, p); }
});
test('ritim zıplayışı: iyi oynayan yıldız alır, duranın oyunu biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => beatBot('klasik', 'dokun', { err: .14 })); assert.ok(g.over, 'müzik hızlanır, oyun biter'); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const none = seeded(s, () => beatBot('klasik', 'dokun', { idle: true })); assert.ok(none.over); assert.ok(none.score < none.stars[0], none.score); }
  for (const by of ['dokun', 'el']) for (const mode of ['sure', 'sakin']) { const none = seeded(4, () => beatBot(mode, by, { idle: true })), g = seeded(4, () => beatBot(mode, by)); assert.ok(none.over && none.score < none.stars[0], `${mode} ${by}: ${none.score}`); assert.ok(g.score >= g.stars[0], `${mode} ${by}: ${g.score}`); }
});
test('ritim zıplayışı: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 91; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Beat.RULES)) { const g = seeded(s++, () => beatBot(mode, by, { W, H, secs: 40, err: .04 })); assert.ok(g.score >= 12, `${mode} ${by} ${W}: ${g.score}`); assert.ok(g.lives >= 3 || g.def.lives === 0, `${mode} ${by}`); for (const k of ['q', 'b', 'y', 'vy']) assert.ok(Number.isFinite(g.rhythm_[k]), k); }
});
test('ritim zıplayışı: oyun duyulan müziğe uyar, müzik yoksa kendi vuruşuyla yürür', () => {
  // Müzik oyundan 1,3 vuruş ileride başlar ve her karede kendi saatiyle ilerler.
  let at = 1.3 * 2; const g = new Game('rhythm', 1280, 720, null, { touch: true, mode: 'sakin' }); g.wait = 0; g.sound = { heard: (name, pace) => { assert.equal(name, 'ritim'); return at += Beat.BPM * pace / 60 / 60 * 2 * 1.004; } }; const off = () => { const e = ((at / 2 - g.rhythm_.b) % 1 + 1) % 1; return Math.min(e, 1 - e); };
  g.update(1 / 60, []); assert.ok(off() < .03, off()); for (let i = 0; i < 1800; i++) g.update(1 / 60, []); assert.ok(off() < .05, off()); at += .8; for (let i = 0; i < 300; i++) g.update(1 / 60, []); assert.ok(off() < .05, 'kayan vuruş yeniden tutar');
  const h = new Game('rhythm', 1280, 720, null, { touch: true, mode: 'sakin' }); h.wait = 0; for (let i = 0; i < 600; i++) h.update(1 / 60, []); assert.ok(Math.abs(h.rhythm_.b - 10 * Beat.BPM / 60) < .1);
});
test('ritim zıplayışı: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => beatBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.rhythm_.q, g.rhythm_.q); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.rhythm), Object.keys(Beat.RULES), l); assert.ok(o.play.rhythmRush && o.play.rhythmCalm && o.play.touch.rhythm && o.games.rhythm); }
});

// Kutudan kutuya: yapay oyuncu sıradaki kutunun uzaklığı kadar basılı tutar; err birim olarak en çok sapması, by oynama biçimi.
const leapBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .15, idle = false, secs = 600, stop = () => false } = {}) => {
  const g = new Game('leap', W, H, null, { touch: by !== 'el', mode }), t = new Touch(); g.wait = 0; let goal = null, rest = 0, was = false;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.leap_; if (Q && !idle) { if (goal === null) { if (!Q.fly && !Q.fall && !Q.back && ++rest > 18) { const n = Leap.spot(g.leapNext(Q), Q.t + .8 + Leap.FLY); goal = Math.hypot(n.x - Q.x, n.z - Q.z) + (Math.random() + Math.random() - 1) * err; rest = 0; } } else if (Q.power >= goal - Leap.RATE / 60 || Q.fly || Q.fall) goal = null; }
    const on = goal !== null; if (by === 'el') { g.update(1 / 60, [fistHand(on, W, H)]); continue; } if (on !== was) { if (by === 'tuş') t.key(' ', on, g); else if (on) t.press(1, W / 2, H / 2); else t.release(1); was = on; } g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('kutudan kutuya: iyi oynayan yıldız alır, duranın oyunu biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => leapBot('klasik', 'dokun', { err: .45, secs: 1200 })); assert.ok(g.over, 'kutular küçülür, oyun biter'); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const none = seeded(s, () => leapBot('klasik', 'dokun', { idle: true })); assert.ok(none.over, 'duranın da oyunu biter'); assert.equal(none.score, 0); }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => leapBot(mode)), none = seeded(4, () => leapBot(mode, 'dokun', { idle: true })); assert.ok(g.over && g.score >= g.stars[0], `${mode}: ${g.score}`); assert.ok(none.over); assert.equal(none.score, 0); }
});
test('kutudan kutuya: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 111; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Leap.RULES)) { const g = seeded(s++, () => leapBot(mode, by, { W, H, secs: 40 })); assert.ok(g.score >= 12, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'z', 'power']) assert.ok(Number.isFinite(g.leap_[k]), k); }
});
test('kutudan kutuya: her kutuya yetişilir, kutular üst üste gelmez', () => {
  for (const mode of Object.keys(Leap.RULES)) seeded(9, () => { const g = new Game('leap', 1280, 720, null, { touch: true, mode }), Q = g.leapStart(), R = Leap.RULES[mode]; for (let i = 0; i < 300; i++) g.leapGrow(Q, R); Q.boxes.forEach((o, i) => { const n = Q.boxes[i + 1]; if (!n) return; const d = Math.hypot(n.x - o.x, n.z - o.z); assert.ok(d + (n.amp || 0) + (o.amp || 0) < Leap.FAR, `${mode} ${i}: ${d}`); assert.ok(d - (n.amp || 0) - (o.amp || 0) > (n.size + o.size) / 2, `${mode} ${i}: aralık`); assert.ok(!(n.amp && o.amp), 'iki kayan kutu yan yana gelmez'); }); });
});
test('kutudan kutuya: orta daha çok puan verir, hediye açılır, bekleyen düşer, düşen geri gelir', () => {
  const make = (mode = 'klasik') => { const g = new Game('leap', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); return g; }, run = (g, n, on = false) => { while (n--) { g.leapHold = on; g.update(1 / 60, []); } }, jump = (g, far) => { const Q = g.leap_; run(g, 2); while (Q.power < far - Leap.RATE / 120) run(g, 1, true); run(g, 45); }, gap = g => { const n = g.leapNext(g.leap_); return Math.hypot(n.x - g.leap_.x, n.z - g.leap_.z); };
  const a = make('sakin'); jump(a, gap(a)); assert.equal(a.leap_.at, 1); assert.equal(a.score, 2, 'tam orta'); jump(a, gap(a)); assert.equal(a.score, 5, 'arka arkaya orta artar'); jump(a, gap(a) + .8); assert.equal(a.score, 6, 'kenar 1 puan');
  const b = make('sakin'); jump(b, gap(b)); const s = b.score; b.leapHere(b.leap_).kind = 'hediye'; run(b, 120); assert.equal(b.score, s + 5); run(b, 200); assert.equal(b.score, s + 5, 'bir kez açılır');
  const c = make(); run(c, 60 * 8); assert.equal(c.lives, 3); run(c, 90); assert.equal(c.lives, 2, 'çok beklenen kutu devrilir'); run(c, 120); assert.ok(!c.leap_.fall && c.leap_.y === 0, 'robot geri gelir'); const d = make('sakin'); for (let i = 0; i < 5; i++) { jump(d, 6); run(d, 150); } assert.ok(!d.over, 'sakin sürüm düşünce bitmez'); const e = make('sakin'); run(e, 60 * 20); assert.ok(!e.leap_.fall, 'sakin sürümde kutu devrilmez');
});
test('kutudan kutuya: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => leapBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.leap_.at, g.leap_.at); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.leap), Object.keys(Leap.RULES), l); assert.ok(o.play.leapRush && o.play.leapCalm && o.play.touch.leap && o.games.leap); }
});

// Robot bovling: yapay oyuncu ayakta kalan ön labutun biraz yanına geçer, sonra eli yukarı iter; err birim olarak en çok sapması, by oynama biçimi.
const bowlBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .3, secs = 400, stop = () => false } = {}) => {
  const g = new Game('bowling', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), X = Bowl.LANE - Bowl.BALL * .6, hand = { id: 1, hs: 90 }; g.wait = 0; let goal = null, y = .8, n = -1, down = false;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.bowling_, ready = Q?.phase === 'hazir'; if (ready && n !== Q.n) { n = Q.n; const up = Q.pins.filter(p => !p.down), z = Math.min(...up.map(p => p.z)), f = up.filter(p => p.z < z + .1); goal = Math.max(-X, Math.min(X, f.reduce((a, p) => a + p.x, 0) / f.length + (up.length === 10 ? .2 : 0) + (Math.random() * 2 - 1) * err)); y = .8; }
    const go = ready && Q.at > .7; if (by === 'tuş') { const d = ready ? goal - Q.x : 0; t.key('ArrowRight', d > .04, g); t.key('ArrowLeft', d < -.04, g); t.key(' ', go && Math.abs(d) <= .04 && !Q.power || Q?.power > 0 && Q.power < .5, g); g.update(1 / 60, t.hands(g, 1 / 60)); continue; }
    const wide = by === 'el' ? .62 : .5, x = goal === null ? .5 : .5 + goal / X * wide / 2; y = go ? Math.max(.3, y - .035) : ready ? .8 : y; if (by === 'el') { g.update(1 / 60, [Object.assign(hand, { l: handUp([1, 1, 1, 1, 1], x * W, y * H, 90) })]); continue; }
    if (ready && !down) { t.press(1, x * W, y * H); down = true; } else if (ready) t.move(1, x * W, y * H); else if (down) { t.release(1); down = false; } g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('robot bovling: puan gerçek bovling gibi sayılır', () => {
  const sum = r => Bowl.frames(r).at(-1).sum; assert.equal(sum(Array(12).fill(10)), 300); assert.equal(sum(Array(21).fill(5)), 150); assert.equal(sum(Array(20).fill(4)), 80); assert.equal(sum([10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1]), 167);
  for (const r of [Array(12).fill(10), Array(21).fill(5), Array(20).fill(4)]) { assert.equal(Bowl.next(r), null); assert.ok(Bowl.next(r.slice(0, -1))); } assert.deepEqual(Bowl.next([]), { frame: 0, fresh: true }); assert.deepEqual(Bowl.next([3]), { frame: 0, fresh: false }); assert.deepEqual(Bowl.next([3, 7]), { frame: 1, fresh: true }); assert.deepEqual(Bowl.next([...Array(9).fill(10), 10, 4]), { frame: 9, fresh: false }); assert.deepEqual(Bowl.next([...Array(9).fill(10), 4, 6]), { frame: 9, fresh: true });
});
test('robot bovling: labutlar topla ve birbirine çarparak devrilir, dokunulmayan durur', () => {
  const shot = (x, v = 11, o) => { const b = { x, z: .7, vx: 0, vz: v }, p = Bowl.rack(); for (let i = 0; i < 300; i++) Bowl.roll(b, p, 1 / 60, o); for (const q of p) for (const k of ['x', 'z', 'vx', 'vz', 'tilt']) assert.ok(Number.isFinite(q[k])); return [p.filter(q => q.down).length, b]; };
  assert.ok(shot(.2)[0] >= 8); assert.ok(shot(.2)[0] > shot(1.1)[0]); assert.equal(shot(1.7)[0], 0, 'oluktaki top devirmez'); assert.ok(shot(1.7)[1].gutter); assert.ok(!shot(1.7, 11, { rail: true })[1].gutter, 'tampon oluğu kapatır'); assert.ok(shot(1.4, 9, { rail: true })[0] > 0); const idle = Bowl.rack(); for (let i = 0; i < 300; i++) Bowl.roll(null, idle, 1 / 60); assert.deepEqual(idle, Bowl.rack());
  const bend = s => { const b = { x: 0, z: .7, vx: 0, vz: 11 }; for (let i = 0; i < 80; i++) Bowl.roll(b, [], 1 / 60, { steer: s }); return b.x; }; assert.ok(bend(1) > .3 && bend(-1) < -.3, 'top elin gittiği yana kıvrılır');
});
test('robot bovling: iyi oynayan yıldız alır, on tur biter, atmayan puan almaz', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => bowlBot('klasik')); assert.ok(g.over, 'on tur biter'); assert.equal(Bowl.next(g.bowling_.rolls), null); assert.equal(g.score, Bowl.frames(g.bowling_.rolls).at(-1).sum, 'puan tabloyla aynı'); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => bowlBot(mode)); assert.ok(g.over && g.score >= g.stars[0], `${mode}: ${g.score}`); const none = new Game('bowling', 1280, 720, null, { touch: true, mode }), t = new Touch(); none.wait = 0; for (let i = 0; i < 60 * 95; i++) none.update(1 / 60, t.hands(none, 1 / 60)); assert.ok(none.over); assert.equal(none.score, 0); }
});
test('robot bovling: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 131; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Bowl.RULES)) { const g = seeded(s++, () => bowlBot(mode, by, { W, H, secs: 40 })); assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); assert.ok(Math.abs(g.bowling_.x) <= Bowl.LANE); }
});
test('robot bovling: kısa dokunuş bir top atar, basılı kalan parmak yeniden atmaz, sakin duran el atmaz', () => {
  const g = new Game('bowling', 1280, 720, null, { touch: true, mode: 'sure' }), t = new Touch(), run = n => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; run(30); t.press(1, 640, 500); run(4); assert.equal(g.bowling_.phase, 'hazir'); t.release(1); run(2); assert.equal(g.bowling_.phase, 'atis'); run(30); t.press(2, 640, 500); run(400); assert.equal(g.bowling_.phase, 'hazir'); const n = g.bowling_.n; t.release(2); run(60); assert.equal(g.bowling_.n, n); assert.equal(g.bowling_.phase, 'hazir', 'top yoldayken başlayan dokunuş atmaz');
  const h = new Game('bowling', 1280, 720, null, { mode: 'sure' }); const hand = { id: 1, hs: 90 }; h.wait = 0; for (let i = 0; i < 600; i++) { const x = 640 + 200 * Math.sin(i / 30), y = 400 + 30 * Math.sin(i / 20); h.update(1 / 60, [Object.assign(hand, { l: handUp([1, 1, 1, 1, 1], x, y, 90) })]); } assert.equal(h.bowling_.phase, 'hazir'); assert.equal(h.bowling_.n, 0);
});
test('robot bovling: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => bowlBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.deepEqual(t.bowling_.rolls, g.bowling_.rolls); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.bowling), Object.keys(Bowl.RULES), l); assert.ok(o.play.bowlingRush && o.play.bowlingCalm && o.play.bowlingStrike && o.play.bowlingSpare && o.play.touch.bowling && o.games.bowling); }
});

// --- Blok Bahçesi ---
const blocksGame = (mode, W = 1280, H = 720, touch = true) => { const g = new Game('blocks', W, H, null, { touch, mode }), t = new Touch(), step = (n = 1, hands) => { while (n--) g.update(1 / 60, hands || (touch ? t.hands(g, 1 / 60) : [])); }, tap = p => { t.press(9, p.x, p.y); step(2); t.release(9); step(3); }; g.wait = 0; g.met = true; step(2); return { g, t, Q: () => g.blocks_, step, tap }; };
const blockDrop = (g, m, q) => { const { n } = g.blocks_.L, a = g.blocksAt(q.r * n + q.c), b = g.blocksAt((q.r + m.h - 1) * n + q.c + m.w - 1); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + g.blocksLift(m, g.blocksPlace()) }; };

test('blok bahçesi: biçimler tekrarsızdır, verilen üç parça her zaman bir sırayla sığar', () => {
  assert.equal(new Set(PIECES.flat().map(p => p.cells.join('|'))).size, PIECES.flat().length); for (const p of PIECES.flat()) assert.ok(p.cells.every(([y, x]) => y < p.h && x < p.w)); assert.deepEqual([1, 2, 3].map(blockWorth), [4, 12, 24]); assert.deepEqual([0, 2, 9].map(blockReward), [30, 20, 10]); assert.equal(linesOf(8).length, 16);
  for (const [mode, L] of Object.entries(BLOCKS)) for (let s = 1; s < 25; s++) seeded(s, () => { const B = Array.from({ length: L.n * L.n }, () => Math.random() < .4 ? 1 : 0); for (const l of fullLines(B, L.n)) B[l[0]] = 0; const three = dealBlocks(B, mode); assert.equal(three.length, 3); assert.ok(allFit(B, L.n, three, { v: 1e5 }), `${mode} ${s}`); });
  for (let s = 1; s < 25; s++) seeded(s, () => { for (const k of BLOCKS.pil.pils) { const { B, pil } = blockGarden(8, k); assert.equal(pil.size, k); assert.ok([...pil].every(i => B[i])); assert.equal(fullLines(B, 8).length, 0); } });
});

test('blok bahçesi: dokunarak, sürükleyerek ve klavyeyle konur, dolu yere oturmaz, tutulan parçanın yeri yanar', () => {
  for (const [W, H] of [[1280, 720], [768, 1024], [640, 1280]]) for (const mode of Object.keys(BLOCKS)) seeded(W + mode.length, () => {
    const { g, t, Q, step, tap } = blocksGame(mode, W, H), n = Q().L.n, name = `${mode} ${W}`; Q().B.fill(0); Q().pil.clear(); let m = Q().hand[0], q = blockPlaces(Q().B, n, m).at(-1); tap(g.blocksHome(0)); assert.equal(g.chosen, m, name); assert.equal(g.blocksWord(), ORGAN_T.blocksWords[12]); assert.deepEqual([...Q().fits].sort((a, b) => a - b), [...Q().B.keys()].filter(i => blockPlaces(Q().B, n, m).some(p => p.at.includes(i)))); tap(g.blocksAt(q.at[0])); assert.equal(Q().B[q.at[0]], m.c + 1, name); assert.equal(Q().B.filter(v => v).length, m.cells.length, name); assert.equal(g.chosen, null);
    Q().B.fill(0); m = Q().hand[1]; q = blockPlaces(Q().B, n, m)[0]; const h = g.blocksHome(1), p = blockDrop(g, m, q); step(40); t.press(3, h.x, h.y); step(3); t.move(3, (h.x + p.x) / 2, (h.y + p.y) / 2); step(3); t.move(3, p.x, p.y); step(20); assert.deepEqual(Q().over_?.at, q.at, name); t.release(3); step(2); assert.ok(q.at.every(i => Q().B[i] === m.c + 1), name);
    Q().B.fill(0); Q().B[n + 1] = 1; m = Q().hand[2]; t.key('3', true, g); step(2); t.key('3', false, g); step(2); assert.equal(g.chosen, m, name); tap(g.blocksAt(n + 1)); assert.equal(m.gone, undefined); assert.equal(g.chosen, m); assert.equal(g.blocksWord(), ORGAN_T.blocksWords[4]); q = blockPlaces(Q().B, n, m).at(-1); tap(g.blocksAt(q.at[0])); assert.equal(m.gone, true, name); assert.equal(Q().hand.filter(k => !k.gone).length, 3, 'üçü bitince yenileri gelir');
  });
});

test('blok bahçesi: dolan sıralar kalkar, birlikte dolanlar daha çok kazandırır, piller toplanır', () => {
  const { g, Q } = blocksGame('sakin'), one = { ...PIECES[0][0], slot: 0, c: 0 }; Q().B.fill(0); for (let i = 1; i < 8; i++) Q().B[i] = Q().B[i * 8] = 2; Q().B[63] = 3; g.blocksPut(one, blockPlaces(Q().B, 8, one).find(q => q.at[0] === 0)); assert.equal(g.score, 12); assert.equal(Q().count, 2); assert.deepEqual(Q().B.flatMap((v, i) => v ? [i] : []), [63]); assert.equal(g.blocksWord(), ORGAN_T.blocksWords[3].replace('{n}', 2));
  const p = blocksGame('pil'), P = p.Q(); P.B.fill(0); P.pil = new Set([2, 60]); P.B[60] = 1; for (let i = 1; i < 8; i++) P.B[i] = 2; p.g.blocksPut(one, blockPlaces(P.B, 8, one).find(q => q.at[0] === 0)); assert.equal(P.count, 1); assert.equal(p.g.score, 6); assert.deepEqual([...P.pil], [60]);
});

test('blok bahçesi: yer kalmazsa robot açar ve piller kalır, yalnızca klasikte oyun biter', () => {
  const full = (Q, n) => { Q.B = Array.from({ length: n * n }, (_, i) => (i % n + (i / n | 0)) % n ? 1 : 0); Q.hand = Q.hand.map(m => ({ ...m, ...PIECES[4][0] })); };
  for (const mode of ['minik', 'sakin', 'pil']) { const { g, Q, step } = blocksGame(mode), n = Q().L.n; full(Q(), n); if (mode === 'pil') { Q().pil = new Set([1, 9]); } const pil = [...Q().pil], score = g.score; g.blocksCheck(); assert.equal(Q().phase, 'yer'); assert.equal(g.blocksWord(), ORGAN_T.blocksWords[5]); for (let i = 0; i < 1200 && (Q().phase !== 'oyna'); i++) step(); assert.equal(Q().phase, 'oyna', mode); assert.ok(Q().helps > 0); assert.ok(g.blocksHand().some(m => blockPlaces(Q().B, n, m).length)); assert.ok(pil.every(i => Q().B[i] && Q().pil.has(i))); assert.equal(g.score, score); assert.equal(g.over, false); }
  const { g, Q, step } = blocksGame('klasik'); full(Q(), 8); g.blocksCheck(); assert.equal(Q().phase, 'son'); assert.equal(g.blocksWord(), ORGAN_T.blocksWords[6]); step(160); assert.ok(g.over);
});

test('blok bahçesi: hedef dolunca oyun biter, dikkatli oynayan rasgele koyandan çok yıldız alır, bekleyene yer parlar', () => {
  const play = (mode, good) => { const { g, Q, step } = blocksGame(mode); for (let k = 0; k < 3000 && !g.over; k++) { if (Q().phase !== 'oyna') { step(10); continue; } const hand = g.blocksHand(), all = good ? null : hand.flatMap(p => blockPlaces(Q().B, Q().L.n, p).map(q => ({ p, ...q }))), b = good ? bestBlock(Q().B, Q().L.n, hand) : all[Math.random() * all.length | 0]; g.blocksPut(b.p, b); step(2); } return g; };
  const mid = a => a.sort((x, y) => x - y)[a.length >> 1]; for (const mode of Object.keys(BLOCKS)) { const run = good => mid(Array.from({ length: 9 }, (_, s) => seeded(s + 1, () => { const g = play(mode, good); assert.ok(g.over, mode); assert.ok(good || mode === 'klasik' || g.score >= g.stars[0], `${mode} ${g.score}`); return g.score; }))), a = run(true), b = run(false), { stars } = blocksGame(mode).g; assert.ok(a >= stars[1], `${mode} ${a}`); assert.ok(b < stars[2] + 12 && (mode === 'minik' || a > b), `${mode} ${a} ${b}`); }
  const { g, Q, step } = blocksGame('minik'); step(60 * 9); const { m, at } = Q().tip; assert.ok(at.every(i => !Q().B[i]) && Q().hand.includes(m)); assert.equal(g.blocksWord(), ORGAN_T.blocksWords[10]); g.blocksPut(m, { at }); assert.equal(Q().tip, null);
});

test('blok bahçesi: kamerada çimdikle taşınır, kaybolan el parça almaz', () => {
  for (const [W, H] of [[1280, 720], [640, 1280]]) seeded(4, () => { const { g, Q, step } = blocksGame('minik', W, H, false), hs = 90, hand = (p, shut, lost = false) => { const l = Array.from({ length: 21 }, () => ({ x: p.x, y: p.y + hs, z: 0 })); l[8] = { x: p.x, y: p.y, z: 0 }; l[0] = { x: p.x, y: p.y + hs * 1.7, z: 0 }; l[9] = { x: p.x, y: p.y + hs * .7, z: 0 }; l[4] = { x: p.x + (shut ? 4 : hs * .9), y: p.y, z: 0 }; return [{ id: 1, lost, hs, l, c: { x: p.x, y: p.y + hs * .6 }, pc: { x: p.x, y: p.y + hs * .6 } }]; }, m = Q().hand[0], q = blockPlaces(Q().B, 5, m)[0], a = g.blocksHome(0), b = blockDrop(g, m, q);
    step(60, hand(a, false, true)); assert.equal(g.grips.size, 0); step(8, hand(a, false)); step(12, hand(a, true)); assert.equal(g.grips.size, 1); for (let k = 1; k <= 20; k++) step(1, hand({ x: a.x + (b.x - a.x) * k / 20, y: a.y + (b.y - a.y) * k / 20 }, true)); step(20, hand(b, true)); assert.deepEqual(Q().over_?.at, q.at); step(30, hand(b, false)); assert.equal(m.gone, true, `${W}`); assert.ok(q.at.every(i => Q().B[i])); });
});

test('blok bahçesi: her ekrana sığar, on dilin yazıları tamdır', async () => {
  for (const touch of [true, false]) for (const mode of Object.keys(BLOCKS)) for (const [W, H] of [[1280, 720], [1280, 590], [960, 720], [640, 1280], [720, 1280], [640, 960], [768, 1024]]) { const { g } = blocksGame(mode, W, H, touch), P = g.blocksPlace(), T = P.tray, low = T.y + T.g / 2, name = `${mode} ${W}x${H} ${touch}`; assert.ok(P.x > 0 && P.x + P.w < W && T.x - 1.5 * T.g > 0 && T.x + 1.5 * T.g < W, name); assert.ok(low < (touch ? H : W > H ? H * .9 : H - g.U * .2), name + low); if (W > H) assert.ok(T.x - 1.5 * T.g > P.x + P.w, name); else assert.ok(T.y - T.g / 2 > P.y + P.w, name); assert.ok(P.w > g.U * .44, name); }
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.equal(new Set(o.play.blocksWords).size, 13, l); assert.ok(o.play.blocksWords[3].includes('{n}'), l); assert.deepEqual(Object.keys(o.play.versions.blocks), Object.keys(BLOCKS), l); }
});

// Potaya at: yapay oyuncu potanın top varınca duracağı yere nişan alır, sonra eli yukarı iter; err birim olarak en çok sapması, by oynama biçimi.
const hoopBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .4, secs = 600, stop = () => false } = {}) => {
  const g = new Game('hoops', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; let off = 0, y = .8, n = -1, down = false, x = .5;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.hoops_, ready = Q?.phase === 'hazir'; if (ready && n !== Q.n) { n = Q.n; off = (Math.random() + Math.random() - 1) * err; y = .8; } const goal = Q ? g.hoopsRing(Q, Q.t + Hoop.FLY + .2).x + off : 0, go = ready && Q.at > .6 && Q.slide >= 1;
    if (by === 'tuş') { const d = ready ? goal - Q.x : 0; t.key('ArrowRight', d > .04, g); t.key('ArrowLeft', d < -.04, g); t.key(' ', go && Math.abs(d) <= .06 && !Q.power, g); g.update(1 / 60, t.hands(g, 1 / 60)); continue; }
    if (y > .79) x = .5 + goal / Hoop.WIDE * (by === 'el' ? .7 : .62) / 2; y = go ? Math.max(.3, y - .035) : ready ? .8 : y; if (by === 'el') { g.update(1 / 60, [Object.assign(hand, { l: handUp([1, 1, 1, 1, 1], x * W, y * H, 90) })]); continue; }
    if (ready && !down) { t.press(1, x * W, y * H); down = true; } else if (ready) t.move(1, x * W, y * H); else if (down) { t.release(1); down = false; } g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('potaya at: tam nişan girer, yandan geçen girmez, panyadan seken girebilir', () => {
  const shot = (dx, off = 0, rim = .52, h = { x: .4, y: Hoop.TOP, z: 5 }) => { const b = Hoop.aim({ ...h, x: h.x + dx }, off), hits = []; for (let i = 0; i < 200; i++) { Hoop.fly(b, h, rim, 1 / 60, who => hits.push(who)); for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz']) assert.ok(Number.isFinite(b[k])); assert.ok(b.y >= Hoop.BALL - 1e-6); } return [!!b.in, !!b.rim, hits]; };
  assert.deepEqual(shot(0).slice(0, 2), [true, false], 'tam nişan çembere değmeden girer'); assert.ok(shot(0)[2].includes('file')); for (const d of [-1, 1]) assert.equal(shot(d)[0], false); assert.ok([.02, .04, .06, .08, .10].some(o => { const r = shot(0, o); return r[0] && r[2].includes('panya'); }), 'panyadan giren atış var'); assert.equal(shot(.5)[0], false); assert.equal(shot(.3, 0, .64)[0], true, 'geniş çember affeder');
});
test('potaya at: iyi oynayan yıldız alır, kötü oynayanın oyunu biter, atmayan puan almaz', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => hoopBot('klasik', 'dokun', { err: .55, secs: 1500 })); assert.ok(g.over, `${s}: kaçan toplar oyunu bitirir`); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const bad = seeded(s, () => hoopBot('klasik', 'dokun', { err: 3 })); assert.ok(bad.over && bad.score < bad.stars[1], bad.score); }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => hoopBot(mode)); assert.ok(g.over && g.score >= g.stars[0], `${mode}: ${g.score}`); const none = new Game('hoops', 1280, 720, null, { touch: true, mode }), t = new Touch(); none.wait = 0; for (let i = 0; i < 60 * 95; i++) none.update(1 / 60, t.hands(none, 1 / 60)); assert.ok(none.over); assert.equal(none.score, 0); }
});
test('potaya at: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 151; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Hoop.RULES)) { const g = seeded(s++, () => hoopBot(mode, by, { W, H, secs: 40, err: .3 })); assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); assert.ok(Math.abs(g.hoops_.x) <= Hoop.WIDE); }
});
test('potaya at: kısa dokunuş bir top atar, basılı kalan parmak yeniden atmaz, sakin duran el atmaz, sakin sürüm bitmez', () => {
  const g = new Game('hoops', 1280, 720, null, { touch: true, mode: 'sure' }), t = new Touch(), run = n => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; run(30); t.press(1, 640, 300); run(4); assert.equal(g.hoops_.phase, 'hazir'); t.release(1); run(2); assert.equal(g.hoops_.phase, 'atis'); run(20); t.press(2, 640, 300); run(200); assert.equal(g.score, 3, 'ortaya dokunuş tam girer'); assert.equal(g.hoops_.phase, 'hazir'); const n = g.hoops_.n; t.release(2); run(40); assert.equal(g.hoops_.n, n); assert.equal(g.hoops_.phase, 'hazir');
  const h = new Game('hoops', 1280, 720, null, { mode: 'sure' }), hand = { id: 1, hs: 90 }; h.wait = 0; for (let i = 0; i < 600; i++) { const x = 640 + 200 * Math.sin(i / 30), y = 400 + 30 * Math.sin(i / 20); h.update(1 / 60, [Object.assign(hand, { l: handUp([1, 1, 1, 1, 1], x, y, 90) })]); } assert.equal(h.hoops_.n, 0); assert.equal(h.hoops_.phase, 'hazir');
  const c = seeded(6, () => hoopBot('sakin', 'dokun', { err: 5, secs: 60 })); assert.ok(!c.over, 'sakin sürüm kaçırınca bitmez');
});
test('potaya at: pota hep erişilir yerdedir', () => {
  for (const mode of Object.keys(Hoop.RULES)) seeded(9, () => { let h = null; for (let n = 0; n < 300; n++) { h = Hoop.place(n, Hoop.RULES[mode], h); for (let t = 0; t < 12; t += .5) { const r = Hoop.ring(h, t); assert.ok(Math.abs(r.x) <= Hoop.WIDE - .1, `${mode} ${n}: ${r.x}`); assert.ok(r.z >= 4.4 && r.z <= 6.1 && Math.abs(r.y - Hoop.TOP) < .3); } if (mode === 'sakin') assert.equal(h.amp, 0); } });
});
test('potaya at: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => hoopBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.hoops_.made, g.hoops_.made); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.hoops), Object.keys(Hoop.RULES), l); assert.ok(o.play.hoopsRush && o.play.hoopsCalm && o.play.hoopsFire && o.play.touch.hoops && o.games.hoops); }
});

// Mini golf: yapay oyuncu birkaç vuruş dener (kafasında yuvarlar), deliğe yol olarak en çok yaklaşanı seçer, sonra elini err kadar şaşırır.
const golfWay = L => { if (L.way) return L.way; const at = new Map(L.cells.map(c => [c.x + ',' + c.z, c])), way = new Map([[L.hole.x + ',' + L.hole.z, 0]]), list = [[L.hole.x, L.hole.z]]; while (list.length) { const [x, z] = list.shift(), d = way.get(x + ',' + z); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (z + b); if (at.has(k) && at.get(k).k !== 'w' && !way.has(k)) { way.set(k, d + 1); list.push([x + a, z + b]); } } } return L.way = way; };
const golfFar = (L, b) => { let m = 99; for (const c of L.cells) { const d = Math.hypot(c.x - b.x, c.z - b.z); if (d < 1.01) m = Math.min(m, d + (golfWay(L).get(c.x + ',' + c.z) ?? 99)); } return Math.min(m, m < 2 ? Math.hypot(L.hole.x - b.x, L.hole.z - b.z) : 99); };
const golfRun = (L, from, a, p, t, cup) => { const v = 1.1 + (Golf.FAST - 1.1) * p, b = { ...from, vx: Math.sin(a) * v, vz: Math.cos(a) * v, qx: from.x, qz: from.z }; for (let u = 0; u < 12 && !b.in && !b.wet && (u < .2 || !Golf.still(L, b)); u += .1) Golf.roll(L, b, .1, { t: t + u, cup }); return b; };
const golfBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .02, tries = 45, secs = 400, stop = () => false } = {}) => {
  const g = new Game('golf', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }, S = Math.min(W, H) * (by === 'el' ? .30 : .36); g.wait = 0; let n = -1, plan = null, k = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.golf_, R = g.golfRules(), ready = Q?.phase === 'hazir'; if (ready && n !== Q.n * 10 + Q.no) { n = Q.n * 10 + Q.no; k = 0; let best = 1e9; for (let j = 0; j < tries; j++) { const a = j < 8 ? Q.face + (j % 2 ? .02 : -.02) * (j >> 1) : j < tries / 2 ? Q.face + (Math.random() - .5) * 1.2 : Math.random() * 7, p = .15 + .85 * Math.random(), b = golfRun(Q.hole, Q.ball, a, p, Q.clock + .8 * (R.slow || 1), R.cup), d = b.in ? -1 : b.wet ? 50 : golfFar(Q.hole, b); if (d < best) { best = d; plan = { a, p }; if (b.in) break; } } plan = { a: plan.a + (Math.random() + Math.random() - 1) * err, p: Math.min(1, Math.max(.14, plan.p * (1 + (Math.random() + Math.random() - 1) * err * 2))) }; }
    if (ready) k++; const u = Math.min(1, k / 20) * (plan?.p || 0) * S, x = W / 2 - Math.sin(plan?.a || 0) * u, y = H / 2 + Math.cos(plan?.a || 0) * u, down = ready && k > 2 && k < 34;
    if (by === 'tuş') { const d = ready ? Math.atan2(Math.sin(plan.a - Q.face), Math.cos(plan.a - Q.face)) : 0, held = g.golfPad?.held || 0; if (!held) { t.key('ArrowRight', d > .02, g); t.key('ArrowLeft', d < -.02, g); } t.key(' ', ready && Math.abs(d) <= .03 && held < plan.p * 1.1, g); g.update(1 / 60, t.hands(g, 1 / 60)); continue; }
    if (by === 'el') { g.update(1 / 60, [Object.assign(hand, { l: handUp(down ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], x, y, 90) })]); continue; }
    if (ready && k === 3) t.press(1, x, y); else if (down) t.move(1, x, y); else if (ready && k === 34) t.release(1); g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
const COURSES = Golf.COURSE.flat().flatMap(m => [Golf.lay(m), Golf.lay(m, true)]);
test('mini golf: her sahada top, delik ve deliğe giden yol vardır', () => {
  assert.equal(Golf.COURSE.length, Golf.HOLES); for (const L of COURSES) { const name = L.map.join('/'); assert.ok(L.start && L.hole, name); assert.ok(L.map.every(r => r.length === L.w), name); assert.ok((golfWay(L).get(L.start.x + ',' + L.start.z) ?? 99) < 30, name); assert.ok(L.par === 2 || L.par === 3); for (const w of L.walls) assert.ok(w.every(Number.isFinite), name); }
});
test('mini golf: top sahadan çıkmaz ve hep durur', () => {
  let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (const L of COURSES) for (let i = 0; i < 24; i++) { const a = r() * 7, v = 2 + r() * (Golf.FAST - 2), b = { ...L.start, vx: Math.sin(a) * v, vz: Math.cos(a) * v, qx: L.start.x, qz: L.start.z }; let u = 0; for (; u < 14 && !b.in && !b.wet && (u < .2 || !Golf.still(L, b)); u += 1 / 60) { Golf.roll(L, b, 1 / 60, { t: u + i }); assert.ok(Number.isFinite(b.x + b.z)); assert.notEqual(Golf.kind(L, b.x, b.z), ' ', `${L.map.join('/')} ${a} ${v}`); } assert.ok(u < 14, `${L.map.join('/')} durmadı ${a} ${v}`); }
});
test('mini golf: puan vuruş sayısına göre azalır', () => { assert.equal(Golf.worth(3, 1), 10); assert.equal(Golf.worth(2, 2), 6); assert.equal(Golf.worth(3, 2), 8); assert.equal(Golf.worth(2, 3), 4); assert.equal(Golf.worth(2, 7), 1); });
test('mini golf: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 31; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Golf.RULES)) { const g = seeded(s++, () => golfBot(mode, by, { W, H, tries: 20, err: .05 })); assert.ok(g.over, `${mode} ${by} ${W}: biter`); assert.ok(g.score >= g.stars[0], `${mode} ${by} ${W}: ${g.score}`); if (mode === 'klasik') { assert.equal(g.golf_.card.length, Golf.HOLES); assert.equal(g.golf_.card.reduce((a, b) => a + b), g.score); } }
});
test('mini golf: az çekiş ve kaybolan el vurmaz, suya düşen top geri gelir, çok vuruşta sıradaki deliğe geçilir', () => {
  const g = new Game('golf', 1280, 720, null, { touch: true, mode: 'klasik' }), t = new Touch(), run = n => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; run(120); const Q = g.golf_; assert.equal(Q.phase, 'hazir'); t.press(1, 640, 300); run(5); t.move(1, 645, 310); run(5); t.release(1); run(5); assert.equal(Q.shots, 0); run(60 * 20); assert.ok(!g.over); assert.equal(g.score, 0);
  Q.hole = Golf.lay(Golf.COURSE[3][0]); Q.ball = { ...Q.hole.start, vx: 0, vz: 0 }; for (let i = 0; i < 7; i++) { assert.equal(Q.shots, i); g.golfHit(Q, .62, Math.atan2(-1.6, 3)); run(300); if (i < 6) { assert.equal(Q.phase, 'hazir'); assert.deepEqual([Q.ball.x, Q.ball.z], [Q.hole.start.x, Q.hole.start.z]); } } assert.deepEqual(Q.card, [0]); assert.equal(Q.no, 1);
  const c = new Game('golf', 1280, 720, null, { mode: 'klasik' }), hand = { id: 1, hs: 90 }, el = (n, y, shut) => { while (n--) c.update(1 / 60, y == null ? [] : [Object.assign(hand, { l: handUp(shut ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], 640, y, 90) })]); }; c.wait = 0; el(120, 300, false); assert.equal(c.golf_.shots, 0); el(10, 300, true); el(10, 420, true); assert.ok(c.golf_.power > .3); el(20, null); assert.equal(c.golf_.shots, 0, 'görüntüden çıkan el vurmaz');
});
test('mini golf: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => golfBot('klasik', 'dokun', { stop: g => g.golf_?.no > 1 })), t = g.turned(720, 1280, {}); assert.equal(t.golf_.no, g.golf_.no); assert.deepEqual(t.golf_.card, g.golf_.card); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.golf), Object.keys(Golf.RULES), l); assert.ok(o.play.golfRush && o.play.golfCalm && o.play.golfAce && o.play.touch.golf && o.games.golf); }
});

// --- Bulut Kulesi ---
// Yapay oyuncu: katın kulenin üstüne geleceği anı err saniye (vinçte birim) yanılarak yakalar.
const towerBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .08, secs = 500, stop = () => false } = {}) => {
  const g = new Game('tower', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }, R = Kule.RULES[mode]; g.wait = 0; g.met = true; let turn = '', off = 0, old = 0, down = false, x = W / 2, fist = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.tower_, P = g.towerPlace(); let go = false;
    if (Q) {
      const id = `${Q.floors.length}.${g.lives}`; if (id !== turn) { turn = id; off = (Math.random() + Math.random() - 1) * err; } const top = g.towerTop(Q), v = (Q.x - old) * 60; old = Q.x;
      if (R.drive) { x = P.x + (top - Q.cx) * P.s; go = Q.phase === 'sal' && (Q.at > .5 && Math.abs(Q.x - top) < .12 + Math.abs(off) && Math.abs(v) < .8 || Q.at > 5); }
      else { const b = Math.min(R.beat[2], R.beat[0] + R.beat[1] * Q.floors.length), at = s => Q.cx + Math.sin(Q.p + b * s) * Kule.SWING; go = Q.phase === 'sal' && Q.at > .3 && (at(off) - top) * (at(off + 1 / 60) - top) <= 0; }
    }
    if (by === 'el') { if (go) fist = 12; const f = fist-- > 0 ? 0 : 1, hx = W / 2 + (x - W / 2) / P.s / 2.6 * Math.min(W, H * 1.2) * .3; const l = handUp([f, f, f, f, f], hx, H * .6, 90); g.update(1 / 60, [Object.assign(hand, { l, c: { x: hx, y: H * .6 } })]); continue; }
    if (by === 'tuş') { if (R.drive && Q) { const d = (x - P.x) / P.s - Q.want; t.key('ArrowRight', d > .06, g); t.key('ArrowLeft', d < -.06, g); } t.key(' ', go, g); }
    else if (R.drive) { if (go && down) { t.release(1); down = false; } else if (!down && Q?.phase === 'sal') { t.press(1, x, H / 2); down = true; } else if (down) t.move(1, x, H / 2); }
    else { if (down) { t.release(1); down = false; } if (go) { t.press(1, W / 2, H / 2); down = true; } }
    g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('bulut kulesi: iyi oynayan yıldız alır, kötü oynayanın oyunu biter, hiç dokunmayan puan almaz', () => {
  for (const s of [3, 7, 11]) { const g = seeded(s, () => towerBot('klasik', 'dokun', { err: .3 })); assert.ok(g.over, `${s}: oyun biter`); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const bad = seeded(s, () => towerBot('klasik', 'dokun', { err: 1.5 })); assert.ok(bad.over && bad.score < g.score, `${s}: ${bad.score} ${g.score}`); }
  for (const mode of ['vinc', 'sakin']) { const g = seeded(5, () => towerBot(mode)); assert.ok(g.over && g.score >= g.stars[0], `${mode}: ${g.score}`); assert.equal(g.tower_.floors.length, Kule.RULES[mode].goal); assert.equal(g.tower_.floors.at(-1).kind, Kule.ROOF, 'son parça çatıdır'); }
  for (const mode of Object.keys(Kule.RULES)) { const g = seeded(2, () => towerBot(mode, 'dokun', { secs: 0 })), t = new Touch(); for (let i = 0; i < 3600; i++) g.update(1 / 60, t.hands(g, 1 / 60)); assert.equal(g.score, 0); assert.equal(g.tower_.floors.length, 0); assert.ok(!g.over); }
});
test('bulut kulesi: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 61; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Kule.RULES)) { const g = seeded(s++, () => towerBot(mode, by, { W, H, secs: 60 })); assert.ok(g.tower_.floors.length >= 10, `${mode} ${by} ${W}: ${g.tower_.floors.length} kat`); }
});
test('bulut kulesi: tam üstüne konan kat hizalanır, kenara konan kayık kalır, boşa düşen can götürür', () => {
  const land = (mode, d) => { const g = new Game('tower', 1280, 720, null, { touch: true, mode }), R = Kule.RULES[mode]; g.wait = 0; g.update(1 / 60, []); const Q = g.tower_; g.towerLand(Q, R, { kind: 0, x: 0, vy: -9 }, 0); g.towerLand(Q, R, { kind: 1, x: d, vy: -9 }, 1); return [Q.floors.length, Q.floors.at(-1).x, g.lives, Q.junk.length, g.score]; };
  assert.deepEqual(land('klasik', .15), [2, 0, 3, 0, 3]); assert.deepEqual(land('klasik', .8), [2, .8, 3, 0, 2]); assert.deepEqual(land('klasik', 1.3), [1, 0, 2, 1, 1]); assert.deepEqual(land('sakin', .8), [2, .4, 0, 0, 2]); assert.deepEqual(land('sakin', 1.5).slice(2, 4), [0, 1], 'sakin sürüm can almaz');
});
test('bulut kulesi: basılı kalan parmak ve kapalı kalan yumruk yeni kat bırakmaz, kısa dokunuş vinci yalnızca çağırır', () => {
  const g = new Game('tower', 1280, 720, null, { touch: true, mode: 'sakin' }), t = new Touch(), run = (g, n) => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; run(g, 60); t.press(1, 640, 300); run(g, 400); assert.equal(g.tower_.floors.length, 1); t.release(1); run(g, 60); assert.equal(g.tower_.floors.length, 1);
  const v = new Game('tower', 1280, 720, null, { touch: true, mode: 'vinc' }); v.wait = 0; run(v, 60); t.press(2, 900, 300); run(v, 4); t.release(2); run(v, 90); assert.equal(v.tower_.floors.length, 0); assert.ok(v.tower_.x > 1, 'vinç parmağın yerine gider');
  const h = new Game('tower', 1280, 720, null, { mode: 'sakin' }), hand = { id: 1, hs: 90, c: { x: 640, y: 400 } }, see = (f, n) => { while (n--) h.update(1 / 60, [Object.assign(hand, { l: handUp([f, f, f, f, f], 640, 400, 90) })]); }; h.wait = 0; h.met = true; see(0, 200); assert.equal(h.tower_.floors.length, 0, 'baştan kapalı el saymaz'); see(1, 20); see(0, 400); assert.equal(h.tower_.floors.length, 1); see(1, 20); see(0, 5); assert.equal(h.tower_.phase, 'dus', 'el açılıp kapanınca yenisi düşer');
});
test('bulut kulesi: ekran dönünce kule durur, düz çizim hatasızdır, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => towerBot('klasik', 'dokun', { stop: g => g.tower_?.floors.length >= 9 })), t = g.turned(720, 1280, {}); assert.equal(t.tower_.floors.length, 9); assert.equal(t.score, g.score); assert.ok(t.towerPlace().s > 0);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.tower), Object.keys(Kule.RULES), l); assert.equal(o.play.towerWords.length, 10, l); assert.ok(o.play.towerDrive && o.play.touch.tower && o.games.tower); }
});

// --- Can bitince oynayan sahne ---
test('can bitince sonuçtan önce kısa sahne oynar, süre bitince ve kendi sahnesi olan oyunda oynamaz', async () => {
  const end = (id, mode, lost) => { const g = new Game(id, 1280, 720, null, { touch: true, mode }); g.wait = 0; if (lost) { g.lives = 1; g.lose(); } else g.finish(); return g; };
  for (const [id, mode] of [['slice', 'klasik'], ['aim', 'kolay'], ['ball', 'klasik'], ['simon']]) {
    const g = end(id, mode, true); assert.ok(g.over, id); assert.ok(g.endAt > g.clock + 2, `${id}: sonuç sahneden sonra gelir`); const seen = []; g.fallen = () => seen.push('sahne'); g.result = () => seen.push('sonuç');
    const x = new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 9 }) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: () => true }); g[id + 'Draw'] = null; g.items = []; g.draw(x, 1 / 60); for (let i = 0; i < 200; i++) g.update(1 / 60, []); g.draw(x, 1 / 60); assert.deepEqual(seen, ['sahne', 'sonuç'], id);
    const t = end(id, mode, true).turned(720, 1280, {}); assert.ok(t.fell != null && t.endAt > t.clock, `${id}: ekran dönünce sahne sürer`);
  }
  assert.equal(end('pop', 'klasik', false).fell, null, 'süre bitince can sahnesi yok'); for (const d of GAMES.filter(g => g.ownEnd)) {
    const three = new Game(d.id, 1280, 720, null, { touch: true, mode: d.modes[0].id }); three.wait = 0; three.view = { scene: { shoot() {} } }; three.lives = 0; three.finish(); assert.equal(three.fell, null, d.id);
    const flat = new Game(d.id, 1280, 720, null, { touch: true, mode: d.modes[0].id }); flat.wait = 0; flat.lives = 0; if (!flat.def.lives) continue; flat.finish(); assert.equal(flat.fell != null, d.goal !== false, `${d.id}: üç boyut yoksa ortak sahne oynar, hayvanlarda hiç oynamaz`); }
  for (const l of LANGS) assert.ok((await import(`../src/i18n/diller/${l}.js`)).default.play.noLives, l);
});
test('can sahnesi hatasız çizilir ve resmi önceden yüklenir', () => {
  const g = new Game('slice', 720, 1280, null, { touch: true, mode: 'klasik' }), calls = [], x = new Proxy({ globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : (...a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), String(k)); calls.push(k); }, set: (o, k, v) => { o[k] = v; if (k === 'globalAlpha') assert.ok(v >= 0 && v <= 1.0001, `saydamlık ${v}`); return true; } }); g.wait = 0; g.lives = 1; g.lose();
  for (let i = 0; i < 170; i++) { g.clock = g.fell + i / 60; g.fallen(x, () => calls.push('yazı')); } assert.ok(calls.includes('yazı')); assert.ok(artOf('slice').includes('robot-uzgun') && artOf('aim').includes('robot-uzgun')); assert.ok(!artOf('gears').includes('robot-uzgun'));
});
// Penaltı ustası: yapay oyuncu kalecinin vuruş anında duracağı yeri bekler, boş köşeye vurur; err metre olarak en çok sapması.
const penBot = (mode, by = 'dokun', { W = 1280, H = 720, err = .3, secs = 600, stop = () => false } = {}) => {
  const g = new Game('penalty', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; let n = -1, off = [0, 0, 1], down = false, shut = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.penalty_, ready = Q?.phase === 'hazir', M = Q && Pen.keeper(Q.made, g.penaltyRules()), at = Q ? Math.sin(Q.sway + M.w * Pen.RUN) * M.amp : 0; if (ready && n !== Q.n) { n = Q.n; const r = () => Math.random() + Math.random() - 1; off = [r() * err, r() * err * .5, .5 + Math.random() * .9]; }
    const to = { x: (at > 0 ? -2 : 2) + off[0], y: Math.min(Pen.HIGH, Math.max(Pen.LOW, off[2] + off[1])) }, wall = Q && g.penaltyWall(Q, g.penaltyRules(), Q.t + Pen.RUN + .33), free = !wall || Math.abs(wall.x - to.x / 2) > .55, go = ready && (Q.at > .7 && Math.abs(at) > M.amp * .6 && free && Math.abs(Q.aim.x - to.x) < .15 || Q.at > 6);
    if (by === 'tuş') { const dx = ready ? to.x - Q.aim.x : 0, dy = ready ? to.y - Q.aim.y : 0; t.key('ArrowRight', dx > .06, g); t.key('ArrowLeft', dx < -.06, g); t.key('ArrowUp', dy > .06, g); t.key('ArrowDown', dy < -.06, g); t.key(' ', go, g); g.update(1 / 60, t.hands(g, 1 / 60)); continue; }
    if (by === 'el') { if (go) shut = 14; const x = W * (.5 + to.x / Pen.FAR * .30), y = H * (.66 - (to.y - Pen.LOW) / (Pen.HIGH - Pen.LOW) * .36); g.update(1 / 60, [Object.assign(hand, { l: handUp(shut-- > 0 ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], x, y, 90) })]); continue; }
    const p = g.penaltyPoint(to.x, to.y, Pen.GOAL.z); if (ready && !down && Q.at > .1 && Q.n >= shut) { t.press(1, p.x, p.y); down = true; } else if (down && go) { t.release(1); down = false; shut = Q.n + 1; } else if (down) t.move(1, p.x, p.y); g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('penaltı ustası: boş köşe goldür, kaleciye giden tutulur, direğe değen döner, falso topu kıvırır', () => {
  const shot = (to, K, curve = 0, wall = null) => { const b = Pen.kick(to), hits = []; for (let i = 0; i < 100; i++) { Pen.fly(b, 1 / 60, { K, wall, curve, hit: who => hits.push(who) }); for (const k of ['x', 'y', 'z']) assert.ok(Number.isFinite(b[k])); assert.ok(b.y >= Pen.BALL - 1e-6); if (b.done === 'gol') assert.ok(b.z <= Pen.GOAL.z + Pen.GOAL.deep + 1e-6); } return [b.done, hits, b]; }, K = { x: 0, hx: 0, hy: 1 };
  for (const x of [-2.1, 2.1]) for (const y of [.4, 1, 1.6]) assert.equal(shot({ x, y }, K)[0], 'gol', `${x} ${y}`); assert.ok(shot({ x: 2, y: 1 }, K)[1].includes('file')); assert.equal(shot({ x: .1, y: 1 }, K)[0], 'kaleci'); const post = shot({ x: 2.6, y: 1 }, K); assert.ok(post[1].includes('direk')); assert.notEqual(post[0], 'gol'); assert.equal(shot({ x: 3.2, y: 1 }, K)[0], 'aut'); assert.equal(shot({ x: .4, y: .5 }, null, 0, { x: .2 })[0], 'engel'); assert.equal(shot({ x: 0, y: 1 }, { x: 1.5, hx: 1.5, hy: 1 }, -1)[0], 'gol'); const a = Pen.kick({ x: 0, y: 1 }); for (let i = 0; i < 36; i++) Pen.fly(a, 1 / 60, { curve: 1 }); assert.ok(a.x > .5);
});
test('penaltı ustası: iyi oynayan yıldız alır, rastgele vuran çok ilerleyemez, vurmayan puan almaz', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => penBot('klasik', 'dokun', { err: .3, secs: 1500 })); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); const bad = seeded(s, () => penBot('klasik', 'dokun', { err: 5, secs: 1500 })); assert.ok(bad.over && bad.score < g.stars[2], `${s}: ${bad.score}`); }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => penBot(mode)); assert.ok(g.over && g.score >= g.stars[0], `${mode}: ${g.score}`); const none = new Game('penalty', 1280, 720, null, { touch: true, mode }), t = new Touch(); none.wait = 0; for (let i = 0; i < 60 * 95; i++) none.update(1 / 60, t.hands(none, 1 / 60)); assert.ok(none.over); assert.equal(none.score, 0); }
});
test('penaltı ustası: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 171; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Pen.RULES)) { const g = seeded(s++, () => penBot(mode, by, { W, H, secs: 50 })); assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); }
});
test('penaltı ustası: kısa dokunuş bir kez vurur, basılı parmak ve açık el vurmaz, sakin sürüm bitmez', () => {
  const g = new Game('penalty', 1280, 720, null, { touch: true, mode: 'sure' }), t = new Touch(), run = n => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.wait = 0; run(30); const p = g.penaltyPoint(2, 1, Pen.GOAL.z); t.press(1, p.x, p.y); run(120); assert.equal(g.penalty_.phase, 'hazir'); t.release(1); run(4); assert.equal(g.penalty_.phase, 'kosu'); assert.ok(Math.abs(g.penalty_.to.x - 2) < .1 && Math.abs(g.penalty_.to.y - 1) < .1); run(300); assert.equal(g.penalty_.n, 1); assert.equal(g.score > 0, true); t.press(2, p.x, p.y); t.release(2); run(200); assert.equal(g.penalty_.n, 2, 'çok kısa dokunuş da vurur');
  const h = new Game('penalty', 1280, 720, null, { mode: 'sure' }), hand = { id: 1, hs: 90 }; h.wait = 0; for (let i = 0; i < 400; i++) h.update(1 / 60, [Object.assign(hand, { l: handUp([1, 1, 1, 1, 1], 640 + 250 * Math.sin(i / 30), 340, 90) })]); assert.equal(h.penalty_.n, 0); assert.equal(h.penalty_.phase, 'hazir');
  const c = seeded(6, () => penBot('sakin', 'dokun', { err: 9, secs: 60 })); assert.ok(!c.over, 'sakin sürüm kaçırınca bitmez');
});
test('penaltı ustası: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => penBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.penalty_.made, g.penalty_.made); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.penalty), Object.keys(Pen.RULES), l); assert.ok(o.play.penaltyRush && o.play.penaltyCalm && o.play.penaltyFive && o.play.touch.penalty && o.games.penalty); }
});
// Kar kızağı: yapay oyuncu engele yaklaşınca zıplar, uçuşu yeterse takla atar; late metre olarak en çok zamanlama hatası.
const sledBot = (mode, by = 'dokun', { W = 1280, H = 720, late = .5, flip = true, secs = 600, stop = () => false } = {}) => {
  const g = new Game('sled', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; let n = -1, off = 0, was = false;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.sled_; let on = false; if (Q) {
      const o = Q.things.find(o => o.x + o.w > Q.x - .2); if (o && o.no !== n) { n = o.no; off = (Math.random() * 2 - 1) * late; }
      if (Q.on) { const d = o ? o.x - Q.x : 99; on = !!o && d > -.5 && d < { kaya: 4.6 + off, ucurum: 1.8 + off, rampa: -9 }[o.kind]; }
      else if (flip) { let y = Q.y, vy = Q.vy, x = Q.x, s = 0; while (s < 3 && y > Sled.ground(Q, x)) { vy -= Sled.PULL * .02; y += vy * .02; x += Q.vx * .02; s += .02; } on = Q.flip > .4 ? Q.flip < Math.PI * 2 - .9 : s > 1; }
    }
    if (by === 'el') { g.update(1 / 60, [Object.assign(hand, { l: handUp(on ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], W * .7, H * .5, 90) })]); continue; }
    if (by === 'tuş') t.key(' ', on, g); else if (on && !was) t.press(1, W * .7, H * .6); else if (!on && was) t.release(1); was = on; g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('kar kızağı: yol her zaman geçilebilir, ilk engel rampadır, sakin sürümde yarık yoktur', () => {
  for (const mode of Object.keys(Sled.RULES)) for (const s of [1, 2, 3]) seeded(s, () => { const g = new Game('sled', 1280, 720, null, { touch: true, mode }), Q = g.sledStart(), all = new Map(); for (let x = 0; x < 2500; x += 60) { Q.x = x; g.sledGrow(Q, Sled.RULES[mode]); for (const o of Q.things) all.set(o.no, o); } const L = [...all.values()]; assert.equal(L[0].kind, 'rampa'); assert.ok(L.length > 50); for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; assert.ok(b.x - a.x - a.w > 18, `${mode} ${a.kind} ${b.kind}`); if (b.kind === 'ucurum') { assert.notEqual(mode, 'sakin'); assert.ok(b.w < 9 && a.kind !== 'ucurum'); } } });
});
test('kar kızağı: iyi oynayan yıldız alır, takla puan getirir, dokunmayan çok ilerleyemez', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => sledBot('klasik', 'dokun', { late: 1 })); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); assert.ok(g.bestSeries > 0); const bad = seeded(s, () => sledBot('klasik', 'dokun', { stop: g => { g.sledHold = false; return false; }, late: 0, flip: false, secs: 1 })); while (!bad.over && bad.t < 300) { bad.sledHold = false; bad.update(1 / 60, []); } assert.ok(bad.over && bad.score < bad.mode.stars[0], `${s}: ${bad.score}`); }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => sledBot(mode)); assert.ok(g.over && g.score >= g.stars[0], `${mode}: ${g.score}`); assert.ok(g.t > 85, 'yalnızca süre bitince biter'); }
});
test('kar kızağı: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 191; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Sled.RULES)) { const g = seeded(s++, () => sledBot(mode, by, { W, H, secs: 40 })), Q = g.sled_; assert.ok(g.score >= 25, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'vx', 'vy', 'a', 'flip']) assert.ok(Number.isFinite(Q[k]), k); }
});
test('kar kızağı: çok kısa dokunuş da zıplatır, yerdeyken basılı tutmak bir kez zıplatır, ters düşen devrilir', () => {
  const make = () => { const g = new Game('sled', 1280, 720, null, { touch: true }), t = new Touch(); g.wait = 0; const run = n => { while (n--) g.update(1 / 60, t.hands(g, 1 / 60)); }; run(20); g.sled_.things = []; g.sled_.cells = []; g.sled_.till = 1e9; return [g, t, run]; };
  let [g, t, run] = make(); assert.ok(g.sled_.on); t.press(1, 600, 400); t.release(1); run(3); assert.ok(!g.sled_.on, 'zıpladı'); run(90); assert.ok(g.sled_.on); assert.equal(g.lives, 3);
  [g, t, run] = make(); t.press(1, 600, 400); run(50); assert.ok(g.sled_.flip > 2, 'basılı tutunca döner'); run(200); assert.equal(g.lives, 2, 'dönmeyi bırakmayan devrilir'); run(200); assert.equal(g.lives, 2, 'basılı kalan parmak yeniden zıplatmaz');
});
test('kar kızağı: ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const g = seeded(3, () => sledBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.sled_.x, g.sled_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.sled), Object.keys(Sled.RULES), l); assert.ok(o.play.sledRush && o.play.sledCalm && o.play.touch.sled && o.games.sled); }
});

// --- Gezegen Birleştir ---
// Yapay oyuncu: gezegeni ilk değeceği şey aynısıysa oraya, yoksa en alçak yere bırakır.
const mergeSpot = (Q, kind) => {
  const r = Kap.SIZE[kind], m = Kap.WIDE / 2 - r; let best = -1e9, at = 0; for (let x = -m; x <= m; x += .25) { let y = -r, hit = null; for (const b of Q.balls) { const d = Math.abs(b.x - x), R = r + b.r; if (d < R && b.y - Math.sqrt(R * R - d * d) < y) { y = b.y - Math.sqrt(R * R - d * d); hit = b; } } const v = y + (hit?.kind === kind ? 14 : 0) + Math.random(); if (v > best) { best = v; at = x; } } return at;
};
const mergeBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 400, gap = 1, stop = () => false } = {}) => {
  const g = new Game('merge', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; g.met = true; let n = -1, at = 0, x = W / 2, since = 0, fist = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.merge_, P = g.mergePlace(); let go = false; since += 1 / 60; if (Q && Q.drops !== n && Q.rest <= 0) { n = Q.drops; at = mergeSpot(Q, Q.kind); since = 0; } if (Q && Q.phase === 'oyna' && Q.drops === n) { x = P.x + at * P.s; go = since > gap - .5 && (by === 'dokun' || Math.abs(Q.x - at) < .12); }
    if (by === 'el') { if (go && fist < -8) fist = 10; const f = fist-- > 0 ? 0 : 1, hx = W / 2 + (x - P.x) / P.s / (Kap.WIDE / 2) * Math.min(W, H * 1.2) * .3; g.update(1 / 60, [Object.assign(hand, { l: handUp([f, f, f, f, f], hx, H * .6, 90), c: { x: hx, y: H * .6 } })]); continue; }
    if (by === 'tuş') { const d = Q ? at - Q.want : 0; t.key('ArrowRight', d > .08, g); t.key('ArrowLeft', d < -.08, g); t.key(' ', go && i % 2 === 0, g); }
    else if (go) { t.press(1, x, H / 2); t.release(1); }
    g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('gezegen birleştir: sakin oyun Jüpiter ile biter, klasik ve süreli oyun bitip yıldız verir, dokunmayan puan almaz', () => {
  for (const s of [3, 8]) { const g = seeded(s, () => mergeBot('sakin')); assert.ok(g.over, `${s}: biter`); assert.equal(g.merge_.top, 7); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); }
  let sun = 0; for (let s = 1; s <= 12; s++) { const g = seeded(s, () => mergeBot('klasik')); assert.ok(g.over && g.score >= g.stars[0], `${s}: ${g.score}`); if (g.merge_.top === Kap.SUN) { sun++; assert.ok(g.score >= g.stars[1]); } else assert.equal(g.lives, 0); } assert.ok(sun > 0, 'Güneş yapılabilir');
  const r = seeded(4, () => mergeBot('sure')); assert.ok(r.over && r.score >= r.stars[0], `${r.score}`); const g = seeded(2, () => mergeBot('klasik', 'dokun', { secs: 0 })), t = new Touch(); for (let i = 0; i < 1800; i++) g.update(1 / 60, t.hands(g, 1 / 60)); assert.equal(g.score, 0); assert.equal(g.merge_.balls.length, 0); assert.ok(!g.over);
});
test('gezegen birleştir: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 31; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) { const g = seeded(s++, () => mergeBot('klasik', by, { W, H, secs: 60 })); assert.ok(g.merge_.drops >= 15 && g.merge_.top >= 3, `${by} ${W}: ${g.merge_.drops} gezegen, ${g.merge_.top}`); for (const b of g.merge_.balls) assert.ok(Math.abs(b.x) + b.r < Kap.WIDE / 2 + .25 && b.y + b.r < .25, `${by}: kabın içinde`); }
});
test('gezegen birleştir: aynı iki gezegen bir büyüğü olur, sıra gerçek boy sırasıdır, iki Güneş kaybolur', () => {
  const set = (mode, k) => { const g = new Game('merge', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.merge_, r = Kap.SIZE[k]; g.mergeAdd(Q, k, -Math.min(r, 5 - r), -r); g.mergeAdd(Q, k, Math.min(r, 5 - r), -r); for (let i = 0; i < 90; i++) g.update(1 / 60, []); return g; };
  for (let k = 0; k < 7; k++) { const g = set('klasik', k); assert.deepEqual(g.merge_.balls.map(b => b.kind), [k + 1]); assert.equal(g.score, Kap.worth(k + 1)); }
  const s = set('klasik', 7); assert.equal(s.merge_.phase, 'son'); assert.equal(s.score, Kap.worth(8) + 500); assert.equal(set('sure', 8).merge_.balls.length, 0); assert.ok(Kap.SIZE.every((r, i) => !i || r > Kap.SIZE[i - 1]));
  // NASA'nın yarıçapları (km) ile aynı sıra.
  const km = { merkur: 2440, mars: 3390, venus: 6052, dunya: 6371, neptun: 24622, uranus: 25362, saturn: 58232, jupiter: 69911, gunes: 695700 }; assert.deepEqual(Kap.KINDS, Object.keys(km).sort((a, b) => km[a] - km[b]));
});
test('gezegen birleştir: taşan kap klasikte can götürür, sakinde götürmez, küçükler toplanır', () => {
  for (const [mode, left] of [['klasik', 2], ['sakin', 0]]) { const g = new Game('merge', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.merge_, big = g.mergeAdd(Q, 6, 0, -9); big.im = big.ii = 0; g.mergeAdd(Q, 0, -3, -1); g.mergeAdd(Q, 2, 3, -1); g.mergeAdd(Q, 4, 0, -2); for (let i = 0; i < 400 && Q.word !== 5; i++) g.update(1 / 60, []); assert.equal(Q.word, 5, `${mode}: taşar`); assert.equal(g.lives, left); assert.ok(!g.over); assert.deepEqual(Q.balls.map(b => b.kind), [4]); }
});
test('gezegen birleştir: kapalı kalan yumruk ikinci gezegeni bırakmaz, ekran dönünce kap durur, on dilde yazıları vardır', async () => {
  const h = new Game('merge', 1280, 720, null, { mode: 'sakin' }), hand = { id: 1, hs: 90, c: { x: 640, y: 400 } }, see = (f, n) => { while (n--) h.update(1 / 60, [Object.assign(hand, { l: handUp([f, f, f, f, f], 640, 400, 90) })]); }; h.wait = 0; h.met = true; see(0, 200); assert.equal(h.merge_.drops, 0, 'baştan kapalı el saymaz'); see(1, 20); see(0, 300); assert.equal(h.merge_.drops, 1); see(1, 20); see(0, 5); assert.equal(h.merge_.drops, 2);
  const g = seeded(3, () => mergeBot('klasik', 'dokun', { stop: g => g.merge_?.drops >= 12 })), n = g.merge_.balls.length, t = g.turned(720, 1280, {}); assert.equal(t.merge_.balls.length, n); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.merge), Object.keys(Kap.RULES), l); assert.equal(o.play.mergeWords.length, 10, l); for (const i of [3, 6, 7]) assert.ok(o.play.mergeWords[i].includes('{x}'), l); assert.ok(o.play.mergeCalm && o.play.mergeRush && o.play.touch.merge && o.games.merge); }
});
// Renkleri ayır: çözümün gösterdiği iki tüpü sırayla seçen yapay oyuncu.
const pourBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 900, stop = () => false } = {}) => {
  const g = new Game('pour', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; g.met = true; let wait = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.pour_, free = Q && Q.phase === 'oyna' && !Q.runs.length && wait-- <= 0, m = free && g.pourPlan()?.[0], at = m ? Q.pick === m[0] ? m[1] : m[0] : -1, P = Q && g.pourPlace(), p = at >= 0 ? { x: P.at[at].x, y: P.at[at].y - P.h * P.s * .5 } : null;
    if (by === 'el') { if (at >= 0) wait = 0; const o = p || { x: W * .5, y: H * .99 }, l = handUp([1, 1, 1, 1, 1], o.x, o.y, 90), dx = o.x - l[8].x, dy = o.y - l[8].y; g.update(1 / 60, [Object.assign(hand, { l: l.map(q => ({ ...q, x: q.x + dx, y: q.y + dy })), c: o })]); continue; }
    if (p) { wait = 6; if (by === 'sürükle' && Q.pick < 0) { const a = P.at[m[0]], b = P.at[m[1]], y = -P.h * P.s * .5; t.press(1, a.x, a.y + y); g.update(1 / 60, t.hands(g, 1 / 60)); t.move(1, b.x, b.y + y); g.update(1 / 60, t.hands(g, 1 / 60)); t.release(1); } else if (by === 'tuş') { t.key(String(at + 1), true, g); g.update(1 / 60, t.hands(g, 1 / 60)); t.key(String(at + 1), false, g); } else { t.press(1, p.x, p.y); g.update(1 / 60, t.hands(g, 1 / 60)); t.release(1); } }
    g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
const pourSet = (tubes, mode = 'klasik') => { const g = new Game('pour', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.met = true; g.pourDeal(); g.pour_.tubes = tubes.map((c, i) => g.pourTube(c, false, i)); g.update(1 / 60, []); return g; }, pourWait = (g, n = 150) => { while (n--) g.update(1 / 60, []); };
test('renkleri ayır: yalnızca aynı renge ya da boş tüpe dökülür, sığan kadar akar, dolu tek renkli tüp kapanır', () => {
  const l = [[0, 1, 1], [1, 1, 1], [], [2, 2, 2, 2], [0, 0]]; assert.equal(Tup.flow(l, 0, 1, 4), 1); assert.equal(Tup.flow(l, 0, 2, 4), 2); assert.equal(Tup.flow(l, 0, 4, 4), 0); assert.equal(Tup.flow(l, 3, 2, 4), 0); assert.equal(Tup.flow(l, 2, 0, 4), 0); assert.equal(Tup.flow(l, 0, 0, 4), 0); assert.deepEqual(Tup.pourInto(l, 0, 1, 4).slice(0, 2), [[0, 1], [1, 1, 1, 1]]);
  assert.equal(Tup.solve([[0, 1], [1, 0]], 2), null); assert.ok(Tup.solve([[0, 1], [1, 0], []], 2).length >= 3); assert.equal(Tup.solve([[0, 0], [1, 1], []], 2).length, 0);
  for (let s = 1; s <= 25; s++) seeded(s * 77, () => { for (const V of Object.values(Tup.VATS)) for (const n of V.sets) { let l = Tup.mix(n, V.cap, V.free); assert.equal(l.length, n + V.free); for (let c = 0; c < n; c++) assert.equal(l.flat().filter(v => v === c).length, V.cap); assert.ok(!l.some(t => Tup.done(t, V.cap))); for (const [a, b] of Tup.solve(l, V.cap)) { assert.ok(Tup.flow(l, a, b, V.cap) > 0); l = Tup.pourInto(l, a, b, V.cap); } assert.ok(Tup.sorted(l, V.cap)); } });
});
test('renkleri ayır: üç sürüm de elle, dokunarak, sürükleyerek ve tuşla biter, yardımsız oyun tam puan alır', () => {
  let s = 11; for (const mode of Object.keys(Tup.VATS)) for (const by of ['dokun', 'el', 'sürükle', 'tuş']) { const tall = s % 2, g = seeded(s++, () => pourBot(mode, by, tall ? { W: 720, H: 1280 } : {})); if (by === 'tuş' && !g.over) { assert.fail(`${mode} tuş: ${g.pour_.stage}`); } assert.ok(g.over, `${mode} ${by}: biter (${g.pour_.stage})`); assert.equal(g.score, Tup.most(mode), `${mode} ${by}`); assert.ok(g.score >= g.stars[2]); }
  const g = new Game('pour', 720, 1280, null, { mode: 'klasik' }); g.wait = 0; g.met = true; for (let i = 0; i < 1200; i++) g.update(1 / 60, []); assert.equal(g.score, 0); assert.ok(!g.over && g.pour_.moves === 0);
});
test('renkleri ayır: geri alma puanı ve sıvıyı eski hâline getirir, boş tüp bir kez gelir, ipucu bölüm puanını düşürür', () => {
  const g = pourSet([[0, 1, 1, 1], [1, 0, 0, 0], []]), Q = g.pour_; g.pourTap(0); g.pourTap(2); pourWait(g); assert.deepEqual(Q.tubes.map(t => t.c), [[0], [1, 0, 0, 0], [1, 1, 1]]); g.pourTap(1); g.pourTap(0); pourWait(g); assert.equal(g.score, 10); assert.ok(Q.tubes[0].cork > .9);
  g.pourTap('kgeri'); assert.equal(g.score, 0); assert.deepEqual(Q.tubes.map(t => t.c), [[0], [1, 0, 0, 0], [1, 1, 1]]); assert.deepEqual(Q.tubes[1].L, [{ c: 1, v: 1 }, { c: 0, v: 3 }]); g.pourTap('kgeri'); g.pourTap('kgeri'); assert.deepEqual(Q.tubes.map(t => t.c), [[0, 1, 1, 1], [1, 0, 0, 0], []]);
  g.pourTap('ktup'); g.pourTap('ktup'); assert.equal(Q.tubes.length, 4); g.pourTap('kipucu'); assert.ok(Q.hint && Tup.flow(Q.tubes.map(t => t.c), ...Q.hint, 4) > 0); assert.equal(Q.helps, 2); for (let i = 0; i < 40 && Q.phase === 'oyna'; i++) { const [a, b] = g.pourPlan()[0]; g.pourTap(a); g.pourTap(b); pourWait(g); } assert.equal(g.score, 20 + 10);
});
test('renkleri ayır: çıkmaz söylenir, boş tüp onu açar, art arda dokunuş sırada bekler, sıvı azalıp çoğalırken toplam aynı kalır', () => {
  const g = pourSet([[0, 1, 0, 1], [1, 0, 1, 0], [0, 0, 1], [1]]), Q = g.pour_; g.pourTap(2); g.pourTap(3); const sum = () => Q.tubes.reduce((n, t) => n + t.L.reduce((m, l) => m + l.v, 0), 0); let lean = 0; for (let i = 0; i < 120; i++) { g.update(1 / 60, []); lean = Math.max(lean, Math.abs(Q.tubes[2].tilt)); assert.ok(Math.abs(sum() - 12) < 1e-6); } assert.ok(lean > .7 && lean < 1.5, `${lean}`); assert.ok(!Q.tubes[2].tilt);
  const d = pourSet([[0, 1, 0, 1], [1, 0, 1, 0], [2, 3, 2, 3], [3, 2, 3], [2, 3]]); d.pourTap(4); d.pourTap(3); pourWait(d); assert.equal(d.pour_.stuck, Tup.solve(d.pour_.tubes.map(t => t.c), 4) === null); assert.ok(d.pour_.stuck); d.pourTap('ktup'); assert.ok(!d.pour_.stuck);
  const q = pourSet([[0, 1], [1, 0], [], []]); for (const i of [0, 2, 0, 1, 2]) q.pourTap(i); pourWait(q, 300); assert.ok(q.pour_.moves >= 1 && q.pour_.moves <= 2); assert.equal(q.pour_.tubes.flatMap(t => t.c).length, 4);
});
test('renkleri ayır: dökmenin ilk karesinde akış daha kurulmadan maskot çizilir', async () => {
  const { Bar } = await import('../src/engine/pour3d.js'), g = pourSet([[0, 1], []]); g.pourTap(0); g.pourTap(1); const m = g.pour_.runs[0]; assert.ok(m && !m.lip); let n = 0; const me = { home: { x: 0, y: 0, s: 1 }, P: { x: 0, s: 1, wide: true }, bot: { set() { n++; } } }; Bar.prototype.mascot.call(me, g.pour_, 1); g.update(1 / 60, []); assert.ok(m.lip); Bar.prototype.mascot.call(me, g.pour_, 1); assert.equal(n, 2);
});

test('renkleri ayır: gizli renk üstü açılınca görünür, ekran dönünce tüpler sığar, on dilde yazıları vardır', async () => {
  const g = seeded(5, () => pourBot('gizli', 'dokun', { stop: g => g.pour_?.moves >= 5 && !g.pour_.runs.length })), Q = g.pour_; for (const t of Q.tubes) if (t.c.length) assert.ok(!t.dark[t.c.length - 1]); assert.ok(Q.tubes.some(t => t.dark.some(Boolean))); const t = g.turned(720, 1280, {}); assert.deepEqual(t.pour_.tubes.map(t => t.c), Q.tubes.map(t => t.c));
  for (const [W, H] of [[1280, 720], [720, 1280], [844, 390], [390, 844], [768, 1024]]) for (const touch of [true, false]) { const g = new Game('pour', W, H, null, { touch, mode: 'gizli' }); g.wait = 0; g.pour_ = { stage: 2 }; g.pourDeal(); g.pourKey('tup'); const P = g.pourPlace(); assert.equal(P.at.length, 10); for (const [i, a] of P.at.entries()) { assert.ok(a.x - Tup.R * P.s > 0 && a.x + Tup.R * P.s < W && a.y < H && a.y - (P.h + .3) * P.s > 0, `${W}x${H} ${i}`); assert.equal(g.pourAt({ x: a.x, y: a.y - P.s }, P), i); } for (const k of P.keys) { assert.equal(g.pourAt(k, P), 'k' + k.k); assert.ok(k.x + k.r < W); } assert.ok(P.s > (Math.min(W, H) < 500 ? 34 : 60), `${W}x${H}: ${P.s}`); }
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.pour), Object.keys(Tup.VATS), l); assert.equal(o.play.pourWords.length, 12, l); assert.ok(o.play.pourVeil && o.play.touch.pour && o.games.pour); }
});// Tepe uçuşu: yapay oyuncu yokuş aşağı dalar, yokuş yukarı bırakır; late saniye olarak gecikmesi.
const soarBot = (mode, by = 'dokun', { W = 1280, H = 720, late = .1, secs = 600, stop = () => false } = {}) => {
  const g = new Game('soar', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }, wait = []; g.wait = 0; let was = false;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.soar_; let on = false; if (Q?.on) on = Soar.slope(Q, Q.x + Q.vx * .05) < -.03; else if (Q) { let y = Q.y, vy = Q.vy, x = Q.x, s = 0; while (s < 4 && y > Soar.ground(Q, x)) { vy -= Soar.HEAVY * .03; y += vy * .03; x += Q.vx * .03; s += .03; } on = Soar.slope(Q, x) < -.15; } wait.push(on); on = wait.length > late * 60 ? wait.shift() : false;
    if (by === 'el') { g.update(1 / 60, [Object.assign(hand, { l: handUp(on ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], W * .7, H * .5, 90) })]); continue; }
    if (by === 'tuş') t.key(' ', on, g); else if (on && !was) t.press(1, W * .7, H * .6); else if (!on && was) t.release(1); was = on; g.update(1 / 60, t.hands(g, 1 / 60));
  }
  return g;
};
test('tepe uçuşu: tepeler ve vadiler sırayla gelir, yer kesintisizdir', () => {
  for (const at of [3, 200, 777]) { const Q = { at, knots: [{ x: 0, y: 5 }], hint: 1 }; for (let i = 1; i < 200; i++) { const a = Soar.knot(Q, i - 1), b = Soar.knot(Q, i); assert.ok(b.x - a.x >= 14 && b.x - a.x < 27); assert.ok(i % 2 ? b.y < a.y - 5 : b.y > a.y + 5); } let y = Soar.ground(Q, 1); for (let x = 1; x < 900; x += .1) { const n = Soar.ground(Q, x); assert.ok(Math.abs(n - y) < .2, `${x}`); y = n; } assert.equal(Soar.ground(Q, 50), Soar.ground({ at, knots: [{ x: 0, y: 5 }], hint: 1 }, 50)); }
});
test('tepe uçuşu: iyi oynayan yıldız alır, dokunmayanı fırtına yakalar, süreli ve sakin sürüm süreyle biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => soarBot('klasik')), idle = seeded(s, () => { const g = new Game('soar', 1280, 720, null, { touch: true }), t = new Touch(); g.wait = 0; for (let i = 0; i < 60 * 300 && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); return g; }); assert.ok(g.over && g.score >= g.stars[1], `${s}: ${g.score}`); assert.ok(idle.over && idle.score < idle.stars[0], `${s}: ${idle.score}`); }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => soarBot(mode)); assert.ok(g.over && g.t > 85 && g.score >= g.stars[1], `${mode}: ${g.score}`); }
});
test('tepe uçuşu: elle, dokunarak ve tuşla, iki ekran yönünde oynanır', () => {
  let s = 211; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Soar.RULES)) { const g = seeded(s++, () => soarBot(mode, by, { W, H, secs: 40 })), Q = g.soar_; assert.ok(g.score >= 60, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'vx', 'vy', 'a']) assert.ok(Number.isFinite(Q[k]), k); assert.ok(Q.y >= Soar.ground(Q, Q.x) - .01); }
});
test('tepe uçuşu: basılı tutmak havada daha çabuk indirir, ekran dönünce oyun sürer, on dilde yazıları vardır', async () => {
  const fall = hold => { const g = new Game('soar', 1280, 720, null, { touch: true }), t = new Touch(); g.wait = 0; g.update(1 / 60, []); const Q = g.soar_; Object.assign(Q, { on: false, y: 25, vx: 12, vy: 0 }); if (hold) t.press(1, 600, 400); let n = 0; while (!Q.on && n < 900) { g.update(1 / 60, t.hands(g, 1 / 60)); n++; } return n; }; assert.ok(fall(true) < fall(false) * .7);
  const g = seeded(3, () => soarBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.soar_.x, g.soar_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.soar), Object.keys(Soar.RULES), l); assert.ok(o.play.soarRush && o.play.soarCalm && o.play.touch.soar && o.games.soar); }
});

// ---- Hızlı teker
// Oyuncu hep basılı tutar; kestaneye ya da boşluğa gelince kısa süre bırakıp zıplar. late: tepki süresi.
const dashBot = (mode, by = 'dokun', { W = 1280, H = 720, late = .1, secs = 600, stop = () => false } = {}) => {
  const g = new Game('dash', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }, wait = []; g.wait = 0; let was = false, off = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.dash_; let on = true, at = Infinity; if (Q) { for (const o of Q.foes) if (o.kind === 'kestane' && o.x > Q.x + .2) at = Math.min(at, o.x - .9); Q.road.forEach((r, i) => { if (r.kind === 'bosluk' && r.a > Q.x && Q.road[i - 1]?.kind !== 'rampa') at = Math.min(at, r.a - .2); }); if (off > 0) { off--; on = false; } else if (Q.on && at - Q.x < Q.vx * (.13 + late)) { off = 5; on = false; } } wait.push(on); on = wait.length > late * 60 ? wait.shift() : false;
    if (by === 'el') { g.update(1 / 60, [Object.assign(hand, { l: handUp(on ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], W * .7, H * .5, 90) })]); continue; }
    if (by === 'tuş') t.key(' ', on, g); else if (on && !was) t.press(1, W * .7, H * .6); else if (!on && was) t.release(1); g.update(1 / 60, t.hands(g, 1 / 60)); was = on;
  } return g;
};
test('hızlı teker: iyi oynayan yıldız alır, hiç basmayan ve hiç bırakmayan alamaz', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => dashBot('klasik', 'dokun', { secs: 150 })); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); for (const hold of [false, true]) { const n = seeded(s, () => { const g = new Game('dash', 1280, 720, null, { touch: true }), t = new Touch(); g.wait = 0; if (hold) t.press(1, 600, 400); for (let i = 0; i < 60 * 300 && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); return g; }); assert.ok(n.over && n.score < n.stars[hold ? 1 : 0], `${s} ${hold}: ${n.score}`); } }
  for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => dashBot(mode)); assert.ok(g.over && g.t > 85 && g.score >= g.stars[1], `${mode}: ${g.score}`); }
});
test('hızlı teker: elle, dokunarak ve tuşla oynanır, sayılar hep geçerlidir', () => {
  let s = 311; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280]]) for (const mode of Object.keys(Dash.RULES)) { const g = seeded(s++, () => dashBot(mode, by, { W, H, secs: 40 })), Q = g.dash_; assert.ok(g.score >= 45, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'vx', 'vy', 'spin']) assert.ok(Number.isFinite(Q[k]), k); assert.ok(Q.road.length < 40 && Q.rings.length < 120 && Q.foes.length < 40); }
});
test('hızlı teker: teker kasayı kırar, koşan çarpar; kestane tekere de batar; sakinde boşluk ve kestane yoktur', async () => {
  const meet = (kind, hold, mode = 'klasik') => { const g = new Game('dash', 1280, 720, null, { touch: true, mode }), t = new Touch(); g.wait = 0; g.update(1 / 60, []); const Q = g.dash_; Object.assign(Q, { rings: [], foes: [{ kind, x: 9, home: 9, a: 0, y: 0, tall: 1 }], road: [{ kind: 'duz', a: -60, b: 400, y: 0, z: 0 }], loops: [], pads: [] }); if (hold) t.press(1, 600, 400); for (let i = 0; i < 100; i++) g.update(1 / 60, t.hands(g, 1 / 60)); return g; };
  assert.equal(meet('kasa', true).lives, 3); assert.equal(meet('kasa', true).score, 2); assert.equal(meet('kasa', false).lives, 2); assert.equal(meet('yengec', true).score, 3); assert.equal(meet('kestane', true).lives, 2); assert.equal(meet('kestane', false).lives, 2); assert.equal(meet('kasa', false, 'sure').over, false);
  for (let s = 1; s < 5; s++) { const g = seeded(s, () => dashBot('sakin', 'dokun', { stop: g => { const Q = g.dash_; assert.ok(!Q || !Q.foes.some(o => o.kind === 'kestane') && !Q.road.some(r => r.kind === 'bosluk')); return false; } })); assert.ok(g.over); }
  // Halka: hızlı giren tam tur atar ve öbür yandan çıkar, yavaş giren düz geçer.
  const spin = hold => { const g = new Game('dash', 1280, 720, null, { touch: true }), t = new Touch(); g.wait = 0; g.update(1 / 60, []); const Q = g.dash_; Object.assign(Q, { rings: [], foes: [], road: [{ kind: 'duz', a: -60, b: 400, y: 0, z: 0 }], loops: [{ x: 16, y: 0, no: 1 }], pads: [] }); if (hold) t.press(1, 600, 400); let top = 0; for (let i = 0; i < 260; i++) { g.update(1 / 60, t.hands(g, 1 / 60)); top = Math.max(top, Q.y); } assert.ok(Q.x > 18 && !Q.loop); return [g.score, top]; }; const [a, b] = [spin(true), spin(false)]; assert.ok(a[0] === 5 && a[1] > Dash.LOOP * 1.95); assert.ok(b[0] === 0 && b[1] < .1);
  const g = seeded(3, () => dashBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.dash_.x, g.dash_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.dash), Object.keys(Dash.RULES), l); assert.ok(o.play.dashRush && o.play.dashCalm && o.play.touch.dash && o.games.dash); }
});

// Varil kulesi: yapay oyuncu yaklaşan varilin üstünden atlar, buharı ve merdivene gelen varili bekler.
const barrelBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 600, stop = () => false } = {}) => {
  const g = new Game('barrel', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; let was = false, tap = 0, cool = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.barrel_; let on = false; if (Q) {
      const R = g.barrelRules(), d = Barrel.side(Q.n), F = Q.floors[Q.n], fast = Math.min(R.roll[2], R.roll[0] + R.roll[1] * Q.level), near = Math.min(...Q.casks.filter(c => !c.gone && c.n === Q.n && !c.fly && !c.down && (c.x - Q.x) * d > 0).map(c => (c.x - Q.x) * d)), gap = F.hole ? (F.hole.x - Q.x) * d : -1, hot = F.steam ? (F.steam.x - Q.x) * d : -1;
      if (tap > 0) { tap--; on = true; } else if (cool > 0) cool--; else if (Q.up !== null) { const top = Barrel.rungs(Q.n)[1], e = Barrel.side(Q.n + 1), L = d * Barrel.RUNG; on = top - Q.y < 1.45 && top - Q.y > 1.2 && Q.casks.some(c => !c.gone && c.n === Q.n + 1 && (c.x - L) * e > -1 && (c.x - L) * e < fast * 1.1 + .6); } else if (Q.on) { if (near < (fast + R.walk) * .36 || gap > 0 && gap < .62 + R.walk * .08) { tap = 3; cool = 8; on = true; } else if (hot > 0 && hot < 1.25) { const u = (Q.t + F.steam.at) % 3.4; on = !(u > 1.4 && u < 2.2); } }
    }
    if (by === 'el') { Object.assign(hand, { l: handUp(on ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], W * .7, H * .5, 90) }); g.update(1 / 60, [hand]); } else { if (on !== was) { if (by === 'tuş') t.key(' ', on, g); else on ? t.press(1, W * .5, H * .6) : t.release(1); was = on; } g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('varil kulesi: dikkatli oyuncu en az iki yıldız alır, hiçbir şey yapmayan bir yıldıza varmadan yanar; süreli sürümler süreyle biter', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => barrelBot('klasik', 'dokun', { secs: 200 })); assert.ok(g.score >= g.stars[0], `${s}: ${g.score}`); const n = seeded(s, () => { const g = new Game('barrel', 1280, 720, null, { touch: true }), t = new Touch(); g.wait = 0; for (let i = 0; i < 60 * 300 && !g.over; i++) g.update(1 / 60, t.hands(g, 1 / 60)); return g; }); assert.ok(n.over && n.score < n.stars[0], `${s} boş: ${n.score}`); }
  assert.ok([2, 5, 8].some(s => { const g = seeded(s, () => barrelBot('klasik')); return g.score >= g.stars[1]; })); for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => barrelBot(mode)); assert.ok(g.over && g.t > 85 && g.score >= g.stars[1], `${mode}: ${g.score}`); }
});
test('varil kulesi: el, dokunuş ve tuşla, yatay ve dik ekranda oynanır; sayılar bozulmaz, listeler büyümez', () => {
  let s = 411; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Barrel.RULES)) { const g = seeded(s++, () => barrelBot(mode, by, { W, H, secs: 40 })), Q = g.barrel_; assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'vy', 'step']) assert.ok(Number.isFinite(Q[k]), k); Q.look = Q.y; Q.pan = Q.x; const P = g.barrelPlace(); assert.ok(Object.values(P).every(Number.isFinite)); assert.ok(Q.casks.length < 40); const p = g.barrelPoint(Q.x, Q.y + .8); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${W}: ${p.x} ${p.y}`); }
});
test('varil kulesi: varile çarpan can kaybeder, çekiçle kırar, delikten bir kat düşer; sakinde tuzak yoktur', () => {
  const at = (n, F, set = {}, mode = 'klasik') => { const g = new Game('barrel', 1280, 720, null, { touch: true, mode }), t = new Touch(); g.wait = 0; g.update(1 / 60, []); const Q = g.barrel_, d = Barrel.side(n); for (const f of Q.floors) Object.assign(f, { cells: [], hole: null, steam: null, hammer: null }); Object.assign(Q.floors[n], F); Object.assign(Q, { n, x: -d * 3, y: Barrel.ground(n, -d * 3), casks: [], next: 99, best: n, inv: 0 }, set); return { g, t, Q, d, go: k => { for (let i = 0; i < k; i++) { Q.next = 99; g.update(1 / 60, t.hands(g, 1 / 60)); } } }; };
  const cask = (n, x) => ({ n, x, y: Barrel.ground(n, x), a: 0, fly: false, down: false, gone: 0, vy: 0, no: 1 });
  { const o = at(2, {}); o.Q.casks.push(cask(2, 0)); o.go(90); assert.equal(o.g.lives, 2); } { const o = at(2, {}, { hammer: 5 }); o.Q.casks.push(cask(2, 0)); o.go(90); assert.equal(o.g.lives, 3); assert.equal(o.g.score, 3); }
  { const o = at(3, { hole: { x: 1.5, w: 1.15 } }); o.go(110); assert.equal(o.Q.n, 2); assert.equal(o.Q.fell, 1); } { const o = at(2, {}); o.t.press(1, 600, 400); o.go(60); const x = o.Q.x; o.go(60); assert.equal(o.Q.x, x); o.t.release(1); o.go(60); assert.ok(o.Q.x > x); }
  for (let s = 1; s < 5; s++) { const g = seeded(s, () => barrelBot('sakin')); assert.ok(g.over && !g.barrel_.floors.some(f => f?.hole || f?.steam)); }
});
test('varil kulesi: ekran dönünce oyun sürer, yazılar on dilde vardır', async () => {
  const g = seeded(3, () => barrelBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.barrel_.x, g.barrel_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.barrel), Object.keys(Barrel.RULES), l); assert.ok(o.play.barrelRush && o.play.barrelCalm && o.play.touch.barrel && o.games.barrel); }
});
// Zorlu parkur: yapay oyuncu engelden önce yavaşlar, havada arabayı düz tutar.
const trialBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 600, full = false, stop = () => false } = {}) => {
  const g = new Game('trial', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; let was = 0;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.trial_; let v = 0; if (Q) { const A = Math.atan2(Math.sin(Q.a), Math.cos(Q.a)), o = Q.things.find(o => Q.x < o.end && o.x - Q.x < 7), most = !o || o.kind === 'atla' ? 11 : { kasa: 6.5, tahta: 5, duba: 8 }[o.kind] || 4.5; if (full) v = 1; else if (Q.wheels.every(w => !w.on)) { const e = A + Q.w * .35; v = e > .25 ? -1 : e < -.15 ? 1 : 0; } else v = A > .75 || Q.vx > most ? 0 : 1; }
    if (by === 'el') { const X = W * .5 + v * Math.min(W, H * 1.2) * .3; Object.assign(hand, { c: { x: X, y: H * .5 }, l: Array.from({ length: 21 }, () => ({ x: X, y: H * .5 })) }); g.update(1 / 60, [hand]); } else { if (v !== was) { if (by === 'tuş') { t.key('ArrowRight', v > 0, g); t.key('ArrowLeft', v < 0, g); } else { t.release(1); if (v) t.press(1, W * (v > 0 ? .9 : .1), H * .8); } was = v; } g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('zorlu parkur: dikkatli oyuncu en az iki yıldız alır, hep gaza basan devrilir, hiç oynamayan süreyle yanar', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => trialBot('klasik')); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); const f = seeded(s, () => trialBot('klasik', 'dokun', { full: true })); assert.ok(f.over && f.score < g.score, `${s} gaz: ${f.score}`); }
  const n = new Game('trial', 1280, 720, null, { touch: true }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 200 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); assert.ok(n.over && n.score === 0); for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => trialBot(mode)); assert.ok(g.over && g.t > 85 && g.score >= g.stars[1], `${mode}: ${g.score}`); }
});
test('zorlu parkur: el, dokunuş ve tuşla, yatay ve dik ekranda oynanır; sayılar bozulmaz', () => {
  let s = 511; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Trial.RULES)) { const g = seeded(s++, () => trialBot(mode, by, { W, H, secs: 30 })), Q = g.trial_; assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'y', 'vx', 'vy', 'a', 'w']) assert.ok(Number.isFinite(Q[k]), k); Q.pan = Q.x; Q.look = Q.y; const p = g.trialPoint(Q.x, Q.y); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H); }
});
test('zorlu parkur: her parkurun yolu soldan sağa kesintisizdir, her engel vardır, sakinde su yoktur', () => {
  const seen = new Set(); for (const mode of Object.keys(Trial.RULES)) for (let s = 1; s < 9; s++) for (const level of [0, 1, 3, 6, 12]) { const g = seeded(s, () => { const g = new Game('trial', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); return g; }), Q = g.trial_; Q.level = level; g.trialCourse(Q); for (let i = 1; i < Q.path.length; i++) assert.ok(Q.path[i].x >= Q.path[i - 1].x - 1e-9, `${mode} ${s} ${level}: ${i}`); for (const o of Q.things) { seen.add(o.kind); assert.ok(Trial.ground(Q, o.end + 1) === 0 && o.end < Q.goal); } if (mode === 'sakin') assert.ok(Q.path.every(p => p.y >= 0)); for (const c of Q.cells) assert.ok(c.y > Trial.ground(Q, c.x)); } assert.deepEqual([...seen].sort(), [...Trial.KINDS].sort());
});
test('zorlu parkur: suya düşen can kaybeder ve son geçtiği engelden sürer; bitiş puan verir ve yeni parkur gelir', async () => {
  const make = mode => { const g = new Game('trial', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); return g; }, go = (g, n) => { for (let i = 0; i < n; i++) g.update(1 / 60, []); };
  for (let s = 0; s < 900; s += 45) { const g = make('klasik'), Q = g.trial_; Q.seed = s; Q.level = 3; g.trialCourse(Q); const o = Q.things.find(o => o.kind === 'atla'); if (!o) continue; Q.at = 5; Object.assign(Q, { x: o.x + o.a + o.w / 2, y: 0, vx: 0, vy: 0 }); go(g, 75); assert.equal(g.lives, 2); assert.ok(Q.wet); go(g, 90); assert.ok(Math.abs(Q.x - Q.at) < 1 && Q.x < o.x); }
  { const g = make('klasik'), Q = g.trial_; g.trialPlace3(Q, Q.goal - 1); Q.vx = 6; go(g, 60); assert.ok(g.score >= 10 && Q.win > 0); go(g, 150); assert.equal(Q.level, 1); assert.ok(Q.x < 5); }
  const g = seeded(3, () => trialBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.trial_.x, g.trial_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.trial), Object.keys(Trial.RULES), l); assert.ok(o.play.trialRush && o.play.trialCalm && o.play.touch.trial && o.games.trial); }
});
// Şişme parkur: yapay oyuncu saniyede birkaç kez en güvenli yolu seçer.
const parkBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 600, full = false, stop = () => false } = {}) => {
  const g = new Game('park', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }, fist = on => handUp(on ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1], 0, 0, 90); g.wait = 0; let p = { want: 0, go: true }; const R = Park.RULES[mode];
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.park_; if (Q && !full && i % 8 === 0) p = Park.plan(Q, R, Q.me, Q.t); const k = p.want / (Park.HALF - .5);
    if (by === 'el') { const X = W * (.5 + k * .30), h = fist(!p.go); Object.assign(hand, { c: { x: X, y: H * .5 }, l: h.map(q => ({ ...q, x: q.x + X, y: q.y + H * .5 })) }); g.update(1 / 60, [hand]); }
    else { if (by === 'tuş') { const d = k - (g.parkPad?.x || 0); t.key('ArrowRight', p.go && d > .05, g); t.key('ArrowLeft', p.go && d < -.05, g); t.key('ArrowUp', p.go, g); } else { const x = W / 2 + k * Math.min(W, Math.min(W, H) * 1.6) * .36; t.release(1); if (p.go) t.press(1, x, H * .7); } g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('şişme parkur: dikkatli oyuncu en az iki yıldız alır, durmadan koşan denize düşer, hiç oynamayan yarış kapanınca yanar', () => {
  for (const s of [2, 5, 8]) { const g = seeded(s, () => parkBot('klasik', 'dokun', { secs: 150 })); assert.ok(g.score >= g.stars[1], `${s}: ${g.score}`); } let far = 0; for (const s of [2, 5, 8]) { const f = seeded(s, () => parkBot('klasik', 'dokun', { full: true, secs: 400 })); assert.ok(f.over, `${s} koş`); far += f.score; } assert.ok(far / 3 < 200, `koş: ${far / 3}`);
  const n = new Game('park', 1280, 720, null, { touch: true }), t = new Touch(); n.wait = 0; seeded(4, () => { for (let i = 0; i < 60 * 400 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); }); assert.ok(n.over && n.score === 0); for (const mode of ['sure', 'sakin']) { const g = seeded(4, () => parkBot(mode)); assert.ok(g.over && g.t > 85 && g.score >= g.stars[1], `${mode}: ${g.score}`); }
});
test('şişme parkur: el, dokunma ve tuşla her ekranda oynanır, robot görünür yerde kalır', () => {
  let s = 611; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Park.RULES)) { const g = seeded(s++, () => parkBot(mode, by, { W, H, secs: 30 })), Q = g.park_; assert.ok(g.score >= 12, `${mode} ${by} ${W}: ${g.score}`); for (const b of [Q.me, ...Q.foes]) for (const k of ['x', 'y', 'n', 'vx', 'vy', 'vn']) assert.ok(Number.isFinite(b[k]), k); if (Q.me.wet) continue; Q.look = { x: Q.me.x * .6, n: Q.me.n }; const p = g.parkPoint(Q.me.x, Q.me.n, 1); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); }
});
test('şişme parkur: her parkur kurallı kurulur, her engel geçilebilir, Sakin sürümde denize düşülmez', () => {
  const seen = new Set(); for (const mode of Object.keys(Park.RULES)) { const R = Park.RULES[mode]; for (let s = 0; s < 40; s++) for (const level of [0, 2, 6, 12]) { const { course, end } = Park.lay(s * 7, level, R); course.forEach((o, i) => { seen.add(o.kind); if (i) { assert.ok(o.n >= course[i - 1].n + course[i - 1].L + Park.REST - 1e-9); assert.notEqual(o.kind, course[i - 1].kind); } if (mode === 'sakin') assert.ok(!Park.KINDS[o.kind].sea); }); assert.ok(end > course.at(-1).n + course.at(-1).L); } } assert.deepEqual([...seen].sort(), Object.keys(Park.KINDS).sort());
  // En hızlı parkurda bile yapay oyuncu her engeli geçer.
  const R = Park.RULES.klasik, pass = {}; for (const s of [3, 21, 47, 80, 112]) { const g = seeded(s, () => { const g = new Game('park', 1280, 720, null, { touch: true }); g.wait = 0; g.update(1 / 60, []); g.park_.seed = s; g.park_.level = 9; g.parkRace(g.park_); g.park_.foes.length = 0; return g; }), Q = g.park_; g.lives = 99; for (const o of Q.course) { const b = Q.me; Object.assign(b, { x: 0, n: o.n - 2, y: 0, vx: 0, vn: 0, vy: 0, inv: 0, down: 0, fell: false }); let ok = false; for (let i = 0, p; i < 60 * 25 && !b.fell; i++) { if (i % 8 === 0) p = Park.plan(Q, R, b, Q.t); Park.stride(Q, R, b, Q.t += 1 / 60, 1 / 60, p.want, p.go); if (b.n > o.n + o.L) { ok = true; break; } } (pass[o.kind] ||= []).push(ok); } }
  for (const k in pass) assert.ok(pass[k].filter(Boolean).length >= pass[k].length * .6, `${k}: ${pass[k]}`);
  for (const s of [1, 2, 3]) assert.equal(seeded(s, () => parkBot('sakin', 'dokun', { full: true })).park_.fell, 0);
});
test('şişme parkur: düşen bir can verir ve engelin önünden sürer, bitişte sıraya göre puan gelir, dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  const make = mode => seeded(6, () => { const g = new Game('park', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); return g; }), go = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); });
  { const g = make('klasik'), Q = g.park_, o = Q.course[2]; Object.assign(Q.me, { x: Park.HALF + 1.2, n: o.n - 2, y: 0 }); go(g, 40); assert.equal(g.lives, 2); assert.ok(Q.me.wet > 0); go(g, 90); assert.ok(Q.me.y === 0 && Q.me.n < o.n && Q.me.n > o.n - 4 && Math.abs(Q.me.x) < Park.HALF); }
  { const g = make('klasik'), Q = g.park_; Object.assign(Q.me, { x: 0, n: Q.end - .5 }); g.parkPad = { x: 0, go: true }; const was = g.score; go(g, 30); assert.ok(Q.win > 0 && Q.place === 1 && g.score >= was + Park.PRIZE[0]); go(g, 200); assert.equal(Q.level, 1); assert.ok(Q.me.n < 10); }
  const g = seeded(3, () => parkBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.park_.me.n, g.park_.me.n); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.park), Object.keys(Park.RULES), l); assert.ok(o.play.parkRush && o.play.parkCalm && o.play.touch.park && o.games.park); }
});
// Balonu koru: yapay oyuncu kalkanı balonun en yakınındaki oyuncağa götürür.
const escortBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 600, stop = () => false } = {}) => {
  const g = new Game('escort', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90 }; g.wait = 0; let p = null;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.escort_; if (Q && i % 4 === 0) p = Escort.guard(Q); const q = p ? g.escortPoint(p.x, p.y) : by === 'el' && { x: W / 2, y: H / 2 };
    if (by === 'el') { if (q) Object.assign(hand, { c: { x: q.x, y: q.y }, l: handUp([1, 1, 1, 1, 1], 0, 0, 90).map(k => ({ ...k, x: k.x + q.x, y: k.y + q.y })) }); g.update(1 / 60, q ? [hand] : []); }
    else { if (by === 'tuş') { const dx = p ? p.x - Q.sx : 0, dy = p ? p.y - Q.sy : 0; t.key('ArrowRight', dx > .15, g); t.key('ArrowLeft', dx < -.15, g); t.key('ArrowUp', dy > .15, g); t.key('ArrowDown', dy < -.15, g); } else if (q) { const k = g.escortPoint(p.x, p.y - .75); t.points.size ? t.move(1, k.x, k.y) : t.press(1, k.x, k.y); } g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('balonu koru: dikkatli oyuncu üç yıldız alır, hiç oynamayan en çok bir yıldız alır, Sakin sürümde balon patlamaz', () => {
  for (const mode of Object.keys(Escort.RULES)) for (const s of [2, 5, 8]) { const g = seeded(s, () => escortBot(mode, 'dokun', { secs: 140 })); assert.ok(g.score >= g.stars[2], `${mode} ${s}: ${g.score}`); if (mode !== 'klasik') assert.ok(g.over && g.t > 85); if (mode === 'sakin') assert.equal(g.escort_.fell, 0); }
  for (const mode of Object.keys(Escort.RULES)) for (const s of [2, 5, 8]) { const n = seeded(s, () => { const n = new Game('escort', 1280, 720, null, { touch: true, mode }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 300 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); return n; }); assert.ok(n.over && n.score < n.stars[1], `${mode} ${s} dur: ${n.score}`); if (mode === 'sakin') assert.equal(n.escort_.fell, 0); }
});
test('balonu koru: el, dokunma ve tuşla her ekranda oynanır, balon, robot ve kalkan görünür yerde kalır', () => {
  let s = 611; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Escort.RULES)) { const g = seeded(s++, () => escortBot(mode, by, { W, H, secs: 35 })), Q = g.escort_; assert.ok(g.score >= 12, `${mode} ${by} ${W}: ${g.score}`); for (const b of Q.bodies) for (const k of ['x', 'y', 'a', 'vx', 'vy', 'w']) assert.ok(Number.isFinite(b[k]), k); assert.ok(Q.bodies.length < 120); for (const [x, y] of [[Q.x, Q.y + Escort.BALL], [Q.x, Q.y - Escort.HANG - .7], [Q.sx, Q.sy]]) { const p = g.escortPoint(x, y); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); } }
});
test('balonu koru: kalkan oyuncağı yana iter, oyuncaklar birbirini iter, değen oyuncak bir can alır ve çevre açılır', () => {
  const make = (mode = 'klasik') => seeded(6, () => { const g = new Game('escort', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.escort_; Q.bodies = []; Q.cells = []; Q.sets = []; return g; }), go = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); }), toy = (x, y, o = {}) => ({ k: 'top', x, y, a: 0, vx: 0, vy: 0, w: 0, tone: 0, no: 1, ...o });
  { const g = make(), Q = g.escort_; Q.bodies = [toy(Q.sx + 1.6, Q.sy, { no: 1 }), toy(Q.sx + 3, Q.sy, { no: 2 })]; const [a, b] = Q.bodies, x = b.x; for (let i = 0; i < 40; i++) { const p = g.escortPoint(3, Q.sy - .75); g.escortPad = { x: p.x, y: p.y }; go(g, 1); } assert.ok(a.vx > 0 && b.x > x + .3); assert.equal(g.lives, 3); }
  { const g = make(), Q = g.escort_; Q.bodies = [toy(Q.x + .3, Q.y + 1), toy(Q.x + 4, Q.y)]; go(g, 3); assert.equal(g.lives, 2); assert.ok(Q.pop > 0); const y = Q.y; go(g, 30); assert.equal(Q.y, y); go(g, 90); assert.ok(Q.y > y && Q.inv > 0); }
  { const g = make('sakin'), Q = g.escort_; Q.bodies = [toy(Q.x + .3, Q.y + 1)]; const y = Q.y; go(g, 60); assert.equal(Q.pop, 0); assert.ok(Q.y > y); }
});
test('balonu koru: kümeler ekrana sığar, zorlar sonra gelir, dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  for (const [k, S] of Object.entries(Escort.SETS)) for (let s = 0; s < 20; s++) { const { h, list } = S.f(i => (s * .37 + i * .19) % 1); assert.ok(h > 0 && list.length, k); for (const [kind, x, y] of list) { assert.ok(Escort.OBJ[kind], `${k} ${kind}`); assert.ok(Number.isFinite(x) && y > -.5 && y < h + 3, `${k} ${y}`); } }
  for (let s = 0; s < 12; s++) { const g = seeded(s + 1, () => { const g = new Game('escort', 1280, 720, null, { touch: true }); g.wait = 0; g.update(1 / 60, []); return g; }); assert.ok(g.escort_.sets.every(q => !Escort.SETS[q.k].hard)); }
  const g = seeded(3, () => escortBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.escort_.y, g.escort_.y); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.escort), Object.keys(Escort.RULES), l); assert.ok(o.play.escortRush && o.play.escortCalm && o.play.touch.escort && o.games.escort); }
});
// Aç delik: yapay oyuncu yutabileceği en kârlı oyuncağa gider, büyük delikten kaçar.
const holeBot = (mode, by = 'dokun', { W = 1280, H = 720, secs = 600, every = 10, stop = () => false } = {}) => {
  const g = new Game('hole', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1, hs: 90, c: { x: W / 2, y: H / 2 }, l: handUp([1, 1, 1, 1, 1], 0, 0, 90) }; g.wait = 0; let w = null;
  for (let i = 0; i < secs * 60 && !g.over && !stop(g); i++) {
    const Q = g.hole_; if (Q && i % every === 0) w = Hole.hunt(Q, Q.me); let x = W / 2, y = H / 2, dx = 0, dz = 0; if (Q && w) { dx = w.x - Q.me.x; dz = w.z - Q.me.z; const d = Math.hypot(dx, dz) || 1, p = g.holePoint(Q.me.x, Q.me.z), f = (.03 + .17 * Math.min(1, d / .5)) * Math.min(W, H); x = p.x + dx / d * f; y = p.y + dz / d * f / 1.15; }
    if (by === 'el') { Object.assign(hand, { c: { x, y }, l: handUp([1, 1, 1, 1, 1], 0, 0, 90).map(k => ({ ...k, x: k.x + x, y: k.y + y })) }); g.update(1 / 60, [hand]); }
    else { if (by === 'tuş') { t.key('ArrowRight', dx > .12, g); t.key('ArrowLeft', dx < -.12, g); t.key('ArrowDown', dz > .12, g); t.key('ArrowUp', dz < -.12, g); } else t.points.size ? t.move(1, x, y) : t.press(1, x, y); g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('aç delik: dikkatli oyuncu iki yıldızı geçer, yavaş oyuncu en az bir yıldız alır, hiç oynamayan Klasikte yutulur', () => {
  for (const mode of Object.keys(Hole.RULES)) for (const s of [2, 5, 8]) { const g = seeded(s, () => holeBot(mode, 'dokun', { secs: 200 })), y = seeded(s, () => holeBot(mode, 'dokun', { secs: 200, every: 45 })); assert.ok(g.score >= g.stars[1], `${mode} ${s}: ${g.score}`); assert.ok(y.score >= y.stars[0], `${mode} ${s} yavaş: ${y.score}`); if (mode !== 'klasik') assert.ok(g.over && g.t > 85); if (mode === 'sakin') assert.equal(g.hole_.lost, 0); }
  for (const s of [2, 5, 8]) { const n = seeded(s, () => { const n = new Game('hole', 1280, 720, null, { touch: true }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 500 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); return n; }); assert.ok(n.over && n.score < n.stars[0], `${s} dur: ${n.score}`); }
});
test('aç delik: el, dokunma ve tuşla her ekranda oynanır, delik kasabada ve ekranda kalır', () => {
  let s = 611; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Hole.RULES)) { const g = seeded(s++, () => holeBot(mode, by, { W, H, secs: 30 })), Q = g.hole_; assert.ok(g.score >= 25, `${mode} ${by} ${W}: ${g.score}`); for (const o of Q.holes) { for (const k of ['x', 'z', 'vx', 'vz', 'wide', 'food']) assert.ok(Number.isFinite(o[k]), k); assert.ok(Math.abs(o.x) < Hole.HX + 1 && Math.abs(o.z) < Hole.HZ + 1); } for (const o of Q.items) assert.ok(Number.isFinite(o.x + o.z + o.y)); const p = g.holePoint(Q.me.x, Q.me.z); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); }
});
test('aç delik: kasaba kurallı kurulur, kaleye yetecek oyuncak vardır, oyuncaklar üst üste binmez', () => {
  for (let s = 0; s < 60; s++) { const L = Hole.town(s * 7), still = L.filter(o => !o.v), sum = L.reduce((a, o) => a + (o.k === 'kale' ? 0 : Hole.KINDS[o.k].p), 0); assert.equal(L.filter(o => o.k === 'kale').length, 1); assert.ok(sum > Hole.NEED.at(-1) * 1.3, `${s}: ${sum}`); for (const o of L) assert.ok(Math.abs(o.x) <= Hole.HX && Math.abs(o.z) <= Hole.HZ, o.k); for (let i = 0; i < still.length; i++) for (let j = i + 1; j < still.length; j++) assert.ok(Math.hypot(still[i].x - still[j].x, still[i].z - still[j].z) > .3, `${s} ${still[i].k} ${still[j].k}`); }
  // Her boyda, bir sonraki boya yetecek kadar yutulabilir oyuncak bulunur.
  Hole.SIZE.forEach((R, i) => { if (i === Hole.SIZE.length - 1) return; for (let s = 0; s < 30; s++) assert.ok(Hole.town(s).filter(o => Hole.KINDS[o.k].r <= R * .95).reduce((a, o) => a + Hole.KINDS[o.k].p, 0) >= Hole.NEED[i + 1], `${s} boy ${i}`); });
});
test('aç delik: küçüğü yutar, büyüğü sallar, büyük mor delik bir can alır, küçüğü puan verir, kaleden sonra yeni kasaba gelir', () => {
  const make = (mode = 'klasik', size = 0) => seeded(6, () => { const g = new Game('hole', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.hole_; Q.items = []; Object.assign(Q.me, { size, wide: Hole.SIZE[size], food: Hole.NEED[size], inv: 0 }); Q.fresh = -99; return g; }), go = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); }), toy = (k, x, z) => ({ no: 1, k, x, z, a: 0, y: 0, vy: 0, by: null, t: 0, shake: 0, tone: 0 }), away = g => { for (const o of g.hole_.holes) if (o.rival) o.gone = 99; };
  { const g = make(), Q = g.hole_; away(g); Q.items = [toy('kup', Q.me.x + .2, Q.me.z), toy('ev', Q.me.x + .1, Q.me.z)]; go(g, 60); assert.equal(g.score, 1); assert.deepEqual(Q.items.map(o => o.k), ['ev']); assert.ok(Q.items[0].shake > .5 && !Q.items[0].by); }
  { const g = make(), Q = g.hole_, o = Q.holes[1]; Object.assign(o, { x: Q.me.x + .4, z: Q.me.z, size: 3, wide: Hole.SIZE[3] }); go(g, 2); assert.equal(g.lives, 2); assert.ok(Q.me.gone > 0); go(g, 110); assert.ok(Q.me.gone <= 0 && Q.me.inv > 0 && Math.hypot(o.x - Q.me.x, o.z - Q.me.z) > 5); }
  { const g = make('klasik', 3), Q = g.hole_, o = Q.holes[1]; Object.assign(o, { x: Q.me.x + .4, z: Q.me.z, size: 1, wide: Hole.SIZE[1] }); go(g, 2); assert.equal(g.score, 10); assert.ok(o.gone > 0); assert.equal(g.lives, 3); }
  { const g = make('klasik', 5), Q = g.hole_; away(g); Q.items = [toy('kale', Q.me.x, Q.me.z)]; go(g, 60); assert.equal(g.score, 40); assert.ok(Q.win > 0); go(g, 120); assert.equal(Q.level, 1); assert.equal(Q.me.size, 0); assert.equal(Q.holes.length, 3); assert.ok(Q.items.length > 120); }
  { const g = make('sure', 2), Q = g.hole_, o = Q.holes[1]; Object.assign(o, { x: Q.me.x + .4, z: Q.me.z, size: 4, wide: Hole.SIZE[4] }); go(g, 2); assert.equal(Q.me.size, 1); assert.ok(!g.over); }
});
test('aç delik: dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  const g = seeded(3, () => holeBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.hole_.me.x, g.hole_.me.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.hole), Object.keys(Hole.RULES), l); assert.ok(o.play.holeRush && o.play.holeCalm && o.play.touch.hole && o.games.hole); }
});
// ---- Büyüyen damla
// Yapay oyuncu, renkli damlaların izlediği yolu seçen işlevle (seek) oynar; every karede bir karar verir.
const dewBot = (mode, by, { W = 1280, H = 720, secs = 200, every = 8, stop } = {}) => {
  const g = new Game('dew', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1 }; g.wait = 0; let w;
  for (let i = 0; i < 60 * secs && !g.over && !stop?.(g); i++) {
    const Q = g.dew_; if (Q && i % every === 0) w = Dew.seek(Q, Q.me); let x = W / 2, y = H / 2, dx = 0, dz = 0; if (Q && w) { dx = w.x - Q.me.x; dz = w.z - Q.me.z; const d = Math.hypot(dx, dz) || 1, p = g.dewPoint(Q.me.x, Q.me.z), f = .2 * Math.min(W, H); x = p.x + dx / d * f; y = p.y + dz / d * f * .87; }
    if (by === 'el') { Object.assign(hand, { c: { x, y }, l: handUp([1, 1, 1, 1, 1], 0, 0, 90).map(k => ({ ...k, x: k.x + x, y: k.y + y })) }); g.update(1 / 60, [hand]); }
    else { if (by === 'tuş') { t.key('ArrowRight', dx > .12, g); t.key('ArrowLeft', dx < -.12, g); t.key('ArrowDown', dz > .12, g); t.key('ArrowUp', dz < -.12, g); } else t.points.size ? t.move(1, x, y) : t.press(1, x, y); g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('büyüyen damla: dikkatli oyuncu bir yıldızı geçer, çoğu iki yıldız alır, hiç oynamayan yıldız almaz', () => {
  for (const mode of Object.keys(Dew.RULES)) { let two = 0; for (const s of [2, 5, 8, 11]) { const g = seeded(s, () => dewBot(mode, 'dokun')); assert.ok(g.score >= g.stars[0], `${mode} ${s}: ${g.score}`); if (g.score >= g.stars[1]) two++; if (mode !== 'klasik') assert.ok(g.over && g.t > 85); if (mode === 'sakin') assert.equal(g.dew_.lost, 0); } assert.ok(two >= 2, `${mode} iki yıldız: ${two}`); }
  for (const s of [2, 5, 8]) { const n = seeded(s, () => { const n = new Game('dew', 1280, 720, null, { touch: true }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 500 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); return n; }); assert.ok(n.over && n.score < n.stars[0], `${s} dur: ${n.score}`); }
});
test('büyüyen damla: el, dokunma ve tuşla her ekranda oynanır, damla yaprakta ve ekranda kalır', () => {
  let s = 711; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Dew.RULES)) { const g = seeded(s++, () => dewBot(mode, by, { W, H, secs: 30 })), Q = g.dew_; assert.ok(g.score >= 12, `${mode} ${by} ${W}: ${g.score}`); for (const o of Q.drops) { for (const k of ['x', 'z', 'vx', 'vz', 'm', 'look']) assert.ok(Number.isFinite(o[k]), k); assert.ok(o.m > 0 && Math.abs(o.x) <= Dew.LX + 1 && Math.abs(o.z) <= Dew.LZ + 1); } for (const f of Q.food) assert.ok(Number.isFinite(f.x + f.z + f.m)); const p = g.dewPoint(Q.me.x, Q.me.z); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); }
});
const dewSet = (mode = 'klasik', m = 4) => seeded(6, () => { const g = new Game('dew', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.dew_; Object.assign(Q.me, { x: 0, z: 0, vx: 0, vz: 0, m, look: Dew.size(m), inv: 0 }); Q.food = []; Q.burrs = []; Q.drops.forEach(o => { if (o.foe) o.gone = 99; }); g.score = 0; return g; }), dewGo = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); });
test('büyüyen damla: küçüğü yutar, büyük damla bir can alır, yaprağın en büyüğü olunca yeni yaprak gelir', () => {
  const near = (g, m) => { const o = g.dew_.drops.find(o => o.foe); Object.assign(o, { x: .1, z: 0, vx: 0, vz: 0, m, look: Dew.size(m), gone: 0, inv: 0 }); return o; };
  { const g = dewSet('klasik', 9), o = near(g, 4); dewGo(g, 2); assert.ok(o.gone > 0 && o.by === g.dew_.me); assert.ok(g.score >= 5 && g.score <= 15); assert.equal(g.lives, 3); assert.ok(g.dew_.me.m > 9); }
  { const g = dewSet('klasik', 9), o = near(g, 9.5); dewGo(g, 2); assert.equal(o.gone, 0, 'yakın boydakiler birbirini yutmaz'); assert.equal(g.lives, 3); }
  { const g = dewSet('klasik', 6), o = near(g, 16); dewGo(g, 2); assert.equal(g.lives, 2); assert.ok(g.dew_.me.gone > 0 && o.m > 16); dewGo(g, 110); const me = g.dew_.me; assert.ok(me.gone <= 0 && me.inv > 0 && me.m >= 3); }
  { const g = dewSet('sure', 6); near(g, 16); dewGo(g, 2); assert.ok(g.dew_.me.gone > 0 && !g.over); }
  { const g = dewSet('klasik', Dew.GOAL + 1); dewGo(g, 2); assert.equal(g.score, 20); assert.ok(g.dew_.win > 0); dewGo(g, 150); assert.equal(g.dew_.level, 1); assert.ok(g.dew_.me.m < 10); }
});
test('büyüyen damla: ikinci parmak, boşluk ve yumruk fırlatır; kestane yalnızca büyük damlayı dağıtır', () => {
  const far = (g, f) => { const Q = g.dew_, x = Q.me.x; for (let i = 0; i < 20; i++) f(i); return Q.me.x - x; }, P = g => g.dewPoint(0, 0);
  const slow = (() => { const g = dewSet(), t = new Touch(), p = P(g); t.press(1, p.x + 140, p.y); return far(g, () => g.update(1 / 60, t.hands(g, 1 / 60))); })();
  { const g = dewSet(), t = new Touch(), p = P(g); t.press(1, p.x + 140, p.y); const d = far(g, i => { if (i === 2) t.press(2, p.x, p.y + 200); g.update(1 / 60, t.hands(g, 1 / 60)); }); assert.ok(d > slow * 1.3, `${d} ${slow}`); }
  { const g = dewSet(), t = new Touch(), d = far(g, i => { t.key('ArrowRight', true, g); if (i === 2) t.key(' ', true, g); g.update(1 / 60, t.hands(g, 1 / 60)); }); assert.ok(d > slow * 1.3, `${d} ${slow}`); }
  { const g = seeded(6, () => { const g = new Game('dew', 1280, 720, null, { mode: 'klasik' }); g.wait = 0; return g; }), H = f => { const c = g.dew_ ? g.dewPoint(g.dew_.me.x, g.dew_.me.z) : { x: 640, y: 360 }; return [{ id: 1, c: { x: c.x + 140, y: c.y }, l: handUp(f, 0, 0, 90).map(k => ({ ...k, x: k.x + c.x + 140, y: k.y + c.y })) }]; }; let most = 0; for (let i = 0; i < 40; i++) { g.update(1 / 60, H(i > 20 ? [1, 0, 0, 0, 0] : [1, 1, 1, 1, 1])); if (g.dew_) most = Math.max(most, g.dew_.me.dash || 0); if (i === 20) assert.equal(most, 0); } assert.ok(most > .2); }
  for (const [m, hit] of [[30, true], [4, false]]) { const g = dewSet('klasik', m); g.dew_.burrs = [{ x: .4, z: 0, a: 0, hit: 0 }]; dewGo(g, 2); assert.equal(g.dew_.me.m < m * .8, hit); assert.equal(g.dew_.food.length > 0, hit); assert.equal(g.lives, 3); }
});
test('büyüyen damla: dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  const g = seeded(3, () => dewBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.dew_.me.x, g.dew_.me.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.dew), Object.keys(Dew.RULES), l); assert.ok(o.play.dewRush && o.play.dewCalm && o.play.touch.dew && o.games.dew); }
});
// ---- Boya bölgesi
// Yapay oyuncu, rakiplerin yolunu seçen işlevle (guide) oynar; every karede bir karar verir.
const areaBot = (mode, by, { W = 1280, H = 720, secs = 200, every = 8, wits = { reach: 5, bold: .6, care: 4.5 }, stop } = {}) => {
  const g = new Game('area', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1 }; g.wait = 0; let w, B = {}, n = 0;
  for (let i = 0; i < 60 * secs && !g.over && !stop?.(g); i++) {
    const Q = g.area_; if (Q?.me.gone > 0) B = {}; else if (Q && i % every === 0) w = Area.guide(Q, Q.me, B, () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, wits); let x = W / 2, y = H / 2, dx = 0, dz = 0; if (Q && w) { dx = w.x - Q.me.x; dz = w.z - Q.me.z; const d = Math.hypot(dx, dz) || 1, p = g.areaPoint(Q.me.x, Q.me.z), f = .2 * Math.min(W, H); x = p.x + dx / d * f; y = p.y + dz / d * f * .84; }
    if (by === 'el') { Object.assign(hand, { c: { x, y }, l: handUp([1, 1, 1, 1, 1], 0, 0, 90).map(k => ({ ...k, x: k.x + x, y: k.y + y })) }); g.update(1 / 60, [hand]); }
    else { if (by === 'tuş') { t.key('ArrowRight', dx > .12, g); t.key('ArrowLeft', dx < -.12, g); t.key('ArrowDown', dz > .12, g); t.key('ArrowUp', dz < -.12, g); } else t.points.size ? t.move(1, x, y) : t.press(1, x, y); g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('boya bölgesi: dikkatli oyuncu yıldız alır, çoğu iki yıldızı geçer, hiç oynamayan yıldız almaz', () => {
  for (const mode of Object.keys(Area.RULES)) { let two = 0; for (const s of [2, 5, 8, 11]) { const g = seeded(s, () => areaBot(mode, 'dokun')); assert.ok(g.score >= g.stars[0], `${mode} ${s}: ${g.score}`); if (g.score >= g.stars[1]) two++; if (mode !== 'klasik') assert.ok(g.over && g.t > 85); if (mode === 'sakin') assert.equal(g.area_.lost, 0); } assert.ok(two >= 2, `${mode} iki yıldız: ${two}`); }
  for (const mode of Object.keys(Area.RULES)) for (const s of [2, 5]) { const n = seeded(s, () => { const n = new Game('area', 1280, 720, null, { touch: true, mode }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 95 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); return n; }); assert.ok(n.score < n.stars[0], `${s} dur: ${n.score}`); }
});
test('boya bölgesi: el, dokunma ve tuşla her ekranda oynanır, robot tuvalde ve ekranda kalır', () => {
  let s = 811; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Area.RULES)) { const g = seeded(s++, () => areaBot(mode, by, { W, H, secs: 40 })), Q = g.area_; assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); for (const o of Q.men) { for (const k of ['x', 'z', 'vx', 'vz', 'size']) assert.ok(Number.isFinite(o[k]), k); assert.ok(Math.abs(o.x) <= Area.LX && Math.abs(o.z) <= Area.LZ); } const p = g.areaPoint(Q.me.x, Q.me.z); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); }
});
const areaSet = (mode = 'klasik') => seeded(6, () => { const g = new Game('area', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); const Q = g.area_; Q.cells = []; Q.own.fill(0); Q.line.fill(0); Q.men.forEach(o => { if (o.id > 1) o.gone = 99; }); Object.assign(Q.me, { x: 0, z: 0, inv: 0 }); g.areaHome(Q, Q.me); return g; });
const areaWalk = (g, l, n = 1) => { const Q = g.area_; for (const [x, z] of l) for (let i = 0; i < 600 && Math.hypot(x - Q.me.x, z - Q.me.z) > .15 && !(Q.me.gone > 0); i++) { g.areaPad = { dir: [x - Q.me.x, z - Q.me.z] }; for (let k = 0; k < n; k++) g.update(1 / 60, []); } g.areaPad = null; };
test('boya bölgesi: çizgi eve dönünce içi boyanır, dönmeden boyanmaz', () => {
  const g = areaSet(), Q = g.area_, was = Q.me.size; areaWalk(g, [[6, 0], [6, 6]]); assert.ok(Q.me.trail > 30); assert.equal(Q.me.size, was); assert.equal(Q.own[Area.cellOf(3, 3)], 0); assert.equal(g.score, 0);
  areaWalk(g, [[0, 6], [0, 0]]); assert.equal(Q.me.trail, 0); assert.ok(Q.line.every(v => !v)); assert.equal(Q.own[Area.cellOf(3, 3)], 1); assert.equal(Q.own[Area.cellOf(6, 6)], 1); assert.equal(Q.own[Area.cellOf(-6, 6)], 0); assert.ok(Math.abs(g.score - (Q.me.size - was) / Area.WORTH) <= 1, `${g.score}`); assert.equal(g.lives, 3);
});
test('boya bölgesi: çizgisi kesilen durur, kendi rengindekine dokunulmaz, tuval dolunca yenisi gelir', () => {
  const foe = (g, o) => Object.assign(g.area_.men[1], { gone: 0, inv: 0, vx: 0, vz: 0, think: 99, want: { x: o.x, z: o.z }, trail: 0 }, o), go = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); });
  for (const [mode, lives] of [['klasik', 2], ['sure', 0], ['sakin', 0]]) { const g = areaSet(mode), Q = g.area_; areaWalk(g, [[7, 0]]); foe(g, { x: 4.5, z: 0 }); go(g, 2); assert.equal(g.lives, lives, mode); assert.equal(Q.me.gone > 0, mode !== 'sakin', mode); if (mode === 'klasik') { assert.ok(Q.line.every(v => v !== 1)); go(g, 110); assert.ok(Q.me.gone <= 0 && Q.own[Area.cellOf(Q.me.x, Q.me.z)] === 1); } }
  { const g = areaSet(); foe(g, { x: .3, z: 0 }); go(g, 5); assert.equal(g.lives, 3); assert.ok(!(g.area_.me.gone > 0)); }
  { const g = areaSet(), Q = g.area_; foe(g, { x: 9, z: 9 }); Area.disc(9, 9, 2, c => { Q.own[c] = 2; }); Area.disc(1, 0, .6, c => { Q.own[c] = 0; Q.line[c] = 2; }); Q.me.x = 1; go(g, 1); assert.equal(g.score, 10); assert.ok(Q.men[1].gone > 0); assert.ok(Q.own.every(v => v !== 2) && Q.line.every(v => v !== 2)); }
  { const g = areaSet(), Q = g.area_; for (let c = 0; c < Q.own.length / 2; c++) Q.own[c] = 1; g.areaCount(Q); go(g, 1); assert.equal(g.score, 20); assert.ok(Q.win > 0); go(g, 160); assert.equal(Q.level, 1); assert.ok(Q.share < .1); assert.equal(Q.men.length, 4); }
});
test('boya bölgesi: dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  const g = seeded(3, () => areaBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.area_.me.x, g.area_.me.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.area), Object.keys(Area.RULES), l); assert.ok(o.play.areaRush && o.play.areaCalm && o.play.touch.area && o.games.area); }
});
// ---- Göktaşı devriyesi
// Yapay oyuncu: yaklaşan şeyden kaçar, değilse en yakın kayaya döner. Nişanı küçük bir payla şaşar.
const patrolPilot = (Q, n) => {
  const O = [...Q.rocks.map(r => ({ ...r, r: Patrol.BIG[r.size] })), ...(Q.foe ? [{ ...Q.foe, r: 1 }] : []), ...Q.orbs.map(o => ({ ...o, r: .3, orb: true }))], far = o => Math.hypot(o.x - Q.x, o.z - Q.z); let bx = 0, bz = 0, bad = 0;
  for (const o of O) { const dx = Q.x - o.x - (o.vx - Q.vx) * .4, dz = Q.z - o.z - (o.vz - Q.vz) * .4, d = Math.hypot(dx, dz), w = (2.2 - d + o.r) / 2.2; if (w > 0) { bx += dx / d * w; bz += dz / d * w; bad = Math.max(bad, w); } } if (bad > .35) return { a: Math.atan2(bz, bx), k: 1 };
  const T = O.filter(o => !o.orb).sort((a, b) => far(a) - far(b))[0]; if (!T) return null; const t = far(T) / Patrol.LIGHT; return { a: Math.atan2(T.z + (T.vz - Q.vz) * t - Q.z, T.x + (T.vx - Q.vx) * t - Q.x) + Math.sin(n * 2.4) * .2, k: far(T) > 9 ? .7 : 0 };
};
const patrolBot = (mode, by, { W = 1280, H = 720, secs = 120, stop } = {}) => {
  const g = new Game('patrol', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1 }; g.wait = 0; let w;
  for (let i = 0; i < 60 * secs && !g.over && !stop?.(g); i++) {
    const Q = g.patrol_; if (Q && i % 12 === 0) w = patrolPilot(Q, i / 12); const p = Q && w ? g.patrolPoint(Q.x, Q.z) : { x: W / 2, y: H / 2 }, f = (w ? .10 + .22 * w.k : 0) * Math.min(W, H), dx = w ? Math.cos(w.a) : 0, dz = w ? Math.sin(w.a) : 0, x = p.x + dx * f, y = p.y + dz * f / 1.12;
    if (by === 'el') { const l = handUp([1, 1, 1, 1, 1], 0, 0, 90), cx = (l[0].x + l[9].x * 2) / 3, cy = (l[0].y + l[9].y * 2) / 3; Object.assign(hand, { c: { x, y }, l: l.map(k => ({ ...k, x: k.x - cx + x, y: k.y - cy + y })) }); g.update(1 / 60, [hand]); }
    else { if (by === 'tuş') { t.key('ArrowRight', dx > .38, g); t.key('ArrowLeft', dx < -.38, g); t.key('ArrowDown', dz > .38, g); t.key('ArrowUp', dz < -.38, g); } else t.points.size ? t.move(1, x, y) : t.press(1, x, y); g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('göktaşı devriyesi: dikkatli oyuncu yıldız alır, çoğu iki yıldızı geçer, hiç oynamayan puan almaz', () => {
  for (const mode of Object.keys(Patrol.RULES)) { let two = 0; for (const s of [2, 5, 8, 11]) { const g = seeded(s, () => patrolBot(mode, 'dokun', { secs: 300 })); assert.ok(g.score >= g.stars[0], `${mode} ${s}: ${g.score}`); if (g.score >= g.stars[1]) two++; if (mode !== 'klasik') assert.ok(g.over && g.t > 85); if (mode === 'sakin') { assert.equal(g.patrol_.lost, 0); assert.equal(g.patrol_.foe, null); } } assert.ok(two >= 2, `${mode} iki yıldız: ${two}`); }
  for (const mode of Object.keys(Patrol.RULES)) for (const s of [2, 5]) { const n = seeded(s, () => { const n = new Game('patrol', 1280, 720, null, { touch: true, mode }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 95 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); return n; }); assert.equal(n.score, 0, `${mode} ${s}`); }
});
test('göktaşı devriyesi: el, dokunma ve tuşla her ekranda oynanır, gemi ekranda, kayalar yakında kalır', () => {
  let s = 911; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Patrol.RULES)) { const g = seeded(s++, () => patrolBot(mode, by, { W, H, secs: 45 })), Q = g.patrol_; assert.ok(g.score >= 15, `${mode} ${by} ${W}: ${g.score}`); for (const k of ['x', 'z', 'vx', 'vz', 'a', 'bank', 'push']) assert.ok(Number.isFinite(Q[k]), k); for (const r of Q.rocks) assert.ok(Math.abs(r.x - Q.x) <= Patrol.SPAN / 2 + .5 && Math.abs(r.z - Q.z) <= Patrol.SPAN / 2 + .5); assert.ok(Q.rocks.length < 60); const p = g.patrolPoint(Q.x, Q.z); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); }
});
const patrolSet = (mode = 'klasik') => seeded(6, () => { const g = new Game('patrol', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); Object.assign(g.patrol_, { rocks: [], inv: 0, wait: 99, a: 0, vx: 0, vz: 0 }); g.score = 0; return g; }), patrolGo = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); });
const patrolStone = (g, size, x, z, o) => Object.assign(g.patrolRock(g.patrol_, size, g.patrol_.x + x, g.patrol_.z + z, 0, false), { vx: 0, vz: 0, ...o });
test('göktaşı devriyesi: yakını göstermek döndürür, uzağı göstermek uçurur, bırakınca ışık atılmaz', () => {
  for (const [far, moves] of [[70, false], [300, true]]) { const g = patrolSet(), Q = g.patrol_; patrolStone(g, 3, 20, 20); for (let i = 0; i < 40; i++) { const p = g.patrolPoint(Q.x, Q.z); g.patrolPad = { x: p.x, y: p.y + far }; patrolGo(g, 1); } assert.ok(Math.abs(Q.a - Math.PI / 2) < .1, `${far}: ${Q.a}`); assert.equal(Math.hypot(Q.vx, Q.vz) > 2, moves, `${far}`); assert.ok(Q.shots.length > 0); g.patrolPad = null; patrolGo(g, 60); assert.equal(Q.shots.length, 0); }
});
test('göktaşı devriyesi: kaya ikiye, sonra ikiye ayrılır; yeşil damarlıdan pil çıkar, dalga bitince yenisi gelir', () => {
  const g = patrolSet(), Q = g.patrol_, shoot = () => { const r = Q.rocks[0]; g.patrolBreak(Q, r, { vx: 1, vz: 0 }); }; patrolStone(g, 3, 9, 0, { ore: true }); shoot(); assert.deepEqual(Q.rocks.map(r => r.size), [2, 2]); assert.equal(g.score, 1); assert.equal(Q.cells.length, 1); while (Q.rocks.length) shoot(); assert.equal(g.score, 1 + 2 * 2 + 4 * 3);
  Object.assign(Q.cells[0], { x: Q.x, z: Q.z }); patrolGo(g, 1); assert.ok(Q.power > 7); assert.equal(g.score, 17 + 5 + 10); patrolGo(g, 125); assert.equal(Q.level, 1); assert.equal(Q.rocks.length, 4); g.patrolPad = { dir: [1, 0], k: 0 }; patrolGo(g, 30); assert.ok(Q.shots.some(s => Q.shots.filter(o => o.t === s.t).length === 3));
  const e = patrolSet(), P = e.patrol_; patrolStone(e, 2, 6, .4); e.patrolPad = { dir: [1, 0], k: 0 }; for (let i = 0; i < 60 && P.rocks.length === 1; i++) patrolGo(e, 1); assert.equal(e.score, 2);
});
test('göktaşı devriyesi: çarpınca can gider ve gemi korunur, sakinde kaya seker, mor gemi iki vuruşta gider', () => {
  for (const [mode, lives, lost] of [['klasik', 2, 1], ['sure', 0, 1], ['sakin', 0, 0]]) { const g = patrolSet(mode), Q = g.patrol_, r = patrolStone(g, 2, 1, 0, { vx: -2 }); patrolGo(g, 1); assert.equal(g.lives, lives, mode); assert.equal(Q.lost, lost, mode); assert.ok(Q.inv > 0 && r.vx > 0); patrolGo(g, 20); assert.equal(Q.lost, lost, mode); }
  { const g = patrolSet(), Q = g.patrol_; patrolStone(g, 3, 20, 20); Q.orbs.push({ x: Q.x, z: Q.z, vx: 0, vz: 0, t: 0 }); patrolGo(g, 2); assert.equal(g.lives, 2); assert.equal(Q.orbs.length, 0); }
  { const g = patrolSet(), Q = g.patrol_; patrolStone(g, 3, -20, 20); Q.foe = { x: Q.x + 6, z: Q.z, vx: 0, vz: 0, hp: 2, fire: 99, hit: 0, t: 0 }; g.patrolPad = { dir: [1, 0], k: 0 }; for (let i = 0; i < 180 && Q.foe; i++) patrolGo(g, 1); assert.equal(Q.foe, null); assert.equal(g.score, 15); }
});
test('göktaşı devriyesi: dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  const g = seeded(3, () => patrolBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.patrol_.x, g.patrol_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.patrol), Object.keys(Patrol.RULES), l); assert.ok(o.play.patrolRush && o.play.patrolCalm && o.play.touch.patrol && o.games.patrol); }
});
// ---- Aya iniş
// Tohum 7919 ile çarpılır: küçük tohumda ilk rastgele sayı hep sıfıra yakındır, her deneme aynı aya düşerdi.
// Yapay oyuncu steer ile sürer; kararı parmağın, elin ya da okların yerine çevrilir ve küçük bir payla şaşar.
const landerBot = (mode, by, { W = 1280, H = 720, secs = 200, stop } = {}) => {
  const g = new Game('lander', W, H, null, { touch: by !== 'el', mode }), t = new Touch(), hand = { id: 1 }; g.wait = 0; let w, no = 0, pad, n = 0;
  for (let i = 0; i < 60 * secs && !g.over && !stop?.(g); i++) {
    const Q = g.lander_; if (Q && Q.no !== no) { no = Q.no; pad = Q.pads.reduce((a, b) => Math.abs(b.x - Q.x) - b.w * 3 < Math.abs(a.x - Q.x) - a.w * 3 ? b : a); } if (Q && i % 8 === 0) { w = Lander.steer(Q, pad); w.turn += Math.sin(++n * 2.4) * .15; } const M = Math.min(W, H), p = Q ? g.landerPoint(Q.x, Q.y + Lander.HIGH * .5) : { x: W / 2, y: H / 2 }, u = w ? Math.sign(w.turn) * (.03 + .24 * Math.min(1, Math.abs(w.turn))) : 0, v = w ? w.lift > .05 ? .04 + .22 * w.lift : -.16 : 0, x = p.x + u * M, y = p.y - v * M;
    if (by === 'el') { const l = handUp([1, 1, 1, 1, 1], 0, 0, 90), cx = (l[0].x + l[9].x * 2) / 3, cy = (l[0].y + l[9].y * 2) / 3; Object.assign(hand, { c: { x, y }, l: l.map(k => ({ ...k, x: k.x - cx + x, y: k.y - cy + y })) }); g.update(1 / 60, [hand]); }
    else { if (by === 'tuş') { const on = w && (i % 8) / 8 < w.lift; t.key('ArrowUp', !!on, g); t.key('ArrowRight', !!w && w.turn > .3, g); t.key('ArrowLeft', !!w && w.turn < -.3, g); } else t.points.size ? t.move(1, x, y) : t.press(1, x, y); g.update(1 / 60, t.hands(g, 1 / 60)); }
  } return g;
};
test('aya iniş: her yerde üç düz pist var, ay yüzeyi pürüzsüz ve sınırları kapalı', () => {
  for (let seed = 0; seed < 60; seed++) for (const level of [0, 4, 12]) { const Q = Lander.moon(seed * 13, level); assert.deepEqual(Q.pads.map(p => p.m).sort(), [1, 2, 3]); for (const p of Q.pads) { assert.ok(Math.abs(p.x) + p.w / 2 < Lander.EDGE - 4); for (let x = p.x - p.w / 2; x <= p.x + p.w / 2; x += .2) assert.ok(Math.abs(Lander.lie(Q, x) - p.y) < .02, `${seed} ${level} ${p.m}`); } for (let i = 1; i < Lander.N; i++) { assert.ok(Number.isFinite(Q.land[i]) && Q.land[i] >= .2 && Q.land[i] < 16); assert.ok(Math.abs(Q.land[i] - Q.land[i - 1]) < 2.6, `${seed} ${i}`); } }
});
test('aya iniş: dikkatli oyuncu yıldız alır, çoğu iki yıldızı geçer, hiç oynamayan yıldız almaz', () => {
  for (const mode of Object.keys(Lander.RULES)) { let two = 0; for (const s of [2, 5, 8, 11]) { const g = seeded(s * 7919, () => landerBot(mode, 'dokun', { secs: 400 })); assert.ok(g.score >= g.stars[0], `${mode} ${s}: ${g.score}`); if (g.score >= g.stars[1]) two++; if (mode !== 'klasik') assert.ok(g.over && g.t > 85); if (mode === 'sakin') { assert.equal(g.lander_.lost, 0); assert.equal(g.lander_.fuel, 1); } } assert.ok(two >= 2, `${mode} iki yıldız: ${two}`); }
  for (const mode of Object.keys(Lander.RULES)) for (const s of [2, 5]) { const n = seeded(s * 7919, () => { const n = new Game('lander', 1280, 720, null, { touch: true, mode }), t = new Touch(); n.wait = 0; for (let i = 0; i < 60 * 95 && !n.over; i++) n.update(1 / 60, t.hands(n, 1 / 60)); return n; }); assert.ok(n.score < n.stars[0], `${mode} ${s}: ${n.score}`); }
});
test('aya iniş: el, dokunma ve tuşla her ekranda inilir, modül ekranda ve sınırlar içinde kalır', () => {
  let s = 1011; for (const by of ['el', 'dokun', 'tuş']) for (const [W, H] of [[1280, 720], [720, 1280], [360, 740]]) for (const mode of Object.keys(Lander.RULES)) { const g = seeded(s++ * 7919, () => landerBot(mode, by, { W, H, secs: 60 })), Q = g.lander_; assert.ok(Q.safe >= 1, `${mode} ${by} ${W}: ${Q.safe}`); for (const k of ['x', 'y', 'vx', 'vy', 'a', 'va', 'lift', 'fuel']) assert.ok(Number.isFinite(Q[k]), k); assert.ok(Math.abs(Q.x) <= Lander.EDGE && Q.y <= 21); const p = g.landerPoint(Q.x, Q.y + 1); assert.ok(p.x > 0 && p.x < W && p.y > 0 && p.y < H, `${mode} ${by} ${W}`); }
});
const landerSet = (mode = 'klasik', o) => seeded(6, () => { const g = new Game('lander', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.update(1 / 60, []); Object.assign(g.lander_, { cells: [], junk: [], inv: 0, vx: 0, vy: 0, a: 0, va: 0, ...o?.(g.lander_) }); g.score = 0; return g; }), landerGo = (g, n) => seeded(6, () => { for (let i = 0; i < n; i++) g.update(1 / 60, []); });
test('aya iniş: yumuşak iniş pistin puanını verir ve yeni yere geçilir, sert iniş can götürür', () => {
  for (const m of [1, 2, 3]) for (const [vy, more] of [[-.9, 5], [-2, 0]]) { const g = landerSet('klasik', Q => { const p = Q.pads.find(p => p.m === m); return { x: p.x, y: p.y + .02, vy }; }), Q = g.lander_; landerGo(g, 2); assert.ok(Q.down > 0); assert.equal(g.score, m * 10 + more, `${m} ${vy}`); assert.equal(g.lives, 3); landerGo(g, 230); assert.equal(Q.level, 1); assert.equal(Q.down, 0); assert.ok(Q.y > 12); }
  for (const [mode, lives, lost] of [['klasik', 2, 1], ['sure', 0, 1], ['sakin', 0, 0]]) { const g = landerSet(mode, Q => ({ x: Q.pads[1].x, y: Q.pads[1].y + .05, vy: -5 })), Q = g.lander_; landerGo(g, 3); assert.equal(g.lives, lives, mode); assert.equal(Q.lost, lost, mode); assert.equal(g.score, 0); if (lost) { landerGo(g, 110); assert.ok(Q.crash <= 0 && Q.y > 12); } else assert.ok(Q.vy > 0); }
  { const g = landerSet('klasik', Q => ({ x: Q.pads[1].x, y: Q.pads[1].y + .02, vy: -.8, a: .6 })), Q = g.lander_; landerGo(g, 2); assert.equal(Q.lost + Number(Q.vy > 0) > 0, true); assert.equal(Q.down, 0); }
});
test('aya iniş: motor yukarı iter ve yakıt yakar, yakıt bitince söner, pil doldurur, kayaya çarpan can kaybeder', () => {
  { const g = landerSet(), Q = g.lander_; g.landerPad = { dir: [0, -1] }; landerGo(g, 60); assert.ok(Q.vy > .5 && Q.fuel < .95); Q.fuel = 0; landerGo(g, 60); assert.equal(Q.lift, 0); assert.ok(Q.vy < 2); }
  { const g = landerSet('sakin'), Q = g.lander_; g.landerPad = { dir: [0, -1] }; landerGo(g, 120); assert.equal(Q.fuel, 1); }
  { const g = landerSet(), Q = g.lander_, p = g.landerPoint(Q.x, Q.y + Lander.HIGH * .5); g.landerPad = { x: p.x + 220, y: p.y }; landerGo(g, 30); assert.ok(Q.a > .2 && Q.vx > .2 && Q.lift > 0); g.landerPad = null; landerGo(g, 40); assert.equal(Q.lift, 0); }
  { const g = landerSet(), Q = g.lander_; Q.fuel = .4; Q.cells = [{ x: Q.x, y: Q.y + 1 }]; landerGo(g, 1); assert.equal(g.score, 3); assert.ok(Q.fuel > .69); assert.equal(Q.cells.length, 0); }
  { const g = landerSet(), Q = g.lander_; Q.junk = [{ x: Q.x + .4, y: Q.y + 1, v: 0, s: .5, r: .7 }]; landerGo(g, 1); assert.equal(g.lives, 2); assert.ok(Q.crash > 0); }
});
test('aya iniş: dönünce kaldığı yerden sürer, yazıları on dilde var', async () => {
  const g = seeded(3, () => landerBot('klasik', 'dokun', { stop: g => g.t > 9 })), t = g.turned(720, 1280, {}); assert.equal(t.lander_.x, g.lander_.x); assert.equal(t.score, g.score);
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.lander), Object.keys(Lander.RULES), l); assert.ok(o.play.landerRush && o.play.landerCalm && o.play.touch.lander && o.games.lander); }
});
test('hedef: puanın yanında sıradaki yıldız durur, bölümün hedefi varsa o yazar', () => {
  const g = new Game('penalty', 1280, 720, null, { touch: true }), S = g.mode.stars; assert.equal(g.aimStar().need, S[0]); g.score = S[0]; assert.equal(g.aimStar().need, S[1]); g.score = S[2]; assert.equal(g.aimStar().need, null); g.score = 3; g.target = 12; assert.equal(g.aimStar().need, 12); g.score = 12; assert.equal(g.aimStar().need, null);
  for (const d of GAMES) { if (d.free || d.held || d.bare || d.goal === false || !d.modes?.[0]?.stars) continue; const a = new Game(d.id, 390, 844, null, { touch: true }).aimStar(); assert.ok(a?.need > 0, d.id); }
});
test('yakalanma sahnesi: can bitince oynar ve sonra oyun biter; üç boyut yoksa ya da can varsa oynamaz', () => {
  const own = GAMES.filter(d => d.ownEnd && !d.wild).map(d => d.id); for (const id of ['runner', 'copter', 'isles', 'hedge', 'strider', 'hopper', 'helix', 'climber', 'meteor', 'swing', 'jetpack', 'rhythm', 'leap', 'hoops', 'penalty', 'sled', 'soar', 'dash', 'barrel', 'trial', 'park', 'escort', 'hole', 'dew', 'area', 'patrol', 'lander']) {
    assert.ok(own.includes(id), id); const run = scene => { const g = new Game(id, 1280, 720, null, { touch: true }); g.wait = 0; if (scene) g.view = { scene: { shoot() {}, point: () => ({ x: 0, y: 0, s: 1 }) } }; g.lives = 1; g.lose(.9); let n = 0; while (!g.over && n < 900) { g.update(1 / 60, []); n++; } return [g, n / 60]; };
    const [a, long] = run(true), [b, short] = run(false); assert.ok(a.over && a.caught_ > 4, id); assert.ok(long > 5 && long < 5.4, `${id} ${long}`); assert.ok(b.over && !b.caught_ && short < 1.1, `${id} ${short}`);
    const t = a.turned(720, 1280, {}); assert.equal(t.caught_, a.caught_); } const c = new Game('hoops', 1280, 720, null, { touch: true, mode: 'sure' }); assert.equal(c.canCatch(), false);
});
test('yakalanma sahnesi: yazısı on dilde vardır', async () => { for (const l of LANGS) assert.ok((await import(`../src/i18n/diller/${l}.js`)).default.play.caught, l); });

// ---- Pil Salıncağı
const vineSet = (L, mode = 'klasik', by = 'dokun', W = 1280, H = 720) => { const g = new Game('vines', W, H, null, { touch: by !== 'el', mode }); g.wait = 0; g.met = true; const Q = g.vines_ = g.vinesStart(); if (L) { Q.maps = [L]; Q.n = 0; g.vinesDeal(Q); } return g; };
// Yapay oyuncu: her bölümde kayıtlı sırayı kayıtlı anlarda koparır.
const vineBot = (mode, by, W, H) => {
  const g = vineSet(null, mode, by, W, H), t = new Touch(); let f = 0, go = 0, wipe = 0, hand, still;
  for (; f < 60 * 400 && !g.over; f++) {
    const Q = g.vines_, L = Q.L, k = Q.cuts, i = L.o[k], ready = Q.phase === 'oyna' && k < L.o.length && Q.S.t >= L.t[k] - 1 / 60 && f > go; let tracks = [];
    if (by === 'el') { const rest = { id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: g.W * .98, y: g.H * .98, z: 0 })) }; tracks = [still ||= rest]; if (ready && !wipe) { const p = Q.ropes[i].p, a = g.vinesAt(p[6].x, p[6].y), b = g.vinesAt(p[8].x, p[8].y), l = Math.hypot(b.x - a.x, b.y - a.y), m = g.vinesSpots().find(q => q.i === i); hand = { hs: 90, m, dx: -(b.y - a.y) / l * g.U * .03, dy: (b.x - a.x) / l * g.U * .03 }; wipe = 2; } if (wipe) { const k = wipe === 2 ? -1 : 1; hand.l = Array.from({ length: 21 }, () => ({ x: hand.m.x + hand.dx * k, y: hand.m.y + hand.dy * k, z: 0 })); tracks.push(hand); if (!--wipe) go = f + 5; } }
    else { if (ready) { const s = g.vinesSpots(), n = s.findIndex(q => q.i === i), q = s[n]; if (by === 'dokun') { t.press(1, q.x, q.y); t.release(1); } else if (by === 'tuş') t.key(String(n + 1), true, g); else { const p = Q.ropes[i].p, a = g.vinesAt(p[6].x, p[6].y), b = g.vinesAt(p[8].x, p[8].y), l = Math.hypot(b.x - a.x, b.y - a.y), dx = -(b.y - a.y) / l * g.U * .03, dy = (b.x - a.x) / l * g.U * .03; t.press(1, q.x - dx, q.y - dy); t.hands(g, 1 / 60); t.move(1, q.x + dx, q.y + dy); t.hands(g, 1 / 60); t.release(1); } go = f + 2; } else if (by === 'tuş') for (const n of '1234') t.key(n, false, g); tracks = t.hands(g, 1 / 60); }
    g.update(1 / 60, tracks); assert.ok(Number.isFinite(Q.S.x + Q.S.y + g.score));
  } return g;
};
test('pil salıncağı: her bölüm çözülür, biraz erken ya da geç koparan da pili ulaştırır', () => {
  for (const [mode, slip] of [['kolay', .13], ['klasik', .09], ['usta', .06]]) for (const pair of Vine.LEVELS[mode]) { assert.equal(pair.length, 2); for (const L of pair) for (const d of [0, slip, -slip]) { const S = Vine.run(L, L.o, L.t.map(v => v + d)); assert.equal(S.out, 'home', mode + JSON.stringify(L)); if (!d) assert.ok(S.got.every(Boolean), 'kıvılcımlar yolda'); if (L.m) assert.ok(S.hop); if (L.l) assert.ok(S.slide); } }
});
test('pil salıncağı: dört yolla da baştan sona oynanır, en yüksek puan alınır', () => {
  let s = 31; for (const mode of Object.keys(Vine.LEVELS)) for (const by of ['dokun', 'kaydır', 'tuş', 'el']) { const tall = s % 2, g = seeded(s++, () => vineBot(mode, by, tall ? 720 : 1280, tall ? 1280 : 720)), n = Vine.LEVELS[mode].length; assert.ok(g.over, mode + by); assert.equal(g.lives, g.def.lives, mode + by); assert.ok(g.score >= n * 20 + g.def.lives * 10, `${mode} ${by} ${g.score}`); assert.ok(g.score >= g.mode.stars[2]); }
});
test('pil salıncağı: kaçan pil can götürür, kolayda götürmez; canlar bitince oyun biter', () => {
  const off = { v: [[0, 10, 3]], b: [0, 7], d: [3, 2, 0, 0], s: [[0, 5], [0, 4], [0, 3]], o: [0], t: [1] };
  for (const mode of ['kolay', 'klasik']) { const g = vineSet(off, mode); let n = 0; for (let i = 0; i < 60 * 40 && !g.over && n < 4; i++) { const Q = g.vines_; if (Q.phase === 'oyna' && Q.S.on[0]) { g.vinesCut(Q, 0); n++; } g.update(1 / 60, []); } for (let i = 0; i < 200; i++) g.update(1 / 60, []); assert.equal(g.score, 0, 'kaçan pilin kıvılcımı puan vermez'); assert.equal(g.over, mode === 'klasik'); if (mode === 'klasik') assert.ok(g.fell != null); }
  const idle = vineSet(null, 'klasik'); for (let i = 0; i < 60 * 60; i++) idle.update(1 / 60, []); assert.equal(idle.lives, 3); assert.equal(idle.score, 0); assert.ok(!idle.over);
});
test('pil salıncağı: kamerada yavaş geçen el koparmaz, bekleyen parmak koparır; kolayda sarmaşık doğru anda yanar', () => {
  const L = Vine.LEVELS.kolay[0][0], g = vineSet(L, 'kolay', 'el'), Q = g.vines_, hand = { id: 1, hs: 90 }, put = (x, y) => { hand.l = Array.from({ length: 21 }, () => ({ x, y, z: 0 })); g.update(1 / 60, [hand]); }, m = g.vinesSpots()[0];
  for (let i = -60; i <= 60; i++) put(m.x + i * 4, m.y); assert.ok(Q.S.on[0]); assert.ok(g.vinesHelp(Q).now); for (let i = 0; i < 50; i++) put(m.x, m.y); assert.ok(!Q.S.on[0]);
  const f = vineSet(Vine.LEVELS.kolay[1][0], 'kolay'), F = f.vines_; let seen = 0, dark = 0; for (let i = 0; i < 600; i++) { f.update(1 / 60, []); f.vinesHelp(F).now ? seen++ : dark++; } assert.ok(seen > 20 && dark > 20); while (!f.vinesHelp(F).now) f.update(1 / 60, []); f.vinesCut(F, 0); for (let i = 0; i < 400 && F.phase === 'oyna'; i++) f.update(1 / 60, []); assert.equal(F.S.out, 'home');
  const k = vineSet(Vine.LEVELS.klasik[1][0]), K = k.vines_, t = new Touch(); assert.equal(k.vinesHelp(K), null); t.key('ArrowRight', true, k); t.hands(k, .016); k.update(1 / 60, []); const w = K.pick; t.key(' ', true, k); t.hands(k, .016); k.update(1 / 60, []); assert.ok(!K.S.on[w]); assert.equal(K.cuts, 1);
});
test('pil salıncağı: bahçe her ekrana sığar, yazıları on dilde tamdır', async () => {
  for (const [W, H] of [[1280, 720], [720, 1280], [844, 390], [390, 844], [768, 1024]]) for (const by of ['el', 'dokun']) { const g = vineSet(null, 'usta', by, W, H), P = g.vinesPlace(), a = g.vinesAt(-4.5, 12), b = g.vinesAt(4.5, 0); assert.ok(a.x >= 0 && b.x <= W && a.y >= 0 && b.y <= H, `${W}x${H}`); assert.ok(P.s * .62 > 14); const q = g.vinesTo(...Object.values(g.vinesAt(1.5, 7))); assert.ok(Math.abs(q.x - 1.5) + Math.abs(q.y - 7) < 1e-9); }
  for (const l of LANGS) { const o = (await import(`../src/i18n/diller/${l}.js`)).default; assert.deepEqual(Object.keys(o.play.versions.vines), Object.keys(Vine.LEVELS), l); assert.equal(o.play.vinesWords.length, 11, l); }
});

// ---- Hortum Bahçesi
const hoseSet = (mode = 'klasik', touch = true, W = 1280, H = 720) => { const g = new Game('hoses', W, H, null, { touch, mode }); g.wait = 0; g.met = true; g.hosesDeal(); return g; };
test('hortum bahçesi: bahçeler çözülebilir, çözüm her kareyi kaplar', () => {
  for (const id in Hose.BEDS) for (const [n, k] of Hose.BEDS[id].sets) for (let i = 0; i < 20; i++) { const s = Hose.plant(n, k); assert.equal(s.length, k); assert.equal(s.flat().length, n * n); assert.equal(Hose.covered(s), n * n); for (const p of s) { assert.ok(p.length > 2); p.forEach((q, j) => assert.ok(!j || Hose.beside(n, q).includes(p[j - 1]))); } }
});
test('hortum bahçesi: hortum uzar, geri sarılır, başka hortumu keser, başka renge giremez', () => {
  const ends = [[0, 2], [6, 8], [3, 5]], P = [[0], [], []]; assert.equal(Hose.extend(3, ends, P, 0, 1), -1); assert.equal(Hose.extend(3, ends, P, 0, 7), null); assert.equal(Hose.extend(3, ends, P, 0, 4), -1); assert.deepEqual(P[0], [0, 1, 4]); assert.equal(Hose.extend(3, ends, P, 0, 7), -1); assert.equal(Hose.extend(3, ends, P, 0, 8), null, 'başka rengin ucu'); assert.equal(Hose.extend(3, ends, P, 0, 1), -1); assert.deepEqual(P[0], [0, 1]);
  P[2] = [3, 4]; assert.equal(Hose.extend(3, ends, P, 0, 4), 2); assert.deepEqual(P[2], []); Hose.extend(3, ends, P, 0, 1); assert.equal(Hose.extend(3, ends, P, 0, 2), -1); assert.ok(Hose.linked(P[0], ends[0])); assert.equal(Hose.extend(3, ends, P, 0, 5), null, 'bağlanan hortum uzamaz');
});
test('hortum bahçesi: parmakla, klavyeyle ve kamerada bütün bahçeler biter', () => {
  for (const mode of Object.keys(Hose.BEDS)) for (const by of ['parmak', 'tuş', 'el']) {
    const g = hoseSet(mode, by !== 'el', by === 'tuş' ? 390 : 1280, by === 'tuş' ? 844 : 720), t = new Touch(), run = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, by === 'el' ? hand : t.hands(g, 1 / 60)); }; let hand = [], stage = -1; const away = () => { hand = [{ id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: g.W * .99, y: g.H * .98, z: 0 })) }]; }, put = i => { const p = g.hosesCell(i); hand = [{ id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ ...p, z: 0 })) }]; }, tap = k => { t.key(k, true, g); run(); t.key(k, false, g); run(); };
    for (let guard = 0; guard < 9000 && !g.over; guard++) {
      const Q = g.hoses_; if (Q.phase !== 'oyna' || Q.stage === stage) { away(); run(); continue; } stage = Q.stage;
      for (let c = 0; c < Q.sol.length; c++) { const S = Q.sol[c];
        if (by === 'parmak') { S.forEach((i, j) => { const p = g.hosesCell(i); j ? t.move(1, p.x, p.y) : t.press(1, p.x, p.y); run(); }); t.release(1); run(2); }
        else if (by === 'tuş') { for (let a = 0; Q.pad !== S[0] && a < 40; a++) { const d = S[0] % Q.n - (Q.pad ?? Q.ends[0][0]) % Q.n, r = (S[0] / Q.n | 0) - ((Q.pad ?? Q.ends[0][0]) / Q.n | 0); if (!d && !r) break; tap(d > 0 ? 'ArrowRight' : d < 0 ? 'ArrowLeft' : r > 0 ? 'ArrowDown' : 'ArrowUp'); } tap(' '); for (let j = 1; j < S.length; j++) { const d = S[j] - S[j - 1]; tap(d === 1 ? 'ArrowRight' : d === -1 ? 'ArrowLeft' : d > 0 ? 'ArrowDown' : 'ArrowUp'); } }
        else { put(S[0]); run(90); for (const i of S) { put(i); run(3); } away(); run(3); }
        assert.ok(Hose.linked(Q.paths[c], Q.ends[c]), `${mode} ${by} ${stage}/${c}`); }
      assert.equal(Q.phase, 'son');
    }
    assert.ok(g.over, `${mode} ${by}`); assert.equal(g.score, Hose.most(mode)); assert.ok(g.score >= g.stars[2]);
  }
});
test('hortum bahçesi: usta sürümde boş kare kalırsa bahçe bitmez', () => {
  const sol = [[0, 5, 6, 1], [2, 3, 4, 9, 8, 7, 12, 11, 10], [15, 20, 21, 16], [13, 14, 19, 24, 23, 18, 17, 22]]; for (const mode of ['klasik', 'usta']) { const g = new Game('hoses', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.met = true; g.hosesDeal(sol); const Q = g.hoses_; Q.paths = [[0, 1], ...sol.slice(1).map(p => [...p])]; g.hosesDone(0); assert.equal(Q.phase, mode === 'usta' ? 'oyna' : 'son'); if (mode === 'usta') { g.hosesKey('ipucu'); assert.equal(Q.phase, 'son'); assert.equal(g.score, 30, 'aynı çiçek bir kez puan verir, ipucu 10 düşürür'); } }
});
test('hortum bahçesi: ipuçları her zaman bitirir, silme boşaltır, bahçe ekrana sığar', () => {
  const g = hoseSet('usta'), Q = g.hoses_; g.hosesKey('ipucu'); assert.ok(Q.paths.some(p => p.length)); g.hosesKey('sil'); assert.ok(Q.paths.every(p => !p.length)); for (let i = 0; i < Q.sol.length; i++) g.hosesKey('ipucu'); assert.equal(Q.phase, 'son');
  for (const [W, H] of [[1280, 720], [720, 1280], [844, 390], [390, 844], [768, 1024]]) for (const touch of [true, false]) { const g = hoseSet('usta', touch, W, H), P = g.hosesPlace(), B = P.board; assert.ok(B.x >= 0 && B.y >= 0 && B.x + B.w <= W && B.y + B.h <= H, `${W}x${H}`); assert.ok(B.w / 8 > 32, 'kare parmakla seçilir'); if (!touch && H > W) assert.ok(B.y + B.h < H - W * .29, 'kayıt düğmesi bahçeyi örtmez'); for (const k of P.keys) assert.ok(k.x + k.r <= W && k.x - k.r >= 0 && (k.y + k.r < B.y || k.x - k.r > B.x + B.w)); for (let i = 0; i < 25; i++) assert.equal(g.hosesAt(g.hosesCell(i)), i); }
});

// ---- Uykucu Kirpiler
const hogSeed = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
const hogSet = (mode = 'klasik', touch = true, W = 1280, H = 720) => { const g = new Game('hogs', W, H, null, { touch, mode }); g.wait = 0; g.met = true; g.hogsDeal(); return g; };
test('uykucu kirpiler: her bahçe tahminsiz biter, ilk yığının çevresi boştur', () => {
  for (const id in Hogs.YARDS) for (const [n, k] of Hogs.YARDS[id].sets) for (let s = 1; s < 9; s++) for (const first of [0, (n >> 1) * n + (n >> 1)]) { const deep = Hogs.YARDS[id].deep, h = Hogs.hide(n, k, first, deep, hogSeed(s * 97)); assert.equal(h.size, k); assert.ok(!h.has(first) && Hogs.around(n, first).every(i => !h.has(i))); assert.ok(Hogs.fair(n, k, h, first, deep), `${id} ${n}`); }
});
test('uykucu kirpiler: çıkarım hiç yanılmaz, iki sayıyı birlikte okur', () => {
  // 1 2 1 dizisi: iki uçtaki yığında kirpi vardır, ortadaki boştur.
  const n = 5, hogs = new Set([1, 3]), num = Hogs.counts(n, hogs), open = new Set(Array.from({ length: 20 }, (_, i) => i + 5)), D = Hogs.deduce(n, 2, open, num, new Set(), true); assert.deepEqual(num.slice(5, 10), [1, 1, 2, 1, 1]); assert.ok([...D.safe.keys()].every(i => !hogs.has(i))); assert.ok([...D.hogs.keys()].every(i => hogs.has(i))); assert.ok(D.safe.has(2));
  for (let s = 1; s < 40; s++) { const r = hogSeed(s * 31), H = Hogs.hide(7, 10, 24, true, r), N = Hogs.counts(7, H), o = new Set(); for (const c of Hogs.spread(7, N, o, 24)) o.add(c.i); const d = Hogs.deduce(7, 10, o, N, new Set(), true); for (const i of d.safe.keys()) assert.ok(!H.has(i)); for (const i of d.hogs.keys()) assert.ok(H.has(i)); }
});
test('uykucu kirpiler: parmakla, klavyeyle ve kamerada bütün bahçeler biter', () => {
  for (const mode of Object.keys(Hogs.YARDS)) for (const by of ['parmak', 'tuş', 'el']) {
    const g = hogSet(mode, by !== 'el', by === 'tuş' ? 390 : 1280, by === 'tuş' ? 844 : 720), t = new Touch(); let hand = []; const run = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, by === 'el' ? hand : t.hands(g, 1 / 60)); }, far = () => { hand = [{ id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ x: g.W * .99, y: g.H * .98, z: 0 })) }]; }, tap = k => { t.key(k, true, g); run(); t.key(k, false, g); run(); };
    for (let guard = 0; guard < 6000 && !g.over; guard++) {
      const Q = g.hogs_; if (Q.phase !== 'oyna') { far(); run(); continue; } const i = Q.hogs ? Array.from({ length: Q.n ** 2 }, (_, i) => i).find(i => g.hogsShut(i) && !Q.hogs.has(i)) : 0, had = Q.open.size, p = g.hogsCell(i);
      if (by === 'parmak') { t.press(1, p.x, p.y); run(3); t.release(1); run(2); } else if (by === 'el') { hand = [{ id: 1, hs: 90, l: Array.from({ length: 21 }, () => ({ ...p, z: 0 })) }]; run(60); far(); run(2); }
      else { if (Q.pad === null) { tap('ArrowUp'); } for (let a = 0; Q.pad !== i && a < 30; a++) { const d = i % Q.n - Q.pad % Q.n, r = (i / Q.n | 0) - (Q.pad / Q.n | 0); tap(d > 0 ? 'ArrowRight' : d < 0 ? 'ArrowLeft' : r > 0 ? 'ArrowDown' : 'ArrowUp'); } tap(' '); }
      assert.ok(Q.open.size > had, `${mode} ${by} ${Q.stage}/${i}`);
    }
    assert.ok(g.over, `${mode} ${by}`); assert.equal(g.score, Hogs.most(mode)); assert.ok(g.score >= g.stars[2]); assert.equal(g.lives, mode === 'kolay' ? 5 : 3);
  }
});
test('uykucu kirpiler: uyanan kirpi can götürür, canlar bitince oyun biter, işaretli yığın tırmıklanmaz', () => {
  const g = hogSet('usta'), t = new Touch(), run = (n = 1) => { for (let i = 0; i < n; i++) g.update(1 / 60, t.hands(g, 1 / 60)); }; g.hogsTap(14); const Q = g.hogs_, H = [...Q.hogs], p = g.hogsCell(H[0]);
  t.press(1, p.x, p.y); run(40); assert.ok(Q.signs.has(H[0]), 'basılı tutunca işaret'); t.release(1); run(2); assert.ok(Q.signs.has(H[0]), 'bırakınca işaret kalır'); g.hogsTap(H[0]); assert.equal(g.lives, 3); t.key('m', true, g); t.key('m', false, g); run(2); assert.ok(Q.signs.size, 'M tuşu');
  g.hogsKey('isaret'); g.hogsTap(H[0]); assert.ok(!Q.signs.has(H[0])); g.hogsKey('isaret'); for (const i of H.slice(0, 3)) { Q.signs.delete(i); g.hogsTap(i); } assert.equal(g.lives, 0); run(240); assert.ok(g.over);
});
test('uykucu kirpiler: ipuçları her zaman bitirir ve yanıltmaz, bahçe ekrana sığar', () => {
  for (const mode of Object.keys(Hogs.YARDS)) { const g = hogSet(mode), Q = g.hogs_; for (let a = 0; a < 400 && Q.phase === 'oyna'; a++) { g.hogsKey('ipucu'); if (Q.hint) g.hogsTap(Q.hint.i); } assert.equal(Q.phase, 'son'); assert.equal(Q.awake.size, 0); for (const i of Q.signs) assert.ok(Q.hogs.has(i)); }
  for (const [W, H] of [[1280, 720], [720, 1280], [844, 390], [390, 844], [768, 1024]]) for (const touch of [true, false]) { const g = hogSet('usta', touch, W, H), P = g.hogsPlace(), B = P.board; assert.ok(B.x >= 0 && B.y >= 0 && B.x + B.w <= W && B.y + B.h <= H, `${W}x${H}`); assert.ok(B.w / 8 > 32, 'kare parmakla seçilir'); if (!touch && H > W) assert.ok(B.y + B.h < H - W * .29, 'kayıt düğmesi bahçeyi örtmez'); for (const k of P.keys) assert.ok(k.x + k.r <= W && k.x - k.r >= 0 && (k.y + k.r < B.y || k.x - k.r > B.x + B.w)); for (let i = 0; i < 36; i++) assert.equal(g.hogsAt(g.hogsCell(i)), i); }
});

// ---- Harf Fenerleri
const lampSet = (mode = 'klasik', touch = true, W = 1280, H = 720) => { const g = new Game('lantern', W, H, null, { touch, mode }); g.wait = 0; g.met = true; g.lanternDeal(hogSeed(77)); return g; }, lampRun = (g, n = 1, hands = []) => { for (let i = 0; i < n; i++) g.update(1 / 60, hands); };
const lampHang = (g, word) => { for (const [i, c] of word.entries()) if (!g.lantern_.cur[i]) g.lanternDo('h' + g.lantern_.tray.indexOf(c)); g.lanternDo('kyak'); lampRun(g, 240); };
test('harf fenerleri: ışıklar yinelenen harfleri doğru sayar, on dilde yeterince kelime vardır', () => {
  const { judge, letters, pool, tray, NIGHTS, ROUND } = Lantern, J = (w, g) => judge([...w], [...g]).join(''); assert.equal(J('KEDİ', 'KEDİ'), '2222'); assert.equal(J('ELMA', 'ALEM'), '1211'); assert.equal(J('BALON', 'LLLLL'), '00200'); assert.equal(J('ANNE', 'NANA'), '1120'); assert.equal(J('TOP', 'SSS'), '000'); assert.equal(J('BALL', 'LLAB'), '1111'); assert.equal(J('ABC', 'AAD'), '200');
  assert.deepEqual(letters('kirpi', 'tr'), [...'KİRPİ']); assert.deepEqual(letters('kirpi', 'en'), [...'KIRPI']);
  for (const l of ['tr', 'en', 'de', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja']) for (const id of Object.keys(NIGHTS)) { const p = pool(l, id); assert.ok(p.length >= 10, l + id + p.length); for (const { l: w } of p) { assert.ok(w.length >= 2 && w.length <= 8); const t = tray(w, 'ABCDEFGHİJKLMNOP', NIGHTS[id].tray); assert.equal(new Set(t).size, t.length); assert.ok(w.every(c => t.includes(c)) && t.length >= NIGHTS[id].tray && t.length <= 12, l + w.join('')); } } assert.ok(ROUND <= 10);
});
test('harf fenerleri: kelime bulunur, kelimede olmayan harf konamaz, bulunan harf kolayda yerinde kalır', () => {
  const g = lampSet('kolay'), Q = g.lantern_, out = Q.tray.find(c => !Q.word.includes(c)), guess = Q.word.map((c, i) => i ? out : c); g.lanternDo('kyak'); assert.equal(Q.phase, 'oyna', 'boş fenerle yanmaz'); lampHang(g, guess); assert.equal(Q.rows.length, 1); assert.deepEqual(Q.rows[0].m, Q.word.map((c, i) => i ? 0 : 2)); assert.equal(Q.cur[0], Q.word[0], 'bulunan harf kalır'); assert.equal(Q.cur[1], null);
  g.lanternDo('h' + Q.tray.indexOf(out)); assert.equal(Q.cur[1], null, 'olmayan harf konmaz'); g.lanternDo('f0'); assert.equal(Q.cur[0], Q.word[0], 'kilitli fener boşalmaz'); g.lanternDo('h' + Q.tray.indexOf(Q.word[1])); g.lanternDo('f1'); assert.equal(Q.cur[1], null); lampHang(g, Q.word); assert.ok(Q.won); assert.equal(g.score, 60 + 4 * 10); lampRun(g, 260); assert.equal(g.lantern_.stage, 1);
});
test('harf fenerleri: altı denemede bulunmazsa kelime görünür, puan gelmez; ipucu puan götürür', () => {
  const g = lampSet('usta'), Q = g.lantern_, w = Q.word; for (let i = 0; i < 6; i++) lampHang(g, w.map(() => w[i % 2])); assert.equal(Q.phase, 'son'); assert.ok(!Q.won); assert.equal(g.score, 0); assert.deepEqual(Q.cur, w); const h = lampSet('usta'), P = h.lantern_; for (let i = 0; i < 20; i++) h.lanternDo('kipucu'); assert.equal(P.lock.size, P.word.length - 1, 'son fener oyuncuya kalır'); lampHang(h, P.word); assert.ok(P.won); assert.equal(h.score, Math.max(20, 60 + 50 - P.helps * 15));
});
// Yapay oyuncu: bilinenlerle çelişmeyen harfleri dener.
const lampPlay = (mode, seed) => { const r = hogSeed(seed * 7919), g = new Game('lantern', 1280, 720, null, { touch: true, mode }); g.wait = 0; g.met = true; g.lanternDeal(r); let tries = 0, won = 0; for (let a = 0; a < 40 && !g.over; a++) { const Q = g.lantern_; if (Q.phase !== 'oyna') { lampRun(g, 300); continue; } let best = null; const open = Q.tray.filter(c => !g.lanternOut(c)), golds = {}; for (const o of Q.rows) o.m.forEach((m, i) => { if (m === 2) golds[i] = o.l[i]; }); for (let k = 0; k < 20000 && !best; k++) { const c = Q.word.map((_, i) => Q.cur[i] || golds[i] || open[r() * open.length | 0]); if (Q.rows.every(o => Lantern.judge(c, o.l).join('') === o.m.join(''))) best = c; } best ||= Q.word.map((_, i) => Q.cur[i] || Q.tray.find(c => !g.lanternOut(c))); if (best.some(c => g.lanternOut(c))) best = best.map((c, i) => Q.cur[i] || (g.lanternOut(c) ? Q.tray.find(c => !g.lanternOut(c)) : c)); tries++; lampHang(g, best); if (Q.won) won++; } return { score: g.score, over: g.over, tries, won, stars: g.stars }; };
test('harf fenerleri: düşünen oyuncu bitirir ve yıldız alır', () => { for (const mode of ['kolay', 'klasik', 'usta']) for (const seed of [1, 2]) { const o = lampPlay(mode, seed); assert.ok(o.over, mode + ' biter'); assert.ok(o.won >= 3, mode + o.won); assert.ok(o.score >= o.stars[0], mode + o.score); } });
test('harf fenerleri: kamerada parmak bekleyince harf asılır, dokunma ve klavye çalışır', () => {
  const g = lampSet('klasik', false), hand = p => [{ id: 1, l: Array.from({ length: 21 }, () => ({ x: p.x, y: p.y })) }], P = g.lanternPlace(); lampRun(g, 30, hand(P.tiles[2])); assert.equal(g.lantern_.cur[0], null); lampRun(g, 30, hand(P.tiles[2])); assert.equal(g.lantern_.cur[0], g.lantern_.tray[2]); lampRun(g, 20, hand(P.tiles[2])); assert.equal(g.lantern_.cur[1], null, 'hemen yinelenmez'); lampRun(g, 60, hand(P.slot(0))); assert.equal(g.lantern_.cur[0], null, 'fener boşalır');
  const k = lampSet('klasik'), t = new Touch(), run = n => { for (let i = 0; i < n; i++) k.update(1 / 60, t.hands(k, 1 / 60)); }, Q = k.lantern_, a = k.lanternPlace().tiles[1]; t.press(1, a.x, a.y); run(3); t.release(1); run(3); assert.equal(Q.cur[0], Q.tray[1]); const c = Q.tray.find(c => c.length === 1); assert.ok(t.key(c.toLocaleLowerCase('tr'), true, k)); run(2); assert.equal(Q.cur[1], c); t.key('Backspace', true, k); run(2); assert.equal(Q.cur[1], null); t.key('ArrowRight', true, k); run(2); assert.equal(Q.pad, 0); t.key('ArrowRight', true, k); run(2); assert.equal(Q.pad, 1); t.key(' ', true, k); run(2); assert.equal(Q.cur[1], Q.tray[1]);
});
test('harf fenerleri: tepsi, fenerler ve düğmeler her ekranda sığar ve üst üste gelmez', () => {
  for (const [W, H] of [[1280, 720], [720, 1280], [844, 390], [390, 844], [768, 1024], [1920, 1080]]) for (const touch of [true, false]) for (const n of [3, 5, 8]) { const g = lampSet('usta', touch, W, H), Q = g.lantern_; Q.word = Array(n).fill('A'); Q.cur = Q.word.map(() => null); Q.tray = [...'ABCDEFGHIJKL']; const P = g.lanternPlace(), all = [...P.tiles, ...P.keys, ...Q.word.map((_, i) => P.slot(i))]; for (const p of all) assert.ok(p.x - p.r >= 0 && p.x + p.r <= W && p.y + p.r <= H - (touch || W > H ? 0 : g.U * .29) && p.y - p.r > 0, [W, H, touch, n, p.x | 0, p.y | 0, p.r | 0].join()); all.forEach((a, i) => all.slice(i + 1).forEach(b => assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > (a.r + b.r) * .97, [W, H, n].join()))); assert.ok(W > H || P.past(P.R - 1) - P.q / 2 > P.moon.y + P.moon.r - 2 || P.old(0, 0).x - P.q * .5 > P.moon.x + P.moon.r - 2, 'ay ile eski sıralar ' + [W, H, touch]); if (!touch) assert.ok(P.tiles[0].r > g.U * .045, 'kamerada harf yeterince büyük ' + [W, H, P.tiles[0].r / g.U]); assert.ok(P.past(0) + P.q * .5 < P.big - P.s * .5); }
});
