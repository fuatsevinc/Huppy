// Hece vagonu: raylardan gelen heceler sırayla toplanır, resmin adı vagonlara dizilir. Kelimeler sayfanın dilindedir.
// Avuç (ya da parmak) hangi rayın üstündeyse vagon oraya geçer; hece gelince o raydaki toplanır.
import { GAMES, Game, SPRITES, sticker } from './games.js';
import './more.js';   // stop() orada tanımlı, burada genişletilir
import { T } from '../i18n/oyun.js';
import { hush, speak } from './speak.js';
const TAU = Math.PI * 2, INK = '#1c1430', FONT = 'Rubik,system-ui,sans-serif', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, f) => a + (b - a) * f, mixed = a => { const b = [...a]; for (let i = b.length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
// resim:he-ce-ler. En çok dört hece. Japoncada parça bir kana, Vietnamcada bir sözcüktür. Bölmeleri öğretmen denetlemedi.
const LISTS = {
  tr: 'saat:sa-at kilit:ki-lit davul:da-vul gitar:gi-tar roket:ro-ket yildiz:yıl-dız balon0:ba-lon kasik:ka-şık havuc:ha-vuç uzum:ü-züm limon:li-mon karpuz:kar-puz elma:el-ma ordek:ör-dek kirpi:kir-pi h-balik:ba-lık h-inek:i-nek h-kopek:kö-pek h-tavsan:tav-şan h-tavuk:ta-vuk h-tilki:til-ki h-yilan:yı-lan timsah:tim-sah robot-merhaba:ro-bot trompet:trom-pet araba:a-ra-ba anahtar:a-nah-tar portakal:por-ta-kal yumurta:yu-mur-ta h-penguen:pen-gu-en h-kurbaga:kur-ba-ğa h-orumcek:ö-rüm-cek h-karinca:ka-rın-ca y-kelebek:ke-le-bek y-domates:do-ma-tes c-semsiye:şem-si-ye c-eldiven:el-di-ven piyano:pi-ya-no d-trex:di-no-zor patates:pa-ta-tes h-cekirge:çe-kir-ge miknatis:mık-na-tıs y-kabak:bal-ka-ba-ğı y-aycicegi:ay-çi-çe-ği',
  en: 'havuc:car-rot gitar:gui-tar roket:rock-et balon0:bal-loon limon:lem-on elma:ap-ple h-orumcek:spi-der h-tavsan:rab-bit h-penguen:pen-guin y-kabak:pump-kin c-eldiven:mit-tens miknatis:mag-net trompet:trum-pet mum:can-dle robot-merhaba:ro-bot c-semsiye:um-brel-la y-kelebek:but-ter-fly y-domates:to-ma-to piyano:pi-an-o c-gunes-gozlugu:sun-glass-es karpuz:wa-ter-mel-on a-muz:ba-nan-a timsah:croc-o-dile d-trex:di-no-saur keman:vi-o-lin h-tirtil:cat-er-pil-lar y-aycicegi:sun-flow-er h-cekirge:grass-hop-per patates:po-ta-to',
  de: 'mum:Ker-ze anahtar:Schlüs-sel davul:Trom-mel balon0:Bal-lon kasik:Löf-fel uzum:Trau-ben elma:Ap-fel ordek:En-te kirpi:I-gel h-ari:Bie-ne h-orumcek:Spin-ne h-kus:Vo-gel y-kabak:Kür-bis s-tac:Kro-ne piyano:Kla-vier c-bere:Müt-ze h-tirtil:Rau-pe gitar:Gi-tar-re roket:Ra-ke-te havuc:Ka-rot-te limon:Zi-tro-ne portakal:O-ran-ge h-penguen:Pin-gu-in h-karinca:A-mei-se y-kelebek:Schmet-ter-ling y-domates:To-ma-te c-semsiye:Re-gen-schirm c-eldiven:Hand-schu-he c-gunes-gozlugu:Son-nen-bril-le trompet:Trom-pe-te a-muz:Ba-na-ne timsah:Kro-ko-dil robot-merhaba:Ro-bo-ter patates:Kar-tof-fel',
  fr: 'araba:voi-ture gemi:ba-teau davul:tam-bour gitar:gui-tare roket:fu-sée balon0:bal-lon havuc:ca-rotte uzum:rai-sin limon:ci-tron portakal:o-range karpuz:pas-tèque ordek:ca-nard h-balik:pois-son h-tavsan:la-pin h-karinca:four-mi h-tilki:re-nard h-fare:sou-ris h-yilan:ser-pent y-domates:to-mate trompet:trom-pette c-bere:bon-net s-tac:cou-ronne a-muz:ba-nane robot-merhaba:ro-bot kilit:ca-de-nas h-orumcek:a-rai-gnée y-kelebek:pa-pil-lon c-semsiye:pa-ra-pluie timsah:cro-co-dile d-trex:di-no-saure saksafon:sa-xo-phone h-cekirge:sau-te-relle y-aycicegi:tour-ne-sol',
  es: 'araba:co-che gemi:bar-co saat:re-loj davul:tam-bor balon0:glo-bo uzum:u-vas limon:li-món yumurta:hue-vo ordek:pa-to h-inek:va-ca h-kopek:pe-rro h-ayi:o-so h-kurbaga:ra-na h-tilki:zo-rro h-fare:ra-tón c-bere:go-rro robot-merhaba:ro-bot kilit:can-da-do gitar:gui-ta-rra roket:co-he-te yildiz:es-tre-lla top:pe-lo-ta kasik:cu-cha-ra havuc:za-na-ho-ria portakal:na-ran-ja karpuz:san-dí-a elma:man-za-na kirpi:e-ri-zo h-ari:a-be-ja h-kus:pá-ja-ro h-penguen:pin-güi-no h-tavsan:co-ne-jo h-orumcek:a-ra-ña h-karinca:hor-mi-ga h-tavuk:ga-lli-na h-yilan:ser-pien-te y-kelebek:ma-ri-po-sa y-domates:to-ma-te y-kabak:ca-la-ba-za s-tac:co-ro-na',
  it: 'gemi:bar-ca anahtar:chia-ve tren:tre-no roket:raz-zo yildiz:stel-la top:pal-la uzum:u-va elma:me-la yumurta:uo-vo kirpi:ric-cio h-balik:pe-sce h-ari:a-pe h-inek:muc-ca h-kopek:ca-ne h-ayi:or-so h-kurbaga:ra-na h-orumcek:ra-gno h-tilki:vol-pe h-fare:to-po y-kabak:zuc-ca trompet:trom-ba kilit:luc-chet-to davul:tam-bu-ro gitar:chi-tar-ra havuc:ca-ro-ta limon:li-mo-ne portakal:a-ran-cia karpuz:an-gu-ria ordek:a-na-tra h-kus:uc-cel-lo h-penguen:pin-gui-no h-tavsan:co-ni-glio h-karinca:for-mi-ca h-tavuk:gal-li-na h-yilan:ser-pen-te y-kelebek:far-fal-la y-domates:po-mo-do-ro c-semsiye:om-brel-lo s-tac:co-ro-na a-muz:ba-na-na',
  nl: 'saat:wek-ker anahtar:sleu-tel davul:trom-mel gitar:gi-taar roket:ra-ket balon0:bal-lon kasik:le-pel havuc:wor-tel uzum:drui-ven limon:ci-troen elma:ap-pel kirpi:e-gel h-kus:vo-gel h-tavsan:ko-nijn h-kurbaga:kik-ker h-fok:zee-hond y-kelebek:vlin-der y-domates:to-maat y-kabak:pom-poen trompet:trom-pet a-muz:ba-naan robot-merhaba:ro-bot portakal:si-naas-ap-pel karpuz:wa-ter-me-loen c-semsiye:pa-ra-plu c-gunes-gozlugu:zon-ne-bril piyano:pi-a-no timsah:kro-ko-dil d-trex:di-no-sau-rus saksafon:sa-xo-foon y-aycicegi:zon-ne-bloem patates:aard-ap-pel',
  pt: 'araba:car-ro gemi:bar-co anahtar:cha-ve davul:tam-bor top:bo-la balon0:ba-lão kasik:co-lher uzum:u-va limon:li-mão elma:ma-çã ordek:pa-to h-balik:pei-xe h-inek:va-ca h-ayi:ur-so h-penguen:pin-guim h-kurbaga:sa-po h-fare:ra-to h-yilan:co-bra c-bere:gor-ro roket:fo-gue-te yildiz:es-tre-la havuc:ce-nou-ra portakal:la-ran-ja kirpi:ou-ri-ço h-ari:a-be-lha h-kus:pás-sa-ro h-tavsan:co-e-lho h-orumcek:a-ra-nha h-karinca:for-mi-ga h-tavuk:ga-li-nha h-tilki:ra-po-sa y-kelebek:bor-bo-le-ta y-domates:to-ma-te y-kabak:a-bó-bo-ra trompet:trom-pe-te a-muz:ba-na-na',
  vi: 'saat:đồng-hồ kilit:ổ-khóa anahtar:chìa-khóa tren:tàu-hỏa roket:tên-lửa yildiz:ngôi-sao balon0:bóng-bay havuc:cà-rốt karpuz:dưa-hấu h-fok:hải-cẩu y-domates:cà-chua y-kabak:bí-ngô c-eldiven:găng-tay c-bere:mũ-len miknatis:nam-châm timsah:cá-sấu patates:khoai-tây c-gunes-gozlugu:kính-râm s-tac:vương-miện d-trex:khủng-long h-cekirge:châu-chấu gitar:đàn-ghi-ta y-aycicegi:hoa-hướng-dương h-penguen:chim-cánh-cụt',
  ja: 'gemi:ふ-ね anahtar:か-ぎ yildiz:ほ-し h-kus:と-り h-inek:う-し h-kopek:い-ぬ h-ayi:く-ま h-orumcek:く-も h-karinca:あ-り h-yilan:へ-び c-semsiye:か-さ timsah:ワ-ニ araba:く-る-ま saat:と-け-い davul:た-い-こ uzum:ぶ-ど-う limon:レ-モ-ン karpuz:す-い-か elma:り-ん-ご yumurta:た-ま-ご ordek:あ-ひ-る h-balik:さ-か-な h-tavsan:う-さ-ぎ h-kurbaga:か-え-る h-tilki:き-つ-ね h-fare:ね-ず-み y-domates:ト-マ-ト y-kabak:か-ぼ-ちゃ piyano:ピ-ア-ノ c-bere:ぼ-う-し miknatis:じ-しゃ-く a-muz:バ-ナ-ナ balon0:ふ-う-せ-ん havuc:に-ん-じ-ん h-penguen:ペ-ン-ギ-ン h-tavuk:に-わ-と-り c-eldiven:て-ぶ-く-ろ y-aycicegi:ひ-ま-わ-り patates:じゃ-が-い-も',
};
// { dil: [{ pic, parts }] }
export const WORDS = Object.fromEntries(Object.entries(LISTS).map(([l, s]) => [l, s.normalize('NFC').split(' ').map(w => { const [pic, word] = w.split(':'); return { pic, parts: word.split('-') }; })]));
// lanes: ray sayısı. time: hecenin yolda geçirdiği saniye. show: heceler vagonların üstünde soluk yazar.
export const RULES = { kolay: { lanes: 2, time: 4.6, show: true, fits: n => n === 2 }, orta: { lanes: 3, time: 4.2, fits: n => n === 2 || n === 3 }, zor: { lanes: 3, time: 3.1, fits: n => n > 2 } };
export const ROUNDS = 6;
// Yol gerçek uzaklıkla çizilir: hece eşit hızla gelir, uzaktaki SMALL kadar küçüktür. AWAY: yolun başı, kameraya olan uzaklığın kaç katı ileride. LIFT: sandığın ortasının yerden yüksekliği.
const SMALL = .36; export const AWAY = 1 / SMALL - 1, LIFT = .42, CRATES = ['#ff9d3d', '#4fb3ff', '#b98bff'];
GAMES.push({ id: 'syllables', icon: 'vagon', art: [...new Set(Object.values(WORDS).flat().map(w => w.pic)), 'robot-sevinc', 'robot-tamam'], behind: true, load: root => import('./syllables3d.js').then(m => m.open(root)), modes: Object.keys(RULES).map(id => ({ id, stars: [8, 12, 16] })) });
SPRITES.push('vagon');

// Sürümün kelimeleri; uygun kelimesi az olan dilde (Vietnamca) en uzunlarla tamamlanır.
export function pool(mode, lang) { const all = WORDS[lang] || WORDS.en, yes = all.filter(w => RULES[mode].fits(w.parts.length)); return yes.length >= 8 ? yes : [...yes, ...mixed(all.filter(w => !yes.includes(w))).sort((a, b) => b.parts.length - a.parts.length)].slice(0, 12); }
export const newRide = (mode, lang) => mixed(pool(mode, lang)).slice(0, ROUNDS).sort((a, b) => a.parts.length - b.parts.length);
// Raylara dağılan heceler: biri sıradaki hece. İlk hecede öteki kelimelerin ilk heceleri, sonrakilerde sonraki heceleri çeldirir.
export function newRow(word, k, lanes, lang) {
  const good = word.parts[k], all = WORDS[lang] || WORDS.en, same = s => s.toLocaleLowerCase(lang) === good.toLocaleLowerCase(lang), own = k ? word.parts.slice(1) : [], rest = all.flatMap(w => k ? w.parts.slice(1) : w.parts.slice(0, 1));
  const bad = [...new Set([...mixed(own), ...mixed(rest)])].filter(s => !same(s)).slice(0, lanes - 1); return mixed([good, ...bad]);
}

const { stop } = Game.prototype;
Object.assign(Game.prototype, {
  stop(...a) { if (this.syllables_) hush(); return stop.apply(this, a); },
  syllablesPlace() { const P = this.syllablesRoom(); P.sky = (P.far - SMALL * P.near) / (1 - SMALL); return P; },   // sky: ufkun yüksekliği
  syllablesRoom() {
    const { U, W, H } = this, n = RULES[this.mode.id].lanes, tall = H > W, slim = H > W * 1.5;
    if (!tall) { const lane = Math.min(W * .52 / n, H * .34); return { slim, tall, cx: W * .63, lane, far: H * .345, near: H * .66, card: { x: W * .045, y: H * .3, w: W * .27, h: H * .56 }, text: { x: W * .4, y: H * .2, z: H * .055, w: W * .42 }, dots: { x: W * .4, y: H * .085 } }; }
    const top = U * (slim ? .61 : .5), h = U * (slim ? .3 : .17), lane = Math.min(W * .82 / n, U * .4); return { slim, tall, cx: W / 2, lane, far: top + h + U * (slim ? .1 : .06), near: H - U * (slim ? .5 : .32), card: { x: W * .04, y: top, w: W * .92, h }, text: { x: W * .5, y: U * (slim ? .55 : .445), z: U * .048, w: W * .92 }, dots: { x: W * .5, y: U * (slim ? .45 : .38) } };
  },
  // z: 0 uzakta, 1 vagonun önünde.
  syllablesAt(i, z) { return this.syllablesRail(i - (RULES[this.mode.id].lanes - 1) / 2, z, this.syllablesPlace()); },
  syllablesRail(o, z, P) { const s = 1 / (1 + AWAY * (1 - Math.max(0, z))); return { x: P.cx + o * P.lane * s, y: P.sky + (P.near - P.sky) * s, s }; },
  syllablesSpots() { return Array.from({ length: RULES[this.mode.id].lanes }, (_, i) => this.syllablesAt(i, 1)); },
  // Kartın içindeki resim ve hecelerin dizildiği vagonlar.
  syllablesCard() { const P = this.syllablesPlace(), c = P.card, n = this.syllables_.word.parts.length, pic = P.tall ? { x: c.x + c.h * .52, y: c.y + c.h * .5, s: c.h * .86 } : { x: c.x + c.w / 2, y: c.y + c.h * .33, s: Math.min(c.h * .54, c.w * .8) }, x0 = P.tall ? c.x + c.h * 1.05 : c.x + c.w * .04, w = P.tall ? c.w - c.h * 1.1 : c.w * .92, gap = Math.min(w / n, c.h * (P.tall ? .8 : .45)), y = P.tall ? c.y + c.h * .47 : c.y + c.h * .78; return { pic, slots: Array.from({ length: n }, (_, i) => ({ x: x0 + w / 2 + (i - (n - 1) / 2) * gap, y, w: gap * .92, h: Math.min(gap * .72, c.h * (P.tall ? .5 : .24)) })) }; },
  syllablesLang() { const l = globalThis.document?.documentElement?.lang || 'tr'; return WORDS[l] ? l : 'en'; },
  syllablesDeal() { const o = this.syllables_, k = (o?.k ?? -1) + 1, lang = o?.lang || this.syllablesLang(), list = o?.list || newRide(this.mode.id, lang); this.syllables_ = { k, lang, list, word: list[k], got: 0, row: null, gap: .5, lane: o?.lane ?? 0, x: o?.x ?? 0, seen: o?.seen || false, away: 0, wrong: 0, no: 9, help: false, fly: null, phase: 'plan', t: 0, roll: o?.roll || 0, done: o?.done || [] }; },
  syllablesStars() { return Math.max(1, 3 - this.syllables_.wrong); },
  syllables(dt, hands) {
    this.stars = this.mode.stars; if (!this.syllables_) this.syllablesDeal(); const Q = this.syllables_, r = RULES[this.mode.id], P = this.syllablesPlace(); Q.t += dt; Q.no += dt; if (Q.fly && (Q.fly.t += dt) > .5) Q.fly = null;
    const h = hands.filter(h => !h.lost)[0]; if (h) { const X = this.touch ? h.l[8].x : h.c.x, at = clamp((X - P.cx) / P.lane + (r.lanes - 1) / 2, 0, r.lanes - 1); if (!Q.seen || Math.abs(at - Q.lane) > .62) Q.lane = Math.round(at); Q.seen = true; Q.away = 0; } else Q.away += dt;
    Q.x = mix(Q.x, Q.lane, 1 - Math.exp(-dt * 12));
    if (Q.phase === 'won') { Q.roll += dt * 1.6; if (Q.row) Q.row.t += dt; if (Q.t > 2.8) { if (Q.k >= ROUNDS - 1) this.finish(); else this.syllablesDeal(); } return; }
    // Oyuncu görünmüyorsa heceler yolun ortasında bekler.
    const wait = !Q.seen || !this.touch && Q.away > .8; if (!Q.row) { Q.roll += dt; if ((Q.gap -= dt) > 0) return; Q.row = { z: 0, parts: newRow(Q.word, Q.got, r.lanes, Q.lang), hit: -1, t: 0 }; }
    const R = Q.row; if (R.hit < 0) { const z = R.z + dt / r.time; if (wait && z > .55) return; Q.roll += dt; R.z = z; if (z < 1) return; R.hit = Q.lane; const p = this.syllablesAt(Q.lane, 1);
      if (R.parts[Q.lane] !== Q.word.parts[Q.got]) { Q.wrong++; Q.no = 0; Q.help = true; this.series = 0; this.say('bonk', .6); return; }
      Q.fly = { part: R.parts[Q.lane], x: p.x, y: p.y, i: Q.got, t: 0 }; Q.got++; Q.no = 9; Q.help = false; this.burst(p.x, p.y, '#ffd83d', 10); this.chime(Q.got * 2, .5);
      if (Q.got < Q.word.parts.length) return; const n = this.syllablesStars(); Object.assign(Q, { phase: 'won', t: 0, n }); Q.done[Q.k] = n; if (n === 3) { this.bestSeries = Math.max(this.bestSeries, ++this.series); this.confetti(); } this.gain(n, p.x, p.y - this.U * .1); this.say('star'); speak([Q.word.parts.join(Q.lang === 'vi' ? ' ' : '')], Q.lang); return; }
    if ((R.t += dt) > .5) { Q.row = null; Q.gap = .15; }
  },
  syllablesWord() { const Q = this.syllables_, w = T.syllablesWords; return Q.phase === 'won' ? w[Q.n === 3 ? 1 : 2] : !this.touch && Q.away > .8 ? w[4] : Q.no < 2.2 ? w[3] : w[0]; },

  // ---- çizim
  syllablesDraw(x) {
    const Q = this.syllables_; if (!Q || this.over) return; const { U, W, H } = this, P = this.syllablesPlace(), r = RULES[this.mode.id], t = this.clock, cam = !this.touch, won = Q.phase === 'won', n = r.lanes; x.save(); x.lineCap = x.lineJoin = 'round';
    const scene = this.view?.scene?.railway ? this.view.scene : null, R = Q.row, hit = !!R && R.hit >= 0 && Q.no > 2 && R.parts[R.hit] === Q.word.parts[Q.got - 1];
    if (scene) { this.handsBehind?.(x); const now = performance.now(); x.drawImage(scene.render({ Q, P, W, H, n, cam, t, hit, go: Q.roll / r.time, dt: Math.min(.1, (now - (this.syllablesLast || now)) / 1000) }), 0, 0, W, H); this.syllablesLast = now; } else this.syllablesFlat(x, P, r, n, cam, t, won, hit);
    this.syllablesPanel(x, P, r, cam, t);
    const o = P.dots; for (let i = 0; i < ROUNDS; i++) { const n = Q.done[i]; x.beginPath(); x.arc(o.x + (i - (ROUNDS - 1) / 2) * U * .055, o.y, U * (i === Q.k ? .018 : .015), 0, TAU); x.fillStyle = n === undefined ? i === Q.k ? '#fff' : '#ffffff80' : ['', '#ff9d3d', '#ffcb2e', '#3ed35c'][n]; x.fill(); x.strokeStyle = INK; x.lineWidth = U * .005; x.stroke(); }
    const b = P.text, w = this.syllablesWord(); x.font = `800 ${b.z}px ${FONT}`; const m = x.measureText(w).width || 1; if (m > b.w) x.font = `800 ${b.z * b.w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = INK; x.lineWidth = b.z * .22; x.strokeText(w, b.x, b.y); x.fillStyle = Q.no < 2.2 && !won ? '#ffd0d6' : '#fff'; x.fillText(w, b.x, b.y); x.restore();
  },
  syllablesFlat(x, P, r, n, cam, t, won, hit) {
    const Q = this.syllables_, R = Q.row, { U, W, H } = this;
    if (!cam && !this.view?.fon) { const g = x.createLinearGradient(0, 0, 0, P.far); g.addColorStop(0, '#3f8cf0'); g.addColorStop(1, '#bfe9ff'); x.fillStyle = g; x.fillRect(0, 0, W, P.far + 1); const e = x.createLinearGradient(0, P.far, 0, H); e.addColorStop(0, '#8fdc6a'); e.addColorStop(1, '#3f9a45'); x.fillStyle = e; x.fillRect(0, P.far, W, H - P.far); x.fillStyle = '#6cc457'; for (const [a, b] of [[.1, .16], [.42, .2], [.8, .17]]) { x.beginPath(); x.ellipse(W * a, P.far + 2, W * b, U * .07, 0, Math.PI, TAU); x.fill(); } }
    // Raylar: uzakta dar, yakında geniş. Seçili ray parlar.
    const at = (o, z) => this.syllablesRail(o, z, P), quad = (o, w, a, b, c) => { const p = at(o - w, a), q = at(o + w, a), u = at(o + w, b), v = at(o - w, b); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.lineTo(u.x, u.y); x.lineTo(v.x, v.y); x.closePath(); x.fillStyle = c; x.fill(); }, end = 1.25;
    // Gerçekçi manzarada raylar havada durmasın: altında çimenli bir set var.
    if (this.view?.fon) for (const [w, c] of [[.42, '#2f6b2c'], [.24, '#58a03e']]) { const p = at(n / 2 + w, 0), e = at(n / 2 + w, end), l = 2 * P.cx; x.beginPath(); x.moveTo(l - e.x, e.y); x.quadraticCurveTo(l - p.x - U * .03, p.y + U * .12, l - p.x + U * .05, p.y - U * .012); x.quadraticCurveTo(P.cx, p.y - U * .035, p.x - U * .05, p.y - U * .012); x.quadraticCurveTo(p.x + U * .03, p.y + U * .12, e.x, e.y); x.closePath(); x.fillStyle = c; x.fill(); }
    for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; quad(o, .47, 0, end, i === Q.lane ? cam ? '#ffd83d88' : '#ffe58a' : cam ? '#1c143088' : '#d9b98a'); for (let k = 0; k < 9; k++) { const z = ((k / 9 + Q.roll / r.time) % 1) * end; quad(o, .36, z, z + .035, '#8a5a3a'); } for (const s of [-.24, .24]) quad(o + s, .03, 0, end, '#5b6478'); }
    this.handsBehind?.(x);
    if (R) R.parts.forEach((part, i) => { if (hit && i === R.hit) return; const p = this.syllablesAt(i, R.z), out = R.hit >= 0 ? R.t / .5 : 0, bad = i === R.hit; x.globalAlpha = clamp(1 - out, 0, 1) * clamp(R.z * 8, 0, 1); drawCrate(x, p.x + (bad ? Math.sin(out * 30) * U * .012 : 0), p.y - (bad ? out * U * .16 : 0), P.lane * .82 * p.s, part, bad ? '#ff7a7a' : CRATES[i]); x.globalAlpha = 1; });
    const c = at(Q.x - (n - 1) / 2, 1.08), hop = won ? Math.abs(Math.sin(t * 6)) * U * .02 : Math.sin(t * 16) * U * .002; drawWagon(x, c.x, c.y - hop, P.lane * .74, sticker(won ? 'robot-sevinc' : 'robot-tamam'));
  },
  syllablesPanel(x, P, r, cam, t) {
    const Q = this.syllables_, { U } = this, c = P.card, C = this.syllablesCard(), won = Q.phase === 'won'; x.beginPath(); x.roundRect(c.x, c.y, c.w, c.h, U * .03); x.fillStyle = won ? '#1f7a43ee' : cam ? '#1c1430c8' : '#1c1430d0'; x.fill(); x.strokeStyle = '#ffcb2e'; x.lineWidth = U * .006; x.stroke();
    const z = C.pic.s * (won ? 1 + .05 * Math.sin(t * 7) : 1); x.drawImage(sticker(Q.word.pic), C.pic.x - z / 2, C.pic.y - z / 2, z, z);
    C.slots.forEach((s, i) => { const full = i < Q.got && !(Q.fly?.i === i), next = i === Q.got && !won, jump = won ? Math.max(0, Math.sin(t * 7 - i * .8)) * s.h * .15 : 0, y = s.y - jump; if (i) { x.beginPath(); x.moveTo(s.x - s.w * .56, y + s.h * .3); x.lineTo(s.x - s.w * .4, y + s.h * .3); x.strokeStyle = '#ffffffb0'; x.lineWidth = s.h * .1; x.stroke(); }
      for (const k of [-.27, .27]) { x.beginPath(); x.arc(s.x + k * s.w, y + s.h * .55, s.h * .16, 0, TAU); x.fillStyle = '#5b6478'; x.fill(); x.strokeStyle = INK; x.lineWidth = s.h * .06; x.stroke(); }
      x.beginPath(); x.roundRect(s.x - s.w * .46, y - s.h * .5, s.w * .92, s.h, s.h * .18); x.fillStyle = full ? '#fff' : '#ffffff26'; x.fill(); x.strokeStyle = next ? '#ffe14d' : full ? '#3ed35c' : '#ffffff70'; x.lineWidth = s.h * (next ? .1 + .03 * Math.sin(t * 6) : .06); x.stroke(); if (full || r.show || next && Q.help) label(x, Q.word.parts[i], s.x, y, s.w * .8, s.h * .62, full ? INK : '#ffffffa0'); });
    if (Q.fly) { const f = Q.fly, s = C.slots[f.i], k = clamp(f.t / .5, 0, 1), e = k * k * (3 - 2 * k); drawCrate(x, mix(f.x, s.x, e), mix(f.y, s.y, e) - Math.sin(k * Math.PI) * U * .06, mix(P.lane * .82, s.w * .92, e), f.part, '#3ed35c'); }
  },
});
function label(x, s, X, Y, w, z, c) { x.font = `800 ${z}px ${FONT}`; const m = x.measureText(s).width || 1; if (m > w) x.font = `800 ${z * w / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, X, Y); }
// Hece sandığı; X, Y ortası, w eni. Kart ve kapak da bunu çizer.
export function drawCrate(x, X, Y, w, s, c) {
  const h = w * .72, L = w * .035; x.lineJoin = 'round'; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, w * .1); x.fillStyle = c; x.fill(); x.strokeStyle = INK; x.lineWidth = L; x.stroke(); x.beginPath(); x.roundRect(X - w * .42, Y - h * .37, w * .84, h * .74, w * .06); x.fillStyle = '#fffaf0'; x.fill(); label(x, s, X, Y + h * .02, w * .76, h * .6, INK);
}
// Arkadan görünen vagon, içinde robot. X, Y vagonun alt ortası.
export function drawWagon(x, X, Y, w, robot) {
  const L = w * .035, h = w * .42; x.lineJoin = x.lineCap = 'round'; if (robot) x.drawImage(robot, X - w * .42, Y - h - w * .62, w * .84, w * .84); x.strokeStyle = INK; x.lineWidth = L; for (const s of [-1, 1]) { x.beginPath(); x.roundRect(X + s * w * .3 - w * .07, Y - w * .1, w * .14, w * .16, w * .04); x.fillStyle = '#3b4358'; x.fill(); x.stroke(); }
  x.beginPath(); x.moveTo(X - w * .5, Y - h); x.lineTo(X + w * .5, Y - h); x.lineTo(X + w * .42, Y - w * .04); x.lineTo(X - w * .42, Y - w * .04); x.closePath(); x.fillStyle = '#ff4d6a'; x.fill(); x.stroke(); x.beginPath(); x.roundRect(X - w * .54, Y - h - w * .05, w * 1.08, w * .11, w * .05); x.fillStyle = '#ffcb2e'; x.fill(); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(X + s * w * .3, Y - h * .45, w * .055, 0, TAU); x.fillStyle = '#ffe9a8'; x.fill(); x.stroke(); }
}
