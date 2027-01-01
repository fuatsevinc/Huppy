// Oyunların sesli okuduğu bütün yazılar: phrases('tr') → [{ text, say?, coskulu? }]. say: ekrandaki yazıdan farklı okunması gereken hali. coskulu: heyecanla söylenir.
// Yeni bir oyun speak() kullanırsa cümleleri buraya da eklenir; tests/ses.test.mjs kayıtların tam olduğunu denetler.
import { existsSync, readdirSync } from 'node:fs';
import { setTexts } from '../../src/i18n/oyun.js';
import { SPOKEN, clipName } from '../../src/engine/clips.js';
import { NAMES } from '../../src/engine/onset.js';
import { WORDS } from '../../src/engine/lingo.js';
import { WORDS as SYLLABLES } from '../../src/engine/syllables.js';
import { BEINGS, linkText, might, plant } from '../../src/engine/chain.js';
import { ATOMS, MOLECULES, counts, lines } from '../../src/engine/molecule.js';
// Kırılan pencerelerde sayılan sayılar: [cam sayısı, adım] (panes.js, rounds ve steps).
const PANES = [[15, 1], [12, 2], [15, 5], [18, 3]];
const YABAN = new URL('../../src/i18n/yaban/', import.meta.url), wild = {};
for (const f of readdirSync(YABAN).filter(f => f.endsWith('.js'))) wild[f] = (await import(new URL(f, YABAN))).default;
const play = {}; for (const l of SPOKEN) play[l] = (await import(`../../src/i18n/diller/${l}.js`)).default.play;
export function phrases(lang) {
  const T = play[lang]; globalThis.document ??= undefined; setTexts(T); const out = new Map(), add = (text, say, coskulu) => { if (text && !out.has(clipName(text))) out.set(clipName(text), { text, ...(say && { say }), ...(coskulu && { coskulu }) }); };
  const up = s => s.replace(/(^|[.!?。] *)(\p{Ll})/gu, (_, a, b) => a + b.toLocaleUpperCase(lang));
  for (const o of NAMES[lang]) add(o.word); for (const w of Object.values(WORDS[lang])) add(w); for (const w of SYLLABLES[lang]) add(w.parts.join(lang === 'vi' ? ' ' : ''));
  for (const s of [T.weatherShift, ...T.weatherWords, ...Object.values(T.weatherWhy), ...T.shapeNames, ...T.paintNames, ...T.splitSay, ...T.circuitSay, ...Object.values(T.homesWhy), ...T.elements, ...T.elementsMore]) add(s);
  for (let n = 1; n <= 20; n++) add(String(n)); for (const [n, step] of PANES) for (let k = 1; k <= n; k++) add(String(k * step)); for (const s of Object.values(T.iqAsk)) add(s);
  add(T.eyesWords.at(-1)); T.eyesNames.forEach((n, i) => { if (i < 5) add(T.eyesWords[i]); add(`${n}: ${T.eyesFacts[i]}`); add(T.eyesWords.at(-2).replace('{a}', n)); }); add(T.eyesWords.at(-3));
  const M = T.chainMore, w = T.chainWords, E = T.chainEats; for (const s of [w[0], w[2], w[4], w[5], M[5]]) add(up(s));
  BEINGS.forEach((k, i) => { { const t = up(M[4].replace('{x}', T.beings[i])); add(t, t.replace(/\s?[:：]\s?/, lang === 'ja' ? '。' : '... ')); } if (E.who[i]) for (const q of [0, 1]) add(up(M[q].replace('{a}', E.who[i]))); });
  // İki canlının aynı yerde yaşadığı bağlar; "yemez" cümleleri yalnızca bitki olmayan için kurulur.
  for (const a of BEINGS) if (!plant(a)) for (const b of BEINGS) if (a !== b && BEINGS.indexOf(a) < 10 === BEINGS.indexOf(b) < 10) { if (might(a, b)) { add(up(linkText(a, b))); for (const q of [2, 3]) add(up(linkText(a, b) + M[q])); } else add(up(linkText(a, b, false))); }
  for (const s of Object.values(T.keeperSay).flat()) add(s, null, true);
  for (const s of [...T.molFacts, T.molSay[0], T.molSay[1]]) add(s);
  MOLECULES.forEach(m => add(`${Object.entries(counts(m)).map(([e, n]) => `${e}: ${n}`).join(',  ')}  =  ${m.f.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d])}`, `${Object.entries(counts(m)).map(([e, n]) => `${T.elements[{ H: 1, C: 6, N: 7, O: 8 }[e] - 1]}, ${n}`).join('. ')}.`));
  const need = new Set(MOLECULES.flatMap(m => m.atoms.map((_, i) => lines(m, i)))); for (const n of need) for (const a of Object.values(ATOMS)) if (a.arms !== n) add(T.molSay[2].replace('{n}', n).replace('{m}', a.arms));
  for (const f in wild) for (const story of Object.values(wild[f][lang])) story.forEach(s => add(s));
  return [...out.values()];
}
// node tools/ses/sozler.mjs [--eksik]: bütün cümleler, --eksik ile yalnızca kaydı olmayanlar.
if (process.argv[1]?.endsWith('sozler.mjs')) { const less = process.argv.includes('--eksik'), all = Object.fromEntries(SPOKEN.map(l => [l, phrases(l).map(p => ({ ...p, name: clipName(p.text) })).filter(p => !less || !existsSync(new URL(`../../public/ses/${l}/${p.name}.mp3`, import.meta.url)))])); console.log(JSON.stringify(all)); }
