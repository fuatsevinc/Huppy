// Sponsorlar sayfasındaki "paylaşılacak video": seçilen sponsorun filmini cihazda çizer ve kaydeder. Video hiçbir yere gönderilmez.
import { Sound } from '../engine/strings.js';
import '../engine/sfx.js';
import { draw, W, H, LONG, TUNE, SOUNDS } from './sponsor-film.js';

const $ = id => document.getElementById(id), box = $('video'), T = JSON.parse(box.dataset.yazi), canvas = $('film'), x = canvas.getContext('2d', { alpha: false }), play = $('film-video'), state = $('film-durum'), bar = $('film-sure'), make = $('film-yap'), share = $('film-paylas'), save = $('film-indir');
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;   // iPad kendini Mac diye tanıtır
const say = (s, bad = false) => { state.textContent = s; state.classList.toggle('hata', bad); };
const STILL = 4;   // beklerken görünen kare
canvas.width = W; canvas.height = H;

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Resim açılmadı: ' + src)); i.src = src; }), kept = {}, image = src => kept[src] ||= load(src).catch(e => { delete kept[src]; throw e; });
const chosen = () => T.sponsors[+box.querySelector('input[name=marka-sec]:checked').value];
async function scene() {
  const s = chosen(), [logo, happy, wave, img, ...games] = await Promise.all([...[T.logo, T.happy, T.wave].map(image), s.logo ? image(s.logo) : null, ...T.games.map(image), document.fonts.load('800 60px Rubik', Object.values(T.film).join('')).catch(() => {})]);
  return { sponsor: { ...s, img }, text: T.film, site: T.site, logo, happy, wave, games: games.slice(0, T.games.length) };
}
let film = null, job = null, clip = null, turn = 0;
async function still() { const n = ++turn; clip = null; box.classList.remove('hazir'); play.pause(); if (play.src) { URL.revokeObjectURL(play.src); play.removeAttribute('src'); } say(''); make.disabled = true; try { const f = await scene(); if (n !== turn) return; film = f; draw(x, STILL, film); make.disabled = false; } catch (e) { console.warn(e); if (n === turn) { film = null; make.disabled = false; say(T.fail, true); } } }

// Kayıt gerçek zamanda sürer: tuval çizilirken çekilir. Sayfa arkaya geçerse çizim durur, bu yüzden yarım video verilmez.
let sound = null;
make.onclick = async () => {
  if (job) return; const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t));
  if (!type || !canvas.captureStream) return say(T.noRec, true);
  try { sound ||= new Sound(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { console.warn(e); }
  const awake = sound?.awake();   // iPhone sesi ancak dokunuşun içinde açar
  if (!film) await still(); if (!film) return; const mine = job = { end: null }; clip = null; box.classList.remove('hazir'); box.classList.add('cekim'); play.pause(); bar.value = 0; say(T.busy); lock(true);
  const heard = await awake, mixed = heard ? sound.mix([]) : null, stream = canvas.captureStream(30), parts = [], cues = [...SOUNDS]; draw(x, 0, film); mixed?.tracks.forEach(t => stream.addTrack(t));
  let rec; try { rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 }); } catch (e) { console.warn(e); mixed?.end(); finish(null, T.noRec); return; }
  let whole = false; rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  rec.onerror = e => { console.warn(e.error || e); mine.end(false); };
  rec.onstop = () => { mixed?.end(); stream.getTracks().forEach(t => t.stop()); finish(whole && parts.length ? new Blob(parts, { type: type.split(';')[0] }) : null, T.stopped); };
  mine.end = ok => { if (rec.state === 'inactive') return; whole = ok; rec.stop(); };
  rec.start(1000); const t0 = performance.now(), step = () => {
    if (rec.state === 'inactive') return; const t = (performance.now() - t0) / 1000; draw(x, Math.min(t, LONG), film); bar.value = Math.min(1, t / LONG);
    if (heard) try { sound.music(t < LONG - .7 ? TUNE : null); while (cues[0]?.[0] <= t) sound.fx(cues.shift()[1]); } catch (e) { console.warn(e); }   // ses bozulsa da film sürer
    if (t >= LONG + .2) mine.end(true); else requestAnimationFrame(step);
  }; step(); if (document.hidden) mine.end(false);
};
function finish(blob, wrong) {
  job = null; box.classList.remove('cekim'); lock(false); sound?.music(null); sound?.ctx.suspend().catch(() => {}); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { console.warn(e); }
  if (!blob) { if (film) draw(x, STILL, film); return say(wrong, true); }
  const mp4 = blob.type.includes('mp4'), slug = chosen().name.normalize('NFKD').toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '');
  clip = new File([blob], `huppio-${slug || 'sponsor'}.${mp4 ? 'mp4' : 'webm'}`, { type: blob.type }); if (play.src) URL.revokeObjectURL(play.src); play.src = URL.createObjectURL(clip); box.classList.add('hazir');
  const can = !!navigator.canShare?.({ files: [clip] }), photos = apple && can; share.hidden = !can; save.hidden = photos; say([T.ready, photos ? T.photosHint : '', mp4 ? '' : T.webm].filter(Boolean).join(' ')); play.play().catch(() => {}); (can ? share : save).focus({ preventScroll: true });
}
function lock(on) { make.disabled = on; box.querySelectorAll('input').forEach(i => { i.disabled = on; }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) job?.end?.(false); });
const download = () => { const a = document.createElement('a'); a.href = play.src; a.download = clip.name; a.click(); };
save.onclick = () => { download(); say(apple ? T.savedIos : T.saved); };
// iPhone'da video tek başına verilir: yanına yazı konunca biri kaybolabiliyor (WebKit hatası 251500).
share.onclick = async () => { try { await navigator.share({ files: [clip] }); } catch (e) { if (e.name === 'AbortError') return; console.warn(e); download(); say(T.shareFail, true); } };
box.querySelectorAll('input[name=marka-sec]').forEach(i => { i.onchange = still; });
// Resimler ancak bölüm yaklaşınca iner.
const near = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { near.disconnect(); still(); } }, { rootMargin: '600px' }); near.observe(box);
