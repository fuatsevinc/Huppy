// Çevrimiçi alanda "Birlikte oynayın" penceresi: tanıdığı aynı alana çağıran bağlantı ve takma adın öbür oyunculara görünmesi.
// Bağlantıda yalnızca oda ve yer numarası vardır. Takma ad kendiliğinden gitmez: bir büyük çarpma sorusunu yanıtlayıp izin verir, izin aynı yerden geri alınır.
import { meet } from '../net/link.js';
import { fill } from '../i18n/oyun.js';
import { players } from './oyuncu.js';

export class Together {
  constructor($, game) {
    this.$ = $; this.game = game; this.T = JSON.parse($('birlikte').dataset.yazi); this.called = !!meet.at;
    $('cagir').onclick = () => this.open(); $('birkapat').onclick = () => this.close(); $('birpay').onclick = () => this.send(); $('birgor').onclick = () => this.turn();
    $('birlikte').onclick = e => { if (e.target === $('birlikte')) this.close(); }; $('birlikte').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') this.close(); };
    $('birizin').onsubmit = e => { e.preventDefault(); this.allow(); };
    // Kart başka sekmede açılırsa dönünce ad burada da görünür.
    addEventListener('storage', () => { this.game()?.arenaCall?.(); if (!$('birlikte').hidden) this.show(); });
  }
  get shown() { return !this.$('birlikte').hidden; }
  get arena() { const g = this.game(); return g?.mode?.id === 'arena' ? g : null; }
  fit() { this.$('cagir').hidden = !this.arena || !!import.meta.env?.PUBLIC_UYGULAMA; if (!this.arena) this.close(); }
  open() { const g = this.arena; if (!g) return; g.arenaRest = true; this.$('birsoz').textContent = ''; this.$('birizin').hidden = true; this.$('birlikte').hidden = false; this.show(); this.$('birpay').focus({ preventScroll: true }); this.watch = setInterval(() => this.show(), 700); }
  close() { clearInterval(this.watch); const g = this.game(); if (g) g.arenaRest = false; if (this.$('birlikte').hidden) return; this.$('birlikte').hidden = true; document.activeElement?.blur(); }

  // Öbür oyuncuların şu an gördüğü.
  show() {
    const { $, T } = this, g = this.arena, A = g?.arena_, c = players.mine, on = !!c?.acik, seen = A?.link.online && A.names.get(A.id), n = g?.arenaNumber?.() || '';
    const say = !c ? T.card : !on ? fill(T.number, { n }) : A?.link.online && A.link.fast && !seen && A.t > 3 && performance.now() - (this.asked || 0) > 1500 ? fill(T.bad, { n: c.ad }) : fill(T.shown, { n: seen || c.ad });
    if ($('birad').textContent !== say) $('birad').textContent = say; $('birkart').hidden = !!c; $('birgor').hidden = !c || !$('birizin').hidden; $('birgor').textContent = on ? T.hide : T.show;
  }
  turn() {
    const { $, T } = this, c = players.mine; if (!c) return; if (c.acik) { players.reveal(c.id, false); this.game()?.arenaCall?.(); this.show(); return; }
    const n = () => 6 + (Math.random() * 4 | 0); this.sum = { a: n(), b: n() }; $('birsor').textContent = fill(T.ask, { n: c.ad }); $('bircarp').textContent = `${this.sum.a} × ${this.sum.b} = ?`; $('birsay').value = $('biryan').textContent = ''; $('birizin').hidden = false; this.show(); $('birsay').focus();
  }
  allow() {
    const { $, T, sum } = this, said = $('birsay').value.trim(), c = players.mine; if (+said !== sum.a * sum.b) { $('biryan').textContent = fill(T.adultNo, { n: said, ...sum }); $('birsay').value = ''; $('birsay').focus(); return; }
    if (c) players.reveal(c.id, true); this.asked = performance.now(); $('birizin').hidden = true; this.game()?.arenaCall?.(); this.show(); $('birgor').focus({ preventScroll: true });
  }
  async send() {
    const { $, T } = this, L = this.arena?.arena_?.link, spot = L?.spot() || '1', url = `${location.origin}${location.pathname}?alan=${spot}`, note = L?.online ? '' : T.late; $('birsoz').textContent = note;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: T.text, url }); return; } catch (e) { if (e.name === 'AbortError') return; console.warn(e); } }
    try { await navigator.clipboard.writeText(`${T.text} ${url}`); $('birsoz').textContent = [T.copied, note].filter(Boolean).join(' '); } catch { $('birsoz').textContent = `${T.text} ${url}`; }
  }
}
