import { defineConfig } from 'astro/config';
import { SITE } from './src/config/site.js';

export default defineConfig({
  site: SITE.url || undefined,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
