// Hayvan hikâyelerinin listesi: her hayvanda iki dünya, her dünyada beş hikâye (1-1'den 2-5'e). Hikâyelerin yazıları src/i18n/yaban/ içindedir.
// kind: hikâyenin oynanışı (kuralları wild.js içinde). air: hava ve mevsim. place: yer ya da dal. goal: kaç iş yapınca biter.
export const KINDS = ['topla', 'kac', 'atla', 'bul', 'koru', 'kur', 'firtina', 'kaz', 'saklan', 'son'];
export const ANIMALS = {
  squirrel: {
    file: 'sincap', food: ['findik', 'palamut'], parts: ['yosun', 'dal', 'yaprak'], trash: ['sise', 'teneke'], hunters: ['tilki', 'sansar'], hawk: 'sahin', baby: 'sincap-on', behind: 'sincap-arka', paw: 'pati', home: 'sincap-yuva', low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek',
    stories: [
      { id: '1-1', kind: 'topla', air: 'guz', place: 'yer', goal: 30 }, { id: '1-2', kind: 'kac', air: 'guz', place: 'yer', goal: 12 }, { id: '1-3', kind: 'atla', air: 'guz', place: 'dal', goal: 14 }, { id: '1-4', kind: 'bul', air: 'guz', place: 'yer', goal: 8 }, { id: '1-5', kind: 'koru', air: 'guz', place: 'yer', goal: 14 },
      { id: '2-1', kind: 'kur', air: 'guz', place: 'yer', goal: 16 }, { id: '2-2', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-3', kind: 'kaz', air: 'kis', place: 'yer', goal: 7 }, { id: '2-4', kind: 'saklan', air: 'bahar', place: 'yer', goal: 5 }, { id: '2-5', kind: 'son', air: 'bahar', place: 'dal', goal: 24 },
    ],
  },
};
export const WILD = Object.keys(ANIMALS);
