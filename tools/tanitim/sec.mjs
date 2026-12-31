// Sonsuz döngüye giren testte takılan süreci sec.sh yeniden başlatır, kaldığı yerden sürer.
// Her oyunu en iyi oynayan testi bulur: node tools/tanitim/sec.mjs [parça] [kaç parça] [oyunlar] → secim-<parça>.json
import { writeFileSync, readFileSync, existsSync, mkdtempSync, renameSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { bundle, WRAP } from './oyuncu.mjs';
const [, , part = 0, of = 1, only = '', OUT = '/tmp/secim'] = process.argv, EK = process.env.EK, FILES = ['games.test.mjs', 'yaban.test.mjs'], SEC = 42; let LIST = []; (0, eval)(WRAP);
let made = 0, mon = [], paceOn = 0; let alt = 77; const aside = f => { const r = Math.random; Math.random = () => (alt = alt * 48271 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = r; } };
const real = performance.now.bind(performance); let t0 = 0;
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.__test = (n, f) => LIST.push([n, f]);
globalThis.__wrap = {
  game: R => new Proxy(R, { construct(R, [id, W, H, sound, pick = {}]) {
    const no = made++;
    const g = aside(() => new R(id, W, H, null, pick)); if (!pick.touch) return g; const m = { no, id, mode: g.mode?.id, kind: g.kind?.id, t: 0, n: mon.length, W, H, log: [], lost: 0, lives: g.lives }; mon.push(m); const up = g.update; if (mon.length > 14) throw __STOP; __setGame(g);
    g.update = function (dt, h) { up.call(g, dt, h); __setGame(g); if (!(dt > 0)) return; m.t += dt; if (g.lives < m.lives) m.lost++; m.lives = g.lives; if (g.over) m.over ??= m.t; const s = g.score; if (s !== m.s) { m.s = s; m.log.push([+m.t.toFixed(2), s]); } if (m.t > SEC || real() - t0 > 6000) throw __STOP; };
    return g; } }),
  touch: R => new Proxy(R, { construct(R, a) { return __human(new R(...a), paceOn); } }),
};
const dir = mkdtempSync(tmpdir() + '/sec-'), AT = `${OUT}-${part}.at`, SAVE = `${OUT}-${part}.json`, best = existsSync(SAVE) ? JSON.parse(readFileSync(SAVE)) : {}; let from = existsSync(AT) ? +readFileSync(AT, 'utf8') + 1 : 0, no = -1;
const save = () => { for (const id in best) best[id] = best[id].sort((a, b) => b.v - a.v).slice(0, 8); writeFileSync(SAVE, JSON.stringify(best)); };
for (const file of FILES) {
  LIST = []; const f = `${dir}/${file}`; writeFileSync(f, await bundle(file)); await import(f); const L = LIST; let k = 0;
  for (const [i, [name, fn]] of L.entries()) { if (EK && !name.startsWith('tanıtım')) continue; if (only && !only.split(',').some(o => String(fn).toLowerCase().includes(o))) continue; if (i % of != part) continue; if (++no < from) continue; writeFileSync(AT, String(no)); if (no % 8 === 0) save();
    for (const pace of [0, 1]) for (const seed of [3]) {
      mon = []; made = 0; alt = 77; paceOn = pace; let q = seed * 7919; const old = Math.random; Math.random = () => (q = q * 48271 % 2147483647) / 2147483647; t0 = real();
      try { await fn(); } catch (e) { if (e !== __STOP && name.startsWith('tanıtım') && !pace) console.log(name, e.stack?.slice(0, 300)); } Math.random = old;
      for (const m of mon) { const ek = name.startsWith('tanıtım'); if (m.W > m.H || m.W / m.H < .5 || m.t < 9 || ek && (pace || name !== 'tanıtım: ' + m.id)) continue; const L = m.log.filter(l => l[0] > 0), b = new Set(L.filter(l => l[0] < 24).map(l => l[0] / 2 | 0)), end = m.over ?? m.t, len = Math.min(24, end), fast = L.filter(l => l[0] < 24).length / len;
        const v = b.size * (len / 24) - m.lost * 1.5 - (fast > 2.5 ? 3 : 0) - (len < 20 ? 3 : 0) + (pace ? .5 : 0) - (m.W !== 720 ? .6 : 0) - m.n * .05 + (ek ? 50 : 0);
        (best[m.id] ||= []).push({ v: +v.toFixed(2), file, name, pace, seed, n: m.no, mode: m.mode, kind: m.kind, W: m.W, H: m.H, end: +end.toFixed(1), lost: m.lost, s: m.s, puan: L.length }); }
    } }
}
save(); writeFileSync(`${OUT}-${part}.bitti`, ''); process.exit(0);
