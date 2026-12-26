// Yorum onay sayfasının görünümü. Tarayıcıda kod çalıştırmaz. Kullanan: functions/istatistik/yorumlar.js
import { date, esc, shell } from './istatistik.js';

const WHY = { kisisel: 'Kişisel bilgi var', kirici: 'Kırıcı ya da çocuklara uygun değil', yasadisi: 'Yasalara aykırı', benim: 'Yazan kişi silinmesini istiyor', baska: 'Başka bir sebep' };
const names = new Intl.DisplayNames('tr', { type: 'language' });
const button = (r, is, text, cls = '') => `<form method="post"><input type="hidden" name="id" value="${r.id}"><button name="is" value="${is}"${cls && ` class="${cls}"`}>${text}</button></form>`;
const card = (r, known, acts) => `<li><p class="note">${known[r.oyun] ? `<a href="/${esc(r.dil)}/oyun/${esc(known[r.oyun].slug)}/">${esc(known[r.oyun].name)}</a>` : esc(r.oyun)} · ${esc(names.of(r.dil))} · ${date(r.gun)}</p><p class="said" lang="${esc(r.dil)}">${esc(r.metin)}</p>${r.sikayet ? `<p class="flag">Şikâyet: ${esc(WHY[r.neden] || r.neden)}${r.sikayet > 1 ? ` (${r.sikayet} kez)` : ''}. ${r.durum === 'gizli' ? 'Sen bakana kadar sitede görünmüyor.' : 'Daha önce baktığın için sitede duruyor.'}</p>` : ''}<div class="acts">${acts}</div></li>`;

export function desk({ wait, shown, known }) {
  const flagged = wait.filter(r => r.sikayet), fresh = wait.filter(r => !r.sikayet);
  return shell(`<header><h1>Yorumlar</h1><nav><a href="/istatistik/">İstatistiklere dön</a></nav></header>
${flagged.length ? `<section class="card"><h2>Şikâyet edilenler (${flagged.length})</h2><ul class="said-list">${flagged.map(r => card(r, known, button(r, 'sil', 'Sil', 'no') + button(r, 'yayinla', 'Yayında kalsın'))).join('')}</ul></section>` : ''}
<section class="card"><h2>Onay bekleyenler (${fresh.length})</h2>${fresh.length ? `<ul class="said-list">${fresh.map(r => card(r, known, button(r, 'yayinla', 'Yayınla', 'yes') + button(r, 'sil', 'Sil', 'no'))).join('')}</ul>` : '<p>Bekleyen yorum yok.</p>'}
${fresh.length > 9 ? '<details><summary>Hepsini sil</summary><p>Çok sayıda anlamsız yorum geldiyse bekleyenlerin hepsini tek seferde silebilirsin. Geri alınamaz.</p><form method="post"><button name="is" value="temizle" class="no">Bekleyenlerin hepsini sil</button></form></details>' : ''}</section>
<section class="card help"><h2>Neye bakmalı</h2><p>Ad, okul, adres, telefon ya da hesap adı geçen, hakaret eden, reklam yapan ve çocuklara uygun olmayan yorumu sil. Oyunu beğenmeyen ama kurallara uyan yorumu yayınla: sitede yorumları olumsuz diye geri çevirmediğimizi yazıyoruz, yalnızca övenleri göstermek ziyaretçiyi yanıltır.</p><p>Bir yorum, birinin canına yönelik ciddi bir suç şüphesi uyandırıyorsa silmeden polise bildir. Yabancı dildeki yorumu tarayıcının çeviri özelliğiyle okuyabilirsin. 60 gün bakılmayan yorum kendiliğinden silinir.</p></section>
<section class="card"><h2>Yayındakiler${shown.length ? ` (${shown.length === 200 ? 'son 200' : shown.length})` : ''}</h2>${shown.length ? `<ul class="said-list">${shown.map(r => card(r, known, button(r, 'sil', 'Sil', 'no'))).join('')}</ul>` : '<p>Henüz yayında yorum yok.</p>'}</section>`, 'Yorumlar');
}
