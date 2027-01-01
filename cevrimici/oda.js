// Çevrimiçi oyun odası (Cloudflare Worker ve Durable Object). Siteden ayrı yayınlanır, kurulumu docs/cevrimici.md içinde.
// Dışarıya açık bir adresi yoktur; oyuncular siteye bağlanır, functions/api/alan.js bağlantıyı buraya geçirir.
// Saklanan hiçbir şey yoktur: oda, takma adlar ve robot tasarımları bellektedir, oyuncu çıkınca silinir. IP adresi ve tarayıcı bilgisi odaya aktarılmaz.
import { SEATS, TICK } from '../src/net/field.js';
import { called, hear, looks, NAMED, names, worn } from '../src/net/wire.js';
import { WORLDS } from '../src/net/worlds.js';
import { Race, state, STEP, told } from '../src/net/race.js';
import { Tables, state as board, told as heard } from '../src/net/match.js';
import { RACES } from '../src/data/yaris.js';
import { MATCHES } from '../src/data/esles.js';
import { decent } from './suzgec.js';

const ROOMS = 8;            // aynı anda en çok bu kadar oda (8 × 48 oyuncu)
const CHATTER = 40;                // bir oyuncunun saniyede gönderebileceği en çok ileti
const RENAME = 6;                  // bir bağlantıda takma ad ve robot tasarımı en çok bu kadar değişir

export default {
  async fetch(request, env) {
    if (request.headers.get('upgrade') !== 'websocket') return new Response('websocket', { status: 426 });
    const rooms = env.YEREL ? env.ODA : env.ODA.jurisdiction('eu');   // odalar Avrupa Birliği'nde çalışır; yerel denemede bölge seçilemez
    // Önce paylaşılan bağlantıdaki oda; doluysa ya da yoksa baştan sırayla.
    const q = new URL(request.url).searchParams, want = +q.get('oda'), list = Array.from({ length: ROOMS }, (_, i) => i + 1); if (list.includes(want)) list.unshift(...list.splice(want - 1, 1));
    // Bire bir maç: bir oyunun bütün masaları tek odadadır.
    const pair = q.get('esles'); if (pair) return Object.hasOwn(MATCHES, pair) ? rooms.get(rooms.idFromName('esles-' + pair)).fetch(`https://oda/?esles=${pair}&no=${want || 0}`, { headers: { Upgrade: 'websocket' } }) : new Response('oyun yok', { status: 404 });
    // Yarış: önce bekleyen oda aranır; tanıdığının bağlantısıyla gelen, koşu sürse de onun odasında sıradaki yarışı bekler.
    const game = q.get('yaris'); if (game) {
      if (!Object.hasOwn(RACES, game)) return new Response('oyun yok', { status: 404 });
      for (const all of [false, true]) for (const i of list) { const r = await rooms.get(rooms.idFromName(`yaris-${game}-${i}`)).fetch(`https://oda/?no=${i}&yaris=${game}${all || i === want ? '&bekle=1' : ''}`, { headers: { Upgrade: 'websocket' } }); if (r.status === 101) return r; }
      return new Response('dolu', { status: 503 });
    }
    // Ortak alan: her oyunun kendi odaları vardır. Oyun yazmayan, ova büyümeden önce açılmış eski sayfadır: ölçüsü tutmaz, alanı kendi cihazında kurar.
    const area = q.get('alan') || ''; if (!Object.hasOwn(WORLDS, area)) return new Response('oyun yok', { status: 404 });
    for (const i of list) { const by = i === want && q.get('yan') || '', r = await rooms.get(rooms.idFromName(WORLDS[area].room + i)).fetch(`https://oda/?no=${i}&yan=${by}&alan=${area}`, { headers: { Upgrade: 'websocket' } }); if (r.status === 101) return r; }
    return new Response('dolu', { status: 503 });
  },
};

export class Oda {
  constructor() { this.field = null; this.sockets = new Map(); this.names = new Map(); this.looks = new Map(); this.clock = 0; }
  fetch(request) {
    const u = new URL(request.url).searchParams; if (u.get('esles')) return this.pair(+u.get('no') || 0); if (u.get('yaris')) return this.race(u);
    if (this.sockets.size >= SEATS) return new Response('dolu', { status: 503 });
    const W = this.world = WORLDS[u.get('alan')] || WORLDS.snake; this.field ??= W.make(Date.now() & 0xffffff); const q = new URL(request.url).searchParams, p = this.field.join(q.get('yan') ? { by: +q.get('yan') } : {}); if (!p) return new Response('dolu', { status: 503 });
    const [client, ws] = Object.values(new WebSocketPair()), me = { ws, count: 0, named: 0, dressed: 0 }; ws.binaryType = 'arraybuffer'; ws.accept(); this.sockets.set(p.id, me);
    const out = () => this.out(p.id, me); ws.addEventListener('close', out); ws.addEventListener('error', out);
    ws.addEventListener('message', e => { if (++me.count > CHATTER) { this.out(p.id, me); return; } const b = typeof e.data === 'string' || e.data.byteLength > NAMED ? null : new Uint8Array(e.data), name = called(b); if (name != null && ++me.named <= RENAME) { this.call(p.id, me, name); return; } const look = worn(b); if (look != null && ++me.dressed <= RENAME) { this.wear(p.id, me, look); return; } const m = hear(b); if (m) this.field?.steer(p.id, m.a, m.turbo); else this.out(p.id, me); });
    ws.send(new Uint8Array([...W.rules(+q.get('no') || 0), 1])); ws.send(W.hello(this.field, p.id)); if (this.names.size) ws.send(names(this.names)); if (this.looks.size) ws.send(looks(this.looks)); if (!this.clock) { this.last = Date.now(); this.late = 0; this.clock = setInterval(() => this.tick(), TICK * 1000); } return new Response(null, { status: 101, webSocket: client });
  }
  // Yarış odası: oyuncudan yalnızca puanı, hazır olduğu ve bitirdiği gelir.
  race(q) {
    const R = this.field ??= new Race(q.get('yaris')); this.no = +q.get('no') || 0; if (!R.open && !q.get('bekle')) return new Response('koşu sürüyor', { status: 409 }); const p = R.join(); if (!p) return new Response('dolu', { status: 503 });
    const [client, ws] = Object.values(new WebSocketPair()), me = { ws, count: 0, named: 0 }; ws.binaryType = 'arraybuffer'; ws.accept(); this.sockets.set(p.id, me); const out = () => this.out(p.id, me); ws.addEventListener('close', out); ws.addEventListener('error', out);
    ws.addEventListener('message', e => { if (++me.count > CHATTER) { out(); return; } const b = typeof e.data === 'string' || e.data.byteLength > NAMED ? null : new Uint8Array(e.data), name = called(b); if (name != null && ++me.named <= RENAME) { this.call(p.id, me, name); return; } const m = told(b); if (m) this.field?.tell(p.id, m); else out(); });
    ws.send(state(R, this.no)(p.id)); if (this.names.size) ws.send(names(this.names)); if (!this.clock) { this.last = Date.now(); this.clock = setInterval(() => this.lap(), STEP * 1000); } return new Response(null, { status: 101, webSocket: client });
  }
  // Bire bir maç: hamle geldikçe yalnızca o masadaki iki kişiye durum gider.
  pair(want) {
    const T = this.tables ??= new Tables(), got = T.join(want); if (!got) return new Response('dolu', { status: 503 }); const { t, seat } = got; t.socks ??= [null, null]; t.names ??= new Map();
    const [client, ws] = Object.values(new WebSocketPair()), me = { ws, count: 0, named: 0 }; ws.binaryType = 'arraybuffer'; ws.accept(); t.socks[seat] = me;
    const send = make => t.socks.forEach((o, i) => { if (o) try { o.ws.send(make(i)); } catch { this.rise(t, i, o); } }), both = () => send(i => board(t, i)), share = () => { const b = names(t.names); send(() => b); }; t.both = both; t.share = share; const out = () => this.rise(t, seat, me); ws.addEventListener('close', out); ws.addEventListener('error', out);
    ws.addEventListener('message', e => { if (++me.count > CHATTER || t.socks[seat] !== me) { out(); return; } const b = typeof e.data === 'string' || e.data.byteLength > NAMED ? null : new Uint8Array(e.data), name = called(b); if (name != null) { if (++me.named > RENAME) return; const ok = decent(name); if (ok) t.names.set(seat, ok); else t.names.delete(seat); share(); return; } const m = heard(b); if (!m) out(); else if (T.tell(t, seat, m)) both(); });
    both(); if (t.names.size) share(); if (!this.clock) { this.last = Date.now(); this.clock = setInterval(() => this.turn(), 1000); } return new Response(null, { status: 101, webSocket: client });
  }
  turn() { const now = Date.now(), dt = Math.min(5, (now - this.last) / 1000); this.last = now; if (!this.tables) return; for (const t of this.tables.all.values()) for (const o of t.socks) if (o) o.count = Math.max(0, o.count - CHATTER * dt); for (const [t, seat] of this.tables.step(dt)) this.rise(t, seat, t.socks[seat]); }
  // Masadan kalkan: adı silinir, karşısındakine haber gider.
  rise(t, seat, me) { if (!me || t.socks[seat] !== me) return; t.socks[seat] = null; const had = t.names.delete(seat); try { me.ws.close(1000); } catch { /* zaten kapalı */ } this.tables.leave(t, seat); if (t.socks.some(Boolean)) { t.both(); if (had) t.share(); } if (!this.tables.all.size) { clearInterval(this.clock); this.clock = 0; this.tables = null; } }
  lap() {
    const now = Date.now(), dt = Math.min(2, (now - this.last) / 1000), R = this.field; this.last = now; if (!R) return; R.step(dt); const to = state(R, this.no);
    for (const [id, me] of [...this.sockets]) { me.count = Math.max(0, me.count - CHATTER * dt); try { me.ws.send(to(id)); } catch { this.out(id, me); } } for (const id of R.lost()) { const me = this.sockets.get(id); if (me) this.out(id, me); }
  }
  // Süzgeçten geçmeyen ad kimseye gitmez; oyuncu numarasıyla görünür.
  call(id, me, name) { if (this.sockets.get(id) !== me) return; const ok = decent(name); if (ok) this.names.set(id, ok); else this.names.delete(id); this.share(); }
  wear(id, me, look) { if (this.sockets.get(id) !== me) return; if (look) this.looks.set(id, look); else this.looks.delete(id); this.show(); }
  show() { this.share(looks(this.looks)); }
  share(b = names(this.names)) { for (const [id, me] of [...this.sockets]) try { me.ws.send(b); } catch { this.out(id, me); } }
  out(id, me) { if (this.sockets.get(id) !== me) return; this.sockets.delete(id); const had = this.names.delete(id), bare = this.looks.delete(id); try { me.ws.close(1000); } catch { /* zaten kapalı */ } this.field?.leave(id); if (!this.sockets.size) { clearInterval(this.clock); this.clock = 0; this.field = null; } else { if (had) this.share(); if (bare) this.show(); } }
  // Saat geç kalırsa adım büyütülmez, birkaç küçük adım atılır; çok geç kalırsa aradaki süre atlanır.
  tick() {
    const now = Date.now(); this.late = Math.min(.3, this.late + (now - this.last) / 1000); this.last = now;
    while (this.late >= TICK * .9 && this.field) { this.late -= TICK; const F = this.field; F.step(TICK); const to = this.world.pack(F); for (const [id, me] of [...this.sockets]) { me.count = Math.max(0, me.count - CHATTER * TICK); try { const b = to(id); if (b) me.ws.send(b); } catch { this.out(id, me); } } for (const id of F.lost()) { const me = this.sockets.get(id); if (me) this.out(id, me); } }
  }
}
