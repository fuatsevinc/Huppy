// Oyuncu kartı sayfası. Kayıt ve kurallar: oyuncu.js. Ad ekrana yalnızca textContent ile yazılır.
import { players, need, levelOf, badges, clean, MAX } from './oyuncu.js';
import { leave, seats } from './rekor.js';
import { fill } from '../i18n/oyun.js';
const $ = id => document.getElementById(id), T = $('icerik').dataset, faces = JSON.parse($('kartim').dataset.yuz), form = $('ac'), go = form.querySelector('.btn'); let editing = null;
const nf = new Intl.NumberFormat(document.documentElement.lang), rows = [...document.querySelectorAll('#hedefler li')], medals = [...document.querySelectorAll('#rozetler li')];
const bar = (el, f) => { el.querySelector('.bar i').style.width = `${Math.round(Math.min(1, f) * 100)}%`; };

function show() {
  const c = players.mine, all = players.list; $('kart').hidden = !c; $('oyuncular').hidden = !c; $('rozetler').hidden = !c; $('emin').hidden = true; if (!c) open(null);
  const now = players.card;
  if (c) {
    const n = levelOf(c.puan), from = need(n), to = need(n + 1); $('yuz').src = faces[c.yuz]; $('adi').textContent = c.ad; $('seviye').textContent = fill(T.seviye, { n }); $('kalan').textContent = fill(T.daha, { n: n + 1, p: nf.format(to - c.puan) }); bar($('kart'), (c.puan - from) / (to - from));
    $('puan').textContent = nf.format(c.puan); $('yildiz').textContent = nf.format(Object.values(c.yildiz).reduce((a, b) => a + b, 0)); $('gecilen').textContent = nf.format(Object.values(c.bolum).reduce((a, b) => a + b, 0));
    document.querySelector('.list').replaceChildren(...all.map(o => { const b = document.createElement('button'), i = document.createElement('img'); b.type = 'button'; i.src = faces[o.yuz]; i.alt = ''; b.append(i, o.ad); b.setAttribute('aria-pressed', o.id === c.id); b.onclick = () => { players.choose(o.id); close(); changed(); }; return b; }));
    $('ekle').hidden = all.length >= MAX; $('dolu').hidden = all.length < MAX;
    for (const b of badges(c)) { const li = medals.find(m => m.dataset.id === b.id); li.classList.toggle('tamam', b.done); li.querySelector('small').textContent = b.done ? '✓' : `${b.now} / ${b.goal}`; }
  }
  // Önce başlanmış ama bitmemiş oyunlar, en çok ilerleyen başta; sonra hiç oynanmayanlar, en sonda bitenler.
  const done = li => now.bolum[li.dataset.key] || 0, rank = li => done(li) >= 10 ? -1 : done(li);
  rows.slice().sort((a, b) => rank(b) - rank(a)).forEach((li, i) => { const n = done(li), goals = li.dataset.puan.split(' '); li.hidden = i > 5; li.querySelector('small').textContent = n >= 10 ? T.tamam : fill(T.hedef, { n: n + 1, p: goals[n] }); bar(li, n / 10); li.parentNode.append(li); });
}
const changed = () => { show(); dispatchEvent(new Event('huppio-kart')); };
function open(c) { editing = c; form.hidden = false; $('ad').value = c?.ad || ''; form.querySelector(`[value="${c?.yuz || Object.keys(faces)[0]}"]`).checked = true; go.textContent = c ? go.dataset.duzenle : go.dataset.yeni; $('vazgec').hidden = !players.mine; }
function close() { form.hidden = true; $('durum').textContent = ''; }
form.onsubmit = e => {
  e.preventDefault(); const ad = clean($('ad').value), yuz = form.elements.yuz.value; if (!ad) { $('ad').value = ''; $('ad').reportValidity(); return; }
  if (!(editing ? players.edit(editing.id, ad, yuz) : players.create(ad, yuz))) { $('durum').textContent = $('durum').dataset.olmadi; return; }
  close(); changed(); $('kart').scrollIntoView({ block: 'nearest' });
};
$('vazgec').onclick = close; $('duzenle').onclick = () => { open(players.mine); $('ad').focus(); }; $('ekle').onclick = () => { open(null); $('ad').focus(); };
$('sil').onclick = () => { $('eminyazi').textContent = fill(T.sil, { name: players.mine.ad }); $('emin').hidden = false; $('hayir').focus(); };
$('hayir').onclick = () => { $('emin').hidden = true; $('sil').focus(); }; $('evetsil').onclick = () => { const { id } = players.mine; players.remove(id); leave(id).catch(() => seats.drop(id));   // rekor tablosundaki puanları da gider
  close(); changed(); };
addEventListener('pageshow', e => { if (e.persisted) show(); });
form.hidden = true; show();
