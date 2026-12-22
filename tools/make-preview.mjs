// dist/ içindeki siteyi herhangi bir alt klasörden açılabilecek göreli adreslere çevirir: npm run onizleme
import { cp, readdir, readFile, writeFile, rm } from 'node:fs/promises';
const out = new URL('../onizleme/', import.meta.url);
await rm(out, { recursive: true, force: true }); await cp(new URL('../dist/', import.meta.url), out, { recursive: true });
const extra = process.env.ONIZLEME_EK ? await readFile(process.env.ONIZLEME_EK, 'utf8') : '';
for (const f of await readdir(out, { recursive: true })) {
  const u = new URL(f, out); if (!/\.(html|css)$/.test(f)) continue;
  const up = '../'.repeat(f.split('/').length - 1) || './'; let s = await readFile(u, 'utf8');
  if (f.endsWith('.css')) s = s.replace(/url\(\/assets\//g, 'url(./');
  else s = s.replace(/ srcset="[^"]*"/g, '').replace(/(href|src|component-url)="\/([^"#]*)(#[^"]*)?"/g, (_, a, p, h = '') => `${a}="${up}${p}${p === '' || p.endsWith('/') ? 'index.html' : ''}${h}"`).replace('<html ', `<html data-root="${up}" data-dosya="index.html" `).replace(/url\(\/assets\//g, `url(${up}assets/`).replace('</title>', '</title>' + extra);
  await writeFile(u, s);
}
console.log('onizleme/ hazır');
