// Alana bağlantı. Önce sunucudaki oda denenir; oda yoksa, doluysa ya da bağlantı koparsa aynı alan bu cihazda robotlarla sürer. Oyun ikisini ayırt etmez, yalnızca `online` bilgisi değişir.
// Bağlantı ancak oyuncu çevrimiçi sürümü seçip oyuna başlayınca kurulur, oyundan çıkınca kapanır.
import { counts } from '../scripts/sayac.js';
import { SEATS, TICK } from './field.js';
import { call, say, wear } from './wire.js';
import { WORLDS } from './worlds.js';

export const PATH = '/api/alan', WAIT = 5000;
// Çevrimiçi oda yalnızca yayındaki sitede ve deneme adreslerinde aranır. HUPPIO_ALAN: testlerin kendi odası.
export const address = () => { if (globalThis.HUPPIO_ALAN) return globalThis.HUPPIO_ALAN; const l = globalThis.location; return l && counts(l.hostname) && !import.meta.env?.PUBLIC_UYGULAMA ? `wss://${l.host}${PATH}` : ''; };

// Paylaşılan bağlantı: ?alan=3-17, üçüncü odada 17 numaranın yanı. Bağlantıyı açan ve paylaşan, sayfa açık kaldıkça aynı odayı ister; böylece biri kopsa da yeniden buluşurlar.
const ROOMS = 8;
export const invite = q => { const m = /^([1-8])(?:-(\d{1,2}))?$/.exec(new URLSearchParams(q).get('alan') || ''); return m && +m[1] <= ROOMS ? { room: +m[1], seat: m[2] != null && +m[2] < SEATS ? +m[2] : null } : null; };
// Bire bir maçta bağlantı yalnızca masayı söyler: ?masa=17
export const table = q => { const n = /^[1-9]\d?$/.exec(new URLSearchParams(q).get('masa') || ''); return n ? { room: +n[0], seat: null } : null; };
export const meet = { at: invite(globalThis.location?.search || '') || table(globalThis.location?.search || '') };
// Kopan oyuncu, davetli olmasa da eski odasına geri döner: yan yana oynayan çocuklar ayrı odalarda robotlarla kalmasın. Davetsiz denemelerin arası 8, 16, 32, 64 saniye diye açılır.
const RETRY = 8000;

export class Link {
  constructor(hear, url = address(), world = WORLDS.snake) { this.world = world; this.hear = hear; this.url = url && typeof WebSocket === 'function' ? url : ''; this.online = false; this.ready = false; this.fast = false; this.room = 0; this.name = ''; this.look = ''; this.dress = false; this.tried = 0; this.tries = 0; this.last = 0; this.sent = 0; this.was = undefined; this.shut = false; if (this.url) this.dial(); else this.home(); }
  dial() {
    const m = meet.at || (this.last ? { room: this.last, seat: null } : null), w = this.world, q = [w.query && 'alan=' + w.query, m && `oda=${m.room}${m.seat == null ? '' : `&yan=${m.seat}`}`].filter(Boolean).join('&'); let ws, open = false, rules = null; try { ws = this.ws = new WebSocket(this.url + (q && '?' + q)); } catch { if (!this.field) this.home(); return; } ws.binaryType = 'arraybuffer';
    const lost = () => { clearTimeout(this.wait); if (this.ws !== ws) return; this.ws = null; this.online = false; if (!this.shut && !this.field) this.home(this.keep?.()); };
    this.wait = setTimeout(() => { if (!open) { lost(); ws.close(); } }, WAIT); ws.onclose = ws.onerror = lost;
    ws.onmessage = e => {
      if (this.ws !== ws) return; let m = null; try { m = w.unpack(new Uint8Array(e.data)); } catch (x) { console.warn(x); } if (!m) return; if (m.kind === 'rules') { rules = m; rules.wear = new Uint8Array(e.data)[3] || 0; return; }
      if (m.kind === 'hello' && w.kind > 1 && rules?.v !== w.kind) { lost(); ws.close(); return; }
      if (m.kind === 'hello') { open = this.ready = this.online = true; clearTimeout(this.wait); this.field = null; this.fast = !!rules?.turbo; this.room = this.last = rules?.room || 0; this.tries = this.tried = 0; this.id = m.id; this.was = undefined; if (meet.at && this.room) meet.at.room = this.room; if (this.fast && this.name) ws.send(call(this.name)); this.dress = rules?.wear || 0; if (this.dress && this.look) ws.send(wear(this.look, this.dress > 1)); } this.hear(m);
    };
  }
  // Cihazdaki alan. from: bağlantı koptuysa oyuncunun kaldığı yer ve konvoyu.
  home(from) { const w = this.world; this.field = w.make(Math.random() * 1e9 | 0); this.me = this.field.join(from).id; this.late = 0; this.ready = true; this.online = false; this.fast = true; this.room = 0; this.hear(w.unpack(w.hello(this.field, this.me))); this.hear(w.unpack(w.pack(this.field)(this.me))); }
  // Öbür oyunculara görünecek ad; boşsa görünmez.
  call(name) { if (name === this.name) return; this.name = name; if (this.online && this.fast && this.ws?.readyState === 1) this.ws.send(call(name)); }
  // Oyuncunun robot tasarımı; sunucu tasarımı bilmiyorsa gönderilmez.
  wear(code) { if (code === this.look) return; this.look = code; if (this.online && this.dress && this.ws?.readyState === 1) this.ws.send(wear(code, this.dress > 1)); }
  // Paylaşılacak yer. Paylaşan da bu odaya bağlı kalır.
  spot() { if (!this.online || !this.room) return String(meet.at?.room || 1); meet.at = { room: this.room, seat: null }; return `${this.room}-${this.id}`; }
  // Her karede çağrılır: yönü bildirir (değişince en çok saniyede on, değişmese de saniyede bir), cihazdaki alanı yürütür.
  step(dt, a, now, turbo = false) {
    if (this.field) { if (this.url && !this.ws && !this.shut) { this.tried ||= now; if (now - this.tried > RETRY * (meet.at ? 1 : 2 ** Math.min(3, this.tries))) { this.tried = now; this.tries++; this.dial(); } } this.field.steer(this.me, a, turbo); this.late = Math.min(.3, this.late + dt); while (this.late >= TICK && this.field) { this.late -= TICK; this.field.step(TICK); this.hear(this.world.unpack(this.world.pack(this.field)(this.me))); } return; }
    if (this.ws?.readyState !== 1) return; const key = a == null ? null : turbo, turn = this.was === undefined || (a == null) !== (this.was == null) || key !== this.key ? 9 : a == null ? 0 : Math.abs(Math.atan2(Math.sin(a - this.was), Math.cos(a - this.was)));
    if (now - this.sent > (turn > .05 ? 100 : 1000)) { this.sent = now; this.was = a; this.key = key; this.ws.send(say(a, turbo && this.fast)); }
  }
  close() { this.shut = true; clearTimeout(this.wait); const ws = this.ws; this.ws = null; this.field = null; this.online = false; try { ws?.close(); } catch { /* zaten kapalı */ } }
}
