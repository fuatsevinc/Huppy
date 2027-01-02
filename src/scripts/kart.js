// Oyuncu kartı sayfası. Kayıt ve kurallar: oyuncu.js. Ad ekrana yalnızca textContent ile yazılır.
import { players, need, levelOf, badges, clean, purse, MAX, OWN } from './oyuncu.js';
import { drop, keep, portrait } from './robotum.js';
import { missing, read, valid, write, itemId, price, level, setLevel, starter, animal, ANIMALS, EYES, LIGHT, TEN, WHO, WORN } from '../data/kostum.js';
import { leave, seats } from './rekor.js';
import { fill } from '../i18n/oyun.js';
const $ = id => document.getElementById(id), T = $('icerik').dataset, faces = JSON.parse($('kartim').dataset.yuz), form = $('ac'), go = form.querySelector('.btn'); let editing = null;
const nf = new Intl.NumberFormat(document.documentElement.lang), rows = [...document.querySelectorAll('#hedefler li')], medals = [...document.querySelectorAll('#rozetler li')];
const bar = (el, f) => { el.querySelector('.bar i').style.width = `${Math.round(Math.min(1, f) * 100)}%`; };

function show() {
  const c = players.mine, all = players.list; $('kart').hidden = !c; $('oyuncular').hidden = !c; $('rozetler').hidden = !c; $('emin').hidden = true; if (!c) open(null);
  const now = players.card; shop(c);
  if (c) {
    const n = levelOf(c.puan), from = need(n), to = need(n + 1); portrait($('yuz'), c, faces); $('adi').textContent = c.ad; $('seviye').textContent = fill(T.seviye, { n }); $('kalan').textContent = fill(T.daha, { n: n + 1, p: nf.format(to - c.puan) }); bar($('kart'), (c.puan - from) / (to - from));
    $('puan').textContent = nf.format(c.puan); $('yildiz').textContent = nf.format(Object.values(c.yildiz).reduce((a, b) => a + b, 0)); $('gecilen').textContent = nf.format(Object.values(c.bolum).reduce((a, b) => a + b, 0));
    document.querySelector('.list').replaceChildren(...all.map(o => { const b = document.createElement('button'), i = document.createElement('img'); b.type = 'button'; portrait(i, o, faces); i.alt = ''; b.append(i, o.ad); b.setAttribute('aria-pressed', o.id === c.id); b.onclick = () => { players.choose(o.id); close(); shut(); changed(); }; return b; }));
    $('ekle').hidden = all.length >= MAX; $('dolu').hidden = all.length < MAX;
    for (const b of badges(c)) { const li = medals.find(m => m.dataset.id === b.id); li.classList.toggle('tamam', b.done); li.querySelector('small').textContent = b.done ? '✓' : `${b.now} / ${b.goal}`; }
  }
  // Önce başlanmış ama bitmemiş oyunlar, en çok ilerleyen başta; sonra hiç oynanmayanlar, en sonda bitenler.
  const done = li => now.bolum[li.dataset.key] || 0, rank = li => done(li) >= 10 ? -1 : done(li);
  rows.slice().sort((a, b) => rank(b) - rank(a)).forEach((li, i) => { const n = done(li), goals = li.dataset.puan.split(' '); li.hidden = i > 5; li.querySelector('small').textContent = n >= 10 ? T.tamam : fill(T.hedef, { n: n + 1, p: goals[n] }); bar(li, n / 10); li.parentNode.append(li); });
}
// Kıyafet mağazası: hazır kostümler fiyatı ve kilidiyle kartın hemen altında durur. Dokununca tasarım ekranı o kostümle açılır.
const C = $('karakterler'), M = $('magaza'), goods = [...M.querySelectorAll('[data-kostum]')].map(b => ({ b, set: JSON.parse(b.dataset.kostum) }));
function shop(c) {
  const who = c?.robot ? read(c.robot).karakter : 0; for (const b of C.querySelectorAll('button')) b.setAttribute('aria-pressed', !!c && +b.dataset.karakter === who);
  $('cuzdan').hidden = !c; if (c) $('cuzdan').textContent = fill(M.dataset.puan, { n: nf.format(purse(c)) }); const lv = c ? levelOf(c.puan) : 1, worn = c?.robot ? read(c.robot) : null;
  for (const { b, set } of goods) { const { cost, level: at } = missing(set, c?.dolap || []), on = !!worn && WORN.every(k => worn[k] === set[k]), shut = cost > 0 && at > lv; b.classList.toggle('kilitli', shut); b.classList.toggle('alinir', !!c && cost > 0 && !shut && cost <= purse(c)); b.classList.toggle('giyili', on); b.querySelector('small').textContent = on ? M.dataset.giyili : cost ? `★ ${nf.format(cost)}` : '✓'; b.querySelector('i').textContent = shut ? fill(T.seviye, { n: at }) : ''; }
}
M.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (!players.mine) { open(null); $('ad').focus(); return; } tab = 'hazir'; design(b.dataset.kostum ? dressUp(JSON.parse(b.dataset.kostum), read(players.mine.robot)) : null); });
C.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (!players.mine) { open(null); $('ad').focus(); return; } tab = 'karakter'; design(become(+b.dataset.karakter, read(players.mine.robot))); });
const changed = () => { show(); dispatchEvent(new Event('huppio-kart')); };
function open(c) { editing = c; shut(); form.hidden = false; $('kendi').hidden = !c?.robot; if (c?.robot) portrait($('kendi').lastElementChild, { ...c, yuz: OWN }, faces); $('ad').value = c?.ad || ''; form.querySelector(`[value="${c?.yuz || Object.keys(faces)[0]}"]`).checked = true; go.textContent = c ? go.dataset.duzenle : go.dataset.yeni; $('vazgec').hidden = !players.mine; }
function close() { form.hidden = true; $('durum').textContent = ''; }
form.onsubmit = e => {
  e.preventDefault(); const ad = clean($('ad').value), yuz = form.elements.yuz.value; if (!ad) { $('ad').value = ''; $('ad').reportValidity(); return; }
  if (!(editing ? players.edit(editing.id, ad, yuz) : players.create(ad, yuz))) { $('durum').textContent = $('durum').dataset.olmadi; return; }
  close(); changed(); $('kart').scrollIntoView({ block: 'nearest' });
};
$('vazgec').onclick = close; $('duzenle').onclick = () => { open(players.mine); $('ad').focus(); }; $('ekle').onclick = () => { open(null); $('ad').focus(); };
$('sil').onclick = () => { $('eminyazi').textContent = fill(T.sil, { name: players.mine.ad }); $('emin').hidden = false; $('hayir').focus(); };
$('hayir').onclick = () => { $('emin').hidden = true; $('sil').focus(); }; $('evetsil').onclick = () => { const { id } = players.mine; players.remove(id); drop(id); leave(id).catch(() => seats.drop(id));   // rekor tablosundaki puanları da gider
  close(); changed(); };

// ---- robot tasarımı. Üç boyutlu parça (engine/atolye3d.js) yalnızca bu ekran açılınca iner.
const A = $('atolye'), D = A.dataset, all = q => [...A.querySelectorAll(q)], tell = t => { $('atolye-durum').textContent = t; }; let bench = null, look = null, tab = 'karakter', busy = false, drawn = null;
// Hazır kostüm karakteri ve göz rengini değiştirmez; yeni karakter giydiği kıyafeti korur.
function dressUp(set, was) { return was.karakter ? { ...was, ...set, isik: was.isik } : { ...was, ...set }; }
function become(i, was) { return i === was.karakter ? was : i ? { ...was, ...starter(i) } : { ...was, karakter: 0, ten: 0, sac: 0, renk: 0, govde: 0, isik: 0 }; }
const lookOf = b => b.dataset.karakter ? become(+b.dataset.karakter, look) : b.dataset.hazir ? dressUp(JSON.parse(b.dataset.hazir), look) : { ...look, [b.dataset.parca]: +b.dataset.no }, same = (a, b) => Object.keys(a).every(k => a[k] === b[k]);
function shelf() {
  const c = players.mine, owned = c.dolap, buy = missing(look, owned), left = purse(c), lack = buy.cost - left, mine = levelOf(c.puan), shut = buy.level > mine; paints(); $('kese').textContent = fill(D.puan, { n: nf.format(left) });
  for (const b of all('[data-raf] button')) { b.setAttribute('aria-pressed', same(lookOf(b), look)); const s = b.querySelector('small'); if (!s) continue; const cost = b.dataset.hazir ? missing(lookOf(b), owned).cost : owned.includes(itemId(b.dataset.parca, +b.dataset.no)) ? 0 : price(b.dataset.parca, +b.dataset.no); s.textContent = cost ? `★ ${nf.format(cost)}` : '✓'; b.classList.toggle('kilitli', cost > 0 && (b.dataset.hazir ? setLevel(lookOf(b)) : level(b.dataset.parca, +b.dataset.no)) > mine); }
  for (const h of all('[data-seviye]')) h.classList.toggle('kilitli', +h.dataset.seviye > mine);
  for (const b of all('[data-sekme]')) b.setAttribute('aria-pressed', b.dataset.sekme === tab); for (const r of all('[data-raf]')) r.hidden = r.dataset.raf !== tab; const go = $('giydir'); go.disabled = busy || shut || lack > 0; go.textContent = shut ? fill(D.kilit, { n: buy.level }) : lack > 0 ? fill(D.az, { n: nf.format(lack) }) : buy.cost ? fill(D.al, { n: nf.format(buy.cost) }) : D.kaydet;
}
// Renk sıraları seçilen karaktere uyar: insanda ten, saç, tişört; hayvanda tüy; robotta gövde ve ışıklar.
function paints() {
  const kind = !look.karakter ? 'robot' : animal(look) ? 'hayvan' : 'insan', fur = ANIMALS[WHO[look.karakter]];
  for (const g of all('.boya [role=group]')) { const p = g.querySelector('button').dataset.parca, name = g.dataset[kind]; g.hidden = !name || kind === 'hayvan' && (p === 'sac' || p === 'govde'); if (g.hidden) continue; g.setAttribute('aria-label', name); g.querySelector('h3').textContent = name; const list = p === 'ten' ? fur || TEN : p === 'isik' ? kind === 'robot' ? LIGHT : EYES : null; for (const b of g.querySelectorAll('button')) { const i = +b.dataset.no; b.setAttribute('aria-label', `${name} ${i + 1}`); if (!list) continue; b.hidden = i >= list.length; if (!b.hidden) b.style.setProperty('--c', list[i]); } }
}
// Küçük resimler sırayla çizilir ki düğmeler takılmasın.
async function icons() { const turn = drawn = {}; for (const b of all(`[data-raf="${tab}"] button`)) { const c = b.querySelector('canvas'); const { karakter = 0, ten = 0, sac = 0 } = look, who = { karakter, ten, sac }, key = `${karakter}-${ten}-${sac}`; if (!c || c.dataset.ok === key) continue; await new Promise(requestAnimationFrame); if (turn !== drawn || !bench) return; bench.icons.draw(c, write(b.dataset.hazir ? { ...JSON.parse(b.dataset.hazir), ...who, ...(karakter && { isik: 0 }) } : { ...who, [b.dataset.parca]: +b.dataset.no }), b.dataset.parca || 'hazir'); c.dataset.ok = key; } }
async function design(start) {
  close(); $('hazirim').textContent = ''; tell(''); look = start || read(players.mine.robot); M.hidden = C.hidden = true; A.hidden = false; A.style.setProperty('--ust', `${document.querySelector('header').offsetHeight}px`); shelf(); A.scrollIntoView({ block: 'start' });
  try { const m = await import('../engine/atolye3d.js'); if (A.hidden) return; bench ||= { bake: m.bake, view: new m.Atolye(A.querySelector('canvas')), icons: new m.Icons() }; bench.view.show(write(look), tab === 'sirt'); bench.view.start(); icons(); } catch (e) { console.error(e); tell(D.yok); }
}
function shut() { if (A.hidden) return; A.hidden = true; M.hidden = C.hidden = false; drawn = null; bench?.view.stop(); }
A.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return; if (b.dataset.sekme) tab = b.dataset.sekme; else if (b.dataset.hazir || b.dataset.parca || b.dataset.karakter) look = lookOf(b); else return; tell(''); shelf(); bench?.view.show(write(look), tab === 'sirt'); if (b.dataset.sekme) icons(); });
$('tasarla').onclick = () => design(); $('kapat').onclick = () => { shut(); $('tasarla').focus(); };
$('giydir').onclick = async () => {
  const { id } = players.mine, code = valid(write(look)); busy = true; shelf(); let shots = null; if (code && bench) try { shots = await bench.bake(code); } catch (e) { console.error(e); }   // resim çıkmazsa üç boyutlu oyunlarda yine kendi robotu görünür
  busy = false; if (!players.dress(id, code)) { tell(D.olmadi); shelf(); return; } if (shots) await keep(id, code, shots); else await drop(id); shut(); changed(); $('hazirim').textContent = D.oldu; $('kart').scrollIntoView({ block: 'nearest' }); $('tasarla').focus();
};
addEventListener('pageshow', e => { if (e.persisted) show(); });
form.hidden = true; show(); if (location.hash === '#magaza') M.scrollIntoView({ block: 'start' });
