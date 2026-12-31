// Ortak alanlar: her biri aynı işlevleri verir, bu yüzden sunucudaki oda (cevrimici/oda.js) ve bağlantı (link.js) oyunu ayırt etmez. Anahtar, oyunun kimliğidir.
// query: sunucuya giden oyun adı, room: odaların adı, kind: sunucunun ilk iletisindeki alan türü; tutmazsa sunucu bu alanı bilmiyordur.
import { Field } from './field.js';
import { hello, pack, rules, unpack } from './wire.js';
import * as pond from './pond.js';

export const WORLDS = {
  snake: { query: '', room: 'konvoy-', kind: 1, make: seed => new Field(seed), hello, pack, rules, unpack },
  dew: { query: 'dew', room: 'damla-', kind: pond.KIND, make: seed => new pond.Pond(seed), hello: pond.hello, pack: pond.pack, rules: pond.rules, unpack: b => b[0] === 4 ? unpack(b) : pond.unpack(b) },
};
