// Uygulama simgelerini ve açılış resmini public/favicon.svg'den üretir: npm run simge
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const sharp = createRequire(new URL('../package.json', import.meta.url))('sharp');

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8'), [defs] = svg.match(/<defs>.*?<\/defs>/s), sky = '<rect width="96" height="96" fill="url(#sky)"/>';
const face = svg.slice(svg.indexOf('</defs>') + 7, svg.indexOf('</svg>')).replace(/<rect[^>]*\/>/, '');
const draw = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="1024" height="1024">${defs}${body}</svg>`;
const small = k => `<g transform="translate(${48 - 48 * k} ${48 - 48 * k}) scale(${k})">${face}</g>`;   // k: yüzün karedeki payı
const save = async (body, size, path, flat) => { const p = sharp(Buffer.from(draw(body))).resize(size, size), url = new URL(path, import.meta.url); await mkdir(new URL('.', url), { recursive: true }); await (flat ? p.flatten({ background: '#4c089d' }) : p).png().toFile(url.pathname); };

const round = '<clipPath id="o"><circle cx="48" cy="48" r="48"/></clipPath>';
for (const [name, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const dir = `android/app/src/main/res/mipmap-${name}/`;
  // Uyarlanır simge 108 birimdir, ortadaki 66 birim her biçimde görünür.
  await save(sky, 108 * k, dir + 'ic_launcher_background.png', true); await save(small(.62), 108 * k, dir + 'ic_launcher_foreground.png');
  await save(`<clipPath id="k"><rect width="96" height="96" rx="20"/></clipPath><g clip-path="url(#k)">${sky}${small(.86)}</g>`, 48 * k, dir + 'ic_launcher.png');
  await save(`${round}<g clip-path="url(#o)">${sky}${small(.76)}</g>`, 48 * k, dir + 'ic_launcher_round.png');
}
await save(`${round}<g transform="translate(16 16) scale(.6667)" clip-path="url(#o)">${sky}${small(.8)}</g>`, 1152, 'android/app/src/main/res/drawable-nodpi/acilis.png');
await save(sky + small(.86), 1024, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', true);
for (const k of [1, 2, 3]) await save(`${round}<g clip-path="url(#o)">${sky}${small(.8)}</g>`, 160 * k, `ios/App/App/Assets.xcassets/Splash.imageset/acilis-${k}x.png`);
await save(sky + small(.86), 512, 'magaza/simge-512.png', true);
console.log('simgeler hazır');
