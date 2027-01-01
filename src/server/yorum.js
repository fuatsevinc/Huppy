// Yorumlar ve beğeniler. Yazan kişiye ait hiçbir şey tutulmaz: ad, IP adresi, tarayıcı türü ve saat yazılmaz.
// durum: 'bekliyor' (yalnızca yönetici görür), 'yayinda', 'gizli' (şikâyet edildi, yönetici bakana kadar görünmez).
import { FACES, REASONS, clean, fault } from '../data/yorum.js';
import { LANGS } from '../i18n/ulkeler.js';
import { day, query } from './sayac.js';
import { attach, drop, orphans, room } from './medya.js';

export const WAITING = 300, KEEP = 60, SHOWN = 30;   // onay bekleyen en çok yorum; bakılmayan yorumun silineceği gün; sayfada görünen en çok yorum

export function read(text, known) {
  let d; try { d = JSON.parse(text); } catch { return null; }
  if (!d || typeof d !== 'object') return null;
  if (d.tur === 'sikayet') return Number.isSafeInteger(d.id) && d.id > 0 && REASONS.includes(d.neden) ? { tur: 'sikayet', id: d.id, neden: d.neden } : null;
  if (typeof d.oyun !== 'string' || !Object.hasOwn(known, d.oyun)) return null;
  if (d.tur === 'tepki') return FACES.includes(d.tepki) ? { tur: 'tepki', oyun: d.oyun, tepki: d.tepki } : null;
  if (d.tur !== 'yorum' || typeof d.metin !== 'string' || !LANGS.includes(d.dil)) return null;
  const metin = clean(d.metin), hata = fault(metin); return hata ? { hata } : { tur: 'yorum', oyun: d.oyun, dil: d.dil, metin };
}

export const react = (db, r) => query(db, 'INSERT INTO tepki VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET sayi = sayi + 1', r.gun, r.oyun, r.tepki);
// Gizlilik metnindeki söz: bakılmayan yorum KEEP gün sonra silinir. Yorumlar okununca ve günün ilk sayfa açılışında çalışır.
export async function sweep(db) { if ((await query(db, "DELETE FROM yorum WHERE durum = 'bekliyor' AND gun < ? RETURNING id", day(KEEP))).length) await orphans(db); }
// Dönen: '' tamam, 'dolu' sıra dolu, 'yersiz' resimlere ayrılan yer dolu. Aynı yazı ikinci kez resimsiz gelirse yeni satır açılmaz.
export async function write(db, r) {
  const [{ n }] = await query(db, "SELECT COUNT(*) AS n FROM yorum WHERE durum = 'bekliyor'"); if (n >= WAITING) return 'dolu'; if (r.medya && !await room(db, r.medya)) return 'yersiz';
  const [row] = await query(db, `INSERT INTO yorum (gun, oyun, dil, metin, durum) SELECT ?1, ?2, ?3, ?4, 'bekliyor'${r.medya ? '' : ' WHERE NOT EXISTS (SELECT 1 FROM yorum WHERE oyun = ?2 AND metin = ?4)'} RETURNING id`, r.gun, r.oyun, r.dil, r.metin);
  if (r.medya) try { await attach(db, row.id, r.medya); } catch (e) { await query(db, 'DELETE FROM yorum WHERE id = ?', row.id); await drop(db, row.id); throw e; }   // yarım kalan resim yayına giremez
  return '';
}
const MEDIA = "(SELECT CASE MAX(parca) WHEN 0 THEN 'resim' ELSE 'video' END FROM medya WHERE medya.yorum = yorum.id HAVING COUNT(*) > 0) AS medya";
export const published = (db, oyun, dil) => query(db, `SELECT id, gun, metin, ${MEDIA} FROM yorum WHERE oyun = ? AND dil = ? AND durum = 'yayinda' ORDER BY id DESC LIMIT ${SHOWN}`, oyun, dil);
// İlk şikâyette yorum hemen gizlenir. Yönetici bakıp bıraktıysa (bakildi) yeni şikâyet onu gizlemez, yalnızca yeniden önüne getirir.
export const report = (db, r) => query(db, "UPDATE yorum SET sikayet = sikayet + 1, neden = ?, durum = CASE bakildi WHEN 1 THEN durum ELSE 'gizli' END WHERE id = ? AND durum IN ('yayinda', 'gizli')", r.neden, r.id);

// Yönetici işlemleri
export const waiting = db => query(db, `SELECT *, ${MEDIA} FROM yorum WHERE durum = 'bekliyor' OR sikayet > 0 ORDER BY sikayet DESC, id LIMIT 200`);
export const live = db => query(db, `SELECT *, ${MEDIA} FROM yorum WHERE durum = 'yayinda' AND sikayet = 0 ORDER BY id DESC LIMIT 200`);
export const count = async db => (await query(db, "SELECT COUNT(*) AS n FROM yorum WHERE durum = 'bekliyor' OR sikayet > 0"))[0].n;
export async function decide(db, what, id) {
  if (what === 'temizle') { await query(db, "DELETE FROM yorum WHERE durum = 'bekliyor'"); return orphans(db); }
  if (!Number.isSafeInteger(id)) return;
  if (what === 'sil') { await query(db, 'DELETE FROM yorum WHERE id = ?', id); await drop(db, id); }
  if (what === 'resimsiz') await drop(db, id);
  // Şikâyet edilmiş yorum yayında bırakılırsa bakıldı sayılır.
  if (what === 'yayinla' || what === 'resimsiz') await query(db, "UPDATE yorum SET bakildi = CASE WHEN sikayet > 0 THEN 1 ELSE bakildi END, sikayet = 0, neden = NULL, durum = 'yayinda' WHERE id = ?", id);
}
