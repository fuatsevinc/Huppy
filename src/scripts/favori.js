// Oyun sayfasındaki "Favori oyunum yap" düğmesi. Kayıt: hatirla.js
import { memory } from './hatirla.js';

const b = document.getElementById('favori'), text = b.querySelector('span'), say = document.getElementById('favori-durum'), { oyun, ekle, cikar, tamam, olmadi } = b.dataset;
function show() { const on = memory.pins().includes(oyun); b.classList.toggle('secili', on); text.textContent = on ? cikar : ekle; return on; }
b.onclick = () => { const want = !memory.pins().includes(oyun), done = memory.pin(oyun, want); show(); say.textContent = !done ? olmadi : want ? tamam : ''; };
addEventListener('pageshow', show); addEventListener('huppio-unutuldu', () => { show(); say.textContent = ''; });
