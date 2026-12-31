// Bire bir online maçın ekranı: rakip arama, oynarken üst köşede rakibin adı, sonuç ve yeni maç. Kurallar: src/net/match.js, bağlantı: src/net/match-link.js
// Oyun, robotlu sürümün kendisidir; robotun yerine rakibin hamlesi gelir (Duel.take). Rakip gelmezse ya da çıkarsa robot oynar ve bu yazılır.
import { MatchLink } from '../net/match-link.js';
import { PLAYING } from '../net/match.js';
import { fill } from '../i18n/oyun.js';
import { RaceDay } from './yaris.js';

const SEEK = 12, IDLE = 90;   // saniye: rakip arama, rakibin hamlesini bekleme
// Oyunun gördüğü rakip. take: undefined robot oynasın, null bekle, sayı rakibin hamlesi.
export class Duel {
  constructor(T, link, first) { this.T = T; this.link = link; this.first = first; this.robot = !link; this.left = 0; this.wait = 0; }
  take() { if (this.robot) return undefined; if (this.link.moves.length) { this.wait = 0; return this.link.moves.shift(); } this.wait ||= performance.now(); return null; }
  put(move) { if (!this.robot) this.link.put(move); }
  // Rakip çıktı, sustu ya da kural dışı hamle gönderdi: robot sürdürür.
  gone() { if (this.robot) return; this.robot = true; this.left = performance.now(); this.link.close(); }
  // Oyunun yazısı yerine geçecek söz; boşsa oyununki kalır. won: 0 sen, 1 rakip, -1 berabere, null sürüyor.
  word(won, theirs) { if (this.left && performance.now() - this.left < 5000) return this.T.gone; return this.robot ? '' : won === 1 ? this.T.beat : won == null && theirs ? this.T.turn : ''; }
}
const result = g => { const Q = g[g.id + '_']; return Q?.wins ? Q.wins[0] === Q.wins[1] ? -1 : Q.wins[0] > Q.wins[1] ? 0 : 1 : Q?.won ?? -1; };   // dörtlü ve üçlü sırada alınan eller

export class MatchDay extends RaceDay {
  constructor($, hooks) { super($, hooks, 'mac'); }
  enter(id) {
    const L = this.link; if (L?.game !== id || !L.live && !(L.online && L.s?.rival)) { this.leave(); this.link = new MatchLink(id); this.round = -1; } else this.round = L.s.round;
    this.at = 'bekle'; this.shutBoard = false; this.since = 0; this.duel = null; this.skip = false; this.named(); this.board();
  }
  number() { return fill(this.T.player, { n: (this.link?.s?.me ?? 0) + 1 }); }
  rival() { const L = this.link, o = 1 - (L?.s?.me ?? 0); return !this.duel || this.duel.robot ? this.T.bot : L.names.get(o) || fill(this.T.player, { n: o + 1 }); }
  // Bekleyen, rakip aramadan robotla başlayabilir.
  main() { if (this.at === 'bekle') this.skip = true; else this.hooks.again(); }
  tick(dt, now) {
    const L = this.link, g = this.hooks.game(); if (!L || !g) return; const s = L.s;
    if (this.at === 'bekle') {
      if (L.online && s?.phase === PLAYING && s.round !== this.round) { this.round = s.round; this.duel = g.duel = new Duel(this.T, L, s.first === s.me); this.at = 'kos'; }
      else if (!this.resting) { this.since += dt; if (this.skip || L.failed || this.since > SEEK && !s?.closed && !L.closed && !s?.rival || this.since > SEEK * 3 && s?.rival) { L.close(); this.duel = g.duel = new Duel(this.T, null, Math.random() < .5); this.at = 'kos'; } }
    } else {
      const D = this.duel; if (!D.robot && !g.over && (!L.live || s.round !== this.round || D.wait && performance.now() - D.wait > IDLE * 1000)) if (!L.moves.length) D.gone();
      if (this.at === 'kos' && g.over && g.clock - g.endAt > 1.3) this.at = 'son';
    }
    L.step(now, this.at === 'bekle' && !this.resting && !this.duel); this.board();
  }
  label() { return this.at === 'bekle' ? this.T.mode : fill(this.T.rival, { n: this.rival() }); }
  board() {
    const { $, T } = this, box = $('yaris'), show = this.on && !this.shutBoard && this.at !== 'kos' && !this.resting; if (box.hidden === show) { box.hidden = !show; if (show && this.at === 'son' && this.hooks.keys()) $('yaryeni').focus({ preventScroll: true }); } if (this.on) { const t = this.label(); if ($('ver').textContent !== t) $('ver').textContent = t; } if (!show) return;
    const L = this.link, s = L.s, wait = this.at === 'bekle', mate = L.closed || s?.closed, won = wait ? null : result(this.hooks.game()); box.className = wait ? 'once' : '';
    const head = wait ? !s ? T.dial : s.rival ? T.rematch : mate ? T.friend : T.seek : [T.won, T.lost, T.draw][won < 0 ? 2 : won], note = !wait ? fill(T.rival, { n: this.rival() }) : s && !s.rival && !mate ? fill(T.soon, { n: Math.max(0, Math.ceil(SEEK - this.since)) }) : '';
    $('yarkapat').hidden = wait; $('yaryeni').hidden = false; $('yarcagir').hidden = !wait || !L.online || !!s?.rival || !this.hooks.canCall(); const key = JSON.stringify([head, note, wait]); if (key === this.seen) return; this.seen = key;
    $('yarbas').textContent = head; $('yarnot').textContent = note; $('yarliste').replaceChildren(); $('yarliste').className = 'bekle'; $('yaryeni').textContent = wait ? T.robot : T.again; $('yarkapat').textContent = T.close; $('yarcagir').textContent = T.call;
  }
}
