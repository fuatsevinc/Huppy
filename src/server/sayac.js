// Sayacın sunucu tarafı. Kişiye ait satır yoktur: her istek yalnızca o günün toplamını artırır.
import { SOURCES } from '../data/kaynaklar.js';

export const DEVICES = ['telefon', 'bilgisayar', 'televizyon', 'tablet'];

// Cihaz türü, tarayıcının her istekte kendiliğinden gönderdiği User-Agent'tan bulunur ve yalnızca tür saklanır.
// iPad kendini Mac olarak tanıttığı için bilgisayar sayılır. Televizyona bağlı bilgisayar, televizyon sayfasından (tv) anlaşılır.
export function device(ua = '', tv = false) {
  if (/smart-?tv|google ?tv|android ?tv|apple ?tv|hbbtv|web0s|webos\.tv|netcast|viera|bravia|\bAFT[A-Z]|roku|crkey|playstation|xbox|nintendo|tizen(?!.*mobile)/i.test(ua)) return 'televizyon';
  if (/ipad|tablet|kindle|silk(?!.*mobile)|android(?!.*mobile)/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android/i.test(ua)) return 'telefon';
  return tv ? 'televizyon' : 'bilgisayar';
}
export const robot = (ua = '') => !ua || /bot\b|crawl|spider|headless|lighthouse/i.test(ua);

// Gün, sitenin işletildiği yerin takvimine göredir. back: kaç gün önce.
export const day = (back = 0, now = Date.now()) => { const d = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - back); return d.toISOString().slice(0, 10); };

const TABLES = ['CREATE TABLE IF NOT EXISTS oynanma (gun TEXT NOT NULL, oyun TEXT NOT NULL, cihaz TEXT NOT NULL, dokunma INTEGER NOT NULL, tur INTEGER NOT NULL, saniye INTEGER NOT NULL, PRIMARY KEY (gun, oyun, cihaz, dokunma)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS ziyaret (gun TEXT NOT NULL, kaynak TEXT NOT NULL, acilis INTEGER NOT NULL, basladi INTEGER NOT NULL, tur INTEGER NOT NULL, saniye INTEGER NOT NULL, PRIMARY KEY (gun, kaynak)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS sayfa (gun TEXT PRIMARY KEY, acilis INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS tepki (gun TEXT NOT NULL, oyun TEXT NOT NULL, tepki TEXT NOT NULL, sayi INTEGER NOT NULL, PRIMARY KEY (gun, oyun, tepki)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS yorum (id INTEGER PRIMARY KEY AUTOINCREMENT, gun TEXT NOT NULL, oyun TEXT NOT NULL, dil TEXT NOT NULL, metin TEXT NOT NULL, durum TEXT NOT NULL, sikayet INTEGER NOT NULL DEFAULT 0, neden TEXT, bakildi INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS basvuru (id INTEGER PRIMARY KEY AUTOINCREMENT, gun TEXT NOT NULL, dil TEXT NOT NULL, marka TEXT NOT NULL, site TEXT NOT NULL, ad TEXT NOT NULL, eposta TEXT NOT NULL, metin TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS rekor (oyun TEXT NOT NULL, surum TEXT NOT NULL, dokunma INTEGER NOT NULL, kim TEXT NOT NULL, yuz TEXT NOT NULL, sayi INTEGER NOT NULL, ulke TEXT NOT NULL, sehir TEXT NOT NULL, puan INTEGER NOT NULL, gun TEXT NOT NULL, PRIMARY KEY (oyun, surum, dokunma, kim)) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS rekor_sirasi ON rekor (oyun, surum, dokunma, puan DESC)', 'CREATE INDEX IF NOT EXISTS rekor_kim ON rekor (kim)', 'CREATE INDEX IF NOT EXISTS rekor_gunu ON rekor (gun)',
  // parca 0: resim ya da videonun kapağı; 1 ve sonrası videonun parçaları (D1'de bir satır en çok 2 MB). veri en sonda: boy okunurken taşınmaz.
  'CREATE TABLE IF NOT EXISTS medya (yorum INTEGER NOT NULL, parca INTEGER NOT NULL, tur TEXT NOT NULL, boy INTEGER NOT NULL, veri TEXT NOT NULL, PRIMARY KEY (yorum, parca))',
  'CREATE INDEX IF NOT EXISTS yorum_yeri ON yorum (oyun, dil, durum)', 'CREATE INDEX IF NOT EXISTS yorum_sirasi ON yorum (durum, gun)'];
// Tablolar ilk kullanımda kendiliğinden kurulur; veritabanını açmaktan başka hazırlık gerekmez.
export async function query(db, sql, ...values) {
  const run = () => db.prepare(sql).bind(...values).all();
  try { return (await run()).results; } catch (e) { if (!/no such table/i.test(e.message)) throw e; for (const t of TABLES) await db.prepare(t).run(); return (await run()).results; }
}
export const add = (db, r) => query(db, 'INSERT INTO oynanma VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET tur = tur + excluded.tur, saniye = saniye + excluded.saniye', r.gun, r.oyun, r.cihaz, r.dokunma, r.tur, r.saniye);

// Bağlantıyla gelenler: kaç geliş, kaçında oyuna başlandı, kaç tur ve saniye. Hangi oyun olduğu kaynakla birlikte yazılmaz.
export const visit = (db, r) => query(db, 'INSERT INTO ziyaret VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET acilis = acilis + excluded.acilis, basladi = basladi + excluded.basladi, tur = tur + excluded.tur, saniye = saniye + excluded.saniye', r.gun, r.kaynak, r.acilis || 0, r.basladi || 0, r.tur || 0, r.saniye || 0);

// Sayfa açılışları: yalnızca günün toplamı. Hangi sayfa olduğu yazılmaz. Günün ilk açılışında true döner.
export const open = async (db, gun) => (await query(db, 'INSERT INTO sayfa VALUES (?, 1) ON CONFLICT DO UPDATE SET acilis = acilis + 1 RETURNING acilis', gun))[0].acilis === 1;

// Oyunların listesi derlemede yazılır (src/pages/oyunlar.json.js); yeni oyun için burada bir şey değişmez.
let list = null;
export async function games(env, url) { if (!list) { const r = await env.ASSETS.fetch(new URL('/oyunlar.json', url)); if (!r.ok) throw new Error('oyunlar.json yok'); list = await r.json(); } return list; }

// Gelen iletiyi denetler. Uymayan ileti sayılmaz.
export function read(text, known) {
  let d; try { d = JSON.parse(text); } catch { return null; }
  if (d?.sayfa === true) return { sayfa: 1 };
  const kaynak = typeof d?.kaynak === 'string' && Object.hasOwn(SOURCES, d.kaynak) ? d.kaynak : '';
  if (d?.acilis === true) return kaynak ? { kaynak, acilis: 1 } : null;
  const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  if (!d || typeof d.oyun !== 'string' || !Object.hasOwn(known, d.oyun) || !whole(d.tur, 200) || !whole(d.saniye, 86400) || !(d.tur || d.saniye)) return null;
  return { oyun: d.oyun, tur: d.tur, saniye: Math.min(d.saniye, 7200), dokunma: d.dokunma ? 1 : 0, tv: !!d.tv, kaynak, basladi: kaynak && d.basladi === true && d.tur ? 1 : 0 };
}

// Öne çıkarma için sıra: son 28 günün en çok oynananları. Az veriyle sıralama yapılmaz, o zaman boş döner.
export const ENOUGH = { total: 200, game: 20 };
export const rank = rows => rows.reduce((n, r) => n + r.tur, 0) < ENOUGH.total ? [] : rows.filter(r => r.tur >= ENOUGH.game).sort((a, b) => b.tur - a.tur || b.saniye - a.saniye).map(r => r.oyun);
