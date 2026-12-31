// Çevrimiçi oyun odası (Cloudflare Worker ve Durable Object). Siteden ayrı yayınlanır, kurulumu docs/cevrimici.md içinde.
// Dışarıya açık bir adresi yoktur; oyuncular siteye bağlanır, functions/api/alan.js bağlantıyı buraya geçirir.
// Saklanan hiçbir şey yoktur: oda bellektedir, son oyuncu çıkınca silinir. IP adresi ve tarayıcı bilgisi odaya aktarılmaz.
import { Field, SEATS, TICK } from '../src/net/field.js';
import { hear, hello, pack } from '../src/net/wire.js';

const ROOMS = 8;            // aynı anda en çok bu kadar oda (8 × 48 oyuncu)
const CHATTER = 40;                // bir oyuncunun saniyede gönderebileceği en çok ileti

export default {
  async fetch(request, env) {
    if (request.headers.get('upgrade') !== 'websocket') return new Response('websocket', { status: 426 });
    const rooms = env.YEREL ? env.ODA : env.ODA.jurisdiction('eu');   // odalar Avrupa Birliği'nde çalışır; yerel denemede bölge seçilemez
    for (let i = 1; i <= ROOMS; i++) { const r = await rooms.get(rooms.idFromName('konvoy-' + i)).fetch('https://oda/', { headers: { Upgrade: 'websocket' } }); if (r.status === 101) return r; }
    return new Response('dolu', { status: 503 });
  },
};

export class Oda {
  constructor() { this.field = null; this.sockets = new Map(); this.clock = 0; }
  fetch() {
    if (this.sockets.size >= SEATS) return new Response('dolu', { status: 503 });
    this.field ??= new Field(Date.now() & 0xffffff); const p = this.field.join(); if (!p) return new Response('dolu', { status: 503 });
    const [client, ws] = Object.values(new WebSocketPair()), me = { ws, count: 0 }; ws.binaryType = 'arraybuffer'; ws.accept(); this.sockets.set(p.id, me);
    const out = () => this.out(p.id, me); ws.addEventListener('close', out); ws.addEventListener('error', out);
    ws.addEventListener('message', e => { if (++me.count > CHATTER) { this.out(p.id, me); return; } const m = typeof e.data === 'string' || e.data.byteLength > 8 ? null : hear(new Uint8Array(e.data)); if (m) this.field?.steer(p.id, m.a); else this.out(p.id, me); });
    ws.send(hello(this.field, p.id)); if (!this.clock) { this.last = Date.now(); this.late = 0; this.clock = setInterval(() => this.tick(), TICK * 1000); } return new Response(null, { status: 101, webSocket: client });
  }
  out(id, me) { if (this.sockets.get(id) !== me) return; this.sockets.delete(id); try { me.ws.close(1000); } catch { /* zaten kapalı */ } this.field?.leave(id); if (!this.sockets.size) { clearInterval(this.clock); this.clock = 0; this.field = null; } }
  // Saat geç kalırsa adım büyütülmez, birkaç küçük adım atılır; çok geç kalırsa aradaki süre atlanır.
  tick() {
    const now = Date.now(); this.late = Math.min(.3, this.late + (now - this.last) / 1000); this.last = now;
    while (this.late >= TICK * .9 && this.field) { this.late -= TICK; const F = this.field; F.step(TICK); const to = pack(F); for (const [id, me] of [...this.sockets]) { me.count = Math.max(0, me.count - CHATTER * TICK); try { const b = to(id); if (b) me.ws.send(b); } catch { this.out(id, me); } } for (const id of F.lost()) { const me = this.sockets.get(id); if (me) this.out(id, me); } }
  }
}
