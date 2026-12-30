// Sözcük eşleri: öğrenilen dildeki sözcük resmiyle ya da oyuncunun dilindeki karşılığıyla eşlenir. Tek başına ya da iki kişi yarışarak.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { T } from '../i18n/oyun.js';
import { NAMES, PICS } from './onset.js';
import { hush, speak, voiceFor } from './speak.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', TEAM = ['#1e7bff', '#ff3d5a'], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .6, WAIT = 1.6;
export const LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr', 'nl', 'pt', 'vi', 'ja'];
// İlk ses oyununda sesi yüzünden sorulmayan, anlamı açık adlar.
const MORE = {
  en: { anahtar: 'key' }, de: { araba: 'Auto', saat: 'Uhr', yildiz: 'Stern', yumurta: 'Ei', 'h-kus': 'Vogel', 'h-orumcek': 'Spinne' },
  fr: { limon: 'citron', yumurta: 'œuf', kirpi: 'hérisson', 'h-kus': 'oiseau', 'h-kopek': 'chien', 'h-ayi': 'ours', 'h-fok': 'phoque', 'y-kabak': 'citrouille', miknatis: 'aimant' },
  es: { anahtar: 'llave', havuc: 'zanahoria', yumurta: 'huevo', 'h-inek': 'vaca', 'h-karinca': 'hormiga', 'h-tilki': 'zorro' }, it: { araba: 'macchina', saat: 'sveglia', balon0: 'palloncino', yumurta: 'uovo' },
  nl: { araba: 'auto', limon: 'citroen', yumurta: 'ei' }, pt: { anahtar: 'chave', havuc: 'cenoura', 'c-gunes-gozlugu': 'óculos', miknatis: 'ímã' },
  vi: { araba: 'ô tô', 'h-penguen': 'chim cánh cụt', 'h-karinca': 'con kiến', 'c-semsiye': 'cái ô', 'c-gunes-gozlugu': 'kính râm', piyano: 'đàn piano', trompet: 'kèn trumpet' }, ja: { 'y-kelebek': 'ちょうちょ' }, tr: {},
};
// { dil: { resim: ad } }
export const WORDS = Object.fromEntries(LANGS.map(l => [l, { ...Object.fromEntries(NAMES[l].map(o => [o.pic, o.word])), ...Object.fromEntries(Object.entries(MORE[l]).map(([k, w]) => [k, w.normalize('NFC')])) }]));
// Japonca bilmeyen oyuncu için okunuş: とけい → tokei.
const KANA = 'あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo'.split(' ').reduce((m, s) => ({ ...m, [s[0]]: s.slice(1) }), {});
export function romaji(s) { let r = ''; for (const c of s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))) if (c === 'ー') r += r.at(-1); else if ('ゃゅょ'.includes(c)) { const y = { ゃ: 'a', ゅ: 'u', ょ: 'o' }[c]; r = r.slice(0, -1) + (/(sh|ch|j)i$/.test(r) ? y : 'y' + y); } else r += c === 'っ' ? '*' : KANA[c] || ''; return r.replace(/\*(?=ch)/g, 't').replace(/\*([a-z])/g, '$1$1').replace(/\*/g, ''); }
// ask: soruda sözcük mü resim mi durur. show: seçenekler resim mi, kendi dilin mi, öğrenilen dil mi.
export const RULES = { resim: { ask: 'word', show: 'pic', n: 4 }, ceviri: { ask: 'word', show: 'own', n: 4 }, sozcuk: { ask: 'pic', show: 'word', n: 4 }, iki: { ask: 'word', show: 'pic', n: 3 } };
export const NEW = 6, ROUNDS = 10, DUEL = 9;
const page = () => { const l = (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2); return LANGS.includes(l) ? l : 'en'; };
GAMES.push({ id: 'lingo', icon: 'diller', art: [...PICS, 'robot-dusun', 'robot-sevinc'], behind: true, kinds: LANGS.filter(l => l !== page()).map(id => ({ id })), modes: [{ id: 'resim', stars: [13, 20, 27] }, { id: 'ceviri', stars: [13, 20, 27] }, { id: 'sozcuk', stars: [12, 19, 26] }, { id: 'iki', stars: [1, 5, 7] }] });
SPRITES.push('diller');
// İki dilde de adı olan ve iki dilde aynı yazılmayan resimler.
export const pool = (own, to) => PICS.filter(k => WORDS[own][k] && WORDS[to][k] && WORDS[own][k].toLowerCase() !== WORDS[to][k].toLowerCase());
const stop = Game.prototype.stop;

Object.assign(Game.prototype, {
  stop(...a) { if (this.lingo_) hush(); return stop.apply(this, a); },
  lingoPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, duo = this.mode.id === 'iki', R = RULES[this.mode.id], n = R.n, top = wide ? H * .29 : U * (slim ? .61 : .52), end = wide ? H * .875 : H - U * (slim ? .3 : .25), all = end - top, ph = all * (wide ? .35 : slim ? .22 : .28), y0 = top + ph + all * .035, area = end - y0;
    const lane = duo ? W * (wide ? .46 : .5) : W * (wide ? .86 : 1), left = w => duo ? (w ? W / 2 : W / 2 - lane) : (W - lane) / 2; let cols, hw, hh;
    if (R.show === 'pic') { let r = 0; for (let c = 1; c <= n; c++) if (n % c === 0) { const s = Math.min(lane * .94 / c, area / (n / c)) * .46; if (s > r) { r = s; cols = c; } } hw = hh = r; } else { cols = slim ? 1 : 2; hw = Math.min(lane * .94 / cols * .47, U * .45); hh = Math.min(area / (n / cols) * .43, U * .1); }
    const rows = n / cols, gx = Math.min(lane * .94 / cols, hw * 2.5), gy = area / rows;
    return { ask: { x: W / 2, y: top + ph / 2, hh: ph / 2, hw: R.ask === 'pic' ? ph / 2 : Math.min(W * (wide ? .2 : .42), ph * 1.7) }, hw, hh, at: (i, w = 0) => ({ x: left(w) + lane / 2 + (i % cols - (cols - 1) / 2) * gx, y: y0 + ((i / cols | 0) + .5) * gy }), text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 }, robot: wide && !duo ? { x: W * .17, y: top + ph / 2, z: ph } : null, y0, end, lane };
  },
  // Seçenekler ve sorunun kendisi: soruya dokununca sözcük yeniden okunur.
  lingoSpots() { const Q = this.lingo_; if (Q?.phase !== 'plan') return []; const P = this.lingoPlace(); return [...Q.sides.flatMap((s, w) => s.wait > 0 ? [] : s.opts.map((o, i) => ({ id: w + ':' + i, w, i, o, hw: P.hw, hh: P.hh, r: Math.min(P.hw, P.hh), ...P.at(i, w) })).filter(b => !b.o.at)), ...(Q.voice && RULES[this.mode.id].ask === 'word' ? [{ id: 'soru', ...P.ask, r: P.ask.hh }] : [])]; },
  lingoDeal() {
    const o = this.lingo_, duo = this.mode.id === 'iki', own = o?.own || page(), to = this.kind.id, all = o?.all || pool(own, to), k = (o?.k ?? -1) + 1, missed = o?.missed || new Set(); let list = o?.list || mixed(all).slice(0, duo ? DUEL : NEW);
    // Altı yeni sözcükten sonra önce yanılınanlar, sonra ötekiler yeniden sorulur.
    if (!duo && k === NEW) list = [...list, ...[...mixed(list.filter(p => missed.has(p))), ...mixed(list.filter(p => !missed.has(p)))].slice(0, ROUNDS - NEW)].map((p, i, a) => i === NEW && p === a[NEW - 1] ? a[NEW + 1] : i === NEW + 1 && a[NEW] === a[NEW - 1] ? a[NEW] : p);
    const pic = list[k], others = mixed(all.filter(p => p !== pic)).slice(0, RULES[this.mode.id].n - 1), side = () => ({ opts: mixed([pic, ...others]).map(p => ({ pic: p, ok: p === pic, at: 0 })), wait: 0, bad: -1, no: 9 });
    this.lingo_ = { own, to, all, k, list, missed, pic, pts: o?.pts || [0, 0], sides: duo ? [side(), side()] : [side()], wrong: 0, by: -1, talk: false, voice: !!voiceFor(to), phase: 'plan', t: 0, idle: 0, hold: {}, locks: [], over: false }; if (RULES[this.mode.id].ask === 'word') this.lingoSay(pic);
  },
  lingoSay(pic) { const Q = this.lingo_; speak([WORDS[Q.to][pic]], Q.to, i => { Q.talk = i >= 0; }); },
  lingoStars() { return Math.max(1, 3 - this.lingo_.wrong); },
  lingo(dt, hands) {
    this.stars = this.mode.stars; if (!this.lingo_) this.lingoDeal(); const Q = this.lingo_, duo = Q.sides.length > 1; Q.t += dt; for (const s of Q.sides) { s.no += dt; s.wait = Math.max(0, s.wait - dt); }
    if (Q.phase === 'won') { if (Q.t > 2.4) { if (Q.k >= (duo ? DUEL : ROUNDS) - 1) { if (!Q.over) { Q.over = true; hush(); if (duo) this.confetti(); this.finish(); } } else this.lingoDeal(); } return; }
    Q.idle += dt; if (Q.t < .4) return; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.abs(h.l[8].x - b.x) < b.hw * 1.03 && Math.abs(h.l[8].y - b.y) < b.hh * 1.03; Q.locks = Q.locks.filter(b => seen.some(h => over(h, b)));
    for (const b of this.lingoSpots()) { const on = !Q.locks.some(l => l.id === b.id) && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold[b.id] = 0; if (!this.touch) Q.locks.push(b); if (b.id === 'soru') { Q.idle = 0; this.lingoSay(Q.pic); } else { this.lingoPick(b.i, b.w); if (Q.phase === 'won') return; } } }
  },
  lingoPick(i, w = 0) {
    const Q = this.lingo_, S = Q.sides[w], o = S.opts[i], at = this.lingoPlace().at(i, w), duo = Q.sides.length > 1; Q.idle = 0; o.at = this.clock || 1e-6;
    if (!o.ok) { S.no = 0; S.bad = i; Q.missed.add(Q.pic); this.say('miss', .6); if (duo) S.wait = WAIT; else { Q.wrong++; this.series = 0; this.lingoSay(o.pic); } return; }
    Q.phase = 'won'; Q.t = 0; Q.by = w; S.no = 9; this.burst(at.x, at.y, duo ? TEAM[w] : '#ffd83d', 16); this.say('star'); this.lingoSay(Q.pic);
    if (duo) { Q.pts[w]++; this.score = Math.max(...Q.pts); this.pops.push({ t: '+1', x: at.x, y: at.y - this.U * .1, age: 0, c: '#7dff9b' }); return; }
    const n = this.lingoStars(); this.gain(n, at.x, at.y - this.U * .1); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series);
  },
  // İpucu: iki yanlıştan sonra ya da uzun beklenince doğru seçenek parlar.
  lingoHint() { const Q = this.lingo_; return Q.phase === 'plan' && (Q.sides.length > 1 ? Q.idle > 16 : Q.wrong >= 2 || Q.idle > 16); },
  lingoWord() { const Q = this.lingo_, w = T.lingoWords, pair = k => `${WORDS[Q.to][k]} = ${WORDS[Q.own][k]}`, S = Q.sides[0]; if (Q.phase === 'won') return pair(Q.pic); if (Q.sides.length > 1) return w[3]; if (S.no < 2.4) return pair(S.opts[S.bad].pic); return w[{ resim: 0, ceviri: 1, sozcuk: 2 }[this.mode.id]].replace('{l}', T.versions.lingo[Q.to]); },

  // ---- çizim
  lingoDraw(x) {
    const Q = this.lingo_; if (!Q || this.over) return; const { U, W, H } = this, P = this.lingoPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', R = RULES[this.mode.id], duo = Q.sides.length > 1, hint = this.lingoHint();
    const fit = (s, X, Y, z, w, c, edge) => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (edge) { x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); };
    const pic = (k, X, Y, s) => x.drawImage(sticker(k), X - s / 2, Y - s / 2, s, s), box = (X, Y, hw, hh, fill, edge, w) => { x.beginPath(); x.roundRect(X - hw, Y - hh, hw * 2, hh * 2, Math.min(hw, hh) * .36); x.fillStyle = fill; x.fill(); x.strokeStyle = edge; x.lineWidth = U * w; x.stroke(); };
    // Öğrenilen dildeki sözcük; Japoncada altında okunuşu.
    const word = (k, X, Y, z, w, c = INK) => { const s = WORDS[Q.to][k]; if (Q.to !== 'ja') return fit(s, X, Y, z, w, c); fit(s, X, Y - z * .3, z * .82, w, c); fit(romaji(s), X, Y + z * .48, z * .46, w, '#6b5f86'); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#28c4b0'); g.addColorStop(1, '#2f6fe0'); if (!this.view?.fon) { x.fillStyle = g; x.fillRect(0, 0, W, H); }
    // Arkada süzülen konuşma balonları.
    x.fillStyle = '#ffffff1f'; if (!this.view?.fon) for (let i = 0; i < 9; i++) { const X = W * ((i * .618 + .08) % 1), Y = H * ((i * .37 + .1) % 1) + Math.sin(t * .5 + i) * U * .02, s = U * (.05 + i % 3 * .025); x.beginPath(); x.roundRect(X - s, Y - s * .7, s * 2, s * 1.4, s * .5); x.fill(); x.beginPath(); x.moveTo(X - s * .5, Y + s * .65); x.lineTo(X - s * .6, Y + s * 1.15); x.lineTo(X, Y + s * .65); x.fill(); } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el seçeneklerin arkasında
    if (duo) for (const w of [0, 1]) { x.globalAlpha = won && Q.by === w ? .5 : .24; x.beginPath(); x.roundRect((w ? W / 2 : W / 2 - P.lane) + U * .008, P.y0 - U * .01, P.lane - U * .016, P.end - P.y0 + U * .025, U * .04); x.fillStyle = TEAM[w]; x.fill(); x.globalAlpha = 1; }
    const A = P.ask, beat = Q.talk ? 1 + .025 * Math.sin(t * 12) : 1; box(A.x, A.y, A.hw * beat, A.hh * beat, '#fff3b8', '#ff8a00', .01);
    if (R.ask === 'pic') pic(Q.pic, A.x, A.y, A.hh * 1.8); else if (won) { pic(Q.pic, A.x - A.hw + A.hh, A.y, A.hh * 1.6); word(Q.pic, A.x + A.hh * .8, A.y, A.hh * .72, A.hw * 2 - A.hh * 2.2); } else word(Q.pic, A.x, A.y, A.hh * .95, A.hw * 1.75);
    if (Q.voice && R.ask === 'word') { const r = Math.max(A.hh * .28, U * .028), X = A.x + A.hw, Y = A.y - A.hh; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#7a3dff'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); for (const [a, b] of [[-.55, -.2], [-.25, -.2], [.08, -.5], [.08, .5], [-.25, .2], [-.55, .2]]) x.lineTo(X + r * a, Y + r * b); x.fill(); x.lineWidth = r * .14; for (const q of [.3, .55]) { x.beginPath(); x.arc(X + r * .1, Y, r * q, -.8, .8); x.stroke(); } }
    Q.sides.forEach((S, w) => S.opts.forEach((o, i) => {
      const a = P.at(i, w), bad = S.bad === i && S.no < .7, good = won && o.ok && Q.by === w, gone = !o.ok && o.at, lit = hint && o.ok, X = a.x + (bad ? Math.sin(S.no * 45) * P.hh * .08 : 0), Y = a.y - (good ? Math.abs(Math.sin(t * 6)) * P.hh * .1 : 0), k = lit ? 1 + .025 * Math.sin(t * 7) : 1, h = Q.hold[w + ':' + i] || 0;
      box(X, Y, P.hw * k, P.hh * k, bad ? '#ffc2cb' : good ? '#d6f8c8' : lit ? '#ffe27a' : gone ? '#d9d4e2' : '#fffdf4', bad ? '#d92c48' : good ? '#2f9e3c' : lit ? '#ff9d00' : INK, good || bad || lit ? .01 : .006); x.globalAlpha = gone && !bad || S.wait > 0 ? .4 : 1;
      if (R.show === 'pic') { const named = o.at && !duo; pic(o.pic, X, Y - (named ? P.hh * .18 : 0), P.hh * (named ? 1.45 : 1.8)); if (named) word(o.pic, X, Y + P.hh * (Q.to === 'ja' ? .69 : .74), P.hh * .34, P.hw * 1.8); }
      else { const seen = o.at || won && o.ok, s = seen ? P.hh * 1.6 : 0, wide = P.hw * 1.8 - s; if (seen) pic(o.pic, X - P.hw + P.hh, Y, s); if (R.show === 'own') fit(WORDS[Q.own][o.pic], X + s * .5, Y, P.hh * .85, wide, INK); else word(o.pic, X + s * .5, Y, P.hh * .9, wide); }
      x.globalAlpha = 1; if (h > .03 && cam) { x.beginPath(); x.arc(X, Y, P.hh * .8, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); }
    }));
    const L = P.text; fit(this.lingoWord(), L.x, L.y, L.z, L.w, !won && !duo && Q.sides[0].no < 2.4 ? '#fff0a8' : '#fff', true); const St = P.stars;
    if (duo) for (const w of [0, 1]) { const X = St.x + (w ? 1 : -1) * St.r * 2.6, s = St.r * 1.25 * (won && Q.by === w ? 1.12 : 1); x.beginPath(); x.roundRect(X - s * 1.8, St.y - s, s * 3.6, s * 2, s); x.fillStyle = TEAM[w]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke(); fit(String(Q.pts[w]), X, St.y, s * 1.5, s * 3, '#fff'); }
    else { const n = this.lingoStars(); for (let i = 0; i < 3; i++) star(x, St.x + (i - 1) * St.r * 2.5, St.y, St.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffe14d' : '#ffffff60'); }
    if (P.robot) { const { x: X, y: Y, z: s } = P.robot; pic(won ? 'robot-sevinc' : 'robot-dusun', X, Y + Math.sin(t * 2) * s * .03, s); }
    x.restore();
  },
  // El seçeneklerin arkasında kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  lingoFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
