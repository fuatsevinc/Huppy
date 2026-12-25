// Yapay zekâ yardımcıları için sitenin kısa özeti (llmstxt.org biçimi). Google kullanmıyor, başka araçlar okuyabiliyor.
// Yazılar sayfalardaki metinlerin aynısıdır, burada ayrıca bakım gerekmez.
import { SITE } from '../config/site.js';
import { catalog } from '../data/catalog.js';
import { LANGS, INFO } from '../i18n/index.js';
import { groups } from '../i18n/bolumler.js';
import { QUESTIONS } from '../i18n/sorular.js';
import { FAMILIES } from '../i18n/aileler.js';
import { PRINCIPLES } from '../i18n/ilkeler.js';
const t = QUESTIONS.en, link = (name, path, note) => `- [${name}](${SITE.url}${path})${note ? `: ${note}` : ''}`;
export const GET = () => new Response(SITE.url ? [
  `# ${SITE.name}`, `> ${t.homeText}`,
  t.qa.map(([q, a]) => `**${q}** ${a}`).join('\n\n'),
  `## For parents\n\n${link(FAMILIES.en.title, '/en/aileler/', FAMILIES.en.description)}\n${link(PRINCIPLES.en.title, '/en/ilkeler/', PRINCIPLES.en.description)}`,
  `## Collections\n\n${groups('en').map(g => link(g.head, g.url, g.description)).join('\n')}`,
  `## Games\n\n${catalog('en').map(g => link(g.name, `/en/oyun/${g.slug}/`, `${g.how}.`)).join('\n')}`,
  `## Languages\n\n${LANGS.map(l => link(INFO[l].name, `/${l}/`)).join('\n')}`,
].join('\n\n') + '\n' : '');
