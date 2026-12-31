// Rekor tablosunun kuralları. Tarayıcı ve sunucu aynısını kullanır. Ayrıntı: docs/rekor.md
// Tabloda serbest yazı yoktur: oyuncunun adı bir hayvan ile bir sayıdan oluşur, hayvanın adı her ziyaretçiye kendi dilinde yazılır.
export const FACES = ['robot-merhaba', 'robot-sevinc', 'sincap', 'tilki', 'tavsan', 'kirpi', 'ayi', 'ordek'];
export const LOW = 10, HIGH = 9999, SHOWN = 10;   // addaki sayının sınırları; listede görünen en çok satır
export const SECRET = /^[0-9a-f]{32}$/;
export const face = v => FACES.includes(v), number = v => Number.isInteger(v) && v >= LOW && v <= HIGH;
// Sürümün kimliği cihazdaki rekorunkiyle aynı sırayla kurulur (Game.key): önce çeşit, sonra sürüm. Sürümü olmayan oyunda "tek".
export const versionId = (kind, mode) => [kind?.id, mode?.id].filter(Boolean).join('-') || 'tek';
// Yıldız eşiği olan her sürümün tablosu vardır; değer kabul edilen en yüksek puandır. Çevrimiçi alan (arena) öbür sürümlerle karşılaştırılamaz.
// Huppio IQ Test'in sürümleri yaş gruplarıdır: puanı saklamak çocuğun yaşını da ülke ve şehriyle birlikte saklamak olurdu, bu yüzden tablosu yoktur.
// Yasak Kelime ile Gizli Robot'ta puanı oyun değil aile verir, oyuncu sayısı da her seferinde değişir; dünya sırası anlamsız olurdu.
export const CLOSED = ['iq', 'nosay', 'decoy'];
export function versions(game, fallback) {
  if (CLOSED.includes(game.id)) return {};
  const list = game.modes || [null], out = {};
  for (const kind of game.kinds || [null]) for (const mode of list) { const stars = mode ? mode.stars || fallback : fallback; if (stars && mode?.id !== 'arena') out[versionId(kind, mode)] = Math.max(300, stars.at(-1) * 30); }
  return out;
}
