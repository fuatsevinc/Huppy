import { wide } from '../data/resimler.js';
import { SITE } from '../config/site.js';
import { CATALOG } from '../data/catalog.js';
import { LANGS, fallback } from '../i18n/index.js';
import { groups } from '../i18n/bolumler.js';
const pages = ['/', '/tv/', '/nasil-calisir/', '/sorular/', '/aileler/', '/ilkeler/', '/sponsorlar/', '/oyuncu/', '/hakkinda/', '/impressum/', '/gizlilik/', '/cerezler/', '/kosullar/', ...groups('tr').map(g => `/oyunlar/${g.slug}/`), ...CATALOG.map(g => `/oyun/${g.slug}/`)];
// Her sayfanın bütün dilleri birbirini gösterir, arama motoru ziyaretçiye kendi dilini sunar.
const others = p => [...LANGS.map(l => [l, `/${l}${p}`]), ['x-default', fallback(p)]].map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE.url}${u}"/>`).join('');
// Oyun kapağı, görsel aramada bulunsun diye.
const cover = p => p.startsWith('/oyun/') ? `<image:image><image:loc>${SITE.url}${wide(p.split('/')[2])}</image:loc></image:image>` : '';
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${SITE.url ? pages.flatMap(p => LANGS.map(l => `<url><loc>${SITE.url}/${l}${p}</loc>${others(p)}${cover(p)}</url>`)).join('') : ''}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
