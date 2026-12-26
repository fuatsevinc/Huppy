// Ana sayfadaki oyun arama ve "Bütün oyunları göster". Aranan sözcük hiçbir yere gönderilmez.
import { fold } from './fold.js';

const box = document.getElementById('ara'), main = document.getElementById('icerik'), wall = document.getElementById('hepsi'), found = document.getElementById('bulunan'), all = document.getElementById('goster');
const games = [...wall.querySelectorAll('li')].map(li => [li, fold(li.dataset.ara)]);
function search() {
  const words = fold(box.value).split(' ').filter(Boolean), on = words.length > 0; let n = 0;
  for (const [li, text] of games) { li.hidden = on && !words.every(w => text.includes(w)); n += !li.hidden; }
  main.classList.toggle('araniyor', on); found.textContent = !on ? '' : n ? found.dataset.n.replace('{n}', n) : found.dataset.yok;
}
box.addEventListener('input', search);
box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.value) { box.value = ''; search(); } });
addEventListener('pageshow', search);   // geri dönünce kutuda kalan sözcük
const open = () => { wall.classList.remove('kisa'); all.hidden = true; };
all.onclick = () => { const next = [...wall.querySelectorAll('li a')].find(a => !a.offsetParent); open(); next?.focus({ preventScroll: true }); };
if (location.hash === '#hepsi') open(); addEventListener('hashchange', () => { if (location.hash === '#hepsi') open(); });
