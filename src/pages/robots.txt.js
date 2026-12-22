import { SITE } from '../config/site.js';
// Alan adı yazılana kadar site deneme yayınıdır: arama motorlarına kapalı kalır.
export const GET = () => new Response(SITE.url ? `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
