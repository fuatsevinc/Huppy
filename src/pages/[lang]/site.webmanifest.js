import { SITE } from '../../config/site.js'; import { texts, langPaths } from '../../i18n/index.js';
export const getStaticPaths = langPaths;
export const GET = ({ params: { lang } }) => new Response(JSON.stringify({ name: SITE.name, short_name: SITE.name, description: texts(lang).site.description, lang, id: '/', start_url: `/${lang}/`, display: 'standalone', background_color: '#ffcb2e', theme_color: '#ffcb2e', icons: [192, 512].map(s => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }));
