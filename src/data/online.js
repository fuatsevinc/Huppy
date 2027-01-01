// Online oynanan oyunlar ve online sürümleri. Yalnızca sunucusu çalışan sürüm yazılır: "Çoklu oyun" düğmesi, ana sayfadaki ve oyun sayfasındaki "Birlikte oyna" sırası buradan dolar.
import { RACES } from './yaris.js';
import { MATCHES } from './esles.js';

export const ONLINE_MODE = { snake: 'arena', ...Object.fromEntries(Object.keys(RACES).map(id => [id, 'yaris'])), ...Object.fromEntries(Object.keys(MATCHES).map(id => [id, 'esles'])), dew: 'arena', area: 'arena', hole: 'arena', park: 'arena', surf: 'arena', den: 'arena' };   // ortak alanı olan oyun yarışa değil alana girer
// Birlikte oynanan oyunlar: önce online olanlar, sonra aynı ekranda iki kişilik olanlar. games: sıralı liste, pair: iki kişilik bölümünün oyunları.
// Online oyun çoktur; iki kişiliklere de yer kalsın diye önce onu yazılır: Robot Konvoyu, bire bir maçlar, sonra yarışlar.
const rank = g => g.id === 'snake' ? 0 : ONLINE_MODE[g.id] === 'arena' ? 1 : MATCHES[g.id] ? 2 : 3;
export const online = games => games.filter(g => ONLINE_MODE[g.id]).sort((a, b) => rank(a) - rank(b));
export const together = (games, pair) => { const on = online(games); return [...on.slice(0, 10), ...pair.filter(g => !ONLINE_MODE[g.id]), ...on.slice(10)]; };
