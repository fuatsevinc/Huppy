// Taraftarı güldür oyununun seslendirilecek bütün sözlerini {dil: [söz]} olarak yazar. Kullanım: node tools/ses/sozler.mjs > sozler.json
import { FOOD, LINES, TEAMS } from '../../src/engine/fan-lines.js';
console.log(JSON.stringify(Object.fromEntries(Object.keys(LINES).map(l => [l, [...Object.values(LINES[l]).flat(), ...TEAMS[l].flatMap(t => t.lines), ...FOOD[l].lines]]))));
