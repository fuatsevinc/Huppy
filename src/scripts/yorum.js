// Oyun sayfasındaki üç yüz ve yorumlar. Cihaza bir şey yazılmaz. Karşılığı: functions/api/yorum.js. Gizlilik metni: src/i18n/yorumlar.js
import { counts } from './sayac.js';
import { clean, fault } from '../data/yorum.js';
import { fill } from '../i18n/oyun.js';

const box = document.getElementById('yorumlar'), $ = id => document.getElementById(id), { oyun, dil } = box.dataset, say = JSON.parse(box.dataset.soz);
const live = counts(location.hostname), DEMO = ' (Deneme sürümü: kaydedilmedi.)';
// Dönen: '' tamam, değilse hatanın adı. Geliştirme sırasında istek gönderilmez.
let demo = '';
async function post(data) {
  if (!live) { demo = DEMO; return ''; }
  try { const r = await fetch('/api/yorum', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }), d = await r.json(); demo = d.deneme ? DEMO : ''; return r.ok ? '' : say[d.hata] ? d.hata : 'fail'; } catch { return 'fail'; }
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
form.onsubmit = async e => {
  e.preventDefault(); const metin = clean($('yorum-metin').value), wrong = fault(metin), send = form.querySelector('.btn'); if (wrong) { tell(state, say[wrong], true); $('yorum-metin').focus(); return; }
  send.disabled = true; const bad = await post({ tur: 'yorum', oyun, dil, metin }); send.disabled = false; tell(state, bad ? say[bad] : say.sent + demo, !!bad);
  if (!bad) { $('yorum-metin').value = ''; show(null); open.focus(); }   // hata olursa yazı kutuda kalır
};

// Yorumlar ancak bölüme yaklaşılınca istenir.
const when = new Intl.DateTimeFormat(dil, { dateStyle: 'long', timeZone: 'UTC' });
function item({ id, gun, metin }) {
  const li = $('yorum-kalip').content.cloneNode(true).firstElementChild, why = li.querySelector('.sikayet'), flag = li.querySelector('.bildir'), time = li.querySelector('time');
  li.querySelector('.metin').textContent = metin; time.dateTime = gun; time.textContent = when.format(new Date(gun));
  flag.onclick = () => { why.hidden = !why.hidden; flag.setAttribute('aria-expanded', !why.hidden); };
  for (const b of why.querySelectorAll('button')) b.onclick = async () => { const bad = await post({ tur: 'sikayet', id, neden: b.value }); if (!bad) { li.remove(); count(); } tell(state, bad ? say.fail : say.reported + demo, !!bad); };
  return li;
}
const count = () => { const n = $('yorum-liste').children.length; $('yorum-liste').hidden = !n; $('yorum-bos').hidden = !!n; };
async function load() { try { const r = await fetch(`/api/yorum?oyun=${oyun}&dil=${dil}`); if (!r.ok) return; $('yorum-liste').replaceChildren(...(await r.json()).yorumlar.map(item)); count(); } catch { /* yorumlar gelmedi, sayfa aynı çalışır */ } }
if (live) { const near = new IntersectionObserver(seen => { if (seen.some(s => s.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '600px' }); near.observe(box); }
