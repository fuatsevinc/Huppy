// Hatırlanan oyunlar: ana sayfanın başındaki "Senin oyunların" şeridi ve hatırlama kartı. Kayıt: hatirla.js
import { memory } from './hatirla.js';

const card = document.getElementById('hatirla'), row = document.getElementById('benim'), wall = document.getElementById('hepsi'), hero = document.getElementById('ilk');
const yes = card.querySelector('#evet'), forget = [card.querySelector('#unut'), document.getElementById('unut2')].filter(Boolean), say = card.querySelector('b'), note = card.querySelector('.note'), ask = say.textContent;
const first = hero && { href: hero.getAttribute('href'), name: hero.firstElementChild.textContent };
const MAX = 10;

// Kareler sayfadaki "Bütün oyunlar" bölümünden kopyalanır; yayından kalkan oyun kendiliğinden düşer.
function favourites() { return memory.top().map(id => wall.querySelector(`li[data-id="${CSS.escape(id)}"]`)).filter(Boolean).slice(0, MAX); }
function show() {
  const on = memory.on, pins = memory.pins(), mine = wall ? favourites() : [];
  if (row) {
    row.hidden = !mine.length;
    row.querySelector('ul').replaceChildren(...mine.map((li, i) => {
      const c = li.cloneNode(true); c.hidden = false; c.querySelectorAll('canvas').forEach(x => x.remove()); const img = c.querySelector('img'); img.loading = 'eager'; img.sizes = '(max-width:853px) 150px, 220px';
      if (pins.length ? pins.includes(li.dataset.id) : !i) { const tag = document.createElement('i'); tag.textContent = row.dataset.fav; c.querySelector('a').append(tag); } return c;
    }));
    // Baştaki düğme de favori oyunu açar.
    hero.setAttribute('href', mine.length ? mine[0].querySelector('a').getAttribute('href') : first.href); hero.firstElementChild.textContent = mine.length ? mine[0].querySelector('b').textContent : first.name;
  }
  if (!card.hasAttribute('data-after')) card.hidden = on && !!mine.length;
  if (on) say.textContent = card.dataset.on; note.hidden = on; yes.hidden = on; card.querySelector('#unut').hidden = !on;
}
yes.onclick = () => { if (!memory.start()) { say.textContent = card.dataset.fail; return; } show(); if (!card.hidden) card.querySelector('#unut').focus(); };
for (const b of forget) b.onclick = () => { memory.forget(); say.textContent = card.dataset.forgot; dispatchEvent(new Event('huppio-unutuldu')); show(); card.hidden = false; yes.focus({ preventScroll: true }); card.scrollIntoView({ block: 'nearest' }); };
addEventListener('huppio-oynandi', () => { say.textContent = ask; show(); card.hidden = false; });
addEventListener('pageshow', e => { if (e.persisted) show(); });   // geri tuşuyla dönünce yeni oynananlar görünsün
show();
