// Turnenin ezgileri. Hepsi bestecisi çok önce ölmüş ya da anonim eserlerdir; "mavi" ve "bugi" bizim bestemizdir, düzenlemeler de bize aittir.
// acc: ölçü başına akor. swing: sekizliklerin ikincisi geç gelir.
import { SONGS, parse } from './music.js';
const e = (s, d = .5) => s.split(' ').map(n => n + '*' + d).join(' '), twice = s => s + ' ' + s;
const GREEN = 'C5 D5*.5 E5*.75 F5*.25 E5*.5 D5 B4*.5 G4*.75 A4*.25 B4*.5', GREEN2 = 'G5*1.5 G5*.75 F#5*.25 E5*.5 D5 B4*.5 G4*.75 A4*.25 B4*.5', MID = 'C5 A4*.5 A4*.75 G#4*.25 A4*.5 B4 G#4*.5', CLOSE = 'C5*.75 B4*.25 A4*.5 G#4*.75 F#4*.25 G#4*.5';
const KING = `${e('A3 B3 C4 D4 E4 C4')} E4 D#4*.5 B3*.5 D#4 D4*.5 A#3*.5 D4 ${e('A3 B3 C4 D4 E4 C4 E4 A4 G4 E4 C4 E4')} G4*2`, SWAN = `E5*2 ${e('A4 B4 C5 D5')} E5*1.5 C5*.5 E5*1.5 C5*.5 E5*1.5 ${e('A4 C5 A4 F4 C5')} A4*4`;
const SUSAN = 'E4 G4 G4*1.5 A4*.5 G4 E4 C4*1.5 D4*.5', LARK = `C4*1.5 D4*.5 E4 E4 ${e('D4 C4 D4 E4')} C4 G3 C4*1.5 D4*.5 E4 E4 ${e('D4 C4 D4 E4')} C4*2`;
const BLUE = { a: 'G4*.5 A4*.5 C5 D#5*.5 E5*.5 C5', b: 'E5*.5 D5*.5 C5 A4*.5 G4*.5 A4', f: 'A4*.5 C5*.5 D5 D#5*.5 D5*.5 C5', g: 'B4*.5 D5*.5 F5 D5*.5 B4*.5 G4', z: 'C5*3 R' };
const RIFF = { C: 'C4 E4 G4 A4 C5 A4 G4 E4', F: 'F4 A4 C5 D5 C5 A4 F4 A4', G: 'G4 B4 D5 F5 D5 B4 G4 B4' };
const FAN = 'C4*.5 C4*.5 C4 G4*2 E4*.5 E4*.5 E4 C5*2', RIDE = 'G4*.5 G4*.5 G4 G4*.5 G4*.5 G4', ROACH = 'G4*.5 G4*.5 G4*.5';
export const TOUR_SONGS = {
  kuzu: { bpm: 120, bar: 4, mel: 'E4 D4 C4 D4 E4 E4 E4*2 D4 D4 D4*2 E4 G4 G4*2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4*4', acc: 'C C G C C C G C' },
  kopru: { bpm: 126, bar: 4, mel: 'G4*1.5 A4*.5 G4 F4 E4 F4 G4*2 D4 E4 F4*2 E4 F4 G4*2 G4*1.5 A4*.5 G4 F4 E4 F4 G4*2 D4*2 G4*2 E4 C4*3', acc: 'C C G C C C G C' },
  ay: { bpm: 126, bar: 4, mel: `${twice('C4 C4 C4 D4 E4*2 D4*2 C4 E4 D4 D4 C4*4')} D4 D4 D4 D4 A3*2 A3*2 D4 C4 B3 A3 G3*4 C4 C4 C4 D4 E4*2 D4*2 C4 E4 D4 D4 C4*4`, acc: 'C C G C C C G C G D G G C C G C' },
  ciftlik: { bpm: 138, bar: 4, mel: `${twice('C4 C4 C4 G3 A3 A3 G3*2 E4 E4 D4 D4 C4*4')} C4 C4 C4*2 C4 C4 C4*2 ${e('C4 C4 C4 C4')} C4*2 C4 C4 C4 G3 A3 A3 G3*2 E4 E4 D4 D4 C4*4`, acc: 'C F C C C F C C C C C C F C C' },
  kurek: { bpm: 126, bar: 3, mel: `C4*1.5 C4*1.5 C4 D4*.5 E4*1.5 E4 D4*.5 E4 F4*.5 G4*3 ${e('C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4')} G4 F4*.5 E4 D4*.5 C4*3`, acc: 'C C C C C C G C' },
  kus: { bpm: 112, bar: 4, mel: twice(LARK), acc: 'C G C C C G C C' },
  banjo: { bpm: 144, bar: 4, mel: `R*3 C4*.5 D4*.5 ${SUSAN} E4 E4 D4 C4 D4*3 C4*.5 D4*.5 ${SUSAN} E4 E4 D4 D4 C4*4 F4*2 F4*2 A4 A4*2 A4 G4 G4 E4 C4 D4*3 C4*.5 D4*.5 ${SUSAN} E4 E4 D4 D4 C4*4`, acc: '- C C C G C C G C F F C G C C G C' },
  kral: { bpm: 108, bar: 4, mel: KING, acc: 'Am B Am C' },
  yesil: { bpm: 104, bar: 3, mel: `R*2.5 A4*.5 ${GREEN} ${MID} E4 A4*.5 ${GREEN} ${CLOSE} A4*3 ${GREEN2} ${MID} E4*1.5 ${GREEN2} ${CLOSE} A4*3`, acc: '- Am G Am E Am G E Am C G Am E C G E Am' },
  ninni: { bpm: 92, bar: 3, mel: 'R*2 E4*.5 E4*.5 G4*1.5 E4*.5 E4 G4*2 E4*.5 G4*.5 C5 B4*1.5 A4*.5 A4 G4 D4*.5 E4*.5 F4 D4 D4*.5 E4*.5 F4*2 D4*.5 F4*.5 B4*.5 A4*.5 G4 B4 C5*2 C4*.5 C4*.5 C5*2 A4*.5 F4*.5 G4*2 E4*.5 C4*.5 F4 G4 A4 G4*2 C4*.5 C4*.5 C5*2 A4*.5 F4*.5 G4*2 E4*.5 C4*.5 F4 E4 D4 C4*3', acc: '- C C C C G G G C F C G C F C G C' },
  kugu: { bpm: 100, bar: 4, mel: twice(SWAN), acc: 'Am Am F Am Am Am F Am' },
  sapka: { bpm: 152, bar: 4, mel: 'C4 C4 D4 E4 C4 E4 D4 G3 C4 C4 D4 E4 C4*2 B3*2 C4 C4 D4 E4 F4 E4 D4 C4 B3 G3 A3 B3 C4*2 C4*2 A3*1.5 B3*.5 A3 G3 A3 B3 C4*2 G3*1.5 A3*.5 G3 F3 E3*2 G3*2 A3*1.5 B3*.5 A3 G3 A3 B3 C4 A3 G3 C4 B3 D4 C4*2 C4*2', acc: 'C G C G C F G C F F C C F F G C' },
  mavi: { bpm: 104, bar: 4, swing: true, mel: ['a', 'b', 'a', 'z', 'f', 'f', 'a', 'z', 'g', 'f', 'b', 'z'].map(k => BLUE[k]).join(' '), acc: 'C C C C F F C C G F C C' },
  // Trompet turnesinin tören ve meydan ezgileri; "fanfar" bizim bestemizdir.
  fanfar: { bpm: 116, bar: 4, mel: `${FAN} G4 A4*.5 B4*.5 C5 G4 E4*2 D4*2 ${FAN} D5 C5*.5 B4*.5 A4 B4 C5*4 F4 A4 C5*2 E4 G4 C5*2 D4 F4 B4 A4 G4*4 ${FAN} D5 C5*.5 B4*.5 A4 B4 C5*4`, acc: 'C C C G C C G C F C G G C C G C' },
  torero: { bpm: 112, bar: 4, mel: 'G4 A4*.75 G4*.25 E4 E4 E4*.75 D4*.25 E4*.75 F4*.25 E4*2 F4 D4*.75 G4*.25 E4*2 C4 A3*.75 D4*.25 G3*2 G4 A4*.75 G4*.25 E4 E4 E4*.75 D4*.25 E4*.75 F4*.25 E4*2 F4 D4*.75 G4*.25 E4*2 D4 G4*.75 D4*.25 C4*2', acc: 'C C G G C C G C' },
  tell: { bpm: 132, bar: 4, mel: `${RIDE} G4*.5 G4*.5 C5 D5 E5 ${RIDE} E5*.5 E5*.5 D5 B4 G4 ${RIDE} G4*.5 G4*.5 C5 D5 E5 C5*.5 E5*.5 G5*2 F5*.5 E5*.5 D5 C5 E5 C5`, acc: 'C C C G C C C C' },
  cucaracha: { bpm: 126, bar: 4, mel: `R*2.5 ${ROACH} C5*1.5 E5 ${ROACH} C5*1.5 E5*2.5 C5 C5*.5 B4*.5 B4*.5 A4*.5 A4 G4*2.5 ${ROACH} B4*1.5 D5 ${ROACH} B4*1.5 D5*2.5 G5 A5*.5 G5*.5 F5*.5 E5*.5 D5 C5*4`, acc: '- C C C G G G G C' },
  bugi: { bpm: 132, bar: 4, swing: true, mel: [...'CCCCFFCCGFC'].map(k => e(RIFF[k])).join(' ') + ' C5*4', acc: 'C C C C F F C C G F C C' },
};
for (const s of Object.values(TOUR_SONGS)) { s.notes = parse(s.mel); s.end = s.notes.at(-1).at + s.notes.at(-1).d; s.acc = s.acc.split(' '); }
export const tourSong = id => TOUR_SONGS[id] || SONGS[id];
