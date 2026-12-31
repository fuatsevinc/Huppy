// Online yarışın kuralları: bekleme, koşu ve sonuç. Sunucudaki odada da sunucu yokken cihazda da aynı kod çalışır.
// Oyunun kendisi her oyuncunun cihazında oynanır; odaya yalnızca puan, "hazırım" ve "bitirdim" gider.
import { RACES } from '../data/yaris.js';

export const PLACES = 40, FILL = 8, LOBBY = 8, STEP = .33;        // en çok 40 kişi; az kişi varsa robotlar 8'e tamamlar
const HOLD = 3.2, GRACE = 15, QUIET = 120, TOP = 0xffffff;          // oyunun kendi geri sayımı, geç kalana tanınan süre, sessiz kalanın çıkarılacağı süre
export const WAITING = 0, RUNNING = 1, ENDED = 2;

export class Race {
  constructor(game, random = Math.random) { [this.time, this.mid] = RACES[game]; this.random = random; this.seats = Array(PLACES).fill(null); this.phase = WAITING; this.left = LOBBY; this.round = 0; this.clock = 0; this.fill(); }
  get players() { return this.seats.filter(Boolean); }
  get people() { return this.players.filter(p => !p.bot); }
  get open() { return this.phase !== RUNNING; }
  free() { const l = this.seats.flatMap((p, i) => p ? [] : [i]); return l.length ? l[this.random() * l.length | 0] : -1; }
  seat(bot) { const id = this.free(); if (id < 0) return null; return this.seats[id] = { id, bot, ready: true, racing: false, done: false, score: 0, quiet: 0 }; }
  join() {
    if (this.free() < 0) { const b = this.phase !== RUNNING && this.players.find(p => p.bot); if (!b) return null; this.seats[b.id] = null; }
    const p = this.seat(false); if (this.phase === ENDED) this.gather(); else if (this.phase === WAITING) this.left = Math.max(this.left, LOBBY / 2); this.fill(); return p;
  }
  leave(id) { if (this.seats[id]?.bot === false) { this.seats[id] = null; this.fill(); } }
  // Koşu sürerken robot eklenip çıkarılmaz.
  fill() {
    if (this.phase !== WAITING) return; const bots = this.players.filter(p => p.bot), want = Math.max(0, FILL - this.people.filter(p => p.ready).length);
    while (bots.length > want) this.seats[bots.pop().id] = null; while (bots.length < want) { const b = this.seat(true); if (!b) break; bots.push(b); }
  }
  gather() { this.phase = WAITING; this.left = LOBBY; for (const p of this.players) if (p.bot) this.seats[p.id] = null; else { p.racing = p.done = false; p.score = 0; } this.fill(); }
  // Oyuncunun bildirdiği. Önceki yarıştan geç gelen ileti sayılmaz.
  tell(id, m) {
    const p = this.seats[id]; if (!p || p.bot) return; p.quiet = 0; if (m.round !== this.round) return;
    if (this.phase === RUNNING && p.racing) { if (!p.done) { p.score = Math.min(TOP, Math.max(0, m.score | 0)); p.done = m.done; } p.ready = m.ready; if (m.ready) p.done = true; return; }
    const was = p.ready; p.ready = m.ready; if (this.phase === ENDED && p.ready) this.gather(); else if (was !== p.ready) this.fill();
  }
  start() {
    this.phase = RUNNING; this.round = this.round + 1 & 255; this.clock = 0;
    for (const p of this.players) { p.racing = p.bot || p.ready; p.ready = p.done = false; p.score = 0; if (p.bot) { p.goal = Math.round(this.mid * (.3 + this.random() * .85)); p.next = HOLD + 2 + this.random() * 5; } }
  }
  step(dt) {
    for (const p of this.people) p.quiet += dt;
    if (this.phase === WAITING) { if (!this.people.some(p => p.ready)) { this.left = LOBBY; return; } this.left -= dt; if (this.left <= 0) this.start(); return; }
    if (this.phase !== RUNNING) return; this.clock += dt; const all = this.time + HOLD; this.left = Math.max(0, all - this.clock);
    for (const p of this.players) if (p.bot) { if (this.clock >= p.next) { p.next = this.clock + 1.5 + this.random() * 6; p.score = Math.max(p.score, Math.round(p.goal * Math.min(1, (this.clock - HOLD) / this.time * (.85 + this.random() * .3)))); } if (this.clock >= all) { p.score = p.goal; p.done = true; } }
    const run = this.people.filter(p => p.racing); if (run.every(p => p.done) || this.clock > all + GRACE) this.end();
  }
  end() { for (const p of this.players) { if (p.bot) p.score = p.goal; if (p.racing) p.done = true; } this.phase = ENDED; this.left = 0; if (this.people.some(p => p.ready)) this.gather(); }
  lost() { return this.people.filter(p => p.quiet > QUIET).map(p => p.id); }
}
// Sıralama: puanı yüksek olan önde; eşitlikte sıra aynıdır.
export const table = list => { const l = [...list].sort((a, b) => b.score - a.score || a.id - b.id); return l.map(p => ({ ...p, rank: 1 + l.filter(q => q.score > p.score).length })); };

// ---- iletiler. Oyuncudan: [5, kaçıncı yarış, 1 hazır | 2 bitirdi, puan (3 bayt)]. Başka hiçbir bilgi gönderilmez; izinli takma ad wire.js'teki [4, ad] iletisidir.
export const tell = m => new Uint8Array([5, m.round, (m.ready ? 1 : 0) | (m.done ? 2 : 0), ...three(Math.max(0, Math.round(m.score) || 0))]);
const three = v => { v = Math.min(TOP, v); return [v >> 16, v >> 8 & 255, v & 255]; };
export const told = b => b?.length === 6 && b[0] === 5 && b[2] < 4 ? { round: b[1], ready: !!(b[2] & 1), done: !!(b[2] & 2), score: b[3] << 16 | b[4] << 8 | b[5] } : null;
// Odadan: [5, senin numaran, oda, aşama, kaçıncı yarış, kalan saniye, kaç kişi, (numara, durum, puan)…]
export function state(race, room = 0) { const all = race.players, tail = [room, race.phase, race.round, Math.min(255, Math.ceil(race.left)), all.length, ...all.flatMap(p => [p.id, (p.bot ? 1 : 0) | (p.done ? 2 : 0) | (p.racing ? 4 : 0) | (p.ready ? 8 : 0), ...three(p.score)])]; return id => new Uint8Array([5, id, ...tail]); }
export function read(b) {
  if (!b || b[0] !== 5 || b.length < 7 || b.length !== 7 + b[6] * 5) return null;
  return { me: b[1], room: b[2], phase: b[3], round: b[4], left: b[5], list: Array.from({ length: b[6] }, (_, i) => { const k = 7 + i * 5, f = b[k + 1]; return { id: b[k], bot: !!(f & 1), done: !!(f & 2), racing: !!(f & 4), ready: !!(f & 8), score: b[k + 2] << 16 | b[k + 3] << 8 | b[k + 4] }; }) };
}
