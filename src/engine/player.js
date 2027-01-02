import { wipeNames } from './adlar.js';
import { Renderer } from './render.js';
import { loadHands, loadBody, loadFaces, loadObjects, Segmenter, Flow } from './vision.js';
import { Strings, Sound, lineDist } from './strings.js';
import { giveVoice } from './speak.js';
import { GAMES, Game, artOf, loadSprites, spriteUrl, ROLLS, useOwn } from './games.js'; import { own2d, robotCode } from '../scripts/robotum.js';
import './more.js';
import './music.js';
import './piano.js';
import './foam.js';
import './shapes.js';
import './slime.js';
import './aim.js';
import './quiz.js';
import './trace.js';
import './seek.js';
import './pairs.js';
import './row.js';
import './hockey.js';
import './color.js';
import './rooms.js';
import './count.js';
import './circuit.js';
import './differ.js';
import './beam.js';
import './scale.js';
import './pizza.js';
import './hours.js';
import './train.js';
import './float.js';
import './molecule.js';
import './homes.js';
import './recycle.js';
import './words.js';
import './sea.js';
import './shade.js';
import './maze.js';
import './compass.js';
import './puppet.js';
import './route.js';
import './cashier.js';
import './treasure.js';
import './tug.js';
import './prism.js';
import './gears.js';
import './atom.js';
import './acid.js';
import './split.js';
import './echo.js';
import './chain.js';
import './solar.js';
import './atlas.js';
import './grow.js';
import './weather.js';
import './onset.js';
import './lingo.js';
import './sleuth.js';
import './dig.js';
import './lamp.js';
import './boxes.js';
import './facts.js';
import './mask.js';
import './statue.js';
import './angle.js';
import './graph.js';
import './lever.js';
import './orbit.js';
import './bridge.js';
import './magnet.js';
import './periodic.js';
import './equation.js';
import './matter.js';
import './germs.js';
import './organs.js';
import './syllables.js';
import './story.js';
import './typo.js';
import './station.js';
import './ages.js';
import './eyes.js';
import './checkers.js';
import './chess.js';
import './depot.js';
import './snake.js';
import './cubes.js';
import './harvest.js';
import './four.js';
import './sudoku.js';
import './blocks.js';
import './tower.js';
import './cargo.js';
import './merge.js';
import './pour.js';
import './vines.js';
import './hoses.js';
import './hogs.js';
import './lantern.js';
import './yarn.js';
import './panes.js';
import './iq.js';
import './nosay.js';
import './decoy.js';
import './jigsaw.js';
import './tiles.js';
import './seasons.js';
import './parade.js';
import './quay.js';
import './nook.js';
import './lido.js';
import './posy.js';
import './rill.js';
import './clover.js';
import './cirrus.js';
import './fog.js';
import './daynight.js';
import './gelato.js';
import './brew.js';
import './homeward.js';
import './boing.js';
import './catwalk.js';
import './floe.js';
import './sow.js';
import './whirl.js'; import { call as challenge, callLink } from './globe.js';
import './stitch.js';
import './ladybug.js';
import './cookie.js';
import './chick.js';
import './frogs.js';
import './flight.js';
import { WILD } from './wild-animals.js';
import './wild.js';
import './brick.js';
import './runner.js';
import './copter.js';
import './isles.js';
import './hedge.js';
import './strider.js';
import './racer.js';
import './surf.js';
import './den.js';
import './mammoth.js';
import './hamlet.js';
import './twang.js';
import './hopper.js';
import './helix.js';
import './climber.js';
import './meteor.js';
import './swing.js';
import './jetpack.js';
import './rhythm.js';
import './leap.js';
import './bowling.js';
import './hoops.js';
import './golf.js';
import './penalty.js';
import './sled.js';
import './soar.js';
import './dash.js';
import './barrel.js';
import './trial.js';
import './park.js';
import './escort.js';
import './hole.js';
import './hole-arena.js';
import './park-arena.js';
import './dew.js';
import './dew-arena.js';
import './area-arena.js';
import './area.js';
import './hilltop.js';
import './caravan.js';
import './warden.js';
import './patrol.js';
import './lander.js';
import './angler.js';
import './archer.js';
import './billiard.js';
import './pinball.js';
import './clump.js';
import './marble.js';
import './shield.js';
import './bike.js';
import './sprinkler.js';
import './halo.js';
import './voxel.js';
import './beacon.js';
import './glimmer.js';
import './orchard.js';
import './cottage.js';
import './bistro.js';
import './pamper.js';
import './sling.js';
import './balloons.js';
import './rain.js';
import './catching.js';
import './slicing.js';
import './moles.js';
import './lotus.js';
import './bouncing.js';
import './rally.js';
import './juggle.js';
import './keeper.js';
import './dodge.js';
import './boxing.js';
import './posing.js';
import './drums.js';
import './sketch.js';
import './crawl.js';
import './lens.js';
import { FACE } from './face.js';
import './handsfree.js';
import { paceOf, tuneOf } from './sfx.js';
import { Studio } from './studio.js';
import { skeleton } from './body.js';
import { KUKLA } from './kukla.js';
import { drawFront } from './hand.js'; import { drawGlove } from './glove.js';
import { handAt } from './hand.js';
import { Touch, TOUCH, backdrop } from './touch.js';
import { sticks } from './kol.js';
import { FON, fonImage, paintFon } from './fon.js';
import { Closeup, STEP } from './closeup.js';
import { SITE } from '../config/site.js';
import { T, fill, nameOf, howOf, versionName } from '../i18n/oyun.js';
import { ROOT, pageUrl } from '../scripts/root.js';
import { adBetweenGames } from '../scripts/ads.js';
import { moveFocus } from '../scripts/spatial.js';
import { Together } from '../scripts/birlikte.js'; import { RaceDay } from '../scripts/yaris.js'; import { MatchDay } from '../scripts/mac.js'; import { RACES } from '../data/yaris.js'; import { MATCHES } from '../data/esles.js'; import { ONLINE_MODE } from '../data/online.js';
import { counter } from '../scripts/sayac.js'; import { live as ranked } from '../scripts/rekor.js'; import { Board, line } from '../scripts/tablo.js'; import { versionId, CLOSED } from '../data/rekor.js'; import { memory } from '../scripts/hatirla.js'; import { players, fresh } from '../scripts/oyuncu.js'; import { STARS } from '../data/hedefler.js'; import { carry } from '../scripts/kaynak.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const video = $('src'), out = $('out'), hud = $('hud'), ox = out.getContext('2d', { alpha: false }), hx = hud.getContext('2d');
const frame = document.createElement('canvas'), fx = frame.getContext('2d', { alpha: false });
const small = document.createElement('canvas'), sx = small.getContext('2d', { alpha: false });
const handC = document.createElement('canvas'), hcx = handC.getContext('2d', { alpha: false });
let W, H, U, R, seg, flow, hands, poser, facer, crowd = 2, stream, running = false, hudInVideo = true;
const MAX = 3, MIN_S = .35, MAX_S = 2.6;
let mode = 'free', game = null, menuOpen = false;
let touch = null;   // kamerasız oynarken Touch, kamerayla oynarken boş
let studio = null;   // kamerasız "Tel ve boya"nın resimleri
let strs, sound = null, making = null, lastDraw = 0;
let objs = [], active = null, tracks = [], lastUse = 0, hudA = 0, want = null, segAt = 0, segCost = 60, turn = 0, lastHint = null;

// ---- renk skalası: ekranda çizilen geçişle seçilen renk aynı tablodan gelir
const STOPS = [[0, '#ffffff'], [.07, '#ffffff'], [.13, '#111111'], [.2, '#111111'], [.26, '#ff2438'], [.36, '#ff7a00'], [.46, '#ffd000'], [.57, '#1fc24a'], [.67, '#00c4c8'], [.78, '#1e6bff'], [.89, '#7a2cff'], [1, '#ff3cac']];
const LUT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 1; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); STOPS.forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 256, 1); return x.getImageData(0, 0, 256, 1).data; })();
const colorAt = t => { const i = clamp(t * 255 | 0, 0, 255) * 4; return [LUT[i], LUT[i + 1], LUT[i + 2]]; };
const linear = c => c.map(v => (v / 255) ** 2.2);
const sToT = s => Math.log(s / MIN_S) / Math.log(MAX_S / MIN_S), tToS = t => { const s = MIN_S * (MAX_S / MIN_S) ** t; return Math.abs(s - 1) < .05 ? 1 : s; };
const strip = k => ({ x: k === 'color' ? W - U * .15 : U * .04, y: H * .2, w: U * .11, h: H * .48 });

function hint(t) { if (t !== lastHint) { lastHint = t; $('hint').firstElementChild.textContent = t; $('hint').style.visibility = t ? '' : 'hidden'; } }
let toastUntil = 0; const toast = t => { hint(t); toastUntil = performance.now() + 2600; };

// ---- başlatma
const shell = $('cam'), first = shell.dataset.game;   // sayfanın oyunu; televizyon sayfasında boştur, seçim ekranıyla açılır
$('go').onclick = async () => {
  const go = $('go'), msg = $('msg'), pick = first || go.dataset.oyun || ''; delete go.dataset.oyun; go.disabled = true;   // pick: televizyon sayfasında resmine basılan oyun
  msg.textContent = T.camAsk;
  openSound();
  // İzin sorusu ekrandayken dosyalar inmeye başlar. Takip hazır olmadan oyun ekranı açılır; oyuncu sürümünü seçerken gerisi iner.
  const id = pick || 'pop', job = need(id), art = dress(id); job.catch(() => {});
  try { stream = await openCamera(); }
  catch (e) { closeSound(); go.disabled = false; msg.textContent = camError(e); return; }
  video.srcObject = stream; await video.play().catch(() => {});
  msg.textContent = T.preparing; await art;
  shell.hidden = false; document.body.classList.add('oyunda'); msg.textContent = ''; go.disabled = false;
  setup(); play(id); watch(); if (!pick) menu(true); else choose(!straight()); if (!loaded(id)) load(id, job); running = true; wakeSound(); lastT = -1; requestAnimationFrame(tick);
};
// Kamerasız başlangıç: izin istenmez, takip modeli inmez.
if ($('go2')) $('go2').onclick = async () => {
  if ($('go').disabled) return; $('go').disabled = $('go2').disabled = true; $('msg').textContent = T.preparing;
  openSound();
  const id = first || 'pop'; touch = new Touch(); await dress(id); shell.hidden = false; shell.classList.add('dokun'); document.body.classList.add('oyunda'); $('msg').textContent = ''; $('go').disabled = $('go2').disabled = false;
  setup(); play(id); if (first) choose(!straight()); else menu(true); if (!loaded(id)) load(id); running = true; wakeSound(); lastDraw = performance.now(); requestAnimationFrame(tick);
};
// "Çoklu oyun" düğmesi: sürüm sormadan, kamerasız olarak online sürüme girer. Kamerayla oynayan aynı sürümü listeden seçer.
let party = false; const straight = () => { const on = party || !!together?.called; party = false; return on; };
if ($('go3')) $('go3').onclick = () => { if ($('go').disabled) return; party = true; online(first); $('go2').onclick(); };
// Oyunun online sürümü seçilir: Robot Konvoyu'nda ortak alan, süreli oyunlarda yarış.
const online = id => { picks[id] = { ...picks[id], ...(ONLINE_MODE[id] !== 'arena' && (RACES[id] || MATCHES[id]) ? { mode: MATCHES[id] || 'sure', race: true } : { mode: ONLINE_MODE[id] }) }; };
const live = () => !!(stream || touch);
// Ses ancak dokunuşla açılabilir, bu yüzden başlatma düğmesinde hazırlanır.
function openSound() {
  try { if (!sound) { sound = new Sound(); giveVoice(sound, ROOT); sound.ctx.onstatechange = wakeSound; } sound.mute(muted); sound.level(volume); routeSound(); sound.ctx.resume().catch(() => {}); } catch (e) { console.warn(e); }
}
// iPhone, sessizdeyken oyun sesini de kısar. Ses türü "playback" olunca video gibi çalar. Mikrofon açıkken bu tür kaydı keseceği için "play-and-record" gerekir.
// Ses düğmesi kapalıyken "ambient": başka uygulamada çalan müzik kesilmez. Yalnızca Safari'de vardır.
const soundType = () => mic ? 'play-and-record' : muted ? 'ambient' : 'playback';
function routeSound(type = soundType()) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { console.warn(e); } }
function closeSound() { sound?.ctx.suspend().catch(() => {}); routeSound('auto'); }
// Telefon araması, başka uygulamaya geçiş ya da kameranın açılması sesi durdurabilir. Oyun sürüyorsa ses yeniden açılır.
function wakeSound() { if (sound && running && live() && !document.hidden && sound.ctx.state !== 'running') sound.ctx.resume().catch(() => {}); }
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wakeSound, true);
// iPhone bazen sesi "çalışıyor" gösterir ama saati ilerlemez, hiçbir şey duyulmaz. Saat durduysa ses kapatılıp açılır.
let beatAt = 0, beatWas = -1;
function checkSound(now) {
  if (!sound || now - beatAt < 1500) return; const t = sound.ctx.currentTime, stuck = sound.ctx.state === 'running' && t === beatWas; beatAt = now; beatWas = t;
  if (stuck) sound.ctx.suspend().then(wakeSound, () => {});
}
// Ses ayarı: düğme küçük bir pencere açar, içinde düzey çubuğu ve sesi kapatma düğmesi vardır. Seçim yalnızca değiştirilince bu cihazda saklanır.
let muted = false; try { muted = localStorage.getItem('ses') === 'kapali'; } catch { /* depo kapalı, ses açık başlar */ }
let volume = .8; try { const v = parseFloat(localStorage.getItem('ses-duzeyi')); if (v > 0 && v <= 1) volume = v; } catch { /* depo kapalı */ }
function showMute() { $('mute').classList.toggle('sessiz', muted); $('hush').textContent = muted ? T.unmute : T.mute; $('vol').value = muted ? 0 : Math.round(volume * 100); }
function setMute(on) { muted = on; sound?.mute(on); showMute(); routeSound(); wakeSound(); try { localStorage.setItem('ses', on ? 'kapali' : 'acik'); } catch { /* seçim bu sayfayla sınırlı kalır */ } }
function volPanel(open) { $('volbox').hidden = !open; $('mute').setAttribute('aria-expanded', open); }
showMute(); $('mute').onclick = () => { volPanel($('volbox').hidden); if (!$('volbox').hidden) $('vol').focus({ preventScroll: true }); }; $('hush').onclick = () => setMute(!muted);
$('vol').oninput = e => { const v = e.target.value / 100; if (!v) { if (!muted) setMute(true); return; } volume = v; if (muted) setMute(false); sound?.level(v); try { localStorage.setItem('ses-duzeyi', v); } catch { /* seçim bu sayfayla sınırlı kalır */ } };
$('vol').onchange = () => { if (!muted && game?.def.music !== true) sound?.fx('catch'); };   // seçilen düzey duyulsun
addEventListener('pointerdown', e => { if (!$('volbox').hidden && !e.target.closest('#volbox,#mute')) volPanel(false); }, true);
$('volbox').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); volPanel(false); $('mute').focus(); } };
// Vücut oyunları beden takibiyle, ötekiler el takibiyle oynanır. Televizyonda eller de uzaktan görülsün diye hep beden izlenir.
const tv = 'tv' in shell.dataset, onTv = g => !g.fingers, usesBody = id => { const g = GAMES.find(g => g.id === id); return !!g.body || tv; };
// Üç boyutlu sahne yalnızca elde tutulan çalgılarda iner. Açılamazsa oyun çalgısız, sesle sürer.
const scenes = {}; let stage = null; const held = id => !!GAMES.find(g => g.id === id).held, family = id => !!GAMES.find(g => g.id === id).family, loaded = id => dressed.has(id) && (touch || (usesBody(id) ? poser : hands && crowd === (family(id) ? 4 : 2) && (facer || !family(id)))) && (!held(id) || stage != null) && (!own(id) || scenes[id] != null);
// Kendi sahnesi olan oyun: kaydındaki load(kök) ilk açılışta çağrılır, sonuç game.view.scene olur. Açılamazsa oyun düz çizimle sürer.
function own(id) { return GAMES.find(g => g.id === id).load; }
// Aynı dosya iki kez istenirse tek indirme paylaşılır; inmeyen, sonraki istekte yeniden denenir.
const jobs = {}, once = (name, run) => jobs[name] ??= run().catch(e => { delete jobs[name]; throw e; });
// Telefonun ekran kartı belleği dolunca üç boyutlu görüntüyü kapatabilir (Android'de sık). Oyun o an düz çizimle sürer, sahne bir kez yeniden kurulur; yine kapanırsa düz çizim kalır.
const gone = new WeakSet(), sceneOf = id => { const s = scenes[id]; return s && !gone.has(s) && !s.weak && !s.big?.weak ? s : null; };
function guard(id, s, again = true) {
  s?.r?.domElement?.addEventListener('webglcontextlost', () => {
    if (gone.has(s)) return; gone.add(s); console.warn('üç boyutlu görüntü kapandı: ' + id); if (again) setTimeout(async () => { try { const n = await own(id)(ROOT); guard(id, n, false); scenes[id] = n; } catch (e) { console.warn(e); } }, 1500);
  });
}
const dressed = new Set();   // resimleri inen oyunlar. Hava nasıl? oyununda giysileri oyun giydirir, robot orada bildiğimiz maskottur
const robotWas = robotCode(); addEventListener('pageshow', e => { if (e.persisted && robotCode() !== robotWas) location.reload(); });   // geri tuşuyla dönünce yeni robot görünsün
async function dress(id) { useOwn(id === 'weather' ? null : own2d); await loadSprites(ROOT, [...artOf(id), ...(GAMES.find(g => g.id === id).body ? [KUKLA.cocuk] : [])]); dressed.add(id); }
// Oyunun gerektirdiği her şey birlikte iner: resimler, üç boyutlu sahne, takip.
async function need(id) {
  const scene = (name, run) => once(name, () => run().catch(e => { console.error(e); return false; }));
  await Promise.all([dress(id), held(id) && scene('stage', () => import('./stage3d.js').then(m => new m.Stage(2, 2))).then(s => { stage = s; }), own(id) && scene('sahne ' + id, () => own(id)(ROOT)).then(s => { scenes[id] = s; guard(id, s); }), !touch && follow(id)]);
}
async function follow(id) {
  const share = p => { $('wbar').style.width = p * 100 + '%'; };
  if (usesBody(id)) { poser = await once('beden', () => loadBody(share)); return; }
  // Ailece oynanan oyunda dört el ve dört yüz izlenir; ötekilerde iki el yeter ve daha hızlıdır.
  const fam = family(id); await Promise.all([once('el', () => loadHands(share)).then(h => { hands = h; }), fam && once('yüz', () => loadFaces()).then(f => { facer = f; })]);
  const n = fam ? 4 : 2; if (crowd !== n) { await hands.setOptions({ numHands: n }); crowd = n; }
}
function openCamera() {
  const md = navigator.mediaDevices; if (!md) throw new Error('kamera yok');
  return md.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
}
const camError = e => e.name === 'NotFoundError' ? T.camNone : e.name === 'NotReadableError' ? T.camBusy : T.camFail;
// ---- aksilik ekranı: kamera kesilince ya da oyunun dosyası inmeyince oyun durur, oyuncu nedenini ve ne yapacağını görür.
let trouble = null, lastFrame = 0, lastTick = 0;
function fault(title, note, label, action, other) {
  trouble = { action, other }; game?.stop(); toastUntil = 0; hint(''); $('ftitle').textContent = title; $('fnote').textContent = note; $('fix').textContent = label; $('fix').disabled = false; $('fother').textContent = other === exit ? T.exit : T.other;
  $('fault').hidden = false; $('cursor').hidden = true; $('fix').focus({ preventScroll: true });
}
function calm() { trouble = null; $('fault').hidden = true; }
$('fix').onclick = () => { $('fix').disabled = true; trouble?.action(); }; $('fother').onclick = () => { const o = trouble?.other; calm(); o?.(); };
// Kablo çıkınca ya da kamerayı başka uygulama alınca tarayıcı "ended" bildirir. Bildirmeyenler için: beş saniye yeni görüntü gelmezse de kesilmiş sayılır.
function watch() { const t = stream.getVideoTracks()[0]; lastFrame = lastTick = performance.now(); t.addEventListener('ended', () => { if (stream?.getVideoTracks()[0] === t) camLost(); }); }
function camLost() { if (trouble || shell.hidden) return; if (rec) rec.m.stop(); fault(T.camLost, T.camLostNote, T.camAgain, reopen, exit); }
async function reopen() {
  const old = stream; let s; old?.getTracks().forEach(t => t.stop());
  try { s = await openCamera(); } catch (e) { if (trouble) { $('fnote').textContent = camError(e); $('fix').disabled = false; } return; }
  if (!trouble || stream !== old) { s.getTracks().forEach(t => t.stop()); return; }   // bu arada oyundan çıkıldı
  stream = s; routeSound(); video.srcObject = s; await video.play().catch(() => {}); wakeSound(); watch(); calm(); lastT = -1; body = null; tracks = []; game?.hold();
}
function stopCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; closeMic(); }
// Oyundan çıkınca kamera kapanır. İçeride başka oyuna geçildiyse onun sayfasına gidilir.
function exit() {
  if (rec) { rec.m.stop(); return; } noRank();
  closeLook(false); together?.close(); day?.leave(); counter.flush(); running = false; game?.stop(); game?.arenaShut(); stopCamera(); touch = null; shell.classList.remove('dokun'); calm(); hold(false); loading = ''; menuOpen = false; $('menu').hidden = true; shell.classList.remove('liste'); choose(false); $('cursor').hidden = true; shell.hidden = true; document.body.classList.remove('oyunda'); closeSound();
  if (document.fullscreenElement) document.exitFullscreen();
  if (first && mode !== first) location.href = carry(pageUrl(document.documentElement.lang + '/oyun/' + shell.dataset.slugs.split(' ').find(s => s.startsWith(mode + ':')).split(':')[1] + '/')); else $('go').focus();
}
$('exit').onclick = exit;
if (document.fullscreenEnabled) { $('full').hidden = false; $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().then(() => game?.def.yatay && screen.orientation?.lock?.('landscape')).catch(() => {}); }   // tam ekran reklam da görünebilsin diye yalnızca oyun değil, bütün sayfa

function setup() {
  const [vw, vh] = touch ? screenSize() : [video.videoWidth, video.videoHeight], k = Math.min(touch ? 9 : 1, 1280 / Math.max(vw, vh)), even = v => Math.round(v * k / 2) * 2;
  W = even(vw); H = even(vh); U = Math.min(W, H);
  for (const c of [frame, out, hud]) { c.width = W; c.height = H; }
  const q = 480 / Math.max(W, H); small.width = W * q; small.height = H * q; handC.width = W / 3; handC.height = H / 3;
  seg = null; flow = new Flow(W, H); strs = new Strings(U, Math.hypot(W, H), sound); if (touch) { touch.clear(); ground(); } clearAll(); if (R && !touch) paintReady(); layout();
}
// Ayrıntılı oyun (GAMES kaydında keskin) yoğun ekranda daha çok noktayla çizilir; oyunun ölçüsü W, H aynı kalır. Kayıtta video ölçüsü değişmesin diye kapanır.
function crisp(off) { const k = off || !game?.def.keskin ? 1 : Math.max(1, Math.min(game.def.keskin, $('stage').clientWidth * devicePixelRatio / W || 1)), w = Math.round(W * k), h = Math.round(H * k); if (out.width !== w || out.height !== h) { out.width = w; out.height = h; } ox.setTransform(w / W, 0, 0, h / H, 0, 0); ox.imageSmoothingQuality = 'high'; if (game?.view) game.view.keskin = w / W; }
// Kamerasız oyunun zemini: oyunun kendi manzarası varsa o, inene kadar ve olmayan oyunda ortak zemin.
let fonAt = '';
function ground() {
  const id = mode, w = W, h = H; fonAt = ''; backdrop(fx, W, H); if (!FON[id]) return;
  fonImage(ROOT, id, w, h).then(i => { if (i && touch && mode === id && W === w && H === h) { paintFon(fx, id, i, W, H); fonAt = id; } });
}
// Kamerasız oyunda alan ekranın kendisidir; çok uzun ya da çok geniş ekranda kenarlar boş kalır.
const screenSize = () => { const r = clamp(innerWidth / innerHeight, .5, 2); return r > innerWidth / innerHeight ? [innerWidth, innerWidth / r] : [innerHeight * r, innerHeight]; };
// Telefon dönünce ölçüler değişir. Puan, can ve süre korunur; alan yeni ekrana göre kurulur ve oyun geri sayımla sürer.
function rotate() {
  setup(); body = null; tracks = []; if (!game) return;
  const was = game; game.stop(); game = game.turned(W, H, picks[mode]); if (settled === was) settled = game; aimStage(); game.view = { frame, get fon() { return !!touch && fonAt === mode; }, get stage() { return stage; }, get scene() { return sceneOf(mode); } }; crisp(!!rec);
}
// Nesne boyama yalnızca "Tel ve boya" açılınca hazırlanır; öbür oyunlar 6 MB daha az indirir.
let segModel = null;
function paintReady() {
  R ??= new Renderer(); R.resize(W, H);
  segModel ??= loadObjects().catch(e => { console.error(e); segModel = null; toast(T.objFail); });
  const w = W, h = H; segModel.then(m => { if (m && w === W && h === H) seg = new Segmenter(m, W, H); });
}
function layout() { if (!W) return; const s = Math.min(innerWidth / W, innerHeight / H); $('stage').style.width = W * s + 'px'; $('stage').style.height = H * s + 'px'; if (rec) placeBadge(); }
addEventListener('resize', layout);
function clearAll() { objs.forEach(o => R.gl.deleteTexture(o.tex)); objs = []; studio = touch && mode === 'free' ? new Studio(W, H, { strs, strip: onStrip, use: s => useStrip(s, performance.now()), focus: o => focus(o, performance.now()), active: () => active }) : null; strs.list = []; strs.sparks = []; making = null; active = null; want = null; hudA = 0; }

// ---- kare döngüsü
let lastT = -1;
function tick() {
  if (!running) return; requestAnimationFrame(tick);
  if (touch) {   // adres çubuğunun açılıp kapanması gibi küçük değişikliklerde alan yeniden kurulmaz
    const [w, h] = screenSize(); if (Math.abs(w / h / (W / H) - 1) > .15 && !rec) rotate(); const now = performance.now(), dt = Math.min(.25, (now - lastDraw) / 1000); lastDraw = now; if (mode === 'free') playStudio(now, dt); else playGame(now, dt); return;
  }
  const at = performance.now(); if (at - lastTick > 1000) lastFrame = at; lastTick = at;   // sayfa gizliyken ya da model açılırken geçen süre kesinti değildir
  if (video.readyState < 2 || video.currentTime === lastT) { if (at - lastFrame > 5000) camLost(); return; } lastT = video.currentTime; lastFrame = at;
  const rot = Math.abs(video.videoWidth / video.videoHeight - W / H) > .02; if (rot && !rec) rotate();
  const now = performance.now(), dt = Math.min(.25, (now - lastDraw) / 1000); lastDraw = now;
  fx.setTransform(-1, 0, 0, 1, W, 0); fx.drawImage(video, 0, 0, W, H);   // ayna görüntüsü
  if (mode !== 'free') { playGame(now, dt); return; }
  if (!menuOpen && !trouble) counter.add(dt);
  if (objs.length) { flow.feed(frame); objs.forEach(o => shift(o, flow.move(o))); } else flow.cur = flow.prev = null;
  // Yanlışlıkla seçilip hiç değiştirilmeyen nesneler takip yükü olmasın.
  if (now - lastUse > 7000) for (const o of [...objs]) if (!o.color && o.scaleTo === 1) drop(o);
  const due = want || (objs.length && now - segAt > Math.max(70, segCost * 2.2));
  if (!due || tracks.length) trackHands(now);
  if (menuOpen) { for (const t of tracks) { t.aim = t.size = t.grab = null; t.pinch = t.dwell = 0; } making = null; }
  drawHands(); if (!menuOpen && !trouble) gestures(now);
  if (due) segment(now);
  for (const o of objs) {
    const a = 1 - Math.exp(-dt * 10); o.scale += (o.scaleTo - o.scale) * a; if (Math.abs(o.scale - o.scaleTo) < .003) o.scale = o.scaleTo;
    if (o.color) { o.amt += (1 - o.amt) * a; o.tint = o.tint.map((v, i) => v + (o.color[i] - v) * a); }
    o.glow = Math.max(0, o.glow - dt * 1.1); o.ax = o.cx; o.ay = o.cy * .5 + o.b.y1 * .5;
  }
  if (R) { R.render(frame, handC, objs); ox.drawImage(R.canvas, 0, 0); } else ox.drawImage(frame, 0, 0); strs.draw(ox, now, dt, hudA > .3 ? active : null); drawHud(now, dt); if (hudInVideo) ox.drawImage(hud, 0, 0); finishFrame(now);
}
function finishFrame(now) {
  checkSound(now);
  if (rec) signature(now);
  if (rec) $('time').textContent = clock(now - rec.t0);
  if (!touch) handButtons(now);
}
// Paylaşılan videolarda sağ üstte logo görünür: sol üstte puan vardır, altı da sosyal medyanın kendi yazıları kapatır.
// Logo hafifçe sallanır, beş saniyede bir zıplar.
const ADDRESS = SITE.url ? new URL(SITE.url).host : SITE.name;   // videoyu gören siteyi bulsun
let badge = null, badgeTop = 0;
// Logo ekrandaki üst düğmelerin altında durur, çekerken de görünür. Düğmelerin alt kenarı video ölçüsüne çevrilir.
function placeBadge() { const b = $('topbar'); badgeTop = Math.min((b.offsetTop + b.offsetHeight) * W / $('stage').clientWidth || 0, H * .2); }
// Logo her zeminde seçilsin diye çevresine bir kez beyaz çizgi çekilir. Dosya inmezse adres yazılır.
function loadBadge() {
  if (badge) return; badge = {}; const i = new Image();
  i.onload = () => { const w = 480, h = w * i.height / i.width, e = 12, c = document.createElement('canvas'), k = document.createElement('canvas'); c.width = k.width = w + e * 2; c.height = k.height = h + e * 2; const x = c.getContext('2d'), y = k.getContext('2d'); y.drawImage(i, e, e, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, k.width, k.height); for (let a = 0; a < 24; a++) x.drawImage(k, Math.cos(a / 24 * 2 * Math.PI) * 7, Math.sin(a / 24 * 2 * Math.PI) * 7); x.drawImage(i, e, e, w, h); badge.art = c; };
  i.onerror = () => { badge = null; }; i.src = ROOT + 'huppio/logo.webp';
}
function signature(now) {
  const t = (now - rec.t0) / 1000, art = badge?.art, w = U * .32, h = art ? w * art.height / art.width : 0, left = mode === 'pose', X = left ? U * .035 + w / 2 : W - U * .025 - w / 2, top = left ? U * .26 : badgeTop + U * .02; ox.save();   // Poz ver'de sağ üstte taklit edilecek figür durur
  if (art) { const q = t % 5 / .7, hop = q < 1 ? Math.sin(q * Math.PI) : 0, s = 1 + Math.sin(t * 2.4) * .02 + hop * .07; ox.save(); ox.translate(X, top + h / 2 - hop * U * .012); ox.rotate(Math.sin(t * 1.7) * .035 + hop * Math.sin(q * 12) * .05); ox.scale(s, s); ox.drawImage(art, -w / 2, -h / 2, w, h); ox.restore(); }
  // Logo inmediyse yerine site adresi yazılır.
  else { ox.font = `700 ${U * .036}px Rubik,system-ui,sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'alphabetic'; ox.lineJoin = 'round'; ox.lineWidth = U * .008; ox.strokeStyle = '#1c1430'; ox.fillStyle = '#ffcb2e'; ox.strokeText(ADDRESS, X, top + U * .04); ox.fillText(ADDRESS, X, top + U * .04); }
  ox.restore();
}
const clock = ms => { const s = ms / 1000 | 0; return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };

// Kamerasız "Tel ve boya".
function playStudio(now, dt) {
  const on = !menuOpen && !choosing && !waiting && !trouble; if (on) { studio.step(touch.active(studio, dt), now, dt); counter.add(dt); } if (active && now - lastUse > 7000) active = null;
  ox.drawImage(frame, 0, 0); studio.draw(ox); strs.draw(ox, now, dt, hudA > .3 ? active : null); if (on) touch.drawCursor(ox, U); drawHud(now, dt); if (hudInVideo) ox.drawImage(hud, 0, 0); if (now > toastUntil && !menuOpen && !rec) hint(!strs.list.length ? T.touch.free : ''); finishFrame(now);
}

// ---- yakından bak: oyun beklerken bir nesne büyür, elle çevrilir (closeup.js). Üç boyutlu görüntü ilk açılışta iner.
let look = null, viewer = null, viewing = null, lookKeys = new Set();
const nearList = () => !game || game.over || game.wait > 0 || game.ask || menuOpen || choosing || waiting || trouble ? [] : game[mode + 'Closeups']?.() || [];
function openLook(name) {
  const list = nearList(); if (look || !list.length) return; look = new Closeup(list, Math.max(0, list.findIndex(o => o.name === name))); lookKeys.clear(); touch?.clear(); $('look').hidden = false; shell.classList.add('yakin'); $('near').hidden = true; for (const b of ['lprev', 'lnext']) $(b).hidden = list.length < 2;
  toastUntil = 0; hint(''); game.say('pop', .8); viewer ??= import('./closeup3d.js').then(m => new m.Viewer(ROOT)).catch(e => { console.error(e); return null; }); showLook(); if (tv) $('lback').focus({ preventScroll: true }); else document.activeElement?.blur();
}
// Model gelene kadar ya da hiç gelmezse nesnenin resmi görünür.
async function showLook() { viewing = null; const at = look, { name } = look.item; try { const v = await viewer, it = await v?.load(name); if (it && look === at && look.item.name === name) viewing = { v, it }; } catch (e) { console.error(e); } }
function closeLook(back = true) { if (!look) return; look = viewing = null; lookKeys.clear(); touch?.clear(); $('look').hidden = true; shell.classList.remove('yakin'); if (back) game?.hold(1); }
const lookStep = f => () => { if (!look) return; f(); if (!tv) document.activeElement?.blur(); };
$('near').onclick = () => openLook(); $('lback').onclick = () => closeLook(); $('lin').onclick = lookStep(() => look.closer(STEP)); $('lout').onclick = lookStep(() => look.closer(1 / STEP));
$('lnext').onclick = lookStep(() => { look.next(1); showLook(); }); $('lprev').onclick = lookStep(() => { look.next(-1); showLook(); });
const TURNS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener('keydown', e => {   // televizyonda oklar düğmeler arasında gezer
  if (!look || e.ctrlKey || e.metaKey || e.altKey) return; const near = { '+': STEP, '=': STEP, '-': 1 / STEP }[e.key]; if (near) look.closer(near); else if (TURNS[e.key] && !tv && !document.activeElement?.closest('button')) lookKeys.add(e.key); else return; e.preventDefault(); e.stopImmediatePropagation();
}, true);
addEventListener('keyup', e => lookKeys.delete(e.key)); addEventListener('blur', () => lookKeys.clear());
$('stage').addEventListener('wheel', e => { if (look) { e.preventDefault(); look.closer(Math.exp(clamp(-e.deltaY, -120, 120) * .003)); } }, { passive: false });
function playLook(now, dt) {
  if (touch) tracks = []; else if (game.def.family) trackFamily(now); else (usesBody(mode) ? trackBody : trackHands)(now); for (const t of tracks) { t.aim = t.size = t.grab = null; t.onStrip = t.busy = false; }
  const on = !trouble && $('done').hidden, keys = [...lookKeys].reduce((s, k) => ({ x: s.x + TURNS[k][0], y: s.y + TURNS[k][1] }), { x: 0, y: 0 });
  if (on) look.step(Math.min(dt, .12), touch ? touch.active({ id: 'look', W, H }, dt).filter(p => p.on) : seenHands(), W, H, { touch: !!touch, keys });
  sound?.music(on ? tuneOf(game.def) : null, false, paceOf(game)); const art = viewing && viewing.v.render(viewing.it, W, H, look.place(W, H), look);
  ox.drawImage(frame, 0, 0); look.draw(ox, W, H, art, touch ? 1 : .6); if (!touch) { drawHud(now, dt); ox.globalAlpha = .55; drawFront(ox, frame, seenHands(), W, H); ox.globalAlpha = 1; if (hudInVideo) ox.drawImage(hud, 0, 0); } if (now > toastUntil) hint(''); look.words(ox, W, H, touch ? T.nearTouch : T.nearHand); finishFrame(now);
}

// ---- oyuncu kartı: biten turun puanı ve sıradaki bölüm. Kayıt: scripts/oyuncu.js, bölümler: data/hedefler.js
let settled = null, reached = false; const WIN = JSON.parse($('kazanc').dataset.yazi);
const starsOf = g => g.stars || g.mode?.stars || STARS[g.id];
// Sıradaki bölümün puanı game.target alanına yazılır; oyunun içinde puanın yanında görünen hedef de odur.
function aimStage() { const n = game && players.next(game.id, game.mode?.id, starsOf(game)); if (!game) return; game.target = n?.goal || 0; game.stage = n?.no || 0; }
// Hayvan hikâyelerinde her bölüm ayrı bir turdur ve oyun kapanmadan biter.
function settle() {
  const Q = game.wild_, done = Q ? Q.phase === 'film' || Q.phase === 'bitti' : game.over, turn = Q || game;
  if (game.target && !reached && !done && game.score >= game.target) { reached = true; toast(fill(WIN.stagePassed, { n: game.stage })); sound?.fx('level'); }
  if (!done) { if (settled === turn) settled = null; if (Q) $('kazanc').hidden = true; return; }
  if (settled !== turn) { settled = turn; $('kartac').hidden = true; noRank(); $('kazanc').firstElementChild.textContent = ''; const r = players.finish(game.id, game.mode?.id, game.score, starsOf(game)); if (r) { showWin(r); if (r.saved) dispatchEvent(new Event('huppio-kart')); rankTurn(); } }
  $('kazanc').hidden = !$('kazanc').firstElementChild.textContent || (Q && !game.over ? Q.phase !== 'bitti' : game.clock - game.endAt < 1.3);
}
function showWin(r) {
  const [head, line, small] = $('kazanc').children, has = !!players.mine; head.textContent = fill(WIN.won, { n: r.points }) + (r.level ? ' · ' + fill(WIN.levelUp, { n: r.level }) : '');
  line.textContent = [r.passed && (r.next ? fill(WIN.stagePassed, { n: r.passed }) : WIN.lastStage), r.next && fill(WIN.nextGoal, { n: r.next.no, p: r.next.goal })].filter(Boolean).join(' ');
  small.textContent = has ? r.saved ? WIN.saved : WIN.fail : WIN.ask; $('kartac').hidden = has; $('yenikiyafet').hidden = !(has && r.saved && fresh(players.mine, r.points));
}
// Biten turun dünya, ülke ve şehir sırası. Cevap gecikirse oyun beklemez; bu arada yeni tura geçildiyse cevap atılır. Kurallar: docs/rekor.md
const slugOf = id => shell.dataset.slugs.split(' ').find(s => s.startsWith(id + ':')).split(':')[1], ranks = ranked ? new Board($('siralama').querySelector('.rekor'), () => ({ name: nameOf(mode), slug: slugOf(mode) })) : null;
function noRank() { if (ranks) ranks.turn++; $('siram').textContent = ''; $('siralar').hidden = true; closeRanks(); }
async function rankTurn() {
  if (!ranks || game.duel || game.mode?.id === 'arena' || CLOSED.includes(game.id) || game.globe_?.call) return; const d = await ranks.show({ oyun: game.id, surum: versionId(game.kind, game.mode), dokunma: game.touch ? 1 : 0, puan: game.score }); if (!d) return;
  $('siram').textContent = (game.id === 'globe' && d.yerler.dunya?.sira === 1 && !d.deneme ? T.globeWords.sampiyon + ' ' : '') + line(d); $('siralar').hidden = false;
}
function closeRanks() { if ($('siralama').hidden) return; $('siralama').hidden = true; if (tv) $('siralar').focus(); }
$('siralar').onclick = () => { $('sirabas').textContent = [nameOf(mode), game.mode && versionName(mode, game.mode)].filter(Boolean).join(' · '); $('siralama').hidden = false; $('sirakapat').focus({ preventScroll: true }); }; $('sirakapat').onclick = closeRanks;
$('siralama').onclick = e => { if (e.target === $('siralama')) closeRanks(); };
$('kartac').onclick = () => { const c = players.create(fill(WIN.auto, { n: 1 }), 'robot-merhaba'); $('kazanc').children[2].textContent = c ? WIN.saved : WIN.fail; $('kartac').hidden = true; if (c) dispatchEvent(new Event('huppio-kart')); };

// ---- oyunlar
// Yan tutulunca güzel oynanan oyunlarda (yatay) dik duran telefona bir kez sorar. Kart açıkken oyun bekler, telefon dönünce kart kendiliğinden kapanır.
let upright = false;
const sideways = () => { const on = !!game?.def.yatay && !upright && !tv && !rec && !game.over && !menuOpen && !choosing && !waiting && !trouble && innerHeight > innerWidth && matchMedia('(pointer: coarse)').matches; if (on === $('yan').hidden) { $('yan').hidden = !on; if (on) { touch?.clear(); toastUntil = 0; hint(''); game.stop(); } else if (!choosing && !menuOpen) game?.hold(); } return on; };
$('yangec').onclick = () => { upright = true; sideways(); };
function playGame(now, dt) {
  wipeNames();
  if (look) { playLook(now, dt); return; }
  const turn = sideways(); if (!menuOpen && !choosing && !waiting && !trouble && !turn) day?.tick(dt, now); const on = !menuOpen && !choosing && !waiting && !trouble && !turn && !day?.holding;
  if (touch) { if (on && !game.over) { if (game.def.body) { body = touch.body(game, dt); tracks = []; } else tracks = touch.hands(game, dt); } else tracks = []; }
  else if (game.def.family) trackFamily(now); else (usesBody(mode) ? trackBody : trackHands)(now); for (const t of tracks) { t.aim = t.size = t.grab = null; t.onStrip = t.busy = false; }
  if (on) { const t = game.t; game.body = body; game.faces = faces; game.update(Math.min(dt, .12), game.def.body ? [] : tracks); counter.add(game.t - t); }
  // tune: Heykel ol'da fon müziğinin adıdır. Çalgıların ezgi sürümünde ise çalınan ezginin durumudur, fon müziği sayılmaz.
  sound?.music(on && !game.over && !game.hush ? typeof game.tune === 'string' ? game.tune : tuneOf(game.def) : null, false, paceOf(game));
  ox.drawImage(frame, 0, 0); if (touch && body) { touch.drawPlayer(ox, body.p, touch.S, game); if (mode === 'pose') touch.drawGrips(ox, body.p, touch.S); } else if (body && game.def.body) skeleton(ox, body.p, U * .006);
  // El çizgileri oyunun altında kalır, yazıların ve resimlerin üstünü örtmez. Ekranı kaplayan tahtada (front) ise el ve çizgileri öne gelir.
  // Resimlerin elin altında kalmaması gereken oyunda (behind) el, zeminin üstüne ama resimlerin arkasına çizilir: oyun uygun yerde handsBehind'ı çağırır.
  const live = !touch && !choosing && !game.over, front = game.def.front && live, behind = game.def.behind && live, glass = game.def.glass && live;
  // Piyanoda ve Robot odaları'nda (glass) el yarı saydamdır: hem parmaklar hem altındaki tuşlar ya da kareler görünür.
  game.handsBehind = behind ? x => { drawFront(x, frame, seenHands(), W, H); if (hudInVideo) x.drawImage(hud, 0, 0); } : null;
  if (touch) { if (now > toastUntil) hint(''); } else if (game.def.held || game.def.bare || game.def.glove) { hx.clearRect(0, 0, W, H); if (now > toastUntil) hint(''); } else { drawHud(now, dt); if (hudInVideo && !front && !behind) ox.drawImage(hud, 0, 0); } if (!choosing) { game.draw(ox, dt); if (game.kol && !game.over) touch?.stick.draw(ox, game); } if (front) { drawFront(ox, frame, seenHands(), W, H); if (game.def.glove) drawGlove(ox, seenHands(), W, H, game.glove_?.() || { clock: game.clock }); else if (hudInVideo) ox.drawImage(hud, 0, 0); } if (glass) { ox.globalAlpha = .5; drawFront(ox, frame, seenHands(), W, H); ox.globalAlpha = 1; } if (front || behind || glass) game[mode + 'Front']?.(ox, tracks); if (touch && (!game.def.body || mode === 'pose') && game.id !== 'rps' && game.id !== 'sling' && game.id !== 'angles' && game.id !== 'sketch' && game.id !== 'organs' && game.id !== 'syllables' && game.id !== 'story' && game.id !== 'typo' && game.id !== 'station' && game.id !== 'timetrip' && game.id !== 'eyes' && game.id !== 'checkers' && game.id !== 'chess' && game.id !== 'depot' && game.id !== 'snake' && game.id !== 'cubes' && game.id !== 'harvest' && game.id !== 'four' && game.id !== 'pour' && game.id !== 'vines' && game.id !== 'hoses' && game.id !== 'hogs' && game.id !== 'lantern' && game.id !== 'yarn' && game.id !== 'panes' && game.id !== 'iq' && game.id !== 'jigsaw' && game.id !== 'globe' && game.id !== 'tiles' && game.id !== 'seasons' && game.id !== 'sudoku' && game.id !== 'blocks' && game.id !== 'tower' && game.id !== 'cargo' && game.id !== 'merge' && game.id !== 'flight' && game.id !== 'crawl' && !WILD.includes(game.id)) touch.drawPoints(ox, tracks, U);
  // Oyun biterken havada olan el düğmeye yanlışlıkla basmasın diye düğmeler biraz sonra çıkar.
  $('film').textContent = rec ? T.filmEnd : T.film; $('again2').hidden = !game.over || menuOpen || choosing || game.clock - game.endAt < 1.3 || day?.at === 'son' && !$('yaris').hidden; settle(); $('meydan').hidden = !game.globeCode?.(); $('near').hidden = !nearList().length; finishFrame(now);
  // Hayvan hikâyelerinde sıradaki bölüm kendiliğinden gelir; düğme ve yeniden oynama onu izler.
  if (game.wild_ && picks[mode]?.mode !== game.mode.id) { (picks[mode] ||= {}).mode = game.mode.id; versionButton(); }
  if (game.look) { const name = game.look; game.look = null; openLook(name); }
}
function play(id) {
  closeLook(false); $('near').hidden = true; game?.stop(); game?.arenaShut(); if (mode !== id) scenes[mode]?.sleep(); mode = id; counter.start(id, { dokunma: !!touch, tv }); body = null; shell.classList.toggle('kol', !!touch?.stick.finger && sticks(id, picks[id]?.mode)); if (touch) { touch.clear(); if (FON[id] ? fonAt !== id : fonAt) ground(); document.activeElement?.blur(); } if (ROLLS[id]) loadSprites(ROOT, [ROLLS[id]]); menu(false); clearAll(); tracks = []; toastUntil = 0; choose(false); game = id === 'free' ? null : new Game(id, W, H, sound, { ...picks[id], touch: !!touch }); if (game) game.view = { frame, get fon() { return !!touch && fonAt === mode; }, get stage() { return stage; }, get scene() { return sceneOf(mode); } }; crisp(!!rec); $('hudbtn').style.visibility = touch || game?.def.held || game?.def.bare || game?.def.plain ? 'hidden' : ''; settled = null; reached = false; $('kazanc').hidden = true; noRank(); aimStage(); if (game?.target) toast(fill(WIN.start, { n: game.stage, p: game.target })); $('yan').hidden = true; versionButton(); if (day) { const d = dayOf(id); if (d !== day) { day.leave(); day = d || day; } if (game && d && picks[id]?.race) day.enter(id); else day.leave(); } together?.fit(); if (together && !tv && (game?.mode?.id === 'arena' || day?.on)) { const n = together.greet(); if (n) toast(fill(together.T.shown, { n })); } if (!game && !touch) { try { paintReady(); } catch (e) { console.error(e); toast(T.paintFail); } } $('clear').style.visibility = game && !game.def.bare ? 'hidden' : ''; $('clear').toggleAttribute('data-h', id === 'sketch' || id === 'crawl'); faces = []; shell.classList.toggle('tuval', !game || !!game.def.bare); $('again2').hidden = true;
}
// ---- sürümler: üst sırada çalgı ya da zorluk, altında oyunun sürümleri. Seçim bu açılış boyunca hatırlanır.
const picks = {}; let choosing = false;
function versionButton() { const v = !!game?.def.modes; $('ver').hidden = !v; if (v) $('ver').textContent = fill(T.version, { name: versionName(mode, game.mode) }); }
function choose(open) {
  closeLook(false);
  const def = game?.def; choosing = open && !!def?.modes; $('pick').hidden = !choosing; shell.classList.toggle('secim', choosing); if (!choosing) return; game.stop(); toastUntil = 0; hint('');
  const make = (v, on, click) => { const b = document.createElement('button'); b.dataset.h = ''; b.textContent = v.name || versionName(mode, v); b.dataset.v = v.id; if (on) b.setAttribute('aria-current', 'true'); b.onclick = click; return b; };
  $('ptitle').textContent = nameOf(mode); $('kinds').hidden = $('ktitle').hidden = !def.kinds; $('ktitle').textContent = T.versions[mode].title || '';
  $('kinds').replaceChildren(...(def.kinds || []).map(k => make(k, k === game.kind, () => { game.kind = k; (picks[mode] ||= {}).kind = k.id; for (const b of $('kinds').children) b.toggleAttribute('aria-current', b.dataset.v === k.id); })));
  const race = dayOf(mode) ? [make({ id: 'yaris', name: dayOf(mode).T.mode }, !!picks[mode]?.race, () => { online(mode); play(mode); })] : [];
  $('modes').replaceChildren(...def.modes.map(m => make(m, m === game.mode && !(race.length && picks[mode]?.race), () => { picks[mode] = { ...picks[mode], mode: m.id, race: false }; play(mode); })), ...race); $('modes').querySelector('[aria-current]')?.focus();
}
// Çevrimiçi alanda tanıdık çağırma ve takma adı gösterme penceresi (scripts/birlikte.js). Paylaşılan bağlantıyla gelen, sürüm seçmeden alana girer.
const hooks = { game: () => game, again: () => next(mode), canCall: () => !!together?.race, keys: () => tv }, days = $('yaris') ? { race: new RaceDay($, hooks), match: new MatchDay($, hooks) } : null, dayOf = id => days && ONLINE_MODE[id] !== 'arena' && (MATCHES[id] ? days.match : RACES[id] ? days.race : null); let day = days && (dayOf(first) || days.race);
if (days) { $('yaryeni').onclick = () => day.main(); $('yarkapat').onclick = () => day.hide(); $('yarcagir').onclick = () => together?.open(); }
const together = $('birlikte') ? new Together($, () => game, () => day) : null; if (together?.called) { online(first); $('msg').textContent = together.T.come; }
$('ver').onclick = () => { choose(!choosing); if (!choosing) game?.hold(); };
function menu(open) {
  closeLook(false);
  if (open) choose(false);
  menuOpen = open; if (open) { toastUntil = 0; hint(''); game?.stop(); } $('menu').hidden = !open; shell.classList.toggle('liste', open); $('games').textContent = open ? T.close : T.games; if (!open) return;
  const favs = memory.top(6), line = shell.dataset.slugs.split(' ').map(s => s.split(':')[0]), at = g => (favs.indexOf(g.id) + 1) || 99 + line.indexOf(g.id);   // önce hatırlanan favoriler, sonra sitenin sırası
  $('list').replaceChildren(...GAMES.filter(g => touch ? TOUCH.has(g.id) : !tv || onTv(g)).sort((a, b) => at(a) - at(b)).map(g => {
    const b = document.createElement('button'), i = document.createElement('img'), n = document.createElement('b'), h = document.createElement('span'); b.dataset.h = ''; b.id = 'g-' + g.id; if (g.id === mode) b.setAttribute('aria-current', 'true');
    i.src = ROOT + spriteUrl(g.icon); i.alt = ''; n.textContent = nameOf(g.id); const r = g.modes ? 0 : Game.best(Game.key(g.id, null, null, !!touch)); h.textContent = (touch && T.touch[g.id] || howOf(g.id)) + (r ? (document.documentElement.lang === 'ja' ? '。' : '. ') + fill(T.best, { n: r }) : ''); b.append(i, n, h); b.onclick = () => next(g.id); return b;
  }));
  $('g-' + mode)?.focus();   // hemen: yavaş cihazda gecikirse ilk ok tuşu yanlış düğmeye gider
}
// Dosyası inmemiş oyundayken menü kapatılırsa indirme yeniden denenir; yoksa oyun boş bekler.
function closeMenu() { menu(false); if (loaded(mode)) game?.hold(); else load(mode); }
$('games').onclick = () => { if (menuOpen) closeMenu(); else menu(true); }; $('replay').onclick = () => next(mode); $('other').onclick = () => menu(true);
// Sonuç ekranından video: çekim sürüyorsa bitirip paylaşma ekranını açar, sürmüyorsa çekimi başlatıp oyunu yeniden kurar.
$('film').onclick = async () => { if (rec) { rec.m.stop(); return; } await record(); if (rec) play(mode); };
// Yeni oyuna geçiş: reklam varsa yalnızca burada, oyun durmuşken çıkar.
let switching = false, waiting = false, loading = '';
async function next(id) {
  if (switching) return; switching = true; const was = mode;
  try { if (!rec && !tv) await adBetweenGames({ pause() { running = false; sound?.ctx.suspend(); }, resume() { sound?.ctx.resume(); if (live() && !running) { running = true; lastT = -1; requestAnimationFrame(tick); } } }); }
  finally { switching = false; }
  if (!live()) return; play(id); choose(id !== was);
  hold(false); if (!loaded(id)) load(id);
}
// Beklerken altta ilerleme çubuğu ve kameralı oyunda "Kamerasız oyna" düğmesi durur; oyuncu sürümünü bu sırada seçebilir.
function hold(on) { waiting = on; $('wait').hidden = !on; shell.classList.toggle('bekle', on); if (on) { $('wmsg').textContent = touch || (usesBody(mode) ? poser : hands) ? T.preparing : hands || poser ? T.trackWait : T.trackFirst; $('nocam').hidden = !!touch || tv || !TOUCH.has(mode); } }
$('nocam').onclick = () => { hold(false); loading = ''; stopCamera(); touch = new Touch(); shell.classList.add('dokun'); const open = choosing; setup(); play(mode); choose(open); if (!loaded(mode)) load(mode); };
async function load(id, job = need(id)) {
  hold(true); if (loading === id) return; loading = id;
  const byTouch = !!touch; let ok = true; try { await job; } catch (e) { console.error(e); ok = false; }
  if (loading === id) loading = ''; if (!live() || mode !== id || !!touch !== byTouch) return;   // bu arada başka oyuna geçildi
  if (ok) hold(false); else if (!menuOpen) fault(T.netLost, T.netLostNote, T.retry, () => { calm(); load(id); }, () => menu(true));
}
// Klavye ve televizyon kumandası: oklarla gez, Enter ile seç, Geri ile çık.
addEventListener('keydown', e => {
  if (shell.hidden || (e.target === $('gnum') || e.target.matches?.('.r-sonuc')) && e.key !== 'Escape') return;
  const back = e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 10009 || e.keyCode === 461;   // Tizen ve webOS geri tuşları
  if (back) { e.preventDefault(); if (!$('done').hidden) $('again').click(); else if (!$('siralama').hidden) closeRanks(); else if (trouble) $('fother').click(); else if (look) closeLook(); else if (choosing) { choose(false); game?.hold(); } else if (menuOpen && first) closeMenu(); else if (!menuOpen && !first) menu(true); else exit(); }
  else if (moveFocus(e.key, !$('done').hidden ? $('done') : !$('siralama').hidden ? $('siralama') : trouble ? $('fault') : menuOpen ? $('stage') : look ? $('stage') : choosing ? $('pick') : shell)) e.preventDefault();
});
// Düğmeler havadan da basılır: parmak ucu düğmenin üstünde bekleyince tıklanır.
let press = { el: null, t: 0 };
function handButtons(now) {
  if (trouble) return;
  const r = out.getBoundingClientRect(), cur = $('cursor'); let el = null, tip = null;
  for (const t of tracks) { const p = { x: r.left + t.l[8].x / W * r.width, y: r.top + t.l[8].y / H * r.height }, e = document.elementFromPoint(p.x, p.y)?.closest('[data-h]'); tip ||= p; if (e) { el = e; tip = p; break; } }
  cur.hidden = !(menuOpen || choosing || el) || !tip; if (tip) cur.style.transform = `translate(${tip.x}px,${tip.y}px)`;
  if (el !== press.el) { press.el?.style.removeProperty('--p'); press = { el, t: now }; return; }
  if (!el) return; const need = el.id === 'games' ? 1500 : choosing ? 2000 : 1100, p = (now - press.t) / need; el.style.setProperty('--p', Math.min(1, p));
  if (p >= 1) { el.style.removeProperty('--p'); press = { el, t: now + 1500 }; el.click(); }
}

// ---- nesneler
function shift(o, [dx, dy]) { o.roi.x += dx; o.roi.y += dy; o.cx += dx; o.cy += dy; o.seed.x += dx; o.seed.y += dy; o.b.x0 += dx; o.b.x1 += dx; o.b.y0 += dy; o.b.y1 += dy; }
const avoid = (x, y) => tracks.some(t => t.busy && t.bones.some(([a, b, r]) => segDist({ x: x * W, y: y * H }, a, b) < r * 1.3));
const segDist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const objBox = (b, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2) => seg.box(cx, cy, Math.max(U * .3, Math.max((b.x1 - b.x0) * W, (b.y1 - b.y0) * H) * 1.6));
function segment(now) {
  const t = performance.now(); segAt = now;
  if (want) {
    const p = want; want = null; if (!seg) { toast(T.objWait); return; } let r = seg.run(frame, seg.box(p.x, p.y, U), p, avoid);
    if (r?.cut) r = seg.run(frame, { x: 0, y: 0, w: 1, h: 1 }, r.seed, avoid) || r;
    else if (r) r = seg.run(frame, objBox(r.b), r.seed, avoid) || r;
    if (!r || r.area > .5 || r.area < .0008) { toast(T.objMiss); return; }
    const same = objs.find(o => Segmenter.hit(o, r.seed.x, r.seed.y)); if (same) { focus(same, now); return; }
    if (objs.length >= MAX) drop(objs[0]);
    const o = { tex: R.tex(), scale: 1, scaleTo: 1, amt: 0, tint: linear(r.rgb), color: null, colorT: null, glow: 1, miss: 0, area0: r.area, rgb0: r.rgb };
    apply(o, r); o.lum = r.lum; objs.push(o); focus(o, now); navigator.vibrate?.(30);
  } else {
    const o = objs[turn++ % objs.length];
    // Pencere nesnenin olduğu yerde kalır; nesne kenara dayanırsa büyür.
    const r = seg.run(frame, o.cut ? { x: 0, y: 0, w: 1, h: 1 } : objBox(o.b), o.seed, avoid), k = r ? r.area / o.area0 : 0;
    const dc = r ? Math.hypot(...r.rgb.map((v, i) => v - o.rgb0[i])) : 999;
    if (r && k > .45 && k < 2.1 && dc < 70) { apply(o, r); o.miss = 0; o.area0 += (r.area - o.area0) * .12; o.rgb0 = o.rgb0.map((v, i) => v + (r.rgb[i] - v) * .1); o.lum += (r.lum - o.lum) * .1; }
    else if (++o.miss > 14) { drop(o); toast(T.objGone); }
  }
  segCost += (performance.now() - t - segCost) * .3;
}
const drop = o => { objs = objs.filter(x => x !== o); R.gl.deleteTexture(o.tex); if (active === o) active = null; };
function apply(o, r) { Object.assign(o, { roi: r.roi, comp: r.comp, area: r.area, cx: r.cx, cy: r.cy, seed: r.seed, b: r.b, pts: r.pts, cut: r.cut }); R.setMask(o.tex, r.mask, r.n); }
function focus(o, now) { active = o; if (!o.string) o.glow = 1.6; lastUse = now; }
const objAt = p => objs.findLast(o => Segmenter.hit(o, o.ax + (p.x / W - o.ax) / o.scale, o.ay + (p.y / H - o.ay) / o.scale));
const strAt = p => strs.list.findLast(s => lineDist(s, p) < U * .035);
function pick(p, now) { const o = strAt(p) || objAt(p); if (o) focus(o, now); else want = { x: clamp(p.x / W, .01, .99), y: clamp(p.y / H, .01, .99) }; }
function setColor(t, now) { active.colorT = t; active.css = colorAt(t); active.color = linear(active.css); lastUse = now; }
function setSize(t, now) { active.scaleTo = tToS(clamp(t, 0, 1)); lastUse = now; }
function onStrip(p) {
  if (!active || hudA < .4) return null;
  for (const k of ['color', 'size']) { const s = strip(k), m = U * .035; if (p.x > s.x - m && p.x < s.x + s.w + m && p.y > s.y - m && p.y < s.y + s.h + m) return [k, clamp((p.y - s.y) / s.h, 0, 1)]; }
  return null;
}
function useStrip([k, t], now) { k === 'color' ? setColor(t, now) : setSize(1 - t, now); }

// ---- eller
let body = null, faces = [], faceTurn = false, costH = 0, costF = 0, faceId = 0;
// Aile: eller ve yüzler. Cihaz ikisine birden yetişemiyorsa sırayla birer kare izlenir.
function trackFamily(now) {
  const both = costH + costF < 24; faceTurn = !faceTurn; let t = performance.now(); if (both || !faceTurn) { trackHands(now); costH += (performance.now() - t - costH) * .15; t = performance.now(); } if (both || faceTurn) { trackFaces(now); costF += (performance.now() - t - costF) * .15; }
}
function trackFaces(now) {
  const found = (facer?.detectForVideo(frame, now).faceLandmarks || []).map(l => FACE.map(i => ({ x: l[i].x * W, y: l[i].y * H }))), next = [], mid = p => ({ x: (p[0].x + p[18].x) / 2, y: (p[0].y + p[18].y) / 2 });
  for (const p of found) { const c = mid(p), f = faces.filter(f => !next.includes(f)).sort((a, b) => dist(mid(a.p), c) - dist(mid(b.p), c))[0], same = f && dist(mid(f.p), c) < dist(p[0], p[18]) * .9; next.push(same ? Object.assign(f, { p, seen: now }) : { id: faceId++, p, seen: now }); }
  for (const f of faces) if (!next.includes(f) && now - f.seen < 250 && next.length < 4) next.push(f); faces = next;
}
// Beden: 33 nokta. El oyunları için bileklerin yerine çizilmiş birer el konur; uzaktan gerçek parmaklar seçilemez.
function trackBody(now) {
  const l = poser?.detectForVideo(frame, now).landmarks[0]; if (!l) { if (body && now - body.seen > 250) body = null; if (!body) tracks = []; return; }
  const p = l.map(q => ({ x: q.x * W, y: q.y * H, v: q.visibility ?? 1 })); body = { p, prev: body?.p, seen: now };
  const S = Math.max(Math.hypot(p[11].x - p[23].x, p[11].y - p[23].y), Math.hypot(p[12].x - p[24].x, p[12].y - p[24].y)) * 3, size = Math.max(U * .16, S * .2);
  tracks = [[13, 15], [14, 16]].flatMap(([e, w], i) => {
    if (p[w].v < .4) return []; const a = Math.atan2(p[w].x - p[e].x, p[e].y - p[w].y), t = tracks.find(t => t.side === i) || { side: i, dwell: 0, pinch: 0, cool: 0 };
    return [Object.assign(t, { l: handAt('open', p[w].x, p[w].y, size, a, i === 1), hs: size * .53, seen: now })];
  });
}
function trackHands(now) {
  if (!hands) { tracks = []; return; }
  const far = game?.def.family; if (!far) sx.drawImage(frame, 0, 0, small.width, small.height);   // ailede eller uzaktadır, küçük görüntüde seçilmez
  const found = hands.detectForVideo(far ? frame : small, now).landmarks.map(l => l.map(p => ({ x: p.x * W, y: p.y * H, z: (p.z || 0) * W }))), next = [];
  for (const l of found) {
    let t = tracks.filter(t => !next.includes(t)).sort((a, b) => dist(a.l[9], l[9]) - dist(b.l[9], l[9]))[0];
    if (!t || dist(t.l[9], l[9]) > U * (game ? .7 : .3)) t = { l, dwell: 0, pinch: 0, size: null, cool: 0 };
    else t.l = l.map((p, i) => { if (game) return p; const q = t.l[i], a = clamp(dist(p, q) / (U * .03), .3, 1); return { x: q.x + (p.x - q.x) * a, y: q.y + (p.y - q.y) * a }; });
    t.seen = now; t.lost = false; next.push(t);
  }
  // Hızlı savuruşta el bir iki kare kaybolabilir; oyunda iz hemen silinmez. lost: noktalar eski kareden kalmadır, el artık orada olmayabilir; bu yüzden çizilmez.
  if (game) for (const t of tracks) if (!next.includes(t) && next.length < crowd && now - t.seen < 180) { t.lost = true; next.push(t); }
  tracks = next;
  for (const t of tracks) {
    const l = t.l, ext = (tip, pip) => dist(l[tip], l[0]) > dist(l[pip], l[0]) * 1.1;
    t.hs = Math.max(dist(l[0], l[9]), dist(l[5], l[17]) * 1.3); t.gap = dist(l[4], l[8]) / t.hs;
    t.index = ext(8, 6); t.point = t.index && [[12, 10], [16, 14], [20, 18]].filter(a => ext(...a)).length <= 1;
    t.closed = t.gap < (t.closed ? .42 : .28) && dist(l[8], l[5]) > .3 * t.hs; t.mid = { x: (l[4].x + l[8].x) / 2, y: (l[4].y + l[8].y) / 2 };
    const r = t.hs * .13, chain = a => a.slice(1).map((j, i) => [l[a[i]], l[j], r]);
    t.bones = [...chain([5, 6, 7, 8]), ...(t.size || t.closed ? chain([2, 3, 4]) : [])];
  }
}
// İşaret eden parmak nesnenin üstünden geçerken boyanmasın diye ayrı bir maske.
function drawHands() {
  const k = handC.width / W; hcx.fillStyle = '#000'; hcx.fillRect(0, 0, handC.width, handC.height); hcx.lineCap = 'round'; hcx.strokeStyle = '#fff';
  for (const t of tracks) if (t.busy) for (const [a, b, r] of t.bones) { hcx.lineWidth = r * 2 * k; hcx.beginPath(); hcx.moveTo(a.x * k, a.y * k); hcx.lineTo(b.x * k, b.y * k); hcx.stroke(); }
}
function gestures(now) {
  // Uçtan tutma, sonra iki elle tel çekme; ikisi de tek elle boyutlandırmadan önce gelir.
  for (const t of tracks) {
    if (t.closed && !t.was && !making) { t.grab = strs.end(t.mid); }
    if (!t.closed || (t.grab && !strs.list.includes(t.grab.s))) t.grab = null;
    if (t.grab) { t.grab.s[t.grab.k] = { ...t.mid }; }
    t.was = t.closed;
  }
  const free = tracks.filter(t => t.closed && !t.grab);
  if (free.length === 2) {
    for (const t of free) if (t.size) { if (active) active.scaleTo = t.size.from; t.size = null; }
    making ||= { hands: free }; making.a = { ...free[0].mid }; making.b = { ...free[1].mid }; making.seen = now;
  } else if (making && (tracks.length === 2 || now - making.seen > 350)) {
    if (dist(making.a, making.b) > U * .14) { const s = strs.add(making.a, making.b); strs.pluck(s, .5, .4, now); }
    making = null; for (const t of tracks) t.cool = now + 500;
  }
  // Boş parmak ucu telin üstünden geçince çalar.
  for (const t of tracks) for (const i of [8, 12]) { const p = t.l[i], k = 'p' + i; if (t[k] && !t.closed && !t.size && dist(p, t[k]) < U * .4) strs.touch(t[k], p, now); t[k] = { ...p }; }
  for (const t of tracks) {
    const l = t.l, tip = l[8]; t.busy = t.point || !!t.size; t.onStrip = false;
    if (making || t.grab) { t.aim = null; t.dwell = t.pinch = 0; continue; }
    if (t.size) {                                           // iki parmak arası boyut
      const s = t.size; if (Math.abs(t.gap - s.ref) > .07) { s.ref = t.gap; s.still = now; if (t.gap > .42) s.opened = true; }
      setSize((t.gap - .15) / 1.0, now);
      if (s.opened && now - s.still > 900) { t.size = null; t.cool = now + 900; toast(T.sizeSet); }
      continue;
    }
    if (t.closed && active && hudA > .4 && now > t.cool && !onStrip(tip)) { t.pinch ||= now; if (now - t.pinch > 260) { t.size = { ref: t.gap, still: now, opened: false, from: active.scaleTo }; t.dwell = 0; } continue; }
    t.pinch = 0; if (t.closed) { t.dwell = 0; t.aim = null; continue; }
    if (!t.index) { t.dwell = 0; t.aim = null; continue; }
    const s = onStrip(tip); if (s) { useStrip(s, now); t.onStrip = true; t.busy = true; t.dwell = 0; t.aim = null; continue; }
    if (!t.point || now < t.cool) { t.dwell = 0; t.aim = null; continue; }
    // Nişan noktası parmak ucunun biraz ilerisindedir; uçta olsaydı model parmağı seçerdi.
    const d = dist(l[6], tip) || 1, ahead = t.hs * .32, a = { x: tip.x + (tip.x - l[6].x) / d * ahead, y: tip.y + (tip.y - l[6].y) / d * ahead };
    const inside = a.x > 0 && a.y > 0 && a.x < W && a.y < H;
    if (!inside) { t.aim = null; t.dwell = 0; continue; }
    if (!t.aim || dist(a, t.from) > U * .055) { t.from = a; t.dwell = now; } t.aim = a;
    if (t.dwell > 0 && now - t.dwell > 800 && !want) { const s = strAt(tip); s ? focus(s, now) : pick(a, now); t.dwell = now + 1200; t.from = a; }
  }
}

// ---- dokunma: aynı işler ekrana dokunarak da yapılır
{
  let down = null; const at = e => { const r = hud.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const st = $('stage');
  st.addEventListener('pointerdown', e => { if (game || touch || e.target.closest('button')) return; const p = at(e), s = onStrip(p); down = { s }; st.setPointerCapture(e.pointerId); if (s) useStrip(s, performance.now()); });
  st.addEventListener('pointermove', e => { if (down?.s) { const b = strip(down.s[0]); useStrip([down.s[0], clamp((at(e).y - b.y) / b.h, 0, 1)], performance.now()); } });
  st.addEventListener('pointerup', e => { if (down && !down.s && !touch) pick(at(e), performance.now()); down = null; });
  st.addEventListener('pointercancel', () => { down = null; });
}

// ---- kamerasız oyun: parmak, fare, klavye
{
  const st = $('stage'), at = e => { const r = out.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, e.pointerType === 'mouse']; };
  const playing = () => touch && (game || studio) && !game?.over && !menuOpen && !choosing && !trouble && $('yan').hidden && $('done').hidden;
  st.addEventListener('pointerdown', e => { if (!playing() || e.button || e.target.closest('button')) return; document.activeElement?.blur(); try { st.setPointerCapture(e.pointerId); } catch { /* parmak bu arada kalktı */ } touch.press(e.pointerId, ...at(e)); });
  st.addEventListener('pointermove', e => { if (playing()) touch.move(e.pointerId, ...at(e)); });
  st.addEventListener('wheel', e => { if (playing() && !look && touch.roll(e.deltaMode ? e.deltaY * 30 : e.deltaY, game || studio)) e.preventDefault(); }, { passive: false });
  st.addEventListener('pointerup', e => touch?.release(e.pointerId)); for (const n of ['pointercancel', 'pointerleave']) st.addEventListener(n, e => touch?.leave(e.pointerId));
  addEventListener('keydown', e => { if (!playing() || look || together?.shown || e.ctrlKey || e.metaKey || e.altKey || (e.key === ' ' || e.key === 'Enter') && document.activeElement?.closest('button')) return; if (touch.key(e.key, true, game || studio)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('keyup', e => { if (touch && (game || studio)) touch.key(e.key, false, game || studio); }); addEventListener('blur', () => touch?.clear());
}

// ---- skalalar ve göstergeler
const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const seenHands = () => tracks.filter(t => !t.lost);
function drawHud(now, dt) {
  const x = hx; x.clearRect(0, 0, W, H); const show = active && now - lastUse < 7000; hudA += ((show ? 1 : 0) - hudA) * (1 - Math.exp(-dt * 7));
  if (active && hudA > .02) {
    const usingSize = tracks.some(t => t.size);
    for (const k of ['color', 'size']) {
      const s = strip(k), off = (1 - hudA) * U * .2 * (k === 'color' ? 1 : -1), X = s.x + off, r = s.w / 2; x.globalAlpha = hudA; x.lineWidth = U * .008; x.strokeStyle = '#fff';
      if (k === 'color') { const g = x.createLinearGradient(0, s.y, 0, s.y + s.h); STOPS.forEach(a => g.addColorStop(...a)); x.fillStyle = g; x.beginPath(); x.roundRect(X, s.y, s.w, s.h, r); x.fill(); x.stroke(); }
      else { x.fillStyle = '#0d0a16a0'; x.beginPath(); x.roundRect(X, s.y, s.w, s.h, r); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X + r, s.y + s.h - r); x.lineTo(X + s.w * .22, s.y + r * 1.1); x.quadraticCurveTo(X + r, s.y + r * .5, X + s.w * .78, s.y + r * 1.1); x.closePath(); x.globalAlpha = hudA * .45; x.fill(); x.globalAlpha = hudA; }
      const t = k === 'color' ? active.colorT : 1 - sToT(active.scaleTo); if (t == null) continue;
      const hot = k === 'size' ? usingSize || tracks.some(t => t.onStrip && t.l[8].x < W / 2) : tracks.some(t => t.onStrip && t.l[8].x > W / 2), y = s.y + t * s.h, kr = r * (hot ? 1.35 : 1.05);
      x.beginPath(); x.arc(X + r, y, kr, 0, 7); x.fillStyle = k === 'color' ? `rgb(${colorAt(t)})` : '#ffcb2e'; x.fill(); x.lineWidth = U * .011; x.stroke();
      if (k === 'size') label(fill(T.percent, { n: Math.round(active.scaleTo * 100) }), X + s.w + U * .05, y, 'left');
    }
    x.globalAlpha = 1;
  }
  x.lineCap = 'round';
  if (!game?.def.body) for (const { l } of seenHands()) {
    x.strokeStyle = '#28d23c'; x.lineWidth = U * .006; x.beginPath(); for (const [a, b] of BONES) { x.moveTo(l[a].x, l[a].y); x.lineTo(l[b].x, l[b].y); } x.stroke();
    x.fillStyle = '#e0202a'; x.beginPath(); for (const p of l) { x.moveTo(p.x + U * .009, p.y); x.arc(p.x, p.y, U * .009, 0, 7); } x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = U * .004; for (const i of [4, 8]) { x.beginPath(); x.arc(l[i].x, l[i].y, U * .013, 0, 7); x.stroke(); }
  }
  if (making) { x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.setLineDash([U * .012, U * .014]); x.beginPath(); x.moveTo(making.a.x, making.a.y); x.lineTo(making.b.x, making.b.y); x.stroke(); x.setLineDash([]); dot(making.a); dot(making.b); }
  for (const t of tracks) {
    const l = t.l; if (t.grab) { dot(t.mid); continue; }
    if (t.size) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .01; x.beginPath(); x.moveTo(l[4].x, l[4].y); x.lineTo(l[8].x, l[8].y); x.stroke(); dot(l[4]); dot(l[8]); if (active) label(fill(T.percent, { n: Math.round(active.scaleTo * 100) }), (l[4].x + l[8].x) / 2, (l[4].y + l[8].y) / 2 - U * .06, 'center'); }
    else if (t.aim) {
      const p = clamp((now - t.dwell) / 800, 0, 1), r = U * .042; dot(l[8]); x.lineWidth = U * .006; x.strokeStyle = '#ffffff99'; x.beginPath(); x.arc(t.aim.x, t.aim.y, r, 0, 7); x.stroke();
      if (p > 0) { x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .012; x.beginPath(); x.arc(t.aim.x, t.aim.y, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); x.stroke(); }
    } else if (t.onStrip || t.closed && active) dot(l[8]);
  }
  hud.style.visibility = hudInVideo ? 'hidden' : '';
  if (now > toastUntil) hint(game || rec || menuOpen ? '' : !objs.length && !strs.list.length ? ((now / 5000 | 0) % 2 ? T.hintPoint : T.hintPinch) : active && now - lastUse < 7000 ? (active.color || active.scaleTo !== 1 ? '' : T.hintScale) : T.hintString);
}
function dot(p) { hx.fillStyle = '#ffcb2e'; hx.strokeStyle = '#fff'; hx.lineWidth = U * .006; hx.beginPath(); hx.arc(p.x, p.y, U * .015, 0, 7); hx.fill(); hx.stroke(); }
function label(t, X, Y, al) { hx.font = `700 ${U * .045}px Rubik,system-ui,sans-serif`; hx.textAlign = al; hx.textBaseline = 'middle'; hx.lineJoin = 'round'; hx.lineWidth = U * .012; hx.strokeStyle = '#0d0a16'; hx.strokeText(t, X, Y); hx.fillStyle = '#fff'; hx.fillText(t, X, Y); hx.strokeStyle = '#fff'; }

// ---- düğmeler ve kayıt
$('clear').onclick = () => game ? game.wipe() : clearAll();
$('hudbtn').onclick = e => { hudInVideo = !hudInVideo; e.currentTarget.setAttribute('aria-pressed', hudInVideo); e.currentTarget.textContent = hudInVideo ? T.linesOn : T.linesOff; toast(hudInVideo ? T.linesOnNote : T.linesOffNote); };
let rec = null, clip = null;
// Mikrofon yalnızca kayıt sürerken açıktır; izin verilmezse video oyun sesiyle çekilir ve sayfa kapanana kadar yeniden sorulmaz.
// Yankı engelleme açık olmalı: hoparlörden çıkan oyun sesini kayıttan siler. iPhone'da ayrıca sesi kulaklık hoparlörü yerine büyük hoparlörden verir (WebKit hatası 326286).
let mic = null, micNo = false;
async function askMic() {
  if (mic || micNo) return; routeSound('play-and-record');
  try { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }); if (stream) mic = m; else m.getTracks().forEach(t => t.stop()); }
  catch (e) { console.warn(e); micNo = e.name === 'NotAllowedError'; }
  // iPhone ve iPad mikrofon açıkken sayfanın sesini kısar (WebKit hatası 236219); hoparlör kolu o sürede yükseltilir.
  if (mic && apple) sound?.level(volume, 1.7); routeSound(); wakeSound();
}
// Kayıt bitince mikrofon hemen kapanır: hem kimse dinlenmez hem telefon oyunun sesini eski haline getirir.
function closeMic() { if (!mic) return; mic.getTracks().forEach(t => t.stop()); mic = null; sound?.level(volume, 1); if (running || live()) routeSound(); wakeSound(); }
$('rec').onclick = () => rec ? rec.m.stop() : record();
async function record() {
  const type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t));
  if (!type || !out.captureStream) { toast(T.noRec); return; }
  loadBadge(); $('rec').disabled = true; if (!touch) await askMic(); const heard = sound && await sound.awake(); $('rec').disabled = false; if (!live() || rec) { if (!rec) closeMic(); return; }
  crisp(true); const s = out.captureStream(30), near = mic?.getAudioTracks() || [], au = heard ? sound.mix(near) : null; (au?.tracks || near).forEach(t => s.addTrack(t));
  const m = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: 8e6 }), parts = [];
  m.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  m.onstop = () => { au?.end(); closeMic(); s.getVideoTracks().forEach(t => t.stop()); rec = null; crisp(); shell.classList.remove('kayit'); $('rec').classList.remove('on'); $('rec').setAttribute('aria-label', T.recStart); $('time').hidden = true; finish(new Blob(parts, { type: type.split(';')[0] })); };
  m.start(1000); rec = { m, t0: performance.now() }; placeBadge(); shell.classList.add('kayit'); $('rec').classList.add('on'); $('rec').setAttribute('aria-label', T.recStop); $('time').hidden = false;
}
function finish(blob) {
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm', d = new Date(), z = v => String(v).padStart(2, '0');
  clip = new File([blob], `${mode}-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.${ext}`, { type: blob.type });
  running = false; game?.stop(); $('play').src = URL.createObjectURL(clip); $('done').hidden = false; shareOptions(); $('play').play().catch(() => {});
}
// Paylaşma: telefonda sistemin paylaşma ekranı Instagram, TikTok gibi yüklü uygulamaları açar. Bilgisayarda bu uygulamalar
// olmadığı için video iner ve seçilen sitenin yükleme sayfası açılır. Video hiçbir durumda bizim sunucumuza gitmez.
let saved = null;
// Uygulamada (uygulama/kaynak/uygulama.js) video galeriye yazılır, tarayıcıda iner.
function download() { if (saved === clip) return; saved = clip; if (window.huppioApp) return window.huppioApp.save(clip); const a = document.createElement('a'); a.href = $('play').src; a.download = clip.name; a.click(); }
// iPhone ve iPad'de bir site Fotoğraflar'a doğrudan yazamaz. Tek yol sistemin paylaşma ekranındaki "Videoyu Kaydet"tir. iPad kendini Mac diye tanıtır.
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const canShare = () => !!navigator.canShare?.({ files: [clip] }), touchy = matchMedia('(pointer: coarse)'), photos = () => apple && !window.huppioApp && canShare();
function shareOptions() {
  const can = canShare(), touch = touchy.matches;
  $('share').hidden = !grown || !can; $('social').hidden = !grown || can && touch; $('adult').hidden = grown; gate(false);
  $('save').textContent = photos() ? T.savePhotos : T.save;
  $('smsg').textContent = [photos() ? T.photosHint : grown && can && touch && T.shareHint, grown && (clip.type.includes('mp4') ? T.permit : T.webm)].filter(Boolean).join(' ');
  $(grown && can ? 'share' : 'save').focus({ preventScroll: true });
}
// Paylaşma bir büyüğün işidir: önce çarpma sorusu. Küçük çocukları durdurur, yaş doğrulaması değildir. Cevap hiçbir yere yazılmaz, sayfa kapanınca unutulur.
// Yanlış cevapta soru ekranda kalır ve değişmez, büyük neyin yanlış olduğunu görür. Doğru cevapta telefonda istenen ekran hemen açılır.
let grown = false, sum = null;
function gate(open) { $('done').classList.toggle('soru', open); $('gate').hidden = !open; }
function ask() {
  const n = () => 6 + (Math.random() * 4 | 0); sum ||= { a: n(), b: n() }; $('gsum').textContent = `${sum.a} × ${sum.b} = ?`;
  $('gnum').value = $('gmsg').textContent = $('smsg').textContent = ''; $('play').pause(); gate(true); $('gnum').focus();
}
$('adult').onclick = ask;
$('gate').onsubmit = e => {
  e.preventDefault(); const said = $('gnum').value.trim();
  if (+said === sum.a * sum.b) { grown = true; $('gnum').blur(); shareOptions(); if (canShare() && touchy.matches) sheet(); return; }
  $('gmsg').textContent = fill(T.adultNo, { n: said, ...sum }); $('gnum').value = ''; $('gnum').focus();
};
$('gback').onclick = () => { shareOptions(); $('play').play().catch(() => {}); };
async function sheet() {
  // iPhone'da video ile metin birlikte verilince metin ya da video kaybolabiliyor (WebKit hatası 251500); orada bağlantı düğmeyle kopyalanır.
  const data = { files: [clip], text: gameUrl() };
  try { await navigator.share(!apple && !window.huppioApp && navigator.canShare(data) ? data : { files: [clip] }); }
  catch (e) { if (e.name === 'AbortError') return; console.warn(e); try { await download(); $('smsg').textContent = T.shareFail; } catch (e) { console.warn(e); saved = null; $('smsg').textContent = T.saveFail; } }
}
$('share').onclick = sheet;
// Video dosyasının içine tıklanan bağlantı konamaz. Oyunun adresi videoyla birlikte gönderilsin diye kopyalanır.
const gameUrl = () => { const slug = shell.dataset.slugs.split(' ').find(s => s.startsWith(mode + ':')).split(':')[1]; return `${(SITE.url || location.origin).replace(/\/$/, '')}/${document.documentElement.lang}/oyun/${slug}/${callLink(game)}`; };
// Dünya Küresi: aynı soruları arkadaşına gönderir. Bağlantıda yalnızca soruların yeri ve puan vardır.
$('meydan').onclick = async () => { const at = gameUrl(), url = /^https:\/\/[^/]+\.pages\.dev$/.test(location.origin) ? at.replace(/^https?:\/\/[^/]+/, location.origin) : at, w = T.globeWords, text = fill(w.meydanSoz, { n: game.score }); if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; console.warn(e); } } try { await navigator.clipboard.writeText(`${text} ${url}`); toast(w.kopya); } catch (e) { console.warn(e); toast(url); } };
$('link').onclick = async () => { const url = gameUrl(); try { await navigator.clipboard.writeText(url); $('smsg').textContent = T.linkDone; } catch (e) { console.warn(e); $('smsg').textContent = fill(T.linkFail, { url }); } };
// Video nereye gitti: uygulamada galeriye, paylaşma ekranı olmayan iPhone'da Dosyalar uygulamasına, ötekilerde İndirilenler klasörüne.
const savedText = () => window.huppioApp ? T.savedApp : apple ? T.savedIos : T.saved;
$('save').onclick = async () => { if (photos()) return grown ? sheet() : ask(); saved = null; try { await download(); $('smsg').textContent = savedText(); } catch (e) { console.warn(e); saved = null; $('smsg').textContent = T.saveFail; } };
for (const a of $('social').querySelectorAll('a')) a.onclick = () => { download(); $('smsg').textContent = fill(T.savedOpen, { name: a.textContent }); };
$('again').onclick = () => { gate(false); $('play').pause(); URL.revokeObjectURL($('play').src); $('play').removeAttribute('src'); $('done').hidden = true; clip = null; running = true; wakeSound(); game?.hold(); lastUse = performance.now(); requestAnimationFrame(tick); };
addEventListener('pagehide', () => counter.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) { counter.flush(); game?.stop(); sound?.ctx.suspend().catch(() => {}); } if (document.hidden && rec) rec.m.stop(); else if (!document.hidden && live()) { wakeSound(); game?.hold(); if (stream) video.play().catch(() => {}); } });
// Test için iç durum.
if (location.hostname === 'localhost') window.__app = { get waiting() { return waiting; }, get look() { return look; }, get viewing() { return !!viewing; }, get badgeTop() { return badgeTop; }, get sound() { return sound; }, get objs() { return objs; }, get tracks() { return tracks; }, get active() { return active; }, get game() { return game; }, play, get strs() { return strs; }, get touch() { return touch; }, get hands() { return hands; }, get poser() { return poser; }, get facer() { return facer; }, get faces() { return faces; }, get body() { return body; }, get segReady() { return !!seg; }, get segCost() { return segCost; }, strip, rotate, get trouble() { return !!trouble; }, get W() { return W; }, get H() { return H; } };
