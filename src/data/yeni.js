// Yeni oyunlar, en yenisi başta. Her yeni oyunun kimliği bu listenin BAŞINA yazılır; unutulursa npm test söyler.
// İlk FRESH tanesi sitede "Yeni" sayılır: öne geçer, etiketi ve ana sayfada kendi şeridi olur. Yenisi gelince en eskisi kendiliğinden çıkar.
export const FRESH = 12;
export const ADDED = [
  'twang', 'hamlet', 'mammoth', 'frogs', 'chick', 'cookie', 'ladybug', 'den', 'globe', 'stitch', 'whirl', 'sow', 'floe', 'catwalk', 'surf', 'boing', 'homeward', 'brew', 'gelato', 'daynight',
  'fog', 'decoy', 'nosay', 'warden', 'caravan', 'hilltop', 'cirrus', 'clover',
];
export const OLDER = 195;   // bu liste başlamadan önceki oyunların sayısı; değişmez
export const fresh = games => ADDED.slice(0, FRESH).map(id => games.find(g => g.id === id)).filter(Boolean);
