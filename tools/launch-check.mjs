// Yayından önce eksik kalanları listeler: npm run yayin-kontrol
import { SITE, ADS, LEGAL } from '../src/config/site.js';
const must = [
  [SITE.url.startsWith('https://') && !SITE.url.endsWith('/'), 'SITE.url: alan adı (https:// ile, sonda / olmadan)'],
  [LEGAL.owner, 'LEGAL.owner: siteyi işleten kişi ya da şirket'],
  [LEGAL.address, 'LEGAL.address: açık posta adresi (Impressum için zorunlu)'],
  [LEGAL.email, 'LEGAL.email: herkese açık iletişim adresi'],
];
const ads = [
  [/^ca-pub-\d{16}$/.test(ADS.publisherId), 'ADS.publisherId: AdSense yayıncı kimliği (ca-pub- ve 16 rakam)'],
  [ADS.slots.home && ADS.slots.game, 'ADS.slots: ana sayfa ve oyun sayfası reklam birimleri'],
  [ADS.h5Games, 'ADS.h5Games: oyunlar arası reklam için Google onayı'],
];
const print = (t, a) => { console.log('\n' + t); for (const [ok, s] of a) console.log(`  ${ok ? '✓' : '✗'} ${s}`); };
print('Yayın için zorunlu', must); print('Reklam geliri için', ads);
console.log('\nAlanlar src/config/site.js içinde. Açıklamalar: docs/yayin-ve-reklam.md');
process.exit(must.every(m => m[0]) ? 0 : 1);
