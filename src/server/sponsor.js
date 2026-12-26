// Sponsor başvuruları: saklama, okuma, silme ve parolalı sayfanın görünümü. IP adresi ve tarayıcı türü yazılmaz.
import { application } from '../data/sponsor.js';
import { LANGS } from '../i18n/ulkeler.js';
import { day, query } from './sayac.js';
import { date, esc, shell } from './istatistik.js';

export const FULL = 100, KEEP = 180;   // en çok saklanan başvuru; kendiliğinden silineceği gün (gizlilik metnindeki söz)
export function read(text) { let d; try { d = JSON.parse(text); } catch { return null; } const r = application(d); return r && LANGS.includes(d.dil) ? { ...r, dil: d.dil } : null; }
export const sweep = db => query(db, 'DELETE FROM basvuru WHERE gun < ?', day(KEEP));
// false: yer dolu. Düğmeye iki kez basılırsa ikinci satır açılmaz.
export async function write(db, r) {
  await sweep(db); if (await count(db) >= FULL) return false;
  await query(db, 'INSERT INTO basvuru (gun, dil, marka, site, ad, eposta, metin) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE NOT EXISTS (SELECT 1 FROM basvuru WHERE marka = ?3 AND eposta = ?6 AND metin = ?7)', day(), r.dil, r.marka, r.site, r.ad, r.eposta, r.metin); return true;
}
export const count = async db => (await query(db, 'SELECT COUNT(*) AS n FROM basvuru'))[0].n;
export const all = db => query(db, 'SELECT * FROM basvuru ORDER BY id DESC');
export const drop = (db, id) => Number.isSafeInteger(id) ? query(db, 'DELETE FROM basvuru WHERE id = ?', id) : null;

const names = new Intl.DisplayNames('tr', { type: 'language' });
const card = r => `<li><h3>${esc(r.marka)}</h3><p class="note">${date(r.gun)} · ${esc(names.of(r.dil))}</p><p>${esc(r.ad)}, <a href="mailto:${esc(encodeURIComponent(r.eposta).replace('%40', '@'))}">${esc(r.eposta)}</a></p><p><a href="${esc(r.site)}" target="_blank" rel="noopener noreferrer">${esc(r.site)}</a></p>${r.metin ? `<p class="said" lang="${esc(r.dil)}">${esc(r.metin)}</p>` : ''}<div class="acts"><form method="post"><button name="sil" value="${r.id}" class="no">Sil</button></form></div></li>`;
export const desk = rows => shell(`<header><h1>Sponsor başvuruları</h1><nav><a href="/istatistik/">İstatistiklere dön</a></nav></header>
<section class="card"><h2>Başvurular (${rows.length})</h2>${rows.length ? `<ul class="said-list">${rows.map(card).join('')}</ul>` : '<p>Henüz başvuru yok.</p>'}</section>
<section class="card help"><h2>Neye bakmalı</h2><p>Marka yayın ilkelerimize uyuyor mu, çocuklara ve ailelere uygun mu? Sitesini aç, yazan kişinin gerçekten o marka adına yazdığından emin ol. Cevabı e-posta adresine basarak yazarsın.</p><p>Uygunsa alanı ve fiyatı e-postayla anlaş. Sonra <a href="https://www.paypal.com/" target="_blank" rel="noopener noreferrer">PayPal</a>’da “Bezahlen und Zahlungen empfangen”, “Rechnung erstellen” ile başvurandaki e-postaya fatura gönder. Logoyu ödeme gelince yayına aldır. Reddettiğin markadan para alınmadığı için iade gerekmez.</p><p>İşi biten başvuruyu sil. Silinmeyen başvuru ${KEEP} gün sonra kendiliğinden silinir. En çok ${FULL} başvuru saklanır, dolunca form yenisini almaz.</p></section>`, 'Sponsor başvuruları');
