// Çevrimiçi alanda "Birlikte oynayın" penceresi: tanıdığı aynı alana çağıran bağlantı ve takma adın öbür oyunculara görünmesi.
// Bağlantıda yalnızca oda ve yer numarası vardır. Takma ad kendiliğinden gitmez: bir büyük çarpma sorusunu yanıtlayıp izin verir, izin aynı yerden geri alınır.
import { meet } from '../net/link.js';
import { fill } from '../i18n/oyun.js';
import { clean, FACES, players } from './oyuncu.js';

const sum = () => { const n = () => 6 + (Math.random() * 4 | 0); return { a: n(), b: n() }; };

export class Together {
  // day: açık online yarışı ya da maçı veren işlev (scripts/yaris.js, scripts/mac.js); pencere aynı işi onun bağlantısıyla yapar.
  constructor($, game, day) {
    this.$ = $; this.game = game; this.days = day; this.T = JSON.parse($('birlikte').dataset.yazi); this.called = !!meet.at;
    $('cagir').onclick = () => this.open(); $('birkapat').onclick = () => this.close(); $('birpay').onclick = () => this.send(); $('birgor').onclick = () => this.turn();
    $('birlikte').onclick = e => { if (e.target === $('birlikte')) this.close(); }; $('birlikte').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') this.close(); };
    $('birizin').onsubmit = e => { e.preventDefault(); this.allow(); };
    $('isim').onsubmit = e => { e.preventDefault(); this.agree(); }; $('isimgec').onclick = () => { this.skipped = true; this.leave(); }; $('isim').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') $('isimgec').click(); };
    // Kart başka sekmede açılırsa dönünce ad burada da görünür.
    addEventListener('storage', () => { this.recall(); if (!$('birlikte').hidden) this.show(); });
  }
  get day() { return this.days?.(); }
  get shown() { return !this.$('birlikte').hidden || !this.$('isim').hidden; }
  get allowed() { const c = players.mine; return !!c && (this.T.wide ? c.acik === 2 : !!c.acik); }
  get race() { return this.T.race && this.day?.on && this.day.link.game === this.T.race ? this.day : null; }
  get arena() { const g = this.game(), r = this.race; if (r) return { link: r.link, seen: r.link.online && r.link.names.get(r.link.s?.me), n: r.number(), slow: !r.link.online }; const A = !this.T.race && g?.mode?.id === 'arena' ? g.arena_ : null; return A ? { link: A.link, seen: A.link.online && A.names.get(A.id), n: g.arenaNumber(), slow: A.t <= 3 } : null; }
  recall() { this.game()?.arenaCall?.(); this.day?.named(); }
  rest(on) { const g = this.game(); if (g) g.arenaRest = on; if (this.day) this.day.resting = on && this.day.at === 'bekle'; }
  fit() { this.$('cagir').hidden = !(this.race || !this.T.race && this.game()?.mode?.id === 'arena') || !!import.meta.env?.PUBLIC_UYGULAMA; if (!this.arena) this.close(); }
  open() { if (!this.arena) return; this.rest(true); this.$('birsoz').textContent = ''; this.$('birizin').hidden = true; this.$('birlikte').hidden = false; this.show(); this.$('birpay').focus({ preventScroll: true }); this.watch = setInterval(() => this.show(), 700); }
  close() { clearInterval(this.watch); clearInterval(this.look); this.$('isim').hidden = true; this.rest(false); if (this.$('birlikte').hidden) return; this.$('birlikte').hidden = true; document.activeElement?.blur(); }

  // Online sürüme girerken isim bir kez sorulur ki yan yana oynayan çocuklar birbirini tanısın. Oyun o sırada bekler. İsimsiz oynayana sayfa açık kaldıkça yeniden sorulmaz.
  // Döner: isim zaten görünüyorsa bir kez o isim (kardeşinin kartıyla oynayan fark etsin), yoksa boş.
  greet() {
    clearInterval(this.look); if (!this.$('isim').hidden) this.leave(); if (this.allowed) { const n = players.mine.ad; if (n === this.told) return ''; this.told = n; return n; } if (!this.skipped) this.ask(''); return '';
  }
  ask(note) {
    const { $ } = this; this.sum = sum(); this.rest(true); $('isimad').value = players.mine?.ad || ''; $('isimcarp').textContent = `${this.sum.a} × ${this.sum.b} = ?`; $('isimsay').value = ''; $('isimyan').textContent = note; $('isim').hidden = false; $('isimad').focus({ preventScroll: true });
  }
  leave() { this.$('isim').hidden = true; this.rest(false); document.activeElement?.blur(); }
  agree() {
    const { $, T } = this, said = $('isimsay').value.trim(), ad = clean($('isimad').value), no = (id, text) => { $('isimyan').textContent = text; $(id).value = ''; $(id).focus(); }; if (!ad) { no('isimad', T.nameNo); return; }
    if (+said !== this.sum.a * this.sum.b) { no('isimsay', fill(T.adultNo, { n: said, ...this.sum })); return; }
    let c = players.mine; if (c) players.edit(c.id, ad); else c = players.create(ad, FACES[0]); if (c) players.reveal(c.id, 2); this.recall(); this.leave(); this.check();
  }
  // Sunucunun süzgeci ismi geçirmediyse söyler ve başka isim ister.
  check() {
    let n = 0; clearInterval(this.look); this.look = setInterval(() => { const A = this.arena, c = players.mine; if (++n > 20 || !this.allowed) { clearInterval(this.look); return; } if (!A?.link.online || !A.link.fast || A.slow) { n--; if (++this.idle > 60) clearInterval(this.look); return; } if (A.seen) clearInterval(this.look); else if (n > 4) { clearInterval(this.look); players.reveal(c.id, false); this.recall(); this.ask(fill(this.T.bad, { n: c.ad })); } }, 500); this.idle = 0;
  }

  // Öbür oyuncuların şu an gördüğü.
  show() {
    const { $, T } = this, A = this.arena, c = players.mine, on = this.allowed, seen = A?.seen, n = A?.n || '';
    const say = !c ? T.card : !on ? fill(T.number, { n }) : A?.link.online && A.link.fast && !seen && !A.slow && performance.now() - (this.asked || 0) > 1500 ? fill(T.bad, { n: c.ad }) : fill(T.shown, { n: seen || c.ad });
    if ($('birad').textContent !== say) $('birad').textContent = say; $('birkart').hidden = !!c; $('birgor').hidden = !c || !$('birizin').hidden; $('birgor').textContent = on ? T.hide : T.show;
  }
  turn() {
    const { $, T } = this, c = players.mine; if (!c) return; if (this.allowed) { players.reveal(c.id, false); this.recall(); this.show(); return; }
    this.sum = sum(); $('birsor').textContent = fill(T.ask, { n: c.ad }); $('bircarp').textContent = `${this.sum.a} × ${this.sum.b} = ?`; $('birsay').value = $('biryan').textContent = ''; $('birizin').hidden = false; this.show(); $('birsay').focus();
  }
  allow() {
    const { $, T } = this, sum = this.sum, said = $('birsay').value.trim(), c = players.mine; if (+said !== sum.a * sum.b) { $('biryan').textContent = fill(T.adultNo, { n: said, ...sum }); $('birsay').value = ''; $('birsay').focus(); return; }
    if (c) players.reveal(c.id, T.wide ? 2 : true); this.asked = performance.now(); $('birizin').hidden = true; this.recall(); this.show(); $('birgor').focus({ preventScroll: true });
  }
  async send() {
    const { $, T } = this, L = this.arena?.link, spot = L?.spot() || '1', url = `${location.origin}${location.pathname}?${L?.param || 'alan'}=${spot}`, note = L?.online ? '' : T.late; $('birsoz').textContent = note;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: T.text, url }); return; } catch (e) { if (e.name === 'AbortError') return; console.warn(e); } }
    try { await navigator.clipboard.writeText(`${T.text} ${url}`); $('birsoz').textContent = [T.copied, note].filter(Boolean).join(' '); } catch { $('birsoz').textContent = `${T.text} ${url}`; }
  }
}
