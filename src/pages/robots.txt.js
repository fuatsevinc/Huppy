import { SITE } from '../config/site.js';
export const GET = () => new Response(`User-agent: *\nAllow: /\n${SITE.url ? `Sitemap: ${SITE.url}/sitemap.xml\n` : ''}`);
