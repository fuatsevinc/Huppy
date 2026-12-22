// Maskotun halleri. title: sayfada görünen ad.
const OPEN = [0, 0, 0, 0, 0], FIST = [1, 1, 1, 1, 1], POINT = [1, 0, 1, 1, 1], THUMB = [-.35, 1, 1, 1, 1], GRIP = [.7, .85, .85, .85, .85], PEACE = [1, 0, 0, 1, 1];
export const POSES = {
  merhaba: { title: 'Merhaba', yaw: -.1, roll: .06, hr: -.1, R: [-1.12, .3, .3], Rp: [0, 0, 1], Rc: OPEN, L: [.84, -.72, .25], face: 'sevinc' },
  dedektif: { title: 'Dedektif', yaw: .5, roll: -.06, hp: .08, hr: .05, R: [-1.06, -.5, .3], Rp: [.2, -.3, 1], Rc: [.1, .1, .2, .3, .3], L: [.72, -.42, .72], Lp: [-1, .1, .2], Lc: FIST, prop: ['buyutec'], face: 'mutlu' },
  isaret: { title: 'Bak, burada!', yaw: .3, hr: .08, R: [-.8, -.75, .3], L: [1.2, .12, .4], Lp: [-.2, -.6, 1], Lc: POINT, face: 'bak', look: [.6, .2] },
  sevinc: { title: 'Kazandık!', roll: -.05, hp: -.12, R: [-1.05, .4, .2], Rp: [.3, 0, 1], Rc: OPEN, L: [1.05, .4, .2], Lp: [-.3, 0, 1], Lc: OPEN, face: 'yildiz', swirl: 1.25 },
  tamam: { title: 'Harika!', yaw: -.2, hr: .1, R: [-.62, -.32, .85], Rp: [1, 0, .1], Rc: THUMB, L: [.86, -.7, .15], face: 'goz' },
  dusun: { title: 'Düşünüyor', yaw: .2, hr: -.14, hp: -.06, R: [-.3, -.12, .98], Rp: [.3, .3, -1], Rc: [.2, .1, 1, 1, 1], L: [.42, -.62, .62], Lp: [-.3, 1, 0], Lc: [.3, .4, .4, .4, .4], face: 'dusun', look: [.5, .7] },
  saskin: { title: 'Şaşkın', hp: -.08, R: [-.98, -.02, .5], Rp: [1, 0, .5], Rc: [0, .1, .1, .1, .1], L: [.98, -.02, .5], Lp: [-1, 0, .5], Lc: [0, .1, .1, .1, .1], face: 'saskin' },
  uyku: { title: 'Uykulu', roll: .16, hr: .2, hp: .16, R: [-.62, -.86, .3], L: [.62, -.86, .3], face: 'uyku', swirl: .55, lit: .45 },
  kalp: { title: 'Sizi seviyor', hr: .12, R: [-.3, -.36, .84], Rp: [1, -.2, .2], Rc: [.2, .3, .35, .4, .4], L: [.3, -.36, .84], Lp: [-1, -.2, .2], Lc: [.2, .3, .35, .4, .4], face: 'kalp' },
  kahraman: { title: 'Süper kahraman', yaw: .4, roll: -.22, pitch: .12, hr: .12, R: [-.72, -.72, .1], Rp: [0, 0, -1], Rc: FIST, L: [1.05, .42, .55], Lp: [0, 0, -1], Lc: FIST, prop: ['pelerin'], face: 'kararli' },
  kaleci: { title: 'Kaleci', hp: .05, R: [-1.05, -.02, .6], Rp: [.2, 0, 1], Rc: OPEN, L: [1.05, -.02, .6], Lp: [-.2, 0, 1], Lc: OPEN, prop: ['eldivenler', 'sapka'], face: 'kararli' },
  davulcu: { title: 'Davulcu', hr: .1, R: [-.85, -.22, .72], Rp: [.4, -1, 0], Rc: GRIP, L: [.85, -.5, .72], Lp: [-.4, -1, 0], Lc: GRIP, prop: ['kulaklik', 'bagetR', 'bagetL'], face: 'sevinc' },
  yazar: { title: 'Havada harf çiziyor', yaw: -.28, hr: -.06, R: [-1.0, .16, .62], Rp: [1, 0, -.2], Rc: GRIP, L: [.86, -.66, .2], prop: ['kalem'], face: 'gulumse', look: [-.8, .3] },
  oyuncu: { title: 'Kamerasız oynuyor', hp: .22, R: [-.6, -.5, .66], Rp: [1, 0, 0], Rc: [.4, .7, .7, .7, .7], L: [.6, -.5, .66], Lp: [-1, 0, 0], Lc: [.4, .7, .7, .7, .7], prop: ['tablet'], face: 'mutlu', look: [0, -.4] },
  dogumgunu: { title: 'Doğum günü', yaw: .1, hr: .08, R: [-.98, -.3, .5], Rp: [.8, 0, .6], Rc: FIST, L: [1.08, .28, .3], Lp: [0, 0, 1], Lc: OPEN, prop: ['parti', 'balon'], face: 'sevinc' },
  kis: { title: 'Kışlık', yaw: -.15, hr: -.08, R: [-.84, -.66, .3], L: [1.08, .22, .35], Lp: [0, 0, 1], Lc: PEACE, prop: ['bere', 'atki'], face: 'mutlu' },
  sampiyon: { title: 'Şampiyon', hp: -.05, R: [-.62, -.62, .3], Rp: [0, 0, -1], Rc: FIST, L: [.62, -.62, .3], Lp: [0, 0, -1], Lc: FIST, prop: ['tac'], face: 'goz' },
  uzgun: { title: 'Üzgün', hp: .2, hr: -.1, R: [-.66, -.84, .3], L: [.66, -.84, .3], face: 'uzgun', look: [0, -.5], swirl: .8 },
};
