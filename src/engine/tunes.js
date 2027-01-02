// Fon müziğinin ek parçaları. Klasik ezgilerin hepsi telif süresi dolmuş bestelerdir (besteci ölümünden sonra 70 yıl geçti); düzenlemesi bizimdir ve kodla çalınır, kayıt kullanılmaz.
// Günümüz şarkısı, film ya da oyun müziği buraya yazılmaz. by: besteci ve ölüm yılı. meter: ölçüdeki adım sayısı (yoksa 8). Bir adım, bpm değerine göre yarım vuruştur.
// Biçim sfx.js'teki gibidir: nota adı, "-" uzatır, "." susar. İlk satırın son notaları çoğu ezgide baştaki ölçünün eksik vuruşudur.
export const MORE = [
  // ---- özgün: Mamut Vadisi
  ['buz', { bpm: 116, drum: 'kabile', lead: 'flüt', bass: 'zıp' }, 'Am Am G Am F C G Am F G Am Em F C E Am', [
    'a4 - c5 d5 e5 - - .', 'e5 - g5 e5 d5 c5 a4 .', 'g4 - b4 d5 g5 - d5 .', 'e5 - - - . . . .', 'f5 - e5 c5 a4 - c5 .', 'e5 - d5 c5 g4 - . .', 'b4 - d5 b4 g4 - b4 .', 'a4 - - - . . e5 g5',
    'a5 - - g5 f5 - c5 .', 'b5 - - a5 g5 - d5 .', 'c6 - b5 a5 e5 - a5 .', 'e5 - g5 - b4 - . .', 'a5 - f5 e5 c5 - f5 .', 'g5 - e5 d5 c5 - e5 .', 'e5 - g#5 - b5 - g#5 .', 'a5 - - - . . . .']],
  ['av', { bpm: 168, drum: 'kabile', lead: 'yaylı', bass: 'koşu' }, 'Am Am F G Am Am Dm E F G C Am Dm F E E', [
    'a4 . a4 c5 . c5 e5 .', 'a5 - g5 e5 . c5 a4 .', 'f4 . a4 c5 . c5 f5 .', 'g5 - f5 d5 . b4 g4 .', 'a4 . a4 c5 . c5 e5 .', 'c6 - b5 a5 . e5 a5 .', 'd5 . f5 a5 . f5 d5 .', 'e5 - g#5 - b5 - . .',
    'c6 - . a5 f5 . a5 .', 'd6 - . b5 g5 . b5 .', 'e6 - . c6 g5 . c6 .', 'a5 . b5 c6 . b5 a5 .', 'f5 . a5 d6 . a5 f5 .', 'c6 . a5 f5 . a5 c6 .', 'b5 . g#5 e5 . g#5 b5 .', 'e5 . e5 g#5 . b5 d6 .']],
  // ---- telifi dolmuş klasikler
  ['dagkrali', { by: 'Grieg 1907', bpm: 160, drum: 'kabile', lead: 'yaylı', bass: 'zıp' }, 'Am B Am C Am B Am C E Am E Am Am B Am C', [   // Dağ Kralının Sarayında
    'a4 b4 c5 d5 e5 c5 e5 -', 'd#5 b4 d#5 - d5 a#4 d5 -', 'a4 b4 c5 d5 e5 c5 e5 a5', 'g5 e5 c5 e5 g5 - - -', 'a4 b4 c5 d5 e5 c5 e5 -', 'd#5 b4 d#5 - d5 a#4 d5 -', 'a4 b4 c5 d5 e5 c5 e5 a5', 'g5 e5 c5 e5 g5 - - -',
    'e5 f#5 g#5 a5 b5 g#5 b5 -', 'c6 g#5 c6 - b5 g#5 b5 -', 'e5 f#5 g#5 a5 b5 g#5 b5 -', 'c6 g#5 c6 - b5 - - -', 'a5 b5 c6 d6 e6 c6 e6 -', 'd#6 b5 d#6 - d6 a#5 d6 -', 'a5 b5 c6 d6 e6 c6 e6 a6', 'g6 e6 c6 e6 g6 - - -']],
  ['besinci', { by: 'Beethoven 1827', bpm: 190, drum: 'koşu', lead: 'yaylı', bass: 'koşu' }, 'Am E Am Am E E Am Am', [   // Beşinci Senfoni
    '. e5 e5 e5 c5 - - -', '. d5 d5 d5 b4 - - -', '. e5 e5 e5 c5 f5 f5 f5', 'e5 c6 c6 c6 a5 - - -', '. e5 e5 e5 b4 f5 f5 f5', 'e5 d6 d6 d6 b5 - - -', '. e6 e6 d6 c6 e6 e6 d6', 'c6 - a5 - e5 - . .']],
  ['senfoni40', { by: 'Mozart 1791', bpm: 190, drum: 'zıp', lead: 'yaylı', bass: 'koşu' }, 'Am Am F Dm Dm E E Am', [   // 40. Senfoni
    'e5 - f5 e5 e5 - f5 e5', 'e5 - c6 - . . c6 b5', 'a5 - a5 g5 f5 - f5 e5', 'd5 - d5 - . . e5 d5', 'd5 - e5 d5 d5 - e5 d5', 'd5 - b5 - . . b5 a5', 'g#5 - g#5 f5 e5 - e5 d5', 'c5 - c5 - . . f5 e5']],
  ['tell', { by: 'Rossini 1868', bpm: 272, drum: 'marş', lead: 'borazan', bass: 'marş' }, 'C C C G C C G C', [   // Guillaume Tell
    'g4 - g4 g4 g4 - g4 g4', 'c5 - d5 - e5 - g4 g4', 'g4 - g4 g4 c5 - e5 -', 'd5 - b4 - g4 - g4 g4', 'g4 - g4 g4 g4 - g4 g4', 'c5 - d5 - e5 - c5 e5', 'g5 - - - - f5 e5 d5', 'c5 - e5 - c5 - g4 g4']],
  ['kankan', { by: 'Offenbach 1880', bpm: 250, drum: 'marş', lead: 'pulse', bass: 'marş' }, 'C C G C C C G C', [   // Kankan
    'c5 - - - d5 f5 e5 d5', 'g5 - g5 - g5 a5 e5 f5', 'd5 - d5 - d5 f5 e5 d5', 'c5 c6 b5 a5 g5 f5 e5 d5', 'c5 - - - d5 f5 e5 d5', 'g5 - g5 - g5 a5 e5 f5', 'd5 - d5 - d5 f5 e5 d5', 'c5 g5 d5 e5 c5 - . .']],
  ['toreador', { by: 'Bizet 1875', bpm: 224, drum: 'marş', lead: 'borazan', bass: 'marş' }, 'C C C C G7 C F G', [   // Carmen: Toreador
    'g5 - - - a5 - - g5', 'e5 - - - e5 - - -', 'e5 - - d5 e5 - - f5', 'e5 - - - - - - -', 'f5 - - - d5 - - g5', 'e5 - - - - - - -', 'c5 - - - a4 - - d5', 'g4 - - - - - . .']],
  ['turk', { by: 'Mozart 1791', bpm: 236, drum: 'marş', lead: 'pulse', bass: 'marş' }, 'Am Am Am Am Em Em B Em C G C G Am E Am E', [   // Türk Marşı
    'c5 - . . d5 c5 b4 c5', 'e5 - . . f5 e5 d#5 e5', 'b5 a5 g#5 a5 b5 a5 g#5 a5', 'c6 - - - a5 - c6 -', 'b5 - a5 - g5 - a5 -', 'b5 - a5 - g5 - a5 -', 'b5 - a5 - g5 - f#5 -', 'e5 - - - e5 - f5 -',
    'g5 - g5 - a5 g5 f5 e5', 'd5 - - - e5 - f5 -', 'g5 - g5 - a5 g5 f5 e5', 'd5 - - - c5 - d5 -', 'e5 - e5 - f5 e5 d5 c5', 'b4 - - - c5 - d5 -', 'e5 - e5 - f5 e5 d5 c5', 'b4 - - - b4 a4 g#4 a4']],
  ['eglence', { by: 'Joplin 1917', bpm: 196, drum: 'marş', lead: 'pulse', bass: 'marş' }, 'C C C C C F D G C C C C C Am G C', [   // The Entertainer
    'e5 c6 - e5 c6 - e5 c6', '- - - - . c6 d6 d#6', 'e6 c6 d6 e6 - b5 d6 -', 'c6 - - - . . d5 d#5', 'e5 c6 - e5 c6 - e5 c6', '- - - - - . a5 g5', 'f#5 a5 c6 e6 - d6 c6 a5', 'd6 - - - . . d5 d#5',
    'e5 c6 - e5 c6 - e5 c6', '- - - - . c6 d6 d#6', 'e6 c6 d6 e6 - b5 d6 -', 'c6 - - - . c6 d6 .', 'e6 c6 d6 e6 - c6 d6 c6', 'e6 c6 d6 e6 - c6 d6 c6', 'e6 c6 d6 e6 - b5 d6 -', 'c6 - - - . . d5 d#5']],
  ['serenat', { by: 'Mozart 1791', bpm: 150, drum: 'zıp', lead: 'yaylı', bass: 'zıp' }, 'C C G7 G7 C G C G', [   // Küçük Bir Gece Müziği
    'c5 - . g4 c5 - . g4', 'c5 g4 c5 e5 g5 - . .', 'f5 - . d5 f5 - . d5', 'f5 d5 b4 d5 g4 - . .', 'c5 - c5 - - e5 d5 c5', 'c5 b4 b4 - - d5 f5 b4', 'd5 c5 c5 - - e5 d5 c5', 'c5 b4 b4 - . . . .']],
  ['bahar', { by: 'Vivaldi 1741', bpm: 208, drum: 'şık', lead: 'yaylı', bass: 'zıp' }, 'C C C C C G C G C F C F F G C C', [   // Dört Mevsim: İlkbahar
    'e5 - e5 - e5 - d5 c5', 'g5 - - - - - g5 f5', 'e5 - e5 - e5 - d5 c5', 'g5 - - - - - g5 f5', 'e5 - f5 g5 f5 - e5 -', 'd5 - b4 - g4 - c5 -', 'e5 - f5 g5 f5 - e5 -', 'd5 - - - - - c5 -',
    'g5 - f5 e5 f5 - g5 -', 'a5 - g5 - - - c5 -', 'g5 - f5 e5 f5 - g5 -', 'a5 - g5 - - - c5 -', 'a5 - g5 - f5 - e5 -', 'd5 - - - - - c5 -', 'c5 - - - - - . .', '. . . . . . c5 -']],
  ['sevinc', { by: 'Beethoven 1827', bpm: 132, drum: 'şık', lead: 'marimba', bass: 'zıp' }, 'C G C C C G C G G G G C C G C G', [   // Neşeye Övgü
    'e5 - e5 - f5 - g5 -', 'g5 - f5 - e5 - d5 -', 'c5 - c5 - d5 - e5 -', 'e5 - - d5 d5 - - -', 'e5 - e5 - f5 - g5 -', 'g5 - f5 - e5 - d5 -', 'c5 - c5 - d5 - e5 -', 'd5 - - c5 c5 - - -',
    'd5 - d5 - e5 - c5 -', 'd5 - e5 f5 e5 - c5 -', 'd5 - e5 f5 e5 - d5 -', 'c5 - d5 - g4 - - -', 'e5 - e5 - f5 - g5 -', 'g5 - f5 - e5 - d5 -', 'c5 - c5 - d5 - e5 -', 'd5 - - c5 c5 - - -']],
  ['sekerperi', { by: 'Çaykovski 1893', bpm: 150, drum: 'şık', lead: 'kutu', bass: 'zıp' }, 'Am Am D Am Am Dm Em E', [   // Fındıkkıran: Şeker Perisi
    '. . c5 a4 c5 - b4 -', 'g#4 - a4 - g4 g4 g4 -', 'f#4 f#4 f#4 - f4 f4 f4 -', 'e4 a4 f4 a4 e4 - . .', '. . c5 a4 c5 - b4 -', 'f5 - e5 - c6 c6 c6 -', 'b5 b5 b5 - a5 a5 a5 -', 'g#5 b5 a5 b5 g#5 - . .']],
  ['menuet', { by: 'Petzold 1733', meter: 6, bpm: 126, drum: 'şık', lead: 'marimba', bass: 'zıp' }, 'C C F C F C G G C C F C F C G C', [   // Sol majör menüet
    'g5 - c5 d5 e5 f5', 'g5 - c5 - c5 -', 'a5 - f5 g5 a5 b5', 'c6 - c5 - c5 -', 'f5 - g5 f5 e5 d5', 'e5 - f5 e5 d5 c5', 'b4 - c5 d5 e5 c5', 'd5 - - - - .',
    'g5 - c5 d5 e5 f5', 'g5 - c5 - c5 -', 'a5 - f5 g5 a5 b5', 'c6 - c5 - c5 -', 'f5 - g5 f5 e5 d5', 'e5 - f5 e5 d5 c5', 'd5 - e5 d5 c5 b4', 'c5 - - - - .']],
  ['elise', { by: 'Beethoven 1827', meter: 6, bpm: 132, drum: '', lead: 'kutu', bass: '' }, 'Am Am E Am Am Am E Am C G Am E Am Am E Am', [   // Für Elise
    'e5 d#5 e5 b4 d5 c5', 'a4 - . c4 e4 a4', 'b4 - . e4 g#4 b4', 'c5 - . e4 e5 d#5', 'e5 d#5 e5 b4 d5 c5', 'a4 - . c4 e4 a4', 'b4 - . e4 c5 b4', 'a4 - . b4 c5 d5',
    'e5 - - g4 f5 e5', 'd5 - - f4 e5 d5', 'c5 - - e4 d5 c5', 'b4 - . e4 e5 d#5', 'e5 d#5 e5 b4 d5 c5', 'a4 - . c4 e4 a4', 'b4 - . e4 c5 b4', 'a4 - - . e5 d#5']],
  ['sabah', { by: 'Grieg 1907', meter: 6, bpm: 92, drum: '', lead: 'flüt', bass: '' }, 'C Em C C C Em C C', [   // Peer Gynt: Sabah
    'g5 e5 d5 c5 d5 e5', 'g5 e5 d5 c5 d5 e5', 'g5 e5 g5 a5 e5 a5', 'g5 e5 d5 c5 - -', 'g5 e5 d5 c5 d5 e5', 'g5 e5 d5 c5 d5 e5', 'g5 e5 g5 a5 e5 a5', 'g5 - - - . .']],
  ['ninni', { by: 'Brahms 1897', meter: 6, bpm: 104, drum: '', lead: 'kutu', bass: '' }, 'C C C F G7 G7 G C F C F C F C G7 C', [   // Ninni
    'g5 - - - e5 e5', 'g5 - - - e5 g5', 'c6 - b5 - - a5', 'a5 - g5 - d5 e5', 'f5 - d5 - d5 e5', 'f5 - - - d5 f5', 'b5 a5 g5 - b5 -', 'c6 - - - c5 c5',
    'c6 - - - a5 f5', 'g5 - - - e5 c5', 'f5 - g5 - a5 -', 'g5 - - - c5 c5', 'c6 - - - a5 f5', 'g5 - - - e5 c5', 'f5 - e5 - d5 -', 'c5 - - - e5 e5']],
  ['kugu', { by: 'Çaykovski 1893', bpm: 100, drum: 'kabile', lead: 'yaylı', bass: 'zıp' }, 'Am Am F Am Am Am F Am', [   // Kuğu Gölü
    'e5 - - - a4 b4 c5 d5', 'e5 - - c5 e5 - - c5', 'e5 - - a4 c5 a4 f4 c5', 'a4 - - - . d5 c5 b4', 'e5 - - - a4 b4 c5 d5', 'e5 - - c5 e5 - - c5', 'e5 - - a4 c5 a4 f4 c5', 'a4 - - - - - . .']],
  ['yesil', { by: 'Halk ezgisi, 16. yüzyıl', meter: 6, bpm: 150, drum: 'şık', lead: 'flüt', bass: 'zıp' }, 'Am G Am E Am G E Am C G Am E C G E Am', [   // Greensleeves
    'c5 - d5 e5 f5 e5', 'd5 - b4 g4 a4 b4', 'c5 - a4 a4 g#4 a4', 'b4 - g#4 e4 - a4', 'c5 - d5 e5 f5 e5', 'd5 - b4 g4 a4 b4', 'c5 b4 a4 g#4 f#4 g#4', 'a4 - - a4 - .',
    'g5 - - g5 f5 e5', 'd5 - b4 g4 a4 b4', 'c5 - a4 a4 g#4 a4', 'b4 - g#4 e4 - .', 'g5 - - g5 f5 e5', 'd5 - b4 g4 a4 b4', 'c5 b4 a4 g#4 f#4 g#4', 'a4 - - - - a4']],
];
// Her ruh hâlinin çalma listesi. Oyun listeye kendi yerinden girer, bölüm bitince sıradaki parçaya geçer. Ritim oyununun müziği değişmez: oyuncu ona basar.
export const LISTS = {
  neseli: ['neseli', 'kankan', 'serenat', 'eglence', 'turk', 'bahar'],
  spor: ['spor', 'tell', 'toreador', 'dagkrali', 'kankan', 'turk'],
  macera: ['macera', 'dagkrali', 'senfoni40', 'av', 'yesil', 'besinci'],
  merak: ['merak', 'sevinc', 'sekerperi', 'menuet', 'bahar', 'serenat'],
  sakin: ['sakin', 'elise', 'sabah', 'ninni'],
  ritim: ['ritim'],
};
// Mamut Vadisi: diyarın altı bölümü. Son bölümde, dev hayvanda en heyecanlı parça çalar.
export const HUNT = {
  vadi: ['buz', 'macera', 'senfoni40', 'av', 'buz', 'dagkrali'],
  gol: ['kugu', 'av', 'yesil', 'senfoni40', 'kugu', 'besinci'],
  orman: ['yesil', 'buz', 'av', 'senfoni40', 'yesil', 'dagkrali'],
  bozkir: ['tell', 'av', 'toreador', 'senfoni40', 'tell', 'besinci'],
  gece: ['kugu', 'senfoni40', 'av', 'buz', 'besinci', 'dagkrali'],
  sakin: ['sabah', 'buz', 'yesil', 'kugu', 'bahar', 'sevinc'],
};
