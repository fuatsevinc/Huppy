// Sayacın, istatistik sayfasının (src/server/sayac.js) ve rekor tablosunun (tablo: sürüm ve en yüksek puan) tanıdığı oyunlar.
import { CATALOG } from '../data/catalog.js'; import { GAMES } from '../engine/games.js'; import { STARS } from '../data/hedefler.js'; import { versions } from '../data/rekor.js';
export const GET = () => Response.json(Object.fromEntries(CATALOG.map(g => [g.id, { name: g.name, slug: g.slug, tablo: versions(GAMES.find(x => x.id === g.id), STARS[g.id]) }])));
