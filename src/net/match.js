// Bire bir maçın masaları. Sunucuda bir oyunun bütün masaları burada durur; hamlenin anlamını bilmez, yalnızca sırayla karşıya geçirir.
// Hamleyi alan taraf oyunun kuralıyla denetler (src/engine). Hiçbir şey saklanmaz: masa boşalınca silinir.
export const TABLES = 99, WAITING = 0, PLAYING = 1, NONE = 0xffff;
const QUIET = 100, MOST = 3000;

export class Tables {
  constructor(random = Math.random) { this.random = random; this.all = new Map(); }
  // want: paylaşılan bağlantıdaki masa. Boş yeri varsa oraya, yoksa bekleyen birinin karşısına, o da yoksa yeni masaya oturulur. Tanıdığını bekleyenin masasına yabancı oturmaz.
  join(want = 0) {
    let t = this.all.get(want), closed = false; if (want >= 1 && want <= TABLES && !t) closed = true; else if (t?.seats.every(Boolean)) t = null;
    if (!t && !closed) t = [...this.all.values()].find(t => !t.closed && t.phase === WAITING && t.seats.filter(Boolean).length === 1 && t.seats.find(Boolean).ready);
    if (!t) { let no = closed ? want : 1; while (this.all.has(no)) no++; if (no > TABLES) return null; t = { no, seats: [null, null], phase: WAITING, round: 0, first: this.random() < .5 ? 0 : 1, count: 0, by: 0, move: NONE, closed }; this.all.set(no, t); }
    const seat = t.seats[0] ? 1 : 0; t.seats[seat] = { ready: true, quiet: 0 }; this.start(t); return { t, seat };
  }
  start(t) { if (t.phase === WAITING && t.seats.every(p => p?.ready)) { t.phase = PLAYING; t.round = t.round + 1 & 255; t.first = 1 - t.first; t.count = 0; t.move = NONE; for (const p of t.seats) p.ready = false; } }
  leave(t, seat) { t.seats[seat] = null; t.phase = WAITING; t.move = NONE; if (!t.seats.some(Boolean)) this.all.delete(t.no); }
  // Oyuncunun iletisi. Döndürdüğü true, masadakilere yeni durumun gönderileceğini söyler.
  tell(t, seat, m) {
    const p = t.seats[seat]; if (!p) return false; p.quiet = 0; const was = p.ready, shut = t.closed; if (m.closed && t.seats.filter(Boolean).length === 1) t.closed = true;
    if (m.move !== NONE) { if (t.phase !== PLAYING || m.round !== t.round || m.at !== t.count || t.count >= MOST) return false; t.count++; t.by = seat; t.move = m.move; return true; }
    if (m.round !== t.round && t.phase === PLAYING) return false; p.ready = m.ready; if (t.phase === PLAYING && m.ready) { t.phase = WAITING; t.move = NONE; } this.start(t); return was !== p.ready || shut !== t.closed || t.phase === PLAYING && t.count === 0;
  }
  // Geçen süre; sessiz kalanlar döner.
  step(dt) { const out = []; for (const t of this.all.values()) t.seats.forEach((p, seat) => { if (p && (p.quiet += dt) > QUIET) out.push([t, seat]); }); return out; }
}

// ---- iletiler. Oyuncudan: [6, kaçıncı maç, 1 hazır | 2 tanıdığını bekliyor, kaçıncı hamle (2 bayt), hamle (2 bayt)]. Hamle yoksa 65535. İzinli takma ad wire.js'teki [4, ad] iletisidir.
const two = v => [v >> 8 & 255, v & 255], at = (b, i) => b[i] << 8 | b[i + 1];
export const tell = m => new Uint8Array([6, m.round, (m.ready ? 1 : 0) | (m.closed ? 2 : 0), ...two(m.at || 0), ...two(m.move ?? NONE)]);
export const told = b => b?.length === 7 && b[0] === 6 && b[2] < 4 ? { round: b[1], ready: !!(b[2] & 1), closed: !!(b[2] & 2), at: at(b, 3), move: at(b, 5) } : null;
// Masadan: [6, senin yerin, masa, aşama, kaçıncı maç, ilk oynayan, 1 rakip var | 2 rakip hazır | 4 tanıdık bekleniyor, kaç hamle (2), son hamleyi yapan, son hamle (2)]
export const state = (t, seat) => { const o = t.seats[1 - seat]; return new Uint8Array([6, seat, t.no, t.phase, t.round, t.first, (o ? 1 : 0) | (o?.ready ? 2 : 0) | (t.closed ? 4 : 0), ...two(t.count), t.by, ...two(t.move)]); };
export const read = b => b?.length === 12 && b[0] === 6 ? { me: b[1], room: b[2], phase: b[3], round: b[4], first: b[5], rival: !!(b[6] & 1), ready: !!(b[6] & 2), closed: !!(b[6] & 4), count: at(b, 7), by: b[9], move: at(b, 10) } : null;
