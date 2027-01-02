// Online yarış: herkes aynı oyunun süreli sürümünü aynı anda oynar, puanlar canlı sıralanır. [süre (sn), iki yıldız puanı]; ikincisi robotların puanını belirler.
// Sunucu oyun motorunu yüklemez, bu yüzden sayılar burada durur; tests/yaris.test.mjs oyunlarla karşılaştırır. Yeni süreli oyun buraya da yazılır.
export const RACES = {
  slice: [60, 80], swing: [90, 120], harvest: [60, 110], merge: [120, 450], shield: [120, 50], strider: [75, 55],
  racer: [90, 32], hopper: [75, 100], helix: [90, 90], climber: [90, 80], meteor: [90, 150], jetpack: [90, 340],
  rhythm: [90, 140], leap: [90, 90], bowling: [90, 100], hoops: [90, 70], golf: [90, 55], penalty: [90, 50],
  sled: [90, 260], soar: [90, 300], dash: [90, 185], barrel: [90, 130], trial: [90, 100], park: [90, 160],
  escort: [90, 120], hole: [90, 200], dew: [90, 90], area: [90, 200], patrol: [90, 180], lander: [90, 90],
  angler: [90, 90], archer: [90, 170], billiard: [90, 50], pinball: [90, 75], clump: [90, 250], marble: [90, 150],
  bike: [90, 120], sprinkler: [120, 150], halo: [120, 130], voxel: [120, 110], beacon: [150, 150], glimmer: [120, 100],
  globe: [180, 90], orchard: [120, 60], cottage: [120, 60], bistro: [120, 170], pamper: [120, 160], chick: [120, 45], frogs: [120, 50],
};
