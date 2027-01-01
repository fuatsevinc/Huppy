// Yıldız Terzisi'nin kuralları: her şekil, ipi koparmadan ve hiçbir yoldan iki kez geçmeden dikilebilir.
// at: yıldızların yeri (10'a 10 alan, y aşağı). rows: yollar, yıldız sıralarıyla. name: şeklin adı, lingo.js WORDS'teki resim.
const F = (name, at, rows) => { const A = at.split(' ').map(p => p.split(',').map(Number)), links = []; for (const r of rows.split(' ')) { const c = r.split('-').map(Number); for (let i = 1; i < c.length; i++) links.push([c[i - 1], c[i]]); } return { name, at: A, links, near: A.map((_, i) => links.flatMap(([a, b], l) => a === i ? [{ to: b, l }] : b === i ? [{ to: a, l }] : [])) }; };
const ring = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i + turn) / n * Math.PI * 2 - Math.PI / 2; return `${(5 + Math.cos(a) * r).toFixed(2)},${(5 + Math.sin(a) * r).toFixed(2)}`; }).join(' ');
export const FIGURES = {
  kolay: [
    F('h-balik', '.6,5 4.3,2.2 4.3,7.8 7,5 9.6,2.4 9.6,7.6', '0-1-3-2-0 3-4-5-3'),
    F('balon0', '5,.4 8.2,2.4 7.6,5.2 5,7 2.4,5.2 1.8,2.4 5,9.7', '0-1-2-3-4-5-0 3-6'),
    F('gemi', '.8,6.4 5,6.4 9.2,6.4 7.2,9.2 2.8,9.2 5,.8 8.2,4', '0-1-2-3-4-0 1-5-6-1'),
    F('roket', '5,.4 7.2,3.2 7.2,6.4 2.8,6.4 2.8,3.2 9.4,9.4 .6,9.4', '0-1-2-3-4-0 2-5-6-3'),
    F('s-tac', '1,8.8 9,8.8 9.6,2.6 7,5.6 5,1.4 3,5.6 .4,2.6', '0-1-2-3-4-5-6-0 3-5'),
    F('havuc', '5,9.7 2.6,4.2 5,3.8 7.4,4.2 3,.6 7,.6', '0-1-2-3-0 2-4-5-2'),
    F('kilit', '1.8,4.8 8.2,4.8 8.2,9.5 1.8,9.5 3,1 7,1', '0-1-2-3-0 0-4-5-1'),
    F('davul', '1,2.4 9,2.4 9,8.4 5,8.4 1,8.4', '0-1-2-3-4-0 0-3-1'),
    F('c-gunes-gozlugu', '.4,3.4 3.8,3.4 3.4,6.8 .9,6.8 6.2,3.4 9.6,3.4 9.1,6.8 6.6,6.8', '0-1-2-3-0 4-5-6-7-4 1-4'),
  ],
  orta: [
    F('y-kelebek', '5,3.2 5,7 1,.8 2,5 1.4,9.2 9,.8 8,5 8.6,9.2', '0-2-3-0 3-4-1-3 0-5-6-0 6-7-1-6 0-1'),
    F('yildiz', `${ring(5, 4.9)} ${ring(5, 2.1, .5)}`, '0-5-1-6-2-7-3-8-4-9-0 5-6-7-8-9-5'),
    F('c-semsiye', '5,.6 .5,5 2.9,4 5,5.2 7.1,4 9.5,5 5,9.4 2.9,8.6', '0-1-2-3-4-5-0 0-3-6-7'),
    F('h-tavsan', '2.8,5 5,4.6 7.2,5 8.4,7.5 5,9.7 1.6,7.5 2.2,.6 7.8,.6', '0-1-2-3-4-5-0 0-6-1-7-2'),
    F('h-tilki', '.8,.8 3.5,3.2 6.5,3.2 9.2,.8 9.2,5.4 5,9.6 .8,5.4 5,5.8', '0-1-2-3-4-5-6-0 1-7-2 1-6 2-4'),
    F('tren', '.6,1.6 3.6,1.6 3.6,4.8 6.9,4.8 9.5,4.8 9.5,8.6 3.6,8.6 .6,8.6 5.8,2 8,2', '0-1-2-3-4-5-6-7-0 2-6 3-8-9-3'),
    F('saat', `${ring(8, 4.7)} 5,5`, '0-1-2-3-4-5-6-7-0 0-8-2'),
    F('anahtar', '2.6,2 5,4.6 2.6,7.2 .3,4.6 7.2,4.6 9.7,4.6 7.2,7.4 9.7,7.4', '0-1-2-3-0 1-4-5-7-6-4'),
  ],
  zor: [
    F('araba', '.4,7 .4,4.6 2.9,4.6 3.9,1.6 6.7,1.6 7.7,4.6 9.7,4.6 9.7,7 7.2,7 2.8,7 1.7,9.4 3.9,9.4 6.1,9.4 8.3,9.4', '0-1-2-3-4-5-6-7-8-9-0 2-5 9-10-11-9 8-12-13-8'),
    F('uzum', '.8,1.2 3.6,1.2 6.4,1.2 9.2,1.2 2.2,3.9 5,3.9 7.8,3.9 3.6,6.6 6.4,6.6 5,9.3', '0-1-2-3-6-8-9-7-4-0 1-4-5-1 2-5-6-2 5-7-8-5'),
    F('y-kabak', '5,2.6 5,9.4 .4,6 3.4,6 6.6,6 9.6,6 3.9,.5 6.1,.5', '0-2-1-3-0-4-1-5-0 2-3-4-5 0-6-7-0'),
    F('s-tac', '.8,9.5 9.2,9.5 .8,6.6 9.2,6.6 .5,2.2 2.9,4.2 5,.6 7.1,4.2 9.5,2.2 5,6.8', '0-1-3-8-7-6-5-4-2-0 2-5-9-7-3-9-2 0-9-1'),
    F('roket', '5,.4 7.4,2.8 2.6,2.8 7.4,6.4 2.6,6.4 5,4.6 9.6,9.4 .4,9.4 5,8.2', '0-1-2-0 1-3-4-2 1-5-2 3-5-4 3-6-8-7-4 3-8-4'),
    F('h-balik', '.3,5 3,2 6,2.6 7.6,5 6,7.4 3,8 2.5,5 5,5 9.7,2.2 9.7,7.8', '0-1-2-3-4-5-0 0-6-1-7-5-6-7-3-8-9-3'),
    F('saat', `${ring(8, 4.8)} ${ring(4, 2.5)} 5,5`, '0-1-2-3-4-5-6-7-0 8-9-10-11-8 7-8-1-9-3-10-5-11-7 8-12-9'),
    F('davul', '1,3 9,3 9,8 1,8 5,3.2 3,7.4 7,7.4 5,.6 5,9.7', '0-4-1-2-6-5-3-0 0-5-4-6-1 0-7-1 2-8-3'),
  ],
};
// S: { used: dikilen yollar, path: gidilen yıldızlar, way: gidilen yolların sırası }
export const begin = () => ({ used: [], path: [], way: [] });
export const here = S => S.path.at(-1) ?? null;
export const exits = (f, S, i = here(S)) => i === null ? [] : f.near[i].filter(e => !S.used.includes(e.l));
export const done = (f, S) => S.used.length === f.links.length;
export const stuck = (f, S) => S.path.length > 0 && !done(f, S) && !exits(f, S).length;
export function go(f, S, to) { if (!S.path.length) return { used: [], path: [to], way: [] }; const e = exits(f, S).find(e => e.to === to); return e ? { used: [...S.used, e.l], path: [...S.path, to], way: [...S.way, e.l] } : S; }
export const back = S => S.path.length < 2 ? begin() : { used: S.used.slice(0, -1), path: S.path.slice(0, -1), way: S.way.slice(0, -1) };
// Kalan yollar buradan tek iple biter mi: tek sayıda yolu olan yıldızlar ve bağlılık yeter.
export function can(f, S) {
  const left = f.links.map((_, l) => l).filter(l => !S.used.includes(l)); if (!left.length) return true; const deg = f.at.map(() => 0); for (const l of left) for (const i of f.links[l]) deg[i]++; const odd = deg.flatMap((d, i) => d % 2 ? [i] : []), i = here(S); if (odd.length > 2 || i !== null && (!deg[i] || odd.length && !odd.includes(i))) return false;
  const seen = new Set([f.links[left[0]][0]]), todo = [...seen]; while (todo.length) { const a = todo.pop(); for (const e of f.near[a]) if (!S.used.includes(e.l) && !seen.has(e.to)) { seen.add(e.to); todo.push(e.to); } } return deg.every((d, k) => !d || seen.has(k));
}
// İyi adımlar: başlanacak ya da gidilecek yıldızlar. Boşsa geri dönmek gerekir.
export const good = (f, S) => (S.path.length ? exits(f, S).map(e => e.to) : f.at.map((_, i) => i)).filter(i => can(f, go(f, S, i)));
