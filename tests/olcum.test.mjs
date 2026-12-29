// Cloudflare ölçümü gizlilik metninde her dilde anlatılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGS } from '../src/i18n/index.js';
import { MEASURE } from '../src/i18n/olcum.js';

test('ziyaret ölçümü bölümü her dilde tam', () => {
  assert.deepEqual(Object.keys(MEASURE).sort(), [...LANGS].sort());
  for (const l of LANGS) {
    const { head, text } = MEASURE[l], all = text.join(' ');
    assert.ok(head && text.length === 2, l);
    for (const x of ['Cloudflare Web Analytics', 'static.cloudflareinsights.com', 'https://developers.cloudflare.com/speed/observatory/rum-beacon/', 'IP']) assert.ok(all.includes(x), `${l}: ${x}`);
  }
  assert.match(readFileSync(new URL('../src/components/Info.astro', import.meta.url), 'utf8'), /measure\.head/);
});
