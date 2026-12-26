// Sponsor başvuru formu. Boş ve yanlış alanları tarayıcı kendi diliyle söyler. Karşılığı: functions/api/sponsor.js
import { counts } from './sayac.js';
import { address } from '../data/sponsor.js';

const area = document.getElementById('basvuru-alan'), form = document.getElementById('basvuru-form'), state = document.getElementById('basvuru-durum'), button = form.querySelector('.btn'), { dil, sent, fail, full, badsite } = form.dataset, site = form.elements.site;
site.oninput = () => site.setCustomValidity('');
button.onclick = () => site.setCustomValidity(site.value.trim() && !address(site.value.trim()) ? badsite : '');
form.onsubmit = async e => {
  e.preventDefault(); button.disabled = true; state.textContent = ''; let demo = !counts(location.hostname), wrong = '';
  const data = Object.fromEntries(new FormData(form));   // seçilen alan iletinin ilk satırına yazılır
  if (!demo) try { const r = await fetch('/api/sponsor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, metin: [area?.value, data.metin].filter(Boolean).join('\n'), dil }) }), d = await r.json(); demo = d.deneme; wrong = r.ok ? '' : d.hata === 'dolu' ? full : fail; } catch { wrong = fail; }
  button.disabled = false; state.classList.toggle('hata', !!wrong); state.textContent = wrong || sent + (demo ? ' (Deneme sürümü: kaydedilmedi.)' : '');
  if (!wrong) form.reset();   // hata olursa yazılanlar kutularda kalır
};
