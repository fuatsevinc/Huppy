// Biten videoları Cloudflare R2 deposuna yükler, sonra yayındakileri src/data/tanitim.js içine yazar: node tools/tanitim/yukle.mjs tr <çıktı> [oyunlar]
// Anahtarlar yalnızca ortam değişkeninden okunur, depoya yazılmaz: R2_HESAP, R2_KOVA, R2_ANAHTAR, R2_GIZLI. DENE=1 hiçbir şey göndermez, yalnızca listeler.
import { createHash, createHmac } from 'node:crypto'; import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { FILMS } from '../../src/data/tanitim.js'; import { CATALOG } from '../../src/data/catalog.js';
const [, , LANG = 'tr', DIR, WHICH = ''] = process.argv, { R2_HESAP: HESAP, R2_KOVA: KOVA, R2_ANAHTAR: ID, R2_GIZLI: KEY, DENE } = process.env, AT = new URL('../../src/data/tanitim.js', import.meta.url);
if (!DENE && !(HESAP && KOVA && ID && KEY)) throw new Error('R2_HESAP, R2_KOVA, R2_ANAHTAR ve R2_GIZLI gerekli');
const sha = b => createHash('sha256').update(b).digest('hex'), mac = (k, s) => createHmac('sha256', k).update(s).digest(), known = new Set(CATALOG.map(g => g.id)), only = WHICH && new Set(WHICH.split(','));
// AWS imzası (SigV4); R2 aynı kuralı kullanır.
export function sign(method, host, path, hash, date, id, key) {
  const day = date.slice(0, 8), scope = `${day}/auto/s3/aws4_request`, names = 'host;x-amz-content-sha256;x-amz-date', req = [method, path, '', `host:${host}`, `x-amz-content-sha256:${hash}`, `x-amz-date:${date}`, '', names, hash].join('\n');
  const sig = createHmac('sha256', ['auto', 's3', 'aws4_request'].reduce(mac, mac('AWS4' + key, day))).update(['AWS4-HMAC-SHA256', date, scope, sha(req)].join('\n')).digest('hex');
  return `AWS4-HMAC-SHA256 Credential=${id}/${scope}, SignedHeaders=${names}, Signature=${sig}`;
}
const call = async (method, path, body = '') => { const host = `${HESAP}.r2.cloudflarestorage.com`, hash = sha(body), date = new Date().toISOString().replace(/[-:]|\.\d+/g, ''); return fetch(`https://${host}${path}`, { method, headers: { 'x-amz-content-sha256': hash, 'x-amz-date': date, authorization: sign(method, host, path, hash, date, ID, KEY), ...(body && { 'content-type': 'video/mp4' }) }, ...(body && { body }) }); };
const jobs = readdirSync(DIR).filter(f => f.endsWith('.mp4')).map(f => f.slice(0, -4)).filter(id => known.has(id) && (!only || only.has(id))), sent = [], bad = [];
await Promise.all(Array.from({ length: 4 }, async () => { for (let id; (id = jobs.shift());) {
  const film = readFileSync(`${DIR}/${id}.mp4`); if (DENE) { sent.push(id); continue; }
  const path = `/${KOVA}/${LANG}/${id}.mp4`, put = await call('PUT', path, film), head = put.ok && await call('HEAD', path);
  if (head && head.ok && +head.headers.get('content-length') === film.length) sent.push(id); else { bad.push(id); console.log(id, 'yüklenemedi', put.status, put.ok ? '' : (await put.text()).slice(0, 200)); }
} }));
console.log(sent.length, 'video', DENE ? 'yüklenecekti' : 'yüklendi', bad.length ? `, ${bad.length} hata` : '');
if (!DENE && sent.length) { const next = { ...FILMS, surum: FILMS.surum + 1, [LANG]: [...new Set([...(FILMS[LANG] || []), ...sent])].sort() }; writeFileSync(AT, readFileSync(AT, 'utf8').replace(/FILMS = .*?;\n/s, () => `FILMS = ${JSON.stringify(next)};\n`)); }
process.exit(bad.length ? 1 : 0);
