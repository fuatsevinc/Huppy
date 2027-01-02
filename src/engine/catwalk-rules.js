// Robot Defilesi'nin kuralları: hangi yere ne giyilir, rafta hangi parçalar durur, kaç puan eder. Çizim yoktur, testler doğrudan kullanır.
// Parçalar robot tasarımının kendi parçalarıdır (src/data/kostum.js); burada hepsi açıktır, hiçbir şey alınmaz.
import { BACK, HEAD, SUIT, TRIM, write } from '../data/kostum.js';
// Rafta yalnızca resmi (df-*) çizilmiş parçalar durur; kostum.js listelerinde 'ari' ve sonrası mağazanın hayvan ve renk kostümleridir, burada yoktur.
const drawn = (list, none) => list.slice(0, list.findIndex(h => h[0] === 'ari')).map(h => h[0]).filter(h => h !== none);
export const ROWS = ['bas', 'kiyafet', 'sirt', 'renk'], NAMES = { bas: drawn(HEAD, 'yok'), kiyafet: drawn(SUIT, 'yok'), sirt: drawn(BACK, 'canta'), renk: TRIM };
// Yer: her rafta yakışanlar. near: yanlış sayılması haksız olacak parçalar, o yerde rafa hiç konmaz.
export const PLACES = {
  korsan: { bas: ['korsan'], kiyafet: ['cizgili'], near: [] },
  yangin: { bas: ['kask'], kiyafet: ['mont'], near: [] },
  kar: { bas: ['bere'], kiyafet: ['atki'], near: ['mont', 'sapka'] },
  mac: { bas: ['sapka'], kiyafet: ['forma'], near: ['bere', 'kulaklik', 'cizgili'] },
  uzay: { bas: ['cam'], kiyafet: ['uzay'], sirt: ['roket'], near: ['kask'] },
  kale: { bas: ['migfer', 'altin'], kiyafet: ['zirh', 'altin'], sirt: ['kalkan'], near: ['tac', 'pelerin'] },
  sihir: { bas: ['buyucu'], kiyafet: ['yildizli'], sirt: ['pelerin'], near: ['parti'] },
  peri: { bas: ['cicek'], kiyafet: ['tutu'], sirt: ['kelebek'], near: ['tac'] },
  dino: { bas: ['dino'], kiyafet: ['karin'], sirt: ['kuyruk'], near: ['ejderha', 'parti'] },
  kahraman: { bas: ['kahraman'], kiyafet: ['kahraman'], sirt: ['pelerin'], near: ['kask', 'roket'] },
};
export const MODES = { serbest: { rounds: 5, stars: [5, 10, 15] }, davet: { rounds: 6, stars: [6, 12, 18] }, hatirla: { rounds: 6, stars: [6, 12, 18] } };
export const need = mode => MODES[mode];
const mix = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Hatırlama turları: kaç raf, kaç seçenek, kaç saniye görünür
export const RECALL = [[2, 3, 4.5], [2, 4, 4.5], [3, 3, 5], [3, 4, 5], [4, 4, 6], [4, 4, 5]];
const easy = Object.keys(PLACES).filter(k => !PLACES[k].sirt), rich = Object.keys(PLACES).filter(k => PLACES[k].sirt);
const fill = (row, good, n, rnd, bad = []) => mix([...good, ...mix(NAMES[row].filter(v => !good.includes(v) && !bad.includes(v)), rnd).slice(0, n - good.length)], rnd);

// Bir defilenin bütün turları
export function plan(mode, rnd = Math.random) {
  if (mode === 'serbest') { const shelves = ROWS.map(r => { const a = mix(NAMES[r], rnd); return [...a, ...a, ...a]; }); return Array.from({ length: 5 }, (_, k) => ({ rack: Object.fromEntries(ROWS.map((r, i) => [r, shelves[i].slice(k * 4, k * 4 + 4)])) })); }
  if (mode === 'davet') return [...mix(easy, rnd).slice(0, 2), ...mix(rich, rnd).slice(0, 4)].map((place, k) => { const p = PLACES[place], n = k < 2 ? 3 : 4, rows = ROWS.filter(r => p[r]); return { place, rack: Object.fromEntries(rows.map(r => { const g = mix(p[r], rnd)[0]; return [r, fill(r, [g], n, rnd, [...p[r], ...p.near])]; })) }; });
  let last = ''; return RECALL.map(([rows, n, see]) => { const use = ROWS.slice(0, rows); let look; do look = Object.fromEntries(use.map(r => [r, mix(NAMES[r].slice(r === 'renk' ? 1 : 0), rnd)[0]])); while (use.some(r => look[r] === last[r])); last = look; return { look, see, rack: Object.fromEntries(use.map(r => [r, fill(r, [look[r]], n, rnd)])) }; });
}
// Parça bu turda doğru mu
export const fits = (round, row, v) => round.look ? round.look[row] === v : round.place ? PLACES[round.place][row]?.includes(v) ?? false : true;
export const answer = round => Object.fromEntries(Object.entries(round.rack).map(([r, l]) => [r, l.find(v => fits(round, r, v))]));
export const ready = (round, wear) => round.look || round.place ? Object.keys(round.rack).every(r => wear[r]) : Object.keys(wear).some(r => wear[r]);
export const wrong = (round, wear) => Object.keys(round.rack).filter(r => wear[r] && !fits(round, r, wear[r]));
// Serbestte giydirilen her raf bir puan (en çok 3); ötekilerde ilk denemede 3, sonra 2 ve 1.
export const points = (round, wear, tries) => round.look || round.place ? Math.max(1, 3 - tries) : Math.min(3, Object.values(wear).filter(Boolean).length);
// Giyilenlerin robot tasarımı kodu
export const code = wear => { const at = (l, v) => Math.max(0, l.findIndex(h => h[0] === v)); return write({ govde: 0, renk: Math.max(0, TRIM.indexOf(wear.renk)), isik: 0, bas: at(HEAD, wear.bas), kiyafet: at(SUIT, wear.kiyafet), sirt: at(BACK, wear.sirt) }); };
