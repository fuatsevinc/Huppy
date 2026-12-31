// Online yarışın ekranı: başlamadan önce geri sayım ve yarışçılar, oynarken üst köşede sıra, bitince sonuç. Oyunun kendisi değişmez, süreli sürümdür.
// Kurallar: src/net/race.js, bağlantı: src/net/race-link.js
import { RaceLink } from '../net/race-link.js';
import { table } from '../net/race.js';
import { fill } from '../i18n/oyun.js';
import { players } from './oyuncu.js';

export class RaceDay {
  constructor($, hooks, text = 'yazi') { this.$ = $; this.hooks = hooks; this.T = JSON.parse($('yaris').dataset[text]); this.link = null; this.at = ''; this.seen = ''; this.resting = false; }
  // Düğmeler: yeni yarış, kapat.
  main() { this.hooks.again(); }
  hide() { this.shutBoard = true; this.board(); }
  get on() { return !!this.link; }
  // Oyun ancak yarış başlayınca başlar.
  get holding() { return this.on && this.at === 'bekle'; }
  // Oyuncu yarışı seçti ya da yeni yarış istedi.
  enter(id) {
    if (this.link?.game !== id) { this.leave(); this.link = new RaceLink(id); this.round = -1; } else { if (this.at !== 'bekle') this.round = this.link.s?.round ?? -1; if (this.link.dead) { this.link.dial(); this.round = -1; } }
    this.at = 'bekle'; this.shutBoard = false; this.last = null; this.named(); this.board();
  }
  leave() { if (!this.link) return; this.link.close(); this.link = null; this.at = ''; this.board(); }
  named() { const c = players.mine; this.link?.call(c?.acik === 2 ? c.ad : ''); }
  number() { return fill(this.T.player, { n: (this.link?.s?.me ?? 0) + 1 }); }
  // Koşuda sunucunun listesi biraz geriden gelir; oyuncunun kendi puanı ekrandakiyle aynı olsun.
  list(own) { const s = this.link.s; return s ? table(s.list.filter(p => this.at === 'bekle' ? p.bot || p.ready : p.racing).map(p => p.id === s.me && own != null ? { ...p, score: own } : p)) : []; }
  tick(dt, now) {
    const L = this.link, g = this.hooks.game(); if (!L || !g) return; const s = L.s, me = s?.list.find(p => p.id === s.me);
    if (this.at === 'bekle' && L.dead) { L.dial(); this.round = -1; }
    if (this.at === 'bekle' && s?.phase === 1 && me?.racing && s.round !== this.round) { this.round = s.round; this.at = 'kos'; }
    if (this.at === 'kos') { if (s?.round === this.round && me?.racing) this.last = this.list(g.score); if (g.over && g.clock - g.endAt > 1.3) this.at = 'son'; }
    else if (this.at === 'son' && s?.round === this.round && me?.racing) this.last = this.list(g.score);
    L.step(dt, now, { ready: this.at === 'bekle' && !this.resting, done: this.at !== 'bekle' && g.over, score: this.at === 'bekle' ? 0 : g.score }); this.board();
  }
  place() { const l = this.last, me = l?.find(p => p.id === this.link?.s?.me); return me ? { r: me.rank, n: l.length } : null; }
  // Üst köşedeki yazı: yarışta sıra.
  label() { const p = this.at === 'bekle' ? null : this.place(); return p ? fill(this.T.place, p) : this.T.mode; }
  board() {
    const { $, T } = this, box = $('yaris'), show = this.on && !this.shutBoard && (this.at === 'bekle' || this.at === 'son') && !this.resting; if (box.hidden === show) { box.hidden = !show; if (show && this.at === 'son' && this.hooks.keys()) $('yaryeni').focus({ preventScroll: true }); } if (this.on) { const t = this.label(); if ($('ver').textContent !== t) $('ver').textContent = t; } if (!show) return;
    const s = this.link.s, wait = this.at === 'bekle'; box.className = wait ? 'once' : ''; const p = this.place(), run = s?.phase === 1, going = !wait && run && s.round === this.round, off = !!s && !this.link.online;
    const head = wait ? !s ? T.dial : run ? fill(T.rest, { n: s.left + 8 }) : fill(T.wait, { n: s.left }) : p?.r === 1 && !going ? T.won : p ? fill(T.place, p) : T.final, note = off ? T.off : going ? T.going : '';
    const rows = (wait ? s ? this.list() : [] : this.last || []).slice(0, 40), key = JSON.stringify([head, note, rows.map(r => [r.id, r.score, r.rank]), [...this.link.names]]); $('yarkapat').hidden = $('yaryeni').hidden = wait; $('yarcagir').hidden = !this.hooks.canCall(); if (key === this.seen) return; this.seen = key; $('yaryeni').textContent = T.again; $('yarkapat').textContent = T.close; $('yarcagir').textContent = T.call;
    $('yarbas').textContent = head; $('yarnot').textContent = note;
    $('yarliste').replaceChildren(...rows.map(r => { const li = document.createElement('li'), me = r.id === s?.me; li.className = me ? 'ben' : r.bot ? 'robot' : ''; const cell = (t, v) => { const e = document.createElement(t); e.textContent = v; return e; }; if (!wait) li.append(cell('i', r.rank)); li.append(cell('span', me ? T.you : r.bot ? fill(T.bot, { n: r.id + 1 }) : this.link.names.get(r.id) || fill(T.player, { n: r.id + 1 }))); if (!wait) li.append(cell('b', r.score)); return li; }));
    $('yarliste').className = wait ? 'bekle' : ''; if (!wait) $('yarliste').querySelector('.ben')?.scrollIntoView({ block: 'nearest' });
  }
}
