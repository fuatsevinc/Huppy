// Alana bağlantı. Önce sunucudaki oda denenir; oda yoksa, doluysa ya da bağlantı koparsa aynı alan bu cihazda robotlarla sürer. Oyun ikisini ayırt etmez, yalnızca `online` bilgisi değişir.
// Bağlantı ancak oyuncu çevrimiçi sürümü seçip oyuna başlayınca kurulur, oyundan çıkınca kapanır.
import { counts } from '../scripts/sayac.js';
import { Field, TICK } from './field.js';
import { hello, pack, say, unpack } from './wire.js';

export const PATH = '/api/alan', WAIT = 5000;
// Çevrimiçi oda yalnızca yayındaki sitede ve deneme adreslerinde aranır. HUPPIO_ALAN: testlerin kendi odası.
const address = () => { if (globalThis.HUPPIO_ALAN) return globalThis.HUPPIO_ALAN; const l = globalThis.location; return l && counts(l.hostname) && !import.meta.env?.PUBLIC_UYGULAMA ? `wss://${l.host}${PATH}` : ''; };

export class Link {
  constructor(hear, url = address()) { this.hear = hear; this.online = false; this.ready = false; this.sent = 0; this.was = undefined; this.shut = false; if (url && typeof WebSocket === 'function') this.dial(url); else this.home(); }
  dial(url) {
    let ws; try { ws = this.ws = new WebSocket(url); } catch { this.home(); return; } ws.binaryType = 'arraybuffer';
    const lost = () => { clearTimeout(this.wait); if (this.ws !== ws) return; this.ws = null; this.online = false; if (!this.shut) this.home(this.keep?.()); };
    this.wait = setTimeout(() => { if (!this.ready) { lost(); ws.close(); } }, WAIT); ws.onclose = ws.onerror = lost;
    ws.onmessage = e => { if (this.ws !== ws) return; let m = null; try { m = unpack(new Uint8Array(e.data)); } catch (x) { console.warn(x); } if (!m) return; if (m.kind === 'hello') { this.ready = this.online = true; clearTimeout(this.wait); } this.hear(m); };
  }
  // Cihazdaki alan. from: bağlantı koptuysa oyuncunun kaldığı yer ve konvoyu.
  home(from) { this.field = new Field(Math.random() * 1e9 | 0); this.me = this.field.join(from).id; this.late = 0; this.ready = true; this.online = false; this.hear(unpack(hello(this.field, this.me))); this.hear(unpack(pack(this.field)(this.me))); }
  // Her karede çağrılır: yönü bildirir (değişince en çok saniyede on, değişmese de saniyede bir), cihazdaki alanı yürütür.
  step(dt, a, now) {
    if (this.field) { this.field.steer(this.me, a); this.late = Math.min(.3, this.late + dt); while (this.late >= TICK) { this.late -= TICK; this.field.step(TICK); this.hear(unpack(pack(this.field)(this.me))); } return; }
    if (this.ws?.readyState !== 1) return; const turn = this.was === undefined || (a == null) !== (this.was == null) ? 9 : a == null ? 0 : Math.abs(Math.atan2(Math.sin(a - this.was), Math.cos(a - this.was)));
    if (now - this.sent > (turn > .05 ? 100 : 1000)) { this.sent = now; this.was = a; this.ws.send(say(a)); }
  }
  close() { this.shut = true; clearTimeout(this.wait); const ws = this.ws; this.ws = null; this.field = null; this.online = false; try { ws?.close(); } catch { /* zaten kapalı */ } }
}
