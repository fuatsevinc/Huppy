// Sayacın ve istatistik sayfasının tanıdığı oyunlar (src/server/sayac.js).
import { CATALOG } from '../data/catalog.js';
export const GET = () => Response.json(Object.fromEntries(CATALOG.map(g => [g.id, { name: g.name, slug: g.slug }])));
