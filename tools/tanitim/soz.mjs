// Maskotun söyleyeceği sözler: node tools/tanitim/soz.mjs <dil,dil> <çıktı.json> [oyun,oyun]. Oyunun sitedeki kendi yazılarından kurulur, yeni oyun için elle yazı gerekmez.
import { writeFileSync } from 'node:fs'; import { catalog } from '../../src/data/catalog.js'; import { INFO } from '../../src/i18n/index.js';
// ad, son: söylenen ilk ve son cümle. cagri, yol, ses: son karttaki yazılar. Sesin yapay zekâ ile üretildiğini yazmak ses modelinin lisansının şartıdır.
export const LINES = {
  tr: { ad: 'Merhaba! Bu oyunun adı {name}.', son: 'Haydi, sen de oyna! Huppio’da seni bekliyorum.', cagri: 'Haydi, sen de oyna!', yol: 'Kamerayla ya da dokunarak', ses: 'Robotun sesi yapay zekâ ile üretildi.' },
  de: { ad: 'Hallo! Dieses Spiel heißt {name}.', son: 'Komm, spiel mit! Ich warte bei Huppio auf dich.', cagri: 'Komm, spiel mit!', yol: 'Mit Kamera oder per Berührung', ses: 'Die Stimme des Roboters wurde mit KI erzeugt.' },
  en: { ad: 'Hello! This game is called {name}.', son: 'Come and play! I’m waiting for you at Huppio.', cagri: 'Come and play!', yol: 'With your camera or by touch', ses: 'The robot’s voice was made with AI.' },
  fr: { ad: 'Bonjour ! Ce jeu s’appelle {name}.', son: 'Viens jouer ! Je t’attends sur Huppio.', cagri: 'Viens jouer !', yol: 'Avec la caméra ou du bout du doigt', ses: 'La voix du robot a été créée par une IA.' },
  es: { ad: '¡Hola! Este juego se llama {name}.', son: '¡Ven a jugar! Te espero en Huppio.', cagri: '¡Ven a jugar!', yol: 'Con la cámara o tocando la pantalla', ses: 'La voz del robot se ha creado con IA.' },
  it: { ad: 'Ciao! Questo gioco si chiama {name}.', son: 'Vieni a giocare! Ti aspetto su Huppio.', cagri: 'Vieni a giocare!', yol: 'Con la fotocamera o con un dito', ses: 'La voce del robot è stata creata con l’IA.' },
  nl: { ad: 'Hallo! Dit spel heet {name}.', son: 'Kom ook spelen! Ik wacht op je bij Huppio.', cagri: 'Kom ook spelen!', yol: 'Met de camera of met je vinger', ses: 'De stem van de robot is met AI gemaakt.' },
  pt: { ad: 'Olá! Este jogo se chama {name}.', son: 'Venha jogar! Espero você no Huppio.', cagri: 'Venha jogar!', yol: 'Com a câmera ou com o toque', ses: 'A voz do robô foi criada com IA.' },
  vi: { ad: 'Xin chào! Trò chơi này tên là {name}.', son: 'Cùng chơi nhé! Mình đợi bạn ở Huppio.', cagri: 'Cùng chơi nhé!', yol: 'Chơi bằng camera hoặc chạm tay', ses: 'Giọng của robot được tạo bằng AI.' },
  ja: { ad: 'こんにちは！このゲームは「{name}」だよ。', son: 'いっしょにあそぼう！Huppioで待ってるね。', cagri: 'いっしょにあそぼう！', yol: 'カメラでも、タッチでも', ses: 'ロボットの声はAIで作りました。' },
};
// Sürümleri, puanları, bölüm numaralarını anlatan cümleler tanıtımda söylenmez.
const DULL = { tr: /sürüm|puan|klavye|kamerasız|fare/i, de: /Version|Variante|Punkt|Tast|Maus|ohne Kamera/i, en: /version|mode|point|keyboard|mouse|without (a |the )?camera/i, fr: /version|mode|point|clavier|souris|sans caméra/i, es: /versi|modo|punto|teclado|ratón|sin cámara/i, it: /version|modal|punt|tastiera|mouse|senza/i, nl: /versie|punt|toets|muis|zonder camera/i, pt: /vers|modo|ponto|teclado|mouse|sem câmera/i, vi: /phiên bản|điểm|bàn phím|chuột|không dùng camera/i, ja: /バージョン|モード|点|キーボード|マウス|カメラなし/ };
export function lines(lang) {
  const { stop = '.' } = INFO[lang], seg = new Intl.Segmenter(lang, { granularity: 'sentence' });
  return Object.fromEntries(catalog(lang).map(g => { const say = s => !DULL[lang].test(s) && !/\d-\d|[()[\]]/.test(s) && s.length < 150, all = t => [...seg.segment(t)].map(s => s.segment.trim()).filter(Boolean), tell = [...all(g.about), ...g.steps.flatMap(all)].filter(say);
    return [g.id, { ad: g.name, slug: g.slug, renk: g.color, soz: [LINES[lang].ad.replace('{name}', g.name), g.how.replace(/[.。]$/, '') + stop, ...tell.slice(0, 5), LINES[lang].son] }]; }));
}
// Çıktı, tools/ses/soyle.sh'nin okuduğu listedir: { tr: [{ name, text }] }. Son cümle bütün oyunlarda aynıdır, bir kez söylenir.
if (process.argv[1]?.endsWith('soz.mjs')) { const [, , langs, file, only] = process.argv, o = {}; for (const l of langs.split(',')) { const L = lines(l), ids = only ? only.split(',') : Object.keys(L); o[l] = [{ name: 'son', text: LINES[l].son }, ...ids.flatMap(id => L[id].soz.slice(0, -1).map((text, i) => ({ name: `${id}-${i}`, text })))]; console.log(l, ids.length, 'oyun', o[l].length, 'cümle'); } writeFileSync(file, JSON.stringify(o)); }
