// Bire bir maçın bağlantısı. Rakibin hamleleri sırayla `moves` içinde bekler; oyun hazır olunca alır.
import { address, meet, WAIT } from './link.js';
import { call, unpack } from './wire.js';
import { NONE, PLAYING, read, tell } from './match.js';

export class MatchLink {
  constructor(game, url = address()) { this.game = game; this.url = url && typeof WebSocket === 'function' ? url : ''; this.names = new Map(); this.name = ''; this.fast = true; this.param = 'masa'; this.s = null; this.online = false; this.shut = false; this.failed = !this.url; this.moves = []; this.at = 0; this.sent = 0; this.was = ''; this.closed = false; if (this.url) this.dial(); }
  dial() {
    const room = meet.at?.room; let ws, wait; try { ws = this.ws = new WebSocket(`${this.url}?esles=${this.game}${room ? `&oda=${room}` : ''}`); } catch { this.failed = true; return; } ws.binaryType = 'arraybuffer';
    const lost = () => { clearTimeout(wait); if (this.ws !== ws) return; this.ws = null; this.online = false; this.failed = true; };
    wait = setTimeout(() => { if (!this.online) { lost(); ws.close(); } }, WAIT); ws.onclose = ws.onerror = lost;
    ws.onmessage = e => {
      if (this.ws !== ws) return; const b = new Uint8Array(e.data); if (b[0] === 4) { try { this.names = unpack(b).names; } catch (x) { console.warn(x); } return; }
      const s = read(b); if (!s) { if (!this.online) { lost(); ws.close(); } return; }   // sunucu maçı henüz bilmiyor
      if (!this.online) { this.online = true; clearTimeout(wait); if (this.name) ws.send(call(this.name)); } if (meet.at) meet.at.room = s.room;
      if (s.phase === PLAYING && (this.s?.phase !== PLAYING || s.round !== this.s.round)) { this.moves = []; this.at = 0; }
      if (s.phase === PLAYING && s.move !== NONE && s.by !== s.me && s.count === this.at + 1) { this.moves.push(s.move); this.at++; } this.s = s;
    };
  }
  get live() { return this.online && !!this.s?.rival && this.s.phase === PLAYING; }
  call(name) { if (name === this.name) return; this.name = name; if (this.online) this.ws.send(call(name)); }
  // Tanıdığa bağlantı gönderilince masa ona ayrılır.
  spot() { if (this.online) { meet.at = { room: this.s.room, seat: null }; this.closed = true; this.was = ''; } return String(this.s?.room || meet.at?.room || 1); }
  put(move) { if (this.live && this.ws.readyState === 1) this.ws.send(tell({ round: this.s.round, ready: false, closed: false, at: this.at++, move })); }
  // Hazır olma bilgisi değişince, değişmese de 15 saniyede bir gider.
  step(now, ready) { if (!this.online || this.ws.readyState !== 1) return; const m = { round: this.s.round, ready, closed: this.closed, at: this.at }, key = [m.round, ready, m.closed].join(); if (key === this.was && now - this.sent < 15000) return; this.was = key; this.sent = now; this.ws.send(tell(m)); }
  close() { this.shut = true; const ws = this.ws; this.ws = null; this.online = false; try { ws?.close(); } catch { /* zaten kapalı */ } }
}
