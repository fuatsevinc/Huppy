// Yayından sonra sayfa adreslerini Bing, Yandex ve IndexNow kullanan öteki arama motorlarına bildirir (indexnow.org). Google bunu kullanmaz.
// Gönderilen tek şey herkese açık sayfa adresleridir. Çalıştıran: .github/workflows/indexnow.yml
import { readdirSync, readFileSync } from 'node:fs';
import { SITE } from '../src/config/site.js';

// Anahtar gizli değildir: sitenin sahibi olduğumuzu, aynı adlı dosyanın sitede durması gösterir.
const pub = new URL('../public/', import.meta.url), file = readdirSync(pub).find(f => /^[0-9a-f]{32}\.txt$/.test(f)), key = file && readFileSync(new URL(file, pub), 'utf8').trim();
if (!SITE.url || !key) throw new Error('Site adresi ya da IndexNow anahtar dosyası yok');
const map = await fetch(`${SITE.url}/sitemap.xml`); if (!map.ok) throw new Error(`Site haritası açılmadı: ${map.status}`);
const urlList = [...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (!urlList.length) throw new Error('Site haritası boş');
if (process.argv.includes('--dene')) { console.log(`${urlList.length} adres bulundu, gönderilmedi`); process.exit(); }
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(SITE.url).host, key, urlList }) });
console.log(`${urlList.length} adres gönderildi, cevap ${r.status}`);
if (!r.ok) { console.error(await r.text()); process.exit(1); }
