// Dil tablosu ve sayfaların kullandığı yardımcılar. Yalnızca derlemede çalışır, tarayıcıya gitmez.
import { LANGS, FALLBACK } from './ulkeler.js';
import tr from './diller/tr.js'; import de from './diller/de.js'; import en from './diller/en.js'; import fr from './diller/fr.js';
import es from './diller/es.js'; import it from './diller/it.js'; import nl from './diller/nl.js'; import pt from './diller/pt.js';
import vi from './diller/vi.js'; import ja from './diller/ja.js';

const TEXTS = { tr, de, en, fr, es, it, nl, pt, vi, ja };
// name: dilin kendi adı, menüde görünür. locale: paylaşım kartları için. stop: cümle sonu, yazılmazsa nokta. Sağdan sola yazılan dil eklenirse dir: 'rtl' yaz.
export const INFO = {
  tr: { name: 'Türkçe', locale: 'tr_TR' }, de: { name: 'Deutsch', locale: 'de_DE' }, en: { name: 'English', locale: 'en_US' }, fr: { name: 'Français', locale: 'fr_FR' },
  es: { name: 'Español', locale: 'es_ES' }, it: { name: 'Italiano', locale: 'it_IT' }, nl: { name: 'Nederlands', locale: 'nl_NL' }, pt: { name: 'Português', locale: 'pt_BR' },
  vi: { name: 'Tiếng Việt', locale: 'vi_VN' }, ja: { name: '日本語', locale: 'ja_JP', stop: '。' },
};
export { LANGS, FALLBACK };
export { fill } from './oyun.js';

export const texts = lang => { if (!TEXTS[lang]) throw new Error(`"${lang}" dilinin metni yok`); return TEXTS[lang]; };
export const langPaths = () => LANGS.map(lang => ({ params: { lang } }));
// Tarayıcıya giden bölüm: oyun ekranının yazıları ve oyun adları.
export const playTexts = lang => { const t = texts(lang); return { ...t.play, names: Object.fromEntries(Object.entries(t.games).map(([id, g]) => [id, [g.name, g.how]])) }; };
// Adresin dilden sonraki bölümü: '/de/tv/' -> '/tv/'
export const bare = path => path.replace(/^\/[a-z]{2}(?=\/)/, '');
// Dili çevrilmemiş ziyaretçiye gösterilecek adres (x-default). Ana sayfada ülkeye göre yönlendiren adres, ötekilerde İngilizce sayfa: dilsiz iç adresler Google'da İngilizce sayfanın yerini alıyordu.
export const fallback = p => p === '/' ? p : `/en${p}`;
export const longDate = (iso, lang) => new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
