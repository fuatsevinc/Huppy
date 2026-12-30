// sec.sh parçalarını secim.json'a birleştirir: node tools/tanitim/birlestir.mjs /tmp/secim-*.json
// Anlatım oyunun ilk sürümüne göre yazıldığı için, iyi oynanıyorsa ilk sürüm seçilir.
import { readFileSync, writeFileSync } from 'node:fs'; import { GAMES } from '../../src/engine/games.js'; import '../../src/data/catalog.js';
const all = {}; for (const f of process.argv.slice(2)) for (const [id, l] of Object.entries(JSON.parse(readFileSync(f)))) (all[id] ||= []).push(...l);
const first = id => GAMES.find(g => g.id === id)?.modes?.[0]?.id, score = (id, a) => a.v + (a.mode && a.mode === first(id) ? 4 : 0), out = {};
for (const id of Object.keys(all).sort()) { const b = all[id].reduce((p, q) => score(id, q) > score(id, p) ? q : p); out[id] = Object.fromEntries(['file', 'name', 'pace', 'seed', 'n', 'mode', 'kind'].filter(k => k in b).map(k => [k, b[k]])); if (b.mode && b.mode !== first(id)) console.log(id, b.mode, 'ilk sürüm:', first(id), 'puan', b.v, 'ilk sürümün en iyisi', Math.max(...all[id].filter(a => a.mode === first(id)).map(a => a.v))); }
writeFileSync(new URL('secim.json', import.meta.url), JSON.stringify(out, null, 0).replaceAll('},', '},\n')); console.log(Object.keys(out).length);
