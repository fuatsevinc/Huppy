import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readdirSync, statSync } from 'node:fs';
import { phrases } from '../tools/ses/sozler.mjs'; import { SPOKEN, clipName, clipPath } from '../src/engine/clips.js'; import { LANGS } from '../src/i18n/ulkeler.js';
import { canSpeak, giveVoice, hush, speak } from '../src/engine/speak.js';

const lists = Object.fromEntries(SPOKEN.map(l => [l, phrases(l)]));
test('ses: sitenin bütün dilleri konuşulur, cümlelerin adları çakışmaz', () => {
  assert.deepEqual([...SPOKEN].sort(), [...LANGS].sort());
  for (const l of SPOKEN) { const all = lists[l].map(p => p.text); assert.ok(all.length > 800, l); assert.ok(all.every(t => typeof t === 'string' && t.trim() && !/\{\w+\}/.test(t)), l); assert.equal(new Set(all.map(clipName)).size, new Set(all.map(t => t.normalize('NFC').trim().toLowerCase())).size, l); }
});
// Vietnamcada model tonları her cümlede tutturamıyor. Yanlış tonlu kayıt konmaz, onları cihaz okur; bu yüzden orada sınır yüzde 78.
test('ses: cümlelerin en az yüzde 90\'ı (Vietnamcada 78\'i) kayıtlı, kullanılmayan kayıt birikmez', () => {
  for (const l of SPOKEN) {
    const dir = new URL(`../public/ses/${l}/`, import.meta.url), have = readdirSync(dir), names = new Set(lists[l].map(p => clipName(p.text) + '.mp3')), miss = lists[l].filter(p => !existsSync(new URL('../public/' + clipPath(p.text, l), import.meta.url)));
    assert.ok(miss.length <= names.size * (l === 'vi' ? .22 : .1), `${l}: ${miss.length} kayıt eksik (tools/ses/README.md): ${miss.slice(0, 3).map(p => p.text).join(' | ')}`); assert.ok(have.filter(f => !names.has(f)).length <= names.size * .1, l + ': kullanılmayan kayıtlar birikti'); assert.ok(have.every(f => statSync(new URL(f, dir)).size > 600), l);
  }
});
// Tarayıcının yerine geçen küçük bir ses kanalı: kayıtlar hemen biter.
const node = () => ({ gain: { value: 1, setTargetAtTime() {} }, connect(n) { return n; }, disconnect() {} });
const stage = log => ({ bus: node(), ctx: { currentTime: 0, createGain: node, decodeAudioData: (b, ok) => ok({ name: b }), createBufferSource() { const s = { ...node(), start() { log.push(s.buffer.name); setTimeout(() => s.onended(), 5); }, stop() {} }; return s; } } });
test('ses: kelimeler sırayla çalınır, susturunca kalanı çalınmaz', async () => {
  const log = [], at = [], real = globalThis.fetch; globalThis.fetch = async u => ({ ok: true, headers: new Headers({ 'content-type': 'audio/mpeg' }), arrayBuffer: async () => u });
  try {
    giveVoice(stage(log), '/'); assert.ok(canSpeak('ja')); assert.equal(canSpeak('xx'), false);
    await new Promise(ok => { assert.equal(speak(['araba', 'saat'], 'tr', i => { at.push(i); if (i < 0) ok(); }), true); });
    assert.deepEqual(log, ['/' + clipPath('araba', 'tr'), '/' + clipPath('saat', 'tr')]); assert.deepEqual(at, [0, 1, -1]);
    log.length = at.length = 0; speak(['elma', 'top'], 'tr', i => { at.push(i); if (i === 0) setTimeout(hush, 1); }); await new Promise(r => setTimeout(r, 400)); assert.deepEqual(at, [0]); assert.equal(log.length, 1);
  } finally { globalThis.fetch = real; giveVoice(null); }
});
