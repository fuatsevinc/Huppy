import { readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { defineConfig } from 'astro/config';
import { SITE } from './src/config/site.js';
import { LANGS } from './src/i18n/ulkeler.js';

// Cloudflare her klasörde 404.html arar; Astro bu adı yalnızca kökte verir.
const lostPages = { name: 'dil-404', hooks: { 'astro:build:done': async ({ dir }) => { for (const l of LANGS) { await rename(new URL(`${l}/404/index.html`, dir), new URL(`${l}/404.html`, dir)); await rm(new URL(`${l}/404/`, dir), { recursive: true }); } } } };

// Takip modellerinin sıkıştırılmış kopyaları (src/engine/vision.js okur). Uygulamada dosyalar cihazda olduğu için gerekmez.
const packModels = { name: 'model-sik', hooks: { 'astro:build:done': async ({ dir }) => { if (process.env.PUBLIC_UYGULAMA) return; const mp = new URL('mp/', dir); for (const f of await readdir(mp)) if (f.endsWith('.task')) await writeFile(new URL(f + '.sik', mp), gzipSync(await readFile(new URL(f, mp)), { level: 9 })); } } };

export default defineConfig({
  site: SITE.url || undefined,
  trailingSlash: 'always',
  build: { assets: 'assets' },
  devToolbar: { enabled: false },
  integrations: [lostPages, packModels],
});
