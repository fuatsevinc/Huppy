// Kamerasız oyunda oyunun arkasındaki gerçekçi manzara (public/fon). Kamerayla oynarken inmez ve çizilmez.
// side: oyunun ikinci manzarası (Besin zinciri'nin deniz turları); ilk gerektiğinde iner, inene kadar oyun kendi zeminini çizer.
// at: manzaranın ufku ekranın neresine gelsin (yükseklik oranı); yer çizgisi olan oyunda manzara ona oturur.
export const FON = {
  keeper: { pic: 'kaleci' }, drums: { pic: 'bateri', side: ['bateri-festival', 'bateri-sehir'] }, pop: { pic: 'balon-patlat', side: ['balon-cayir', 'balon-bulut', 'balon-lunapark'] }, slice: { pic: 'meyve-kes', side: ['meyve-kiyi', 'meyve-gece'] }, harvest: { pic: 'meyve-kes' }, four: { pic: 'meyve-kes' }, vines: { pic: 'robot-sapani' }, hoses: { pic: 'meyve-kes' }, hogs: { pic: 'meyve-kes' }, lantern: { pic: 'yorunge' }, yarn: { pic: 'meyve-kes' }, jigsaw: { pic: 'meyve-kes' }, tiles: { pic: 'meyve-kes' }, seasons: { pic: 'meyve-kes' },
  catch: { pic: 'meyve-yakala' }, mole: { pic: 'kostebek' }, ball: { pic: 'top-sektir' }, kick: { pic: 'ayakla-top-sektir', side: ['top-kumsal', 'top-stadyum'] },
  dodge: { pic: 'zipla-ve-egil' }, fight: { pic: 'yumruk-ve-tekme' }, pose: { pic: 'poz-ver' }, brick: { pic: 'tugla-tuneli' }, aim: { pic: 'renkli-balon-atisi' }, pour: { pic: 'renkli-balon-atisi' },
  chain: { pic: 'besin-zinciri', side: 'besin-zinciri-deniz' }, grow: { pic: 'tohumdan-cicege' }, quiz: { pic: 'sayi-balonlari' }, count: { pic: 'kac-parmak' }, row: { pic: 'uclu-sira' },
  organs: { pic: 'icimde-ne-var' }, onset: { pic: 'ilk-ses' }, lingo: { pic: 'sozcuk-esleri' }, hours: { pic: 'saati-kur' }, pizza: { pic: 'pizza-kesirleri' },
  graph: { pic: 'grafik-cizeri' }, orbit: { pic: 'yorunge' }, magnet: { pic: 'miknatis-labirenti' },
  angles: { pic: 'aci-ustasi' }, boxes: { pic: 'nokta-ve-kutu' }, facts: { pic: 'bilgi-duellosu' }, mask: { pic: 'maske-atolyesi' }, statue: { pic: 'heykel-ol' },
  periodic: { pic: 'element-avi' }, equation: { pic: 'denklemi-dengele' }, matter: { pic: 'kati-sivi-gaz' }, lever: { pic: 'kaldirac' }, bridge: { pic: 'kopru-muhendisi' },
  syllables: { pic: 'hece-vagonu' }, story: { pic: 'hikaye-sirala' }, typo: { pic: 'yazim-avcisi' }, station: { pic: 'uzay-istasyonu' }, timetrip: { pic: 'zaman-yolcusu' },
  shade: { pic: 'golgenin-esi' }, words: { pic: 'kelime-kur' }, recycle: { pic: 'geri-donusum' }, homes: { pic: 'hayvani-evine-gotur' }, cashier: { pic: 'kucuk-kasiyer' },
  treasure: { pic: 'koordinat-hazinesi' }, tug: { pic: 'carpim-duellosu' }, prism: { pic: 'isik-ve-ayna' }, echo: { pic: 'ritmi-tekrarla' }, circuit: { pic: 'devre-kur' },
  sleuth: { pic: 'dedektif-odasi' }, dig: { pic: 'dinozor-kazisi' }, gears: { pic: 'disli-carklar' }, atom: { pic: 'atom-kur' }, acid: { pic: 'ph-renkleri' },
  train: { pic: 'oruntu-treni' }, float: { pic: 'yuzer-mi-batar-mi' }, molecule: { pic: 'molekul-fabrikasi' }, split: { pic: 'karisimi-ayir' }, shapes: { pic: 'sekil-yerlestir' },
  pairs: { pic: 'esini-bul' }, differ: { pic: 'farki-bul' }, puppet: { pic: 'golge-kuklasi' }, weather: { pic: 'hava-nasil' }, eyes: { pic: 'hayvan-gozu' },
  trace: { pic: 'havada-harf-ciz' }, color: { pic: 'boyama-kitabi' }, foam: { pic: 'kopuk-patlat' }, atlas: { pic: 'haritada-bul' }, rps: { pic: 'tas-kagit-makas' }, simon: { pic: 'renk-hafizasi' },
  guitar: { pic: 'hava-gitari', side: ['gitar-kumsal', 'gitar-dag'] }, violin: { pic: 'keman-sahne', side: ['keman-guz', 'keman-vaha'] }, beat: { pic: 'ritim-yagmuru' }, wave: { pic: 'sihirli-ses' }, scale: { pic: 'terazi' },   sketch: { pic: 'muzik-ciz-sahne', side: ['balon-bulut', 'meyve-gece'] }, piano: { pic: 'piyano', side: ['piyano-salon', 'piyano-bahar', 'piyano-kis'] }, sax: { pic: 'saksafon-sahne', side: ['saksafon-kiyi', 'saksafon-gece'] }, trumpet: { pic: 'trompet', side: ['trompet-kale', 'balon-lunapark'] },
  rooms: { pic: 'robot-odalari' },
  sling: { pic: 'robot-sapani', far: { yatay: .57, dikey: .40 }, at: { yatay: .80, dikey: .66 } },
};
const V = 1, wayOf = (W, H) => W > H ? 'yatay' : 'dikey';
const urlOf = (pic, W, H) => `fon/${pic}-${wayOf(W, H)}.webp?v=${V}`;
export const fonUrl = (id, W, H) => FON[id] ? urlOf(FON[id].pic, W, H) : '', sideUrl = (id, W, H, n = 0) => FON[id]?.side ? urlOf([FON[id].side].flat()[n], W, H) : '';
// Manzara ekranı boşluk bırakmadan kaplar; ufku istenen yere gelsin diye gerekirse büyür.
export function fonBox(id, w, h, W, H) {
  const way = wayOf(W, H), f = FON[id], a = f.far?.[way], b = f.at?.[way]; let k = Math.max(W / w, H / h); if (!a) return { x: (W - w * k) / 2, y: (H - h * k) / 2, w: w * k, h: h * k };
  k = Math.max(k, b * H / (a * h), (1 - b) * H / ((1 - a) * h)); return { x: (W - w * k) / 2, y: b * H - a * h * k, w: w * k, h: h * k };
}
const cache = {}, ready = {}; let base = null;
export function fonImage(root, id, W, H) {
  base = root; const url = fonUrl(id, W, H); return url ? bring(root, url) : Promise.resolve(null);
}
function bring(root, url) {
  return cache[url] ??= (async () => { const i = new Image(); i.src = root + url; try { await i.decode(); return i; } catch { delete cache[url]; return null; } })();
}
export function paintFon(x, id, i, W, H) { const b = fonBox(id, i.width, i.height, W, H); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(i, b.x, b.y, b.w, b.h); }
// İkinci manzarayı ekrana çizer. Resim daha inmediyse ya da inemediyse false döner.
export function paintSide(x, id, W, H, n = 0) {
  const url = sideUrl(id, W, H, n); if (!url || base === null) return false; if (!(url in ready)) { ready[url] = null; bring(base, url).then(i => { ready[url] = i; }); }
  const i = ready[url]; if (!i) return false; const b = fonBox(id, i.width, i.height, W, H); x.drawImage(i, b.x, b.y, b.w, b.h); return true;
}
