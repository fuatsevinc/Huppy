// Projektörle oynama ekranı: kamerayı açar, yansıyan görüntüyü bulur, eli ya da ayağı oyuna dokunuş olarak verir.
// Oyun "Kamerasız oyna" yolundan açılır ve buradan yalnızca fare olayı alır, bu yüzden bütün oyunlar aynı biçimde çalışır.
// Kamera görüntüsü yalnızca bu sayfada, bellekte işlenir.
import { homography, project, convex, findScreen, limbs, Limb } from '../engine/projektor.js';
import { loadBody } from '../engine/vision.js';
import { GAMES } from '../engine/games.js';

const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const video = document.createElement('video'); video.playsInline = video.muted = true;
const cam = $('cam'), stage = $('stage'), rings = [...$('eller').children], UNIT = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
let stream = null, poser = null, quad = null, map = null, floor = false, on = false, busy = false, size = '', turn = 0;
const hands = [0, 1].map(i => ({ id: 9001 + i, limb: new Limb(), el: null, since: 0, stage: false }));

// ---- kamera
async function openCamera(id) {
  stream?.getTracks().forEach(t => t.stop());
  stream = await navigator.mediaDevices.getUserMedia({ video: { ...(id && { deviceId: { exact: id } }), width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
  const own = stream; stream.getVideoTracks()[0].addEventListener('ended', () => { if (stream === own) close('Kamera kapandı. Kablosuna bakıp yeniden dene.'); });
  video.srcObject = stream; await video.play();
  const cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'), now = stream.getVideoTracks()[0].getSettings().deviceId;
  $('secim').hidden = cams.length < 2; $('kamera').replaceChildren(...cams.map((c, i) => new Option(c.label || `Kamera ${i + 1}`, c.deviceId, false, c.deviceId === now)));
}
const why = e => e.name === 'NotFoundError' ? 'Kamera bulunamadı. Bir kamera takıp yeniden dene.' : e.name === 'NotReadableError' ? 'Kamerayı başka bir uygulama kullanıyor. Onu kapatıp yeniden dene.' : e.name === 'NotAllowedError' ? 'Kameraya izin verilmedi. Adres çubuğundan izin verip yeniden dene.' : 'Açılamadı. İnternet bağlantını kontrol edip yeniden dene.';

$('basla').onclick = async () => {
  if (busy) return; busy = true; $('basla').disabled = true; const say = t => { $('durum').textContent = t; };
  floor = document.querySelector('[name=yer]:checked').value === 'yer';
  document.documentElement.requestFullscreen?.().catch(() => {});   // görüntü ekranın tamamı olsun
  try {
    say('Kamera izni isteniyor…'); if (!navigator.mediaDevices) throw new Error('kamera yok'); await openCamera();
    say('Beden takibi iniyor…'); poser ??= await loadBody(p => say(`Beden takibi iniyor… %${Math.round(p * 100)}`));
    say(''); await calibrate();
  } catch (e) { console.error(e); close(why(e)); }
  busy = false; $('basla').disabled = false;
};

// ---- görüntüyü bulma: ekran sırayla siyah, beyaz, yarım beyaz olur ve kameranın gördüğü fark ölçülür
async function calibrate() {
  const me = ++turn; on = false; letGo(); $('ayar').hidden = false; $('kontrol').hidden = true;
  const w = 480, h = Math.round(w * video.videoHeight / video.videoWidth), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), shots = {}; c.width = w; c.height = h;
  // Kamera ışığa alışsın diye her adımda beklenir, sonra dört kare ortalanır.
  for (const [name, light, ms] of [['dark', '', 900], ['full', 'tam', 900], ['left', 'sol', 700], ['top', 'ust', 700]]) {
    $('isik').dataset.isik = light; await wait(ms); const sum = new Float32Array(w * h);
    for (let n = 0; n < 4; n++) { x.drawImage(video, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; for (let i = 0; i < sum.length; i++) sum[i] += (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 4; await wait(40); }
    if (me !== turn) return; shots[name] = sum;
  }
  $('isik').dataset.isik = ''; size = innerWidth + 'x' + innerHeight;
  const found = findScreen(shots, w, h); quad = found || quad || [{ x: .2, y: .2 }, { x: .8, y: .2 }, { x: .8, y: .8 }, { x: .2, y: .8 }];
  $('soru').textContent = found ? 'Sarı çerçeve, yansıyan görüntünün kenarlarına oturuyor mu? Oturmuyorsa köşeleri sürükle.' : 'Yansıyan görüntüyü bulamadım. Odayı karartıp yeniden dene ya da dört köşeyi elinle yerine sürükle: 1 sol üst, 2 sağ üst, 3 sağ alt, 4 sol alt.';
  $('kontrol').dataset.bulundu = found ? 'evet' : 'hayir'; $('kontrol').hidden = false; $('kare').style.setProperty('--oran', video.videoWidth / video.videoHeight); outline(); $('tamam').focus(); show(me);
}
// Kameranın gördüğü, canlı. Köşeler bunun üstünde taşınır.
function show(me) {
  if (me !== turn || $('kontrol').hidden) return; const c = $('goruntu'); if (video.videoWidth && c.width !== video.videoWidth) { c.width = video.videoWidth; c.height = video.videoHeight; }
  c.getContext('2d').drawImage(video, 0, 0, c.width, c.height); requestAnimationFrame(() => show(me));
}
function outline() {
  $('cerceve').setAttribute('points', quad.map(p => `${p.x * 100},${p.y * 100}`).join(' ')); const ok = convex(quad); $('tamam').disabled = !ok;
  for (const b of document.querySelectorAll('.kose')) { b.style.left = quad[b.dataset.kose].x * 100 + '%'; b.style.top = quad[b.dataset.kose].y * 100 + '%'; }
}
for (const b of document.querySelectorAll('.kose')) {
  const put = (x, y) => { quad = quad.map((p, i) => i === +b.dataset.kose ? { x: clamp(x, 0, 1), y: clamp(y, 0, 1) } : p); outline(); };
  b.onpointerdown = e => b.setPointerCapture(e.pointerId);
  b.onpointermove = e => { if (!b.hasPointerCapture(e.pointerId)) return; const r = $('kare').getBoundingClientRect(); put((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  b.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); const p = quad[b.dataset.kose]; put(p.x + d[0] * .004, p.y + d[1] * .004); } };
}
$('yeniden').onclick = () => calibrate(); $('vazgec').onclick = () => close();
$('kamera').onchange = async e => { try { await openCamera(e.target.value); quad = null; await calibrate(); } catch (err) { console.error(err); close(why(err)); } };
$('tamam').onclick = () => {
  turn++; map = homography(quad, UNIT); if (!map) return; $('ayar').hidden = true; on = true; size = innerWidth + 'x' + innerHeight;
  if (cam.hidden) $('go2').click(); requestAnimationFrame(track);
};
// Oyundan çıkınca ya da vazgeçince kamera kapanır.
function close(note = '') {
  turn++; on = false; letGo(); $('ayar').hidden = true; const s = stream; stream = null; s?.getTracks().forEach(t => t.stop()); video.srcObject = null; $('durum').textContent = note;
  if (!cam.hidden) $('exit').click(); if (document.fullscreenElement) document.exitFullscreen();
}
new MutationObserver(() => { if (cam.hidden && stream && on) close(); }).observe(cam, { attributes: true, attributeFilter: ['hidden'] });
// Ekranın boyu değişince yansıyan görüntü de değişir, köşeler yeniden bulunur.
let later; addEventListener('resize', () => { if (!on) return; clearTimeout(later); later = setTimeout(() => { if (on && size !== innerWidth + 'x' + innerHeight) calibrate(); }, 600); });

// ---- oynama
let last = -1, scrollAt = 0;
function track() {
  if (!on) return; requestAnimationFrame(track); if (cam.hidden || video.readyState < 2 || video.currentTime === last) return; last = video.currentTime;
  const now = performance.now(), dt = Math.min(.1, (now - scrollAt) / 1000), unit = Math.min(innerWidth, innerHeight), spots = limbs(poser.detectForVideo(video, now).landmarks[0] || [], floor), held = !!GAMES.find(g => g.id === cam.dataset.mode)?.held; scrollAt = now;
  hands.forEach((h, i) => {
    let p = spots[i] && project(map, spots[i]); if (p && !(p.x > -.02 && p.x < 1.02 && p.y > -.02 && p.y < 1.02)) p = null;
    const does = h.limb.step(p && { x: clamp(p.x, 0, .999) * innerWidth, y: clamp(p.y, 0, .999) * innerHeight }, now, unit, held), l = h.limb, ring = rings[i];
    if (!l.in) { ring.hidden = true; free(h); return; }
    const over = document.elementFromPoint(l.x, l.y), list = over?.closest('#menu,#pick,#done'), button = over?.closest('button:not(#full,#adult,#share,#save)');
    let ready = l.ready(now); const slide = list && roll(list, l.y, dt);
    if (list || button) {   // düğmelerin üstünde: halka dolunca basılır. Kapatma düğmesi yanlışlıkla basılmasın diye daha uzun ister.
      off(h); const el = slide ? null : button; if (el !== h.el) { h.el = el; h.since = now; } const need = el?.id === 'exit' ? 2500 : el?.closest('#topbar,#tools') ? 1500 : 1000; ready = el ? (now - h.since) / need : 0;
      if (ready >= 1) { h.since = now + 1500; l.lock = true; el.click(); }
    } else {
      h.el = null; for (const k of does) if (k === 'move') { send(h, 'pointermove'); h.stage = true; } else if (k === 'down') send(h, 'pointerdown'); else if (k === 'up') send(h, 'pointerup');
    }
    ring.hidden = false; ring.classList.toggle('basili', l.on && h.stage); ring.style.setProperty('--p', clamp(ready, 0, 1)); ring.style.transform = `translate(${l.x}px,${l.y}px)`;
  });
}
// Uzun oyun listesi: el listenin üst ya da alt kenarında durunca liste kayar.
function roll(list, y, dt) {
  const at = y / innerHeight, v = at > .86 ? 1 : at < .14 ? -1 : 0, was = list.scrollTop; if (!v || document.elementFromPoint(innerWidth / 2, y)?.closest('#topbar')) return false;
  list.scrollTop += v * Math.max(2, innerHeight * .7 * dt); return list.scrollTop !== was;
}
const send = (h, type) => stage.dispatchEvent(new PointerEvent(type, { pointerId: h.id, pointerType: 'mouse', clientX: h.limb.x, clientY: h.limb.y, bubbles: true, cancelable: true, isPrimary: h.id === 9001, buttons: h.limb.on ? 1 : 0 }));
function off(h) { if (h.stage) { h.stage = false; send(h, 'pointercancel'); h.limb.on = false; } }
function free(h) { off(h); h.el = null; }
function letGo() { for (const h of hands) { free(h); h.limb.reset(); } for (const r of rings) r.hidden = true; }

// Test için iç durum.
if (location.hostname === 'localhost') window.__projektor = { get poser() { return poser; }, get quad() { return quad; }, hands };
