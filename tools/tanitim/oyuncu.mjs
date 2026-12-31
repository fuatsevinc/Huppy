// Yapay oyuncu: tests/ içindeki kural testleri her oyunu zaten sonuna kadar oynar. Bu dosya o testleri insan hızına yavaşlatıp tek bir oyunu oynatan bir pakete çevirir.
// node'da en iyi oynayan testi seçmek (sec.mjs), sayfada görüntü çekmek (cek.mjs) için aynı kod kullanılır.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os';
const ROOT = new URL('../../', import.meta.url).pathname;
// Testlerin ölçüleri dik ekrana çevrilir; Game ve Touch sınıfları dışarıdan verilir.
export function source(file, node) {
  let s = readFileSync(ROOT + 'tests/' + file, 'utf8').replaceAll("'../src/", `'${ROOT}src/`);
  s = s.replace(/import (?:test|\{ test \}) from 'node:test';/, 'const test = (n, f) => globalThis.__test(n, f);').replace(/import assert from 'node:assert\/strict';/, 'const assert = new Proxy(() => {}, { get: () => () => {}, apply: () => {} });')
    .replaceAll('import.meta.url', `'file://${ROOT}tests/${file}'`);
  if (!node) s = s.replace(/import \{[^}]*\} from 'node:(fs|url|path)';/g, "const existsSync = () => true, readdirSync = () => [], readFileSync = () => Object.assign(new String(''), { buffer: new ArrayBuffer(0), byteOffset: 0 });");
  s = s
    .replace(/W = 1280, H = 720/g, 'W = 720, H = 1280').replace(/\b1280, 720\b/g, '720, 1280');
  s = s.replace(/import \{([^}]*)\bGame\b([^}]*)\} from '([^']*engine\/games\.js)';/, "import {$1Game as RealGame$2} from '$3'; const Game = globalThis.__wrap ? globalThis.__wrap.game(RealGame) : RealGame;")
    .replace(/import \{([^}]*)\bTouch\b([^}]*)\} from '([^']*engine\/touch\.js)';/, "import {$1Touch as RealTouch$2} from '$3'; const Touch = globalThis.__wrap ? globalThis.__wrap.touch(RealTouch) : RealTouch;");
  if (file.startsWith('games')) s += `\nglobalThis.window ??= globalThis;\n` + readFileSync(ROOT + 'tools/tanitim/surucu.js', 'utf8') + '\n' + readFileSync(ROOT + 'tools/tanitim/ek.js', 'utf8');
  // Hayvan hikâyeleri: testin yapay oyuncusu ilk hikâyeyi baştan sona oynar.
  if (file.startsWith('yaban')) s += `\nfor (const id of WILD) test('tanıtım: ' + id, () => run(id, '1-1', true, 720, 1280));`;
  return s;
}
// Zaman tutucu ve insan eli. hız: 0 testin kendi hızı, 1 parmak gezer, basar, bekler.
export const WRAP = `
(() => {
  const STOP = globalThis.__STOP = { stop: true }, hyp = Math.hypot, DT = 1 / 60; let now = null;
  globalThis.__human = (T, slow) => {
    const t = T, press = t.press, move = t.move, release = t.release, key = t.key, at = { x: 0, y: 0, down: 0, on: false }; const run = s => { const g = t.__g || now; if (!g || g.over) return; for (let i = 0; i < s * 60; i++) g.update(DT, g.def.body ? [] : t.hands(g, DT)); };
    if (!slow) { t.press = (id, x, y, m) => { t.finger = { x, y, on: true }; return press.call(t, id, x, y, m); }; t.move = (id, x, y, m) => { t.finger = { x, y, on: true }; return move.call(t, id, x, y, m); }; t.release = id => { if (t.finger) t.finger = { ...t.finger, on: false }; return release.call(t, id); }; return t; }
    const glide = (id, x, y, s, m) => { const a = { x: at.x, y: at.y }, n = Math.max(1, Math.round(s * 60)); for (let i = 1; i <= n; i++) { const k = i / n, e = k * k * (3 - 2 * k); at.x = a.x + (x - a.x) * e; at.y = a.y + (y - a.y) * e; t.finger = { x: at.x, y: at.y, on: at.on }; if (at.on) move.call(t, id, at.x, at.y, m); run(DT); } };
    t.press = (id, x, y, m) => { const g = now, d = hyp(x - at.x, y - at.y) / (g?.U || 720); if (!at.on) { if (!at.x) { at.x = (g?.W || 720) * .6; at.y = (g?.H || 1280) * .8; } glide(id, x, y, .22 + Math.min(.4, d * .35)); } at.on = true; at.x = x; at.y = y; at.down = 0; t.finger = { x, y, on: true }; press.call(t, id, x, y, m); run(.07); };
    t.move = (id, x, y, m) => { const d = hyp(x - at.x, y - at.y) / (now?.U || 720); if (!at.on) { at.x = x; at.y = y; return move.call(t, id, x, y, m); } if (d > .03) glide(id, x, y, Math.min(.7, .12 + d * .7), m); at.x = x; at.y = y; t.finger = { x, y, on: true }; move.call(t, id, x, y, m); };
    t.release = id => { if (at.on) run(.06); at.on = false; t.finger = { ...at, on: false }; const r = release.call(t, id); return r; };
    t.key = (k, d, g) => { if (d) run(.35); return key.call(t, k, d, g); };
    return t;
  };
  globalThis.__setGame = g => { now = g; };
})();`;
// Testlerin en üstündeki `const X = await import('…')` satırları tarayıcı paketinde çalışmaz, düz import'a çevrilir.
const still = s => { const up = []; s = s.replace(/^(?:const|let) .*await import\(.*$/gm, l => l.replace(/await import\((['"][^'"]+['"])\)/g, (_, q) => (up.push(`import * as __ust${up.length} from ${q};`), `__ust${up.length - 1}`))); return up.join('\n') + '\n' + s; };
export async function bundle(file, format = 'esm') {
  const { rolldown } = await import('rolldown'), dir = mkdtempSync(tmpdir() + '/oyuncu-'), f = dir + '/' + file.replace('.test', ''); writeFileSync(f, still(source(file, format === 'esm')));
  const b = await rolldown({ input: f, platform: format === 'esm' ? 'node' : 'browser', onLog: () => {}, plugins: [{ name: 'kok', load: q => q === '\0bos' ? 'export default {}; export const spawnSync = () => ({}), execFileSync = () => "", tmpdir = () => "", join = () => "", fileURLToPath = () => "";' : null, resolveId: q => format !== 'esm' && (q.startsWith('node:') || q === 'sharp') ? '\0bos' : q.startsWith('/src/') || q.startsWith('/tools/') ? ROOT + q.slice(1) : null }], resolve: { modules: [ROOT + 'node_modules'] } }); const out = (await b.generate({ format, name: 'OYUNCU', codeSplitting: false })).output[0].code; await b.close(); return out;
}
