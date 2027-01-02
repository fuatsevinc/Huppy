// Parmak Yayı'nın bölümleri ve yaramazları. Tahta, köy evi ve kuyuların yeri hamlet-levels.js ile aynıdır; burada uzun yön oyuncudan uzağa gider.
// waves: dalgalar, her harf bir yaramaz. gap: aynı dalgadakilerin arası, every: önceki dalga bitmese de yenisinin geldiği süre (saniye). gift: hediye balonu kaçıncı saniyede.
import { FOES } from './hamlet-levels.js';
// fly: uçar. load: taşıdığı yaramaz. pts: puan. Yürüyenlerin gövdesi Masamdaki Köy'ünkidir.
export const KIND = {
  c: { ...FOES.c, hp: 1, v: .66, pts: 5 }, h: { ...FOES.h, hp: 1, v: 1.12, pts: 7 }, z: { ...FOES.z, hp: 1, shell: 3, v: .6, pts: 10 }, d: { ...FOES.d, hp: 6, v: .4, pts: 20 },
  u: { k: 'kanat', fly: true, hp: 1, v: .86, big: 1, pts: 8 }, k: { k: 'tasiyan', fly: true, load: 'c', hp: 2, v: .74, big: 1.25, pts: 12 }, E: { k: 'koca', fly: true, boss: true, hp: 14, v: .9, big: 2.5, pts: 60 },
};
const L = (hint, waves, more = {}) => ({ hint, waves, wells: 1, gap: 1.3, every: 13, first: 2.5, gift: 0, ...more });
const RAW = [
  L(0, ['c', 'c', 'cc', 'ccc'], { every: 11 }),
  L(0, ['cc', 'cc', 'ccc', 'ccc'], { wells: 2, every: 11 }),
  L(1, ['u', 'u', 'cu', 'uu', 'cuc']),
  L(2, ['cc', 'ccc', 'cuc', 'cccc'], { gap: 1.0 }),
  L(5, ['h', 'hc', 'hh', 'chh', 'hhh']),
  L(8, ['cc', 'cuc', 'ccc', 'cucu', 'cccc'], { wells: 2, gift: 12 }),
  L(3, ['c', 'zc', 'cc', 'zcc', 'zz'], { every: 15 }),
  L(4, ['z', 'zc', 'uzc', 'hzh', 'zzc'], { wells: 2, every: 14 }),
  L(6, ['k', 'ck', 'uk', 'kk', 'ckc'], { every: 15 }),
  L(9, ['cc', 'Ec', 'cuc'], { every: 26, gift: 14 }),
  L(11, ['ccc', 'chc', 'cucu', 'hhh', 'cccuu'], { wells: 2, gap: 1.1 }),
  L(7, ['cc', 'd', 'hcc', 'dc', 'chch'], { every: 17, gift: 20 }),
  L(6, ['uu', 'kc', 'kuk', 'chh', 'kkc'], { wells: 2, every: 15 }),
  L(4, ['zc', 'zz', 'huz', 'zcz', 'zzh'], { wells: 2, every: 14, gift: 18 }),
  L(10, ['cc', 'cuc', 'uuc', 'hhc', 'cuuh'], { wells: 2, night: true }),
  L(5, ['hh', 'hhh', 'huh', 'hhhh', 'huhuh'], { wells: 3, gap: .9 }),
  L(7, ['dc', 'zcu', 'dh', 'kcc', 'dd'], { wells: 2, every: 18, gift: 16 }),
  L(1, ['uuu', 'ukc', 'uuuu', 'kuk', 'uuuuc'], { wells: 3, every: 14 }),
  L(11, ['czc', 'hhu', 'zkz', 'chuc', 'hzhu'], { wells: 3, every: 14, gift: 15 }),
  L(9, ['ccu', 'Ecc', 'hh', 'dc'], { wells: 2, every: 24, gift: 12 }),
  L(3, ['zc', 'zhz', 'dcc', 'zzu', 'zcd'], { wells: 2, every: 15, gift: 20 }),
  L(5, ['hhc', 'hhhu', 'khh', 'hhhhh', 'huhkh'], { wells: 3, gap: .85, every: 13 }),
  L(10, ['cuc', 'kuc', 'hhuu', 'zcz', 'dkc'], { wells: 3, night: true, every: 15, gift: 16 }),
  L(6, ['kk', 'kck', 'uku', 'kkk', 'kkch'], { wells: 3, every: 15 }),
  L(7, ['dh', 'dcu', 'ddc', 'hzh', 'dkd'], { wells: 3, every: 18, gift: 14 }),
  L(11, ['cchh', 'uzuz', 'hhkc', 'dcc', 'chuzh'], { wells: 3, gap: .95, every: 14, gift: 18 }),
  L(4, ['zzz', 'zuz', 'zzk', 'hzhz', 'dzz'], { wells: 3, every: 16, gift: 14 }),
  L(10, ['huh', 'uuku', 'hhhz', 'kdk', 'uuuhh'], { wells: 3, night: true, every: 15, gift: 15 }),
  L(5, ['hhhh', 'uuuu', 'zzkc', 'dhh', 'khuk', 'hhhuuu'], { wells: 3, gap: .85, every: 15, gift: 16 }),
  L(16, ['chuc', 'dhh', 'Ecu', 'kzk', 'dEh'], { wells: 3, every: 24, gift: 12, night: true }),
];
// Yol ilerledikçe dalgalar kalabalıklaşır ve sıklaşır: dalganın harfleri baştan yinelenir. Koca kanatlı ve dev yinelenmez.
const grow = (s, n) => { const bag = [...s].filter(c => c !== 'E' && c !== 'd'), more = Math.round(s.length * (.25 + n * .034)); return bag.length ? s + Array.from({ length: more }, (_, i) => bag[i % bag.length]).join('') : s; };
export const LEVELS = RAW.map((D, n) => ({ ...D, waves: n < 2 ? D.waves : D.waves.map(s => grow(s, n)), gap: D.gap * (1 - n * .012), every: D.every * (1 - n * .009) }));
// Sonsuz: dalga no'dan kurulur, giderek kalabalıklaşır. Sakin: yavaş ve az, can gitmez.
export const ENDLESS = L(16, [], { wells: 3, every: 15, gift: 18 });
export const endlessTwang = i => { const bag = i < 2 ? 'c' : i < 4 ? 'ccu' : i < 7 ? 'chucz' : 'chukzhuc', s = i % 6 === 5 ? ['d'] : []; if (i % 10 === 9) s.push('E'); let p = 2 + i * .62 - s.length * 2; for (let n = 0; p > 0 && s.length < 16; n++) { const k = bag[(n * 5 + i * 3) % bag.length]; s.push(k); p -= k === 'z' || k === 'k' ? 1.6 : 1; } return s.join(''); };
export const CALM = L(0, ['c', 'c', 'u', 'cc', 'cu', 'uu', 'ccc', 'cuc', 'kc', 'cucu'], { every: 60, gap: 2.4, slow: .6, gift: 20, calm: true });
