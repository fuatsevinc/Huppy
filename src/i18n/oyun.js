// Oyunların içindeki yazılar. Tarayıcıda sayfaya gömülü metinden (src/components/Texts.astro), derlemede ve testlerde catalog.js'ten dolar.
export const T = {};
export const setTexts = t => Object.assign(T, t);
const box = globalThis.document?.getElementById('metinler');
if (box) setTexts(JSON.parse(box.textContent));

// 'Seviye {n}' gibi kalıpları doldurur.
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
export const nameOf = id => T.names[id][0], howOf = id => T.names[id][1];
// Sürümün adı: ezgiyse ezginin, değilse oyunun kendi listesinden.
export const versionName = (id, v) => v.name ? v.name : v.song ? T.songs[v.song] : T.versions[id][v.id];
