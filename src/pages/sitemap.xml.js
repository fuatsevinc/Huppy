import { SITE } from '../config/site.js';
import { CATALOG } from '../data/catalog.js';
const pages = ['/', '/tv/', '/nasil-calisir/', '/hakkinda/', '/impressum/', '/gizlilik/', '/cerezler/', '/kosullar/', ...CATALOG.map(g => `/oyun/${g.slug}/`)];
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${SITE.url ? pages.map(p => `<url><loc>${SITE.url}${p}</loc></url>`).join('') : ''}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
