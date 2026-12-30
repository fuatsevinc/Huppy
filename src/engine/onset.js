// İlk ses: karttaki resimle aynı sesle başlayan resim bulunur. Ölçüt yazılan harf değil, duyulan sestir.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { T } from '../i18n/oyun.js';
import { hush, speak, voiceFor } from './speak.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const HOLD = .6;
export const PICS = 'araba gemi saat kilit anahtar davul gitar tren roket yildiz top balon0 kasik havuc uzum limon portakal karpuz elma yumurta ordek kirpi h-balik h-ari h-kus h-inek h-kopek h-ayi h-penguen h-tavsan h-kurbaga h-orumcek h-karinca h-tavuk h-tilki h-fare h-yilan h-fok y-kelebek y-domates y-kabak c-semsiye c-eldiven c-gunes-gozlugu piyano trompet c-bere miknatis s-tac'.split(' ');
// PICS sırasıyla. İlk ses, ilk harftir; değilse ardından ":" ile yazılır (Schloss:Sch). "-": ilk harfi ile ilk sesi uyuşmayan,
// sessiz harfle ya da kararsız sesle başlayan adlar. Örnek: İngilizcede key ile car aynı sesle başlar ama başka yazılır.
const LISTS = {
  tr: 'araba|tekne|saat|kilit|anahtar|davul|gitar|tren|roket|yıldız|top|balon|kaşık|havuç|üzüm|limon|portakal|karpuz|elma|yumurta|ördek|kirpi|balık|arı|kuş|inek|köpek|ayı|penguen|tavşan|kurbağa|örümcek|karınca|tavuk|tilki|fare|yılan|fok|kelebek|domates|balkabağı|şemsiye|eldiven|gözlük|piyano|trompet|bere|mıknatıs|taç',
  en: 'car|boat|clock|lock|-|drum|guitar|train|rocket|star|ball|balloon|spoon|carrot|grapes|lemon|orange|watermelon|apple|egg|duck|hedgehog|fish|bee|bird|cow|dog|bear|penguin|rabbit|frog|spider|ant|hen|fox|mouse|snake|seal|butterfly|tomato|pumpkin|umbrella|mittens|sunglasses|piano|trumpet|hat|magnet|crown',
  de: '-|Boot|-|Schloss:Sch|Schlüssel:Sch|Trommel|Gitarre|Zug|Rakete|-|Ball|Ballon|Löffel|Karotte|Trauben|Zitrone|Orange|Wassermelone|Apfel|-|Ente|Igel|Fisch|Biene|-|Kuh|Hund|Bär|Pinguin|Hase|Frosch|-|Ameise|Huhn|Fuchs|Maus|Schlange:Sch|Robbe|Schmetterling:Sch|Tomate|Kürbis|Regenschirm|Handschuhe|Sonnenbrille|Klavier|Trompete|Mütze|Magnet|Krone',
  fr: 'voiture|bateau|réveil|cadenas|clé|tambour|guitare|train|fusée|étoile|ballon|-|cuillère|carotte|raisin|-|orange|pastèque|pomme|-|canard|-|poisson|abeille|-|vache|-|-|-|lapin|grenouille|araignée|fourmi|poule|renard|souris|serpent|-|papillon|tomate|-|parapluie|moufles|lunettes|piano|trompette|bonnet|-|couronne',
  es: 'coche|barco|reloj|candado|-|tambor|guitarra|tren|cohete|estrella|pelota|globo|cuchara|-|uvas|limón|naranja|sandía|manzana|-|pato|erizo|pez|abeja|pájaro|-|perro|oso|pingüino|conejo|rana|araña|-|gallina|-|ratón|serpiente|foca|mariposa|tomate|calabaza|paraguas|manoplas|gafas|piano|trompeta|gorro|imán|corona',
  it: '-|barca|-|lucchetto|chiave|tamburo|chitarra|treno|razzo|stella|palla|-|cucchiaio|carota|uva|limone|arancia|anguria|mela|-|anatra|riccio|pesce|ape|uccello|mucca|cane|orso|pinguino|coniglio|rana|ragno|formica|gallina|volpe|topo|serpente|foca|farfalla|pomodoro|zucca|ombrello|muffole|occhiali|pianoforte|tromba|berretto|calamita|corona',
  nl: '-|boot|wekker|slot|sleutel|trommel|gitaar|trein|raket|ster|bal|ballon|lepel|wortel|druiven|-|sinaasappel|watermeloen|appel|-|eend|egel|vis|bij|vogel|koe|hond|beer|pinguïn|konijn|kikker|spin|mier|kip|vos|muis|slang|zeehond|vlinder|tomaat|pompoen|paraplu|wanten|zonnebril|piano|trompet|muts|magneet|kroon',
  pt: 'carro|barco|relógio|cadeado|-|tambor|guitarra|trem|foguete|estrela|bola|balão|colher|-|uva|limão|laranja|melancia|maçã|ovo|pato|ouriço|peixe|abelha|pássaro|vaca|cachorro|urso|pinguim|coelho|sapo|aranha|formiga|galinha|raposa|rato|cobra|foca|borboleta|tomate|abóbora|guarda-chuva|luvas|-|piano|trompete|gorro|-|coroa',
  vi: '-|thuyền:Th|đồng hồ|ổ khóa|chìa khóa:Ch|trống:Tr|đàn ghi ta|tàu hỏa|tên lửa|ngôi sao:Ng|bóng|bóng bay|thìa:Th|cà rốt|nho:Nh|chanh:Ch|cam|dưa hấu|táo|trứng:Tr|vịt|nhím:Nh|cá|ong|chim:Ch|bò|chó:Ch|gấu|-|thỏ:Th|ếch|nhện:Nh|-|gà|cáo|chuột:Ch|rắn|hải cẩu|bướm|cà chua|bí ngô|-|găng tay|-|-|-|mũ len|nam châm|vương miện',
  ja: 'くるま|ふね|とけい|-|かぎ|たいこ|ギター:ぎ|きかんしゃ|ロケット:ろ|ほし|ボール:ぼ|ふうせん|スプーン:す|にんじん|ぶどう|レモン:れ|オレンジ:お|すいか|りんご|たまご|あひる|はりねずみ|さかな|はち|とり|うし|いぬ|くま|ペンギン:ぺ|うさぎ|かえる|くも|あり|にわとり|きつね|ねずみ|へび|アザラシ:あ|-|トマト:と|かぼちゃ|かさ|てぶくろ|サングラス:さ|ピアノ:ぴ|トランペット:と|ぼうし|じしゃく|おうかん',
};
// { dil: [{ pic, word, key }] }. key: küçük harfle ilk ses.
export const NAMES = Object.fromEntries(Object.entries(LISTS).map(([l, s]) => [l, s.normalize('NFC').split('|').map((w, i) => { const [word, key] = w.split(':'); return { pic: PICS[i], word, key: (key || [...word][0]).toLocaleLowerCase(l) }; }).filter(o => o.word !== '-')]));
// Birbirine yakın sesler aynı soruda çeldirici olmaz: k ile g, t ile d, sch ile s, ö ile o gibi.
const NEAR = ['ckgq', 'td', 'pb', 'fvw', 'szj', 'oöu', 'iy', 'ea'], EXTRA = { vi: [['ch', 'tr'], ['d', 'r'], ['ng', 'nh']], de: [['sch', 'z']], ja: [['ぎ', 'き']] };
export function alike(a, b, lang) { const base = s => s.normalize('NFD')[0], x = base(a), y = base(b); return a === b || x === y || NEAR.some(n => n.normalize('NFD').includes(x) && n.normalize('NFD').includes(y)) || (EXTRA[lang] || []).some(p => p.includes(a) && p.includes(b)); }
// yes: doğru resim sayısı (en az, en çok). n: bütün seçenekler. names: seçeneklerin adı baştan yazar. label: karttaki resmin adı yazar.
export const RULES = { kolay: { yes: [1, 1], n: 2, names: true, label: true }, zor: { yes: [1, 1], n: 4, label: true }, usta: { yes: [2, 3], n: 6 } };
GAMES.push({ id: 'onset', icon: 'ilkses', art: [...PICS, 'robot-dusun', 'robot-sevinc'], behind: true, modes: ['kolay', 'zor', 'usta'].map(id => ({ id, stars: [10, 16, 22] })) });
SPRITES.push('ilkses');
// Sekiz tur: { key, card, opts: [{ pic, word, key, ok }] }. Aynı ses art arda, aynı kart ikinci kez gelmez.
export function newSounds(mode, lang) {
  const all = NAMES[lang] || NAMES.en, R = RULES[mode], groups = Map.groupBy ? Map.groupBy(all, o => o.key) : all.reduce((m, o) => m.set(o.key, [...m.get(o.key) || [], o]), new Map()), keys = [...groups].filter(([, g]) => g.length > R.yes[0]).map(([k]) => k), order = [], used = new Set(); while (order.length < 8) { const b = mixed(keys); if (b[0] !== order.at(-1)) order.push(...b); }
  return order.slice(0, 8).map(key => { const g = mixed(groups.get(key)), card = g.find(o => !used.has(o.pic)) || g[0]; used.add(card.pic); const yes = g.filter(o => o !== card).slice(0, R.yes[1]), no = []; for (const o of mixed(all)) if (no.length < R.n - yes.length && !alike(o.key, key, lang)) no.push(o); return { key, card, opts: mixed([...yes.map(o => ({ ...o, ok: true })), ...no.map(o => ({ ...o, ok: false }))]) }; });
}

const stop = Game.prototype.stop;
Object.assign(Game.prototype, {
  stop(...a) { if (this.onset_) hush(); return stop.apply(this, a); },
  onsetPlace() {
    const { U, W, H } = this, wide = W > H, slim = H > W * 1.5, n = this.onset_?.opts.length || RULES[this.mode.id].n, cols = wide ? n : slim ? (n === 4 ? 2 : Math.min(n, 3)) : n === 6 ? 3 : n, rows = Math.ceil(n / cols), top = wide ? H * .29 : U * (slim ? .61 : .52), end = wide ? H * .875 : H - U * (slim ? .3 : .25);
    const rh = Math.min((end - top) / (rows + 1.12), U * .5), shift = (end - top - rh * (rows + 1.12)) / 2, r = Math.min(rh * .45, W * (wide ? .86 : .96) / cols * .45), gap = Math.min(W * (wide ? .86 : .97) / cols, r * 2.9);
    return { card: { x: W / 2, y: top + shift + rh * .5, r: rh * .47 }, r, at: i => { const row = i / cols | 0; return { x: W / 2 + (i % cols - (Math.min(cols, n - row * cols) - 1) / 2) * gap, y: top + shift + rh * (row + 1.62) }; }, text: wide ? { x: W * .4, y: H * .2, z: H * .055, w: W * .42 } : { x: W * .5, y: U * (slim ? .55 : .455), z: U * .05, w: W * .9 }, stars: wide ? { x: W * .4, y: H * .085, r: Math.min(H * .035, W * .022) } : { x: W * .5, y: U * (slim ? .45 : .385), r: U * .034 }, robot: wide ? { x: W * .17, y: top + shift + rh * .5, z: rh } : null };
  },
  // Seçenekler, sonra kartın kendisi: karta dokununca kelime yeniden okunur.
  onsetSpots() { const Q = this.onset_; if (Q?.phase !== 'plan') return []; const P = this.onsetPlace(); return [...Q.opts.map((o, i) => ({ id: i, o, r: P.r, ...P.at(i) })).filter(b => !b.o.at), ...(Q.voice ? [{ id: 'kart', ...P.card }] : [])]; },
  onsetDeal() {
    const o = this.onset_, k = (o?.k ?? -1) + 1, lang = o?.lang || (globalThis.document?.documentElement?.lang || 'tr').slice(0, 2), list = o?.list || newSounds(this.mode.id, lang), q = list[k];
    this.onset_ = { k, list, lang, card: q.card, opts: q.opts.map(o => ({ ...o, at: 0 })), wrong: 0, no: 9, bad: -1, talk: null, voice: !!voiceFor(lang), phase: 'plan', t: 0, idle: 0, hold: {}, lock: null, over: false }; this.onsetSay();
  },
  // Kart okunur; en küçüklerin sürümünde seçenekler de sırayla okunur ve okunan resim zıplar.
  onsetSay() { const Q = this.onset_, all = RULES[this.mode.id].names, ids = ['kart', ...(all ? Q.opts.map((_, i) => i) : [])]; speak([Q.card.word, ...(all ? Q.opts.map(o => o.word) : [])], Q.lang, i => { Q.talk = i < 0 ? null : ids[i]; }); },
  onsetStars() { return Math.max(1, 3 - this.onset_.wrong); },
  onset(dt, hands) {
    this.stars = this.mode.stars; if (!this.onset_) this.onsetDeal(); const Q = this.onset_; Q.t += dt; Q.no += dt;
    if (Q.phase === 'won') { if (Q.t > 3) { if (Q.k >= Q.list.length - 1) { if (!Q.over) { Q.over = true; hush(); this.finish(); } } else this.onsetDeal(); } return; }
    Q.idle += dt; if (Q.t < .4) return; const seen = hands.filter(h => !h.lost), over = (h, b) => Math.max(Math.abs(h.l[8].x - b.x), Math.abs(h.l[8].y - b.y)) < b.r * 1.02; if (Q.lock && !seen.some(h => over(h, Q.lock))) Q.lock = null;
    for (const b of this.onsetSpots()) { const on = Q.lock?.id !== b.id && seen.some(h => over(h, b) && (!this.touch || h.tap)); if (!on) { if (Q.hold[b.id]) Q.hold[b.id] = Math.max(0, Q.hold[b.id] - dt * 3); continue; } Q.hold[b.id] = this.touch ? 1 : (Q.hold[b.id] || 0) + dt / HOLD; if (Q.hold[b.id] >= 1) { Q.hold = {}; if (!this.touch) Q.lock = b; if (b.id === 'kart') { Q.idle = 0; this.onsetSay(); } else this.onsetPick(b.id); return; } }
  },
  onsetPick(i) {
    const Q = this.onset_, o = Q.opts[i], at = this.onsetPlace().at(i); Q.idle = 0; o.at = this.clock || 1e-6;
    if (!o.ok) { Q.wrong++; Q.no = 0; Q.bad = i; this.series = 0; this.say('miss', .6); speak([o.word], Q.lang); return; }
    Q.no = 9; this.burst(at.x, at.y, '#ffd83d', 12); this.chime(Q.opts.filter(o => o.ok && o.at).length * 3, .5); if (this.onsetLeft()) { speak([o.word], Q.lang); return; }
    const n = this.onsetStars(); Q.phase = 'won'; Q.t = 0; this.gain(n, at.x, at.y - this.U * .1); if (n === 3) this.bestSeries = Math.max(this.bestSeries, ++this.series); this.say('star'); speak([Q.card.word, ...Q.opts.filter(o => o.ok).map(o => o.word)], Q.lang);
  },
  onsetLeft() { return this.onset_.opts.filter(o => o.ok && !o.at).length; },
  // İpucu: iki yanlıştan sonra ya da uzun beklenince doğru resim parlar.
  onsetHint() { const Q = this.onset_; return Q.phase === 'plan' && (Q.wrong >= 2 || Q.idle > 14) ? Q.opts.findIndex(o => o.ok && !o.at) : -1; },
  onsetWord() { const Q = this.onset_, w = T.onsetWords; if (Q.phase === 'won') return w[3].replace('{x}', [Q.card, ...Q.opts.filter(o => o.ok)].map(o => o.word).join(', ')); if (Q.no < 2.2) return w[2].replace('{x}', Q.opts[Q.bad].word); return RULES[this.mode.id].yes[1] > 1 ? w[1].replace('{n}', this.onsetLeft()) : w[0]; },

  // ---- çizim
  onsetDraw(x) {
    const Q = this.onset_; if (!Q || this.over) return; const { U, W, H } = this, P = this.onsetPlace(), t = this.clock, cam = !this.touch, won = Q.phase === 'won', R = RULES[this.mode.id], hint = this.onsetHint();
    const label = (s, X, Y, z, w, c = '#fff') => { x.font = `700 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `700 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = z * .22; x.strokeText(s, X, Y); x.fillStyle = c; x.fillText(s, X, Y); };
    // Kelime: ilk sesin harfleri renkli.
    const name = (o, X, Y, z, w) => { const all = [...o.word], n = o.key.length > 1 ? [...o.key].length : 1, a = all.slice(0, n).join(''), b = all.slice(n).join(''); x.font = `700 ${z}px ${FONT}`; let A = x.measureText(a).width || 1, B = x.measureText(b).width || 0; const k = Math.min(1, w / (A + B)); x.font = `700 ${z * k}px ${FONT}`; A *= k; B *= k; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#e8264f'; x.fillText(a, X - (A + B) / 2, Y); x.fillStyle = INK; x.fillText(b, X - (A + B) / 2 + A, Y); };
    const card = (o, X, Y, r, { fill = '#fffdf4', edge = INK, w = .006, named = false, dim = 1 } = {}) => { x.beginPath(); x.roundRect(X - r, Y - r, r * 2, r * 2, r * .36); x.fillStyle = fill; x.fill(); x.strokeStyle = edge; x.lineWidth = U * w; x.stroke(); const s = r * (named ? 1.5 : 1.86); x.globalAlpha = dim; x.drawImage(sticker(o.pic), X - s / 2, Y - s / 2 - (named ? r * .2 : 0), s, s); x.globalAlpha = 1; if (named) name(o, X, Y + r * .74, r * .36, r * 1.8); };
    x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = cam ? .5 : 1; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ff6f91'); if (!this.view?.fon) { x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff22'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(W * ((i * .618 + .1) % 1), H * ((i * .37 + .06 * Math.sin(t * .4 + i)) % 1), U * (.04 + i % 4 * .025), 0, TAU); x.fill(); } } x.globalAlpha = 1;
    this.handsBehind?.(x);   // kamerada gerçek el resimlerin arkasında
    // Ses dalgaları: kart okunurken ya da tur bitince karttan yayılır.
    const C = P.card, loud = Q.talk === 'kart' || won; if (loud) for (let i = 0; i < 3; i++) { const f = (t * .9 + i / 3) % 1; for (const s of [-1, 1]) { x.beginPath(); x.arc(C.x + s * C.r * .7, C.y, C.r * (.6 + f * .8), s < 0 ? Math.PI - .6 : -.6, s < 0 ? Math.PI + .6 : .6); x.strokeStyle = '#fff'; x.globalAlpha = 1 - f; x.lineWidth = U * .01; x.stroke(); } } x.globalAlpha = 1;
    card(Q.card, C.x, C.y, C.r * (loud ? 1 + .03 * Math.sin(t * 12) : 1), { fill: '#fff3b8', edge: '#ff8a00', w: .011, named: R.label || won });
    if (Q.voice) { const X = C.x + C.r * .98, Y = C.y - C.r * .86, r = Math.max(C.r * .25, U * .03); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = '#7a3dff'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = U * .005; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - r * .55, Y - r * .2); x.lineTo(X - r * .25, Y - r * .2); x.lineTo(X + r * .08, Y - r * .5); x.lineTo(X + r * .08, Y + r * .5); x.lineTo(X - r * .25, Y + r * .2); x.lineTo(X - r * .55, Y + r * .2); x.closePath(); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = r * .14; for (const q of [.3, .55]) { x.beginPath(); x.arc(X + r * .1, Y, r * q, -.8, .8); x.stroke(); } }
    Q.opts.forEach((o, i) => {
      const a = P.at(i), bad = Q.bad === i && Q.no < .7, X = a.x + (bad ? Math.sin(Q.no * 45) * P.r * .08 : 0), good = o.ok && o.at, gone = !o.ok && o.at, lit = i === hint, grow = clamp((Q.t - i * .06) * 5, 0, 1), r = P.r * (won || Q.t > 2 ? 1 : grow) * (lit ? 1.02 + .03 * Math.sin(t * 7) : 1), hop = Q.talk === i ? Math.abs(Math.sin(t * 7)) * P.r * .12 : won && good ? Math.abs(Math.sin(t * 5 + i)) * P.r * .1 : 0, h = Q.hold[i] || 0;
      card(o, X, a.y - hop, r, { fill: bad ? '#ffc2cb' : good ? '#d6f8c8' : lit ? '#ffe27a' : gone ? '#d9d4e2' : '#fffdf4', edge: bad ? '#d92c48' : good ? '#2f9e3c' : lit ? '#ff9d00' : INK, w: good || bad || lit ? .01 : .006, named: R.names || !!o.at, dim: gone && !bad ? .45 : 1 });
      if (h > .03 && cam) { x.beginPath(); x.arc(X, a.y, P.r * .8, -TAU / 4, -TAU / 4 + TAU * clamp(h, 0, 1)); x.strokeStyle = '#ff7a1a'; x.lineWidth = U * .014; x.stroke(); }
    });
    const w = P.text; label(this.onsetWord(), w.x, w.y, w.z, w.w, Q.no < 2.2 && !won ? '#fff0a8' : '#fff'); const n = this.onsetStars(), S = P.stars; for (let i = 0; i < 3; i++) star(x, S.x + (i - 1) * S.r * 2.5, S.y, S.r * (won && i < n ? 1.15 + .1 * Math.sin(t * 9 + i) : 1), i < n ? '#ffe14d' : '#ffffff60');
    if (P.robot) { const { x: X, y: Y, z: s } = P.robot; x.drawImage(sticker(won ? 'robot-sevinc' : 'robot-dusun'), X - s / 2, Y - s / 2 + Math.sin(t * 2) * s * .03, s, s); }
    x.restore();
  },
  // El resimlerin arkasında kaldığı için parmağın ucu küçük bir halkayla önde gösterilir.
  onsetFront(x, hands) { const { U } = this; x.save(); for (const { l } of hands) for (const [c, w] of [[INK, .012], ['#ffe14d', .006]]) { x.beginPath(); x.arc(l[8].x, l[8].y, U * .022, 0, TAU); x.strokeStyle = c; x.lineWidth = U * w; x.stroke(); } x.restore(); },
});
function star(x, X, Y, r, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .5 : r; x.lineTo(X + Math.sin(i * TAU / 10) * q, Y - Math.cos(i * TAU / 10) * q); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = r * .16; x.stroke(); }
