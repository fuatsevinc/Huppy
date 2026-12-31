// Online yarışın bağlantısı. Sunucudaki oda bulunamazsa aynı yarış bu cihazda robotlarla kurulur. Yarış ortasında koparsa oyun sürer, sonraki yarışta yeniden bağlanılır.
import { address, meet, WAIT } from './link.js';
import { call, unpack } from './wire.js';
import { Race, read, state, STEP, tell } from './race.js';

export class RaceLink {
  constructor(game, url = address()) { this.game = game; this.url = url && typeof WebSocket === 'function' ? url : ''; this.names = new Map(); this.name = ''; this.fast = true; this.s = null; this.online = false; this.shut = false; this.sent = 0; this.was = ''; this.dial(); }
  // Oda bağlı değilken yeni yarış: yeniden dene.
  dial() {
    if (this.online || this.ws) return; this.local = null; if (!this.url) { this.home(); return; }
    const room = meet.at?.room; let ws, wait; try { ws = this.ws = new WebSocket(`${this.url}?yaris=${this.game}${room ? `&oda=${room}` : ''}`); } catch { this.ws = null; this.home(); return; } ws.binaryType = 'arraybuffer'; this.s = null;
    const lost = () => { clearTimeout(wait); if (this.ws !== ws) return; this.ws = null; this.online = false; if (!this.shut && !this.s) this.home(); };
    wait = setTimeout(() => { if (!this.online) { lost(); ws.close(); } }, WAIT); ws.onclose = ws.onerror = lost;
    ws.onmessage = e => {
      if (this.ws !== ws) return; const b = new Uint8Array(e.data);
      if (b[0] === 4) { try { this.names = unpack(b).names; } catch (x) { console.warn(x); } return; } const s = read(b);
      if (!s) { if (!this.online) { lost(); ws.close(); } return; }   // sunucu yarışı henüz bilmiyor: yarış cihazda kurulur
      if (!this.online) { this.online = true; this.was = ''; clearTimeout(wait); if (meet.at) meet.at.room = s.room; if (this.name) ws.send(call(this.name)); } this.s = s;
    };
  }
  home() { this.local = new Race(this.game); this.me = this.local.join().id; this.late = 0; this.online = false; this.names = new Map(); this.s = read(state(this.local)(this.me)); }
  get dead() { return !this.local && !this.ws; }
  call(name) { if (name === this.name) return; this.name = name; if (this.online) this.ws.send(call(name)); }
  spot() { const room = this.online && this.s?.room || meet.at?.room || 1; if (this.online) meet.at = { room, seat: null }; return String(room); }
  // m: { ready, done, score }. Değişince en çok saniyede üç, değişmese de iki saniyede bir gider.
  step(dt, now, m) {
    if (!this.s) return; const say = { ...m, round: this.s.round };
    if (this.local) { this.local.tell(this.me, say); this.late = Math.min(1, this.late + dt); while (this.late >= STEP) { this.late -= STEP; this.local.step(STEP); } this.s = read(state(this.local)(this.me)); return; }
    if (!this.online || this.ws.readyState !== 1) return; const key = JSON.stringify(say); if (now - this.sent > (key !== this.was ? 330 : 2000)) { this.sent = now; this.was = key; this.ws.send(tell(say)); }
  }
  close() { this.shut = true; const ws = this.ws; this.ws = null; this.local = null; this.online = false; try { ws?.close(); } catch { /* zaten kapalı */ } }
}
