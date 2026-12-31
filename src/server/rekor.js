// Rekor tablosunun sunucu tarafı. Tabloya katılan her oyuncunun her sürümde tek satırı vardır: en yüksek puanı.
// kim: cihazdaki gizli numaranın özeti. IP adresi, tarayıcı türü, gerçek ad ve saat yazılmaz. Kurallar: docs/rekor.md
import { SECRET, SHOWN, face, number } from '../data/rekor.js';
import { day, query } from './sayac.js';

export const DAILY = 5000, KEEP = 730;   // bir günde yazılan en çok satır; rekorun cihazla bağının koparılacağı gün

// Yer, Cloudflare'in bağlantıdan yaptığı tahmindir; tarayıcı göndermez, gönderse de okunmaz.
export function place(request) {
  const c = request.cf?.country || request.headers.get('cf-ipcountry') || '', ulke = /^[A-Z]{2}$/.test(c) && c !== 'XX' ? c : '', s = request.cf?.city;
  return { ulke, sehir: ulke && typeof s === 'string' ? s.trim().slice(0, 60) : '' };
}
export function read(text, known) {
  let d; try { d = JSON.parse(text); } catch { return null; }
  if (!d || typeof d !== 'object') return null; const no = typeof d.no === 'string' && SECRET.test(d.no) ? d.no : '';
  if (d.sil === true) return no ? { sil: true, no } : null;
  if (typeof d.oyun !== 'string' || !Object.hasOwn(known, d.oyun) || typeof d.surum !== 'string') return null;
  const list = known[d.oyun].tablo || {}; if (!Object.hasOwn(list, d.surum) || !Number.isInteger(d.puan) || d.puan < 0 || d.puan > list[d.surum]) return null;
  if (d.no !== undefined && !(no && face(d.yuz) && number(d.sayi))) return null;
  return { oyun: d.oyun, surum: d.surum, dokunma: d.dokunma ? 1 : 0, puan: d.puan, no, yuz: d.yuz, sayi: d.sayi };
}
export const who = async no => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('huppio-rekor ' + no)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');

// Yalnızca daha yüksek puan yazılır; ad ve yer de rekorun kırıldığı andaki hâliyle kalır. false: günlük sınır doldu.
export async function save(db, r, kim, { ulke, sehir }) {
  const [{ n }] = await query(db, 'SELECT COUNT(*) AS n FROM rekor WHERE gun = ?', day()); if (n >= DAILY) return false;
  await query(db, 'INSERT INTO rekor VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET puan = excluded.puan, yuz = excluded.yuz, sayi = excluded.sayi, ulke = excluded.ulke, sehir = excluded.sehir, gun = excluded.gun WHERE excluded.puan > puan', r.oyun, r.surum, r.dokunma, kim, r.yuz, r.sayi, ulke, sehir, r.puan, day()); return true;
}
// Dünya, ülke ve şehir listeleri. Oyuncu tabloda değilse bu turun puanıyla kaçıncı olacağı hesaplanır, hiçbir şey yazılmaz.
// Eşit puan aynı sırayı paylaşır. toplam, tabloda olmayan oyuncuyu da sayar.
export async function board(db, { oyun, surum, dokunma, puan }, kim, { ulke, sehir }) {
  const at = [oyun, surum, dokunma], WHERE = 'oyun = ? AND surum = ? AND dokunma = ?';
  const mine = kim ? (await query(db, `SELECT puan FROM rekor WHERE ${WHERE} AND kim = ?`, ...at, kim))[0]?.puan : undefined, best = mine ?? puan;
  const areas = [['dunya', '', []], ...(ulke ? [['ulke', ' AND ulke = ?', [ulke]]] : []), ...(sehir ? [['sehir', ' AND ulke = ? AND sehir = ?', [ulke, sehir]]] : [])], yerler = {};
  for (const [name, more, v] of areas) {
    const [{ n, above }] = await query(db, `SELECT COUNT(*) AS n, COALESCE(SUM(puan > ?), 0) AS above FROM rekor WHERE ${WHERE}${more}`, best, ...at, ...v);
    const rows = await query(db, `SELECT kim, yuz, sayi, ulke, puan FROM rekor WHERE ${WHERE}${more} ORDER BY puan DESC, gun, kim LIMIT ${SHOWN}`, ...at, ...v);
    // Başkasının şehri hiçbir listede yazmaz. kim dışarı verilmez.
    yerler[name] = { ad: name === 'ulke' ? ulke : name === 'sehir' ? sehir : '', toplam: n + (mine === undefined && best > 0 ? 1 : 0), sira: best > 0 ? above + 1 : 0, liste: rows.map((r, i) => ({ sira: rows.findIndex(x => x.puan === r.puan) + 1, yuz: r.yuz, sayi: r.sayi, ulke: r.ulke, puan: r.puan, ...(kim && r.kim === kim && { ben: true }) })) };
  }
  return { yerler, enIyi: mine ?? 0 };
}
export const forget = (db, kim) => query(db, 'DELETE FROM rekor WHERE kim = ?', kim);
// Gizlilik metnindeki söz: KEEP gün geçince satırdaki numara ve şehir silinir, geriye kimseye bağlanamayan puan kalır.
export const sweep = db => query(db, "UPDATE rekor SET kim = 'eski-' || lower(hex(randomblob(12))), sehir = '' WHERE gun < ? AND kim NOT LIKE 'eski-%'", day(KEEP));

// Yönetici: her tablonun birincisi, en yenisi üstte. Uydurma puan silinince sıradaki öne geçer.
export const leaders = db => query(db, 'SELECT r.* FROM rekor r JOIN (SELECT oyun, surum, dokunma, MAX(puan) AS top FROM rekor GROUP BY oyun, surum, dokunma) t ON r.oyun = t.oyun AND r.surum = t.surum AND r.dokunma = t.dokunma AND r.puan = t.top ORDER BY r.gun DESC, r.oyun, r.surum LIMIT 300');
export async function decide(db, what, f) {
  if (what === 'oyuncu') await forget(db, f.get('kim') || '');
  if (what === 'puan') await query(db, 'DELETE FROM rekor WHERE oyun = ? AND surum = ? AND dokunma = ? AND kim = ?', f.get('oyun') || '', f.get('surum') || '', +f.get('dokunma') || 0, f.get('kim') || '');
}
