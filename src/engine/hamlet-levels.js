// Masamdaki Köy'ün bölümleri, binaları ve yaramazları. Üç diyar (yeşil vadi, sonbahar ormanı, kar köyü), onar bölüm; her bölüm bir köy işi ya da yeni bir tür getirir.
// goal: toplanacak malzeme, kurulacak bina, nüfus, atlatılacak dalga ya da kuyuya atılacak yaramaz. t: üç yıldızın süresi (saniye).
// nodes: haritadaki kaynaklar (a ağaç, c çalı, k kaya, m altın madeni), yakından uzağa. wells: kuyu sayısı. waves: dalgalar; first ilk dalganın, every dalgalar arasının saniyesi. Liste bitince son dalga yinelenir.
export const LONG = 7, WIDE = 4.5, HALL = { u: -4.7, v: 0 };
export const WELLS = [[5.7, 0], [5.3, -3.2], [5.3, 3.2]];
// cost: fiyat, work: kaç köylü saniyesinde biter, r: yerde kapladığı yarıçap.
export const BUILD = {
  ev: { cost: { odun: 8 }, work: 6, r: .95, room: 3 }, ambar: { cost: { odun: 10 }, work: 6, r: 1 }, tarla: { cost: { odun: 6 }, work: 4, r: 1.1 }, kule: { cost: { odun: 8, tas: 6 }, work: 8, r: .8 },
  talim: { cost: { odun: 10, tas: 6 }, work: 8, r: 1.05 }, anit: { cost: { odun: 30, tas: 30, altin: 20 }, work: 30, r: 1.25 },
};
export const CARDS = { koylu: { cost: { yemek: 5 } }, ...BUILD }, GOODS = ['odun', 'tas', 'yemek', 'altin'];
export const NODES = { a: { k: 'agac', good: 'odun', r: .95, stock: 30 }, c: { k: 'cali', good: 'yemek', r: .8, stock: 24 }, k: { k: 'kaya', good: 'tas', r: .85, stock: 40 }, m: { k: 'maden', good: 'altin', r: .95, stock: 1e9 } };
// Yaramazlar: hp dayanma, v hız, big boy, gold kazandırdığı altın. heavy: yarı yorulmadan elle kalkmaz. barrel: ok işlemez.
export const FOES = { c: { k: 'cin', hp: 3, v: .62, big: 1, gold: 1 }, h: { k: 'kosucu', hp: 2, v: 1.15, big: .88, gold: 1 }, z: { k: 'ficili', hp: 4, v: .52, big: 1.05, gold: 2, barrel: true }, d: { k: 'dev', hp: 14, v: .36, big: 1.75, gold: 5, heavy: true } };
const ALL = ['koylu', 'ev', 'ambar', 'tarla', 'kule', 'talim'], L = (hint, t, goal, nodes, more = {}) => ({ hint, t, goal, nodes, folk: 3, room: 4, start: {}, cards: ALL, wells: 0, waves: null, first: 22, every: 26, ...more });
export const LEVELS = [
  L(6, 20, { odun: 12 }, 'aac', { cards: [] }),
  L(7, 30, { ev: 1, odun: 15 }, 'aac', { cards: ['ev'], start: { odun: 2 } }),
  L(8, 50, { nufus: 6, yemek: 15 }, 'acca', { cards: ['koylu', 'ev'], start: { odun: 4 } }),
  L(9, 45, { kuyu: 4, odun: 15 }, 'aacc', { cards: ['koylu', 'ev'], wells: 1, waves: ['c', 'c', 'cc'], first: 8, every: 13, folk: 4 }),
  L(10, 55, { ambar: 1, tas: 18 }, 'acckk', { cards: ['koylu', 'ev', 'ambar'], folk: 4, start: { odun: 4 } }),
  L(11, 45, { odun: 36, yemek: 18 }, 'aaacc', { cards: ['koylu', 'ev', 'ambar'], folk: 6, room: 7, wells: 1, waves: ['cc'], first: 24, every: 24 }),
  L(12, 80, { kule: 1, dalga: 3 }, 'aackk', { cards: ['koylu', 'ev', 'ambar', 'kule'], folk: 4, wells: 1, waves: ['cc', 'ccc', 'cccc'], first: 34, every: 22, start: { odun: 6, tas: 3 } }),
  L(13, 80, { tarla: 2, nufus: 8 }, 'aaack', { cards: ['koylu', 'ev', 'ambar', 'tarla', 'kule'], folk: 4, wells: 1, waves: ['cc', 'ccc'], first: 40, every: 26, start: { odun: 6 } }),
  L(14, 80, { dalga: 4 }, 'aacckk', { cards: ['koylu', 'ev', 'ambar', 'tarla', 'kule'], folk: 5, room: 6, wells: 1, waves: ['hh', 'chh', 'hhh', 'chhh'], first: 26, every: 20, start: { odun: 8, tas: 6 } }),
  L(21, 125, { anit: 1 }, 'aackkm', { cards: ['koylu', 'ev', 'ambar', 'tarla', 'kule', 'anit'], folk: 6, room: 7, wells: 1, waves: ['cc', 'chh', 'cccc'], first: 40, every: 30, start: { odun: 10, tas: 6, yemek: 5 } }),
  L(16, 60, { altin: 36, ev: 2 }, 'aacmm', { folk: 5, cards: ['koylu', 'ev', 'ambar', 'tarla', 'kule'], wells: 1, waves: ['chh', 'hhh'], first: 30, every: 26, start: { odun: 4 } }),
  L(17, 95, { talim: 1, dalga: 3 }, 'aacckk', { folk: 5, room: 6, wells: 1, waves: ['ccc', 'cchh', 'ccchh'], first: 44, every: 22, start: { odun: 8, tas: 4 } }),
  L(20, 95, { dalga: 4 }, 'aackkc', { folk: 6, room: 7, wells: 2, waves: ['ccc', 'cccc', 'chch', 'ccchh'], first: 30, every: 21, start: { odun: 8, tas: 6 } }),
  L(23, 85, { nufus: 12, yemek: 30 }, 'aaacck', { folk: 5, room: 6, wells: 1, waves: ['ccc', 'hhh', 'cchh'], first: 34, every: 26, start: { odun: 6 } }),
  L(18, 95, { dev: 2, kule: 2 }, 'aackkc', { folk: 6, room: 7, wells: 1, waves: ['ccc', 'd', 'cchh', 'dc'], first: 32, every: 26, start: { odun: 10, tas: 8 } }),
  L(10, 90, { tas: 60, odun: 60 }, 'acakkkc', { folk: 6, room: 7, wells: 2, waves: ['ccc', 'chhh', 'cccch'], first: 36, every: 24, start: { odun: 4 } }),
  L(22, 110, { dalga: 5 }, 'aacckk', { night: true, folk: 6, room: 7, wells: 2, waves: ['ccc', 'chh', 'hhhh', 'cccch', 'cchhh'], first: 30, every: 19, start: { odun: 12, tas: 9 } }),
  L(9, 75, { kuyu: 14 }, 'aacck', { folk: 6, room: 7, wells: 3, waves: ['cccc', 'cchh', 'ccccc', 'hhhcc'], first: 10, every: 15, start: { odun: 6, tas: 4 } }),
  L(19, 95, { dalga: 4, ambar: 1 }, 'aackkm', { folk: 6, room: 7, wells: 2, waves: ['ccz', 'zzc', 'czhh', 'zzcc'], first: 30, every: 22, start: { odun: 10, tas: 6 } }),
  L(21, 135, { anit: 1, ev: 2 }, 'aackkmc', { cards: [...ALL, 'anit'], folk: 7, room: 8, wells: 2, waves: ['ccc', 'chz', 'cchh', 'dc', 'zzhh'], first: 44, every: 30, start: { odun: 10, tas: 8, yemek: 5 } }),
  L(13, 60, { tarla: 3, yemek: 90, ev: 2 }, 'aaakk', { folk: 6, room: 7, wells: 1, waves: ['chh', 'czc', 'hhhc'], first: 34, every: 24, start: { odun: 12 } }),
  L(20, 120, { dalga: 5 }, 'aacckkm', { folk: 7, room: 8, wells: 3, waves: ['cccc', 'chhc', 'zccz', 'hhhcc', 'czhcc'], first: 30, every: 20, start: { odun: 12, tas: 8 } }),
  L(18, 125, { dev: 2, talim: 1 }, 'aacckk', { folk: 7, room: 8, wells: 2, waves: ['ccc', 'dc', 'cchh', 'dcc', 'dhh'], first: 32, every: 25, start: { odun: 12, tas: 8 } }),
  L(14, 115, { dalga: 5, altin: 20 }, 'aackkm', { folk: 7, room: 8, wells: 2, waves: ['hhh', 'hhhh', 'hhhcc', 'hhhhh', 'hhhhzz'], first: 26, every: 18, start: { odun: 12, tas: 9 } }),
  L(22, 130, { dalga: 5, nufus: 11 }, 'aacckkm', { night: true, folk: 7, room: 8, wells: 3, waves: ['cccc', 'zhhc', 'dc', 'hhhcc', 'dccc'], first: 32, every: 21, start: { odun: 12, tas: 8, yemek: 5 } }),
  L(11, 170, { odun: 70, tas: 50, altin: 30 }, 'aackkmm', { folk: 9, room: 10, wells: 2, waves: ['ccc', 'chzh', 'hhhh', 'dccc'], first: 30, every: 22, start: { odun: 8 } }),
  L(9, 100, { kuyu: 20 }, 'aackk', { folk: 7, room: 8, wells: 3, waves: ['ccccc', 'chhhc', 'cczzc', 'hhhhcc', 'dhhcc'], first: 10, every: 15, start: { odun: 8, tas: 6 } }),
  L(15, 140, { dalga: 6 }, 'aacckkm', { folk: 8, room: 9, wells: 3, waves: ['zzc', 'zccc', 'zzhh', 'dcc', 'zzccc', 'dzhh'], first: 30, every: 20, start: { odun: 14, tas: 10 } }),
  L(22, 165, { dalga: 7 }, 'aacckkm', { night: true, folk: 8, room: 9, wells: 3, waves: ['cccc', 'hhhh', 'zczc', 'dccc', 'hhhhcc', 'dzhh', 'ddccc'], first: 30, every: 19, start: { odun: 14, tas: 12 } }),
  L(21, 185, { anit: 1, dalga: 6 }, 'aacckkm', { cards: [...ALL, 'anit'], folk: 8, room: 9, wells: 3, waves: ['cccc', 'chzh', 'hhhh', 'dcc', 'zzhhc', 'dchh', 'hhhccc', 'dzcc'], first: 42, every: 28, start: { odun: 14, tas: 10, yemek: 5 } }),
];
// Sonsuz savunma: dalga no'dan kurulur. Sakin köy: yaramaz yok, köyün dilekleri sırayla gelir.
export const ENDLESS = L(15, 0, {}, 'aacckkm', { folk: 6, room: 7, wells: 3, first: 26, every: 21, start: { odun: 12, tas: 8, yemek: 5 }, waves: [] });
export const CALM = L(6, 0, {}, 'aacckkm', { folk: 4, room: 5, cards: [...ALL, 'anit'], start: { odun: 8, tas: 4, yemek: 5 } });
export const WISHES = [{ odun: 9 }, { ev: 1 }, { yemek: 9 }, { nufus: 6 }, { tarla: 1 }, { tas: 12 }, { ambar: 1 }, { nufus: 8, ev: 2 }, { kule: 1 }, { altin: 15 }, { talim: 1 }, { nufus: 10 }, { anit: 1 }];
export const endlessWave = i => { const s = []; let p = 2 + i * 1.15 + (i > 6 ? (i - 6) * 1.1 : 0); if (i % 4 === 3) { s.push('d'); p -= 4; } if (i > 11 && i % 4 === 1) { s.push('d'); p -= 4; } const bag = i < 2 ? 'c' : i < 4 ? 'cch' : 'cchz'; for (let n = 0; p > 0 && s.length < 22; n++) { const k = bag[(n * 7 + i * 3) % bag.length]; s.push(k); p -= k === 'z' ? 1.6 : 1; } return s.join(''); };
