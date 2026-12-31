// Oyuncunun tasarladığı robotun resimleri: iki boyutlu oyunlarda ve kartta maskotun yerine görünür. Tasarım ekranında bir kez çizilir (src/engine/atolye3d.js),
// tarayıcının önbelleğinde (Cache Storage) yalnızca bu cihazda durur, hiçbir yere gönderilmez. Silinirse oyunlar bildiğimiz maskotu gösterir.
import { players, FACES, OWN } from './oyuncu.js';
export const BOX = 'robotum', SHOTS = ['robot-merhaba', 'robot-sevinc', 'robot-uzgun', 'robot-dusun', 'robot-tamam', 'robot-uyku'], DOLL = 'maskot-cocuk', FACE = 'yuz';
const at = (id, code, name) => `/${BOX}/${id}/${code}/${name}`, open = async () => { try { return await globalThis.caches?.open(BOX); } catch { return null; } };
export const robotCode = () => { const c = players.mine; return c?.robot ? c.id + c.robot : ''; };

async function find(c, name) { try { const r = await (await open())?.match(at(c.id, c.robot, name)); return r ? { url: URL.createObjectURL(await r.blob()), at: JSON.parse(r.headers.get('x-yer') || 'null') || undefined } : null; } catch { return null; } }
// Oyun motorunun sorduğu resim: tasarım yoksa ya da bu resim robotun değilse null.
export async function own2d(name) { const c = players.mine; return c?.robot && (SHOTS.includes(name) || name === DOLL) ? find(c, name) : null; }
// Kartın eski resimleri gider, yenileri yazılır. shots: ad → { blob, at }.
export async function keep(id, code, shots) { try { await drop(id); const b = await open(); if (!b) return false; for (const [n, s] of Object.entries(shots)) await b.put(at(id, code, n), new Response(s.blob, { headers: { 'content-type': s.blob.type, 'x-yer': JSON.stringify(s.at || null) } })); return true; } catch { return false; } }
export async function drop(id) { try { const b = await open(); if (!b) return; for (const q of await b.keys()) if (new URL(q.url).pathname.startsWith(`/${BOX}/${id}/`)) await b.delete(q); if (!(await b.keys()).length) await caches.delete(BOX); } catch { /* önbellek kapalı */ } }
// Kart resmini img öğesine koyar. Kendi robotunun resmi önbellekten sonra gelir.
export function portrait(img, c, faces) { img.src = faces[c?.yuz] || faces[FACES[0]]; const key = img.dataset.kim = c?.yuz === OWN ? c.id + c.robot : ''; if (key) find(c, FACE).then(r => { if (r && img.dataset.kim === key) img.src = r.url; }); }
