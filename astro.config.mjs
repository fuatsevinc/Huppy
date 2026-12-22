import { rename, rm } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { SITE } from './src/config/site.js';
import { LANGS } from './src/i18n/ulkeler.js';

// Cloudflare her klasörde 404.html arar; Astro bu adı yalnızca kökte verir.
const lostPages = { name: 'dil-404', hooks: { 'astro:build:done': async ({ dir }) => { for (const l of LANGS) { await rename(new URL(`${l}/404/index.html`, dir), new URL(`${l}/404.html`, dir)); await rm(new URL(`${l}/404/`, dir), { recursive: true }); } } } };

export default defineConfig({
  site: SITE.url || undefined,
  trailingSlash: 'always',
  build: { assets: 'assets' },
  devToolbar: { enabled: false },
  integrations: [lostPages],
});
