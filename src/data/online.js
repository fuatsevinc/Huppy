// Online oynanan oyunlar ve online sürümleri. Yalnızca sunucusu çalışan sürüm yazılır: "Çoklu oyun" düğmesi, ana sayfadaki ve oyun sayfasındaki "Birlikte oyna" sırası buradan dolar.
export const ONLINE_MODE = { snake: 'arena' };
// Birlikte oynanan oyunlar: önce online olanlar, sonra aynı ekranda iki kişilik olanlar. games: sıralı liste, pair: iki kişilik bölümünün oyunları.
export const together = (games, pair) => [...Object.keys(ONLINE_MODE).map(id => games.find(g => g.id === id)), ...pair.filter(g => !ONLINE_MODE[g.id])].filter(Boolean);
