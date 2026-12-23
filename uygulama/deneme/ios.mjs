// Sanal iPhone'da deneme: kurulu uygulama açılır, kamerasız oynanır, video çekilip fotoğraflara eklenir, el takibi dosyaları açılır.
// Sanal iPhone'da kamera yoktur, kameralı oyun burada denenemez. Çalıştırma: açık simülatörde "node uygulama/deneme/ios.mjs App.app"
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
const ID = 'com.huppio.app', SHOTS = 'ekranlar'; mkdirSync(SHOTS, { recursive: true });
const sim = (args, env) => execFileSync('xcrun', ['simctl', ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
const wait = ms => new Promise(r => setTimeout(r, ms));
sim(['install', 'booted', process.argv[2]]); sim(['privacy', 'booted', 'grant', 'photos-add', ID]);
const result = sim(['get_app_container', 'booted', ID, 'data']).trim() + '/Documents/deneme.txt';
async function run(name, script, lang = 'en') {
  rmSync(result, { force: true });
  sim(['launch', '--terminate-running-process', 'booted', ID, '-AppleLanguages', `(${lang})`], { SIMCTL_CHILD_HUPPIO_DENEME: script });
  for (let i = 0; i < 90 && !existsSync(result); i++) await wait(2000);
  sim(['io', 'booted', 'screenshot', `${SHOTS}/ios-${name}.png`]); assert.ok(existsSync(result), name + ': sonuç gelmedi');
  const text = readFileSync(result, 'utf8'); console.log(name, text); assert.doesNotMatch(text, /^HATA/); return JSON.parse(text);
}
const home = await run('ana-sayfa', `return JSON.stringify({ path: location.pathname, broken: [...document.images].filter(i => i.complete && !i.naturalWidth).length, bridge: !!window.huppioApp });`, 'tr');
assert.deepEqual(home, { path: '/tr/index.html', broken: 0, bridge: true });

const track = await run('el-takibi', `
  const V = await import('/mp/vision_bundle.js'), buf = new Uint8Array(await (await fetch('/mp/hand_landmarker.task')).arrayBuffer());
  const h = await V.HandLandmarker.createFromOptions({ wasmLoaderPath: '/mp/vision_wasm_internal.js', wasmBinaryPath: '/mp/vision_wasm_internal.wasm' }, { baseOptions: { modelAssetBuffer: buf, delegate: 'CPU' }, runningMode: 'IMAGE', numHands: 2 });
  const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').fillRect(0, 0, 256, 256); return JSON.stringify({ hands: h.detect(c).landmarks.length, camera: !!navigator.mediaDevices?.getUserMedia });`);
assert.deepEqual(track, { hands: 0, camera: true });
// Küçük bir video doğrudan köprüden geçirilip Fotoğraflar'a yazılır.
const saved = await run('fotograflara-kaydet', `
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 320; let n = 0; const iv = setInterval(() => { x.fillStyle = 'hsl(' + (n += 9) + ' 90% 50%)'; x.fillRect(0, 0, 320, 320); }, 33);
  const m = new MediaRecorder(c.captureStream(30), { mimeType: 'video/mp4' }), parts = []; m.ondataavailable = e => parts.push(e.data); const end = new Promise(r => m.onstop = r); m.start(1000); await new Promise(r => setTimeout(r, 2500)); m.stop(); await end; clearInterval(iv);
  const file = new File(parts, 'deneme.mp4', { type: 'video/mp4' }); await window.huppioApp.save(file); return JSON.stringify({ size: file.size });`);
assert.ok(saved.size > 1000);
// Oyun sayfası bir çerçevede açılır, böylece deneme betiği sayfa değişince kesilmez.
const inGame = body => `
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99'; f.src = '/tr/oyun/balon-patlat/index.html'; document.body.append(f); await new Promise(r => f.onload = r);
  const w = f.contentWindow, d = f.contentDocument, $ = id => d.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (t, ok) => { for (let i = 0; i < 240; i++) { if (ok()) return; await wait(250); } throw new Error(t + ' olmadı: ' + $('msg').textContent + ' ' + $('smsg').textContent); };
  w.huppioApp = window.huppioApp; await wait(500); ${body}`;
// GECICI teşhis: oyundaki kayıt neden durmuyor?
const probe = sound => inGame(`
  const MR = w.MediaRecorder, log = [], t0 = performance.now(), say = (...a) => log.push(Math.round(performance.now() - t0) + ' ' + a.join(' ')); let mr;
  w.MediaRecorder = class extends MR { static isTypeSupported(t) { return MR.isTypeSupported(t); } constructor(s, o) { super(${sound} ? s : new w.MediaStream(s.getVideoTracks()), o); mr = this; const v = s.getVideoTracks()[0], a = s.getAudioTracks()[0]; say('kur', o.mimeType, JSON.stringify(v.getSettings()), a ? 'ses ' + a.readyState + a.muted : 'sessiz'); for (const e of ['start', 'dataavailable', 'stop', 'error', 'pause']) this.addEventListener(e, q => say(e, q.data?.size ?? q.error ?? '')); } };
  $('go2').click(); await until('oyun', () => !$('cam').hidden); await wait(1500); const b = d.querySelector('#modes button'); if (b?.offsetParent) b.click(); await wait(3000);
  say('tuval', $('out')?.width, $('out')?.height, 'boyut', w.__app.W, w.__app.H); let n = 0; const count = () => { n++; w.requestAnimationFrame(count); }; count();
  $('rec').click(); await wait(5000); say('kare', n, 'durum', mr?.state, 'düğme', $('rec').disabled, $('rec').className); $('rec').click(); say('dur', mr?.state);
  for (let i = 0; i < 180 && $('done').hidden; i++) await wait(500); say('son', $('done').hidden, mr?.state, n); return JSON.stringify(log);`);
for (const sound of [false, true]) try { await run('teshis-' + (sound ? 'sesli' : 'sessiz'), probe(sound)); } catch (e) { console.log('teshis', e.message); }
const game = await run('kamerasiz-oyun', inGame(`
  $('go2').click(); await until('oyun', () => !$('cam').hidden); await wait(1500); const b = d.querySelector('#modes button'); if (b?.offsetParent) b.click(); await wait(4000);
  const seen = { touch: !!w.__app.touch, W: w.__app.W }; $('rec').click(); await wait(5000); $('rec').click(); await until('kayıt', () => !$('done').hidden);
  $('save').click(); await until('kaydetme', () => $('smsg').textContent); seen.said = $('smsg').textContent; $('again').click(); await wait(2000); return JSON.stringify(seen);`));
assert.equal(game.touch, true); assert.ok(game.W > 0); assert.equal(game.said, 'Video indirildi.');
console.log('iOS denemesi geçti');
