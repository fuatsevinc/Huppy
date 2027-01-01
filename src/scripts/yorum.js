// Oyun sayfasındaki üç yüz ve yorumlar. Cihaza bir şey yazılmaz. Karşılığı: functions/api/yorum.js. Gizlilik metni: src/i18n/yorumlar.js
import { counts } from './sayac.js';
import { clean, fault } from '../data/yorum.js';
import { fill } from '../i18n/oyun.js';

const box = document.getElementById('yorumlar'), $ = id => document.getElementById(id), { oyun, dil } = box.dataset, say = JSON.parse(box.dataset.soz);
const live = counts(location.hostname), DEMO = ' (Deneme sürümü: kaydedilmedi.)';
// Dönen: '' tamam, değilse hatanın adı. Geliştirme sırasında istek gönderilmez.
let demo = '';
async function post(data, file) {
  if (!live) { demo = DEMO; return ''; }
  const form = file && new FormData(); if (form) { form.set('veri', JSON.stringify(data)); form.set('resim', file.resim, 'resim.jpg'); if (file.video) form.set('video', file.video, 'video'); }
  try { const r = await fetch('/api/yorum', { method: 'POST', ...(form ? { body: form } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) }), d = await r.json(); demo = d.deneme ? DEMO : ''; return r.ok ? '' : say[d.hata] ? d.hata : 'fail'; } catch { return 'fail'; }
}
const tell = (el, text, bad = false) => { el.textContent = text; el.classList.toggle('hata', bad); };

const faces = [...box.querySelectorAll('[data-tepki]')];
for (const b of faces) b.onclick = async () => {
  faces.forEach(f => { f.disabled = true; f.setAttribute('aria-pressed', f === b); });
  const bad = await post({ tur: 'tepki', oyun, tepki: b.dataset.tepki }); tell($('yuz-durum'), bad ? say.fail : say.thanks + demo, !!bad);
  if (bad) faces.forEach(f => { f.disabled = false; f.setAttribute('aria-pressed', false); });
};

// Yazma: önce büyüklere sorulan çarpma (video paylaşmadaki gibi), sonra metin.
let sum = null, grown = false; const open = $('yorum-ac'), gate = $('yorum-kapi'), form = $('yorum-form'), state = $('yorum-durum');
const show = which => { open.hidden = !!which; gate.hidden = which !== gate; form.hidden = which !== form; };
open.onclick = () => {
  tell(state, ''); if (grown) { show(form); $('yorum-metin').focus(); return; }
  const n = () => 6 + (Math.random() * 4 | 0); sum ||= { a: n(), b: n() }; $('yorum-islem').textContent = `${sum.a} × ${sum.b} = ?`; $('yorum-sonuc').value = ''; show(gate); $('yorum-sonuc').focus();
};
for (const b of box.querySelectorAll('[data-vazgec]')) b.onclick = () => { tell(state, ''); show(null); open.focus(); };
gate.onsubmit = e => {
  e.preventDefault(); const said = $('yorum-sonuc').value.trim();
  if (+said === sum.a * sum.b) { grown = true; tell(state, ''); show(form); $('yorum-metin').focus(); return; }
  tell(state, fill(say.adultNo, { n: said, ...sum }), true); $('yorum-sonuc').value = ''; $('yorum-sonuc').focus();
};
// Resim ya da video: seçilince cihazda hazırlanır, gönderilecek hali gösterilir.
let media = null, turn = 0; const pick = $('yorum-dosya'), seen = $('yorum-on'), look = $('yorum-onizle'), info = $('yorum-dosya-durum'), sure = $('yorum-soz'), bar = $('yorum-sure');
const links = []; const link = b => { const u = URL.createObjectURL(b); links.push(u); return u; };
function forget() { turn++; media = null; pick.value = ''; look.replaceChildren(); seen.hidden = bar.hidden = true; sure.checked = sure.required = false; tell(info, ''); pick.disabled = form.querySelector('.btn').disabled = false; links.splice(0).forEach(u => URL.revokeObjectURL(u)); }
$('yorum-dosya-sil').onclick = () => { forget(); pick.focus(); };
pick.onchange = async () => {
  const file = pick.files[0]; if (!file) return; forget(); const mine = turn, send = form.querySelector('.btn'); pick.disabled = send.disabled = true; bar.hidden = false; bar.value = 0; tell(info, say.media.busy); tell(state, '');
  try {
    const { prepare } = await import('./yorum-medya.js'), got = await prepare(file, p => { if (mine === turn) bar.value = p; }); if (mine !== turn) return;
    media = got; const el = document.createElement(got.video ? 'video' : 'img'); if (got.video) { el.controls = el.playsInline = true; el.poster = link(got.resim); } else el.alt = say.media.alt; el.src = link(got.video || got.resim); look.replaceChildren(el); seen.hidden = false; sure.required = true;
    tell(info, [say.media.ready, got.yuz ? say.media.covered : '', got.kisaldi ? say.media.cut : ''].filter(Boolean).join(' '));
  } catch (e) { console.warn(e); if (mine !== turn) return; forget(); tell(info, say.media[e.why] || say.media.bad, true); }
  finally { if (mine === turn || !media) { pick.disabled = send.disabled = false; bar.hidden = true; } }
};
form.onsubmit = async e => {
  e.preventDefault(); const metin = clean($('yorum-metin').value), wrong = fault(metin), send = form.querySelector('.btn'); if (wrong) { tell(state, say[wrong], true); $('yorum-metin').focus(); return; }
  send.disabled = true; const bad = await post({ tur: 'yorum', oyun, dil, metin }, media); send.disabled = false; tell(state, bad ? say[bad] : say.sent + demo, !!bad);
  if (!bad) { $('yorum-metin').value = ''; forget(); show(null); open.focus(); }   // hata olursa yazı kutuda kalır
};

// Yorumlar ancak bölüme yaklaşılınca istenir.
const when = new Intl.DateTimeFormat(dil, { dateStyle: 'long', timeZone: 'UTC' });
function item({ id, gun, metin, medya }) {
  const li = $('yorum-kalip').content.cloneNode(true).firstElementChild, why = li.querySelector('.sikayet'), flag = li.querySelector('.bildir'), time = li.querySelector('time');
  li.querySelector('.metin').textContent = metin; time.dateTime = gun; time.textContent = when.format(new Date(gun));
  if (medya) { const src = `/api/medya?id=${id}`, el = document.createElement(medya === 'video' ? 'video' : 'img'); if (medya === 'video') { el.controls = el.playsInline = true; el.preload = 'none'; el.poster = src; el.src = src + '&video'; el.setAttribute('aria-label', say.media.alt); } else { el.loading = 'lazy'; el.alt = say.media.alt; el.src = src; } el.className = 'ek'; li.querySelector('.metin').after(el); }
  flag.onclick = () => { why.hidden = !why.hidden; flag.setAttribute('aria-expanded', !why.hidden); };
  for (const b of why.querySelectorAll('button')) b.onclick = async () => { const bad = await post({ tur: 'sikayet', id, neden: b.value }); if (!bad) { li.remove(); count(); } tell(state, bad ? say.fail : say.reported + demo, !!bad); };
  return li;
}
const count = () => { const n = $('yorum-liste').children.length; $('yorum-liste').hidden = !n; $('yorum-bos').hidden = !!n; };
async function load() { try { const r = await fetch(`/api/yorum?oyun=${oyun}&dil=${dil}`); if (!r.ok) return; $('yorum-liste').replaceChildren(...(await r.json()).yorumlar.map(item)); count(); } catch { /* yorumlar gelmedi, sayfa aynı çalışır */ } }
if (live) { const near = new IntersectionObserver(seen => { if (seen.some(s => s.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '600px' }); near.observe(box); }
