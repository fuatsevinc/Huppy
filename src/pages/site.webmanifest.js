import { SITE } from '../config/site.js';
export const GET = () => new Response(JSON.stringify({ name: SITE.name, short_name: SITE.name, description: SITE.description, lang: 'tr', start_url: '/', display: 'standalone', background_color: '#ffcb2e', theme_color: '#ffcb2e', icons: [192, 512].map(s => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }));
