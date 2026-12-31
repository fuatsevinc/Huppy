// Siteyi uygulama için derler ve www/ klasörüne koyar: npm run hazirla
// Uygulamada sunucu yok: klasör adresleri index.html'e çevrilir, dışarı giden bağlantı ve yalnızca site için olan dosyalar çıkarılır.
import { execFileSync } from 'node:child_process';
import { cp, readdir, readFile, writeFile, rm, access } from 'node:fs/promises';
import { LANGS, FALLBACK } from '../src/i18n/ulkeler.js';
import { ADS } from '../src/config/site.js';

if (ADS.publisherId) throw new Error('Sitede reklam açık. Uygulamada AdSense gösterilemez ve mağaza bildirimleri "reklam yok" diyor: önce src/components/AdSlot.astro ve consent.js uygulamada kapatılmalı.');
const root = new URL('..', import.meta.url), out = new URL('www/', import.meta.url), built = new URL('.derleme/', import.meta.url);
execFileSync('npx', ['astro', 'build', '--outDir', built.pathname], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, PUBLIC_UYGULAMA: '1' } });

await rm(out, { recursive: true, force: true }); await cp(built, out, { recursive: true }); await rm(built, { recursive: true });
// ses: robotun kayıtları (yüz MB'ı aşar) uygulamaya girmez, orada cümleleri telefonun sesi okur.
const drop = ['og', 'ses', 'sponsor-logo', '_headers', '_routes.json', 'ads.txt', 'robots.txt', 'llms.txt', 'sitemap.xml', '404.html', 'icon-192.png', 'icon-512.png', ...LANGS.flatMap(l => ['404.html', 'site.webmanifest', 'tv', 'sorular', 'cerezler', 'sponsorlar'].map(p => `${l}/${p}`))];
for (const p of drop) await rm(new URL(p, out), { recursive: true });
for (const f of await readdir(out)) if (/^[0-9a-f]{32}\.txt$/.test(f)) await rm(new URL(f, out));   // arama motoru anahtarı
await cp(new URL('kaynak/uygulama.js', import.meta.url), new URL('uygulama.js', out));

const files = (await readdir(out, { recursive: true })).filter(f => f.endsWith('.html') && f !== 'index.html'), links = new Map();
for (const f of files) {
  const s = (await readFile(new URL(f, out), 'utf8'))
    .replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '')
    .replace(/<link rel="(?:canonical|alternate|manifest|apple-touch-icon)"[^>]*>|<meta (?:property="og:|name="(?:twitter:|robots))[^>]*>/g, '')
    .replace(/<nav id="social".*?<\/nav>/s, m => m.replace(/<a .*<\/a>/s, ''))            // paylaşma telefonun kendi ekranından yapılır
    .replace(/<a href="(?:https?:|mailto:)[^"]*"[^>]*>(.*?)<\/a>/gs, '$1')                  // çocuk oyundan çıkmasın: dış adresler düz yazı
    .replace(/href="(\/[^"#?]*\/)(#[^"]*)?"/g, (_, p, h = '') => `href="${p}index.html${h}"`)
    .replace('<html ', '<html data-dosya="index.html" ').replace('<head>', '<head><script src="/uygulama.js"></script>');
  const away = s.match(/(?:href|src|action)="(?:https?:|mailto:|\/\/)[^"]*"/); if (away) throw new Error(`${f}: dışarı giden bağlantı kaldı: ${away[0]}`);
  for (const [, p] of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) links.set(p, f);
  await writeFile(new URL(f, out), s);
}
for (const [p, f] of links) await access(new URL('.' + p, out)).catch(() => { throw new Error(`${f}: olmayan dosyaya bağlantı: ${p}`); });

// Açılış: seçilen dil, yoksa telefonun dili.
await writeFile(new URL('index.html', out), `<!doctype html><html lang="${FALLBACK}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Huppio</title><style>body{margin:0;background:#ffcb2e}</style></head><body><script>
const all = ${JSON.stringify(LANGS)}, chosen = localStorage.getItem('dil'), own = navigator.languages.map(l => l.toLowerCase().split('-')[0]).find(l => all.includes(l));
location.replace('/' + (all.includes(chosen) ? chosen : own || '${FALLBACK}') + '/index.html');
</script></body></html>`);
console.log(`www/ hazır: ${files.length} sayfa`);
