// Online oynanan oyunlar ve online sürümleri. Yalnızca sunucusu çalışan sürüm yazılır: "Çoklu oyun" düğmesi, ana sayfadaki ve oyun sayfasındaki "Birlikte oyna" sırası buradan dolar.
import { RACES } from './yaris.js';

export const ONLINE_MODE = { snake: 'arena', ...Object.fromEntries(Object.keys(RACES).map(id => [id, 'yaris'])) };
// Birlikte oynanan oyunlar: önce online olanlar, sonra aynı ekranda iki kişilik olanlar. games: sıralı liste, pair: iki kişilik bölümünün oyunları.
// Online oyun çoktur; iki kişiliklere de yer kalsın diye önce sekizi yazılır.
export const together = (games, pair) => { const on = games.filter(g => ONLINE_MODE[g.id]).sort((a, b) => (b.id === 'snake') - (a.id === 'snake')); return [...on.slice(0, 8), ...pair.filter(g => !ONLINE_MODE[g.id]), ...on.slice(8)]; };
