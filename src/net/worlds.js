// Ortak alanlar: her biri aynı işlevleri verir, bu yüzden sunucudaki oda (cevrimici/oda.js) ve bağlantı (link.js) oyunu ayırt etmez. Anahtar, oyunun kimliğidir.
// query: sunucuya giden oyun adı, room: odaların adı, kind: sunucunun ilk iletisindeki alan türü; tutmazsa sunucu bu alanı bilmiyordur.
import { Field } from './field.js';
import { hello, KIND, pack, rules, unpack } from './wire.js';
import * as pond from './pond.js';
import * as mural from './mural.js';
import * as burrow from './burrow.js';
import * as lap from './lap.js';
import * as surge from './surge.js';
import * as den from './den.js';

export const WORLDS = {
  snake: { query: 'snake', room: 'konvoy-', kind: KIND, make: seed => new Field(seed), hello, pack, rules, unpack },
  dew: { query: 'dew', room: 'damla-', kind: pond.KIND, make: seed => new pond.Pond(seed), hello: pond.hello, pack: pond.pack, rules: pond.rules, unpack: b => b[0] > 3 ? unpack(b) : pond.unpack(b) },
  area: { query: 'area', room: 'tuval-', kind: mural.KIND, make: seed => new mural.Mural(seed), hello: mural.hello, pack: mural.pack, rules: mural.rules, unpack: b => b[0] > 3 ? unpack(b) : mural.unpack(b) },
  hole: { query: 'hole', room: 'delik-', kind: burrow.KIND, make: seed => new burrow.Burrow(seed), hello: burrow.hello, pack: burrow.pack, rules: burrow.rules, unpack: b => b[0] > 3 ? unpack(b) : burrow.unpack(b) },
  park: { query: 'park', room: 'parkur-', kind: lap.KIND, make: seed => new lap.Lap(seed), hello: lap.hello, pack: lap.pack, rules: lap.rules, unpack: b => b[0] > 3 ? unpack(b) : lap.unpack(b) },
  surf: { query: 'surf', room: 'dalga-', kind: surge.KIND, make: seed => new surge.Regatta(seed), hello: surge.hello, pack: surge.pack, rules: surge.rules, unpack: b => b[0] > 3 ? unpack(b) : surge.unpack(b) },
  den: { query: 'den', room: 'yastik-', kind: den.KIND, make: seed => new den.Den(seed), hello: den.hello, pack: den.pack, rules: den.rules, unpack: b => b[0] > 3 ? unpack(b) : den.unpack(b) },
};
