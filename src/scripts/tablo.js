// Rekor tablosunun görünümü. Oyun sayfasındaki bölüm ve oyun bitince açılan pencere aynısını kullanır (src/components/Records.astro).
import { FACES } from '../data/rekor.js';
import { fill } from '../i18n/oyun.js';
import { anyone, ask, leave, live, seats } from './rekor.js';
import { pageUrl, ROOT } from './root.js';
import { SITE } from '../config/site.js';

export const L = JSON.parse(document.getElementById('rekor-yazi')?.textContent || 'null'), lang = document.documentElement.lang;
const lands = new Intl.DisplayNames(lang, { type: 'region' }), num = n => n.toLocaleString(lang), DEMO = 'Deneme sürümü: puan kaydedilmez, rakip görünmez.';
export const areaName = (k, y) => k === 'dunya' ? L.world : k === 'ulke' ? lands.of(y.ad) : y.ad;
const called = r => `${L.animals[FACES.indexOf(r.yuz)]} ${r.sayi}`;
// Oyun bitince çıkan kutudaki tek satır.
export const line = d => Object.entries(d.yerler).filter(([, y]) => y.sira).map(([k, y]) => `${areaName(k, y)} #${num(y.sira)}`).join(' · ');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

export class Board {
  // info(): { name, slug } paylaşılan resim ve bağlantı içindir.
  constructor(root, info) {
    this.root = root; this.info = info; this.q = null; this.d = null; this.tab = 'dunya'; this.turn = 0; const $ = this.$ = c => root.querySelector('.' + c);
    $('r-katil').onclick = () => { this.pick(anyone()); const n = () => 6 + (Math.random() * 4 | 0); this.sum ||= { a: n(), b: n() }; $('r-islem').textContent = `${this.sum.a} × ${this.sum.b} = ?`; $('r-sonuc').value = ''; this.tell(''); $('r-form').hidden = false; $('r-katil').hidden = true; $('r-sonuc').focus(); };
    $('r-baska').onclick = () => this.pick(anyone()); $('r-vazgec').onclick = () => { this.tell(''); this.draw(); $('r-katil').focus(); };
    $('r-form').onsubmit = e => { e.preventDefault(); this.join(); };
    $('r-cik').onclick = () => { $('r-emin').hidden = false; $('r-hayir').focus(); }; $('r-hayir').onclick = () => { $('r-emin').hidden = true; $('r-cik').focus(); };
    $('r-evet').onclick = async () => { $('r-evet').disabled = true; try { await leave(); this.q.puan = 0; await this.show(this.q); this.tell(L.left); dispatchEvent(new CustomEvent('huppio-tablo', { detail: this })); } catch (e) { console.warn(e); this.tell(L.fail, true); } $('r-evet').disabled = false; };
    $('r-paylas').onclick = () => this.share();
  }
  tell(text, bad = false) { const s = this.$('r-durum'); s.textContent = text; s.classList.toggle('hata', bad); }
  pick(who) { this.who = who; this.$('r-yuz').src = L.faces[who.yuz]; this.$('r-ad').textContent = called(who); }
  // Yeni tablo. Bu arada başka tablo istendiyse eski cevap atılır. Döner: gelen bilgi ya da null.
  async show(q) {
    const at = ++this.turn; this.q = q; this.root.setAttribute('aria-busy', 'true'); let d = null, why;
    try { d = await ask(q); } catch (e) { why = e; } if (at !== this.turn) return null; this.root.removeAttribute('aria-busy');
    this.d = d; if (!d) { console.warn(why); this.draw(); this.tell(L.fail, true); return null; }
    if (!d.yerler[this.tab]) this.tab = 'dunya'; this.tell(d.dolu ? L.full : d.deneme ? DEMO : '', !!d.dolu); this.draw(); this.card = null; if (d.yerler.dunya.sira) this.paint().then(f => { if (at === this.turn) this.card = f; }, e => console.warn(e)); return d;
  }
  draw() {
    const { d, $ } = this, mine = seats.mine, y = d?.yerler[this.tab]; $('r-form').hidden = $('r-emin').hidden = true; for (const c of ['r-sekme', 'r-ben', 'r-liste', 'r-bos', 'r-alt']) $(c).hidden = !d; if (!d) return;
    $('r-sekme').replaceChildren(...Object.entries(d.yerler).map(([k, v]) => { const b = el('button', '', areaName(k, v)); b.type = 'button'; b.dataset.h = ''; b.dataset.yer = k; b.setAttribute('aria-pressed', k === this.tab); b.onclick = () => { this.tab = k; this.draw(); $('r-sekme').querySelector(`[data-yer=${k}]`).focus({ preventScroll: true }); }; return b; }));
    const best = Math.max(d.enIyi, mine ? 0 : this.q.puan); $('r-ben').hidden = !y.sira; $('r-sira').textContent = '#' + num(y.sira); $('r-kac').textContent = fill(L.of, { n: num(y.toplam) }); $('r-puan').textContent = num(this.q.puan || best); $('r-iyi').textContent = mine && this.q.puan && best > this.q.puan ? fill(L.best, { p: num(best) }) : '';
    const row = r => { const li = el('li', r.ben ? 'ben' : ''), i = el('img'), n = el('span', 'ad', called(r)); i.src = L.faces[r.yuz]; i.alt = ''; i.width = i.height = 40; if (this.tab === 'dunya' && r.ulke) n.append(el('small', '', lands.of(r.ulke))); li.append(el('b', '', num(r.sira)), i, n, el('strong', '', num(r.puan))); return li; };
    const rows = y.liste.map(row); if (mine && y.sira && !y.liste.some(r => r.ben)) { rows.push(row({ sira: y.sira, yuz: mine.yuz, sayi: mine.sayi, puan: best, ben: true })); rows.at(-1).classList.add('uzak'); }
    $('r-liste').replaceChildren(...rows); $('r-liste').hidden = !rows.length; $('r-bos').hidden = !!rows.length;
    $('r-katil').hidden = !!mine; $('r-misafir').hidden = !!mine || !this.q.puan; $('r-cik').hidden = !mine; $('r-paylas').hidden = !d.yerler.dunya.sira;
  }
  async join() {
    const { $ } = this, said = $('r-sonuc').value.trim();
    if (+said !== this.sum.a * this.sum.b) { this.tell(fill(L.adultNo, { n: said, ...this.sum }), true); $('r-sonuc').value = ''; $('r-sonuc').focus(); return; }
    $('r-sonuc').blur(); if (!seats.join(this.who)) { this.tell(L.fail, true); return; }
    const d = await this.show(this.q); if (d) { if (!d.deneme && !d.dolu && this.q.puan) this.tell(L.saved); dispatchEvent(new CustomEvent('huppio-tablo', { detail: this })); $('r-sekme').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }
  }
  // Paylaşılan resimde oyuncunun adı ve şehri yoktur: çocuğun nerede oturduğu yayılmasın.
  async paint() {
    const { name, slug } = this.info(), { dunya, ulke } = this.d.yerler, p = this.d.enIyi || this.q.puan, c = document.createElement('canvas'), x = c.getContext('2d'), load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ROOT + src; });
    const [logo, art] = await Promise.all([load('huppio/logo.webp'), load(`kapaklar/${slug}.webp`)]); await document.fonts?.load('800 80px Rubik'); c.width = 1080; c.height = 1350;
    const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#25134e'); g.addColorStop(.6, '#56209b'); g.addColorStop(1, '#342474'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    const box = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); }, say = (t, X, Y, size, color, w, weight = 800) => { do x.font = `${weight} ${size}px Rubik,system-ui,sans-serif`; while (x.measureText(t).width > w && (size -= 2) > 20); x.fillStyle = color; x.fillText(t, X, Y); }; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#fff'; box(60, 60, 960, 648, 48); x.fill(); x.save(); box(72, 72, 936, 624, 38); x.clip(); x.drawImage(art, 72, 72, 936, 624); x.restore();
    say(name, 540, 776, 62, '#fff', 940); say(num(p), 540, 896, 150, '#ffcb2e', 940);
    const ranks = [[L.world, dunya], ...(ulke?.sira ? [[areaName('ulke', ulke), ulke]] : [])], w = ranks.length > 1 ? 465 : 620; ranks.forEach(([t, y], i) => { const X = ranks.length > 1 ? 60 + i * 495 : 230; x.fillStyle = '#ffffff24'; box(X, 1000, w, 190, 40); x.fill(); say('#' + num(y.sira), X + w / 2, 1066, 86, '#67f4dc', w - 40); say(t, X + w / 2, 1144, 40, '#fff', w - 40, 600); });
    const h = 84, lw = h * logo.width / logo.height; const site = SITE.url ? new URL(SITE.url).host : SITE.name; x.font = '700 46px Rubik,system-ui,sans-serif'; const tw = x.measureText(site).width, all = lw + 28 + tw, X = 540 - all / 2; x.fillStyle = '#fff'; box(X - 34, 1220, all + 68, h + 24, 54); x.fill(); x.drawImage(logo, X, 1232, lw, h); say(site, X + lw + 28 + tw / 2, 1276, 46, '#1c1430', 600, 700);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); return new File([blob], `huppio-${slug}.png`, { type: 'image/png' });
  }
  async share() {
    const { name, slug } = this.info(), url = pageUrl(`${lang}/oyun/${slug}/`), text = fill(L.shareText, { oyun: name, p: num(this.d.enIyi || this.q.puan), n: num(this.d.yerler.dunya.sira) }), files = this.card ? [this.card] : null;
    // iPhone resimle birlikte verilen yazıyı ya da resmi düşürebiliyor (WebKit 251500); orada yalnızca resim gider, puan ve logo resmin içindedir.
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1, pic = files && navigator.canShare?.({ files });
    if (navigator.share && (pic || matchMedia('(pointer: coarse)').matches)) { try { await navigator.share(pic ? { files, ...(!apple && { text: `${text} ${url}` }) } : { text, url }); return; } catch (e) { if (e.name === 'AbortError') return; console.warn(e); } }
    if (this.card) { const a = el('a'); a.href = URL.createObjectURL(this.card); a.download = this.card.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
    try { await navigator.clipboard.writeText(`${text} ${url}`); this.tell(L.copied); } catch { this.tell(`${text} ${url}`); }
  }
}

// Oyun sayfasındaki bölüm: sürüm ve kamerayla ya da kamerasız seçimi. Ancak yaklaşılınca istenir.
const part = document.getElementById('rekorlar');
if (part && live) {
  part.hidden = false; const { oyun, ad, slug } = part.dataset, select = part.querySelector('select'), ways = [...part.querySelectorAll('[data-dokunma]')], board = new Board(part.querySelector('.rekor'), () => ({ name: ad, slug })); let way = matchMedia('(pointer: coarse)').matches ? 1 : 0, seen = false;
  const show = () => { for (const b of ways) b.setAttribute('aria-pressed', +b.dataset.dokunma === way); if (seen) board.show({ oyun, surum: select.value, dokunma: way, puan: 0 }); };
  select.onchange = show; for (const b of ways) b.onclick = () => { way = +b.dataset.dokunma; show(); }; show();
  const near = new IntersectionObserver(s => { if (s.some(e => e.isIntersecting)) { near.disconnect(); seen = true; show(); } }, { rootMargin: '500px' }); near.observe(part);
  addEventListener('huppio-tablo', e => { if (e.detail !== board) show(); }); addEventListener('huppio-kart', show);
}
