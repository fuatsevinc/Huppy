// Hayvan hikâyelerinin listesi: her hayvanda iki dünya, her dünyada beş hikâye (1-1'den 2-5'e). Hikâyelerin yazıları src/i18n/yaban/ içindedir.
// kind: hikâyenin oynanışı (kuralları wild.js içinde). air: hava ve mevsim. place: yer (orman), dal, cayir ya da tunel. goal: kaç iş yapınca biter.
// how: oynanışın kendi açıklaması yerine geçen yazı, sense: karın altındakini kokusuyla mı sesiyle mi bulur (kaz), foe: bu hikâyede bakan ya da gelen hayvanlar, foeH: bakanın boyu.
// Son sahne (wild-end.js): cubs yuva resmindeki yavru yüzleri, eyes gözleri, beside büyüğün yavrulara uzaklığı, big boyu, close: yüzler resimde küçükse yaklaşma, sky: yuva açıktaysa üstünün rengi.
// feed ve hug: <ad>-yemek ve <ad>-kucak resimlerindeki başlar [soldan, üstten, yarıçap], yavrular önce, büyük en sonda; feedEyes büyüğün gözleri.
// Hayvanda treat: karın altından çıkan, prey: peşinden sıçranan, hedge: bahçede yolu kapatan sıra (hedgeH boyu), ball: tehlikede zıplamaz, top gibi kıvrılır, fish: dereden sıçrayan, flat: ağaçların tepesi savanadaki gibi yassı, tufts: çayırdaki otların resmi.
export const KINDS = ['topla', 'kac', 'atla', 'bul', 'koru', 'kur', 'firtina', 'kaz', 'saklan', 'son', 'yakala', 'tunel', 'cit', 'kivril', 'balik', 'ulu', 'kuyruk', 'kukre'];
export const ANIMALS = {
  squirrel: {
    file: 'sincap', run: true, food: ['findik', 'palamut'], parts: ['yosun', 'dal', 'yaprak'], trash: ['sise', 'teneke'], hunters: ['tilki', 'sansar'], hawk: 'sahin', baby: 'sincap-on', behind: 'sincap-arka', paw: 'pati', home: 'sincap-yuva', big: .31, beside: .14, cubs: [[.47, .36], [.585, .28]], eyes: [[[.447, .336]], [[.533, .244], [.613, .265]]], feed: [[.366, .516, .055], [.47, .429, .055], [.6, .279, .095]], hug: [[.456, .456, .06], [.57, .42, .06], [.52, .255, .115]], feedEyes: [[.591, .3135, .01]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek',
    stories: [
      { id: '1-1', kind: 'topla', air: 'guz', place: 'yer', goal: 30 }, { id: '1-2', kind: 'kac', air: 'guz', place: 'yer', goal: 12 }, { id: '1-3', kind: 'atla', air: 'guz', place: 'dal', goal: 14 }, { id: '1-4', kind: 'bul', air: 'guz', place: 'yer', goal: 8 }, { id: '1-5', kind: 'koru', air: 'guz', place: 'yer', goal: 14 },
      { id: '2-1', kind: 'kur', air: 'guz', place: 'yer', goal: 16 }, { id: '2-2', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-3', kind: 'kaz', air: 'kis', place: 'yer', goal: 7 }, { id: '2-4', kind: 'saklan', air: 'bahar', place: 'yer', goal: 5 }, { id: '2-5', kind: 'son', air: 'bahar', place: 'dal', goal: 24 },
    ],
  },
  fox: {
    file: 'tilki', run: true, food: ['bogurtlen', 'elma'], parts: ['tuy', 'top', 'terlik'], trash: ['sise', 'teneke'], hunters: ['porsuk', 'vasak', 'kurt'], hawk: 'kartal', baby: 'yavru-tilki-on', behind: 'yavru-tilki-arka', paw: 'tilki-pati', home: 'tilki-yuva', cubs: [[.38, .30], [.53, .22], [.68, .32]], eyes: [[[.361, .315], [.415, .279]], [[.509, .2455], [.569, .2275]], [[.641, .3095], [.696, .335]]], feed: [[.356, .585, .062], [.464, .525, .062], [.636, .6, .062], [.61, .255, .115]], hug: [[.4, .51, .06], [.51, .465, .06], [.64, .51, .06], [.57, .315, .125]], feedEyes: [[.555, .2873, .0065], [.6085, .3045, .007]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek', treat: 'fare', prey: 'cekirge',
    stories: [
      { id: '1-1', kind: 'topla', air: 'aksam', place: 'yer', goal: 30 }, { id: '1-2', kind: 'yakala', air: 'bahar', place: 'yer', goal: 8 }, { id: '1-3', kind: 'atla', air: 'aksam', place: 'dal', goal: 14 }, { id: '1-4', kind: 'bul', air: 'gece', place: 'yer', goal: 8 }, { id: '1-5', kind: 'koru', air: 'gece', place: 'yer', goal: 14 },
      { id: '2-1', kind: 'kur', how: 'wild_oyuncak', air: 'guz', place: 'yer', goal: 16 }, { id: '2-2', kind: 'kac', air: 'guz', place: 'yer', goal: 12 }, { id: '2-3', kind: 'kaz', how: 'wild_dinle', sense: 'ses', air: 'kis', place: 'yer', goal: 7 }, { id: '2-4', kind: 'saklan', foe: ['vasak'], air: 'kisgece', place: 'yer', goal: 5 }, { id: '2-5', kind: 'son', air: 'gece', place: 'dal', goal: 24 },
    ],
  },
  rabbit: {
    file: 'tavsan', run: true, food: ['yonca', 'havuc'], parts: ['kuruot', 'yumak'], trash: ['sise', 'teneke'], hunters: ['gelincik', 'tilki', 'sansar'], hawk: 'sahin', baby: 'yavru-tavsan-on', behind: 'yavru-tavsan-arka', paw: 'tavsan-pati', home: 'tavsan-yuva', cubs: [[.33, .29], [.47, .235], [.645, .28]], eyes: [[[.31, .2795]], [[.454, .2425]], [[.681, .286]]], feed: [[.254, .555, .06], [.386, .504, .06], [.53, .57, .06], [.64, .27, .13]], hug: [[.336, .555, .06], [.444, .555, .05], [.584, .555, .06], [.47, .345, .12]], feedEyes: [[.6115, .2798, .014]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek', hedge: 'lahana',
    stories: [
      { id: '1-1', kind: 'topla', air: 'safak', place: 'cayir', goal: 30 }, { id: '1-2', kind: 'tunel', air: 'toprak', place: 'tunel', goal: 9 }, { id: '1-3', kind: 'kac', air: 'safak', place: 'cayir', goal: 12 }, { id: '1-4', kind: 'cit', air: 'cayiraksam', place: 'cayir', goal: 14 }, { id: '1-5', kind: 'koru', how: 'wild_vur', air: 'cayiraksam', place: 'cayir', goal: 14 },
      { id: '2-1', kind: 'kur', air: 'safak', place: 'cayir', goal: 16 }, { id: '2-2', kind: 'bul', air: 'toprak', place: 'tunel', goal: 8 }, { id: '2-3', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-4', kind: 'saklan', foe: ['tilki'], air: 'cayirgece', place: 'cayir', goal: 5 }, { id: '2-5', kind: 'son', air: 'safak', place: 'cayir', goal: 24 },
    ],
  },
  hedgehog: {
    file: 'kirpi', run: true, curl: 'kirpi-top', runH: 1, icon: 'yaban-kirpi', food: ['solucan', 'salyangoz'], parts: ['yaprak', 'kuruot', 'yosun'], trash: ['sise', 'teneke'], hunters: ['porsuk', 'tilki'], hawk: 'baykus', baby: 'yavru-kirpi-on', behind: 'yavru-kirpi-arka', paw: 'kirpi-pati', home: 'kirpi-yuva', big: .31, cubs: [[.33, .35], [.525, .27], [.69, .35]], eyes: [[[.291, .3275], [.375, .293]], [[.487, .267], [.581, .2745]], [[.67, .3035], [.753, .3395]]], feed: [[.27, .54, .055], [.38, .465, .055], [.49, .495, .055], [.73, .3, .13]], hug: [[.37, .606, .065], [.51, .606, .06], [.64, .606, .065], [.48, .405, .14]], feedEyes: [[.6715, .3525, .01]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek', hedge: 'tahta', hedgeH: 1.25, ball: true,
    stories: [
      { id: '1-1', kind: 'topla', air: 'alaca', place: 'cayir', goal: 30 }, { id: '1-2', kind: 'kivril', air: 'alaca', place: 'cayir', goal: 8 }, { id: '1-3', kind: 'cit', how: 'wild_tahta', air: 'cayirgece', place: 'cayir', goal: 14 }, { id: '1-4', kind: 'bul', air: 'cayirgece', place: 'cayir', goal: 8 }, { id: '1-5', kind: 'kac', air: 'alaca', place: 'cayir', goal: 12 },
      { id: '2-1', kind: 'kur', air: 'guz', place: 'yer', goal: 16 }, { id: '2-2', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-3', kind: 'koru', air: 'aksam', place: 'yer', goal: 14 }, { id: '2-4', kind: 'saklan', foe: ['baykus'], air: 'cayirgece', place: 'cayir', goal: 5 }, { id: '2-5', kind: 'son', air: 'alaca', place: 'cayir', goal: 24 },
    ],
  },
  bear: {
    file: 'ayi', run: true, icon: 'yaban-ayi', food: ['bogurtlen', 'petek'], parts: ['yaprak', 'kuruot', 'yosun'], trash: ['sise', 'teneke'], hunters: ['kurt', 'ayi'], hawk: 'arilar', cry: 'buzz', baby: 'yavru-ayi-on', behind: 'yavru-ayi-arka', paw: 'ayi-pati', home: 'ayi-yuva', cubs: [[.32, .32], [.52, .27], [.67, .35]], eyes: [[[.31, .3245], [.378, .296]], [[.473, .261], [.544, .2475]], [[.64, .311], [.706, .341]]], feed: [[.33, .645, .075], [.48, .591, .075], [.65, .645, .075], [.59, .255, .135]], hug: [[.38, .54, .075], [.5, .495, .065], [.64, .555, .075], [.524, .285, .14]], feedEyes: [[.535, .2925, .007], [.5975, .2715, .007]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek', treat: 'palamut', fish: 'somon',
    stories: [
      { id: '1-1', kind: 'topla', air: 'dag', place: 'cayir', goal: 30 }, { id: '1-2', kind: 'balik', air: 'dag', place: 'cayir', goal: 12 }, { id: '1-3', kind: 'kac', how: 'wild_ari', air: 'bahar', place: 'yer', goal: 12 }, { id: '1-4', kind: 'atla', how: 'wild_dere', air: 'dag', place: 'cayir', goal: 14 }, { id: '1-5', kind: 'koru', air: 'aksam', place: 'yer', goal: 14 },
      { id: '2-1', kind: 'kur', air: 'guz', place: 'yer', goal: 16 }, { id: '2-2', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-3', kind: 'kaz', air: 'kis', place: 'yer', goal: 7 }, { id: '2-4', kind: 'saklan', foe: ['ayi'], air: 'gece', place: 'yer', goal: 5 }, { id: '2-5', kind: 'son', air: 'dag', place: 'cayir', goal: 24 },
    ],
  },
  wolf: {
    file: 'kurt', run: true, icon: 'yaban-kurt', food: ['kemik', 'bogurtlen'], parts: ['kemik', 'tuy', 'dal'], trash: ['sise', 'teneke'], hunters: ['ayi', 'vasak'], hawk: 'kartal', baby: 'yavru-kurt-on', behind: 'yavru-kurt-arka', paw: 'kurt-pati', home: 'kurt-yuva', cubs: [[.39, .21], [.53, .225], [.66, .27]], eyes: [[[.3742, .2268], [.4256, .1981]], [[.4977, .223], [.5551, .2111]], [[.6112, .272], [.6613, .3096]]], feed: [[.35, .546, .058], [.456, .516, .058], [.58, .555, .058], [.64, .27, .11]], hug: [[.42, .495, .05], [.516, .516, .05], [.624, .54, .052], [.56, .345, .11]], feedEyes: [[.614, .309, .0075]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek', treat: 'kemik',
    stories: [
      { id: '1-1', kind: 'topla', air: 'kurtgece', place: 'cayir', goal: 30 }, { id: '1-2', kind: 'ulu', air: 'kurtgece', place: 'cayir', goal: 24 }, { id: '1-3', kind: 'atla', how: 'wild_dere', air: 'kis', place: 'yer', goal: 14 }, { id: '1-4', kind: 'bul', air: 'kisgece', place: 'yer', goal: 8 }, { id: '1-5', kind: 'koru', air: 'aksam', place: 'yer', goal: 14 },
      { id: '2-1', kind: 'kur', how: 'wild_oyuncak', air: 'bahar', place: 'yer', goal: 16 }, { id: '2-2', kind: 'saklan', foe: ['kunduz'], foeH: 1.15, air: 'safak', place: 'yer', goal: 5 }, { id: '2-3', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-4', kind: 'kaz', air: 'kis', place: 'yer', goal: 7 }, { id: '2-5', kind: 'son', air: 'kurtgece', place: 'cayir', goal: 24 },
    ],
  },
  deer: {
    file: 'geyik', run: true, icon: 'yaban-geyik', food: ['mantar', 'palamut-dali'], parts: ['yaprak', 'kuruot', 'yosun'], trash: ['sise', 'teneke'], hunters: ['kurt', 'vasak'], hawk: 'kartal', baby: 'yavru-geyik-on', behind: 'yavru-geyik-arka', paw: 'geyik-pati', home: 'geyik-yuva', cubs: [[.43, .22], [.52, .13], [.63, .22]], eyes: [[[.432, .2081], [.4861, .1962]], [[.4995, .1627], [.555, .1567]], [[.5977, .2111], [.6511, .22]]], sky: [.60, .64, .47], close: 1.55, feed: [[.37, .495, .05], [.464, .465, .05], [.57, .504, .05], [.61, .225, .09]], hug: [[.41, .54, .045], [.49, .51, .045], [.58, .51, .045], [.49, .345, .085]], feedEyes: [[.5975, .2468, .0085]], low: 'kutuk', rock: 'kaya', high: 'engeldal', mound: 'tumsek', treat: 'palamut',
    stories: [
      { id: '1-1', kind: 'topla', air: 'vadi', place: 'cayir', goal: 30 }, { id: '1-2', kind: 'kuyruk', air: 'sis', place: 'yer', goal: 14 }, { id: '1-3', kind: 'atla', how: 'wild_dere', air: 'vadi', place: 'cayir', goal: 14 }, { id: '1-4', kind: 'saklan', foe: ['kurt'], air: 'bahar', place: 'yer', goal: 5 }, { id: '1-5', kind: 'koru', air: 'aksam', place: 'yer', goal: 14 },
      { id: '2-1', kind: 'kur', air: 'guz', place: 'yer', goal: 16 }, { id: '2-2', kind: 'firtina', air: 'firtina', place: 'yer', goal: 14 }, { id: '2-3', kind: 'kac', air: 'vadi', place: 'cayir', goal: 12 }, { id: '2-4', kind: 'kaz', air: 'kis', place: 'yer', goal: 7 }, { id: '2-5', kind: 'son', air: 'vadi', place: 'cayir', goal: 24 },
    ],
  },
  lion: {
    file: 'aslan', run: true, icon: 'yaban-aslan', flat: true, tufts: 'otlar-savan', food: ['et', 'yumurta'], parts: ['kuruot', 'dal', 'tuy'], trash: ['sise', 'teneke'], hunters: ['sirtlan'], hawk: 'kartal', baby: 'yavru-aslan-on', behind: 'yavru-aslan-arka', paw: 'aslan-pati', home: 'aslan-yuva', cubs: [[.395, .265], [.507, .19], [.635, .275]], eyes: [[[.3752, .2739], [.426, .2462]], [[.4786, .2138], [.5334, .2019]], [[.606, .3037], [.6568, .274]]], sky: [.80, .74, .50], close: 1.35, beside: .21, feed: [[.37, .57, .062], [.5, .525, .062], [.63, .585, .062], [.544, .315, .1]], hug: [[.38, .555, .05], [.5, .555, .05], [.576, .525, .05], [.464, .345, .11]], low: 'kutuk', rock: 'kaya-savan', high: 'engeldal', mound: 'tumsek', prey: 'kelebek',
    stories: [
      { id: '1-1', kind: 'topla', air: 'savan', place: 'cayir', goal: 30 }, { id: '1-2', kind: 'kukre', air: 'savan', place: 'cayir', goal: 14 }, { id: '1-3', kind: 'yakala', how: 'wild_kelebek', air: 'savan', place: 'cayir', goal: 8 }, { id: '1-4', kind: 'saklan', foe: ['sirtlan'], air: 'savan', place: 'cayir', goal: 5 }, { id: '1-5', kind: 'koru', air: 'savangece', place: 'cayir', goal: 14 },
      { id: '2-1', kind: 'kur', air: 'savan', place: 'cayir', goal: 16 }, { id: '2-2', kind: 'atla', how: 'wild_dere', air: 'savan', place: 'cayir', goal: 14 }, { id: '2-3', kind: 'firtina', air: 'savanyagmur', place: 'cayir', goal: 14 }, { id: '2-4', kind: 'bul', air: 'savangece', place: 'cayir', goal: 8 }, { id: '2-5', kind: 'son', air: 'savan', place: 'cayir', goal: 24 },
    ],
  },
};
export const WILD = Object.keys(ANIMALS);
