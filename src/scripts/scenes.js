// Kart koordinatları 100 × 100. Tüm hareketler zamana bağlı, kamera ve ses kullanılmaz.
import { sprite } from '../engine/games.js';
import { drawBones } from '../engine/lens.js';
import { drawPerson, drawSkull, faceAt, readFace } from '../engine/face.js';
import { handAt } from '../engine/hand.js';
import { bodyAt } from '../engine/body.js';
import { drawKukla, drawLines } from '../engine/kukla.js';
import { croc } from '../engine/angle.js';
import { cart } from '../engine/graph.js';
import { seesaw } from '../engine/lever.js';
import { satellite, space } from '../engine/orbit.js';
import { beam, river } from '../engine/bridge.js';
import { magnetShape, steel } from '../engine/magnet.js';
import { elementTile } from '../engine/periodic.js';
import { drawMolecule } from '../engine/equation.js';
import { heater, jarShape, particle } from '../engine/matter.js';
import { bigHand, drawGerm } from '../engine/germs.js';
import { drawOrgan } from '../engine/organs.js';
import { drawCrate, drawWagon } from '../engine/syllables.js';
import { drawTale } from '../engine/tales.js';
import { BUGS, drawBug } from '../engine/typo.js';
import { drawHub, drawModule } from '../engine/station.js';
import { drawGate, drawThing } from '../engine/ages.js';
import { drawEye, drawWorld, sceneFor } from '../engine/eyes.js';
import { drawBoard, drawPiece } from '../engine/checkers.js';
import { drawMan } from '../engine/chess.js';
import { drawMarble } from '../engine/four.js';
import { drawVial } from '../engine/pour.js';
import { drawTile } from '../engine/sudoku.js';
import { drawBlock } from '../engine/blocks.js';
import { drawFloor } from '../engine/tower.js';
import { drawGift } from '../engine/cargo.js';
import { drawPlanet } from '../engine/merge.js';
import { drawCell, drawVine } from '../engine/vines.js';
import { drawBloom, drawHose, drawTap } from '../engine/hoses.js';
import { drawHog, drawNum, drawPile } from '../engine/hogs.js';
import { drawLantern, drawLetter } from '../engine/lantern.js';
import { drawPeg, drawYarn } from '../engine/yarn.js';
import { drawPanes, split } from '../engine/panes.js';
import { drawBoard as drawSow } from '../engine/sow.js';
import { drawBoard as drawWhirl } from '../engine/whirl.js';
import { drawStar as drawSewStar, drawStitch } from '../engine/stitch.js';
import { drawTile as drawBugTile } from '../engine/ladybug.js';
import { drawCookie } from '../engine/cookie.js';
import { drawEgg, drawChick } from '../engine/chick.js';
import { drawBridge, drawCount, drawPad } from '../engine/frogs.js';
import { drawFig } from '../engine/iq-cizim.js';
import { cut as cutPuzzle, drawJig, scene as meadow } from '../engine/jigsaw.js';
import { drawStone } from '../engine/tiles.js';
import { cardBack, cardFace } from '../engine/seasons.js';
import { drawPaper, drawSleeper } from '../engine/parade.js';
import { HULL, drawBoat } from '../engine/quay.js';
import { MIXES as NOOK, drawTile as nookTile, plate as nookPic } from '../engine/nook.js';
import { drawRing } from '../engine/lido.js';
import { drawPosy } from '../engine/posy.js';
import { PICS } from '../engine/posy-rules.js';
import { drawRill } from '../engine/rill.js';
import { skyBack, skyFace } from '../engine/cirrus.js';
import { PAINT as SKIFF, drawGleam, drawMist, drawSkiff } from '../engine/fog.js';
import { drawPlot, drawTwin } from '../engine/daynight.js';
import { drawScoop, drawWaffle, drawLove } from '../engine/gelato.js';
import { drawKettle } from '../engine/brew.js';
import { drawMini as drawHomer, TINTS as HOMERS } from '../engine/homeward.js';
import { drawDie, drawPawn, drawRoad } from '../engine/clover.js';
import { STONES } from '../engine/clover-rules.js';
import { drawLotus } from '../engine/lotus.js';
let puzzle3 = null;
import { drawTruck } from '../engine/depot.js';
import { MINIS, drawMini } from '../engine/snake.js';
import { drawCube } from '../engine/cubes.js';
import { BEASTS, drawBeast } from '../engine/crawl.js';
const eyeScenes = {};

export const scenes = {
  sax: ['#ad57ea','#311261','saksafon'],
  trumpet: ['#20d6da','#054574','trompet'],
  guitar: ['#ed5ca6','#571345','gitar'],
  violin: ['#476dff','#21094e','keman'],
  beat: ['#8244ee','#19063d','nota'],
  kick:   ['#1ea7ff','#132e9b','futbol maskot-cocuk'],
  keeper: ['#39d8fa','#224dcb','futbol maskot-cocuk'],
  dodge:  ['#ac66ff','#4223a0','engel maskot-cocuk'],
  fight:  ['#ff9550','#aa1651','hedef0 hedef1 maskot-cocuk'],
  pose:   ['#55cfff','#4f38b8','yildiz maskot-cocuk'],
  pop:    ['#8953ed','#311965','balon0 balon1 balon3 el'],
  aim:    ['#27b8e8','#0c4a8f','balon0 balon1 balon4'],
  catch:  ['#28e5bf','#006378','elma portakal erik el'],
  slice:  ['#ff895a','#c31666','karpuz ic-karpuz'],
  mole:   ['#a0e947','#087957','cukur kostebek altinkostebek'],
  ball:   ['#ffbf35','#ed5234','top el'],
  pong:   ['#4edaac','#1073a4','tenis'],
  drums:  ['#ff52bc','#471694','d-snare d-tom1 d-kick d-hat'],
  piano:  ['#9e7bff','#34297d',''],
  wave:   ['#1766ad','#19093c','el'],
  shapes: ['#3fe0c8','#0b7a72',''],
  foam:   ['#5fd3ff','#1b6fb0','kopuk yildiz elma'],
  slime:  ['#8a5cff','#2f1470',''],
  sling:  ['#ffa45c','#a8321a','topbot1 yildiz robot-sevinc'],
  brick:  ['#7a4df0','#1c1046',''],
  crawl: ['#2f7d5b','#14343a','uzun-yilan uzun-kertenkele'],
  sketch: ['#6a2bd0','#180833',''],
  squirrel: ['#e8832c','#5a2408','sincap'],
  fox: ['#2b3f7a','#0b1230','tilki'],
  rabbit: ['#8fd14a','#2f6b1c','h-tavsan'],
  hedgehog: ['#7a55b0','#2c1c4e','yaban-kirpi'],
  bear: ['#6fb7e8','#2c5f86','yaban-ayi'],
  flight: ['#8a7ea0','#8a6a26','kus-vadi kanat-duz kanat-ust kanat-alt'],
  wolf: ['#2f4c86','#0c1736','yaban-kurt'],
  cubes: ['#4f9fdc','#173a78','robot-tamam robot-sevinc'],
  harvest: ['#f0a63c','#7c3a1a','elma limon üzüm karpuz hasat robot-sevinc robot-merhaba'],
  four: ['#6fb6e8','#2f7a45','robot-sevinc robot-merhaba'],
  nosay: ['#ff7b6b','#7a1436','h-ari robot-merhaba robot-sevinc'],
  decoy: ['#2fb5a8','#1c2a6e','h-kedi h-kopek h-tavsan h-ayi robot-merhaba'],
  iq: ['#9a7bf0','#3a2a96','robot-dusun robot-sevinc'],
  panes: ['#8fd3ff','#2f5fae','robot-sevinc robot-merhaba'],
  globe: ['#1c3f9c','#070b24','robot-sevinc'],
  frogs: ['#5fd0c0','#0f7f78','h-kurbaga robot-sevinc'],
  chick: ['#a5df74','#b9741a','robot-dusun robot-sevinc'],
  cookie: ['#ffd9e6','#c2466f','robot-dusun robot-sevinc'],
  ladybug: ['#9be27a','#2f7f35','robot-dusun robot-sevinc'],
  stitch: ['#1b1658','#5a48b8','robot-merhaba robot-sevinc h-balik'],
  whirl: ['#a8dcff','#7a4a26','robot-merhaba robot-sevinc'],
  sow: ['#bfe58a','#8a5a2a','robot-merhaba robot-sevinc'],
  floe: ['#8fdcff','#1f74c4','ad-penguen h-penguen robot-merhaba'],
  catwalk: ['#8a2fb0','#b02f86','df-vitrin df-b-korsan df-b-buyucu df-b-dino df-k-tutu df-s-kelebek'],
  boing: ['#a8dcff','#d8454a','zz-kavanoz zz-top zz-cark zz-mini robot-sevinc'],
  homeward: ['#a5dcff','#2f8f4e','ev-kulube ev-yay ev-tahta'],
  brew: ['#ffc46b','#a8481c','kz-su kz-gunes kz-bulut kz-yagmur kz-gokkusagi kz-toprak kz-tohum y-filiz robot-sevinc'],
  gelato: ['#ffc3d2','#c2447a','robot-dusun robot-sevinc'],
  daynight: ['#ffb14a','#4a3fb5','robot-sevinc robot-dusun'],
  fog: ['#2b9fd0','#0f5f9c','robot-sevinc robot-dusun'],
  cirrus: ['#4aa3ea','#cdeaff','robot-sevinc robot-dusun'],
  clover: ['#7ccf4a','#dff5a8','robot-sevinc robot-merhaba'],
  rill: ['#7ccf4a','#dff5a8','robot-sevinc robot-merhaba'],
  posy: ['#7ccf4a','#dff5a8','robot-sevinc robot-merhaba'],
  lido: ['#18a4dc','#7ff0e4','robot-sevinc robot-merhaba'],
  nook: ['#e6b06a','#8c5327','robot-sevinc robot-merhaba'],
  quay: ['#7fdcf2','#0d5f9c','robot-sevinc robot-merhaba'],
  parade: ['#6f5fd0','#191245','robot-sevinc robot-merhaba'],
  seasons: ['#a5ecd8','#12604f','robot-sevinc robot-merhaba'],
  tiles: ['#cdbcff','#5a3fb8','robot-sevinc elma h-kedi roket'],
  jigsaw: ['#8fe0e6','#1f7f8e','robot-sevinc robot-merhaba'],
  yarn: ['#ffb7cf','#a03468','robot-sevinc robot-merhaba'],
  lantern: ['#5a6fd0','#141a52','robot-sevinc robot-merhaba'],
  hogs: ['#ffc27a','#b4602a','robot-sevinc robot-merhaba'],
  hoses: ['#8fd46a','#4f9f4a','robot-sevinc robot-merhaba'],
  vines: ['#6cc0f0','#8fd46a','robot-sevinc robot-merhaba'],
  pour: ['#58b4f2','#f3b6dc','robot-sevinc robot-merhaba'],
  sudoku: ['#7cc3d8','#2f7a45','elma limon uzum karpuz robot-sevinc robot-merhaba'],
  blocks: ['#8fd0f7','#5f9a4a','robot-sevinc robot-merhaba'],
  tower: ['#4f9fe6','#d5f0ff','robot-sevinc robot-merhaba'],
  cargo: ['#3f9be0','#d5f0ff','robot-sevinc robot-merhaba'],
  merge: ['#1b1f66','#5a3aa0','g-dunya g-neptun g-saturn g-venus g-mars robot-sevinc robot-merhaba'],
  deer: ['#f0b070','#7a4a24','yaban-geyik'],
  lion: ['#ffcf6b','#b06f1c','yaban-aslan'],
  elephant: ['#bfe3f2','#6f7f8c','yaban-fil'],
  kangaroo: ['#f6cf9a','#a8502a','yaban-kanguru'],
  penguin: ['#dff1fb','#2a6f9e','yaban-penguen'],
  turtle: ['#8fe0e6','#0f7f8f','yaban-kaplumbaga'],
  dolphin: ['#7fd3ee','#1f6fa3','yaban-yunus'],
  eagle: ['#ffd9a0','#7a4a1e','yaban-kartal'],
  owl: ['#8f93d8','#2c2f63','yaban-baykus'],
  duck: ['#9adfe0','#1f7a86','yaban-ordek'],
  cat: ['#ffd2a0','#b85a1c','yaban-kedi'],
  ant: ['#d9ec9a','#a63a1c','yaban-karinca'],
  bee: ['#ffe89a','#c98a08','yaban-ari'],
  octopus: ['#f2a58c','#7a2a3a','yaban-ahtapot'],
  snake: ['#2fa58c','#17456f','robot-tamam robot-sevinc'],
  pamper: ['#bfe6f2','#ff7fae','bebek-robota-bak robot-merhaba robot-sevinc'],
  bistro: ['#8fd05a','#e8542f','robotun-mutfagi robot-merhaba robot-sevinc'],
  cottage: ['#9fdcff','#6fae3a','robotun-evi robot-merhaba'],
  orchard: ['#8fd6ff','#6fae3a','robotun-bahcesi robot-merhaba'],
  hilltop: ['#ffc777','#5b9a3c','isik-tepesi robot-merhaba robot-sevinc'],
  caravan: ['#ffd08a','#4f9a4a','pil-kervani robot-merhaba robot-sevinc'],
  warden: ['#f7b98a','#4d8f45','vadi-bekcisi robot-merhaba'],
  glimmer: ['#232c66','#1f5a48','isik-dostlari robot-merhaba'],
  beacon: ['#1f9bd0','#1b5f9a','fener-adasi robot-merhaba robot-sevinc'],
  voxel: ['#4a9af0','#e2553f','blok-dunyasi robot-merhaba'],
  halo: ['#1f3a7a','#1d5a48','isik-cemberi robot-merhaba'],
  sprinkler: ['#35b8d8','#e6c07c','kule-bekcisi robot-merhaba pil'],
  bike: ['#8fa9b8','#3f7f4a','bisiklet pil'],
  shield: ['#6cc4f0','#5aa84a','bahce-kalkani robot-merhaba pil'],
  marble: ['#3a2f8f','#16808f','bilye-yolu robot-merhaba yildiz'],
  clump: ['#8fd36a','#2f9d6b','yapiskan-top robot-merhaba elma karpuz'],
  pinball: ['#5a2fc8','#1f4fb4','tilt-top robot-merhaba'],
  billiard: ['#6b3a28','#3a1d18','bilardo-top robot-merhaba'],
  mammoth: ['#8fc1ee','#3f74b8','mamut robot-merhaba'],
  twang: ['#ffb36a','#8a4526','parmak-yayi robot-merhaba'],
  hamlet: ['#c98a52','#7a4526','koy robot-merhaba'],
  archer: ['#7ec9ee','#4f9a3c','yay-hedef robot-merhaba'],
  angler: ['#1a7fb0','#0d2f5c','olta-balik robot-merhaba'],
  lander: ['#14132e','#5b6b8c','ay-modulu'],
  patrol: ['#1b1a3a','#e0702a','devriye-gemisi'],
  area: ['#f3ead6','#12a7b8','boya-robot'],
  dew: ['#3f9c2c','#2fae4a','damla-robot'],
  hole: ['#7cc65c','#6a3fd0','delik-robot'],
  escort: ['#8fd6ff','#e8324a','balonlu-robot'],
  park: ['#bfeaf7','#1b9fc0','sisme-parkur','robot-sevinc'],
  trial: ['#ffd9a0','#2a8f9c','dev-araba'],
  barrel: ['#7fc4a8','#2f6f4c','robot-sevinc'],
  dash: ['#7fd0f2','#17a5b8','hizli-teker'],
  soar: ['#8fd0f5','#69ad38','suzulen'],
  sled: ['#8fc0f0','#eef5ff','kizakci'],
  penalty: ['#8ccbe8','#42943a','penaltici robot-sevinc'],
  golf: ['#5fb04a','#3fae58','golfcu robot-sevinc'],
  hoops: ['#8ccbe8','#e07a3c','basketci robot-sevinc'],
  bowling: ['#3a2478','#1b1140','bovlingci'],
  leap: ['#e7a565','#b86f36','kutucu robot-sevinc'],
  rhythm: ['#5a2fb8','#1a1250','ritimci pil'],
  jetpack: ['#1f8fc4','#0b3d6b','roketli'],
  swing: ['#6fb4ee','#f0b27c','kanca'],
  meteor: ['#141238','#3a2f7a','uzay-gemisi'],
  climber: ['#8cc2ec','#d9ecfb','arazi-arabasi pil'],
  helix: ['#8cc2ec','#d9ecfb','sarmal robot-sevinc'],
  hopper: ['#4f8fe0','#bfe0fb','yayli robot-sevinc pil'],
  den: ['#3d4fa8','#1b2150','yastik robot-sevinc robot-merhaba'],
  surf: ['#2fb8d4','#0f7fa6','sorf-tahtasi pil'],
  racer: ['#6fa24c','#50535c','yaris-arabasi robot-sevinc pil'],
  strider: ['#6f9a4c','#4d5058','tabela yol-minibus yol-kamyonet robot-merhaba robot-sevinc pil'],
  hedge: ['#7fae55','#d9c59c','simsir robot-merhaba robot-sevinc pil'],
  isles: ['#4c93d9','#f6e3d2','ada robot-merhaba robot-sevinc pil'],
  copter: ['#3f86d6','#dcebfb','pervaneli pil dag-cam'],
  runner: ['#4f93e0','#cfe4fb','kosu-arka pil dag-kutuk dag-cam'],
  depot: ['#3a4a8c','#6d8fd0','ayi roket ordek robot-merhaba'],
  chess: ['#2a3f96','#0f8f98','robot-dusun'],
  checkers: ['#6b46d8','#148a9f','robot-dusun'],
  eyes: ['#8fd8ff','#6cc24a','h-kopek h-yilan h-salyangoz'],
  timetrip: ['#59bdf0','#e8a94f','zaman'],
  station: ['#2b2f86','#120c3c','robot-merhaba'],
  typo: ['#35bfa4','#1f5c96','buyutec'],
  story: ['#ff9f6b','#8a3fa8','robot-dusun'],
  syllables: ['#7cc8ff','#3f9a45','robot-tamam'],
  organs: ['#ff9ec0','#8a2f7d','robot-sevinc'],
  germs: ['#3fc6d6','#17588f','robot-merhaba'],
  matter: ['#6a5cf0','#241a63','robot-merhaba robot-sevinc'],
  equation: ['#ff7a55','#7a1f66','robot-dusun robot-sevinc'],
  periodic: ['#26a8b5','#123a6e','robot-dusun robot-sevinc'],
  magnet: ['#6b4bdc','#2a1f78','robot-sevinc yıldız'],
  bridge: ['#49aef0','#ffe3b0','robot-merhaba'],
  orbit: ['#1a1350','#4a2a8c','g-dunya robot-sevinc yıldız'],
  lever: ['#57b9f0','#9ad97a','robot-sevinc ayı'],
  graph: ['#7a63e8','#ff9fc0','robot-sevinc'],
  angles: ['#a8e4ff','#2c8a3c','h-balik'],
  statue: ['#a9dcff','#3c7fb8','robot-sevinc robot-merhaba nota heykel'],
  mask: ['#ffb3cf','#d6417f','robot-sevinc m-k-tavsan m-b-kedi m-parti m-k-fare m-b-ayi m-korsan m-k-kedi m-b-inek m-cicek'],
  facts: ['#7a5bd6','#2a1f66','ordek ayi roket g-saturn g-gunes h-penguen g-mars'],
  boxes: ['#8fdcf7','#4c9a3f','ordek ayi'],
  lamp: ['#2b2a72','#141040','h-tilki h-tavsan h-ayi'],
  dig: ['#e59a4e','#8a4d1e','k-trex d-trex'],
  sleuth: ['#8d63d8','#3b2f7a','s-tac'],
  lingo: ['#5fdccb','#2f6fe0','elma h-ari'],
  onset: ['#ffb27a','#e0526b','top h-kopek balon0'],
  weather: ['#7fb8f0','#2f62a8','robot-sevinc c-yagmurluk c-yagmur-sapkasi c-mont c-bere c-tisort c-gunes-gozlugu'],
  grow: ['#8fdcff','#4aa83e','y-aycekirdegi y-filiz y-aycicegi-fide y-aycicegi-tomurcuk y-aycicegi'],
  atlas: ['#5cc3f5','#1f6fc0','yerkure'],
  solar: ['#3a2390','#0c0d38','g-gunes g-dunya g-mars g-jupiter g-saturn'],
  chain: ['#7fd3ff','#2f8a3a','h-ot h-cekirge h-kurbaga h-yilan'],
  echo: ['#ee6fbd','#5a1d78','d-floor d-tom1 d-snare robot-merhaba'],
  split: ['#3fb49c','#0f4f48',''],
  acid: ['#5b93dc','#1d3f7c',''],
  atom: ['#5a40cc','#1a1050',''],
  gears: ['#17968a','#0a3f48',''],
  prism: ['#4a38a8','#120c33',''],
  tug: ['#4fbdf2','#1c7a3a','ordek robot-merhaba'],
  treasure: ['#18a7d8','#0b5c96','s-sandik'],
  cashier: ['#0ea39b','#075e63','h-ayi roket'],
  route: ['#6a4fd8','#2a1b6b','robot-merhaba yildiz'],
  puppet: ['#ffcf7a','#a34f1e','havuc'],
  compass: ['#37b3ea','#0d5f9a','tekne ordek'],
  maze: ['#3d4fae','#1b2a63','ordek'],
  shade: ['#8a5fc4','#4a3a9c','ordek'],
  sea: ['#38c6f0','#0c4bb0','s-sandik h-balik b-mavi'],
  words: ['#a77bff','#5b2bc4','ordek robot-merhaba'],
  recycle: ['#ffd04a','#1f8a4c','a-gazete a-kavanoz robot-merhaba'],
  homes:  ['#8fdcff','#2f8a35','h-kopek h-ari robot-merhaba'],
  molecule: ['#4fe0d8','#0a5a70','robot-merhaba robot-sevinc'],
  float:  ['#b88aff','#0f62c0','robot-merhaba robot-sevinc ordek tas'],
  train:  ['#7fd8ff','#14603a','robot-merhaba robot-sevinc'],
  xray:   ['#3aa0e0','#141c5c',''],
  hours:  ['#35c9d8','#0a4a66','robot-dusun robot-sevinc'],
  pizza:  ['#ff7a5c','#8f1d10','robot-dusun robot-sevinc'],
  scale:  ['#ffb347','#9a4a08','robot-dusun robot-sevinc ordek'],
  beam:   ['#2f86e0','#0d2258','robot-tamam robot-sevinc ordek yildiz'],
  differ: ['#35c3cf','#0a5561','robot-dusun robot-sevinc ordek yildiz elma ayi'],
  circuit:['#4f95ff','#17357f','robot-dusun robot-sevinc'],
  count:  ['#2fd6a2','#0a6b50','ordek robot-sevinc robot-dusun'],
  rooms:  ['#8d78ff','#35208f','robot-merhaba robot-sevinc robot-tamam'],
  color:  ['#ff86c0','#8f1d5c',''],
  hockey: ['#4db4ff','#0b4f94',''],
  row:    ['#ff8a66','#a8321a','ordek ayi'],
  pairs:  ['#8f6bff','#3d1fa8','ayi ordek yildiz'],
  seek:   ['#ffd9a8','#c98652','ayi ordek araba'],
  trace:  ['#2dd4bf','#0b5d57','yildiz'],
  quiz:   ['#ffa14a','#b83a12','sayi balon0 balon2'],
  simon:  ['#2c6a86','#0b2436',''],
  rps:    ['#45d0ff','#2852b6','tas kagit makas'],
  free:   ['#704ced','#241154','']
};
const tau = Math.PI * 2;
const {sin, cos, max, min, abs} = Math;
const jump = t => 4*t*(1-t);

let paneCard, earthPic;
export function paint(ctx, id, time, target) {
  const phase = time / 1.65, t = phase % 1, a = tau*t;
  const beat = cos(a), swing = sin(a), lift = jump(t);
  const x = ctx;
  const line = (c,w,...p) => {
    x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2) x.lineTo(p[i],p[i+1]);
    x.stroke();
  };
  const oval = (c,u,v,r,h=r) => {
    x.fillStyle=c; x.beginPath(); x.ellipse(u,v,r,h,0,0,tau); x.fill();
  };
  const box = (c,u,v,w,h,r=2) => {
    x.fillStyle=c; x.beginPath(); x.roundRect(u,v,w,h,r); x.fill();
  };
  const draw = (key,u,v,size,rot=0) => {
    x.save(); x.translate(u,v); x.rotate(rot);
    x.drawImage(sprite(key),-size/2,-size/2,size,size); x.restore();
  };
  const spark = (u,v,r) => {
    if(r<1) return;
    for(let k=0;k<8;k++) {
      const b=k*tau/8+.2;
      line(k%2?'#ffeb59':'white',1.8,u+r*cos(b),v+r*sin(b),u+1.4*r*cos(b),v+1.4*r*sin(b));
    }
  };
  const note = (u,v,c) => {
    oval(c,u,v,3.8,2.7); line(c,2,u+3,v,u+3,v-11,u+8,v-10);
  };
  // Maskot, oyundaki gibi eklemlerinden hareket eder; takip çizgileri üstünde görünür. u, v: kalçanın yeri, S: boyu.
  const bot = (u,v,S,q,look={},fix) => {
    const p=bodyAt(q,u,v,S); fix?.(p);
    drawKukla(x,p,S,look); drawLines(x,p,S,look);
  };
  x.lineCap=x.lineJoin='round';
  const [light,dark]=scenes[id];
  const bg=x.createRadialGradient(44,34,3,50,45,79);
  bg.addColorStop(0,light); bg.addColorStop(1,dark);
  x.fillStyle=bg; x.fillRect(0,0,100,100);
  for(let i=0;i<12;i++) oval('#ffffff26',(i*43+7)%100,(i*67+11)%94,1+i%3);
  const aim=target ? target.x : 50+28*swing;
  if(id==='kick'||id==='keeper') {
    box('#149754',0,62,100,38,0);
    for(let i=-1;i<3;i++) line('#ffffff26',10,10+i*28,62,-8+i*38,100);
    line('#ffffffaa',1,0,77,100,77);
  }
  switch(id) {
    case 'sax':
    case 'trumpet':
    case 'guitar':
    case 'violin': {
      const wind = id==='sax'||id==='trumpet';
      const brass = id==='trumpet';
      const tilt = id==='guitar' ? .85 : id==='violin' ? .38 : -.16;
      const keys = brass ? 3 : 6;
      // The overlays share the instrument's local coordinate system.
      x.save();
      x.translate(48,47+2*beat);
      x.rotate(tilt+.07*swing);
      draw(scenes[id][2],0,0,105);
      if(wind){
        const index=Math.min(keys-1, Math.floor((target?target.x/100:t)*keys));
        const u=brass?-13+index*8:-1;
        const v=brass?-16:-20+index*8.6;
        oval('#fffa92',u,v,3.8);
        oval('#fff',u-.5,v-.6,2);
      }else if(id==='violin'){
        const u=12*swing;
        line('#6c2919',2.4,-32+u,13,31+u,3);
        line('#ffefce',1.3,-32+u,15,31+u,5);
      }else{
        const strum=target?(target.x-50)*.4:10*sin(3*a);
        for(let i=-1;i<=1;i++) line('#fff8d5',.55,i*2,-24,i*2+.8*sin(7*a),27);
        oval('#2cf8f5',strum,14,4,3);
      }
      x.restore();
      for(let j=0;j<3;j++){
        const f=(t+j/3)%1;
        x.globalAlpha=sin(f*Math.PI);
        note(j===1?10+3*swing:79+6*sin(6*f),68-60*f,j===1?'white':'#ffed68');
      }
      x.globalAlpha=1;
      break;
    }
    case 'beat': {
      const colors=['#fa5bb4','#54fff2','#98fa54','#ffc655'];
      colors.forEach((color,j)=>{
        const u=17+22*j, f=(t*2+j*.25)%1;
        line('#ffffff49',1,u,6,u,78);
        box(color,u-9,73,18,5);
        draw('nota',u,6+64*f,20+6*f,.15*swing);
        if(f>.82) spark(u,70,7*(f-.82)/.18);
      });
      break;
    }
    case 'kick': {
      oval('#13326d55',36,84,21,3);
      bot(33,46,64,{ar:40,fr:60,al:40,fl:60,tr:58*max(0,beat),sr:8-20*max(0,beat)},{face:lift<.3?'sevinc':'bak'});
      draw('futbol',62+9*sin(a/2),52-33*lift,31,phase*tau);
      spark(62,63,10*max(0,1-lift*5));
      break;
    }
    case 'keeper': {
      for(let j=10;j<95;j+=8) line('#ffffff55',.7,j,16,j,68);
      for(let j=17;j<69;j+=8) line('#ffffff55',.7,9,j,91,j);
      line('white',3,8,68,8,15,92,15,92,68);
      const u=target?aim:50+37*sin(phase*Math.PI),v=9+25*lift;
      // Kaleci topun geldiği yana uzanır.
      const r=max(-1,min(1,(u-50)/37)), cx=50+11*r, up=max(0,sin(t*Math.PI)), arm=d=>{
        const g=Math.atan2((u-cx)*d-7,v-33.5)*180/Math.PI, k=d*r>0?up:0, h=35+15*up; return h+(g-h)*k;
      };
      bot(cx,54,62,{ar:arm(1),fr:arm(1),al:arm(-1),fl:arm(-1),tr:8,tl:8},{hands:'eldiven',tilt:.12*r,face:abs(t-.5)<.15?'sevinc':'bak'});
      draw('futbol',u,v,9+12*lift,phase*5);
      spark(u,v,18*max(0,1-abs(t-.5)*12));
      break;
    }
    case 'dodge': {
      line('#c5a6ff',3,0,81,100,81);
      const low=Math.floor(phase)%2===0;
      const move=max(0,1-abs(t-.5)*3);
      oval('#27115255',49,79,16,3);
      // Alçak engelde zıplar, yüksek engelde dizlerini kırıp eğilir.
      const d=low?0:move, z=low?16*move:0, h=60*(.27*cos(.95*d)+.28*cos(.95*d));
      bot(48,79-h-z,60,low?{ar:20+85*move,fr:20+105*move,al:20+85*move,fl:20+105*move,tr:14*move,sr:-8*move,tl:14*move,sl:-8*move}:{ar:20,fr:16,al:20,fl:16,tr:4+50*d,sr:2-50*d,tl:4+50*d,sl:2-50*d});
      draw('engel',123-146*t,low?71:30,34);
      break;
    }
    case 'fight': {
      const punch=max(0,beat)**4;
      draw('hedef1',84,76+3*swing,24,.2+swing*.1);
      draw('hedef0',72+4*punch,35,38+6*punch);
      spark(57,35,18*punch);
      bot(27,56,66,{ar:55+38*punch,fr:110-18*punch,al:35,fl:120,tr:10,tl:14},{hands:'yumruk',face:punch>.4?'sevinc':'bak'});
      break;
    }
    case 'pose':
      line('#b3ffff',2,10,28,10,12,26,12);
      line('#b3ffff',2,74,12,90,12,90,28);
      bot(50,49,66,{ar:90+55*swing,fr:90+80*swing,al:90+55*swing,fl:90+80*swing,tr:14+10*swing,sr:14+10*swing,tl:14+10*swing,sl:14+10*swing},{face:swing>.4?'sevinc':'bak'});
      draw('yildiz',20,82+2*beat,13,swing); draw('yildiz',82,82-2*beat,13,-swing);
      break;
    case 'pop':
      for(let j=0;j<3;j++) draw(['balon0','balon1','balon3'][j],22+28*j,80-65*((t+j/3)%1),34);
      draw('el',aim,58+9*beat,46,swing*.3);
      break;
    case 'aim': {
      // Alttan çıkan kırmızı balon iki eşine değince üçü birden patlar.
      const hit = t>.55, q = Math.min(1,t/.55);
      for(let i=0;i<4;i++) draw(['balon1','balon4','balon4','balon1'][i],14+24*i,16,25);
      if(!hit) { draw('balon0',38,37,25); draw('balon0',62,37,25); } else { spark(38,37,(t-.55)*30); spark(62,37,(t-.55)*30); spark(50,56,(t-.55)*30); }
      draw('balon1',14,37,25); draw('balon4',86,37,25);
      for(let i=0;i<4;i++) if(!hit) oval('#ffffffb0',50,82-7*i,1.3);
      if(!hit) draw('balon0',50,94-38*q,25); else draw('balon1',50,94+30*(1-Math.min(1,(t-.55)*4)),25);
      break;
    }
    case 'catch': {
      const u=target?aim:50+24*sin(phase*Math.PI);
      const fruit=['elma','portakal','erik'][Math.floor(phase)%3];
      draw('el',u,67,48,1.25);
      draw(fruit,u,13+35*Math.min(1,t*1.6)**2,38,.3*swing);
      spark(u,50,16*max(0,1-abs(t-.65)*8));
      break;
    }
    case 'slice': {
      const v=72-35*lift;
      if(t<.46) draw('karpuz',50,v,53,phase*4);
      else {
        const d=(t-.46)*2;
        for(const side of [-1,1]) {
          x.save(); x.translate(50+side*d*30,v); x.rotate(side*d);
          x.beginPath(); x.rect(side<0?-30:0,-30,30,60); x.clip();
          draw('ic-karpuz',0,0,55); x.restore();
          for(let j=0;j<5;j++) oval('#ffb3af',50+side*d*(21+6*j),v-d*j*14,1.8);
        }
      }
      if(t>.36&&t<.62) line('white',3,16,78,50,38,86,8);
      break;
    }
    case 'mole':
      for(const [j,u,v] of [[0,50,44],[1,24,76],[2,76,76]]) {
        const h=max(0,sin((phase*.65+j/3)*tau));
        draw('cukur',u,v,46);
        x.save(); x.beginPath(); x.rect(0,0,100,v+2); x.clip();
        draw(j?'kostebek':'altinkostebek',u,v+20-36*h,42); x.restore();
      }
      break;
    case 'ball': {
      const u=target?aim:50+19*swing;
      draw('el',u,78+4*beat,47,.15*swing);
      draw('top',u,46-27*lift,38,-tau*phase);
      spark(u,61,9*max(0,1-5*lift));
      break;
    }
    case 'pong': {
      line('#ffffff88',1,0,44,100,44);
      const u=target?aim:50-28*cos(phase*Math.PI);
      box('#191440',u-17,69,34,10,5); box('#ff467b',u-17,66,34,9,5);
      draw('tenis',u,55-36*lift,25,phase*5);
      break;
    }
    case 'drums':
      draw('d-hat',76,26+beat*2,44,.12*beat);
      draw('d-snare',24,49,43); draw('d-tom1',78,55,42);
      draw('d-kick',50,64,43);
      for(const side of [-1,1]){
        const v=27+13*side*beat;
        line('#663630',4,50+side*7,8,50+side*25,v);
        line('#ffe192',2.4,50+side*7,7,50+side*25,v-1);
        spark(50+side*25,43,max(0,side*beat)**6*10);
      }
      note(12,21+4*swing,'#fff275');
      break;
    case 'piano': {
      const active=target?Math.min(6,Math.floor(aim*7/100)):Math.floor(3.49+3.49*swing);
      box('#211749',5,31,90,42,5);
      for(let i=0;i<7;i++) {
        const u=9+12*i, down=i===active;
        box(down?'#46fce2':'#eeeaff',u,34+(down?4:0),10.8,33,2);
        if(down) note(u+3,22+4*beat,'#fff077');
      }
      for(const i of [1,2,4,5,6]) box('#271643',5+12*i,32,6,22);
      break;
    }
    case 'wave':
      for(let i=0;i<4;i++) {
        x.beginPath(); x.strokeStyle=['#a866ff','#ff7374','#ffd64a','#47fff1'][i]; x.lineWidth=2.5;
        for(let j=0;j<=100;j+=2) x.lineTo(j,40+sin(j*.14-a*2+i)*sin(j*Math.PI/100)*(target?30-target.y*.2:17+7*beat));
        x.stroke();
      }
      draw('el',aim,66+8*beat,37,swing*.4);
      break;
    case 'foam':
      for(let j=0;j<4;j++) {
        const f=(t+j/4)%1, u=[24,74,50,84][j]+3*sin(tau*(f+j/4)), v=88-70*f, r=[27,24,31,17][j];
        if(j===2 && f>.55) { draw('yildiz',u,v-(f-.55)*20,20,swing*.3); spark(u,v,(f-.55)*26); }
        else draw('kopuk',u,v,r);
      }
      break;
    case 'shapes': {
      // Daire yavaşça kendi yuvasına oturur, sonra kare.
      const form=(k,u,v,r,c,hole)=>{ x.beginPath(); k?x.roundRect(u-r*.86,v-r*.86,r*1.72,r*1.72,r*.16):x.arc(u,v,r,0,tau); x.fillStyle=c; x.fill(); x.lineWidth=hole?2.4:1.4; x.strokeStyle=hole?'white':'#ffffff99'; x.stroke(); };
      const f=k=>{ const q=Math.max(0,Math.min(1,(t-.08-k*.36)/.26)); return q*q*(3-2*q); }, out=t>.93?(1-t)/.07:1;
      for(let k=0;k<2;k++) form(k,k?72:28,30,17,'#0a4f57',true);
      x.save(); x.globalAlpha*=out; for(let k=0;k<2;k++) { const q=f(k); form(k,k?72-44*(1-q):28+44*(1-q),30+44*(1-q),16,k?'#ff7a14':'#1fd6cf'); if(q===1&&t<.62+k*.3) spark(k?72:28,30,14+20*Math.max(0,t-.34-k*.36)); } x.restore();
      break; }
    case 'slime': {
      // İki uçtan çekilen yeşil slime: ortası incelir, bir damla süzülür.
      const p=.5-.5*cos(a), w=22+12*p, thin=13-9*p, y=44+3*sin(a), l=50-w, r=50+w, g=x.createLinearGradient(0,y-18,0,y+20);
      g.addColorStop(0,'#8dff5c'); g.addColorStop(.5,'#3fd52a'); g.addColorStop(1,'#1f9a1a');
      const drop=(t*1.5)%1, dv=y+thin*.6+5+40*drop*drop;
      x.fillStyle=g; x.beginPath(); x.moveTo(l,y-14);
      x.bezierCurveTo(l+15,y-14,50-8,y-thin,50,y-thin); x.bezierCurveTo(50+8,y-thin,r-15,y-14,r,y-14);
      x.arc(r,y,14,-tau/4,tau/4); x.bezierCurveTo(r-15,y+14,50+8,y+thin,50,y+thin); x.bezierCurveTo(50-8,y+thin,l+15,y+14,l,y+14);
      x.arc(l,y,14,tau/4,-tau/4); x.closePath(); x.fill(); oval('#3fd52a',50,dv,3.2,4.4);
      oval('#ffffffcc',l-4,y-7,4.5,2.4); oval('#ffffffcc',r-4,y-7,4.5,2.4); oval('#ffffff80',50,y-thin*.45,6,1.4);
      break;
    }
    case 'sling': {
      // Robot geri çekilir, uçar, kuleyi devirir, yıldız yükselir.
      const p=t<.3?Math.max(0,(t-.06)/.24):0, e=p*p*(3-2*p), f=Math.max(0,Math.min(1,(t-.3)/.2)), hit=Math.max(0,Math.min(1,(t-.5)/.22)), h=hit*hit, gy=62, X=24, Y=34, bx=t<.3?X-15*e:X+44*f, by=t<.3?Y+9*e:Y-20*sin(f*tau/2)*.8+10*f, fall=t>=.5;
      box('#7a2412',-2,gy,106,42,0); box('#ffcf9a',-2,gy,106,1.6,0);
      const post=(u,c,a)=>{ x.save(); x.translate(u,gy); x.rotate(a); box('#1c1430',-3.4,-22,6.8,22,1.4); box(c,-2.4,-21,4.8,20,1); x.restore(); };
      post(70,'#2f86ff',h*1.45); post(87,'#2bbf62',h*1.4); x.save(); x.translate(78.5+h*12,gy-24.6+h*21); x.rotate(h*.5); box('#1c1430',-15,-3,30,6,1.4); box('#ffc21f',-14,-2,28,4,1); x.restore();
      const up=Math.max(0,(t-.56)/.3), su=78.5, sv=fall?gy-6-up*44:gy-6; if(up<1.4){ x.globalAlpha=Math.max(0,Math.min(1,(1.4-up)*3)); draw('yildiz',su,sv,12+Math.min(1,up)*6); if(up<=0){ oval('#9fe9ff60',su,sv,6.2); } x.globalAlpha=1; }
      line('#1c1430',5.4,X,gy,X,46); line('#1c1430',5,X,47,X+7,32); line('#ffb52e',3.4,X,gy,X,46); line('#e09a1b',3,X,47,X+7,32);
      const hold=t<.3; line('#c41f3c',2,X+7,33,hold?bx:X,hold?by:Y); if(hold||f<1) draw('topbot1',bx,by,15,f*2); else if(t<.62) draw('topbot1',bx+(t-.5)*60,by+(gy-7-by)*Math.min(1,(t-.5)*9),15,2+(t-.5)*20); line('#ff3d5a',2,X-7,33,hold?bx:X,hold?by:Y); line('#1c1430',5,X,47,X-7,32); line('#ffb52e',3,X,47,X-7,32);
      if(t>.7){ const k=Math.min(1,(t-.7)*7); draw('robot-sevinc',50,30-Math.abs(sin(t*40))*2,34*k); }
      break;
    }
    case 'crawl': {
      // Yılan gerilir, üstünden geçen parmakla titrer; altındaki kertenkele sırasını bekler.
      const t=time%4, wide=Math.min(1,t/.8), hit=t<1.4?9:t-1.4, hit2=t<2.5?9:t-2.5, B=id=>BEASTS.find(b=>b.id===id), img=n=>sprite('uzun-'+n), amp=h=>h>1.4?0:3*Math.exp(-h*3);
      drawBeast(x,img('kertenkele'),B('kertenkele'),{x:8,y:66},{x:92,y:58},6.4,{clock:time,amp:amp(hit2),age:hit2,sing:hit2<.6,step:time*4});
      drawBeast(x,img('yilan'),B('yilan'),{x:50-42*wide,y:34},{x:50+42*wide,y:24},6.4,{clock:time,amp:amp(hit),age:hit,sing:hit<.6});
      if(hit<1.2) note(52+hit*8,16-hit*12,'#ffeb59'); if(hit2<1.2) note(48-hit2*8,48-hit2*14,'#7dff9b'); break;
    }
    case 'sketch': {
      // Yeşil çizgi çizilir, pembe ışık üstünden geçer; değdiği yer parlar.
      const at=u=>46+sin(u*.115)*17-u*.05, now=phase%2, grow=now<1?Math.min(1,now*1.15):1, X=now<1?-9:8+84*(now-1), end=12+74*grow;
      const run=(c,w,p,q,d=0)=>{ if(q<=p) return; x.strokeStyle=c; x.lineWidth=w; x.lineJoin='round'; x.beginPath(); for(let u=p;u<q;u+=1.5) x.lineTo(u,at(u)+d); x.lineTo(q,at(q)+d); x.stroke(); };
      for(let i=1;i<5;i++) line('#ffffff22',.6,0,i*20,100,i*20); run('#a6ff2a40',12,12,end); run('#3f6410',7,12,end); run('#a9f51c',4.6,12,end,1); run('#f4ffd8',1.2,12,end,-1.4);
      if(X>0){ run('#ffd9fb',4,max(12,X-11),Math.min(86,X)); line('#ff2fe650',4,X,0,X,100); line('#ff4fe9',1.3,X,0,X,100); if(X>12&&X<86){ oval('#ff18e060',X,at(X),10); oval('#ff18e0',X,at(X),6.5); oval('#fff',X,at(X),2.2); note(X+5,at(X)-13-3*beat,'#ffeb59'); } }
      else { oval('#c8ff3c',end,at(end),3.4); oval('#fff',end,at(end),1.4); }
      break;
    }
    case 'squirrel': {
      // Sincap güneşli ormanda yolda zıplar, fındıklar üstüne gelir.
      const g=x.createRadialGradient(50,22,2,50,22,60); g.addColorStop(0,'#fff0b0'); g.addColorStop(.35,'#ffb64a'); g.addColorStop(1,'#c4520f'); x.fillStyle=g; x.fillRect(0,0,100,62); x.fillStyle='#6b2c0b'; x.beginPath(); x.moveTo(0,62); x.lineTo(0,42); x.quadraticCurveTo(50,30,100,42); x.lineTo(100,62); x.fill();
      for(let i=0;i<6;i++) { const u=(time*.22+i/6)%1, s=i%2?1:-1, k=u*u; x.globalAlpha=Math.min(1,u*5); x.fillStyle='#43200c'; x.fillRect(50+s*(6+k*62)-(1+k*7),-4,2+k*14,40+k*24); x.fillStyle='#f0871c'; x.beginPath(); x.arc(50+s*(7+k*66),4+k*4,5+k*16,0,7); x.fill(); } x.globalAlpha=1;
      for(let i=0;i<3;i++) { const u=(time*.4+i/3)%1, k=u*u; x.fillStyle='#8a4410'; x.beginPath(); x.ellipse(50+[-1,0,1][i]*k*26,36+k*18,1+k*4,1.2+k*4.6,.4,0,7); x.fill(); } const hop=Math.abs(Math.sin(time*4)); draw('sincap',50+Math.sin(time*1.3)*12,46-hop*7,32,Math.sin(time*4)*.06); break;
    }
    case 'fox': {
      // Tilki ay ışığında koşar, ağaçlar yanından geçer, ateş böcekleri yanıp söner.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#0b1434'); g.addColorStop(.7,'#35538f'); g.addColorStop(1,'#5f82b8'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#dfe9ff30',74,14,13); oval('#f3f6ff',74,14,8); oval('#cfd9ee',71.5,12.5,1.8); oval('#d6dff2',77,17,1.3); x.fillStyle='#14251f'; x.beginPath(); x.moveTo(0,62); x.lineTo(0,42); x.quadraticCurveTo(50,30,100,42); x.lineTo(100,62); x.fill();
      for(let i=0;i<6;i++) { const u=(time*.22+i/6)%1, s=i%2?1:-1, k=u*u; x.globalAlpha=Math.min(1,u*5); x.fillStyle='#0a1220'; x.fillRect(50+s*(6+k*62)-(1+k*7),-4,2+k*14,40+k*24); x.fillStyle='#16382f'; x.beginPath(); x.arc(50+s*(7+k*66),2+k*4,5+k*16,0,7); x.fill(); } x.globalAlpha=1;
      const hop=Math.abs(Math.sin(time*4)); draw('tilki',50+Math.sin(time*1.3)*12,45-hop*7,33,Math.sin(time*4)*.06); for(let i=0;i<9;i++) { const b=.5+.5*Math.sin(time*2.4+i*2.1), X=(i*23+time*3)%104-2, Y=22+(i*17)%34+Math.sin(time+i)*2; oval(`rgba(255,236,120,${(b*.3).toFixed(2)})`,X,Y,2.6); oval(`rgba(255,246,170,${b.toFixed(2)})`,X,Y,.8); } break;
    }
    case 'rabbit': {
      // Tavşan çiçekli çayırda zıplar, otlar yanından geçer, yoncalar üstüne gelir.
      const g=x.createLinearGradient(0,0,0,40); g.addColorStop(0,'#7cc7f2'); g.addColorStop(1,'#ffe9b8'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#fff3b080',76,13,11); oval('#fff6cf',76,13,6); x.fillStyle='#5f9f35'; x.beginPath(); x.moveTo(0,62); x.lineTo(0,34); x.quadraticCurveTo(25,25,52,33); x.quadraticCurveTo(78,26,100,34); x.lineTo(100,62); x.fill(); x.fillStyle='#8a6a3c'; x.beginPath(); x.moveTo(48,33); x.lineTo(52,33); x.lineTo(76,62); x.lineTo(24,62); x.fill();
      for(let i=0;i<14;i++) { const u=(time*.25+i/14)%1, s=i%2?1:-1, k=u*u, X=50+s*(5+(i%5)*3+k*(48+(i%5)*9)), Y=34+k*26, r=.6+k*4; x.globalAlpha=Math.min(1,u*5); line('#3c7a22',r*.35,X,Y+r*2,X,Y); for(let j=0;j<5;j++) oval(i%3?'#fff':'#f0432e',X+Math.cos(j*1.257)*r*.6,Y+Math.sin(j*1.257)*r*.6,r*.45); oval('#ffc93a',X,Y,r*.4); } x.globalAlpha=1;
      const hop=Math.abs(Math.sin(time*4)); draw('h-tavsan',50+Math.sin(time*1.3)*12,45-hop*9,32,Math.sin(time*4)*.06); break;
    }
    case 'kangaroo': {
      // Genç kanguru derede taştan taşa sıçrar, her konuşta su halkalanır.
      const g=x.createLinearGradient(0,0,0,40); g.addColorStop(0,'#f7a65a'); g.addColorStop(1,'#fde3b4'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#fff2c8',20,13,7); x.fillStyle='#b4552c'; x.beginPath(); x.moveTo(0,40); x.lineTo(22,30); x.lineTo(48,30); x.lineTo(60,39); x.lineTo(100,34); x.lineTo(100,62); x.lineTo(0,62); x.fill();
      x.fillStyle='#4f9fc4'; x.fillRect(0,46,100,16); const u=(time*.9)%1, go=((time*.9|0)+u)*34; for(let i=-1;i<4;i++) { const px=50+i*34-u*34+17; oval('#3f86aa',px,55.5,12,3); oval('#8d6a55',px,54,9,3.2); oval('#a98571',px,53,7.5,2); }
      const h=Math.sin(((u+.5)%1)*Math.PI), k=(u+.5)%1; if(k<.3) { x.globalAlpha=1-k/.3; x.strokeStyle='#dff4ff'; x.lineWidth=1; x.beginPath(); x.ellipse(50,56,9+k*30,2.5+k*8,0,0,6.283); x.stroke(); x.globalAlpha=1; } draw('yaban-kanguru',50,34-h*13,38,(h-.5)*.12); break;
    }
    case 'turtle': {
      // Deniz kaplumbağası mercanların üstünde yüzer, hava kabarcıkları yükselir.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#5fd8df'); g.addColorStop(.6,'#12839b'); g.addColorStop(1,'#0a5570'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#ffffff55',50,0,26,10); oval('#d9c39a',50,66,70,13); for(const [X,c,h] of [[10,'#ef5a3c',13],[22,'#b04bb0',9],[80,'#f2a52e',11],[92,'#ef5a3c',15]]) for(let i=-2;i<3;i++) line(c,2.2,X,57,X+i*2.6,57-h+Math.abs(i)*1.6+Math.sin(time*2+i+X)*.6);
      for(let i=0;i<9;i++) { const v=(time*.22+i/9)%1; x.globalAlpha=.7*(1-v); oval('#e6fcff',12+i*9.5+Math.sin(time*2+i)*2,58-v*56,1+i%3*.6,1+i%3*.6); } x.globalAlpha=1; draw('yaban-kaplumbaga',50+Math.sin(time*.9)*9,30+Math.sin(time*1.7)*5,27,Math.cos(time*.9)*.14); break;
    }
    case 'eagle': {
      // Kartal karlı dağların önünde süzülür, bir bulut halkası ona doğru büyür.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#6fb2e8'); g.addColorStop(.7,'#ffe0b8'); g.addColorStop(1,'#ffd09a'); x.fillStyle=g; x.fillRect(0,0,100,62); for(const [X,h,w,c] of [[20,34,30,'#8aa0c4'],[74,38,34,'#7c93ba'],[48,25,30,'#94a9ca']]) { x.fillStyle=c; x.beginPath(); x.moveTo(X-w,62); x.lineTo(X,62-h); x.lineTo(X+w,62); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.moveTo(X-w*.26,62-h*.74); x.lineTo(X,62-h); x.lineTo(X+w*.26,62-h*.74); x.lineTo(X+w*.08,62-h*.8); x.lineTo(X-w*.06,62-h*.7); x.fill(); } oval('#4f7d4a',50,68,74,13);
      const v=(time*.3)%1, r=4+v*22; x.globalAlpha=Math.sin(v*3.14)*.85; for(let i=0;i<14;i++) { const a=i/14*6.283; oval('#ffffff',50+Math.cos(a)*r,27+Math.sin(a)*r*.9,1.5+v*2.4,1.4+v*2.2); } x.globalAlpha=1; draw('yaban-kartal',50+Math.sin(time*.8)*6,31+Math.sin(time*1.6)*3,27,Math.sin(time*.8)*.14); break;
    }
    case 'duck': {
      // Ördek yavrusu gölde sallanarak yüzer, arkasında halkalar açılır, sazlar eğilir.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#ffd6a8'); g.addColorStop(.42,'#ffeccc'); g.addColorStop(.43,'#58b7c4'); g.addColorStop(1,'#12677a'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#fff4cf',76,17,7,7); for(let i=0;i<9;i++) { x.globalAlpha=.35; oval('#ffffff',(i*23+time*5)%112-6,31+i*3.4,5+i%3*2,.5); } x.globalAlpha=1;
      const X=50+Math.sin(time*.8)*12, Y=33+Math.sin(time*2.4)*1.2; for(let i=0;i<3;i++) { const v=(time*.5+i/3)%1; x.globalAlpha=(1-v)*.6; x.strokeStyle='#e8fbff'; x.lineWidth=.8; x.beginPath(); x.ellipse(X,50,12+v*20,2.4+v*4,0,0,7); x.stroke(); } x.globalAlpha=1; draw('yaban-ordek',X,Y,36,Math.sin(time*2.4)*.07);
      x.fillStyle='#2b93a4'; x.beginPath(); x.ellipse(X,53.5,15,3.6,0,0,7); x.fill(); for(const [B,h] of [[5,30],[11,22],[89,24],[95,33]]) { const s=Math.sin(time*1.4+B)*1.6; line('#4d7d2c',1.7,B,62,B+s,62-h); oval('#7a4a22',B+s,62-h,1.6,4.4); } break;
    }
    case 'cat': {
      // Yavru kedi sallanır, yumak önünden yuvarlanıp geçer.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#ffc58a'); g.addColorStop(.6,'#ffe6bd'); g.addColorStop(1,'#a9cf6a'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#8dbb52',50,66,74,16); for(const [X,Y,c] of [[8,50,'#f07fb0'],[17,55,'#fff'],[84,54,'#f07fb0'],[93,49,'#b98cf0']]) { line('#5d8f34',1.2,X,Y,X,Y+8); for(let i=0;i<5;i++) oval(c,X+Math.cos(i*1.257+time*.4)*2,Y+Math.sin(i*1.257+time*.4)*2,1.5,1.5); oval('#ffd84a',X,Y,1.1,1.1); }
      const v=(time*.28)%1, X=-10+v*120, hop=Math.abs(Math.sin(time*3))*2; draw('yaban-kedi',50+Math.sin(v*6.283)*3,34-hop,42,(v-.5)*.24); line('#168f8a',1,X-26,58,X,56); oval('#1fb0a8',X,53,5.4,5.4); x.strokeStyle='#0f7d78'; x.lineWidth=.8; for(let i=0;i<3;i++) { x.beginPath(); x.ellipse(X,53,5,1.9,v*18+i*1.05,0,7); x.stroke(); } break;
    }
    case 'ant': {
      // Yavru karınca otların arasında yürür, yanından tohum taşıyan yaprak geçer.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#f6efb0'); g.addColorStop(.6,'#cfe58a'); g.addColorStop(1,'#6b9a3a'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#fff6c8',80,12,8,8); for(let i=0;i<9;i++) { const X=i*13-3, s=Math.sin(time*1.1+i)*2; x.fillStyle=i%2?'#8fbb4c':'#79a83e'; x.beginPath(); x.moveTo(X-3,62); x.quadraticCurveTo(X-1,38,X+s+4,18+i%3*7); x.quadraticCurveTo(X+4,40,X+4,62); x.fill(); } oval('#7a5230',50,66,78,14);
      const v=(time*.22)%1; draw('yaban-karinca',46+Math.sin(time*.9)*7,33-Math.abs(Math.sin(time*5))*1.1,42,Math.sin(time*5)*.03); for(let i=0;i<3;i++) { const X=112-((v+i/3)%1)*124; oval('#5f8f1e',X,56,4.2,2.4); oval('#a9cf4a',X-.6,55.4,3.2,1.5); } break;
    }
    case 'bee': {
      // Yavru arı çiçeklerin üstünde süzülür, arkasında uçuş çizgisi kalır.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#bfe6ff'); g.addColorStop(.62,'#fff3c4'); g.addColorStop(1,'#a9cf6a'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#8dbb52',50,66,74,15); for(const [X,Y,c] of [[8,48,'#b98cf0'],[20,53,'#fff'],[34,56,'#f07fb0'],[68,56,'#fff'],[82,52,'#b98cf0'],[94,47,'#f07fb0']]) { const s=Math.sin(time*1.3+X)*1; line('#5d8f34',1.2,X,62,X+s,Y); for(let i=0;i<6;i++) oval(c,X+s+Math.cos(i*1.047)*2.7,Y+Math.sin(i*1.047)*2.7,1.8,1.8); oval('#ffc93a',X+s,Y,1.6,1.6); }
      const at=q=>[50+Math.sin(q*.9)*15,27+Math.sin(q*1.8)*5]; for(let i=1;i<9;i++) { const p=at(time-i*.16); x.globalAlpha=.5-i*.05; oval('#c98a08',p[0],p[1]+9,.7,.7); } x.globalAlpha=1; const p=at(time); draw('yaban-ari',p[0],p[1]+Math.sin(time*14)*.5,40,Math.cos(time*.9)*.12); break;
    }
    case 'owl': {
      // Baykuş dolunayın önünde sessizce süzülür, yıldızlar göz kırpar.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#141a44'); g.addColorStop(.7,'#3c4a8c'); g.addColorStop(1,'#6a6fb0'); x.fillStyle=g; x.fillRect(0,0,100,62); for(let i=0;i<14;i++) { x.globalAlpha=.4+.6*Math.abs(Math.sin(time*1.3+i*1.9)); oval('#fff6d8',(i*37)%100,(i*23)%34+2,.7,.7); } x.globalAlpha=.25; oval('#fff3c4',70,19,17,17); x.globalAlpha=1; oval('#fff3c4',70,19,12,12); oval('#eadda6',66,16,2.4,2); oval('#eadda6',74,22,1.8,1.5);
      for(let i=0;i<8;i++) { const X=i*14+2, h=12+(i*7)%9; x.fillStyle='#17234a'; x.beginPath(); x.moveTo(X-7,62); x.lineTo(X,62-h-6); x.lineTo(X+7,62); x.fill(); } draw('yaban-baykus',50+Math.sin(time*.7)*12,32+Math.sin(time*1.4)*4,27,Math.cos(time*.7)*.14); break;
    }
    case 'octopus': {
      // Ahtapot sıçrayarak yüzer, arkasında mürekkep bulutu dağılır.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#58c6cf'); g.addColorStop(.6,'#1a6f8c'); g.addColorStop(1,'#0b3450'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#d9c39a',50,67,72,13); for(const [X,c,h] of [[9,'#b04bb0',12],[90,'#f2a52e',14]]) for(let i=-2;i<3;i++) line(c,2.2,X,57,X+i*2.6,57-h+Math.abs(i)*1.6+Math.sin(time*2+i+X)*.6);
      const u=(time*.45)%1; for(let i=0;i<9;i++) { x.globalAlpha=(1-u)*.42; oval('#1c1030',24-u*12+Math.cos(i*2.4)*(3+u*11),33+Math.sin(i*2.4)*(2+u*8),4+u*6,3.4+u*5); } x.globalAlpha=1; draw('yaban-ahtapot',54+Math.sin(u*6.283)*6,30+Math.sin(time*1.1)*4,30,Math.sin(time*.9)*.1); break;
    }
    case 'dolphin': {
      // Yunus dalgalanarak yüzer, önünden bir hava halkası geçer, yukarıdan ışık iner.
      const g=x.createLinearGradient(0,0,0,62); g.addColorStop(0,'#7fe0f2'); g.addColorStop(.55,'#1f86b4'); g.addColorStop(1,'#0b3f6b'); x.fillStyle=g; x.fillRect(0,0,100,62); x.fillStyle='#ffffff22'; for(let i=0;i<4;i++) { const X=12+i*24+Math.sin(time*.6+i)*4; x.beginPath(); x.moveTo(X,0); x.lineTo(X+9,0); x.lineTo(X-6,62); x.lineTo(X-22,62); x.fill(); } oval('#d9c39a',50,68,72,12);
      const v=(time*.35)%1; x.globalAlpha=Math.sin(v*3.14)*.9; x.strokeStyle='#e6fcff'; x.lineWidth=1.8; x.beginPath(); x.ellipse(88-v*76,28,4+v*3,9+v*4,0,0,6.283); x.stroke(); x.globalAlpha=1; draw('yaban-yunus',50+Math.sin(time*.8)*7,31+Math.sin(time*2.2)*6,32,Math.cos(time*2.2)*.16); break;
    }
    case 'penguin': {
      // Genç penguen karların üstünde yalpalar, arkasından kar savrulur.
      const g=x.createLinearGradient(0,0,0,40); g.addColorStop(0,'#6fb4e6'); g.addColorStop(1,'#ffe3d2'); x.fillStyle=g; x.fillRect(0,0,100,62); x.fillStyle='#a9d3ea'; x.beginPath(); x.moveTo(0,40); x.lineTo(8,24); x.lineTo(22,21); x.lineTo(34,40); x.moveTo(64,40); x.lineTo(72,18); x.lineTo(84,22); x.lineTo(100,38); x.fill(); x.fillStyle='#f2f9fd'; x.fillRect(0,38,100,24); const u=(time*.5)%1;
      for(let i=0;i<7;i++) { const v=(u*2+i/7)%1; x.globalAlpha=(1-v)*.8; x.fillStyle='#fff'; x.beginPath(); x.arc(50+(i%2?1:-1)*(8+v*34),56-Math.sin(v*3.14)*9,1.2+v*1.6,0,6.283); x.fill(); } x.globalAlpha=1; draw('yaban-penguen',50+Math.sin(u*12.566)*3,31,40,Math.sin(u*12.566)*.14); break;
    }
    case 'elephant': {
      // Yavru fil suyu kavisle ayçiçeğine sıkar, çiçek uzayıp açar.
      const g=x.createLinearGradient(0,0,0,46); g.addColorStop(0,'#8fd0ee'); g.addColorStop(1,'#fdeec2'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#fff6d0',82,12,7); x.fillStyle='#d9b45a'; x.beginPath(); x.moveTo(0,48); x.quadraticCurveTo(50,43,100,49); x.lineTo(100,62); x.lineTo(0,62); x.fill();
      const u=(time*.3)%1, k=Math.min(1,u*1.7), s=.55+.45*k, X=78, Y=53-24*s; line('#4c8a35',2.4,X,54,X,Y); line('#5a9c3f',3,X,50,X-7,46); line('#5a9c3f',3,X,46,X+7,42); for(let i=0;i<12;i++) { const a=i/12*6.283+time*.2; oval(k>.6?'#ffc420':'#c99a3a',X+Math.cos(a)*6*s,Y+Math.sin(a)*6*s,3*s,3*s); } oval('#5a3414',X,Y,4*s,4*s);
      draw('yaban-fil',26,38+Math.sin(time*3)*.5,36); if(u<.75) for(let i=0;i<26;i++) { const v=(time*1.1+i/26)%1, px=38+v*38, py=26-Math.sin(v*Math.PI)*16+v*8; x.globalAlpha=.85; oval(i%3?'#e6f7ff':'#7cc9ee',px,py+Math.sin(i*5)*1.2,1.3,1.6); } x.globalAlpha=1; break;
    }
    case 'lion': {
      // Gün batımında kükreyen yavru aslan: ses halka halka yayılır, otlar sallanır.
      const g=x.createLinearGradient(0,0,0,46); g.addColorStop(0,'#ff9a4d'); g.addColorStop(1,'#ffe39a'); x.fillStyle=g; x.fillRect(0,0,100,62); x.globalAlpha=.4; oval('#fff6d0',70,27,14+Math.sin(time*1.4)); x.globalAlpha=1; oval('#fff6d0',70,27,8);
      line('#5a3414',2,86,48,84,27); x.fillStyle='#6f7a2a'; for(const [X,Y,w] of [[84,24,15],[77,27,9],[92,27,9]]) { x.beginPath(); x.ellipse(X,Y,w,3.4,0,0,7); x.fill(); } x.fillStyle='#d9a441'; x.beginPath(); x.moveTo(0,46); x.quadraticCurveTo(45,40,100,47); x.lineTo(100,62); x.lineTo(0,62); x.fill();
      const u=(time*.5)%1, big=u<.45?Math.sin(u/.45*Math.PI):0; for(let i=0;i<3;i++) { const k=(u*1.5-i*.16); if(k<=0||k>=1) continue; x.globalAlpha=1-k; x.strokeStyle='#fff3c0'; x.lineWidth=2.4*(1-k)+.4; x.beginPath(); x.arc(42,30,8+k*34,-.6,.6); x.stroke(); } x.globalAlpha=1; draw('yaban-aslan',28,36-big*1.2,40+big*3);
      for(let i=0;i<20;i++) { const X=i*5.3, s=Math.sin(time*2+i*.7)*1.8; line(i%2?'#b98427':'#e6bd5a',1,X,62,X+s,52+(i%3)*2); } break;
    }
    case 'deer': {
      // Sabah sisinde dinlenen yavru geyik: tepelerin arasında sis kayar, güneş yükselir.
      const g=x.createLinearGradient(0,0,0,44); g.addColorStop(0,'#8fb4d8'); g.addColorStop(1,'#ffcf8f'); x.fillStyle=g; x.fillRect(0,0,100,62); x.globalAlpha=.35; oval('#fff3c8',74,20,12+Math.sin(time*1.5)); x.globalAlpha=1; oval('#fff3c8',74,20,6);
      [['#8da58a',30,5],['#5f8a5c',37,4],['#3f7a3c',46,3]].forEach(([c,y,a],i)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(0,62); for(let q=0;q<=100;q+=5) x.lineTo(q,y+Math.sin(q*.09+i*2)*a); x.lineTo(100,62); x.fill(); x.globalAlpha=.38; for(let k=0;k<3;k++) { x.fillStyle='#fff'; x.beginPath(); x.ellipse(((k*46+i*19+time*(3+i*2))%150)-25,y+5,20,2.6,0,0,7); x.fill(); } x.globalAlpha=1; });
      draw('yaban-geyik',30,38+Math.sin(time*2)*.5,38); for(let i=0;i<7;i++) { const X=66+i*5.5, s=Math.sin(time*1.6+i)*1.2; line('#2f6a2c',1.1,X,62,X+s,50+(i%3)*2); for(let k=0;k<3;k++) { line('#57a045',.9,X+s*(.4+k*.2),58-k*3,X+s-3,56-k*3); line('#57a045',.9,X+s*(.4+k*.2),58-k*3,X+s+3,56-k*3); } } break;
    }
    case 'wolf': {
      // Dolunayda uluyan yavru kurt: sesi ışıklı bir şerit gibi yükselir, kar yağar.
      const g=x.createLinearGradient(0,0,0,50); g.addColorStop(0,'#0c1736'); g.addColorStop(1,'#3f66ad'); x.fillStyle=g; x.fillRect(0,0,100,62); for(let i=0;i<14;i++) oval('#ffffffaa',(i*37)%100,(i*13)%26,.4+.25*Math.sin(time*2+i)); x.globalAlpha=.25; oval('#dcecff',72,15,13); x.globalAlpha=1; oval('#f6fbff',72,15,8.5); oval('#dbe6f5',69.5,13,1.8); oval('#dbe6f5',74.5,17.5,1.3);
      x.fillStyle='#8fb0dd'; x.beginPath(); x.moveTo(0,42); x.quadraticCurveTo(28,30,58,40); x.quadraticCurveTo(80,33,100,40); x.lineTo(100,62); x.lineTo(0,62); x.fill(); x.fillStyle='#e4eefb'; x.beginPath(); x.moveTo(0,50); x.quadraticCurveTo(40,41,100,51); x.lineTo(100,62); x.lineTo(0,62); x.fill(); draw('yaban-kurt',27,35+Math.sin(time*2)*.5,40);
      for(let i=0;i<9;i++) { const u=(time*.22+i/9)%1; x.globalAlpha=Math.sin(u*Math.PI); oval('#cfe6ff',42+u*46,30-u*8-Math.sin(u*9)*4,1.5); } x.globalAlpha=1; for(let i=0;i<16;i++) oval('#ffffffcc',(i*29+Math.sin(time+i)*3)%100,(i*17+time*7)%62,.7); break;
    }
    case 'bear': {
      // Ayı derenin kıyısında durur, somonlar akıntıya karşı sıçrar.
      const g=x.createLinearGradient(0,0,0,40); g.addColorStop(0,'#6fb7e8'); g.addColorStop(1,'#ffd9a8'); x.fillStyle=g; x.fillRect(0,0,100,62); for(const [a,b,h] of [[-5,40,13],[22,74,7],[60,108,12]]) { const m=(a+b)/2; x.fillStyle='#7d8fae'; x.beginPath(); x.moveTo(a,34); x.lineTo(m,h); x.lineTo(b,34); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.moveTo(m-7,h+8); x.lineTo(m,h); x.lineTo(m+7,h+8); x.lineTo(m+3,h+6); x.lineTo(m,h+10); x.lineTo(m-3,h+6); x.fill(); }
      x.fillStyle='#4d8a3c'; x.fillRect(0,32,100,30); x.fillStyle='#2f86b8'; x.beginPath(); x.moveTo(0,40); x.quadraticCurveTo(50,35,100,40); x.lineTo(100,62); x.lineTo(0,62); x.fill(); for(let i=0;i<9;i++) line('#ffffff88',.7,(i*23+time*16)%112-8,43+(i*7)%17,(i*23+time*16)%112-2,43+(i*7)%17); draw('yaban-ayi',27,37+Math.sin(time*2)*.6,38);
      for(let i=0;i<2;i++) { const u=(time*.45+i*.5)%1, X=96-u*48, Y=54-4*u*(1-u)*30, a=Math.atan2(-(1-2*u)*30,-13); x.save(); x.translate(X,Y); x.rotate(a); x.fillStyle='#8fa6b8'; x.beginPath(); x.ellipse(0,0,7,2.6,0,0,7); x.moveTo(-6,0); x.lineTo(-10,-3); x.lineTo(-10,3); x.fill(); x.fillStyle='#f08a8a'; x.beginPath(); x.ellipse(0,0,6,1,0,0,7); x.fill(); oval('#1c1430',4.6,-.7,.6); x.restore(); if(u<.12||u>.88) for(let k=0;k<4;k++) oval('#ffffffcc',X-4+k*3,54-Math.sin(k*1.3+1)*3,1); } break;
    }
    case 'hedgehog': {
      // Kirpi alacakaranlık bahçede yürür, sonra dikenli bir top gibi kıvrılıp yuvarlanır.
      const g=x.createLinearGradient(0,0,0,40); g.addColorStop(0,'#3d2a72'); g.addColorStop(1,'#e58aa0'); x.fillStyle=g; x.fillRect(0,0,100,62); oval('#fff4d0',80,11,4.5); x.fillStyle='#3a2540'; x.fillRect(12,19,17,16); x.beginPath(); x.moveTo(9,20); x.lineTo(20.5,10); x.lineTo(32,20); x.fill(); x.fillStyle='#ffd45e'; x.fillRect(15,23,4.5,5); x.fillRect(22,23,4.5,5); x.fillStyle='#2f5a34'; x.fillRect(0,33,100,29); x.fillStyle='#244a2b'; x.fillRect(0,46,100,16);
      for(let i=0;i<14;i++) { const X=((i*9-time*9)%126+126)%126-13; x.fillStyle=i%2?'#c79a6a':'#b98a5c'; x.beginPath(); x.moveTo(X,42); x.lineTo(X,29); x.lineTo(X+3,26); x.lineTo(X+6,29); x.lineTo(X+6,42); x.fill(); } x.fillStyle='#96693f'; x.fillRect(0,32,100,1.8); x.fillRect(0,38,100,1.8);
      const c=time%4.4, X=50+Math.sin(time*1.1)*10; if(c<2.7) draw('yaban-kirpi',X,46-Math.abs(Math.sin(time*7))*2.5,30,Math.sin(time*7)*.05); else { const r=11, a=(c-2.7)*7; for(let i=0;i<46;i++) { const u=a+i*.1366*1.0, l=r+(i%3)*1.4; line(i%2?'#e8d0a0':'#5a3820',1.5,X+Math.cos(u)*r*.5,48+Math.sin(u)*r*.5,X+Math.cos(u)*l,48+Math.sin(u)*l); } oval('#7a5230',X,48,r*.72); for(let i=0;i<20;i++) line(i%2?'#e8d0a0':'#4a2c16',1.2,X+Math.cos(a+i*2.4)*i*.22,48+Math.sin(a+i*2.4)*i*.22,X+Math.cos(a+i*2.4)*(i*.22+3.6),48+Math.sin(a+i*2.4)*(i*.22+3.6)); }
      for(let i=0;i<7;i++) { const b=.5+.5*Math.sin(time*2.4+i*2.1); oval(`rgba(255,240,140,${b.toFixed(2)})`,(i*17+time*3)%104-2,24+(i*13)%26,.8); } break;
    }
    case 'flight': {
      // Kartal vadinin üstünde: önce kanat çırpar, sonra yana yatarak süzülür. Resimler oyunun kendi sahnesinden.
      const c=time%6, turn=Math.sin(time*1.05), glide=c>2.2, w=Math.sin(time*8), key=glide?'kanat-duz':w>.45?'kanat-ust':w<-.45?'kanat-alt':'kanat-duz', fall=glide?Math.sin((c-2.2)/3.8*Math.PI):0;
      x.save(); x.translate(50-turn*7,30-fall*5); x.rotate(-turn*.12); const s=132+fall*16; x.drawImage(sprite('kus-vadi'),-s/2,-s*.42,s,s); x.restore();
      draw(key,50+turn*13,38+fall*4-(glide?0:w*2),64+fall*6,turn*.34); break;
    }
    case 'nosay': {
      // Kart anlatılır: yasaklar çizilir, sonra bilinir.
      const t=time%4.2, ok=t>2.7; x.fillStyle='#fffdf6'; x.beginPath(); x.roundRect(37,8,54,84,7); x.fill(); draw('h-ari',64,30,34); ['#ffd0d6','#ffd0d6'].forEach((c,i)=>{ const Y=60+i*15; x.fillStyle=c; x.beginPath(); x.roundRect(43,Y-5.5,42,11,4); x.fill(); const k=Math.min(1,Math.max(0,(t-.6-i*.6)*4)); x.fillStyle='#b98a94'; x.beginPath(); x.roundRect(55,Y-1.8,24,3.6,1.8); x.fill(); if(k>0){ x.strokeStyle='#d92c48'; x.lineWidth=1.7; x.beginPath(); x.arc(49,Y,3.3*k,0,7); x.moveTo(49-2.3*k,Y-2.3*k); x.lineTo(49+2.3*k,Y+2.3*k); x.stroke(); } });
      if(ok){ x.fillStyle='#1fae54'; x.beginPath(); x.arc(88,13,8*Math.min(1,(t-2.7)*5),0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=2.4; x.beginPath(); x.moveTo(84,13); x.lineTo(87,16); x.lineTo(92.5,9.5); x.stroke(); } draw(ok?'robot-sevinc':'robot-merhaba',21,62-(ok?Math.abs(Math.sin(t*6))*3:0),38); break;
    }
    case 'decoy': {
      // Dört oyuncudan biri dönüp gizli robot çıkar.
      const t=time%4.4, k=Math.min(1,Math.max(0,(t-1.8)*2.2)), flip=Math.abs(Math.cos(k*Math.PI)); ['h-kedi','h-kopek','h-tavsan','h-ayi'].forEach((n,i)=>{ const X=28+i%2*44, Y=27+(i>>1)*45, me=i===1; x.save(); x.translate(X,Y); if(me) x.scale(Math.max(.04,flip),1); x.fillStyle=me&&k>.5?'#bff3ea':'#fffdf6'; x.beginPath(); x.roundRect(-19,-20,38,40,7); x.fill(); x.lineWidth=1.8; x.strokeStyle=me&&k>.5?'#ffcb2e':['#7a4be0','#e08a00','#dc2b62','#17977f'][i]; x.stroke(); x.restore(); if(!me||flip>.35) draw(me&&k>.5?'robot-merhaba':n,X,Y,31*(me?flip:1)); }); break;
    }
    case 'iq': {
      // Örüntü tamamlanır: robot düşünür, doğru kart soru işaretinin yerine geçer.
      const t=time%4.4, ok=t>2.2, card=(X,Y,s,c)=>{ x.fillStyle='#fffdf6'; x.beginPath(); x.roundRect(X-s/2,Y-s/2,s,s,s*.14); x.fill(); x.lineWidth=1.4; x.strokeStyle=c; x.stroke(); }, F=(s,c)=>({k:'shape',s,c}), row=[F('yildiz',1),F('daire',0),F('yildiz',1),ok?F('daire',0):{k:'ask'}];
      row.forEach((f,i)=>{ card(16+i*22.6,19,20,'#8a5a2a'); drawFig(x,f,16+i*22.6,19,18*(ok&&i===3?1+.12*Math.max(0,Math.sin((t-2.2)*7))*Math.exp(2.2-t):1)); }); [F('ucgen',2),F('daire',0)].forEach((f,i)=>{ const hit=ok&&i; card(57+i*25,50,22,hit?'#1fae54':'#8a5a2a'); drawFig(x,f,57+i*25,50,19); }); draw(ok?'robot-sevinc':'robot-dusun',25,58-(ok?Math.abs(Math.sin(t*6))*3:0),42); break;
    }
    case 'panes': {
      // Sayılar sırayla bulunur, camlar renklenir, sonunda balık görünür.
      if(!paneCard){ let k=5; paneCard=split(9,()=>(k=(k*16807)%2147483647)/2147483647); paneCard.forEach((c,i)=>{ c.k=(i*4+2)%9; }); } const t=time%5.4, n=t*2.4-.8, lit=i=>Math.min(1,Math.max(0,(n-paneCard[i].k)*2.2)), bob=Math.sin(time*2)*1.2; drawPanes(x,paneCard,'balik',58,44,37,lit,i=>lit(i)<.5?paneCard[i].k+1:''); draw(n>9?'robot-sevinc':'robot-merhaba',21,78+bob,38); break;
    }
    case 'globe': {
      // Dünya döner, büyür; işaret yerine iner.
      const u=(time*.22)%1, k=u<.45?0:Math.min(1,(u-.45)*4), r=30+k*9; for(let i=0;i<26;i++){ x.fillStyle=`rgba(255,255,255,${.3+.5*Math.sin(time*2+i)**2})`; x.beginPath(); x.arc((i*37)%100,(i*61)%100,.5+i%3*.25,0,7); x.fill(); }
      if(!earthPic){ earthPic=new Image(); import('./root.js').then(m=>{ earthPic.src=m.ROOT+'dunya/kucuk.webp'; }); } x.save(); x.beginPath(); x.arc(46,52,r,0,7); x.fillStyle='#1b5fa8'; x.fill(); x.clip(); if(earthPic.complete&&earthPic.naturalWidth){ const w=r*4.4, s=((time*9)%w); for(const q of [0,-w]) x.drawImage(earthPic,46-r-s+w+q,52-r*1.1,w,r*2.2); } const g=x.createRadialGradient(46-r*.4,52-r*.45,r*.2,46,52,r); g.addColorStop(0,'#ffffff30'); g.addColorStop(.7,'#00000010'); g.addColorStop(1,'#00000a90'); x.fillStyle=g; x.fillRect(0,0,100,100); x.restore(); x.strokeStyle='#7ec8ff'; x.lineWidth=1.2; x.beginPath(); x.arc(46,52,r+.6,0,7); x.stroke();
      if(k>0){ const y=46-(1-k)*26; x.fillStyle='#ff3b5c'; x.beginPath(); x.moveTo(48,y); x.bezierCurveTo(44,y-9,40,y-11,40,y-16); x.arc(48,y-16,8,Math.PI,0); x.bezierCurveTo(56,y-11,52,y-9,48,y); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(48,y-16,3,0,7); x.fill(); } draw('robot-sevinc',84,80-k*Math.abs(Math.sin(time*6))*4,30); break;
    }
    case 'frogs': {
      // Üç yaprak köprülerle bağlanır, sonra maskot üstlerinden geçer.
      const u=(time*.34)%1.5,A=[{x:18,y:30},{x:80,y:30},{x:80,y:80}],k1=Math.min(1,u/.25),k2=Math.max(0,Math.min(1,(u-.35)/.25)); drawBridge(x,{x:32,y:30},{x:66,y:30},30,1,k1); if(k2>0) drawBridge(x,{x:80,y:44},{x:80,y:66},30,1,k2);
      A.forEach((a,i)=>{ const ok=i===0?k1>=1:k2>=1; drawPad(x,a.x,a.y,17,ok?'#8ddc55':'#3f9a4a'); draw('h-kurbaga',a.x,a.y-7-(ok?Math.abs(Math.sin(time*6+i))*3:0),19); drawCount(x,a.x,a.y+9,7,[1,2,1][i],ok?'#35b34a':'#fff',ok?'#fff':'#1c1430'); });
      if(u>.75){ const w=Math.min(2,(u-.75)/.3),i=Math.min(1,w|0),f=w-i; draw('robot-sevinc',A[i].x+(A[i+1].x-A[i].x)*f,A[i].y+(A[i+1].y-A[i].y)*f-10-Math.abs(Math.sin(time*12))*3,30); } break;
    }
    case 'chick': {
      // 7 ile 3 iple çevrilir, çatlar; iki civciv maskota koşar.
      const u=(time*.42)%1.5,pull=Math.min(1,u/.35),out=u>.5,run=Math.max(0,Math.min(1,(u-.7)/.5)); [[16,26,4],[38,26,6],[16,62,7],[38,62,3]].forEach(([X,Y,v],i)=>{ if(i<2||!out) drawEgg(x,X,Y,11,v,i>1&&pull>=1?1.08:1); else drawChick(x,X+(74-X)*run,Y-Math.abs(Math.sin(u*16+i))*6,8,Math.sin(time*18)*.4); });
      if(!out){ x.strokeStyle=pull>=1?'#22d455':'#fff'; x.lineWidth=3; x.beginPath(); x.roundRect(4,48,24+22*pull,28,6); x.stroke(); }
      draw(out?'robot-sevinc':'robot-dusun',84,44+(out?-Math.abs(Math.sin(time*7))*5:0),26); break;
    }
    case 'cookie': {
      // Pembe kurabiye dilimlerin üstünden zıplayıp sıradaki yerine gider.
      for(let i=0;i<5;i++){ x.fillStyle=i%2?'#86d8b4':'#ff9cc0'; x.beginPath(); x.moveTo(6+i*13,72); x.lineTo(12+i*13,34); x.lineTo(18+i*13,72); x.fill(); }
      const u=(time*.5)%1.4,e=Math.min(1,u),k=e*4,f=k%1,n=Math.floor(k),X=12+(n+(e>=1?0:f*f*(3-2*f)))*13,Y=60-(e>=1?0:Math.sin(f*Math.PI)*16); drawCookie(x,12+2*13,24,7,1); drawCookie(x,X,Y,8,0);
      draw(u>1?'robot-sevinc':'robot-dusun',84,44+(u>1?-Math.abs(Math.sin(time*7))*5:0),26); break;
    }
    case 'ladybug': {
      // Taşlar sırayla yanaşır: her yeni böcek ucundakiyle aynıdır.
      const row=[[12,20,62],[23,50,62],[34,80,62]], u=(time*.28)%1.25; row.forEach(([t,X,Y],i)=>{ const q=Math.max(0,Math.min(1,u*4-i*1.1)), e=1-(1-q)*(1-q); if(i&&q<=0) return; x.save(); x.translate(X+(1-e)*(i?30:0),Y+(1-e)*(i?40:0)); x.rotate((1-e)*(i?.6:0)); drawBugTile(x,t,15); x.restore(); });
      draw(u>.85?'robot-sevinc':'robot-dusun',50,30+(u>.85?-Math.abs(Math.sin(time*7))*5:0),32); break;
    }
    case 'stitch': {
      // Robot balığı yıldız yıldız diker, sonra gerçek balık belirir.
      const at=[[14,58],[36,38],[36,78],[56,58],[76,40],[76,76]].map(([X,Y])=>({x:X,y:Y})), links=[[0,1],[1,3],[3,2],[2,0],[3,4],[4,5],[5,3]], way=[0,1,3,4,5,3,2,0], u=(time*.16)%1, n=Math.min(7,Math.floor(u*10)), f=Math.min(1,u*10-n), head=n<7?{x:at[way[n]].x+(at[way[n+1]].x-at[way[n]].x)*f,y:at[way[n]].y+(at[way[n+1]].y-at[way[n]].y)*f}:null;
      const path=way.slice(0,n+(n<7?2:1)), used=path.slice(1).map((b,i)=>links.findIndex(l=>l.includes(b)&&l.includes(path[i])));
      drawStitch(x,at,links,{path,used:n<7?used.slice(0,-1):used},8,'#ffd23c',head); at.forEach((p,i)=>drawSewStar(x,p.x,p.y,5,path.slice(0,n+1).includes(i)?'#ffd23c':'#cfc9ff'));
      if(n>=7) draw('h-balik',42,58,34); else draw('robot-merhaba',head.x,head.y-13,24); break;
    }
    case 'whirl': {
      // Üçüncü mavi taş gelir, fırıldaklar döner, bir kırmızı taş alınır.
      const u=(time*.3)%1, b=Array(16).fill(-1); b[0]=b[1]=0; b[11]=0; b[4]=b[13]=1; if(u>.3) b[2]=0; if(u<.62) b[9]=1;
      drawWhirl(x,50,60,76,b,u>.3&&u<.85?(u-.3)*24:0); draw(u>.3?'robot-sevinc':'robot-merhaba',84,20-(u>.3?Math.abs(Math.sin(time*6))*4:0),30); break;
    }
    case 'sow': {
      // Bir kuyunun taşları sırayla dağılır, sonuncusu hazineye düşer.
      const u=(time*.34)%1, n=Math.min(4,Math.floor(u*7)), b=[4,1,n?0:4,n>0?4:3,n>1?3:2,n>2?4:3,n>3?6:5,3,2,4,1,3,2,4];
      drawSow(x,50,64,94,b); draw(n>3?'robot-sevinc':'robot-merhaba',50,25-(n>3?Math.abs(Math.sin(time*6))*4:0),40); break;
    }
    case 'floe': {
      // Penguen arkadaşının üstünden atlar, arkadaşı suya dalıp maskota yüzer.
      const u=(time*.45)%1, j=Math.min(1,u*2.4), v=Math.max(0,Math.min(1,(u-.3)/.6)), wave=Math.sin(time*2); x.fillStyle='#ffffff55'; for(let i=0;i<7;i++){ x.beginPath(); x.ellipse((i*31+time*3)%110-5,40+i*9,7,1,0,0,7); x.fill(); }
      for(const X of [20,50,80]){ x.fillStyle='#57b4e6'; x.beginPath(); x.ellipse(X,80+wave,14,7,0,0,7); x.fill(); x.fillStyle='#f4fbff'; x.beginPath(); x.ellipse(X,77+wave,14,6.5,0,0,7); x.fill(); }
      draw('robot-merhaba',84,26,32); if(u<.25) draw('h-penguen',50,62+wave,30); else if(v<1) draw('h-penguen',50+32*v,64-28*v,24-8*v);
      draw('h-penguen',20+60*j,62+wave-Math.sin(j*Math.PI)*32,30);
      break;
    }
    case 'catwalk': {
      // Giyinmiş maskot ışıklı podyumda yürür, yanlarda parçalar sırayla parlar.
      const u=Math.abs(Math.sin(time*5)); x.fillStyle='#2a1454'; x.fillRect(0,80,100,20); x.fillStyle='#f4ecff'; x.beginPath(); x.moveTo(37,76); x.lineTo(63,76); x.lineTo(80,100); x.lineTo(20,100); x.fill(); for(let i=0;i<4;i++) for(const q of [-1,1]){ x.fillStyle=(i+Math.floor(time*5))%3?'#a06a2a':'#fff3b0'; x.beginPath(); x.arc(50+q*(15+i*5),79+i*6,1.3,0,7); x.fill(); }
      draw('df-vitrin',50,46-u*2.5,62+u); ['df-b-korsan','df-b-dino','df-k-tutu','df-s-kelebek'].forEach((n,i)=>draw(n,i%2?86:14,i<2?28:60,19+2*Math.sin(time*3+i*1.6)));
      break;
    }
    case 'boing': {
      // Maskot düğmede zıplar, top kavanoza uçar; yanda makineler çalışır.
      const u=(time*.9)%1, up=Math.sin(Math.min(1,u*1.7)*Math.PI); x.fillStyle='#63b848'; x.fillRect(0,74,100,26); x.fillStyle='#16b3b8'; x.beginPath(); x.ellipse(24,86,20,6,0,0,7); x.fill(); x.fillStyle='#f5334a'; x.beginPath(); x.ellipse(24,82-(up>.05?2:0),15,5.5,0,0,7); x.fill(); draw('robot-sevinc',24,62-up*13,40); draw('zz-kavanoz',62,54,52); draw('zz-cark',88,80,21+Math.sin(time*9)); draw('zz-mini',88,56-Math.abs(Math.sin(time*5))*2,18);
      const v=Math.min(1,u*1.3); if(v<1) draw('zz-top',34+28*v,58-36*v-Math.sin(v*Math.PI)*14,8);
      break;
    }
    case 'homeward': {
      // Minik robotlar sırayla yaydan zıplar, tahtadan geçer ve eve girer.
      const step=(X,Y,w)=>{ x.fillStyle='#96603a'; x.fillRect(X,Y,w,100-Y); x.fillStyle='#4fae3c'; x.fillRect(X-1,Y,w+2,5); }; step(0,78,34); step(34,56,26); step(74,56,30); draw('ev-tahta',67,59,22); draw('ev-kulube',90,43,32); draw('ev-yay',27,73,14);
      for(let i=0;i<3;i++){ const u=((time*.22+i/3)%1)*1.1, X=-8+u*102, j=Math.min(1,Math.max(0,(X-26)/14)), Y=X<26?78:78-22*Math.min(1,j*1.6)-Math.sin(j*Math.PI)*12; if(X>86) continue; x.save(); x.translate(X,Math.min(78,X>=40?56:Y)); drawHomer(x,22,HOMERS[(i*2)%5],time*12); x.restore(); }
      break;
    }
    case 'brew': {
      // İki şey kazana düşer, yenisi parlayarak çıkar.
      const S=[['kz-su','kz-gunes','kz-bulut'],['kz-yagmur','kz-gunes','kz-gokkusagi'],['kz-tohum','kz-toprak','y-filiz']], t=time%3, [a,b,c]=S[Math.floor(time/3)%3], X=42, Y=70; drawKettle(x,X,Y,19,time*(t>1&&t<1.6?4:1));
      if(t<1.1) [a,b].forEach((k,i)=>{ const u=Math.min(1,Math.max(0,(t-.35-i*.2)*2.4)), s=20*(1-u*.5); draw(k,X+(i?15:-15)*(1-u*.6),26+u*u*34,s); });
      if(t>1.5){ const u=Math.min(1,(t-1.5)*3.5), s=32*u*(1+.25*Math.sin(u*Math.PI)); x.save(); x.globalAlpha=.55*u; x.translate(X,32); x.rotate(time*.6); for(let i=0;i<8;i++){ x.rotate(Math.PI/4); x.beginPath(); x.moveTo(0,0); x.lineTo(-4,-27); x.lineTo(4,-27); x.fillStyle='#fff3b0'; x.fill(); } x.restore(); draw(c,X,60-28*u,s); }
      draw('robot-sevinc',86,60-(t>1.6?Math.abs(Math.sin(time*6))*3:0),40); break;
    }
    case 'gelato': {
      // Toplar sırayla külaha düşer, robot tadına bakar, kalpler çıkar.
      const t=time%4.4, r=12, X=32, Y=54; drawWaffle(x,X,Y+4,r); [2,0,3].forEach((k,i)=>{ const u=Math.min(1,Math.max(0,(t-.2-i*.45)*3.5)); if(u>0) drawScoop(x,X,Y-i*r*1.25-(1-u*u)*40,r,k); }); [2,1,2].forEach((m,i)=>{ const u=Math.min(1,Math.max(0,(t-2.1-i*.25)*5)); if(u>0) drawLove(x,X,Y-i*r*1.25,r*.95*(1+.5*Math.sin(u*Math.PI)),m===2); });
      draw(t>2.1?'robot-sevinc':'robot-dusun',86,56-(t>2.1?Math.abs(Math.sin(time*6))*3:0),48); break;
    }
    case 'daynight': {
      // Güneş taşı konur, aradaki aylar sırayla güneşe döner.
      const t=time%4.2, s=19, X=4, Y=18; drawPlot(x,X,Y,s,4); const at=(r,c)=>[X+(c+.5)*s,Y+(r+.5)*s], turn=k=>Math.cos(Math.max(0,Math.min(1,(t-1.1-k*.22)*2.4))*Math.PI);
      for(const [r,c,v] of [[0,0,1],[0,2,-1],[2,1,1],[2,2,-1],[1,0,1]]) drawTwin(x,...at(r,c),s*.9,v); [1,2].forEach(k=>{ const f=turn(k-1), up=1-Math.abs(f); drawTwin(x,at(1,k)[0],at(1,k)[1]-up*6,s*(.9+up*.2),-f||.08); }); if(t>.7){ const k=Math.min(1,(t-.7)*4); drawTwin(x,at(1,3)[0],at(1,3)[1]-(1-k)*18,s*.9,1); } draw(t>2.1?'robot-sevinc':'robot-dusun',90,72-(t>2.1?Math.abs(Math.sin(time*6))*3:0),26); break;
    }
    case 'fog': {
      // İki kareye fener tutulur, sis kalkar ve tekne görünür.
      const t=time%4.4, s=22, X=6, Y=17, up=k=>Math.min(1,Math.max(0,k)); x.strokeStyle='#ffffff40'; x.lineWidth=.6; for(let i=0;i<5;i++){ x.beginPath(); x.moveTo(X+i*s,Y); x.lineTo(X+i*s,Y+3*s); if(i<4){ x.moveTo(X,Y+i*s); x.lineTo(X+4*s,Y+i*s); } x.stroke(); }
      const a=up((t-.7)*3), b=up((t-1.7)*3), out=up((t-2.3)*3); if(out>0){ x.save(); x.globalAlpha*=out; x.translate(X+2*s,Y+1.5*s+Math.sin(time*2)*.5); x.scale(s,s); drawSkiff(x,2,SKIFF[0]); x.restore(); }
      for(let r=0;r<3;r++) for(let c=0;c<4;c++){ const k=r===1&&c===1?a:r===1&&c===2?b:0; if(k<1) drawMist(x,X+(c+.5)*s,Y+(r+.5)*s,s*1.05,r*5+c,(1-k)*.95); if(k>0&&out<1){ x.save(); x.globalAlpha*=k*(1-out); drawGleam(x,X+(c+.5)*s,Y+(r+.5)*s,s,time); x.restore(); } } draw(out>.5?'robot-sevinc':'robot-dusun',82,76-(out>.5?Math.abs(Math.sin(time*6))*3:0),30); break;
    }
    case 'cirrus': {
      // Eldeki uygun kart ortaya uçar, dönüp açık karta oturur.
      const t=time%3.6, k=Math.min(1,Math.max(0,(t-.7)/.7)), e=k*k*(3-2*k), put=(f,X,Y,w,r)=>{x.save();x.translate(X,Y);x.rotate(r);x.translate(-w/2,-w*.68);f(w);x.restore();}; put(w=>skyBack(x,w),20,29,20,-.1); put(w=>skyFace(x,45,w),50,29,22,.06); [23,5,64].forEach((c,i)=>put(w=>skyFace(x,c,w),16+i*21,76,20,(i-1)*.12)); put(w=>skyFace(x,47,w),79+(50-79)*e,76+(29-76)*e-Math.sin(Math.PI*k)*9,20+2*e,.24-.3*e); draw(t>1.4?'robot-sevinc':'robot-dusun',83,30-(t>1.4?Math.abs(Math.sin(time*6))*3:0),26); break;
    }
    case 'clover': {
      // Zar durur, sarı robot gelen sayı kadar taş ilerler.
      const t=time%4.2, X=37, Y=48, R=27, v=4, roll=t<.8, k=Math.min(v,Math.max(0,(t-1)/.42)), i=k|0, u=k-i, a=STONES[(2+i)%32], b=STONES[(3+i)%32], done=t>2.8; drawRoad(x,X,Y,R); drawPawn(x,X+STONES[21].x*R,Y+STONES[21].y*R-1,4.4,2); drawPawn(x,X+(a.x+(b.x-a.x)*u)*R,Y+(a.y+(b.y-a.y)*u)*R-1.5-Math.sin(Math.PI*u)*5,5.6,0,done); drawDie(x,82,24-(roll?Math.abs(Math.sin(t*9))*7*(1-t/.8):0),16,roll?1+(t*13|0)%6:v,roll?t*7:.15); draw(done?'robot-sevinc':'robot-merhaba',84,84-(done?Math.abs(Math.sin(time*6))*4:0),26); break;
    }
    case 'rill': {
      // Ortadaki taş iki kez döner, su pınardan çiçeğe varır.
      const t=time%4.6, s=25, X0=9, Y0=22, turn=Math.min(1,Math.max(0,(t-.5)*4))+Math.min(1,Math.max(0,(t-1.3)*4)), go=i=>t<1.6?0:Math.min(1,Math.max(0,(t-1.6-i*.22)*6)), done=t>2.5; x.fillStyle='#8a5328'; x.beginPath(); x.roundRect(X0-3,Y0-3,s*2+6,s*2+6,4); x.fill();
      [['S',1,1],['L',turn,go(0)],['E',2,0,'y'],['E',0,go(1),'p']].forEach(([k,rot,wet,hue],i)=>{ if(i===2){ x.fillStyle='#69b93f'; x.fillRect(X0,Y0+s,s,s); return; } const X=X0+(i%2+.5)*s, Y=Y0+((i>>1)+.5)*s; drawRill(x,X,Y,s,{k,rot},rot,wet); if(hue) drawPosy(x,X,Y-(done?Math.abs(Math.sin((t-2.5)*6))*1.5:0),s*.42,hue,.3+.7*wet); if(k==='S') for(let j=0;j<5;j++){ const u=(time*1.3+j/5)%1, a=j*2.4; x.beginPath(); x.arc(X+Math.cos(a)*u*5,Y+Math.sin(a)*u*5,1.2,0,7); x.fillStyle='#e8fbff'; x.fill(); } }); draw(done?'robot-sevinc':'robot-merhaba',83,84-(done?Math.abs(Math.sin(time*6))*4:0),28); break;
    }
    case 'posy': {
      // Çiçekler sırayla açar, sonunda ördek çıkar.
      const p=PICS.find(q=>q.name==='ordek'), t=time%5, s=14, X0=20, Y0=12, done=t>3.2; let k=0; x.fillStyle='#8a5328'; x.beginPath(); x.roundRect(X0-3,Y0-3,s*5+6,s*5+6,4); x.fill();
      p.hue.forEach((c,i)=>{ const X=X0+(i%5+.5)*s, Y=Y0+((i/5|0)+.5)*s; x.fillStyle=(i%5+(i/5|0))%2?'#5b3820':'#6d4628'; x.fillRect(X-s/2,Y-s/2,s,s); if(c) drawPosy(x,X,Y-(done?Math.max(0,Math.sin((t-3.2)*7-i*.3))*1.5:0),s*.47,c,Math.min(1,Math.max(0,(t-.2-(k++)*.18)*4))); }); draw(done?'robot-sevinc':'robot-merhaba',85,84-(done?Math.abs(Math.sin(time*6))*4:0),26); break;
    }
    case 'lido': {
      // Küçük simit direkten kalkar, bayraklı direkteki kulenin üstüne iner.
      const t=time%3.8, e=v=>{ v=Math.min(1,Math.max(0,v)); return v*v*(3-2*v); }, s=17, base=82, up=e(t/.5), go=e((t-.5)/.7), down=e((t-1.2)/.35), done=t>1.6; x.fillStyle='#d09a5f'; x.fillRect(0,72,100,28); x.fillStyle='#fff6e2'; x.fillRect(0,71,100,2.5);
      const pole=(X,a,b,c)=>{ x.lineCap='round'; x.strokeStyle='#1c1430'; x.lineWidth=5; x.beginPath(); x.moveTo(X,a); x.lineTo(X,b); x.stroke(); x.strokeStyle=c; x.lineWidth=3; x.stroke(); }, ring=(X,y,v,c,top)=>{ drawRing(x,X,y,s,v,4,{front:false}); if(y>38) pole(X,y,Math.max(38,y-7),c); drawRing(x,X,y,s,v,4,{back:false}); };
      pole(25,base,38,'#fff6e2'); pole(69,base,38,'#ffd23a'); const hop=k=>done?Math.max(0,Math.sin((t-1.6)*7-k*.6))*2:0; [3,2,1].forEach((v,k)=>ring(69,base-4-k*8.5-hop(k),v,'#ffd23a')); const X=25+44*go, y=base-4+(26-base+4)*up+(base-4-3*8.5-26)*down-hop(3); ring(X,y,0,go<.5?'#fff6e2':'#ffd23a'); draw(done?'robot-sevinc':'robot-merhaba',26,80-(done?Math.abs(Math.sin(time*6))*4:0),30); break;
    }
    case 'nook': {
      // Robot boşluktan boşluğa atlar, üstünden atladığı kare yerine kayar.
      const s=27, t=time%4.4, step=Math.min(3,t/.9|0), e=v=>{ v=Math.min(1,Math.max(0,v)); return v*v*(3-2*v); }, way=[4,5,8,8], u=step<2?e((t-step*.9)/.4):1, im=nookPic('uzay-kalkani',NOOK.orta), at=i=>[50+(i%3-1)*s,51+((i/3|0)-1)*s], from=way[step], to=way[Math.min(2,step+1)];
      x.fillStyle='#54301a'; x.beginPath(); x.roundRect(50-s*1.5-3,51-s*1.5-3,s*3+6,s*3+6,4); x.fill(); x.fillStyle='#0c3f4c'; x.fillRect(50-s*1.5,51-s*1.5,s*3,s*3);
      const cells=[0,1,2,3,-1,4,6,7,5]; for(let k=0;k<step&&k<2;k++){ cells[way[k]]=cells[way[k+1]]; cells[way[k+1]]=-1; } cells.forEach((v,i)=>{ if(v<0) return; let [X,Y]=at(i); if(step<2&&i===to){ const [a,b]=at(from); X+=(a-X)*u; Y+=(b-Y)*u; } nookTile(x,im,NOOK.orta,v,X,Y,s); });
      const done=t>2.3; if(done) nookTile(x,im,NOOK.orta,8,at(8)[0],at(8)[1]-(1-e((t-2.3)/.3))*12,s); const [a,b]=at(from),[c,d]=at(to), X=a+(c-a)*u, Y=b+(d-b)*u-Math.sin(u*Math.PI)*9-(done?Math.abs(Math.sin(time*6))*5:0); draw(done?'robot-sevinc':'robot-merhaba',X,Y-1,25); break;
    }
    case 'quay': {
      // Yeşil tekne yukarı kayar, robotun teknesi açılan yoldan çıkar.
      const t=time%4.2, e=v=>{ v=Math.min(1,Math.max(0,v)); return v*v*(3-2*v); }, up=e((t-.6)/.7), go=t>1.6?(t-1.6)**2*17:0, boat=(X,Y,a,l,c,me)=>{ x.save(); x.translate(X,Y); x.rotate(a); x.scale(20,20); drawBoat(x,l,c,me); x.restore(); };
      boat(27,24+Math.sin(time*2)*.5,0,2,HULL[1]); boat(76,54-up*27,-Math.PI/2,2,HULL[2]); boat(50,82+Math.sin(time*2+1)*.5,0,3,HULL[4]); boat(32+go,56,0,2,HULL[0],true); draw(up>.9?'robot-sevinc':'robot-merhaba',27+go,49,27); break;
    }
    case 'parade': {
      // Üçüncü mavi fener sıraya katılır, üçü birden göğe uçar.
      const t=time%4.2, on=Math.min(1,Math.max(0,(t-.6)/.5)), up=Math.max(0,t-1.4), lamp=(k,X,Y,w)=>{ x.save(); x.translate(X,Y); x.scale(w,w); drawPaper(x,k); x.restore(); };
      drawSleeper(x,88,72,21,false,time); [0,2,1,1].forEach((k,i)=>{ const fly=k===1?up*up*34:0; lamp(k,10+i*16,72-Math.abs(Math.sin(time*3+i))*1.5-fly,16); });
      lamp(1,50+(58-50)*on,46+(72-46)*on-up*up*34,16); draw(up>.2?'robot-sevinc':'robot-merhaba',44,32,34); break;
    }
    case 'seasons': {
      // Dört kart sırayla merdivene iner, sonra robot sevinir.
      const t=time%4.4, w=27; const lay=(c,X,Y)=>{ x.save(); x.translate(X,Y); if(c<0) cardBack(x,w); else cardFace(x,c,w); x.restore(); };
      lay(-1,66,8); [17,42,28,1].forEach((c,i)=>{ const u=Math.min(1,Math.max(0,(t-.3-i*.6)/.4)), e=u*u*(3-2*u); if(u>0) lay(c,66+(12-66)*e,8+(4+i*13-8)*e-Math.sin(e*Math.PI)*8); });
      draw(t>2.7?'robot-sevinc':'robot-merhaba',72,66-(t>2.7?Math.abs(Math.sin(t*6))*4:0),40); break;
    }
    case 'tiles': {
      // Aynı taşlar ikişer ikişer kalkar, altından robot çıkar.
      const t=time%4.6, s=24, K=['elma','h-kedi','roket','h-kedi','roket','elma'], at=[.6,1.3,2,1.3,2,.6]; x.fillStyle='#6d4325'; x.fillRect(10,16,80,56); const g=x.createLinearGradient(0,19,0,69); g.addColorStop(0,'#5cc4ff'); g.addColorStop(.6,'#d6f4ff'); g.addColorStop(.62,'#6fce5b'); g.addColorStop(1,'#2f8f45'); x.fillStyle=g; x.fillRect(13,19,74,50); draw('robot-sevinc',50,45,46+(t>2.6?Math.abs(Math.sin(t*6))*3:0));
      K.forEach((k,i)=>{ const u=(t-at[i])/.45, back=(t-4.1)/.4, on=back>0?Math.min(1,back):u<1?1:0; if(!on) return; x.save(); x.globalAlpha=back>0?on:u>0?1-u:1; drawStone(x,26+(i%3)*s,32+(i/3|0)*s-(u>0&&back<0?u*9:0),s,sprite(k),0); x.restore(); }); break;
    }
    case 'jigsaw': {
      // Parçalar sırayla yerine oturur, resim tamamlanınca robot sevinir.
      if(!puzzle3){ const c=document.createElement('canvas'); c.width=360; c.height=240; meadow(c.getContext('2d'),360,240); let n=0; puzzle3={c,K:cutPuzzle(3,2,()=>(n=(n*37+11)%97)/97)}; }
      const t=time%4.4, s=25; x.fillStyle='#6d4325'; x.fillRect(10,4,80,55); x.fillStyle='#efe1c4'; x.fillRect(12.5,6.5,75,50); [0,4,2,3,1,5].forEach((i,k)=>{ const u=Math.min(1,Math.max(0,(t-.2-k*.42)/.4)), e=u*u*(3-2*u), X=12.5+(i%3+.5)*s, Y=6.5+((i/3|0)+.5)*s; if(u>0) drawJig(x,puzzle3.c,puzzle3.K,3,2,i,X+(1-e)*(k%2?30:-30),Y+(1-e)*50-(t>3?Math.abs(Math.sin((t-i*.08)*6))*1.5:0),s); }); draw(t>2.9?'robot-sevinc':'robot-merhaba',50,81,32); break;
    }
    case 'yarn': {
      // İp ilk harften son harfe uzanır, kelime sarılınca robot sevinir.
      const t=time%4, u=Math.min(1,Math.max(0,(t-.6)/1.2)), done=t>2, e=u*2; for(let r=0;r<2;r++) for(let i=0;i<3;i++){ const on=r===0&&(done||i<=e+.1); drawPeg(x,20+i*30,22+r*28-(done&&!r?Math.abs(Math.sin((t-i*.12)*6))*2:0),11.5,on?(done?'#ff4d6d':'#b9a2ff'):null); drawLetter(x,(r?'BOE':'CAT')[i],20+i*30,22+r*28-(done&&!r?Math.abs(Math.sin((t-i*.12)*6))*2:0),14); } if(t>.5) drawYarn(x,{x:20,y:22},{x:20+30*e,y:22},13,3.4,done?'#ff4d6d':'#fff'); draw(done?'robot-sevinc':'robot-merhaba',50,81,32); break;
    }
    case 'lantern': {
      // Fenerler sırayla yanar, sonunda hepsi altın olur.
      const t=time%4.2, A=[1,0,2]; [0,1,2].forEach(i=>{ const X=20+i*30, a=Math.min(1,Math.max(0,(t-.5-i*.3)*4)), b=Math.min(1,Math.max(0,(t-2.2-i*.25)*4)); drawLantern(x,X,30-(b>=1?Math.abs(Math.sin((t-i*.25)*5))*3:0),28,b>0?2:a>0?A[i]:null,b>0?'ABC'[i]:'BKC'[i],b>0?b:a); }); draw(t>3?'robot-sevinc':'robot-merhaba',50,79,34); break;
    }
    case 'hogs': {
      // Yapraklar dağılır, altından sayı ve uyuyan kirpi çıkar.
      const t=time%4, a=Math.min(1,Math.max(0,(t-.6)*2.4)), b=Math.min(1,Math.max(0,(t-1.8)*2)); if(a>.3) drawNum(x,1,22,26,22*Math.min(1,(a-.3)*2)); drawPile(x,22,26,30,1-a);
      if(b>.1) drawHog(x,72,34,40*(.6+.4*b)); drawPile(x,72,34,44,1-b); if(b>=1){ const u=(t*.8)%1; x.globalAlpha=Math.sin(Math.PI*u); x.font='900 '+(7+5*u)+'px system-ui'; x.fillStyle='#fff'; x.strokeStyle='#1c1430'; x.lineWidth=2; x.strokeText('z',84+4*u,18-10*u); x.fillText('z',84+4*u,18-10*u); x.globalAlpha=1; } draw(b>=1?'robot-sevinc':'robot-merhaba',30,78,34); break;
    }
    case 'hoses': {
      // Hortum musluktan çiçeğe uzanır, su gelince çiçek açar.
      const t=time%3.6, u=Math.min(1,Math.max(0,(t-.4)/1.5)), open=Math.min(1,Math.max(0,(t-1.95)*2.2)), P=[[20,22],[20,46],[44,46],[44,22],[80,22],[80,46]], L=[24,24,24,36,24], out=[{x:20,y:22}]; let left=u*132; for(let i=0;i<5&&left>0;i++){ const k=Math.min(1,left/L[i]); out.push({x:P[i][0]+(P[i+1][0]-P[i][0])*k,y:P[i][1]+(P[i+1][1]-P[i][1])*k}); left-=L[i]; }
      drawHose(x,out,22,'#f4304c'); drawTap(x,20,20,26,'#f4304c'); drawBloom(x,80,48,22+10*open,'#f4304c',open); const on=open>0; draw(on?'robot-sevinc':'robot-merhaba',38,76-(on?Math.abs(Math.sin(t*7))*4:0),36); break;
    }
    case 'vines': {
      // Pil sallanır, sarmaşık kopar, pil robotun ellerine düşer.
      const t=time%3.6, cut=1.9, on=t<cut, a=.75*Math.cos(Math.min(t,cut)*3.31), u=Math.max(0,t-cut), L=36, bx=36+Math.sin(a)*L, by=4+Math.cos(a)*L, X=on?bx:bx+Math.min(u,.42)*22, Y=on?by:by+Math.min(u,.42)**2*190, done=u>.42;
      drawVine(x,Array.from({length:9},(_,i)=>({x:36+(on?bx-36:-2)*i/8,y:4+(on?by-4:18)*i/8})),13,0); if(!done) drawCell(x,X,Y,19,on?-a:-a+u*2); draw(done?'robot-sevinc':'robot-merhaba',68,76-(done?Math.abs(Math.sin(t*7))*4:0),38); break;
    }
    case 'pour': {
      // Kırmızı sıvı eğilen tüpten akar, öbür tüp dolunca mantarı kapanır.
      const t=time%4, E=v=>{ v=Math.min(1,Math.max(0,v)); return v*v*(3-2*v); }, go=E((t-.6)/.45), back=E((t-2)/.45), k=go*(1-back), u=Math.min(1,Math.max(0,(t-1.05)/.95)), s=17, by=72, done=t>2.05; x.beginPath(); x.roundRect(31,by,68,4.5,1.5); x.fillStyle='#9a5f30'; x.fill();
      drawVial(x,[[3,1],[1,2],[2,1]],89,by,s); if(u>0&&u<1){ x.fillStyle='#f4304c'; x.fillRect(64.2,18,1.8,by-22-u*10); } drawVial(x,[[0,3+u]],65,by,s,4,{cork:done}); const a=1.18*k, h=50, X=41+(65-41-Math.cos(a)*6.3-Math.sin(a)*h)*k, Y=by+(20-by+Math.cos(a)*h-Math.sin(a)*6.3)*k; drawVial(x,[[2,1],[1,1],[0,1-u]].filter(q=>q[1]>.02),X,Y,s,4,{tilt:a});
      draw(done?'robot-sevinc':'robot-merhaba',15,60-(done?Math.abs(Math.sin(t*7))*4:0),27); break;
    }
    case 'merge': {
      // İki Dünya değer, Neptün olur; robot yukarıda sevinir.
      const t=time%3.4, go=Math.min(1,Math.max(0,(t-.9)/.45)), on=go>=1, k=on?Math.min(1,(t-1.35)*5):0; x.fillStyle='#ffffff1e'; x.strokeStyle='#bfeaff'; x.lineWidth=1.4; x.lineJoin='round'; x.beginPath(); x.moveTo(20,34); x.lineTo(20,95); x.lineTo(80,95); x.lineTo(80,34); x.fill(); x.stroke();
      drawPlanet(x,6,66,81,13); drawPlanet(x,2,27.5,88,6.5); drawPlanet(x,1,52.5,60,5); if(!on){ drawPlanet(x,3,41,86,8.4); drawPlanet(x,3,40,33+44.5*go*go*.82,8.4); } else { if(t<1.8){ x.globalAlpha=1-(t-1.35)/.45; x.strokeStyle='#9fd0ff'; x.lineWidth=1.6; x.beginPath(); x.arc(41,79,11+(t-1.35)*26,0,7); x.stroke(); x.globalAlpha=1; } drawPlanet(x,4,41,82.5,8+3.4*k); }
      draw(on?'robot-sevinc':'robot-merhaba',40,15-(on?Math.abs(Math.sin(t*7))*3:0),26); break;
    }
    case 'cargo': {
      // Paket ambardaki boşluğa iner, dolan sıra balonlarla uçar.
      const t=time%4.2, s=9.4, X=c=>31+c*s, Y=r=>78-r*s, go=Math.min(1,Math.max(0,(t-.5)/1.1)), on=go>=1, up=t>2?(t-2)*(t-2)*26:0, y=6-go*5;
      x.fillStyle='#1b8fb0'; x.fillRect(-20,84,160,30); x.fillStyle='#d9412f'; x.strokeStyle='#1c1430'; x.lineWidth=1.2; x.lineJoin='round'; x.beginPath(); x.moveTo(8,50); x.lineTo(98,48); x.lineTo(87,92); x.lineTo(20,92); x.closePath(); x.fill(); x.stroke(); x.fillStyle='#12303f'; x.fillRect(X(0)-1,Y(6),s*5+2,s*6+1);
      drawGift(x,2,[[0,0],[1,0],[2,0]],X(1.5),Y(.5),s); drawGift(x,5,[[0,0]],X(4.5),Y(.5),s); if(up<120){ drawGift(x,0,[[0,0],[1,0]],X(1),Y(1.5)-up,s); drawGift(x,1,[[0,0]],X(4.5),Y(1.5)-up,s); }
      drawGift(x,3,[[0,0],[0,1],[1,0]],X(3),Y(y+1)-(on?up:0),s); if(on&&t>1.9) [[.5,'#ffd84d'],[2,'#19b5b5'],[3.5,'#8d54e8'],[4.5,'#ff7a2f']].forEach(([c,k])=>{ x.strokeStyle='#fff'; x.lineWidth=.6; x.beginPath(); x.moveTo(X(c),Y(2)-up); x.lineTo(X(c),Y(3)-up); x.stroke(); x.fillStyle=k; x.beginPath(); x.ellipse(X(c),Y(3.4)-up,3.6,4.4,0,0,7); x.fill(); });
      if(!on){ x.strokeStyle='#ffd35a'; x.lineWidth=.9; x.beginPath(); x.moveTo(X(3)-6,Y(y+2)); x.lineTo(X(3)-3,Y(y+2)-7); x.moveTo(X(3)+6,Y(y+2)); x.lineTo(X(3)+3,Y(y+2)-7); x.stroke(); } draw(on?'robot-sevinc':'robot-merhaba',X(3),Math.max(2,Y(y+2)-20)-(on?4+Math.abs(Math.sin(t*7))*3:0),24); break;
    }
    case 'tower': {
      // Kat kancadan düşer, kulenin üstüne oturur; robot kancada sevinir.
      const t=time%3.4, s=10.6, go=Math.min(1,Math.max(0,(t-1.1)/.4)), on=go>=1, sw=Math.sin(Math.min(t,1.1)/1.1*4.71+1.57)*18, X=50+(t<1.1?sw:0), hit=on?Math.max(0,1-(t-1.5)*4)*2:0;
      [[1,67],[0,52],[4,37]].forEach(([k,y])=>drawFloor(x,k,50,y+hit+8,s)); const y=t<1.1?14.6+8:14.6+(22+8-22.6)*go*go+8; const hy=22.6-15.2-7, up=on?Math.min(14,(t-1.5)*9):0;
      drawFloor(x,2,X,y+hit*.6,s,t<1.1?-sw*.004:0); x.strokeStyle='#1c1430'; x.lineWidth=.9; x.beginPath(); x.moveTo(X,-4); x.lineTo(X,3-up); if(t<1.1){ x.lineTo(X-10,8); x.moveTo(X,3); x.lineTo(X+10,8); } x.stroke(); draw(on?'robot-sevinc':'robot-merhaba',on?20:18,44-(on?Math.abs(Math.sin(t*7))*4:0),26); break;
    }
    case 'blocks': {
      // Uzun blok boşluğa oturur, sıra çiçek açıp kalkar.
      const t=time%4.6, s=7.4, X=c=>39+c*s, Y=r=>9+r*s, k=Math.min(1,Math.max(0,(t-.6)/.9)), e=k*k*(3-2*k), gone=Math.min(1,Math.max(0,(t-2)/.7));
      x.beginPath(); x.roundRect(32.7,2.7,64.4,64.4,4); x.fillStyle='#54301a'; x.fill(); for(let i=0;i<64;i++){ x.fillStyle='#c99a5e'; x.fillRect(X(i%8)-3.4,Y(i>>3)-3.4,6.8,6.8); }
      [[7,0,4],[7,1,4],[6,0,4],[7,5,1],[7,6,1],[7,7,1],[6,7,1],[2,0,2],[2,1,2],[3,1,2],[0,6,6],[0,7,6],[1,6,6],[1,7,6]].forEach(([r,c,k])=>drawBlock(x,X(c),Y(r),s,k)); [[5,0,0],[5,1,0],[5,2,3],[5,6,5],[5,7,5]].forEach(([r,c,k])=>{ if(gone<1) drawBlock(x,X(c),Y(r)-gone*9,s*(1-gone),k); });
      if(gone<1) for(let c=0;c<3;c++) drawBlock(x,(10+c*s)+(X(3+c)-10-c*s)*e,(62)+(Y(5)-62)*e-Math.sin(e*3.14)*9-gone*9,s*(1-gone),6); draw(t>2?'robot-sevinc':'robot-merhaba',17,30-(t>2?Math.abs(Math.sin(t*7))*4:0),28); break;
    }
    case 'sudoku': {
      // Eksik iki taş sırayla yerine oturur.
      const t=time%4.4, N=['elma','limon','uzum','karpuz'], S=[1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1], X=i=>43+(i%4)*15.4, Y=i=>13.5+(i>>2)*15.4, fly=(i,a)=>{ const k=Math.min(1,Math.max(0,(t-a)/.6)), e=k*k*(3-2*k); drawTile(x,18+(X(i)-18)*e,24+(Y(i)-24)*e-Math.sin(e*3.14)*8,15,S[i],N[S[i]-1],true); };
      x.beginPath(); x.roundRect(33.5,4,65,65,4); x.fillStyle='#54301a'; x.fill(); S.forEach((v,i)=>{ x.fillStyle=(i>>3)+(i%4>>1)===1?'#b98050':'#e6c998'; x.fillRect(X(i)-7.2,Y(i)-7.2,14.4,14.4); if(i!==6&&i!==9) drawTile(x,X(i),Y(i),15,v,N[v-1]); });
      if(t>.3) fly(6,.7); if(t>1.5) fly(9,1.9); const done=t>2.6; draw(done?'robot-sevinc':'robot-merhaba',17,54-(done?Math.abs(Math.sin(t*7))*4:0),29); break;
    }
    case 'four': {
      // Son sarı misket düşer, çapraz dörtlü tamamlanır.
      const t=time%4, X=c=>44+c*12.6, Y=r=>66-r*12.6, fall=Math.min(1,Math.max(0,(t-1)/.45)), done=t>1.6&&t<3.7, N=[[0,0,1],[1,0,1],[1,1,0],[2,0,1],[2,1,1],[2,2,0],[3,0,0],[3,1,1],[3,2,1],[0,1,1]];
      x.beginPath(); x.roundRect(35,71.5,68,5,2); x.fillStyle='#8d5a30'; x.fill(); for(let c=0;c<5;c++){ x.beginPath(); x.roundRect(X(c)-6,8,12,65,3.5); x.fillStyle='#ffffff48'; x.fill(); x.strokeStyle='#ffffff90'; x.lineWidth=.8; x.stroke(); }
      for(const [c,r,k] of N) drawMarble(x,k,X(c),Y(r),5.4); if(t>.5) drawMarble(x,0,X(3),fall?6+(Y(3)-6)*fall*fall:6,5.4); drawMarble(x,0,X(1),Y(1),5.4);
      if(done){ x.lineCap='round'; for(const [c,w] of [['#1c1430',2.6],['#7dff9b',1.5]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(X(0),Y(0)); x.lineTo(X(3),Y(3)); x.stroke(); } } drawMarble(x,0,X(0),Y(0),5.4);
      draw(done?'robot-sevinc':'robot-merhaba',16,46-(done?Math.abs(Math.sin(t*7))*4:0),30); break;
    }
    case 'harvest': {
      // Elma ile limon yer değiştirir, üç elma yan yana gelip sepete uçar.
      const t=time%4, k=Math.min(1,Math.max(0,(t-.9)/.3)), go=Math.min(1,Math.max(0,(t-1.5)/.6)), u=go*go*(3-2*go), X=i=>38+i*15, Y=j=>12+j*15, F=['limon','üzüm','elma','karpuz'], N=[[3,1,0,1],[0,3,2,0],[2,2,0,3],[1,0,3,1]];
      x.beginPath(); x.roundRect(28.5,2.5,64,64,5); x.fillStyle='#8f5c30'; x.fill(); x.strokeStyle='#e0ad72'; x.lineWidth=2; x.stroke(); for(let j=0;j<4;j++) for(let i=0;i<4;i++){ x.beginPath(); x.roundRect(X(i)-6.7,Y(j)-6.7,13.4,13.4,3); x.fillStyle='#2a120650'; x.fill(); }
      for(let j=0;j<4;j++) for(let i=0;i<4;i++){ const f=N[j][i], win=j===2&&i<2||j===1&&i===2; let px=X(i), py=Y(j), s=13; if(j===1&&i===2) py=Y(1+k); if(j===2&&i===2) py=Y(2-k); if(win&&go){ px+=(20-px)*u; py+=(58-py)*u-Math.sin(u*Math.PI)*10; s*=1-.5*u; if(go===1) continue; } draw(F[f],px,py,s); }
      const glad=t>1.8&&t<3.4; draw(glad?'robot-sevinc':'robot-merhaba',14,38-(glad?Math.abs(Math.sin(t*7))*4:0),26); draw('hasat',20,61,20); break;
    }
    case 'cubes': {
      // Küpler sağa kayar, iki sekiz çarpışıp on altı olur, robot sevinir.
      const t=time%4, go=Math.min(1,Math.max(0,(t-1)/.35)), k=1-(1-go)**3, hit=t>1.35, pop=hit&&t<1.7?Math.sin((t-1.35)/.35*Math.PI):0, X=i=>36+i*15.5, Y=j=>13.5+j*15.5;
      x.beginPath(); x.roundRect(27,4.5,64.5,64.5,5); x.fillStyle='#12407c'; x.fill(); x.strokeStyle='#e8f6ff'; x.lineWidth=1.4; x.stroke(); for(let j=0;j<4;j++) for(let i=0;i<4;i++){ x.beginPath(); x.roundRect(X(i)-6.9,Y(j)-6.9,13.8,13.8,2.4); x.fillStyle='#ffffff1e'; x.fill(); }
      for(const [a,b,j,v] of [[0,3,0,32],[1,2,2,4],[2,3,2,2],[0,3,3,64]]) drawCube(x,X(a+(b-a)*k),Y(j),13.8,v);
      if(!hit) drawCube(x,X(0+2*k),Y(1),13.8,8); drawCube(x,X(1+2*k),Y(1),13.8*(1+pop*.25),hit?16:8); draw(hit&&t<3?'robot-sevinc':'robot-tamam',13,46-(hit&&t<3?Math.abs(Math.sin(t*7))*5:0),27); break;
    }
    case 'snake': {
      // Konvoy kıvrılarak gider, yoldaki küçük robotu alınca kuyruğa bir robot daha takılır.
      const t=time%6, p=u=>[50+34*Math.sin(u),37+17*Math.sin(u*2)], u0=t/6*Math.PI*2, meet=2.2, k=meet/6*Math.PI*2, n=t>meet?5:4;
      if(t<meet){ const [a,b]=p(k); drawMini(x,a,b-Math.abs(Math.sin(time*4))*2,5.4,MINIS[7],{t:time,wave:true}); }
      x.beginPath(); for(let i=0;i<=n*4;i++){ const [a,b]=p(u0-i*.075); i?x.lineTo(a,b):x.moveTo(a,b); } x.lineJoin='round'; x.strokeStyle='#1c1430'; x.lineWidth=3.4; x.stroke(); x.strokeStyle='#5ff4ff'; x.lineWidth=1.5; x.stroke();
      for(let i=n;i>0;i--){ const [a,b]=p(u0-i*.3); drawMini(x,a,b,4.8,MINIS[i===5?7:i-1],{t:time+i}); } { const [a,b]=p(u0); draw(t>meet&&t<meet+1?'robot-sevinc':'robot-tamam',a,b-3,23); } break;
    }
    case 'pamper': {
      // Biberon bebek robota gelir, robot sevinir, kalpler uçuşur.
      x.fillStyle='#bfe6f2'; x.fillRect(0,0,100,100); x.fillStyle='rgba(255,255,255,.35)'; for(let i=0;i<8;i++) x.fillRect(i*14,0,7,74); x.fillStyle='#fffaf0'; x.fillRect(0,56,100,20); x.fillStyle='#e0a066'; x.fillRect(0,74,100,26); x.fillStyle='#6fc4ea'; x.beginPath(); x.ellipse(50,88,36,9,0,0,7); x.fill(); x.fillStyle='#ffd24a'; x.beginPath(); x.ellipse(50,88,23,5.6,0,0,7); x.fill();
      const u=(time*.26)%1, w=Math.min(1,u/.3), k=w*w*(3-2*w), joy=u>.62, X=92-30*k+(joy?(u-.62)*110:0), Y=74-26*k; draw(joy?'robot-sevinc':'robot-merhaba',46,60-(joy?Math.abs(Math.sin(time*9))*5:0),52,joy?.07*Math.sin(time*9):0); x.save(); x.translate(X,Y); x.rotate(-.9*k); x.fillStyle='#fff'; x.beginPath(); x.roundRect(-5.5,-6,11,17,3.5); x.fill(); x.fillStyle='#8fd0ff'; x.fillRect(-5.5,1,11,4); x.fillStyle='#ff8fb8'; x.beginPath(); x.roundRect(-4.6,-9.5,9.2,4,1.4); x.fill(); x.fillStyle='#ffcfa8'; x.beginPath(); x.ellipse(0,-11.5,2.4,3.2,0,0,7); x.fill(); x.restore();
      if(joy) for(let i=0;i<4;i++){ const p=((u-.62)/.38+i*.2)%1, a=22+i*17, b=50-p*36, r=4*Math.sin(p*3.14); x.fillStyle='#ff5f94'; x.beginPath(); x.moveTo(a,b+r); x.bezierCurveTo(a-r*1.6,b,a-r*.8,b-r*1.2,a,b-r*.4); x.bezierCurveTo(a+r*.8,b-r*1.2,a+r*1.6,b,a,b+r); x.fill(); } break;
    }
    case 'bistro': {
      // Malzemeler sırayla hamura düşer, pizza tamamlanır.
      const g=x.createLinearGradient(0,0,0,70); g.addColorStop(0,'#8fd6ff'); g.addColorStop(1,'#e6f8ff'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#7cc04a'; x.beginPath(); x.ellipse(50,66,80,22,0,0,7); x.fill(); const u=(time*.24)%1, ok=u>.78; draw(ok?'robot-sevinc':'robot-merhaba',50,34-(ok?Math.abs(Math.sin(time*9))*4:0),50,ok?.06*Math.sin(time*9):0); x.fillStyle='#fff'; for(const [a,b,r] of [[42,8,5],[50,5,6.5],[58,8,5]]){ x.beginPath(); x.arc(a,b-(ok?Math.abs(Math.sin(time*9))*4:0),r,0,7); x.fill(); }
      x.fillStyle='#e8bd80'; x.fillRect(0,58,100,34); x.fillStyle='#fdfaf0'; x.fillRect(0,92,100,8); x.fillStyle='#2fa8b8'; for(let i=0;i<10;i+=2) x.fillRect(i*10,92,10,8); const disc=(c,r)=>{ x.fillStyle=c; x.beginPath(); x.ellipse(50,75,r,r*.5,0,0,7); x.fill(); }; disc('#d99a48',28); disc('#f4cb86',26.5); if(u>.18) disc('#e0402c',22); if(u>.36) disc('#ffd65a',20.5);
      for(let i=0;i<7;i++){ const p=(u-.44-i*.035)/.1; if(p<0) continue; const a=i*2.4, r=16*Math.sqrt((i+.5)/7), q=Math.min(1,p), X=50+Math.cos(a)*r, Y=75+Math.sin(a)*r*.5-(1-q*q)*42; x.fillStyle=i%2?'#e0341f':'#3f4a2a'; x.beginPath(); x.ellipse(X,Y,i%2?4:2.6,i%2?2.4:2,0,0,7); x.fill(); x.fillStyle=i%2?'#ff8a68':'#e8402f'; x.beginPath(); x.ellipse(X,Y,i%2?2.6:1,i%2?1.5:.8,0,0,7); x.fill(); } break;
    }
    case 'cottage': {
      // Robot koltuğu taşır, oda dolunca lamba yanar.
      const g=x.createLinearGradient(0,0,0,70); g.addColorStop(0,'#7cc9ff'); g.addColorStop(1,'#e2f6ff'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#7cc04a'; x.fillRect(0,86,100,14); x.fillStyle='#d8482f'; x.beginPath(); x.moveTo(6,34); x.lineTo(20,12); x.lineTo(80,12); x.lineTo(94,34); x.fill(); x.fillStyle='#fff6e6'; x.fillRect(12,34,76,54);
      const u=(time*.2)%1, on=u>.55&&u<.96, c=on?'#ffbd92':'#c98a68'; x.fillStyle=c; x.fillRect(15,38,70,46); x.fillStyle='#b97a48'; x.fillRect(15,80,70,5); x.fillStyle='#8fd6ff'; x.fillRect(22,46,14,14); x.strokeStyle='#fff'; x.lineWidth=1.6; x.strokeRect(22,46,14,14); x.beginPath(); x.moveTo(29,46); x.lineTo(29,60); x.moveTo(22,53); x.lineTo(36,53); x.stroke(); if(on){ const l=x.createRadialGradient(62,46,2,62,54,30); l.addColorStop(0,'rgba(255,232,150,.95)'); l.addColorStop(1,'rgba(255,232,150,0)'); x.fillStyle=l; x.fillRect(32,38,53,46); } x.fillStyle=on?'#ffe07a':'#d8b070'; x.beginPath(); x.moveTo(57,48); x.lineTo(60,42); x.lineTo(64,42); x.lineTo(67,48); x.fill();
      const w=Math.min(1,u/.45), X=16+44*w, put=u>.5, sx=put?64:X, sy=put?80-Math.max(0,.56-u)*250:42; x.save(); x.globalAlpha=u>.96?(1-u)/.04:1; x.fillStyle='#ff7a4a'; x.beginPath(); x.roundRect(sx-13,sy-13,26,9,4); x.fill(); x.fillStyle='#ff9a6a'; x.beginPath(); x.roundRect(sx-11,sy-7,22,5,2); x.fill(); x.fillStyle='#e8602f'; x.beginPath(); x.roundRect(sx-15,sy-9,5,9,2); x.roundRect(sx+10,sy-9,5,9,2); x.fill(); x.restore();
      draw('robot-merhaba',put?42:X,64-Math.abs(Math.sin(time*(put?5:8)))*2,32,0); break;
    }
    case 'orchard': {
      // Filiz büyür, havuç olgunlaşır, robot onu toplar.
      const g=x.createLinearGradient(0,0,0,60); g.addColorStop(0,'#7cc9ff'); g.addColorStop(1,'#e2f6ff'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#ffe07a'; x.beginPath(); x.arc(82,16,8,0,7); x.fill(); x.fillStyle='#7cc04a'; x.beginPath(); x.ellipse(24,58,50,18,0,0,7); x.ellipse(84,60,46,16,0,0,7); x.fill(); x.fillStyle='#d8b07a'; x.fillRect(0,58,100,42); x.fillStyle='#a8683a'; x.beginPath(); x.roundRect(4,74,92,20,3); x.fill(); x.fillStyle='#5a3820'; x.beginPath(); x.roundRect(7,72,86,10,4); x.fill();
      const u=(time*.22)%1; for(let i=0;i<4;i++){ const X=18+i*21, k=Math.max(0,Math.min(1,(u-.05-i*.03)/.4)), up=i===2?0:Math.max(0,Math.min(1,(u-.62-i*.08)/.12)), a=up>0&&u>.95?(1-u)/.05:1; if(k<=0) continue; x.save(); x.globalAlpha=a; x.translate(X,76-up*20); x.fillStyle='#ff8a2a'; x.beginPath(); x.moveTo(-5*k,0); x.quadraticCurveTo(0,-4*k,5*k,0); x.quadraticCurveTo(3*k,9*k*Math.max(.25,up),0,16*k*Math.max(.2,up)); x.quadraticCurveTo(-3*k,9*k*Math.max(.25,up),-5*k,0); x.fill(); x.fillStyle='#4fae3a'; for(const q of [-.55,0,.55]){ x.save(); x.rotate(q+.1*Math.sin(time*3+i)); x.beginPath(); x.ellipse(0,-9*k,2.4*k,8*k,0,0,7); x.fill(); x.restore(); } x.restore(); }
      draw('robot-merhaba',20+60*Math.max(0,Math.min(1,(u-.55)/.4)),46-Math.abs(Math.sin(time*6))*2,36,0); if(u>.18&&u<.5) for(let i=0;i<9;i++){ const v=(time*1.6+i*.21)%1; x.fillStyle='rgba(90,180,255,.85)'; x.beginPath(); x.ellipse(14+i*9,50+v*22,1,2.4,0,0,7); x.fill(); } break;
    }
    case 'hilltop': {
      // Robot tepeden tepeye gider, vardığı fener turkuaza döner.
      const g=x.createLinearGradient(0,0,0,60); g.addColorStop(0,'#ff9f5a'); g.addColorStop(1,'#ffe6b0'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#fff0b8'; x.beginPath(); x.arc(80,18,9,0,7); x.fill();
      const u=(time*.16)%1, H=[[18,62],[50,50],[82,62]], hill=(X,Y,c)=>{ x.fillStyle=c; x.beginPath(); x.ellipse(X,Y+34,26,34,0,0,7); x.fill(); }; hill(50,50,'#6fae45'); hill(18,62,'#5d9d3c'); hill(82,62,'#5d9d3c'); x.fillStyle='#4c8a33'; x.fillRect(0,90,100,10);
      H.forEach(([X,Y],i)=>{ const on=u>.12+i*.3&&u<.97, c=on?'25,227,242':'150,90,235', G=x.createRadialGradient(X,Y-19,1,X,Y-19,17); G.addColorStop(0,`rgba(${c},.9)`); G.addColorStop(1,`rgba(${c},0)`); x.fillStyle=G; x.fillRect(X-18,Y-38,36,36); x.fillStyle='#5b4632'; x.fillRect(X-1.3,Y-15,2.6,17); x.fillStyle=`rgb(${c})`; x.beginPath(); x.arc(X,Y-19,4.6,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(X-1.5,Y-20.5,1.3,0,7); x.fill(); });
      const k=Math.min(1.999,Math.max(0,(u-.12)/.3)), i=k|0, f=Math.min(1,(k-i)*1.25), a=H[i], b=H[i+1], win=u>.76; draw(win?'robot-sevinc':'robot-merhaba',a[0]+(b[0]-a[0])*f+7,a[1]+(b[1]-a[1])*f-Math.sin(f*Math.PI)*-6-6-Math.abs(Math.sin(time*(win?7:9)))*(win?6:2),30,0); break;
    }
    case 'caravan': {
      // Kamyonet pilleri toplar, kasabada bir ev yükselir.
      const g=x.createLinearGradient(0,0,0,60); g.addColorStop(0,'#ffa866'); g.addColorStop(1,'#ffedc0'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#fff0b8'; x.beginPath(); x.arc(80,18,9,0,7); x.fill();
      x.fillStyle='#6fae45'; x.beginPath(); x.ellipse(50,82,80,34,0,0,7); x.fill(); x.fillStyle='#d9b27a'; x.beginPath(); x.moveTo(0,76); x.quadraticCurveTo(50,68,100,76); x.lineTo(100,90); x.quadraticCurveTo(50,82,0,90); x.fill(); const u=(time*.17)%1, X=8+u*66, up=Math.max(0,Math.min(1,(u-.78)/.12));
      x.save(); x.translate(84,70); x.scale(1,up||.02); x.fillStyle='#fff6e2'; x.fillRect(-11,-20,22,20); x.fillStyle='#16a5b8'; x.beginPath(); x.moveTo(-14,-19); x.lineTo(0,-32); x.lineTo(14,-19); x.fill(); x.fillStyle='#ffd35a'; x.fillRect(-8,-15,6,6); x.fillStyle='#8a5a34'; x.fillRect(2,-12,6,12); x.restore();
      for(let i=0;i<4;i++){ const px=20+i*13; if(X+6>px) continue; x.fillStyle='#38415f'; x.fillRect(px-1.6,70+Math.sin(time*4+i)*1.4,3.2,2); x.fillStyle='#ffcb2e'; x.beginPath(); x.roundRect(px-3,72+Math.sin(time*4+i)*1.4,6,9,1.6); x.fill(); } draw('pil-kervani',X,70-Math.abs(Math.sin(time*11))*1.2,44,Math.sin(time*9)*.02); if(up>.9) draw('robot-sevinc',56,64-Math.abs(Math.sin(time*7))*6,28,0); break;
    }
    case 'warden': {
      // Fıskiye mor robotları ıslatır, geri dönerler.
      const g=x.createLinearGradient(0,0,0,60); g.addColorStop(0,'#f59a6a'); g.addColorStop(1,'#ffe2bd'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#fff0b8'; x.beginPath(); x.arc(80,18,9,0,7); x.fill();
      x.fillStyle='#64a441'; x.beginPath(); x.ellipse(50,84,84,38,0,0,7); x.fill(); x.fillStyle='#d9b27a'; x.beginPath(); x.moveTo(0,74); x.lineTo(100,66); x.lineTo(100,82); x.lineTo(0,90); x.fill(); const u=(time*.2)%1;
      for(let i=0;i<2;i++){ const v=(u+i*.5)%1, wet=v>.5, X=wet?46+(v-.5)*130:104-v*116, Y=66-(X-50)*.06-Math.abs(Math.sin(time*9+i))*2; x.save(); x.translate(X,Y); x.scale(wet?-1:1,1); x.fillStyle='#7d4be0'; x.beginPath(); x.roundRect(-6,-8,12,16,5); x.fill(); x.fillStyle='#9a6cf0'; x.beginPath(); x.roundRect(-7.5,-20,15,12,5); x.fill(); x.fillStyle='#1a1433'; x.beginPath(); x.roundRect(-6.5,-17.5,10,7,3); x.fill(); x.fillStyle='#ffd05a'; for(const q of [-4,0]){ x.beginPath(); x.arc(q,-14,1.2,0,7); x.fill(); } x.restore(); }
      draw('vadi-bekcisi',30,62,44,0); x.fillStyle='rgba(120,215,255,.9)'; for(let i=0;i<16;i++){ const v=(time*.9+i/16)%1, s=i%2?1:.6; x.beginPath(); x.arc(30+v*40*s,48-Math.sin(v*Math.PI)*22+v*24,1.5,0,7); x.fill(); } draw('robot-merhaba',11,72-Math.abs(Math.sin(time*5))*2,28,0); break;
    }
    case 'glimmer': {
      // Çalıdan çıkan yaratık robotun fenerini izler, kalbi dolar.
      const g=x.createLinearGradient(0,0,0,100); g.addColorStop(0,'#1b2356'); g.addColorStop(.55,'#23407a'); g.addColorStop(.56,'#1f6a4a'); g.addColorStop(1,'#12402f'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='#fff3c4'; x.beginPath(); x.arc(80,17,8,0,7); x.fill(); for(let i=0;i<9;i++){ x.globalAlpha=.4+.6*Math.abs(Math.sin(time*1.6+i*1.7)); x.fillStyle=i%2?'#fff':'#d8ff7a'; x.beginPath(); x.arc((i*37+8)%100,i%2?6+(i*13)%34:62+(i*17)%32,i%2?.8:1.4,0,7); x.fill(); } x.globalAlpha=1;
      const u=(time*.2)%1, ball=(X,Y,r,c)=>{ x.fillStyle=c; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); }, sh=u<.2?Math.sin(time*36)*1.4:0; for(const [a,b,r] of [[-9,3,9],[9,3,9],[0,-4,11]]) ball(20+a+sh,66+b,r,'#2f8a54'); for(let i=0;i<6;i++) ball(12+i*3.4+sh,58+(i*7)%13,1.5,['#ff6f8e','#ffd05a','#7fd8ff'][i%3]);
      const rx=78-Math.max(0,Math.min(1,(u-.1)/.25))*26+Math.max(0,(u-.55)/.45)*30, px=u<.2?24:u<.55?34:34+(u-.55)/.45*30, lamp=x.createRadialGradient(rx-8,78,2,rx-8,78,26); lamp.addColorStop(0,'rgba(255,226,130,.75)'); lamp.addColorStop(1,'rgba(255,226,130,0)'); x.fillStyle=lamp; x.fillRect(0,40,100,60); draw('robot-merhaba',rx,68-Math.abs(Math.sin(time*7))*1.5,34,0);
      if(u>.12){ const y=74-Math.abs(Math.sin(time*(u>.55?9:4)))*(u>.55?5:1.5), k=Math.min(1,(u-.12)/.08); x.save(); x.translate(px,y); x.scale(k,k); for(const s of [-1,1]){ x.save(); x.rotate(s*.25); x.fillStyle='#ff9fc4'; x.beginPath(); x.ellipse(s*3,-12,2.6,7,0,0,7); x.fill(); x.fillStyle='#ffd6e6'; x.beginPath(); x.ellipse(s*3,-12,1.2,4.6,0,0,7); x.fill(); x.restore(); } ball(0,0,9.5,'#ff9fc4'); for(const s of [-1,1]){ ball(s*3.6,-.5,1.9,'#1a1c3a'); ball(s*3.6+.6,-1.2,.7,'#fff'); ball(s*6,2.6,1.4,'#ff6f9a'); } x.strokeStyle='#1a1c3a'; x.lineWidth=.9; x.beginPath(); x.arc(0,2,1.6,.2,2.9); x.stroke(); x.restore(); if(u>.36){ const r=3.4+.4*Math.sin(time*8), Y=y-24; x.fillStyle='#ff5a86'; x.beginPath(); x.moveTo(px,Y+r); x.bezierCurveTo(px-r*1.7,Y,px-r*.9,Y-r*1.3,px,Y-r*.45); x.bezierCurveTo(px+r*.9,Y-r*1.3,px+r*1.7,Y,px,Y+r); x.fill(); } } break;
    }
    case 'beacon': {
      // Robot anahtarı alır, kapı açılır, fener yanıp döner.
      const g=x.createLinearGradient(0,0,0,100); g.addColorStop(0,'#123a78'); g.addColorStop(1,'#1f9bd0'); x.fillStyle=g; x.fillRect(0,0,100,100); const u=(time*.22)%1, lit=u>.62; x.fillStyle='#f2d999'; x.beginPath(); x.ellipse(50,86,58,24,0,0,7); x.fill(); x.fillStyle='#6cc04a'; x.beginPath(); x.ellipse(50,86,51,19,0,0,7); x.fill(); x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=1.4; for(let i=0;i<3;i++){ const y=48+i*6; x.beginPath(); for(let a=0;a<=100;a+=5) x.lineTo(a,y+Math.sin(a*.2+time*2+i)*1.2); x.stroke(); }
      if(lit){ x.save(); x.translate(74,26); for(const s of [0,Math.PI]){ x.rotate(s+Math.sin(time*1.6)*.35); const b=x.createRadialGradient(0,0,2,0,0,80); b.addColorStop(0,'rgba(255,232,140,.95)'); b.addColorStop(1,'rgba(255,232,140,0)'); x.fillStyle=b; x.beginPath(); x.moveTo(0,0); x.lineTo(-85,-20); x.lineTo(-85,20); x.fill(); } x.restore(); }
      const q=(c,...p)=>{ x.fillStyle=c; x.beginPath(); for(const [a,b] of p) x.lineTo(a,b); x.fill(); }; q('#fbfaf5',[68,32],[80,32],[84,78],[64,78]); q('#e2463c',[67,42],[81,42],[82,53],[66,53]); q('#e2463c',[65.2,64],[82.8,64],[84,78],[64,78]); x.fillStyle=lit?'#ffe14a':'#6d7fa8'; x.fillRect(69.5,21,9,10); x.fillStyle='#38415f'; x.fillRect(65,30,18,2.6); q('#e2463c',[66,21],[82,21],[74,11]);
      const X=14+Math.min(1,u/.62)*38, has=u>.28; x.save(); x.translate(has?X+4:31,has?40:66+Math.sin(time*4)*2); x.rotate(-.7); x.strokeStyle='#ffc02e'; x.lineWidth=3; x.lineCap='round'; x.beginPath(); x.arc(-4,0,3.2,0,7); x.moveTo(-.6,0); x.lineTo(8,0); x.moveTo(5,0); x.lineTo(5,3); x.moveTo(8,0); x.lineTo(8,3.4); if(!lit) x.stroke(); x.restore(); draw(lit?'robot-sevinc':'robot-merhaba',X,68-Math.abs(Math.sin(time*(lit?7:9)))*(lit?6:2),34,Math.sin(time*5)*.05); break;
    }
    case 'voxel': {
      // Adada küpler sırayla düşüp ev olur, robot yanında zıplar.
      const g=x.createLinearGradient(0,0,0,100); g.addColorStop(0,'#3d8fe8'); g.addColorStop(1,'#d2ecff'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<3;i++){ const a=(i*47+time*5)%140-20, b=14+i*9; x.beginPath(); x.ellipse(a,b,12,4,0,0,7); x.ellipse(a+4,b-3,6,4,0,0,7); x.fill(); }
      const quad=(c,...p)=>{ x.fillStyle=c; x.beginPath(); for(const [a,b] of p) x.lineTo(a,b); x.closePath(); x.fill(); }, box=(a,b,c,s)=>{ const h=s*.5; quad(c,[a,b-s],[a+s*.87,b-h],[a,b],[a-s*.87,b-h]); quad('rgba(255,255,255,.35)',[a,b-s],[a+s*.87,b-h],[a,b],[a-s*.87,b-h]); quad(c,[a-s*.87,b-h],[a,b],[a,b+s],[a-s*.87,b+h]); quad(c,[a,b],[a+s*.87,b-h],[a+s*.87,b+h],[a,b+s]); quad('rgba(0,0,0,.22)',[a,b],[a+s*.87,b-h],[a+s*.87,b+h],[a,b+s]); };
      quad('#8a5a34',[4,74],[50,96],[96,74],[70,96],[50,104],[30,96]); quad('#6fc046',[50,50],[97,73],[50,96],[3,73]); const u=(time*.30)%1*13, L=[[0,0,0,'#c98a4b'],[1,0,0,'#c98a4b'],[0,1,0,'#c98a4b'],[1,1,0,'#ffc933'],[0,0,1,'#c98a4b'],[1,0,1,'#6fd8f2'],[0,1,1,'#6fd8f2'],[1,1,1,'#c98a4b'],[.5,.5,2,'#e2553f']], s=11;
      L.forEach(([a,b,y,c],i)=>{ const d=u-i; if(d<0) return; const f=d<1?(1-d)*(1-d)*34:0; x.globalAlpha=Math.min(1,d*3); box(62+(a-b)*s*.87,70+(a+b)*s*.5-y*s-f,c,s); x.globalAlpha=1; }); draw('robot-merhaba',26,64-Math.abs(Math.sin(time*4))*3,34,Math.sin(time*3)*.06); break;
    }
    case 'halo': {
      // Robotun çevresinde fenerler döner; gölge yaklaşır, ışık değince ateş böceğine dönüşür.
      const u=(time*.34)%1, glow=(a,b,r,c)=>{ const g=x.createRadialGradient(a,b,0,a,b,r); g.addColorStop(0,c); g.addColorStop(1,'rgba(255,200,80,0)'); x.fillStyle=g; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }, dot=(a,b,r,c)=>{ x.fillStyle=c; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }; for(let i=0;i<22;i++) dot((i*37)%100,(i*53)%100,1.3,['#ffffff','#ff9fd0','#9fb4ff'][i%3]); glow(50,54,46,'rgba(255,214,110,.75)');
      const shade=(a,b,r,c)=>{ x.fillStyle=c; x.beginPath(); for(let i=0;i<=28;i++){ const q=i/28*Math.PI*2, z=r*(i%2?1.18:.95); x.lineTo(a+Math.cos(q)*z,b+Math.sin(q)*z); } x.fill(); for(const s of [-1,1]){ dot(a+s*r*.38,b-r*.1,r*.30,'#fff0a0'); dot(a+s*r*.34,b-r*.06,r*.15,'#1a1030'); } };
      for(const [d,f,c] of [[.4,0,'#4c3ba0'],[2.6,.36,'#8a3f98'],[4.5,.68,'#2f7ab8']]){ const q=(u+f)%1, R=60-q*42, a=50+Math.cos(d+q*.5)*R, b=54+Math.sin(d+q*.5)*R*.86; if(q<.72) shade(a,b,7.5,c); else { const w=(q-.72)/.28; glow(a,b,9*(1-w)+4,'rgba(255,225,90,.95)'); dot(a+(50-a)*w,b+(54-b)*w,2.2,'#ffe14a'); } }
      for(let i=0;i<3;i++){ const q=time*1.8+i*2.094, a=50+Math.cos(q)*27, b=56+Math.sin(q)*21; glow(a,b,9,'rgba(255,170,50,.8)'); dot(a,b,3.4,'#ffb02e'); dot(a,b,2,'#fff3b0'); } draw('robot-merhaba',50,54,44,Math.sin(time*3)*.05); break;
    }
    case 'sprinkler': {
      // Balon yoldan gelir, fıskiyenin suyu her değdiğinde rengi değişir.
      const u=(time*.30)%1, ball=(a,b,r,c)=>{ x.fillStyle=c; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }; x.fillStyle='#2bb3d6'; x.fillRect(0,0,100,34); x.strokeStyle='rgba(255,255,255,.85)'; x.lineWidth=2; for(let i=0;i<2;i++){ x.beginPath(); for(let q=0;q<=100;q+=5) x.lineTo(q,26+i*6+Math.sin(q*.13+time*1.5+i*2)*1.6); x.stroke(); } x.fillStyle='#ecc988'; x.fillRect(0,34,100,66); x.strokeStyle='#b98a55'; x.lineWidth=15; x.lineCap='round'; x.beginPath(); x.moveTo(-6,72); x.bezierCurveTo(28,52,40,96,106,76); x.stroke();
      const bx=108-u*88, by=66+Math.sin(time*4)*1.5, n=u<.34?0:u<.52?1:u<.70?2:3, c=['#ffc21f','#35c65a','#2f8dff'][n]; if(n<3){ x.strokeStyle='#fff'; x.lineWidth=1; x.beginPath(); x.moveTo(bx,by); x.lineTo(bx+2,by+17); x.stroke(); x.fillStyle=c; x.beginPath(); x.ellipse(bx,by-6,9,10.5,0,0,7); x.fill(); x.fillStyle='rgba(255,255,255,.65)'; x.beginPath(); x.ellipse(bx-3,by-10,2,3.2,.5,0,7); x.fill(); } else if(u<.82) for(let i=0;i<7;i++) ball(108-.70*88+Math.cos(i*.9)*(u-.70)*150,60+Math.sin(i*.9)*(u-.70)*150,2,'#2f8dff');
      if(u>.22&&u<.72) for(let i=0;i<5;i++){ const k=(time*2.2+i/5)%1; ball(53+(bx-53)*k,42+(by-8-42)*k-Math.sin(k*3.1)*5,2.1,'#d8f6ff'); } x.fillStyle='#e9e2d2'; x.beginPath(); x.ellipse(50,57,11,4.5,0,0,7); x.fill(); x.fillStyle='#2f6df0'; x.fillRect(47,42,6,14); ball(50,41,5,'#ffc21f'); draw('robot-merhaba',17,64,40,Math.sin(time*2)*.04); break;
    }
    case 'bike': {
      // Maskot vadide pedal çevirir; arkada karlı dağ, şelale ve evler geçer.
      const go=(v,w)=>((v%w)+w)%w, hill=(c,y,h,v)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(-10,100); for(let i=0;i<=24;i++){ const a=i*5-10+time*v; x.lineTo(i*5-10,y-h*(.5+.5*Math.sin(a*.08)+.3*Math.sin(a*.19))); } x.lineTo(112,100); x.fill(); }; x.fillStyle='#e9f1f6'; for(const [a,h] of [[18,40],[50,54],[84,44]]){ x.fillStyle='#6f8296'; x.beginPath(); x.moveTo(a-26,66); x.lineTo(a,66-h); x.lineTo(a+26,66); x.fill(); x.fillStyle='#f4f9fc'; x.beginPath(); x.moveTo(a-9,66-h*.66); x.lineTo(a,66-h); x.lineTo(a+9,66-h*.66); x.lineTo(a+3,66-h*.72); x.lineTo(a-2,66-h*.58); x.fill(); }
      hill('#4f8f45',66,9,6); for(let i=0;i<3;i++){ const a=112-go(time*9+i*46,138); x.fillStyle='#c8402e'; x.fillRect(a-7,54,14,11); x.fillStyle='#4a3a36'; x.beginPath(); x.moveTo(a-9,55); x.lineTo(a,47); x.lineTo(a+9,55); x.fill(); x.fillStyle='#fff'; x.fillRect(a-4,57,3,3); x.fillRect(a+2,57,3,3); } hill('#6db04f',73,4,16); x.fillStyle='#454b55'; x.fillRect(-20,76,160,30); x.fillStyle='#ffc93c'; for(let i=0;i<5;i++) x.fillRect(110-go(time*42+i*28,140),87,14,2.6);
      for(let i=0;i<2;i++){ const a=112-go(time*30+i*62,124); if(a>54) draw('pil',a,70+Math.sin(time*5+i)*2,13); } x.save(); x.translate(38,58-Math.abs(Math.sin(time*7))*.8); x.scale(-1,1); draw('bisiklet',0,0,56,Math.sin(time*3)*.03); x.restore(); x.strokeStyle='#ffffff70'; x.lineWidth=.8; for(let i=0;i<9;i++){ const a=go(i*37-time*26,120)-5, b=go(i*53+time*90,110)-5; x.beginPath(); x.moveTo(a,b); x.lineTo(a-1.5,b+5); x.stroke(); } break;
    }
    case 'shield': {
      // Çiçek köpük üfler, gri bulut gülüp beyazlar ve yükselir.
      const u=(time*.36)%1, glad=u>.62, up=glad?(u-.62)/.38:0, ball=(a,b,r,c)=>{ x.fillStyle=c; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); }, puff=(a,b,s,c)=>{ for(const [p,q,r] of [[-8,2,6],[0,-2,9],[8,2,6.5],[-3,4,6],[4,4,6]]) ball(a+p*s,b+q*s,r*s,c); }; x.fillStyle='#4c9a3e'; x.fillRect(0,78,100,22); for(let i=0;i<5;i++){ x.fillStyle=i%2?'#5fb04c':'#78c25e'; x.fillRect(i*20,80,20,20); }
      const cx=84-Math.min(u,.62)*26, cy=42-up*46; puff(cx,cy,1.25,glad?'#ffffff':'#a9bcd9'); x.fillStyle='#1c2450'; for(const s of [-1,1]) if(glad){ x.lineWidth=1.3; x.strokeStyle='#1c2450'; x.beginPath(); x.arc(cx+s*4,cy+1,2,Math.PI,0); x.stroke(); } else ball(cx+s*4,cy,1.5,'#1c2450'); x.strokeStyle='#1c2450'; x.lineWidth=1.2; x.beginPath(); if(glad) x.arc(cx,cy+3,2.4,.1,3.04); else x.arc(cx,cy+5,1,0,7); x.stroke();
      if(!glad) for(let i=0;i<3;i++){ const k=(time*1.1+i/3)%1; x.globalAlpha=.85; ball(46+k*(cx-54),60-k*14+Math.sin(k*9+i)*1.5,2+i*.5,'#e6fbff'); x.globalAlpha=1; } x.strokeStyle='#2f7d2c'; x.lineWidth=2.6; x.beginPath(); x.moveTo(40,86); x.lineTo(40,68); x.stroke(); x.save(); x.translate(40,65); x.rotate(.9+Math.sin(time*6)*.05); x.fillStyle='#2f8df0'; x.beginPath(); x.moveTo(-3,4); x.quadraticCurveTo(-3,-4,-9,-10); x.lineTo(9,-10); x.quadraticCurveTo(3,-4,3,4); x.fill(); x.fillStyle='#8fd4ff'; x.beginPath(); x.ellipse(0,-10,9.5,3,0,0,7); x.fill(); x.restore(); draw('robot-merhaba',17,70,38,Math.sin(time*2)*.04); break;
    }
    case 'marble': {
      // Yol sağa sola eğilir, robot bilyenin üstünde dengede kalır.
      const q=Math.sin(time*1.5), X=50+q*20, gem=(a,b,h,c)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(a-5,b); x.lineTo(a-4,b-h*.7); x.lineTo(a,b-h); x.lineTo(a+4,b-h*.7); x.lineTo(a+5,b); x.fill(); }; gem(12,100,34,'#59ffc8'); gem(21,100,22,'#38e8ff'); gem(86,100,38,'#b07bff'); gem(77,100,20,'#ff6fd0'); x.save(); x.translate(50,78); x.rotate(q*.16); x.fillStyle='#8f88bb'; x.beginPath(); x.roundRect(-40,0,80,11,4); x.fill(); x.fillStyle='#d6d0f2'; x.beginPath(); x.roundRect(-40,-1,80,6,3); x.fill(); x.fillStyle='#3fffe0'; x.fillRect(-40,-1,5,6); x.fillRect(35,-1,5,6); const u=X-50; x.save(); x.translate(u,-15); x.rotate(u*.07); x.fillStyle='#bff4ffaa'; x.beginPath(); x.arc(0,0,14,0,7); x.fill(); for(const [c,a] of [['#ff5a4a',0],['#ffd23a',2.1],['#19c9d6',4.2]]){ x.fillStyle=c; x.beginPath(); x.ellipse(Math.cos(a)*5,Math.sin(a)*5,7,3,a+.8,0,7); x.fill(); } x.strokeStyle='#ffffffd0'; x.lineWidth=1.6; x.beginPath(); x.arc(0,0,14,0,7); x.stroke(); x.restore(); draw('robot-merhaba',u,-42,30,-q*.12); x.restore(); break;
    }
    case 'clump': {
      // Robot topu iter; top büyüdükçe önüne çıkanları toplar.
      const p=(time*.16)%1, R=11+15*p, X=52, Y=84-R, a=time*2.4; x.fillStyle='#5fae4a'; x.fillRect(0,82,100,18); x.fillStyle='#c99a66'; x.fillRect(0,84,100,7); x.strokeStyle='#fffc'; x.lineWidth=2; const o=(time*14)%16; for(let i=-1;i<8;i++){ x.beginPath(); x.moveTo(i*16-o,62); x.lineTo(i*16-o,82); x.stroke(); } for(const y of [67,74]){ x.beginPath(); x.moveTo(0,y); x.lineTo(100,y); x.stroke(); }
      const stuck=[['elma',0],['karpuz',1.2],['elma',2.3],['karpuz',3.5],['elma',4.4],['karpuz',5.4]]; x.fillStyle='#14b9c8'; x.beginPath(); x.arc(X,Y,R,0,7); x.fill(); x.save(); x.beginPath(); x.arc(X,Y,R,0,7); x.clip(); x.lineWidth=R*.26; for(const [c,q] of [['#e9ffff',0],['#ffd23a',2.1],['#ff7a5a',4.2]]){ x.strokeStyle=c; x.beginPath(); x.arc(X+Math.cos(a+q)*R*.9,Y+Math.sin(a+q)*R*.9,R*.62,0,7); x.stroke(); } x.restore(); for(const [n,q] of stuck.slice(0,1+Math.floor(p*6))) draw(n,X+Math.cos(a+q)*R*.96,Y+Math.sin(a+q)*R*.96,n==='karpuz'?13:10,a+q);
      const next=100-((time*.6)%1)*(48-R*.8); draw(time*.6%2<1?'elma':'karpuz',next,79,12); draw('robot-merhaba',X-R-7,70+Math.sin(time*9),27); break;
    }
    case 'pinball': {
      // Cam top kubbelerden seker, aşağı inince kol onu yukarı fırlatır.
      const p=(time*.5)%1, P=[[62,80],[30,40],[52,24],[72,44],[38,66],[62,80]], k=p*5, i=Math.min(4,Math.floor(k)), f=k-i, X=P[i][0]+(P[i+1][0]-P[i][0])*f, Y=P[i][1]+(P[i+1][1]-P[i][1])*f, dome=(a,b,c,j)=>{ const h=i+1===j&&f>.85||i===j&&f<.15; x.fillStyle='#fff'; x.beginPath(); x.arc(a,b,h?11:9.5,0,7); x.fill(); x.fillStyle=c; x.beginPath(); x.arc(a,b,h?9:7.5,0,7); x.fill(); x.fillStyle='#fffb'; x.beginPath(); x.arc(a-2.4,b-2.8,1.8,0,7); x.fill(); };
      x.fillStyle='#ffd23a'; for(const [a,b] of [[14,18],[88,30],[84,66],[12,60]]){ x.beginPath(); x.arc(a,b,1.6+Math.sin(time*4+a)*.6,0,7); x.fill(); } dome(20,36,'#ff8a2a',1); dome(54,12,'#ff5fa8',2); dome(82,46,'#19c2cf',3);
      const arm=(a,s,u)=>{ x.strokeStyle='#ff4f9a'; x.lineCap='round'; x.lineWidth=8; const q=u?-.45:.4; x.beginPath(); x.moveTo(a,84); x.lineTo(a+s*24*Math.cos(q),84+24*Math.sin(q)); x.stroke(); x.strokeStyle='#ffd02e'; x.lineWidth=5; x.stroke(); }; arm(18,1,i===4&&f<.12); arm(82,-1,p>.97||p<.07);
      x.fillStyle='#bff4ff66'; x.strokeStyle='#e9fdff'; x.lineWidth=1.6; x.beginPath(); x.arc(X,Y,12,0,7); x.fill(); x.stroke(); draw('robot-merhaba',X,Y,19); x.fillStyle='#fffc'; x.beginPath(); x.ellipse(X-5,Y-6.5,3,1.8,-.7,0,7); x.fill(); break;
    }
    case 'billiard': {
      // Istaka vurur, beyaz top renkli topu deliğe gönderir.
      const p=(time*.36)%1, ball=(X,Y,c,r=5)=>{ x.fillStyle='#0004'; x.beginPath(); x.ellipse(X+1,Y+2.5,r,r*.7,0,0,7); x.fill(); x.fillStyle=c; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); x.fillStyle='#fffc'; x.beginPath(); x.arc(X-r*.32,Y-r*.36,r*.24,0,7); x.fill(); };
      x.fillStyle='#8a4f2a'; x.beginPath(); x.roundRect(4,30,92,62,8); x.fill(); x.fillStyle='#12805c'; x.beginPath(); x.roundRect(11,37,78,48,3); x.fill(); x.fillStyle='#0b0a0d'; for(const X of [12,50,88]) for(const Y of [37,85]){ x.beginPath(); x.arc(X,Y,5.4,0,7); x.fill(); }
      const pull=p<.3?p/.3:p<.34?1-(p-.3)/.04:0, a=p<.34?0:Math.min(1,(p-.34)/.14), b=p<.48?0:Math.min(1,(p-.48)/.22), e=b*(2-b); ball(70,74,'#2f7fe8'); ball(34,48,'#ffc928'); if(b<1) ball(60+27*e,54-16*e,'#ee3f34'); ball(28+24*a+3*e,66-8*a,'#ffffff');
      if(p<.5){ x.strokeStyle='#edc98c'; x.lineWidth=2; x.beginPath(); x.moveTo(21-pull*9,68.4+pull*3); x.lineTo(-8-pull*9,78+pull*3); x.stroke(); } draw(b>=1?'robot-sevinc':'robot-merhaba',24,20+Math.sin(time*2)*.6,28); break;
    }
    case 'twang': {
      // İp iki parmağın arasında gerilir, ışık oku uçar, kanatlı yıldızlara dağılır.
      x.fillStyle='#8a4f2a'; x.beginPath(); x.moveTo(16,40); x.lineTo(84,40); x.lineTo(97,90); x.lineTo(3,90); x.closePath(); x.fill(); x.fillStyle='#6fb53e'; x.beginPath(); x.moveTo(19,42); x.lineTo(81,42); x.lineTo(92,85); x.lineTo(8,85); x.closePath(); x.fill(); x.fillStyle='#c9a468'; x.beginPath(); x.moveTo(47,42); x.lineTo(53,42); x.lineTo(60,85); x.lineTo(40,85); x.closePath(); x.fill();
      const k=time%3/3, pull=k<.5?Math.min(1,k/.35):0, fly=k<.5?0:Math.min(1,(k-.5)/.14), hit=k>.64, tx=66+Math.sin(time*1.6)*3, ty=27+Math.sin(time*3)*2.5; if(!hit) draw('parmak-yayi',tx,ty,36,Math.sin(time*5)*.08); else { const u=(k-.64)/.36; x.globalAlpha=1-u; for(let i=0;i<9;i++) { const a=i*.7, d=6+u*24; x.fillStyle=i%2?'#ffe14a':'#c79bff'; x.beginPath(); x.arc(tx+Math.cos(a)*d,ty+Math.sin(a)*d,3.2*(1-u*.6),0,7); x.fill(); } x.globalAlpha=1; }
      const ax=27, ay=56, bx=48, by=62, dx=.52, dy=-.85, mx=(ax+bx)/2, my=(ay+by)/2, px=mx-dx*18*pull, py=my-dy*18*pull; x.lineCap=x.lineJoin='round'; for(const [c,w] of [['#ffffff',8.4],['#232a4c',5.8]]) { x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(26,92); x.lineTo(24,74); x.lineTo(ax,ay); x.moveTo(28,90); x.lineTo(40,78); x.lineTo(bx,by); x.stroke(); x.lineWidth=w+7; x.beginPath(); x.moveTo(27,95); x.lineTo(28,82); x.stroke(); }
      for(const [c,w] of [['#ff7a2a66',5],['#ffb070',2.4],['#fff',1]]) { x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(ax,ay); x.lineTo(px,py); x.lineTo(bx,by); x.stroke(); } const arrow=(X,Y)=>{ for(const [c,w] of [['#ffb03a88',6],['#ffe9a0',2.6]]) { x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+dx*20,Y+dy*20); x.stroke(); } x.fillStyle='#ffd23a'; x.beginPath(); x.moveTo(X+dx*28,Y+dy*28); x.lineTo(X+dx*19-dy*4.5,Y+dy*19+dx*4.5); x.lineTo(X+dx*19+dy*4.5,Y+dy*19-dx*4.5); x.fill(); }; if(pull) arrow(px,py); else if(!hit) arrow(px+(tx-px-dx*20)*fly,py+(ty-py-dy*20)*fly); draw('robot-merhaba',84,74,24); break;
    }
    case 'hamlet': {
      // El, köylüyü tutup ağacın yanına taşır; köy evinin önünde odun birikir.
      x.fillStyle='#8a4f2a'; x.beginPath(); x.roundRect(3,44,94,48,5); x.fill(); x.fillStyle='#6fb53e'; x.beginPath(); x.roundRect(7,44,86,42,4); x.fill(); x.fillStyle='#c9a468'; x.beginPath(); x.ellipse(50,70,34,5,-.06,0,7); x.fill();
      for(const [a,b,r] of [[78,46,10],[86,52,8],[71,52,7]]) { x.fillStyle='#7a4f2c'; x.fillRect(a-1.4,b,2.8,13); x.fillStyle='#3f9a34'; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); x.fillStyle='#5fbd45'; x.beginPath(); x.arc(a-r*.25,b-r*.3,r*.6,0,7); x.fill(); } draw('koy',26,42,42);
      const k=time%4/4, go=Math.min(1,Math.max(0,(k-.2)/.4)), e=go*go*(3-2*go), up=k<.2?k/.2:k<.6?1:Math.max(0,1-(k-.6)/.1), X=42+e*24, Y=76-up*16, sw=Math.sin(time*9)*.16*up; x.save(); x.translate(X,Y-12); x.rotate(sw); x.fillStyle='#3f7fd6'; x.beginPath(); x.roundRect(-4,2,8,10,3); x.fill(); x.fillStyle='#f0bf94'; x.beginPath(); x.arc(0,-1,4.2,0,7); x.fill(); x.fillStyle='#f2cf72'; x.beginPath(); x.ellipse(0,-4,7.5,2.2,0,0,7); x.ellipse(0,-5.4,4,3,0,0,7); x.fill(); x.restore();
      const lift=k<.7?0:Math.min(1,(k-.7)/.12), hx=X+lift*8, hy=Y-19-lift*14; x.lineCap=x.lineJoin='round'; for(const [c,w] of [['#ffffff',7.4],['#232a4c',5]]) { x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(hx+14,hy+10); x.lineTo(hx+12,hy-4); x.quadraticCurveTo(hx+4,hy-9,hx-1-lift*3,hy); x.moveTo(hx+13,hy+2); x.quadraticCurveTo(hx+6,hy+4,hx+2,hy+1+lift*3); x.moveTo(hx+12,hy-5); x.lineTo(hx+10,hy-13); x.moveTo(hx+15,hy-4); x.lineTo(hx+16,hy-13); x.stroke(); x.lineWidth=w+6; x.beginPath(); x.moveTo(hx+14,hy); x.lineTo(hx+19,hy+13); x.stroke(); } break;
    }
    case 'mammoth': {
      // Mamut ovada sallanır, ok gelir, mamut yan yatıp uyur.
      x.fillStyle='#e9f1fa'; x.beginPath(); x.moveTo(0,58); x.quadraticCurveTo(40,50,100,57); x.lineTo(100,100); x.lineTo(0,100); x.fill(); x.fillStyle='#b9d0ea'; for(const [a,b,c] of [[10,22,20],[42,16,26],[80,24,22]]) { x.beginPath(); x.moveTo(a-c,57); x.lineTo(a,57-b); x.lineTo(a+c,56); x.fill(); }
      const k=time%5/5, f=Math.min(1,Math.max(0,(k-.28)/.12)), fall=Math.min(1,Math.max(0,(k-.42)/.14)), nap=k>.58; draw('mamut',66,50+fall*12+Math.sin(time*3)*(1-fall),48,-.05*Math.sin(time*3)*(1-fall)+fall*1.3); draw(nap?'robot-sevinc':'robot-merhaba',19,68-(nap?Math.abs(Math.sin(time*7))*5:0),36);
      if(k>.28&&f<1) { const X=30+f*26, Y=60-Math.sin(f*3.14)*12-f*8; x.save(); x.translate(X,Y); x.rotate(-.7+f*1.1); x.strokeStyle='#7a4a24'; x.lineWidth=2; x.beginPath(); x.moveTo(-9,0); x.lineTo(7,0); x.stroke(); x.fillStyle='#ff5b38'; x.beginPath(); x.arc(8,0,2.6,0,7); x.fill(); x.fillStyle='#39b6e8'; x.fillRect(-11,-2.4,5,4.8); x.restore(); }
      if(nap) { x.fillStyle='#3f74b8'; for(let i=0;i<3;i++) { const u=((k-.58)*3+i*.33)%1; x.globalAlpha=Math.sin(u*3.14); x.font='900 '+(7+u*7)+'px Rubik,sans-serif'; x.fillText('Z',70+u*14,42-u*26); } x.globalAlpha=1; } break;
    }
    case 'archer': {
      // Yay gerilir, ok uçar, hedefe yapışır.
      const hill=(c,y,a,b)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(0,y); x.quadraticCurveTo(a,y-b,100,y+2); x.lineTo(100,100); x.lineTo(0,100); x.fill(); }; hill('#8cc46a',56,30,20); hill('#5fa548',66,70,12);
      const p=(time*.45)%1, pull=p<.4?p/.4:0, fly=p<.4?0:Math.min(1,(p-.4)/.14), hit=p>.54, w=hit?Math.sin((p-.54)*70)*Math.max(0,.75-p)*14:0; x.strokeStyle='#8a5a33'; x.lineWidth=3; x.beginPath(); x.moveTo(78,44); x.lineTo(72,80); x.moveTo(78,44); x.lineTo(85,80); x.stroke();
      x.save(); x.translate(78,42); x.rotate(w*.05); [['#fff',17],['#2f8fe8',13],['#ef3f34',9],['#ffc928',4.6]].forEach(([c,r])=>{ x.fillStyle=c; x.beginPath(); x.ellipse(0,0,r*.72,r,0,0,7); x.fill(); }); x.restore();
      draw('robot-merhaba',24,62+Math.sin(time*2)*.6,40); const X=44, Y=52, q=pull*8; x.strokeStyle='#13a7b3'; x.lineWidth=2.6; x.beginPath(); x.arc(X-9,Y,16-pull,-.95,.95); x.stroke(); x.strokeStyle='#fff'; x.lineWidth=.8; x.beginPath(); x.moveTo(X,Y-13); x.lineTo(X-q,Y); x.lineTo(X,Y+13); x.stroke();
      const ax=X-q+(fly?fly*(76-18-X+q):0), ay=Y-(fly?fly*10+Math.sin(fly*3.14)*5:0); x.save(); x.translate(ax,ay); x.rotate(-.14+w*.02); x.strokeStyle='#ffc02e'; x.lineWidth=1.8; x.beginPath(); x.moveTo(0,0); x.lineTo(17,0); x.stroke(); x.fillStyle='#2f7fe0'; x.fillRect(0,-2.4,5,4.8); x.fillStyle='#ff4a35'; x.beginPath(); x.arc(19,0,3.2,1.57,4.71); x.fill(); x.restore(); break;
    }
    case 'angler': {
      // Olta iner, balık takılır, yukarı çekilir.
      x.fillStyle='#bfe6f6'; x.fillRect(0,0,100,26); const g=x.createLinearGradient(0,26,0,100); g.addColorStop(0,'#22a6c6'); g.addColorStop(1,'#0c2c58'); x.fillStyle=g; x.fillRect(0,26,100,74); x.fillStyle='#d8b06a'; x.beginPath(); x.moveTo(0,94); x.quadraticCurveTo(40,86,100,95); x.lineTo(100,100); x.lineTo(0,100); x.fill();
      const p=(time*.2)%1, y=p<.45?34+34*(p/.45):68-34*((p-.45)/.45), up=p>.45, fish=(X,Y,s,c,d,r=0)=>{ x.save(); x.translate(X,Y); x.rotate(r); x.scale(d,1); x.fillStyle=c; x.beginPath(); x.ellipse(s*.1,0,s*.55,s*.34,0,0,7); x.fill(); x.beginPath(); x.moveTo(-s*.3,0); x.lineTo(-s*.8,-s*.34); x.lineTo(-s*.8,s*.34); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.arc(s*.36,-s*.08,s*.1,0,7); x.fill(); x.fillStyle='#1c1430'; x.beginPath(); x.arc(s*.38,-s*.08,s*.05,0,7); x.fill(); x.restore(); };
      fish((time*13)%130-15,48,10,'#2a6bff',1); fish(115-(time*10)%130,82,11,'#ff4f9e',-1); if(up) fish(58,Math.max(30,y+9),12,'#ff8a1c',1,-1.4); else fish(58+(.45-p)*70,77,12,'#ff8a1c',-1);
      x.strokeStyle='#fff'; x.lineWidth=.9; x.beginPath(); x.moveTo(58,12); x.lineTo(58,Math.max(28,y)); x.stroke(); x.lineWidth=1.8; x.beginPath(); x.arc(56,Math.max(28,y),2.4,0,3.4); x.stroke();
      const b=Math.sin(time*2)*.8; x.fillStyle='#19a9b8'; x.beginPath(); x.moveTo(20,19+b); x.lineTo(56,19+b); x.quadraticCurveTo(52,30+b,46,30+b); x.lineTo(30,30+b); x.quadraticCurveTo(24,30+b,20,19+b); x.fill(); x.fillStyle='#ff8a2a'; x.fillRect(20,18+b,36,2.4); x.strokeStyle='#c4381f'; x.lineWidth=1.4; x.beginPath(); x.moveTo(42,17+b); x.lineTo(58,8+b); x.lineTo(58,12); x.stroke(); draw('robot-merhaba',35,11+b,22); break;
    }
    case 'lander': {
      // Modül motorunu kısa kısa yakarak ışıklı piste iner.
      x.fillStyle='#14132e'; x.fillRect(0,0,100,100); x.fillStyle='#fff'; for(let i=0;i<20;i++) x.fillRect((i*37.7)%100,(i*61.3)%64,1.2,1.2);
      x.fillStyle='#3a86d8'; x.beginPath(); x.arc(80,18,11,0,7); x.fill(); x.fillStyle='#5cb85c'; x.beginPath(); x.ellipse(77,16,5,4,.5,0,7); x.fill(); x.beginPath(); x.ellipse(85,23,3,2.5,0,0,7); x.fill();
      x.fillStyle='#8f8d98'; x.beginPath(); x.moveTo(0,74); x.quadraticCurveTo(14,62,26,80); x.lineTo(76,80); x.quadraticCurveTo(88,60,100,70); x.lineTo(100,100); x.lineTo(0,100); x.fill(); x.fillStyle='#77757f'; for(const [a,b,r] of [[16,88,6],[52,93,5],[86,86,7]]){ x.beginPath(); x.ellipse(a,b,r,r*.4,0,0,7); x.fill(); } x.fillStyle='#8ff6ff'; x.fillRect(28,78.5,46,3);
      const p=(time*.22)%1, k=Math.min(1,p/.72), y=18+36*(1-(1-k)*(1-k)), on=k<1&&Math.sin(time*9)>-.3; if(on){ x.fillStyle='#ff9a3a'; x.beginPath(); x.moveTo(46,y+17); x.lineTo(51,y+31+Math.sin(time*40)*2); x.lineTo(56,y+17); x.fill(); x.fillStyle='#ffe9b0'; x.beginPath(); x.moveTo(48.5,y+17); x.lineTo(51,y+25); x.lineTo(53.5,y+17); x.fill(); }
      draw('ay-modulu',51,y,50); break;
    }
    case 'patrol': {
      // Halkalı gezegenin üstünde gemi, vurulup ikiye ayrılan kaya.
      x.fillStyle='#17163a'; x.fillRect(0,0,100,100); x.fillStyle='#fff'; for(let i=0;i<22;i++) x.fillRect((i*37.7)%100,(i*61.3)%100,1.2,1.2);
      x.strokeStyle='#8f9fc4'; x.lineWidth=7; x.beginPath(); x.arc(92,10,52,1.2,3.5); x.stroke(); x.strokeStyle='#8a6440'; x.lineWidth=5; x.beginPath(); x.arc(92,10,44,1.2,3.5); x.stroke(); x.fillStyle='#e0a052'; x.beginPath(); x.arc(92,10,33,0,7); x.fill(); x.strokeStyle='#b8622c'; x.lineWidth=4; x.beginPath(); x.arc(92,4,30,.5,2.6); x.stroke();
      const p=(time*.4)%1, u=Math.max(0,(p-.45)/.55), rock=(a,b,r)=>{ x.fillStyle='#7d6c64'; x.beginPath(); for(let i=0;i<9;i++){ const w=i/9*6.283, q=r*(.86+.2*((i*7)%3)/2); x.lineTo(a+Math.cos(w)*q,b+Math.sin(w)*q); } x.fill(); x.fillStyle='rgba(0,0,0,.25)'; x.beginPath(); x.arc(a-r*.25,b-r*.1,r*.26,0,7); x.fill(); };
      if(p<.45){ rock(24,24,15); x.strokeStyle='#8ff6ff'; x.lineWidth=3; x.lineCap='round'; const k=p/.45, a=48-20*k, b=54-26*k; x.beginPath(); x.moveTo(a,b); x.lineTo(a-4,b-5); x.stroke(); } else { x.globalAlpha=1-u*u; rock(24-u*16,24+u*12,10); rock(24+u*14,24-u*16,10); x.globalAlpha=1; }
      draw('devriye-gemisi',56,66+Math.sin(time*2)*2,64); break;
    }
    case 'area': {
      // Rulonun çizdiği halka kapanınca içi boyanır.
      x.fillStyle='#f3ead6'; x.fillRect(0,0,100,100); x.fillStyle='#ff4d5e'; x.beginPath(); x.ellipse(96,8,26,20,.3,0,7); x.fill(); x.fillStyle='#ffb31a'; x.beginPath(); x.ellipse(4,98,24,18,-.2,0,7); x.fill();
      const p=(time*.22)%1, a=Math.min(1,p/.7)*Math.PI*2, on=Math.max(0,Math.min(1,(p-.7)/.1)), R=30; x.lineCap='round'; x.lineJoin='round'; x.strokeStyle='#0d93a3'; x.lineWidth=13; x.beginPath(); x.arc(50,54,R,-Math.PI/2,-Math.PI/2+a); x.stroke(); if(on){ x.globalAlpha=on; x.fillStyle='#12b9c9'; x.beginPath(); x.arc(50,54,R+6.5,0,7); x.fill(); x.fillStyle='rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(36,38,10,5,-.7,0,7); x.fill(); x.globalAlpha=1; }
      const b=-Math.PI/2+(p<.7?a:0); draw('boya-robot',on?50:50+Math.cos(b)*R,(on?52:46+Math.sin(b)*R),on?62:44); break;
    }
    case 'dew': {
      // Yaprağın üstünde kayan damla ve ona doğru toplanan çiyler.
      x.fillStyle='#4fae2f'; x.fillRect(0,0,100,100); x.strokeStyle='#c9ec8e'; x.lineCap='round'; x.lineWidth=2.4; x.beginPath(); x.moveTo(-4,64); x.quadraticCurveTo(50,56,104,60); x.stroke(); x.lineWidth=1; for(let i=0;i<5;i++){ const u=i*24-6; x.beginPath(); x.moveTo(u,62); x.quadraticCurveTo(u+8,34,u+30,8); x.moveTo(u+4,61); x.quadraticCurveTo(u+14,82,u+34,104); x.stroke(); }
      const bead=(u,v,r,c)=>{ x.fillStyle='rgba(20,60,10,.35)'; x.beginPath(); x.ellipse(u+r*.35,v+r*.4,r,r*.9,0,0,7); x.fill(); x.fillStyle=c; x.beginPath(); x.arc(u,v,r,0,7); x.fill(); x.fillStyle='rgba(255,255,255,.9)'; x.beginPath(); x.arc(u-r*.35,v-r*.4,r*.24,0,7); x.fill(); };
      const w=Math.sin(time*1.3)*5; for(let i=0;i<6;i++){ const p=(time*.35+i/6)%1, a=i*2.4, d=52*(1-p)+8; bead(50+w+Math.cos(a)*d,56+Math.sin(a)*d*.8,3.2*Math.min(1,p*5),['#bfeaff','#bfeaff','#ff6f9a','#bfeaff','#ffb13a','#bfeaff'][i]); } draw('damla-robot',50+w,52,64); break;
    }
    case 'hole': {
      // Yolların arasında duran delik ve içine düşen küpler.
      x.fillStyle='#7cc65c'; x.fillRect(0,0,100,100); x.fillStyle='#5b6274'; x.fillRect(0,14,100,15); x.fillRect(80,0,14,100); x.fillStyle='#fff4d8'; for(let i=0;i<6;i++){ x.fillRect(i*16,20.8,8,1.6); x.fillRect(86.2,i*18,1.6,9); }
      draw('delik-robot',46,60,72); [['#ff5a5f',0],['#ffb52e',.33],['#4a8dff',.66]].forEach(([c,o],i)=>{ const p=(time*.5+o)%1, s=9*(p>.72?Math.max(0,1-(p-.72)*3.6):1), u=46+(i-1)*(26-20*p), v=30+p*52; x.save(); x.translate(u,v); x.rotate(p*5+i); x.fillStyle=c; x.beginPath(); x.roundRect(-s/2,-s/2,s,s,s*.2); x.fill(); x.fillStyle='rgba(255,255,255,.8)'; x.beginPath(); x.arc(0,0,s*.24,0,7); x.fill(); x.restore(); }); break;
    }
    case 'escort': {
      // Yükselen balon, önünü açan kalkan ve yana savrulan toplar.
      const g=x.createLinearGradient(0,0,0,100); g.addColorStop(0,'#4aa3ee'); g.addColorStop(1,'#d9f4ff'); x.fillStyle=g; x.fillRect(0,0,100,100); x.fillStyle='rgba(255,255,255,.8)';
      for(let i=0;i<4;i++){ const y=(i*31+time*16)%130-15, q=i%2?82:16; x.beginPath(); x.ellipse(q,y,17,6,0,0,7); x.ellipse(q+6,y-5,9,6,0,0,7); x.fill(); }
      const sx=50+13*Math.sin(time*2.2), up=(time*.55)%1; [['#ffab12',-1,.0],['#1fc386',1,.33],['#9a55ff',-1,.66]].forEach(([c,s,o])=>{ const p=(up+o)%1, out=Math.max(0,p-.32)*85; x.fillStyle=c; x.beginPath(); x.arc(50+s*(7+out),-8+p*62,6.5,0,7); x.fill(); x.fillStyle='rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(50+s*(7+out),-8+p*62,2.4,6.5,p*6,0,7); x.fill(); });
      draw('balonlu-robot',50+2*Math.sin(time*1.4),66,56,.05*Math.sin(time*1.6)); x.fillStyle='rgba(120,235,255,.4)'; x.strokeStyle='#ffd23a'; x.lineWidth=2.6; x.beginPath(); x.arc(sx,25,10,0,7); x.fill(); x.stroke(); break;
    }
    case 'park': {
      // Dönen kol, önünden kaçan robot ve deniz.
      x.fillStyle='#d8f3fb'; x.fillRect(0,0,100,34); x.fillStyle='#1b9fc0'; x.fillRect(0,32,100,70); x.fillStyle='#ff9cc4'; x.beginPath(); x.moveTo(36,34); x.lineTo(64,34); x.lineTo(96,101); x.lineTo(4,101); x.fill(); x.fillStyle='#c3a6ff'; x.beginPath(); x.moveTo(27,52); x.lineTo(73,52); x.lineTo(87,82); x.lineTo(13,82); x.fill();
      const a=time*1.6, ex=Math.cos(a)*30, ey=Math.sin(a)*13, back=Math.sin(a)<0; const bar=()=>{ x.lineCap='round'; x.strokeStyle='#fff'; x.lineWidth=6; x.beginPath(); x.moveTo(50-ex,63-ey); x.lineTo(50+ex,63+ey); x.stroke(); x.strokeStyle='#ff3d4a'; x.lineWidth=6; x.lineCap='butt'; x.setLineDash([7,7]); x.beginPath(); x.moveTo(50-ex,63-ey); x.lineTo(50+ex,63+ey); x.stroke(); x.setLineDash([]); };
      if(back) bar(); x.fillStyle='#7a4be0'; x.beginPath(); x.ellipse(50,64,6,8,0,0,7); x.fill(); if(!back) bar(); draw('robot-sevinc',50+34*Math.cos(a-1.1),60+14*Math.sin(a-1.1)-Math.abs(Math.sin(time*8))*4,26,0); break;
    }
    case 'trial': {
      // Araba rampadan uçar, suyun üstünden öbür rıhtıma iner; arkada konteynerler.
      const T=2.6, u=time/T%1, X=-18+u*136, y0=v=>v<20?74:v<40?74-(v-20)*.7:v<62?60:v<82?64+(v-62)*.5:74, fly=X>38&&X<66?Math.sin((X-38)/28*Math.PI)*15:0;
      x.fillStyle='#ffe3b5'; x.fillRect(0,0,100,52); x.fillStyle='#2a8f9c'; x.fillRect(0,50,100,50); for(let i=0;i<9;i++) for(let j=0;j<2+i%2;j++) { x.fillStyle=['#a8402c','#2b648f','#c08a2a','#3a7a58','#8b8f92'][(i*3+j*2)%5]; x.fillRect(i*13-6,42-j*9,12,8); } x.fillStyle='#8f8a80'; x.fillRect(-2,50,104,4);
      const land=(L,c)=>{ x.fillStyle=c; x.beginPath(); L.forEach(([a,b])=>x.lineTo(a,b)); x.fill(); }; land([[-2,78],[40,78],[40,101],[-2,101]],'#8f8a80'); land([[62,78],[102,78],[102,101],[62,101]],'#8f8a80'); land([[20,78],[40,64],[40,78]],'#f0b01c'); land([[62,68],[66,68],[82,78],[62,78]],'#f0b01c'); x.fillStyle='#1b1a1c'; for(const a of [-2,62]) for(let i=0;i<7;i++) x.fillRect(a+i*6,78,3,2.4);
      draw('dev-araba',X,y0(X)-8-fly,30,X>38&&X<66?(52-X)/-40:X>20&&X<=38?-.35:0); break;
    }
    case 'barrel': {
      // Robot zıplar, varil altından yuvarlanıp geçer; arkada şelale akar.
      const T=2.4, u=time/T%1, X=112-u*124, slope=v=>78-v*.10, j=Math.max(0,1-((X-46)/24)**2)*24;
      x.fillStyle='#5d7a4a'; x.fillRect(0,0,100,100); x.fillStyle='#466238'; for(const [a,b,r] of [[8,20,16],[92,34,18],[14,60,14],[88,82,16]]) { x.beginPath(); x.arc(a,b,r,0,7); x.fill(); } x.fillStyle='#bfe6f2'; x.fillRect(54,0,26,100); x.strokeStyle='#fff'; x.lineWidth=2; for(let i=0;i<7;i++) { const y=(time*60+i*31)%130-20; x.beginPath(); x.moveTo(57+i*3.4,y); x.lineTo(57+i*3.4,y+16); x.stroke(); }
      const beam=(y,s)=>{ x.strokeStyle='#8a5128'; x.lineWidth=7; x.beginPath(); x.moveTo(-4,y); x.lineTo(104,y-s*10); x.stroke(); x.strokeStyle='#c98a4b'; x.lineWidth=3; x.beginPath(); x.moveTo(-4,y-2); x.lineTo(104,y-s*10-2); x.stroke(); }; x.strokeStyle='#e0a458'; x.lineWidth=2.4; for(const a of [78,90]) { x.beginPath(); x.moveTo(a,20); x.lineTo(a,72); x.stroke(); } for(let y=26;y<72;y+=8) { x.beginPath(); x.moveTo(78,y); x.lineTo(90,y); x.stroke(); } beam(24,-1); beam(82,1);
      x.save(); x.translate(X,slope(X)-7); x.rotate(-u*12); x.fillStyle='#b3702f'; x.beginPath(); x.arc(0,0,9,0,7); x.fill(); x.strokeStyle='#4d555f'; x.lineWidth=2; x.stroke(); x.strokeStyle='#6d3f18'; x.lineWidth=1.2; for(const q of [-4,0,4]) { x.beginPath(); x.moveTo(-8,q); x.lineTo(8,q); x.stroke(); } x.restore(); draw('robot-sevinc',46,slope(46)-13-j,28); break;
    }
    case 'dash': {
      // Teker yolda yuvarlanır, halkada tam tur atar; deniz ve ada arkada kayar.
      const T=3.2, u=time/T%1, go=time*46%200, r=17, loop=u>.35&&u<.75, a=loop?(u-.35)/.4*Math.PI*2:0, lx=62, X=u<.35?-14+u/.35*(lx+14):loop?lx+Math.sin(a)*(r-9):lx+(u-.75)/.25*62, y=78-(loop?(1-Math.cos(a))*(r-9)+9:9);
      x.fillStyle='#fff'; for(const [b,c,q] of [[14,18,6],[22,14,8],[31,18,6]]) { x.beginPath(); x.arc(b+60-(time*2)%130,c,q,0,7); x.fill(); } x.fillStyle='#1593ad'; x.fillRect(0,46,100,54); x.fillStyle='#e9d3a0'; x.beginPath(); x.ellipse(24,48,22,3.5,0,0,7); x.fill(); x.fillStyle='#3f9a35'; x.beginPath(); x.ellipse(24,46,15,8,0,Math.PI,0); x.fill();
      x.strokeStyle='#f4f6f7'; x.lineWidth=2; for(let i=0;i<4;i++) { x.beginPath(); x.moveTo(12+i*26,80); x.lineTo(10+i*26,101); x.stroke(); } x.lineWidth=5; x.strokeStyle='#ef7a1f'; x.beginPath(); x.arc(lx,78-r+2,r,0,7); x.stroke(); x.fillStyle='#c79a63'; x.fillRect(0,78,100,4); for(let i=0;i<10;i++) { x.fillStyle=i%2?'#ef7a1f':'#fff6e4'; x.fillRect(i*10,82,10,4); }
      draw('hizli-teker',X,y,22,(X+a*20)/9); break;
    }
    case 'soar': {
      // Robot vadiye dalar, tepeden havalanıp süzülür; tepeler altından akar.
      const T=2.8, u=time/T%1, go=time/T*70, hill=q=>74+Math.sin((q+go)/70*Math.PI*2)*11, y=u<.5?hill(36)-9:Math.min(hill(36)-9,hill(36)-9-Math.sin((u-.5)*Math.PI*2)*26);
      x.fillStyle='#b5cfe4'; x.beginPath(); x.moveTo(0,64); for(let i=0;i<=6;i++) { const a=i*20-(time*2)%20; x.lineTo(a,48); x.lineTo(a+10,30+(i%2)*8); } x.lineTo(140,70); x.lineTo(0,70); x.fill();
      x.fillStyle='#fff'; for(let i=0;i<2;i++) { const a=((i*70-go*.5)%140+140)%140-20; for(const [b,c,r] of [[-7,0,5],[0,-3,7],[8,0,5]]) { x.beginPath(); x.arc(a+b,16+i*8+c,r,0,7); x.fill(); } }
      for(const [h,c] of [[-7,'#8cc95a'],[0,'#5fa231']]) { x.fillStyle=c; x.beginPath(); x.moveTo(0,100); for(let a=0;a<=100;a+=3) x.lineTo(a,h?hill(a*.8+30)+h:hill(a)); x.lineTo(100,100); x.fill(); } x.fillStyle='#fff'; for(let i=0;i<9;i++) { const a=((i*17-go*1)%110+110)%110-5; x.beginPath(); x.arc(a,hill(a)+7+(i*5)%14,1.1,0,7); x.fill(); }
      const k=Math.cos((36+go)/70*Math.PI*2); draw('suzulen',36,y,40,u<.5?k*.5:.35*k); break;
    }
    case 'sled': {
      // Robot yamaçtan kayar, kayanın üstünden atlar ve havada takla atar.
      const T=2.6, u=time/T%1, go=time*42, hx=q=>62+(q-30)*.22+Math.sin((q+go)*.05)*2.4, rx=130-u*150, up=u>.42&&u<.80?(u-.42)/.38:0, y=hx(30)-Math.sin(up*Math.PI)*27;
      x.fillStyle='#b9d3f2'; x.beginPath(); x.moveTo(0,60); for(let i=0;i<=5;i++) { const a=i*25-(time*4)%25; x.lineTo(a,i%2?26:40); x.lineTo(a+12,i%2?40:18); } x.lineTo(130,70); x.lineTo(0,70); x.fill();
      for(let i=0;i<7;i++) { const a=((i*23-go*.45)%150+150)%150-20, b=hx(a)-1, k=11+(i*7)%6; x.fillStyle='#2f5a54'; for(let j=0;j<3;j++) { x.beginPath(); x.moveTo(a,b-k*1.5+j*k*.32); x.lineTo(a-k*(.2+j*.12),b-k*.72+j*k*.36); x.lineTo(a+k*(.2+j*.12),b-k*.72+j*k*.36); x.fill(); } x.fillStyle='#fff'; x.beginPath(); x.moveTo(a,b-k*1.5); x.lineTo(a-k*.12,b-k*1.1); x.lineTo(a+k*.12,b-k*1.1); x.fill(); }
      x.fillStyle='#f3f8ff'; x.beginPath(); x.moveTo(0,100); for(let a=0;a<=100;a+=4) x.lineTo(a,hx(a)); x.lineTo(100,100); x.fill(); x.strokeStyle='#a9c4e8'; x.lineWidth=.9; x.beginPath(); for(let a=0;a<=(up?0:24);a+=4) x.lineTo(a,hx(a)+1.6); x.stroke();
      x.fillStyle='#59606e'; x.beginPath(); x.moveTo(rx-8,hx(rx)+2); x.lineTo(rx-5,hx(rx)-8); x.lineTo(rx+2,hx(rx)-11); x.lineTo(rx+8,hx(rx)+3); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.moveTo(rx-5,hx(rx)-8); x.lineTo(rx+2,hx(rx)-11); x.lineTo(rx+4,hx(rx)-6); x.lineTo(rx-1,hx(rx)-7); x.fill();
      if(!up) { x.fillStyle='#fff'; for(let i=0;i<5;i++) { const k=(time*2.4+i*.2)%1; x.globalAlpha=1-k; x.beginPath(); x.arc(14-k*14,hx(14)-k*9-(i%2)*3,2+k*3,0,7); x.fill(); } x.globalAlpha=1; } draw('kizakci',32,y-15,40,.05-up*Math.PI*2); break;
    }
    case 'penalty': {
      // Robot vurur, kaleci bir yana uçar, top öbür köşede fileyi savurur.
      const T=2.4, n=Math.floor(time/T), u=time/T-n, s=n%2?1:-1, f=Math.min(1,Math.max(0,(u-.22)/.24)), d=Math.min(1,Math.max(0,(u-.32)/.16)), gx=50+s*24, gy=30, net=u>.46&&u<.75?Math.sin((u-.46)*50)*2*(1-(u-.46)/.29):0;
      for(let r=0;r<4;r++) for(let i=0;i<13;i++) { const a=i*8+(r%2)*4, b=4+r*6+(u>.46?Math.abs(Math.sin(time*9+i*2+r))*-1.6:0); x.fillStyle=['#e8443a','#ffc21f','#2f7be0','#22b3a6','#8a56d8'][(i*3+r*2)%5]; x.fillRect(a-2,b+2,4,4); x.fillStyle='#fff'; x.beginPath(); x.arc(a,b,2.4,0,7); x.fill(); x.fillStyle='#17202e'; x.fillRect(a-1.5,b-.8,3,1.6); }
      x.fillStyle='#42943a'; x.fillRect(0,46,100,54); x.fillStyle='#357f30'; x.fillRect(0,58,100,12); x.fillRect(0,84,100,16); x.strokeStyle='#ffffffa0'; x.lineWidth=.6; x.beginPath(); for(let i=0;i<=16;i++) { const a=18+i*4, q=Math.exp(-((a-gx)**2)/90)*net; x.moveTo(a,20); x.quadraticCurveTo(a+q,34-q,a,48); } for(let i=0;i<=7;i++) { x.moveTo(18,20+i*4); x.lineTo(82,20+i*4); } x.stroke(); x.strokeStyle='#fff'; x.lineWidth=2.6; x.beginPath(); x.moveTo(18,49); x.lineTo(18,20); x.lineTo(82,20); x.lineTo(82,49); x.stroke();
      x.save(); x.translate(50-s*d*13,45-Math.sin(d*2.2)*6); x.rotate(-s*d*1.2); x.strokeStyle='#ff7a1a'; x.lineWidth=2.6; x.lineCap='round'; x.beginPath(); x.moveTo(-3,-9); x.lineTo(-7,d>.2?-20:-4); x.moveTo(3,-9); x.lineTo(7,d>.2?-20:-4); x.moveTo(-2,-2); x.lineTo(-3,4); x.moveTo(2,-2); x.lineTo(3,4); x.stroke(); x.fillStyle='#fff'; x.beginPath(); x.roundRect(-4,-11,8,10,3); x.fill(); x.beginPath(); x.ellipse(0,-16,6,5.2,0,0,7); x.fill(); x.fillStyle='#17202e'; x.beginPath(); x.ellipse(0,-15.6,4.4,3.2,0,0,7); x.fill(); x.fillStyle='#35e6f2'; x.fillRect(-2.6,-16.6,1.4,2); x.fillRect(1.2,-16.6,1.4,2); x.restore();
      const bx=50+(gx-50)*f, by=82+(gy-82)*f+(u>.46?Math.min(16,(u-.46)*90):0), R=7-3.4*f; x.save(); x.translate(bx,by); x.rotate(time*6*(f>0&&f<1?1:0)); x.fillStyle='#fff'; x.beginPath(); x.arc(0,0,R,0,7); x.fill(); x.fillStyle='#1c2230'; x.beginPath(); x.arc(0,0,R*.34,0,7); x.fill(); for(let i=0;i<5;i++) { const a=i*1.257; x.beginPath(); x.arc(Math.cos(a)*R*.82,Math.sin(a)*R*.82,R*.2,0,7); x.fill(); } x.restore();
      const k=Math.min(1,u/.2); draw('robot-sevinc',20+k*12*(u<.22?1:Math.max(0,1-(u-.22)*4)),78-(u>.46?Math.abs(Math.sin(time*8))*5:0),42,0); break;
    }
    case 'golf': {
      // Robot vurur, top yel değirmeninin altından geçip deliğe girer.
      const T=3, u=time/T%1, a=time*1.4, f=Math.min(1,Math.max(0,(u-.2)/.45)), g=1-(1-f)*(1-f), bx=36+(78-36)*g, by=84-(84-30)*g, w=u<.14?-u/.14*1.0:u<.2?-1+(u-.14)/.06*1.5:Math.max(0,.5-(u-.2)*3);
      x.fillStyle='#4a9a3c'; x.fillRect(0,0,100,100); for(let i=0;i<14;i++) { x.fillStyle=['#fff','#ff8fb4','#ffd84a'][i%3]; x.beginPath(); x.arc((i*37)%100,(i*53)%100,1.3,0,7); x.fill(); }
      x.fillStyle='#4aba62'; x.strokeStyle='#b06f3c'; x.lineWidth=4; x.lineJoin='round'; x.beginPath(); x.moveTo(16,94); x.lineTo(60,94); x.lineTo(92,20); x.lineTo(62,20); x.closePath(); x.fill(); x.stroke();
      x.fillStyle='#17351f'; x.beginPath(); x.ellipse(78,29,5,2.4,0,0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=1.1; x.beginPath(); x.moveTo(78,29); x.lineTo(78,7); x.stroke(); x.fillStyle='#ff4a2e'; x.beginPath(); x.moveTo(78,7); x.lineTo(90,11+Math.sin(time*5)); x.lineTo(78,15); x.fill();
      if(u<.72) { x.fillStyle='#fff'; x.beginPath(); x.arc(bx,by-1,3.2-g*.9,0,7); x.fill(); }
      x.fillStyle='#f3e6cc'; x.beginPath(); x.moveTo(52,58); x.lineTo(56,38); x.lineTo(68,38); x.lineTo(72,58); x.fill(); x.fillStyle='#ef4a34'; x.beginPath(); x.moveTo(53,39); x.lineTo(62,27); x.lineTo(71,39); x.fill(); x.fillStyle='#2a3a30'; x.beginPath(); x.arc(62,58,4.6,Math.PI,0); x.fill(); x.strokeStyle='#8a5a34'; x.lineWidth=2.4; for(let i=0;i<4;i++) { const q=a+i*Math.PI/2; x.beginPath(); x.moveTo(62,43); x.lineTo(62+Math.cos(q)*15,43+Math.sin(q)*15); x.stroke(); }
      x.save(); x.translate(27,66); x.rotate(-w*.9); x.strokeStyle='#dfe6ee'; x.lineWidth=1.6; x.beginPath(); x.moveTo(0,0); x.lineTo(5,19); x.stroke(); x.fillStyle='#ef4a34'; x.fillRect(3,18,6,3); x.restore(); draw(u>.66?'robot-sevinc':'robot-merhaba',18,64-(u>.66?Math.abs(Math.sin(time*7))*4:0),36,0); break;
    }
    case 'hoops': {
      // Robot topu atar, top çemberden geçer, file savrulur; pota her turda biraz yer değiştirir.
      const T=2.1, n=Math.floor(time/T), u=time/T-n, X=i=>[62,74,56,70][((i%4)+4)%4], w=u<.85?0:(u-.85)/.15, hx=X(n)+(X(n+1)-X(n))*w*w*(3-2*w), hy=36, f=Math.min(1,Math.max(0,(u-.18)/.45)), fall=Math.max(0,u-.63)/.22, q=u>.63&&u<.86?Math.sin((u-.63)*40)*2:0;
      x.fillStyle='#4f8f3a'; for(let i=0;i<8;i++) { x.beginPath(); x.arc(i*15-2,56,11+i%3*3,0,7); x.fill(); } x.fillStyle='#2f8f93'; x.fillRect(0,62,100,38); x.fillStyle='#e07a3c'; x.beginPath(); x.ellipse(50,92,62,26,0,0,7); x.fill(); x.strokeStyle='#fff'; x.lineWidth=1; x.stroke();
      x.fillStyle='#2456c8'; x.fillRect(hx-1.6,30,3.2,42); x.beginPath(); x.roundRect(hx-9,69,18,7,2); x.fill(); x.fillStyle='#ffffffd8'; x.fillRect(hx-15,13,30,21); x.strokeStyle='#fff'; x.lineWidth=1.6; x.strokeRect(hx-15,13,30,21); x.strokeStyle='#ff4a2e'; x.lineWidth=1.2; x.strokeRect(hx-5,21,10,9);
      const ball=(a,b,r)=>{ x.fillStyle='#ef7d22'; x.beginPath(); x.arc(a,b,r,0,7); x.fill(); x.strokeStyle='#4a2010'; x.lineWidth=.7; x.stroke(); x.beginPath(); x.moveTo(a-r,b); x.lineTo(a+r,b); x.moveTo(a,b-r); x.lineTo(a,b+r); x.stroke(); };
      if(u>.18&&f<1) ball(34+(hx-34)*f,54+(hy-54)*f-34*4*f*(1-f)*.62,7-f*1.6); else if(f>=1&&fall<1) ball(hx,hy+fall*26,5.4);
      x.strokeStyle='#fff'; x.lineWidth=.8; for(let i=0;i<7;i++) for(const s of [-1,1]) { const a=-7+i*14/6; x.beginPath(); x.moveTo(hx+a,hy); x.lineTo(hx+Math.max(-4.5,Math.min(4.5,a*.6+s*2)),hy+11+q); x.stroke(); } x.strokeStyle='#ff5a1c'; x.lineWidth=2; x.beginPath(); x.ellipse(hx,hy,7.6,2.2,0,0,7); x.stroke();
      const j=u>.1&&u<.4?Math.sin((u-.1)/.3*Math.PI)*7:0; draw('robot-sevinc',24,76-j,40,0); if(u<=.18) ball(34,54-j,7); break;
    }
    case 'bowling': {
      // Top yolda uzaklaşır, labutları savurur; sonra labutlar yukarıdan yeniden iner.
      const T=2.6, u=time%T/T, P=(a,z,y=0)=>{ const k=1/(1+z*3.2); return [50+a*46*k, 26+66*k-y*46*k, k]; }, quad=(l,c)=>{ x.fillStyle=c; x.beginPath(); l.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.fill(); };
      quad([P(-2.6,-.1),P(2.6,-.1),P(2.6,1),P(-2.6,1)],'#2a1a5e'); quad([P(-1.25,-.1),P(1.25,-.1),P(1.25,1),P(-1.25,1)],'#14102a'); quad([P(-1,-.1),P(1,-.1),P(1,1),P(-1,1)],'#e9ac68'); for(const [s,c] of [[-1,'#ff3d8b'],[1,'#26d9ff']]) quad([P(s*1.32,-.1),P(s*1.4,-.1),P(s*1.4,1),P(s*1.32,1)],c);
      const hit=Math.max(0,u-.46)/.3, back=u>.84?1-(u-.84)/.16:0; for(let r=3;r>=0;r--) for(let i=0;i<=r;i++) { const a=(i-r/2)*.5, f=u>.84?0:Math.min(1,hit*(1.3-r*.08)), q=P(a*(1+f*1.2),.78+r*.06,back*1.6+Math.sin(f*Math.PI)*.8), s=q[2]*50; if(u>.8&&u<=.84) continue; x.save(); x.translate(q[0],q[1]); x.rotate(f*1.5*(a>=0?1:-1)); x.fillStyle='#fff'; x.beginPath(); x.ellipse(0,-s*.26,s*.15,s*.27,0,0,7); x.ellipse(0,-s*.64,s*.09,s*.12,0,0,7); x.fill(); x.fillStyle='#e3123f'; x.fillRect(-s*.08,-s*.55,s*.16,s*.05); x.restore(); }
      if(u<.62) { const z=Math.min(1,u/.5)*.84, q=P(.12*Math.sin(z*3),z), r=q[2]*21; x.save(); x.translate(q[0],q[1]-r); x.fillStyle='#e3123f'; x.beginPath(); x.arc(0,0,r,0,7); x.fill(); x.rotate(-time*9); x.strokeStyle='#ff8fa6'; x.lineWidth=r*.22; x.beginPath(); x.arc(r*.1,0,r*.55,0,2.2); x.stroke(); x.restore(); } break;
    }
    case 'leap': {
      // Robot kutunun üstünde yaylanır, sonra sağ üstteki kutuya atlar; kutular her turda sola aşağı kayar.
      const T=1.65, n=Math.floor(time/T), u=time/T-n, hold=u<.45?u/.45:0, f=u<.45?0:Math.min(1,(u-.45)/.4), C=['#f2574a','#2f93e6','#35b877','#9a62e0','#ffab22'], S=q=>q*q*(3-2*q), sh=S(f), X=i=>32+(i-sh)*40, Y=i=>66-(i-sh)*20, sq=1-hold*.25;
      x.strokeStyle='#a5602c'; x.lineWidth=.8; for(let i=-6;i<8;i++) { const p=((i*18-(n+sh)*20)%126+126)%126-12; x.beginPath(); x.moveTo(-5,p+4); x.lineTo(105,p-51); x.stroke(); } x.fillStyle='#ffe2ad55'; x.beginPath(); x.moveTo(8,0); x.lineTo(46,0); x.lineTo(76,100); x.lineTo(30,100); x.fill();
      for(let i=2;i>-2;i--) { const p=X(i), h=26, k=i===0&&f===0?sq:1, y=Y(i)+h*(1-k), c=C[(((n+i)%5)+5)%5], w=15; x.fillStyle='#0002'; x.beginPath(); x.ellipse(p+5,Y(i)+h+7,18,7,0,0,7); x.fill(); x.fillStyle=c; x.beginPath(); x.moveTo(p-w,y); x.lineTo(p,y+7.5); x.lineTo(p,y+7.5+h*k); x.lineTo(p-w,y+h*k); x.fill(); x.beginPath(); x.moveTo(p+w,y); x.lineTo(p,y+7.5); x.lineTo(p,y+7.5+h*k); x.lineTo(p+w,y+h*k); x.fill(); x.fillStyle='#0003'; x.beginPath(); x.moveTo(p+w,y); x.lineTo(p,y+7.5); x.lineTo(p,y+7.5+h*k); x.lineTo(p+w,y+h*k); x.fill(); x.fillStyle='#ffe3b5'; x.beginPath(); x.moveTo(p-w,y); x.lineTo(p,y-7.5); x.lineTo(p+w,y); x.lineTo(p,y+7.5); x.fill(); x.strokeStyle=c; x.lineWidth=1.6; x.stroke(); }
      const px=32+(sh<1?f*40-sh*40:0), py=66-(f-sh)*20-26*4*f*(1-f)+26*(1-(f===0?sq:1)); x.save(); x.translate(px,py); x.scale(1+hold*.14,1-hold*.22); draw('robot-sevinc',0,-12,28,f>0&&f<1?f*6.283:0); x.restore(); break;
    }
    case 'rhythm': {
      // Robot her vuruşta bir koninin üstünden takla atarak geçer, arkada ekolayzır çubukları oynar.
      const B=time*1.7, f=B-Math.floor(B), k=Math.exp(-f*3), gap=46, X=i=>30+(i+.5-B)*gap, H=['#ff4fa8','#22d8ff','#ffc83a','#8a5cff','#3dffa8']; x.fillStyle='#120b38'; x.fillRect(4,8,92,50); for(let i=0;i<12;i++) { const h=2+Math.floor((.35+.65*k)*(3+2.6*Math.sin(i*2.1+Math.floor(B*2)*1.7))); for(let j=0;j<h;j++) { x.fillStyle=H[(j+Math.floor(B/4))%5]; x.fillRect(6.5+i*7.4,53-j*5.4,6,4.2); } }
      for(let i=0;i<9;i++) { const p=6+i*11.5, y=72-3*Math.abs(Math.sin((B+i*.07)*3.1416)); x.fillStyle='#3a2f78'; x.beginPath(); x.arc(p,y,4.4,0,7); x.fill(); x.strokeStyle=H[i%5]; x.lineWidth=1.5; x.beginPath(); x.moveTo(p+4,y); x.lineTo(p+5.5+2*Math.sin(B*3.1416),y-9); x.stroke(); }
      x.fillStyle='#2a1c66'; x.fillRect(0,78,100,22); for(let i=-1;i<9;i++) { const p=((i*gap/4-B*gap)%(gap*2.25)+gap*2.25)%(gap*2.25)-12; x.fillStyle=H[((i%5)+5)%5]; x.globalAlpha=.35+.5*k; x.fillRect(p,79,gap/4-1.4,5); } x.globalAlpha=1; x.fillStyle='#ff4fa8'; x.fillRect(0,85,100,1.6);
      for(let i=Math.floor(B)-1;i<B+2;i++) { const p=X(i); x.fillStyle='#ff6a10'; x.beginPath(); x.moveTo(p-6,79); x.lineTo(p,62); x.lineTo(p+6,79); x.fill(); x.fillStyle='#fff'; x.fillRect(p-3,70,6,3); draw('pil',p,30,9); } draw('ritimci',30,64-34*4*f*(1-f)*.8,32,f*6.283); break;
    }
    case 'jetpack': {
      // Robot camlı koridorda dalgalanarak uçar, pilleri toplar, şimşekli çubukların arasından geçer.
      const cam=time*26, H=u=>50-17*Math.sin(u*.05), at=(i,g)=>((i*g-cam)%(g*3)+g*3)%(g*3)-20; for(let i=0;i<5;i++) { const p=((i*37-cam*.3)%185+185)%185-40, c=['#ff7a59','#e85fa8','#ffc23d'][i%3]; x.fillStyle=c; for(let k=-1;k<2;k++) { x.beginPath(); x.ellipse(p+k*4,84-6*(k===0),2.2,9,k*.35,0,7); x.fill(); } } for(let i=0;i<6;i++) { const p=120-((time*9+i*29)%150), y=24+i*23%44; x.fillStyle=i%2?'#ffd84d':'#ff9a3c'; x.beginPath(); x.ellipse(p,y,4,2.2,0,0,7); x.fill(); x.beginPath(); x.moveTo(p+3,y); x.lineTo(p+7,y-2.6); x.lineTo(p+7,y+2.6); x.fill(); }
      x.fillStyle='#dbe6ee'; x.fillRect(0,0,100,11); x.fillRect(0,87,100,13); x.fillStyle='#ff8a1f'; x.fillRect(0,9,100,2); x.fillRect(0,87,100,2); for(let i=0;i<3;i++) { const p=at(i,62); x.fillStyle='#b9cad8'; x.fillRect(p-3,9,6,80); x.fillStyle='#22e6ff'; x.fillRect(p-.7,16,1.4,64); }
      for(let i=0;i<3;i++) { const p=at(i,62)+31, u=p-34+cam, up=H(u)>50, y0=up?16:62, y1=y0+22; x.strokeStyle='#ffe14d'; x.lineWidth=2; x.beginPath(); x.moveTo(p,y0); for(let k=1;k<5;k++) x.lineTo(p+(k<4?3.2*Math.sin(k*9+Math.floor(time*14)*2.3):0),y0+k*5.5); x.stroke(); for(const y of [y0,y1]) { x.fillStyle='#ff7a2e'; x.beginPath(); x.arc(p,y,4,0,7); x.fill(); x.fillStyle='#2b3440'; x.beginPath(); x.arc(p,y,2.4,0,7); x.fill(); } }
      for(let i=0;i<9;i++) { const p=((i*20.67-cam)%186+186)%186-20; if(p>38) draw('pil',p,H(p-34+cam),9); } draw('roketli',34,H(cam),34,.16*Math.cos(cam*.05)*-1); break;
    }
    case 'swing': {
      // Robot balonun halkasında sallanır, bırakır ve sıradaki balona uçar.
      const T=2.6, n=Math.floor(time/T), u=time/T-n, gap=52, cam=(n+(u<.6?0:(u-.6)/.4)**1)*gap, X=i=>30+i*gap-cam; x.fillStyle='#d99a6c'; for(let i=0;i<6;i++) { const p=((i*31-cam*.35)%186+186)%186-30, h=26+i*7%19; x.beginPath(); x.moveTo(p-12,92); x.quadraticCurveTo(p-4,92-h*.5,p,92-h); x.quadraticCurveTo(p+4,92-h*.5,p+12,92); x.fill(); } x.fillStyle='#6fae4a'; x.fillRect(0,86,100,6); x.fillStyle='#2fa7b0'; x.fillRect(0,92,100,8);
      const C=['#f0384a','#ff9d1f','#1fa8e0','#8f4fd6']; for(let i=n-1;i<n+3;i++) { const p=X(i), c=C[((i%4)+4)%4]; for(let k=0;k<5;k++) { x.fillStyle=k%2?'#fff4e0':c; x.beginPath(); x.ellipse(p,14,12*(1-k*.21),13,0,0,7); x.fill(); } x.strokeStyle='#7a4c26'; x.lineWidth=.8; x.beginPath(); x.moveTo(p-4,26); x.lineTo(p,34); x.lineTo(p+4,26); x.stroke(); x.strokeStyle='#19d3c5'; x.lineWidth=2; x.beginPath(); x.arc(p,37,3.4,0,7); x.stroke(); }
      const a=u<.6?-.9*Math.cos(u/.6*Math.PI):0; let px,py,r=0; if(u<.6) { px=X(n)+sin(a)*30; py=38+Math.cos(a)*30; r=-a*.7; x.strokeStyle='#8a5f34'; x.lineWidth=1.6; x.beginPath(); x.moveTo(X(n),39); x.lineTo(px,py-7); x.stroke(); } else { const k=(u-.6)/.4, s0=X(n)+sin(.9)*30, s1=X(n+1)-sin(.9)*30; px=s0+(s1-s0)*k; py=38+Math.cos(.9)*30-22*Math.sin(k*Math.PI); r=k*6.283-.63*(1-k)+.63*k; } draw('robot-sevinc',px,py,27,r); break;
    }
    case 'meteor': {
      // Göktaşları sıra sıra iner, geminin ışığı değen toza dönüşür.
      for(let i=0;i<34;i++) { x.fillStyle='rgba(255,255,255,'+(.35+.3*sin(time*2+i))+')'; x.fillRect((i*37.7)%100,(i*23.3+time*3)%100,1,1); } const g=x.createRadialGradient(76,84,4,86,96,34); g.addColorStop(0,'#7fd0f0'); g.addColorStop(.7,'#2f6fb8'); g.addColorStop(1,'#142a5c'); x.fillStyle=g; x.beginPath(); x.arc(88,98,30,0,7); x.fill();
      const n=Math.floor(time/1.1), u=time/1.1-n, slot=k=>k%3, sx=22+slot(n)*28, px=22+slot(n-1)*28, X=px+(sx-px)*Math.min(1,u*2.4); for(let r=0;r<2;r++) for(let c=0;c<3;c++) { const mx=22+c*28+sin(time*.9)*3, my=16+r*20, gone=r===1&&c===slot(n)&&u>.72; if(gone) { const k=(u-.72)/.28; for(let i=0;i<7;i++) { x.fillStyle='rgba(200,190,185,'+(1-k)+')'; x.beginPath(); x.arc(mx+Math.cos(i*.9)*k*14,my+sin(i*.9)*k*12,2.4*(1-k)+.4,0,7); x.fill(); } continue; } x.save(); x.translate(mx,my); x.rotate(time*.5+c+r); x.fillStyle='#8d847f'; x.beginPath(); for(let i=0;i<9;i++) { const a=i/9*6.283, q=8+sin(i*2.7+c*2+r)*1.4; x.lineTo(Math.cos(a)*q,sin(a)*q); } x.fill(); x.fillStyle='rgba(40,30,40,.35)'; for(const [a,b,q] of [[-2,-2,2.2],[3,1,1.6],[-1,4,1.3]]) { x.beginPath(); x.arc(a,b,q,0,7); x.fill(); } x.restore(); }
      if(u>.45&&u<.74) { x.fillStyle='#8ff6ff'; x.fillRect(X-1,68-(u-.45)/.29*28,2,9); } draw('uzay-gemisi',X,80,36,0); break;
    }
    case 'climber': {
      // Araba tepeleri aşar, yol sola akar, pil toplanır.
      const at=time*34, hill=q=>66+sin(q*.045)*9+sin(q*.021+1)*6, land=(d,c,up)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(-10,110); for(let i=-10;i<=110;i+=3) x.lineTo(i,up+(d<1?sin((i+at*d)*.05+d*9)*7:hill(i+at)-up)); x.lineTo(110,110); x.fill(); };
      land(.25,'#a9c7dc',44); land(.55,'#7fb35c',54); land(1,'#5b9a35',0); x.lineWidth=4; x.strokeStyle='#8a6038'; x.beginPath(); for(let i=-10;i<=110;i+=3) x.lineTo(i,hill(i+at)+1); x.stroke();
      const X=40, y=hill(X+at), tilt=Math.atan2(hill(X+at+12)-hill(X+at-12),24), px=120-(at%120); if(px>X+10) draw('pil',px,hill(px+at)-9,12,.15); x.save(); x.translate(X,y-13+sin(time*21)*.5); x.rotate(tilt); x.scale(-1,1); draw('arazi-arabasi',0,0,38,0); x.restore(); break;
    }
    case 'helix': {
      // Kule döner, robot boşluk gelince bir alt kata iner; geçilen kat yukarıda kaybolur.
      const T=1.7, n=Math.floor(time/T), u=time/T-n, go=Math.max(0,(u-.62)/.38), cam=(n+go*go)*30, hop=u<.62?Math.abs(sin(u/.31*Math.PI))*9:0, gap=i=>((i*2.3)%6.28); x.fillStyle='#b9a07a'; x.fillRect(41,-20,18,150); x.fillStyle='rgba(60,40,20,.25)'; for(let i=-1;i<9;i++) { const y=((i*14-cam)%126+126)%126-14; x.fillRect(41,y,18,1.4); x.fillRect(i%2?47:53,y,1.2,14); }
      for(let i=n+4;i>=n-1;i--) { const y=66+(i-n)*30-(cam-n*30), turn=gap(i)-(i===n?(1-Math.min(1,u/.6))*2.2:i>n?2.2:0); if(i<n) x.globalAlpha=Math.max(0,1-go*2-.4); for(const [d,c,h] of [[5,'#7b6446','#b8341c'],[0,'#57a03a','#ff5a24']]) for(let k=0;k<40;k++) { const a=k/40*6.283, q=((a-turn+Math.PI)%6.283+6.283)%6.283-Math.PI; if(Math.abs(q)<.5) continue; x.fillStyle=q>.5&&q<1.1&&i%2?h:c; x.beginPath(); x.moveTo(50,y+d-8); x.lineTo(50+sin(a)*34,y+d-8+Math.cos(a)*10); x.lineTo(50+sin(a+.17)*34,y+d-8+Math.cos(a+.17)*10); x.fill(); } x.globalAlpha=1; }
      draw('robot-sevinc',50,51-hop,25,0); break;
    }
    case 'hopper': {
      // Yaylı robot sırayla üst buluta zıplar, bulutlar aşağı akar, basılan bulut çöker.
      const n=Math.floor(time*1.1), u=time*1.1-n, rise=(n+u*u*(3-2*u))*24, X=i=>50+[-20,15,-6,22,-16,8][((i%6)+6)%6], puff=(a,b,k)=>{ x.fillStyle='#fff'; x.beginPath(); for(const [e,f,r] of [[-10,1,5],[0,0,7],[10,1,5],[-5,3,5],[5,3,5]]) { x.moveTo(a+e*k+r*k,b+f*k); x.arc(a+e*k,b+f*k,r*k,0,7); } x.fill(); };
      x.globalAlpha=.4; for(let i=0;i<4;i++) puff(8+i*29,((i*37+rise*.35)%130)-14,.7); x.globalAlpha=1; for(let i=n-2;i<n+5;i++) { const y=80-(i*24-rise), on=i===n?Math.max(0,1-u*4):0; puff(X(i),y+on*4,1); if(i%3===1&&i>n) draw('pil',X(i),y-13,12); }
      const a=X(n)+(X(n+1)-X(n))*u, y=80-(n*24+u*24-rise)-Math.sin(u*Math.PI)*20; draw('yayli',a,y-22,34,(X(n+1)-X(n))*.004*sin(u*3.14)); break;
    }
    case 'den': {
      // Karanlık odada iki robot yastık atar; arada ışık yanar, o sırada ikisi de donar.
      const k=time%6/6, lit=k>.72, t=lit?0:k*6, hit=u=>Math.max(0,1-Math.abs(u-.9)*6); x.fillStyle=lit?'#e8b878':'#33408c'; x.fillRect(-20,-20,150,78); x.fillStyle=lit?'#a8713f':'#4a4472'; x.fillRect(-20,56,150,60); x.fillStyle='#ffe08a'; x.beginPath(); x.roundRect(42,lit?8:14,lit?16:2.5,lit?48:42,1); x.fill();
      const a=t/1.5%1, b=(t/1.5+.5)%1; draw('robot-merhaba',20,60-hit(b)*3,36,lit?0:-.1*hit(b)); draw('robot-sevinc',80,60-hit(a)*3,36,lit?0:.1*hit(a)); if(!lit) { draw('yastik',26+a*46,42-sin(a*3.14)*22,17,a*7); draw('yastik',74-b*46,48-sin(b*3.14)*16,17,-b*7); } else { draw('yastik',38,78,17,.2); draw('yastik',62,80,17,-.3); } break;
    }
    case 'surf': {
      // Robot dalgaların üstünde kayar, arada rampadan uçar gibi zıplar, pilleri toplar; önde iki sıra dalga akar.
      const hop=Math.max(0,sin(time*1.6)-.35)*20, wave=(y,a,v,c)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(-20,110); for(let i=-20;i<=124;i+=4) x.lineTo(i,y+a*sin(i*.09+time*v)+a*.4*sin(i*.21-time*v*.6)); x.lineTo(124,110); x.fill(); }; x.fillStyle='#bfeaf8'; x.fillRect(-20,-20,150,70); x.fillStyle='#ffffffc0'; for(let i=0;i<3;i++) { const X=((i*48-time*3)%144+144)%144-22; x.beginPath(); x.ellipse(X,10+i%2*9,13,4,0,0,tau); x.ellipse(X-4,7+i%2*9,6,4,0,0,tau); x.fill(); }
      wave(40,2.4,1.6,'#5fd0e2'); for(let i=0;i<2;i++) { const u=((time*.34+i*.5)%1), X=118-u*140; if(X>56) draw('pil',X,40+i*5-hop*.5,10); } wave(57,3,2.3,'#22acc9'); draw('sorf-tahtasi',45+4*sin(time*.9),45-hop+1.6*sin(time*2.3),50,-.05+.07*sin(time*2.3)-hop*.012); wave(72,3,3,'#1490b2'); x.strokeStyle='#ffffffb0'; x.lineWidth=1.6; x.lineCap='round'; for(let i=0;i<5;i++) { const X=((i*29-time*34)%150+150)%150-20; x.beginPath(); x.moveTo(X,80+i%3*6); x.lineTo(X+10,79+i%3*6); x.stroke(); } break;
    }
    case 'racer': {
      // Yarış arabası virajlı yolda sağa sola kayar, pilleri toplar, rakip arabayı geçer.
      const t=time%4/4, wob=sin(time*1.57), road=v=>50+wob*14*(1-v)*(1-v); x.fillStyle='#8cc2ec'; x.fillRect(-20,-10,160,42); x.fillStyle='#8fa9c4'; x.beginPath(); x.moveTo(-20,32); for(const [a,b] of [[0,14],[14,24],[30,8],[48,25],[66,12],[84,24],[104,10],[130,32]]) x.lineTo(a,b); x.fill(); x.fillStyle='#6fa24c'; x.fillRect(-20,30,160,70);
      const row=v=>{ const d=v*v, y=31+d*58; return [road(v),y,3+d*46]; }; for(let i=0;i<24;i++) { const v=i/24, [a,y,w]=row(v), [b,z,q]=row((i+1.2)/24), on=((i*.5-time*7)%2+2)%2<1; for(const [e,c] of [[1.16,on?'#d8262c':'#f4f1ea'],[1,'#50535c']]) { x.fillStyle=c; x.beginPath(); x.moveTo(a-w*e,y); x.lineTo(a+w*e,y); x.lineTo(b+q*e,z); x.lineTo(b-q*e,z); x.fill(); } if(on) { x.fillStyle='#f4f1ea'; x.fillRect(a-w*.03,y,w*.06,z-y); } }
      for(let i=0;i<2;i++) { const v=((time*.45+i*.5)%1), [a,y,w]=row(v); if(v<.62) draw('pil',a+w*.4*(i?1:-1),y-3-v*4,2+v*11); } draw('yaris-arabasi',50+sin(time*1.57+.7)*13,62-Math.abs(sin(time*17))*.6,43,sin(time*1.57+2)*.05); break;
    }
    case 'strider': {
      // İki şeritli yolda araçlar karşılıklı geçer, robot aradan zıplayıp öbür kaldırıma varır.
      const k=time%3/3, up=k<.5?Math.max(0,sin(k*4*tau)):0, n=Math.min(2,Math.floor(k*4)+(k<.5?smooth(k*4%1):0)); x.fillStyle='#7fae55'; x.fillRect(-20,20,160,70); x.fillStyle='#4d5058'; x.fillRect(-20,33,160,34); x.fillStyle='#e8e8e2'; for(let i=-1;i<6;i++) x.fillRect(i*22+4,49.3,11,1.4);
      const far=((time*38)%150)-25, near=125-((time*46+40)%150); draw('yol-minibus',far,40,30); const rob=()=>draw(k>.55?'robot-sevinc':'robot-merhaba',50,74-n*22-up*7,24,sin(time*5)*.04); if(n>1) { rob(); } x.save(); x.translate(near,56); x.scale(-1,1); draw('yol-kamyonet',0,0,29); x.restore(); if(n<=1) rob(); draw('pil',78,26+sin(time*4),9); break;
    }
    case 'hedge': {
      // Robot çitlerin arasındaki yolda pilleri toplar, bulut arkasından gelir; yol altından kayar.
      const t=time%1.2/1.2, n=Math.floor(time/1.2), k=time%4.8/4.8; x.fillStyle='#e2cfa8'; x.fillRect(-20,36,160,26);
      for(let i=-1;i<4;i++) { const X=i*40-t*40+14; draw('simsir',X,26,34); draw('simsir',X+20,72,38); } for(let i=0;i<4;i++) { const X=52+(i-t)*24; if(X>44) draw('pil',X,49+sin(time*4+i+n),9); }
      const bx=2+10*sin(k*tau), by=43+2*sin(time*3); x.fillStyle='#ffd9e2'; for(const [a,b,r] of [[-6,3,5],[6,3,5],[0,0,8]]) { x.beginPath(); x.arc(bx+a,by+b,r,0,tau); x.fill(); } x.fillStyle='#1c1430'; for(const e of [-2.6,2.6]) { x.beginPath(); x.ellipse(bx+e+1,by,1.1,1.7,0,0,tau); x.fill(); }
      draw(sin(k*tau)>.5?'robot-sevinc':'robot-merhaba',40,44-Math.abs(sin(time*9))*1.5,25,sin(time*9)*.05); break;
    }
    case 'isles': {
      // Robot adadan adaya zıplar, aradaki pili alır; adalar altından kayar.
      const t=time%1.6/1.6, n=Math.floor(time/1.6), hop=t<.62?sin(t/.62*tau/2):0, slide=t<.62?t/.62:1; for(const [u,y,w] of [[20,58,34],[66,64,44],[104,56,30]]) { const X=((u-time*3)%130+130)%130-15; x.fillStyle='#ffffffd0'; x.beginPath(); x.ellipse(X,y,w*.5,6,0,0,tau); x.ellipse(X-w*.16,y-4,w*.2,6,0,0,tau); x.ellipse(X+w*.12,y-5,w*.24,7,0,0,tau); x.fill(); }
      for(let i=-1;i<3;i++) { const X=30+(i+1-slide)*44-0, y=46+((n+i)%2?3:0); draw('ada',X,y+5,40); if(i>=0) { const k=X-22, hit=i===0&&t>.3; if(!hit) draw('pil',k,18+2*sin(time*4+i),9); } }
      draw(hop?'robot-sevinc':'robot-merhaba',30,34-hop*15+(1-slide)*0,23,hop?.12:0); break;
    }
    case 'copter': {
      // Pervaneli robot yükselip alçalarak iki kaya sütununun arasından geçer.
      const t=time%4, y=u=>32+9*sin(u*tau/2); for(const [u,h,w] of [[14,20,24],[48,14,20],[84,22,28]]) { x.fillStyle='#8fb0dc'; x.beginPath(); x.moveTo(u-w,56); x.lineTo(u,56-h); x.lineTo(u+w,56); x.fill(); x.fillStyle='#f4f8ff'; x.beginPath(); x.moveTo(u-w*.45,56-h*.55); x.lineTo(u,56-h); x.lineTo(u+w*.45,56-h*.55); x.lineTo(u+w*.1,56-h*.45); x.lineTo(u-w*.15,56-h*.6); x.fill(); }
      x.fillStyle='#eaf2ff'; x.fillRect(0,56,100,30); for(let i=0;i<4;i++) draw('dag-cam',((i*32-time*14)%128+128)%128-14,50,17);
      for(let i=0;i<2;i++) { const X=((i*64-time*25)%128+128)%128-14, g=y((X-34)/25+t); for(const [a,b] of [[-8,g-13],[g+13,70]]) { box('#7b8696',X-6,a,12,b-a,3); box('#96a1b0',X-6,a,4,b-a,3); } box('#ffffff',X-7,g+12,14,4,2); if(X>36) draw('pil',X,g,9); }
      const p=y(t), k=cos(time*30)*9; draw('pervaneli',34,p,24,sin(t*tau/2+1)*.12); break;
    }
    case 'runner': {
      // Robot arkadan görünür: şerit değiştirip pil toplar, sonra çitin üstünden zıplar.
      const t=time%3.6, pt=(u,z)=>{ const s=4/(4+z); return [50+u*17*s,20+42*s,s]; }, D=t*7, lane=t<.9?0:t<1.2?(t-.9)/.3:t<3?1:1-(t-3)/.6, q=(t-1.85)/.7, up=q>0&&q<1?4*q*(1-q):0;
      for(const [u,h,w] of [[8,16,20],[30,11,16],[66,12,17],[94,18,22]]) { x.fillStyle='#7f9fc9'; x.beginPath(); x.moveTo(u-w,25); x.lineTo(u,25-h); x.lineTo(u+w,25); x.fill(); x.fillStyle='#f4f8ff'; x.beginPath(); x.moveTo(u-w*.45,25-h*.55); x.lineTo(u,25-h); x.lineTo(u+w*.45,25-h*.55); x.lineTo(u+w*.12,25-h*.45); x.lineTo(u-w*.15,25-h*.6); x.fill(); } x.fillStyle='#e6effd'; x.fillRect(0,24,100,60); for(let i=6;i>=0;i--) { const z=((i*2.6-D)%18.2+18.2)%18.2-.5, [X,Y,s]=pt((i%2?1:-1)*(2.7+i%3*.4),z); draw('dag-cam',X,Y-13*s,30*s); }
      for(let i=13;i>=-2;i--) { const z=i*1.4-D%1.4, a=pt(-1.55,max(z,-2.3)), b=pt(1.55,max(z,-2.3)), c=pt(1.55,z+1.45), d=pt(-1.55,z+1.45); x.fillStyle=(i+Math.floor(D/1.4))%2?'#d3e1f7':'#dce8fa'; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.lineTo(c[0],c[1]); x.lineTo(d[0],d[1]); x.fill(); line('#a9c0e8',1.2*a[2],a[0],a[1],d[0],d[1]); line('#a9c0e8',1.2*b[2],b[0],b[1],c[0],c[1]); }
      const man=()=>{ const X=50+lane*17, f=up?q<.5?10:11:Math.floor(time*17)%10; oval('#1c143055',X,62,6,1.6); x.drawImage(sprite('kosu-arka'),f%4*320,(f/4|0)*360,320,360,X-15,62-34*.88-up*15,30,34); };
      const far=[[0,0,'dag-kutuk'],...[4,5.6,7.2].map(z=>[0,z,'pil']),...[9,10.6,18,19.6].map(z=>[1,z,'pil']),[1,15.3,'dag-kutuk'],[-1,15.3,'dag-kutuk'],[0,15.3,'dag-kutuk']].map(([u,z,k])=>[u,z-D+.5,k]).filter(o=>o[1]>-1.8&&o[1]<17&&(o[2]!=='pil'||o[1]>.2)).sort((a,b)=>b[1]-a[1]); let done=false;
      for(const [u,z,k] of far) { if(z<0&&!done) { man(); done=true; } const [X,Y,s]=pt(u,z), w=(k==='pil'?10:22)*s; draw(k,X,Y-w*(k==='pil'?.6:.37),w); } if(!done) man(); break;
    }
    case 'depot': {
      // Raftaki ayı kamyona taşınır, kamyon yola çıkar.
      const t=time%4.4, e=Math.max(0,Math.min(1,(t-.7)/1)), k=e*e*(3-2*e), go=Math.max(0,t-2.6)**2*60; x.fillStyle='#e9d2a8'; x.fillRect(6,6,88,24); x.fillStyle='#b5733c'; x.fillRect(4,28,92,4); draw('roket',22,18,20); draw('ordek',78,18,20); if(e<1) draw('ayi',50+(45-50)*k,18+(45-18)*k,20+Math.sin(k*Math.PI)*5);
      x.save(); x.translate(45-go,48); drawTruck(x,46,30,'#f0394a','#a81f30',[{kind:'ayi',slot:-1,need:1,got:t>1.7?1:0},{kind:'roket',slot:-1,need:1,got:1}],{pic:sprite}); x.restore(); draw('robot-merhaba',84,48,24); break;
    }
    case 'chess': {
      // At L biçiminde sıçrar, sonra piyonu alır.
      const t=time%4.8, S=22, bx=6, by=7, at=(r,c)=>[bx+(c+.5)*S,by+(r+.5)*S], hop=[[3,0],[1,1],[0,3]], u=Math.max(0,Math.min(1.999,(t-.8)/.9)), k=t<.8?0:Math.floor(u), f=t<.8?0:u-k, a=at(...hop[k]), b=at(...hop[k+1]), e=f*f*(3-2*f); drawBoard(x,bx,by,S,4,1,['#5b8fc9','#eaf3ff','#2d4f86']);
      drawMan(x,1,6,...at(0,1),S); drawMan(x,1,1,...at(1,2),S); if(u<1.8) drawMan(x,1,5,...at(0,3),S); drawMan(x,0,1,...at(2,3),S); if(f>0&&u<1.95) { x.fillStyle='#ffe14d88'; x.fillRect(b[0]-S/2,b[1]-S/2,S,S); } drawMan(x,0,2,a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e-Math.sin(f*Math.PI)*10,S*(1+Math.sin(f*Math.PI)*.25),f?1:0); break;
    }
    case 'checkers': {
      // Mavi taş iki kırmızının üstünden atlar ve dama olur.
      const t=time%4.4, S=18, bx=5, by=6, at=(r,c)=>[bx+(c+.5)*S,by+(r+.5)*S], hop=[[4,1],[2,3],[0,1]], u=Math.max(0,Math.min(1.999,(t-.7)/.7)), k=t<.7?0:Math.floor(u), f=t<.7?0:u-k, a=at(...hop[k]), b=at(...hop[k+1]), e=f*f*(3-2*f); drawBoard(x,bx,by,S,5);
      if(u<.6) drawPiece(x,1,false,...at(3,2),S*.86); if(u<1.6) drawPiece(x,1,false,...at(1,2),S*.86); drawPiece(x,1,false,...at(1,4),S*.86); drawPiece(x,0,false,...at(4,3),S*.86);
      drawPiece(x,0,u>1.95,a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e-Math.sin(f*Math.PI)*9,S*(.86+Math.sin(f*Math.PI)*.25),f?1:0); break;
    }
    case 'eyes': {
      // Mercek çayırda gezer; sahibi değiştikçe görüntü de değişir.
      const who=[0,2,6][Math.floor(time/3.6)%3], S=(eyeScenes[who] ||= sceneFor(who)), K=.72, ox=-7, X=50+sin(time*.9)*24, Y=38+sin(time*1.4)*9, R=19; x.save(); x.translate(ox,-12); x.scale(K,K); drawWorld(x,S,time); x.restore();
      x.save(); x.beginPath(); x.arc(X,Y,R,0,tau); x.clip(); x.translate(ox,-12); x.scale(K,K); drawEye(x,S,who,(X-ox)/K,(Y+12)/K,time); x.restore();
      for(const [f,w] of [['#1c1430',3.6],['#ffcb2e',2.2]]){ x.beginPath(); x.arc(X,Y,R,0,tau); x.strokeStyle=f; x.lineWidth=w; x.stroke(); } draw(['h-kopek','','h-yilan','','','','h-salyangoz'][who],82,16,25); break;
    }
    case 'timetrip': {
      // Yanlış çağdaki eşya zaman kapısına çekilir.
      const t=time%4.2, r=Math.floor(time/4.2)%3, own=[['piramit','firavun'],['mamut','ates'],['kale','degirmen']][r], odd=['tv','telefon','ucak'][r], k=Math.max(0,Math.min(1,(t-1.8)/1.1)), e=k*k;
      drawThing(x,own[0],25,22,34); drawThing(x,own[1],76,20,28); drawGate(x,50,44,27,time,k); if(k<1){ x.save(); x.translate(50+(1-e)*0,20+e*24-Math.abs(Math.sin(t*5))*3*(1-k)); x.rotate(k*6); drawThing(x,odd,0,0,25*(1-e*.85)); x.restore(); } break;
    }
    case 'station': {
      // Modüller sırayla uçup istasyona takılır.
      x.fillStyle='#ffffffb0'; for(let i=0;i<16;i++){ x.beginPath(); x.arc((i*37)%100,(i*23)%58,.5+(i%3)*.25,0,Math.PI*2); x.fill(); }
      const t=time%7, S=19, ids=['anten','kubbe','panel']; ids.forEach((id,i)=>{ const p=Math.max(0,Math.min(1,(t-.4-i*1.5)/1.1)), e=p*p*(3-2*p), X=50+(i-1)*S*1.13, Y=41-S*.93; if(p>0) drawModule(x,id,X+(1-e)*(i-1.4)*50,Y-(1-e)*34,S,{}); });
      drawHub(x,50,41+Math.sin(time*1.4)*.4,S,{t:time,lit:Math.floor(Math.max(0,Math.min(3,(t-.4)/1.5)))*2}); draw('robot-merhaba',50,42,13); break;
    }
    case 'typo': {
      // Büyüteç kartları gezer, böcek saklandığı karttan zıplar.
      const t=time%4.5, r=Math.floor(time/4.5), spot=[[26,17],[72,17],[30,39],[74,39]], k=(r*3+1)%4, p=Math.min(1,t/2), found=t>2.2, a=[50,60], e=p*p*(3-2*p);
      spot.forEach(([X,Y],i)=>{ x.beginPath(); x.roundRect(X-20,Y-8.5,40,17,4); x.fillStyle='#fffaf0'; x.fill(); x.strokeStyle=i===k&&found?'#ff5a6e':'#1c1430'; x.lineWidth=1.8; x.stroke(); x.beginPath(); for(let j=0;j<=20;j++) x.lineTo(X-14+28*j/20,Y+Math.sin(j*1.3+i)*2.4); x.lineWidth=2; x.strokeStyle='#1c1430'; x.stroke(); });
      if(found) drawBug(x,spot[k][0],spot[k][1]-2-Math.abs(Math.sin(t*6))*5,25,BUGS[r%6],time);
      draw('buyutec',a[0]+(spot[k][0]+6-a[0])*e+Math.sin(time*3)*2,a[1]+(spot[k][1]+9-a[1])*e,found?0.01:27); break;
    }
    case 'story': {
      // Üç resim sırayla yerine gelir, hikâye değişir.
      const t=time%8, id=t<4?'kardan':'balon', u=t%4; [[0,18,18],[3,50,24],[4,82,18]].forEach(([k,X,Y],i)=>{ const p=Math.max(0,Math.min(1,(u-i*.6)/.45)), e=p*p*(3-2*p); if(p>0) drawTale(x,id,k,X,Y+(1-e)*50,29*(.6+.4*e),{edge:u>2.2?'#ffe14d':'#fff'}); });
      draw('robot-dusun',50,51+Math.sin(time*2.5),22); break;
    }
    case 'syllables': {
      // Vagon raydan raya geçer, sandıkları toplar.
      const at=(o,f)=>({x:50+o*(14+20*f),y:4+60*f,s:.45+.55*f}), t=time%6, k=Math.floor(t/2), way=[-1,1,0], u=t%2/2, m=Math.min(1,u/.35), e=m*m*(3-2*m), from=way[(k+2)%3], X=from+(way[k]-from)*e;
      for(const o of [-1,0,1]){ x.beginPath(); for(const [w,f] of [[-.42,0],[.42,0],[.42,1.2],[-.42,1.2]]){ const p=at(o+w,f); x.lineTo(p.x,p.y); } x.fillStyle='#d9b98acc'; x.fill(); x.strokeStyle='#5b6478'; x.lineWidth=1; for(const s of [-.22,.22]){ const p=at(o+s,0), q=at(o+s,1.2); x.beginPath(); x.moveTo(p.x,p.y); x.lineTo(q.x,q.y); x.stroke(); } }
      if(u<.9){ const p=at(way[k],u/.9*.8); drawCrate(x,p.x,p.y,22*p.s,['ma','ti','lo'][k],['#ff9d3d','#b98bff','#4fb3ff'][k]); } const c=at(X,.95); drawWagon(x,c.x,c.y,22,null); draw('robot-tamam',c.x,c.y-16+Math.sin(time*9)*.5,20); drawWagon(x,c.x,c.y,22,null); break;
    }
    case 'organs': {
      // Mercek bir organdan ötekine geçer, altındaki organ büyür.
      const all=[['beyin',24,16,20],['akciger',50,38,27],['mide',22,46,18]], t=time%6, k=Math.floor(t/2), a=all[k], b=all[(k+1)%3], m=Math.max(0,Math.min(1,(t%2-1.2)/.8)), e=m*m*(3-2*m), X=a[1]+(b[1]-a[1])*e, Y=a[2]+(b[2]-a[2])*e, R=14, row=()=>all.forEach(([n,u,v,s])=>drawOrgan(x,n,u,v,s,time));
      row(); x.save(); x.beginPath(); x.arc(X,Y,R,0,7); x.fillStyle='#fff0e2'; x.fill(); x.clip(); x.translate(X,Y); x.scale(1.3,1.3); x.translate(-X,-Y); row(); x.restore();
      x.lineCap='round'; for(const [c,w] of [['#1c1430',3.4],['#3a7bff',2]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(X+R*.75,Y+R*.75); x.lineTo(X+R*1.3,Y+R*1.3); x.stroke(); } for(const [c,w] of [['#1c1430',2.4],['#e8f0ff',1.3]]){ x.beginPath(); x.arc(X,Y,R,0,7); x.strokeStyle=c; x.lineWidth=w; x.stroke(); }
      draw('robot-sevinc',80,30+Math.sin(time*2.5),36); break;
    }
    case 'germs': {
      // Mercek elin üstünde gezer, altındaki mikrop büyür.
      const s=62, at=(u,v)=>({x:30+(u-.455)*s,y:3+v*s}), bugs=[[.26,.25,'#7be04a'],[.65,.2,'#c06bff'],[.5,.82,'#35c9d6']], hand=()=>bigHand(x,at,s,['#f2b98f','#d08d63'],false,1), t=time%6, k=Math.floor(t/2), a=bugs[k], b=bugs[(k+1)%3], m=Math.max(0,Math.min(1,(t%2-1.2)/.8)), e=m*m*(3-2*m), p=at(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e), R=13;
      hand(); x.save(); x.beginPath(); x.arc(p.x,p.y,R,0,7); x.fillStyle='#d9f6ff'; x.fill(); x.clip(); x.translate(p.x,p.y); x.scale(1.5,1.5); x.translate(-p.x,-p.y); hand(); for(const [u,v,c] of bugs){ const q=at(u,v); drawGerm(x,q.x,q.y,5,c,time,'gul'); } x.restore();
      x.lineCap='round'; for(const [c,w] of [['#1c1430',3.4],['#ff9d3d',2]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(p.x+R*.75,p.y+R*.75); x.lineTo(p.x+R*1.35,p.y+R*1.35); x.stroke(); } for(const [c,w] of [['#1c1430',2.4],['#ffe9b8',1.3]]){ x.beginPath(); x.arc(p.x,p.y,R,0,7); x.strokeStyle=c; x.lineWidth=w; x.stroke(); }
      draw('robot-merhaba',79,30+Math.sin(time*2.5),36); break;
    }
    case 'matter': {
      // Kap ısınır: dizili tanecikler önce kayar, sonra bütün kaba dağılır.
      const t=time%6, u=t<3?t/3:Math.max(0,1-(t-3)/2.4), w=38, X=9, Y=9;
      heater(x,X+w/2,Y+w*1.05+8,8,w,u<.2?0:u,u<.2?1:0,time); jarShape(x,X,Y,w,w*1.05,'#fff','#e9f6ff50');
      for(let i=0;i<16;i++){ const m=Math.max(0,Math.min(1,(u-.2)*5)), g=Math.max(0,Math.min(1,(u-.6)*5)), a=[.26+(i%4)*.16+Math.sin(time*30+i*2)*.006,.97-Math.floor(i/4)*.16], b=[.08+(i%8)*.12+Math.sin(time*2.4+i)*.03,.97-Math.floor(i/8)*.15+Math.cos(time*3+i*2)*.015], f=[.5+.41*Math.sin(time*(.9+i%5*.17)+i*2.1),.53+.44*Math.sin(time*(1.1+i%4*.21)+i*1.3)], q=k=>(a[k]*(1-m)+b[k]*m)*(1-g)+f[k]*g; particle(x,X+q(0)*w,Y+q(1)*w,2.6,'#3fb0ff'); }
      draw(u>.7?'robot-sevinc':'robot-merhaba',75,32+Math.sin(time*2.5),40); break;
    }
    case 'equation': {
      // Moleküller birer birer eklenir, sayılar eşitlenince kartlar yeşil olur.
      const t=time%4.5, h=t>.8?2:1, w=t>1.6?2:1, won=t>2.1;
      for(const [f,n,X,W,u] of [['H2',h,18,24,10],['O2',1,46,20,9],['H2O',w,82,26,8.5]]){ x.beginPath(); x.roundRect(X-W/2,24,W,32,4); x.fillStyle=won?'#d8ffe0':'#fff6e6'; x.fill(); x.strokeStyle=won?'#2fbf5b':'#1c1430'; x.lineWidth=1.2; x.stroke(); for(let i=0;i<n;i++) drawMolecule(x,f,X,40+(i-(n-1)/2)*15,u); }
      x.lineCap=x.lineJoin='round'; for(const [c,l] of [['#1c1430',4],['#ffe14d',2]]){ x.strokeStyle=c; x.lineWidth=l; x.beginPath(); x.moveTo(59.5,40); x.lineTo(66,40); x.moveTo(63.5,37); x.lineTo(66.3,40); x.lineTo(63.5,43); x.stroke(); }
      draw(won?'robot-sevinc':'robot-dusun',50,13+Math.sin(time*2.5),24); break;
    }
    case 'periodic': {
      // Robot düşünür, kutular sırayla yoklanır, aranan kutu parlar.
      const t=time%4.5, list=[5,6,7,8,9], find=3, i=t<2.4?[0,2,1,4,3,3][Math.floor(t/.4)]:find, won=t>2.4;
      list.forEach((z,k)=>{ const hot=k===i; elementTile(x,13+k*18.5,46-(hot?2+(won?Math.abs(Math.sin(time*6))*2:0):0),hot?20:16.5,z,hot&&won?1:0); if(hot&&!won){ x.beginPath(); x.roundRect(3+k*18.5,34,20,20,3); x.strokeStyle='#ffcb2e'; x.lineWidth=1.6; x.stroke(); } });
      draw(won?'robot-sevinc':'robot-dusun',50,19+Math.sin(time*2.5),31); break;
    }
    case 'magnet': {
      // Mıknatıs yolu gezer, çelik top arkasından gelir ve yıldızı alıp robota varır.
      const t=time%5.2, P=[[16,56],[16,34],[39,34],[39,56],[62,56],[62,34],[84,34]], at=d=>{ const s=Math.max(0,Math.min(5.999,d)), i=s|0, f=s-i; return [P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f]; }, d=t*1.45, B=at(d-.62), M=at(d);
      x.save(); x.translate(0,-10); x.lineCap=x.lineJoin='round'; x.beginPath(); x.roundRect(3,21,94,48,5); x.fillStyle='#fff3d6'; x.fill();
      for(const [c,w] of [['#1c1430',4],['#2f7bff',2.6]]){ x.beginPath(); for(const [a,b,e,f] of [[4,22,96,22],[4,68,96,68],[4,22,4,68],[96,22,96,68],[27.5,45,27.5,68],[50.5,22,50.5,45],[73,45,73,68],[73,45,96,45]]){ x.moveTo(a,b); x.lineTo(e,f); } x.strokeStyle=c; x.lineWidth=w; x.stroke(); }
      if(d-.62<2.9) draw('yıldız',39,56,13); draw('robot-sevinc',84,33+(d>6.4?sin(time*9):0),21); x.beginPath(); x.moveTo(...M); x.lineTo(...B); x.setLineDash([1,2.4]); x.strokeStyle='#10963c'; x.lineWidth=1.2; x.stroke(); x.setLineDash([]);
      steel(x,...B,4.6,t*4); magnetShape(x,...M,15,Math.atan2(B[1]-M[1],B[0]-M[0])-Math.PI/2); x.restore(); break;
    }
    case 'bridge': {
      // Çubuklar sırayla takılır, araba köprüden geçerken zorlanan çubuklar kızarır.
      const t=time%6, N=[[14,52],[38,52],[62,52],[86,52],[38,27],[62,27]].map(([a,b])=>({x:a,y:b})), at=-8+Math.max(0,t-2.6)*36;
      river(x,{l:14,r:86,y:52,sea:64,W:100,H:100,U:100,t});
      [[0,4],[1,4],[1,5],[4,5],[2,5],[3,5]].forEach(([a,b],i)=>{ const k=Math.min(1,Math.max(0,(t-.3-i*.32)*4)); if(!k) return; const near=Math.max(0,1-Math.abs(at-(N[a].x+N[b].x)/2)/26); beam(x,N[a],{x:N[a].x+(N[b].x-N[a].x)*k,y:N[a].y+(N[b].y-N[a].y)*k},3.2,t<2.6?'#e2a35a':`hsl(${130-120*near} 85% 52%)`); });
      for(let i=0;i<3;i++) beam(x,N[i],N[i+1],4,'#6f6a86'); cart(x,at,50.4,13,0,()=>x.drawImage(sprite('robot-merhaba'),-8.5,-21,16.5,16.5),t); for(const p of N){ x.beginPath(); x.arc(p.x,p.y,2,0,7); x.fillStyle='#fff'; x.fill(); x.strokeStyle='#1c1430'; x.lineWidth=.7; x.stroke(); } break;
    }
    case 'orbit': {
      // Uydu gezegenin çevresinde döner, geçtiği yıldızları toplar.
      const t=time, a=t*1.5, p=b=>[50+cos(b)*33,44+sin(b)*27], turn=a%6.283; space(x,100,100,t); x.beginPath(); for(let i=0;i<=40;i++) x.lineTo(...p(i/40*6.283)); x.setLineDash([.6,3]); x.lineCap='round'; x.strokeStyle='#ffffff90'; x.lineWidth=.9; x.stroke(); x.setLineDash([]);
      draw('g-dunya',50,44,36); for(const b of [1.6,3.2,4.8]) if(turn<b) draw('yıldız',...p(b),13); const [X,Y]=p(a); satellite(x,X,Y,27,cos(a)*.15,sprite('robot-sevinc')); break;
    }
    case 'lever': {
      // Robot tahtada dışa doğru yürür, doğru çizgide tahta dengeye gelir.
      const t=time, u=t%4, s=u<1.4?1+u/1.4*3:4, a=u<1.4?-.2*(1-u/1.4*.8):-.04*Math.exp(-(u-1.4)*3)*cos((u-1.4)*11);
      x.fillStyle='#58b04a'; x.fillRect(0,66,100,34); x.beginPath(); x.moveTo(50,46); x.lineTo(57,67); x.lineTo(43,67); x.closePath(); x.fillStyle='#ff7a3d'; x.fill(); x.strokeStyle='#1c1430'; x.lineWidth=.8; x.stroke();
      x.save(); x.translate(50,48); x.rotate(a); x.translate(-50,-48); seesaw(x, { x: 50,y:45,u:8.4,thick:6},100); draw('ayı',33,33,27); const hop=u>1.7?Math.abs(sin(t*7))*2:0; draw('robot-sevinc',50+s*8.4,36.5-hop,18); x.restore(); break;
    }
    case 'graph': {
      // Eğri çizilir, sonra robot vagonuyla üstünden geçer.
      const t=time, u=t%3.4, f=X=>50-18*sin((X-8)/14), n=Math.min(1,u/1.1), line=(c,w)=>{ x.beginPath(); for(let i=0;i<=50*n;i++){ const X=i*2; i?x.lineTo(X,f(X)):x.moveTo(X,f(X)); } x.strokeStyle=c; x.lineWidth=w; x.stroke(); };
      x.strokeStyle='#ffffff60'; x.lineWidth=.6; x.beginPath(); for(let i=1;i<10;i++){ x.moveTo(i*10,0); x.lineTo(i*10,100); x.moveTo(0,i*10); x.lineTo(100,i*10); } x.stroke(); x.lineCap='round'; line('#1c1430',5); line(u<1.1?'#ff4f8f':'#1fc24a',3);
      if(u>1.1){ const X=-12+(u-1.1)/2.3*124; cart(x,X,f(X)-1.5,20,Math.atan2(f(X+1)-f(X-1),2),()=>draw('robot-sevinc',0,-15,24)); } break;
    }
    case 'angles': {
      // Timsah ağzını açar, balık atlar, ağız kapanır.
      const t=time, u=t%2.6, a=u<1.5?8+62*Math.min(1,u/.8):u<1.65?70-62*(u-1.5)/.15:8, f=Math.min(1,Math.max(0,(u-.8)/.7)), v={x:26,y:72}; x.beginPath(); x.moveTo(v.x,v.y); x.arc(v.x,v.y,50,0,-a*Math.PI/180,true); x.fillStyle='#e8506a'; x.fill(); x.beginPath(); x.moveTo(v.x,v.y); x.arc(v.x,v.y,20,0,-a*Math.PI/180,true); x.fillStyle='#ffe14d'; x.fill();
      if(u<1.6) draw('h-balik',98-f*42,70-f*14-sin(f*3.14)*26,20); croc(x,v,68,a,1,{t,happy:u>1.6}); break;
    }
    case 'statue': {
      // Robot notalarla dans eder, sonra müzik susar: ortalık buz mavisi olur, yerinde heykeli durur.
      const t=time, u=t%4.2, still=u>2.7, f=still?0:u, b=Math.abs(sin(f*6));
      if (still) { x.fillStyle='#d9f3ffb0'; x.fillRect(0,0,100,100); x.strokeStyle='#ffffff'; x.lineWidth=5; x.strokeRect(0,0,100,100); draw('heykel',50,56,78+3*Math.max(0,1-(u-2.7)*5)); }
      else { x.save(); x.translate(50,58-b*6); x.rotate(sin(f*6)*.2); draw(sin(f*3)>0?'robot-sevinc':'robot-merhaba',0,0,70); x.restore(); [[16,28,'#ff4f8f'],[84,24,'#ffb21a'],[84,74,'#1fc2a4'],[15,74,'#2f8cff']].forEach(([X,Y,c],i)=>{ const y=Y+sin(f*4+i*1.7)*4; x.beginPath(); x.arc(X,y,9.5,0,7); x.fillStyle=c; x.fill(); draw('nota',X,y,14); }); }
      break;
    }
    case 'mask': {
      // Robot sırayla üç maske takar: önce kulaklar, sonra burun ve şapka gelir.
      const t=time, u=t/2.2%3, i=Math.floor(u), v=u-i, y=62+sin(t*4)*1, k=a=>Math.min(1,Math.max(0,(v-a)*7))+.001, [e,b,h]=[['tavsan','kedi','parti'],['fare','ayi','korsan'],['kedi','inek','cicek']][i], [d,q,s]=[[13,33,54],[25,25,32],[18,25,31]][i], ear=j=>{ x.save(); x.translate(50+j*d,y-q-3); x.rotate(j*(.08+sin(t*6)*.05)); x.scale(j,1); draw('m-k-'+e,0,0,s*k(.05)); x.restore(); };
      draw('robot-sevinc',50,y,84); draw('m-'+h,50,y-[47,36,31][i],[38,56,46][i]*k(.4)); ear(-1); ear(1); draw('m-b-'+b,50,y-8,[31,24,28][i]*k(.22)); break;
    }
    case 'facts': {
      // Soru gelir, doğru kart yeşillenir, ördeğin roketi gezegene doğru bir adım gider.
      const t=time, u=t%2.6, n=Math.floor(t/2.6)%3, ok=u>1.1, d=ok?Math.min(1,(u-1.1)*2):0, X=20+(n+d)*15, ship=(who,X,Y)=>{ draw('roket',X,Y,19,Math.PI/2); draw(who,X-10,Y-1,13); };
      x.fillStyle='#ffffffb0'; for(let i=0;i<14;i++) x.fillRect(i*37%100,i*23%60,1,1); draw('g-saturn',87,16,24); if(d>0&&d<1){ x.fillStyle='#ffcb2e'; x.beginPath(); x.arc(X-18,10,3.4,0,7); x.fill(); } ship('ordek',X,10); ship('ayi',33,25);
      ['h-penguen','g-gunes','g-mars'].forEach((k,i)=>{ const hit=ok&&i===n, c=20+i*30; x.beginPath(); x.roundRect(c-13,36,26,22,5); x.fillStyle=hit?'#b9f5c2':'#fff'; x.fill(); if(hit){ x.strokeStyle='#1a9a43'; x.lineWidth=2; x.stroke(); } draw(k,c,47,hit?22:19); }); break;
    }
    case 'boxes': {
      // Çitler sırayla çekilir, kapanan bahçeye sahibi gelir. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time, u=t%5.2, s=37, X=c=>13+c*s, Y=r=>14+r*s, F=[[0,0,1,0,0],[1,1,2,1,1],[0,0,0,1,0],[2,0,2,1,1],[1,0,1,1,0],[1,0,2,0,1],[0,1,1,1,0]], done=i=>u>.35+i*.5;
      x.beginPath(); x.roundRect(6,7,88,51,8); x.fillStyle='#5fb84f'; x.fill(); for(const c of [0,1]){ const own=c?done(5):done(6); x.beginPath(); x.roundRect(X(c)+4,Y(0)+4,s-8,s-8,4); x.fillStyle=own?(c?'#ffc2cd':'#b9dcff'):'#8ada6a'; x.fill(); if(own) draw(c?'ayi':'ordek',X(c)+s/2,Y(0)+s/2-Math.abs(Math.sin(t*6))*2,27); }
      F.forEach(([a,b,c,d,w],i)=>{ if(!done(i)) return; const k=Math.min(1,(u-.35-i*.5)*4); line('#1c1430',7,X(a),Y(b),X(a)+(X(c)-X(a))*k,Y(b)+(Y(d)-Y(b))*k); line(w?'#ff3d5a':'#1e7bff',4.6,X(a),Y(b),X(a)+(X(c)-X(a))*k,Y(b)+(Y(d)-Y(b))*k); });
      for(const c of [0,1,2]) for(const r of [0,1]){ x.beginPath(); x.arc(X(c),Y(r),4.2,0,7); x.fillStyle='#fff4d6'; x.fill(); x.strokeStyle='#1c1430'; x.lineWidth=1.4; x.stroke(); } break;
    }
    case 'lamp': {
      // Işık üç hayvanın arasında dolaşır; karanlıkta kalanın yalnızca gözleri parlar. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time, u=t%4.8, who=[['h-tilki',24,60],['h-tavsan',52,34],['h-ayi',78,62]], i=Math.floor(u/1.6), n=(i+1)%3, k=Math.max(0,Math.min(1,(u-i*1.6-1.1)/.5)), e=k*k*(3-2*k), X=who[i][1]+(who[n][1]-who[i][1])*e, Y=who[i][2]+(who[n][2]-who[i][2])*e;
      for(const [,a,b] of who){ x.fillStyle='#f6ff8a'; for(const s of [-1,1]){ x.beginPath(); x.ellipse(a+s*3.4,b-2,2.3,2.7,0,0,7); x.fill(); } }
      x.save(); x.beginPath(); x.arc(X,Y,23,0,7); x.fillStyle='#ffeFa0'; x.fill(); x.clip(); x.fillStyle='#8fd65a'; x.fillRect(X-24,Y+8,48,20); for(const [p,a,b] of who) draw(p,a,b-Math.abs(Math.sin(t*6))*1.5,32); x.restore(); x.beginPath(); x.arc(X,Y,23,0,7); x.strokeStyle='#ffe14d'; x.lineWidth=2; x.stroke(); break;
    }
    case 'dig': {
      // Fırça gider gelir, kum açılır, kemikler görünür, sonra dinozor canlanır. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time, u=t%4, k=Math.min(1,u/2.3), alive=u>2.7, Y=16+k*66, X=50+Math.sin(u*7)*32; x.beginPath(); x.roundRect(6,8,88,76,8); x.fillStyle='#7a4a28'; x.fill();
      if(alive) draw('d-trex',50,46-Math.abs(Math.sin(t*6))*4,82); else { draw('k-trex',50,46,82); x.save(); x.beginPath(); x.roundRect(6,8,88,76,8); x.clip(); x.beginPath(); x.moveTo(0,100); for(let i=0;i<=10;i++) x.lineTo(i*10,Y+Math.sin(i*1.9)*4); x.lineTo(100,100); x.closePath(); x.fillStyle='#ecc07a'; x.fill(); x.strokeStyle='#b97f3a'; x.lineWidth=2; x.stroke(); x.restore(); if(k<1){ line('#e0483c',6,X+6,Y-19,X+2,Y-6); line('#ffd98a',11,X-3,Y,X+5,Y+1); } }
      x.beginPath(); x.roundRect(6,8,88,76,8); x.strokeStyle='#ffdf9e'; x.lineWidth=3; x.stroke(); break;
    }
    case 'sleuth': {
      // Rakamlar döner, şifre tutunca çekmece açılır. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time, u=t%3.4, code=[7,4,9], open=u>2.1, box=(X,Y,a,b,c)=>{ x.beginPath(); x.roundRect(X-a,Y-b,a*2,b*2,5); x.fillStyle=c; x.fill(); x.strokeStyle='#1c1430'; x.lineWidth=2; x.stroke(); };
      box(50,46,43,34,'#b8743a');
      if(open){ const k=Math.min(1,(u-2.1)*3.5); box(50,46,36,27,'#3a2112'); for(let j=0;j<10;j++){ const a=j/10*6.283+t; line('#ffe14d',2.4,50+Math.cos(a)*18*k,46+Math.sin(a)*18*k,50+Math.cos(a)*25*k,46+Math.sin(a)*25*k); } draw('s-tac',50,46,40*k+.1); break; }
      code.forEach((v,i)=>{ const X=23+i*27, stop=.5+i*.5, n=u>stop?v:1+Math.floor(t*14+i*3)%9; box(X,40,11.5,17,['#ff4d6a','#2f8bff','#ffc21f'][i]); box(X,40,8.5,13,'#fffdf4'); x.fillStyle='#1c1430'; x.font='800 19px Rubik,system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(n),X,41); });
      box(50,68+(u>1.8?1.5:0),17,5.5,'#ffc21f'); break;
    }
    case 'lingo': {
      // Aynı sözcük dil dil değişir, elma her seferinde öne çıkar. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time, W=['apple','Apfel','pomme','manzana','mela','elma','りんご'], u=t%1.5/1.5, w=W[Math.floor(t/1.5)%W.length], k=Math.min(1,u*6), hop=u>.35?Math.abs(sin((u-.35)*14))*6*Math.max(0,1-(u-.35)*1.8):0;
      const box=(X,Y,a,b,c,e)=>{ x.beginPath(); x.roundRect(X-a,Y-b,a*2,b*2,7); x.fillStyle=c; x.fill(); x.strokeStyle=e; x.lineWidth=2; x.stroke(); };
      x.save(); x.translate(50,25); x.scale(.7+.3*k,.7+.3*k); box(0,0,38,14,'#fff3b8','#ff8a00'); x.fillStyle='#1c1430'; x.font='800 '+(w.length>6?15:18)+'px Rubik,system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(w,0,1); x.restore();
      box(27,71,19,19,'#fffdf4','#1c1430'); draw('h-ari',27,71,32); box(73,71-hop,19,19,u>.35?'#d6f8c8':'#fffdf4',u>.35?'#2f9e3c':'#1c1430'); draw('elma',73,71-hop,32); break;
    }
    case 'onset': {
      // Karttan ses dalgası yayılır, sonra resimler sırayla zıplar. Eş gösterilmez, çünkü doğru resim her dilde başkadır. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time, u=t%2.6, hit=u>1.2, hop=k=>{ const v=(u-1.2-k*.6)/.6; return v>0&&v<1?sin(v*Math.PI)*6:0; }, box=(X,Y,r,c,e)=>{ x.beginPath(); x.roundRect(X-r,Y-r,r*2,r*2,r*.36); x.fillStyle=c; x.fill(); x.strokeStyle=e; x.lineWidth=2; x.stroke(); };
      if(!hit) for(let i=0;i<3;i++){ const f=(u*1.2+i/3)%1; for(const s of [-1,1]){ x.beginPath(); x.arc(50+s*14,27,12+f*20,s<0?Math.PI-.6:-.6,s<0?Math.PI+.6:.6); x.strokeStyle='rgba(255,255,255,'+(1-f)+')'; x.lineWidth=2.4; x.stroke(); } }
      box(50,27,20,'#fff3b8','#ff8a00'); draw('top',50,27,33);
      [['h-kopek',27],['balon0',73]].forEach(([n,X],k)=>{ const Y=73-hop(k); box(X,Y,19,'#fffdf4','#1c1430'); draw(n,X,Y,32); }); break;
    }
    case 'weather': {
      // Yağmur, kar ve güneş sırayla gelir, robot her birine göre giyinir. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time;
      const u=t*1.1%3, i=Math.floor(u), k=Math.min(1,(u-i)*4), y=52+sin(t*4)*1.2, [c,h]=[['c-yagmurluk','c-yagmur-sapkasi'],['c-mont','c-bere'],['c-tisort','c-gunes-gozlugu']][i];
      if(i===2){ for(let j=0;j<10;j++){ const a=j/10*6.283+t; line('#ffe14d',3,86+Math.cos(a)*14,14+Math.sin(a)*14,86+Math.cos(a)*18,14+Math.sin(a)*18); } x.beginPath(); x.arc(86,14,10,0,7); x.fillStyle='#ffd83d'; x.fill(); }
      draw('robot-sevinc',50,y,74); draw(c,50,y+22,54*k+.1); draw(h,50,y+[-29,-31,-13][i],[56,50,47][i]*k+.1);
      if(i<2) for(let j=0;j<14;j++){ const f=(t*(i?.35:1.5)+j*.37)%1, a=(j*61.8)%100; if(i){ x.beginPath(); x.arc(a,f*100,1.4+j%3*.5,0,7); x.fillStyle='#fff'; x.fill(); } else line('#d8efff',1.6,a,f*100,a-1,f*100+6); } break;
    }
    case 'grow': {
      // Tohum yağmurla büyür, çiçek açınca güneş ışınları döner. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time;
      const A=['y-aycekirdegi','y-filiz','y-aycicegi-fide','y-aycicegi-tomurcuk','y-aycicegi'], u=(t*1.7)%7, i=Math.min(4,Math.floor(u)), k=Math.min(1,(u-i)*3.5), last=i===4;
      if(last) for(let j=0;j<10;j++){ const a=j/10*6.283+t; line('#ffe14d',4,50+Math.cos(a)*37,44+Math.sin(a)*37,50+Math.cos(a)*45,44+Math.sin(a)*45); }
      else for(let j=0;j<9;j++){ const f=(t*1.4+j*.37)%1, a=14+(j*61.8)%74; line('#1f8fff',2.6,a,8+f*62,a,13+f*62); }
      draw(A[i],50,50,82+sin(k*Math.PI)*8,last?sin(t*5)*.06:0); break;
    }
    case 'atlas': {
      // Küre sallanır, işaretler sırayla düşer. Kısa döngüye sığmadığı için gerçek süreyle ilerler.
      const t=time%4;
      draw('yerkure',50,44+sin(time*1.6)*1.5,70,sin(time*1.1)*.09); [['#ffcb2e',20,30],['#34c759',82,34],['#ff8fc8',76,72]].forEach(([c,u,v],i)=>{ const k=max(0,Math.min(1,t*1.5-i*1.1)), y=v-(1-k)*18, r=5.4; if(!k) return; x.globalAlpha=k; x.beginPath(); x.moveTo(u,y+r*2.3); x.quadraticCurveTo(u-r*1.25,y+r*.9,u-r,y); x.arc(u,y,r,Math.PI,0); x.quadraticCurveTo(u+r*1.25,y+r*.9,u,y+r*2.3); x.fillStyle=c; x.fill(); x.strokeStyle='#1c1430'; x.lineWidth=1.3; x.stroke(); x.beginPath(); x.arc(u,y,r*.42,0,7); x.fillStyle='#fff'; x.fill(); x.globalAlpha=1; }); break;
    }
    case 'solar': {
      // Dört gezegen Güneş'in çevresinde döner; yakın olan daha hızlı.
      const P=[['g-mars',17,11,3],['g-dunya',26,14,2],['g-jupiter',36,22,1.2],['g-saturn',45,30,.7]]; x.strokeStyle='#ffffff50'; x.lineWidth=.7; P.forEach(p=>{ x.beginPath(); x.ellipse(50,42,p[1],p[1]*.72,0,0,7); x.stroke(); });
      const at=P.map(([n,r,s,w],i)=>[n,50+Math.cos(t*w+i*1.7)*r,42+sin(t*w+i*1.7)*r*.72,s]); at.filter(p=>p[2]<42).forEach(p=>draw(...p)); draw('g-gunes',50,42,28); at.filter(p=>p[2]>=42).forEach(p=>draw(...p)); break;
    }
    case 'chain': {
      // Dört canlı sırayla gelir, oklar yanar, sonra zincir hep birlikte zıplar.
      const A=['h-ot','h-cekirge','h-kurbaga','h-yilan'], P=[[21,28],[66,28],[34,62],[79,62]], u=t*6;
      [[P[0],P[1]],[P[2],P[3]]].forEach(([a,b],i)=>{ if(u>i*2+1){ const m=(a[0]+b[0])/2, y=a[1]; line('#1c1430',5,m-6,y,m+5,y); line('#ffcb2e',3,m-6,y,m+5,y); x.fillStyle='#ffcb2e'; x.strokeStyle='#1c1430'; x.lineWidth=1.2; x.beginPath(); x.moveTo(m+10,y); x.lineTo(m+3,y-5.5); x.lineTo(m+3,y+5.5); x.closePath(); x.fill(); x.stroke(); } });
      A.forEach((n,i)=>{ const k=max(0,Math.min(1,(u-i)*2.5)), hop=u>4.3?Math.abs(sin((u-4.3)*4+i))*4:0; if(k) draw(n,P[i][0],P[i][1]-hop,34*k); }); break;
    }
    case 'echo': {
      // Robot dört vuruş çalar, eller aynısını tekrarlar.
      const P=[[0,0],[.16,2],[.24,2],[.4,1]], C=['#8f5bff','#ff8412','#2f86ff'], A=['d-floor','d-tom1','d-snare'], second=t>=.5, u=(t%.5)/.5*.62, X=i=>30+P[i][0]*140;
      draw('robot-merhaba',13,24+(second?0:sin(t*50)),24); x.fillStyle='#fff'; x.beginPath(); x.roundRect(25,13,67,21,5); x.fill();
      const lit=[0,0,0]; P.forEach(([a,d],i)=>{ const on=u>=a, w=on?max(0,1-(u-a)*8):0; lit[d]=max(lit[d],w); x.globalAlpha=on||second?1:.3; x.fillStyle=C[d]; x.beginPath(); x.arc(X(i),29-d*5.5,3.6+w*1.4,0,tau); x.fill(); x.globalAlpha=1; if(second&&on) line('#1fa64a',1.8,X(i),30.5,X(i),33); });
      A.forEach((n,i)=>{ const Y=i===1?66:61; draw(n,19+i*31,Y+lit[i]*2,38); if(lit[i]>.05) spark(19+i*31,Y-4,lit[i]*11); }); break;
    }
    case 'split': {
      // Mıknatıs iner, kumdaki demirler ona gelir, birlikte yükselir.
      const d=t<.35?t/.35:t<.5?1:t<.85?1-(t-.5)/.35:0, X=50, Y=6+d*16, on=t>.4&&t<.97, r=n=>{ const v=sin(n*127.1)*43758.5; return v-Math.floor(v); };
      for(let i=0;i<70;i++) { x.fillStyle=i%3?'#e3b464':'#c9953f'; x.beginPath(); x.arc(14+r(i)*72,70-r(i+99)*13,2.6,0,tau); x.fill(); }
      for(let i=0;i<12;i++) { const a=on?X+(i%2?1:-1)*(8+r(i)*8):18+r(i)*64, b=on?Y+29+r(i+7)*7:62+r(i+7)*8, g=r(i+3)*3; line('#3a4154',2.4,a-Math.cos(g)*3,b-sin(g)*3,a+Math.cos(g)*3,b+sin(g)*3); }
      x.lineCap='butt'; x.strokeStyle='#1c1430'; x.lineWidth=10; x.beginPath(); x.moveTo(X-12,Y+28); x.lineTo(X-12,Y+10); x.arc(X,Y+10,12,Math.PI,0); x.lineTo(X+12,Y+28); x.stroke(); x.strokeStyle='#f0394a'; x.lineWidth=7.4; x.beginPath(); x.moveTo(X-12,Y+20); x.lineTo(X-12,Y+10); x.arc(X,Y+10,12,Math.PI,0); x.lineTo(X+12,Y+20); x.stroke(); x.strokeStyle='#eef2fa'; x.beginPath(); x.moveTo(X-12,Y+20); x.lineTo(X-12,Y+27); x.moveTo(X+12,Y+20); x.lineTo(X+12,Y+27); x.stroke(); break;
    }
    case 'acid': {
      // Ortadaki iki tüp yer değiştirir, renkler sıraya girer.
      const k=t<.25?0:t<.5?(1-Math.cos((t-.25)/.25*Math.PI))/2:t<.95?1:0, up=sin(k*Math.PI)*9, set=[['#e32636',0],['#4cbf4a',2-k],['#ff9628',1+k],['#6a3fc8',3]];
      x.fillStyle='#8a5a34'; x.fillRect(6,66,88,5);
      set.forEach(([c,i],n)=>{ const X=17+i*22, Y=8+(n===1?-up*.5:n===2?up*.6:0); x.fillStyle='#ffffff66'; x.beginPath(); x.roundRect(X-7,Y,14,56,[2,2,7,7]); x.fill(); x.fillStyle=c; x.beginPath(); x.roundRect(X-6,Y+14,12,41,[0,0,6,6]); x.fill(); x.fillStyle='#ffffff90'; x.fillRect(X-4,Y+6,2,36); x.strokeStyle='#1c1430'; x.lineWidth=1.3; x.beginPath(); x.roundRect(X-7,Y,14,56,[2,2,7,7]); x.stroke(); x.fillStyle='#eaf4ff'; x.beginPath(); x.roundRect(X-8.5,Y-2,17,4,2); x.fill(); x.stroke(); }); break;
    }
    case 'atom': {
      // Çekirdek büyür, elektronlar kabuklarda döner.
      const n=1+Math.floor(Math.min(.99,t*1.15)*6), X=50, Y=38, dot=(a,b,r,c)=>{ x.fillStyle=c; x.strokeStyle='#1c1430'; x.lineWidth=1; x.beginPath(); x.arc(a,b,r,0,tau); x.fill(); x.stroke(); };
      x.strokeStyle='#ffffff66'; x.lineWidth=1.2; for(const r of [19,30]) { x.beginPath(); x.arc(X,Y,r,0,tau); x.stroke(); }
      for(let i=n*2;i--;) { const a=i*2.4, r=Math.sqrt(i+.4)*3.4; dot(X+Math.cos(a)*r,Y+sin(a)*r,4,i%2?'#c3cbe0':'#ff5a5f'); }
      for(let i=0;i<n;i++) { const s=i<2?0:1, a=(i<2?i/2:(i-2)/4)*tau+(s?-t:t)*tau, r=s?30:19; dot(X+Math.cos(a)*r,Y+sin(a)*r,3.2,'#4fc3ff'); } break;
    }
    case 'gears': {
      // Ortadaki dişli yerine oturur, üçü birden döner.
      const on=t>.32&&t<.95, k=t>.95?0:Math.max(0,Math.min(1,(t-.2)/.12)), spin=on?(t-.32)*tau*1.1:0, wheel=(X,Y,r,c,a,hub)=>{ x.fillStyle=c; x.strokeStyle='#1c1430'; x.lineWidth=1.6; x.beginPath(); for(let i=0;i<12;i++) for(const [q,z] of [[-.3,.8],[-.17,1],[.17,1],[.3,.8]]) { const v=a+(i+q)*tau/12; x.lineTo(X+Math.cos(v)*r*z,Y+sin(v)*r*z); } x.closePath(); x.fill(); x.stroke(); x.fillStyle=hub; x.beginPath(); x.arc(X,Y,r*.42,0,tau); x.fill(); x.stroke(); x.strokeStyle='#fff'; x.lineWidth=2; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+Math.cos(a)*r*.36,Y+sin(a)*r*.36); x.stroke(); };
      wheel(20,40,17,'#ff9a2e',on?spin:t*tau*1.1,'#3a2a6e'); wheel(81,40,17,'#ffcb2e',spin,on?'#2fbf5b':'#8a7a9a'); if(k>0) wheel(50.5,40-(1-k)*34,17,'#6fb4ff',-spin+tau/24,'#1f5fae'); else { x.fillStyle='#072a33'; x.beginPath(); x.arc(50.5,40,5,0,tau); x.fill(); } break;
    }
    case 'prism': {
      // Ayna döner, ışık kristale ulaşır.
      const u=Math.max(0,Math.min(1,(t-.3)/.12)), on=t>.42&&t<.95, a=(on?1:u)*tau/4+(tau/8), beam=(...p)=>{ line('#ffd23f55',7,...p); line('#ffd23f',2.6,...p); line('#ffffff',1,...p); };
      beam(8,50,62,50); if(on) beam(62,50,62,16); else beam(62,50,62,70); x.fillStyle='#ff5a4f'; x.fillRect(4,45,10,10); x.fillStyle='#fff'; x.beginPath(); x.moveTo(14,45); x.lineTo(20,41); x.lineTo(20,59); x.lineTo(14,55); x.closePath(); x.fill();
      const r=on?9+sin(t*tau*4):7.5; if(on) { x.fillStyle='#ffd23f44'; x.beginPath(); x.arc(62,15,16,0,tau); x.fill(); } x.fillStyle=on?'#ffd23f':'#8a7430'; x.beginPath(); x.moveTo(62-r*.55,15-r*.75); x.lineTo(62+r*.55,15-r*.75); x.lineTo(62+r,15-r*.2); x.lineTo(62,15+r); x.lineTo(62-r,15-r*.2); x.closePath(); x.fill();
      const c=Math.cos(a)*11, s=sin(a)*11; line('#1c1430',6,62-c,50-s,62+c,50+s); line('#c9d6ee',3.6,62-c,50-s,62+c,50+s); break;
    }
    case 'tug': {
      // Halat bir o yana bir bu yana gider, sonunda ördeğe gelir.
      const p=t<.3?-sin(t/.3*Math.PI)*5:Math.min(1,(t-.3)/.45)*-11, w=sin(t*tau*5)*1; x.fillStyle='#58c24c'; x.fillRect(0,50,100,50); x.fillStyle='#7a4a1c'; x.beginPath(); x.ellipse(50,52,10,2.6,0,0,tau); x.fill();
      line('#1c1430',3.4,12+p,36,88+p,36); line('#e9b872',2,12+p,36,88+p,36); x.fillStyle='#ffcb2e'; x.beginPath(); x.moveTo(46+p,36); x.lineTo(54+p,36); x.lineTo(50+p,44); x.closePath(); x.fill(); draw('ordek',22+p+w,34,34,-.16); draw('robot-merhaba',78+p-w,34,34,.16);
      const done=t>.75; x.fillStyle=done?'#1fa84a':'#fff'; x.fillRect(27,5,46,14); x.fillStyle=done?'#fff':'#1c1430'; x.font='800 9.5px Rubik,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(done?'7×8=56':'7 × 8',50,12.6); break;
    }
    case 'treasure': {
      // Önce sağa, sonra yukarı gidilir; kesişen yerden hazine çıkar.
      const a=Math.min(1,t/.25), b=Math.max(0,Math.min(1,(t-.28)/.22)), up=Math.max(0,Math.min(1,(t-.56)/.12)); x.fillStyle='#f6d48a'; x.fillRect(10,6,80,62);
      for(let i=1;i<5;i++) { line('#b9772a80',.9,20+i*15,10,20+i*15,60); if(i<4) line('#b9772a80',.9,20,60-i*14,86,60-i*14); } line('#e3264a',2,20,60,86,60); line('#1766e0',2,20,60,20,10);
      const X=20+45*a, Y=60-28*b; line('#e3264a',2.6,20,60,X,60); if(b) line('#1766e0',2.6,65,60,65,Y); if(up<1) { x.fillStyle='#fff'; x.beginPath(); x.arc(X,Y,3.6,0,tau); x.fill(); } if(up) draw('s-sandik',65,32-up*4-Math.abs(sin(t*tau*4))*2,16+18*up,0); break;
    }
    case 'cashier': {
      // Paralar tablaya gelir, müşteri oyuncağını alıp sevinir.
      const done=t>.66, hop=done?Math.abs(sin((t-.66)*tau*6))*7:0; draw('h-ayi',27,32-hop,46,0); draw('roket',done?46:72,done?36-hop:26,done?22:34,0);
      x.fillStyle=done?'#1fa84a':'#8a5526'; x.fillRect(14,60,72,22);
      for(let i=0;i<3;i++) { const u=Math.max(0,Math.min(1,(t-.08-i*.17)/.14)); if(u<=0) continue; const e=u*u*(3-2*u), X=92+(28+i*22-92)*e, Y=100+(71-100)*e-sin(e*Math.PI)*16; x.fillStyle=['#c98a00','#8d95ad','#a85a28'][i]; x.beginPath(); x.arc(X,Y,9.4,0,tau); x.fill(); x.fillStyle=['#ffd23f','#dfe3ee','#d98a4e'][i]; x.beginPath(); x.arc(X,Y,7.4,0,tau); x.fill(); x.fillStyle='#1c1430'; x.font='800 10px Rubik,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText([5,2,1][i],X,Y+.6); } break;
    }
    case 'route': {
      // Oklar sırayla dizilir, robot yıldıza yürür.
      const put=Math.min(3,Math.floor(t/.1)), go=t<.38?0:Math.min(1,(t-.38)/.42), a=Math.min(1,go*1.5), b=Math.max(0,go*3-2);
      for(let i=0;i<6;i++) { x.fillStyle=i%2?'#8fd3ff':'#b5e4ff'; x.fillRect(12+(i%3)*26,8+(i/3|0)*26,24.5,24.5); }
      const X=24+a*52, Y=46-b*26; if(b<1) draw('yildiz',76,20-Math.abs(sin(t*tau*2))*2,20,0); draw('robot-merhaba',X,Y-(b===1?Math.abs(sin(t*tau*4))*4:0),25,0);
      for(let i=0;i<3;i++) { const cx=26+i*24, on=i<put, k=i===2; x.fillStyle=on?(k?'#1e7bff':'#ff3d5a'):'#ffffff33'; x.fillRect(cx-10,64,20,20); if(on) { if(k) { line('#fff',3,cx,80,cx,69); line('#fff',3,cx-5,73,cx,68); line('#fff',3,cx+5,73,cx,68); } else { line('#fff',3,cx-6,74,cx+6,74); line('#fff',3,cx+2,69,cx+7,74); line('#fff',3,cx+2,79,cx+7,74); } } } break;
    }
    case 'puppet': {
      // El tavşan biçimini alır, gölge zıplayarak uzaklaşır.
      const up=t<.12?0:t<.3?(t-.12)/.18:1, live=t<.42?0:Math.min(1,(t-.42)/.1), go=t<.55?0:(t-.55)/.45, c='#2b1420';
      oval('#fff3c8',50,44,40,36); if(live<1) { x.globalAlpha=1-live; x.lineCap='round'; line(c,15,50,100,50,72); oval(c,50,62,12,13); line(c,5.5,45,56,45-up*4,54-up*24); line(c,5.5,54,56,54+up*4,54-up*24); line(c,6,38,64,48,66); }
      if(live>0) { const X=50+go*62, Y=54-Math.abs(sin(go*tau*1.5))*14; x.globalAlpha=live; oval(c,X-5,Y+8,16,12); oval(c,X+11,Y-4,10,9); line(c,6.5,X+8,Y-10,X+5,Y-26); line(c,6.5,X+14,Y-10,X+17,Y-26); oval(c,X-20,Y+6,4.6); oval(c,X-9,Y+20,9,3.4); oval(c,X+8,Y+20,6,3.4); oval('#fff3c8',X+14,Y-6,1.7); }
      x.globalAlpha=1; for(const X of [0,94]) { x.fillStyle='#d8233f'; x.fillRect(X,0,6,100); x.fillStyle='#b3172f'; x.fillRect(X+2,0,2,100); } break;
    }
    case 'compass': {
      // İbre döner, şamandırayı gösterince gemi ona gider.
      const spin=Math.min(1,t/.42), a=(-250+300*spin)*tau/360, go=t<.5?0:Math.min(1,(t-.5)/.32), e=go*go*(3-2*go), X=18+e*32, Y=66-e*38;
      x.setLineDash([1,6]); line('#ffffffcc',2.4,20,62,50,26); x.setLineDash([]); oval('#ffffff80',56,29,go===1?13:9,go===1?8:5); x.fillStyle='#1c1430'; x.beginPath(); x.moveTo(51,10); x.lineTo(61,10); x.lineTo(65,29); x.lineTo(47,29); x.fill(); x.fillStyle='#ffcb2e'; x.beginPath(); x.moveTo(52.5,12); x.lineTo(59.5,12); x.lineTo(62.6,27); x.lineTo(49.4,27); x.fill();
      draw('ordek',X-3,Y-3,17,0); draw('tekne',X,Y,28,sin(t*tau*2)*.08);
      oval('#1c1430',77,66,19.5); oval('#e0a030',77,66,18); oval('#fff8e6',77,66,14.5); x.save(); x.translate(77,66); x.rotate(a); x.fillStyle='#8fa0c4'; x.beginPath(); x.moveTo(-2.6,0); x.lineTo(0,8); x.lineTo(2.6,0); x.fill(); x.fillStyle='#e5203a'; x.beginPath(); x.moveTo(-2.6,0); x.lineTo(0,-13); x.lineTo(2.6,0); x.fill(); x.restore(); oval('#ffcb2e',77,66,2.2); break;
    }
    case 'maze': {
      // Ortadaki karo döner, yol tamamlanır, ördek fenere yürür.
      const q=t<.2?0:t<.4?(t-.2)/.2:1, e=q*q*(3-2*q), go=t<.45?0:Math.min(1,(t-.45)/.35), on=go===1;
      const tile=(u,a,lit)=>{ x.save(); x.translate(u,52); x.fillStyle='#1c1430'; x.fillRect(-16,-16,32,32); x.fillStyle='#36a457'; x.fillRect(-15,-15,30,30); x.rotate(a); x.fillStyle='#fff1cf'; x.fillRect(-15,-6,30,12); if(lit) { x.fillStyle='#1e7bff'; x.fillRect(-15,-2.4,30,4.8); } x.restore(); };
      tile(18,0,true); tile(50,(1-e)*tau/4,e===1); tile(82,0,e===1);
      oval(on?'#ffe27acc':'#ffe27a50',84,30,on?21:14,on?21:14); x.fillStyle='#1c1430'; x.fillRect(76,20,16,21); x.fillStyle=on?'#ffb000':'#f7dc8a'; x.fillRect(78,24,12,13); x.fillStyle='#1e7bff'; x.fillRect(75,18,18,6); x.fillRect(75,37,18,5);
      draw('ordek',18+go*52,42-Math.abs(sin(go*tau*2))*5,30,0); break;
    }
    case 'shade': {
      // Ördek gölgesinin üstüne uçar, ışık parlar, yeniden aşağı iner. Gölge, tuvalin dışına çizilen resmin gölgesidir (Safari tuvalde filtre bilmez).
      const q=t<.2?0:t<.5?(t-.2)/.3:t<.85?1:1-(t-.85)/.15, e=q*q*(3-2*q), hop=e>.98?Math.abs(sin(t*tau*4))*4:0;
      oval('#ffe9a030',50,44,44,44); oval('#1c1430',50,44,37,37); oval(e>.98?'#3ed35c':'#fff',50,44,35.5,35.5); oval('#ffe6a6',50,44,33,33);
      if(e<.98) { x.save(); x.shadowColor='#3a2f63'; x.shadowOffsetX=900*x.getTransform().a; draw('ordek',50-900,45,52,0); x.restore(); }
      draw('ordek',50+(1-e)*24,45+(1-e)*42-hop,52-(1-e)*12,(1-e)*.2); break;
    }
    case 'sea': {
      // Balıklar sandığın önünden kaçışır, sandık parlar, balıklar geri gelir.
      const q=t<.3?0:t<.42?(t-.3)/.12:t<.8?1:1-(t-.8)/.2, e=q*q*(3-2*q); oval('#ffd98a',50,104,80,20);
      if(e>.5) { x.save(); x.translate(50,50); x.rotate(t*2); x.fillStyle='#ffe98a70'; for(let i=0;i<8;i++) { x.rotate(tau/8); x.beginPath(); x.moveTo(0,0); x.lineTo(-7*e,-46*e); x.lineTo(7*e,-46*e); x.fill(); } x.restore(); }
      draw('s-sandik',50,52,46+4*e*Math.abs(sin(t*tau*3)),0);
      for(const [k,u,v,d] of [['h-balik',40,46,-1],['b-mavi',63,58,1]]) { x.save(); x.translate(u+d*e*38+sin(t*tau*2+u)*2,v-e*14*d); x.scale(d>0?-1:1,1); draw(k,0,0,36,sin(t*tau*(q>0&&q<1?12:3))*.08); x.restore(); }
      for(let i=0;i<5;i++) oval('#ffffff70',14+i*18,100-((t+i*.23)%1)*100,1.6+i%2); break;
    }
    case 'words': {
      // Üç harf sırayla yerine oturur, ördek zıplar.
      const all=t>.62; draw('ordek',50,24-(all?Math.abs(sin(t*tau*4))*5:0),32,sin(t*tau*2)*.05);
      ['A','B','C'].forEach((c,i)=>{ const X=22+i*28, a=.08+i*.18, q=Math.max(0,Math.min(1,(t-a)/.14)), w=11, y=88+(55-88)*q-sin(q*tau/2)*4-(all?Math.max(0,sin(t*30-i))*3*Math.max(0,1-(t-.62)*4):0), u=[78,22,50][i]*(1-q)+X*q;
        x.strokeStyle='#ffffffc0'; x.lineWidth=1.6; x.setLineDash([3.4,3]); x.strokeRect(X-w,55-w,w*2,w*2); x.setLineDash([]); box('#1c1430',u-w-1.6,y-w-1.6,w*2+3.2,w*2+3.2,5); box(['#c4284a','#1b5cc4','#cc8400'][i],u-w,y-w,w*2,w*2,4); box(['#ff4d6a','#2f86ff','#ffb31a'][i],u-w,y-w,w*2,w*2-2.4,4);
        x.fillStyle='#fff'; x.font='800 16px Rubik,system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(c,u,y); });
      break;
    }
    case 'recycle': {
      // Gazete mavi kutuya, kavanoz yeşil kutuya düşer; kutular kapağını açıp yer.
      const go=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
      for(const [k,u,c,d,a] of [['a-gazete',27,'#2f7df0','#1b57b8',.08],['a-kavanoz',73,'#2fae4e','#1b7a36',.5]]) {
        const q=go(a,a+.24), e=go(a+.24,a+.42), open=q>0&&e<.4?1:0, z=1+(e>0&&e<1?sin(e*tau*2)*.06*(1-e):0);
        x.save(); x.translate(u,64); x.scale(z,2-z);
        box('#1c1430',-17,-27,34,28,4); box(c,-15.4,-25.4,30.8,24.8,3); box(d,8,-25.4,7.4,24.8,2);
        if(e>0&&e<1) { x.strokeStyle='#1c1430'; x.lineWidth=1.8; for(const s of [-5,5]) { x.beginPath(); x.arc(s,-15,2.4,tau/2,tau); x.stroke(); } } else for(const s of [-5,5]) { oval('#fff',s,-16,3.4,4); oval('#1c1430',s,-16.5,1.8,2); }
        x.strokeStyle='#1c1430'; x.lineWidth=1.8; x.beginPath(); x.arc(0,-11,3.4,.3,tau/2-.3); x.stroke();
        if(q<1) { x.save(); x.beginPath(); x.rect(-40,-80,80,54); x.clip(); draw(k,sin(q*3)*2,-54+q*34-(q?0:sin(t*tau*2)*1.5),24-q*6,q*.5); x.restore(); }
        x.translate(-18,-27); x.rotate(open?-1.1:0); box('#1c1430',-1.5,-5.5,39,7.5,3); box(d,0,-4,36,4.6,2); x.restore();
      }
      break;
    }
    case 'homes': {
      // Köpek zıplaya zıplaya kulübesine gider ve orada sevinir.
      const q=Math.max(0,Math.min(1,(t-.06)/.48)), home=t>.54, u=94+(34-94)*q, v=home?46-Math.abs(sin(t*30))*5*Math.max(0,1-(t-.54)*3):52-6*q-Math.abs(sin(q*tau*2))*9;
      oval('#5fc94e',50,80,90,38); x.save(); x.translate(8,4); x.scale(.72,.72); const roof=(c,d)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(34,3-d); x.lineTo(65+d,31+d*.4); x.lineTo(60,37+d); x.lineTo(34,14+d); x.lineTo(8,37+d); x.lineTo(3-d,31+d*.4); x.fill(); };
      box('#1c1430',9,26,50,39,3); box('#ffb45c',10.5,27.5,47,36,2); x.fillStyle='#ffb45c'; x.beginPath(); x.moveTo(12,30); x.lineTo(34,11); x.lineTo(56,30); x.fill(); roof('#1c1430',1.6); roof('#ef3b4c',0); box('#1c1430',19,29,30,35,14); box('#4a2a1c',20.5,30.5,27,33,13);
      draw('h-ari',82+sin(t*tau*2)*5,16+sin(t*tau*4)*3,20,-.1); draw('h-kopek',u,v,home?38:36,home?0:sin(q*tau*4)*.08); x.restore(); break;
    }
    case 'molecule': {
      // İki hidrojen sırayla oksijene takılır, su molekülü sevinçle sallanır.
      const go=(a,b)=>{ const q=Math.max(0,Math.min(1,(t-a)/(b-a))); return q*q*(3-2*q); }, a=go(.08,.28), b=go(.34,.54), won=t>.56, w=won?sin((t-.56)*26)*.14*Math.exp(-(t-.56)*5):0;
      const atom=(c,d,u,v,r,k,f)=>{ oval('#1c1430',u,v,r+1.1); oval(d,u,v,r); oval(c,u-r*.12,v-r*.12,r*.84); oval('#ffffffb0',u-r*.38,v-r*.42,r*.24,r*.16); x.font=`800 ${r*1.05}px Rubik,system-ui`; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=f; x.fillText(k,u,v+r*.08); }, bond=(u,v)=>{ line('#1c1430',5,50,32,u,v); line('#ffcb2e',2.8,50,32,u,v); };
      x.save(); x.translate(50,38); x.rotate(w); x.translate(-50,-38); const p=[28+(8-28)*(1-a),49+(86-49)*(1-a)], q=[72+(92-72)*(1-b),49+(86-49)*(1-b)];
      if(a>=1) bond(28,49); else { oval('#ffffff80',28,49,8); } if(b>=1) bond(72,49); else oval('#ffffff80',72,49,8);
      atom('#ff5a63','#b51433',50,32,14,'O','#fff'); atom('#fff','#b4bcdc',p[0],p[1],9.5,'H','#1c1430'); atom('#fff','#b4bcdc',q[0],q[1],9.5,'H','#1c1430'); x.restore();
      draw(won?'robot-sevinc':'robot-merhaba',15,17,24); break;
    }
    case 'float': {
      // Ördek suya düşer ve yüzer, taş dibe iner.
      const top=42, drop=(q)=>Math.max(0,Math.min(1,q)), a=drop((t-.08)/.13), b=drop((t-.42)/.12), c=drop((t-.54)/.24);
      box('#8fe6ff',0,top,100,60,0); box('#2f9be8',0,64,100,40,0); box('#ffdf9a',0,92,100,10,0);
      const bob=t>.21?Math.sin((t-.21)*42)*7*Math.exp(-(t-.21)*8)+sin(t*tau*2)*.7:0; draw('ordek',30,6+(top-9-6)*a*a+bob,26,sin(t*tau*2)*.06);
      draw('tas',70,6+(top-6)*b*b+(84-top)*c,20,c*.4); if(c>0&&c<1) for(let i=0;i<4;i++) oval('#ffffffb0',68+i*2+sin(i*3+t*40),top+(84-top)*c-8-i*5>top?top+(84-top)*c-8-i*5:top+2,1.6-i*.25);
      for(const [q,u] of [[t-.21,30],[t-.54,70]]) if(q>0&&q<.13) for(let i=-2;i<3;i++) oval('#e8fbff',u+i*(3+q*60),top-Math.sin(q/.13*tau/2)*(11-Math.abs(i)*2.5),1.5);
      x.globalAlpha=.28; box('#1677e0',0,top,100,60,0); x.globalAlpha=1; x.strokeStyle='#f2fdff'; x.lineWidth=1.8; x.beginPath(); for(let i=0;i<=40;i++) x.lineTo(i*2.5,top+sin(i*.55+t*tau*2)*1.1); x.stroke();
      draw(c>=1?'robot-sevinc':'robot-merhaba',50,17,20);
      break;
    }
    case 'train': {
      // Sarı top boş vagona iner, dizi tamamlanır, tren sola gider.
      const k=Math.max(0,Math.min(1,(t-.12)*3.2)), e=k*k*(3-2*k), won=t>.46, go=Math.max(0,(t-.74)/.26), off=t<.08?(1-t/.08)**2*70:-130*go*go, y=56;
      for(let u=2;u<104;u+=11) box('#8a5a34',u,y+5.5,4,3,.8); box('#1c1430',-4,y+4.6,110,2,0);
      x.save(); x.translate(off,0); for(let i=0;i<3;i++){ const q=(t*5+i/3)%1; x.globalAlpha=(1-q)*.7; oval('#fff',10+q*10,24-q*12,2+q*4); } x.globalAlpha=1;
      box('#1c1430',6,26,7,14,1.5); box('#1c1430',2,34,24,19,6); box('#16b9c6',3.2,35.2,21.6,16.6,5); box('#1c1430',19,24,17,30,2); box('#ff8a14',20.2,25.2,14.6,27.6,1.4); box('#dff6ff',22,28,11,11,1.2); draw('robot-merhaba',27.5,34.5,13); box('#1c1430',17,20.4,21,5,1.6); box('#e5203a',18,21.4,19,3,1); for(const u of [9,18,29]){ oval('#1c1430',u,y,5); oval('#ffcb2e',u,y,2); }
      const ball=(c,u,v)=>{ oval('#1c1430',u,v,6.8); oval(c,u,v,5.8); oval('#ffffff70',u-2,v-2.4,1.7,1.1); };
      for(let i=0;i<3;i++){ const u=47+i*20, h=won?Math.max(0,1-Math.abs(t-.52-i*.07)/.05)*5:0; line('#1c1430',1.6,u-11,y-1,u-8,y-1); if(i===1&&!won){ oval('#ffffff90',u,40,6.4); x.font='800 9px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#4b2fb8'; if(k<.8) x.fillText('?',u,40.6); } else ball(i===1?'#ffc21f':'#ff3d5a',u,40-h); box('#1c1430',u-9,45,18,9.6,2); box('#6b57d6',u-8,46,16,7.6,1.4); for(const s of [-4.5,4.5]){ oval('#1c1430',u+s,y,4); oval('#ffcb2e',u+s,y,1.6); } }
      if(!won) ball('#ffc21f',78+(67-78)*e,82+(40-82)*e-sin(e*tau/2)*6); x.restore();
      break;
    }
    case 'xray': {
      // Pencere çocuğun yüzüne ve eline doğru açılır, içinde gülen kemikler görünür.
      const k=Math.max(0,Math.min(1,(t-.08)/.4)), e=k*k*(3-2*k), f=readFace(faceAt(40,40,40,{roll:.06*sin(a*2),yaw:sin(a),open:t>.6?.16*Math.abs(sin(a*3)):0})), l=handAt('open',82,74,32,.12*sin(a*4),true), look={skin:'#ffd2ac',hair:'#7a3f1d',shirt:'#ff8a14'}, w=84*e, h=66*e;
      drawPerson(x,f,[l],look,100); if(e<.05) break;
      x.save(); x.beginPath(); x.roundRect(12,8,w,h,Math.min(4,w/2,h/2)); x.clip(); x.fillStyle='#0d1a4aee'; x.fillRect(0,0,100,100); drawSkull(x,f,{t:a}); drawBones(x,l,{t:a}); x.restore();
      for(const [c,q] of [['#1c1430',3],['#ffcb2e',1.7]]){ x.strokeStyle=c; x.lineWidth=q; x.beginPath(); x.roundRect(12,8,w,h,Math.min(4,w/2,h/2)); x.stroke(); } for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){ oval('#1c1430',12+w*u,8+h*v,2.6); oval('#fff',12+w*u,8+h*v,1.8); }
      break;
    }
    case 'hours': {
      // Yelkovan döner, akrep onunla ilerler: on ikiden üçe.
      const k=Math.max(0,Math.min(1,(t-.08)/.6)), e=k*k*(3-2*k), T=180*e, won=k>=1, cx=50, cy=38, r=27, wag=won?.03*sin(t*200):0, hand=(q,len,w,c)=>{ const u=cx+sin(q)*len, v=cy-cos(q)*len; line('#1c1430',w+1.6,cx,cy,u,v); line(c,w,cx,cy,u,v); oval('#1c1430',u,v,w+1.4); oval(c,u,v,w+.5); };
      x.save(); x.translate(cx,cy); x.rotate(wag); x.translate(-cx,-cy); for(const s of [-1,1]){ oval('#1c1430',cx+s*17,cy-25,8); oval('#ffcb2e',cx+s*17,cy-25,6.8); line('#1c1430',5,cx+s*15,cy+22,cx+s*20,cy+30); line('#e0a33a',3,cx+s*15,cy+22,cx+s*20,cy+30); }
      oval('#1c1430',cx,cy,r+2.6); oval(won?'#1fc24a':'#14b8c4',cx,cy,r+1.4); oval(won?'#d6ffe2':'#fffdf6',cx,cy,r-1.6); x.font='800 6.4px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#1c1430'; for(let i=1;i<13;i++) x.fillText(i,cx+sin(i*tau/12)*21,cy-cos(i*tau/12)*21+.4);
      hand(T/720*tau,10.5,2.4,'#ff3d5a'); hand(T/60*tau,15.5,1.7,'#1e7bff'); oval('#ffcb2e',cx,cy,2); x.restore();
      box('#fff',4,8,24,13,3); box(won?'#1f7a3f':'#2a2050',5.2,9.2,21.6,10.6,2.2); x.font='800 8px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#ffe27a'; x.fillText('3:00',16,15);
      draw(won?'robot-sevinc':'robot-dusun',87,72-(won?Math.abs(sin(a*4))*4:0),24,.06*sin(a*2));
      break;
    }
    case 'pizza': {
      // Dört dilimden üçü sırayla tabağa geçer.
      const won=t>.78, slice=(u,v,b)=>{ x.save(); x.translate(u,v); x.rotate(b); const w=(r,c)=>{ x.beginPath(); x.moveTo(0,0); x.arc(0,0,r,-tau/8,tau/8); x.closePath(); x.fillStyle=c; x.fill(); }; w(18,'#d98a3d'); w(15.4,'#ffd65a'); x.fillStyle='#c9341f'; for(const [r,q] of [[10.5,-.35],[11,.35],[5.4,0]]){ x.beginPath(); x.arc(cos(q)*r,sin(q)*r,1.9,0,tau); x.fill(); } x.beginPath(); x.moveTo(0,0); x.arc(0,0,18,-tau/8,tau/8); x.closePath(); x.strokeStyle='#1c1430'; x.lineWidth=1.2; x.stroke(); x.restore(); };
      oval('#8a4b2a',25,46,20.5); oval('#1c1430',74,46,21.2); oval(won?'#c8f7d6':'#fff',74,46,20);
      for(let i=3;i>=0;i--){ const k=i<3?Math.max(0,Math.min(1,(t-.1-i*.2)*6)):0, e=k*k*(3-2*k); slice(25+49*e,46-sin(e*tau/2)*12,-tau/8+i*tau/4); }
      box('#1c1430',40,3,20,24,3); box('#fffaf0',41.2,4.2,17.6,21.6,2.2); x.font='800 9px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#1c1430'; x.fillText('3',50,10); x.fillText('4',50,21); x.fillRect(45.5,14.6,9,1.4);
      draw(won?'robot-sevinc':'robot-dusun',87,75-(won?Math.abs(sin(a*4))*4:0),22,.06*sin(a*2));
      break;
    }
    case 'scale': {
      // İki ağırlık sırayla konur, kol düzelir.
      const put=k=>Math.max(0,Math.min(1,(t-.12-k*.26)*7)), a1=put(0), a2=put(1), won=t>.64, tip=-.3+.17*a1**4+.13*a2**4, X=s=>50+s*28*cos(tip), Y=s=>14+s*28*sin(tip);
      box('#1c1430',47.6,12,4.8,46,1.5); box('#ffcb2e',48.8,12,2.4,45,1); box('#1c1430',36,56,28,6,3); box('#e0a33a',37.4,57.2,25.2,3.6,1.8);
      line('#1c1430',5.4,X(-1),Y(-1),X(1),Y(1)); line('#ffcb2e',3,X(-1),Y(-1),X(1),Y(1));
      for(const s of [-1,1]){ const u=X(s),v=Y(s)+30; line('#1c1430',1.1,u-15,v,u,Y(s)); line('#1c1430',1.1,u,Y(s),u+15,v); x.fillStyle=won?'#5fe08a':s<0?'#ff9ab0':'#7fb8ff'; x.strokeStyle='#1c1430'; x.lineWidth=1.6; x.beginPath(); x.moveTo(u-17,v); x.lineTo(u+17,v); x.quadraticCurveTo(u,v+11,u-17,v); x.fill(); x.stroke(); }
      const kg=(n,c,u,v)=>{ box('#1c1430',u-6,v-6,12,12,2); box(c,u-4.8,v-4.8,9.6,9.6,1.4); x.font='800 8px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#fff'; x.fillText(n,u,v+.5); };
      draw('ordek',X(-1),Y(-1)+21,22); [[5,'#1e7bff',a1,-6.5],[3,'#e5203a',a2,6.5]].forEach(([n,c,k,d],i)=>{ const e=k*k*(3-2*k), u=40+i*20, v=74; kg(n,c,u+(X(1)+d-u)*e,v+(Y(1)+23.6-v)*e-sin(k*tau/2)*10); });
      oval('#1c1430',50,14,7); oval(won?'#1fc24a':'#fff',50,14,5.6); x.font='800 9px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=won?'#fff':'#4b2fb8'; x.fillText(won?'=':'>',50,14.6);
      draw(won?'robot-sevinc':'robot-dusun',86,72-(won?Math.abs(sin(a*4))*4:0),24,.06*sin(a*2));
      break;
    }
    case 'beam': {
      // Halka gider, yıldızdan geçer, geri döner; karşılayan denizaltı yerini alır.
      const go=t<.5, k=go?t*2:t*2-1, u=26+48*(go?k:1-k), y=q=>34-22*sin(q*tau/2)+(go?12*q:12*(1-q)), v=y(k), left=go?34+8*sin(k*tau/2):34+12*Math.max(0,1-k*1.5)-0, right=go?34+12*Math.min(1,k*1.5):46-6*sin(k*tau/2);
      for(let i=1;i<9;i++) oval('#fff3a8',26+48*i/9,y(go?i/9:1-i/9),.9);
      draw('yildiz',50,18,17,.15*sin(a));
      for(const [X,Y,c,d,who] of [[13,left,'#ff5a3d',1,'robot-sevinc'],[87,right,'#ffb81c',-1,'ordek']]){ oval('#1c1430',X,Y-5,9.4); oval('#d9f6ff',X,Y-5,7.8); draw(who,X,Y-5,15); oval('#1c1430',X,Y+5,13.2,7.6); oval(c,X,Y+5,11.6,6); oval('#1c1430',X-4,Y+5,2.8); oval('#aee6ff',X-4,Y+5,1.8); oval('#1c1430',X+4,Y+5,2.8); oval('#aee6ff',X+4,Y+5,1.8); oval('#fff3a8',X+d*12,Y+5,2.2); }
      const g=x.createRadialGradient(u,v,1,u,v,16); g.addColorStop(0,'rgba(255,246,184,.9)'); g.addColorStop(1,'rgba(255,226,122,0)'); x.fillStyle=g; x.beginPath(); x.arc(u,v,16,0,tau); x.fill();
      for(const [c,w] of [['#1c1430',4.4],['#ffcb2e',2.6]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.ellipse(u,v,5.6,6.6,0,0,tau); x.stroke(); }
      break;
    }
    case 'differ': {
      // İki resim karşılaştırılır, halka farklı olanın üstünde kapanır.
      const won=t>.66, f=Math.max(0,Math.min(1,(t-.42)*4.5));
      for(const side of [0,1]){ const u=4+side*47; box('#1c1430',u-1.5,3.5,48,57,5); box('#fff',u,5,45,54,4); box('#8fdcff',u+2,7,41,30,3); box('#6fc75a',u+2,33,41,24,3); draw('yildiz',u+12,17,15); draw(side?'elma':'ordek',u+31,24+(won?-Math.abs(sin(a*4))*3:0),19); draw('ayi',u+22,46,20); }
      if(f>0) for(const u of [35,82]) for(const [c,w] of [['#1c1430',4.6],[won?'#7dff9b':'#ffcb2e',2.6]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.arc(u,24,11.5,-tau/4,-tau/4+tau*f); x.stroke(); }
      draw(won?'robot-sevinc':'robot-dusun',84,72-(won?Math.abs(sin(a*4))*5:0),30,.06*sin(a*2));
      break;
    }
    case 'circuit': {
      // Üç kablo sırayla döner, yol kapanınca ampul yanar.
      const turn=k=>{ const f=Math.max(0,Math.min(1,(t-.12-k*.18)*9)); return (1-f)*tau/4; }, lit=t>.62, ink=lit?'#ffcb2e':'#a9a3c4', s=20;
      const wire=(u,v,es,r)=>{ x.save(); x.translate(u,v); x.rotate(r); for(const [c,w] of [['#1c1430',6.4],[ink,3.8]]) for(const [dx,dy] of es){ x.strokeStyle=c; x.lineWidth=w; x.lineCap='butt'; x.beginPath(); x.moveTo(-dx*w/2,-dy*w/2); x.lineTo(dx*s/2,dy*s/2); x.stroke(); } x.restore(); };
      box('#1c1430',18,3,64,64,5); for(let i=0;i<9;i++) box(i===4?'#2b2150':'#f3f0ff',20.6+i%3*20,5.6+(i/3|0)*20,18.8,18.8,2.5);
      const U=[0,-1],R=[1,0],D=[0,1],L=[-1,0]; wire(30,15,[R,D],turn(0)); wire(50,15,[L,R],0); wire(70,15,[L,D],turn(1)); wire(30,35,[U,D],0); wire(70,35,[U,D],turn(2)); wire(30,55,[U,R],0); wire(50,55,[L,R],0); wire(70,55,[U,L],0);
      box('#1c1430',41,49.5,18,11,2); box('#ffb81c',42,50.5,6,9,1); box('#4a3f78',48,50.5,10,9,1);
      if(lit){ const g=x.createRadialGradient(50,13,2,50,13,22+sin(a*4)*2); g.addColorStop(0,'rgba(255,240,140,.95)'); g.addColorStop(1,'rgba(255,220,80,0)'); x.fillStyle=g; x.beginPath(); x.arc(50,13,25,0,tau); x.fill(); }
      box('#1c1430',46.4,17,7.2,8,1.5); oval('#1c1430',50,13,7.6,7.6); oval(lit?'#ffe95a':'#e9e6f7',50,13,6.4,6.4);
      draw(lit?'robot-sevinc':'robot-dusun',84,60-(lit?Math.abs(sin(a*4))*5:0),32,.06*sin(a*2));
      break;
    }
    case 'count': {
      // Ördekler sırayla gelir, parmaklar birer birer kalkar, robot sevinir.
      box('#1c1430',9,2,82,29,6); box('#fff',11,4,78,25,5); const n=Math.min(3,Math.max(0,Math.floor((t-.08)*7))), up=[1,2,3].map(i=>Math.max(0,Math.min(1,(t-.42-i*.09)*12))), won=t>.8;
      for(let i=0;i<3;i++) if(i<n) draw('ordek',26+i*24,16.5-(won?Math.abs(sin(a*4+i))*3:0),21,.05*sin(a*2+i));
      const finger=(u,v,h,k,c)=>{ box('#1c1430',u-4.6,v-h-1.2,9.2,h+8,4.6); box('#fff',u-3.4,v-h,6.8,h+8,3.4); if(k>.5) oval(c,u,v-h+3.2,3,3); };
      up.forEach((k,i)=>finger(60+i*9,56,4+20*k,k,['#ff3d5a','#ff8a14','#1fc24a'][i])); finger(87,57,3,0); box('#1c1430',54.5,52,38,24,8); box('#fff',56,53.5,35,21,7);
      draw(won?'robot-sevinc':'robot-dusun',28,51-(won?Math.abs(sin(a*4))*4:0),36,.06*sin(a*2));
      break;
    }
    case 'rooms': {
      // Robotlar odalarına uçar, sonunda birlikte zıplar.
      box('#1c1430',13,3,74,74,6); const plan='0011022133213332', ink=['#ffd84d','#ff7f96','#6fc9ff','#8fdc5a'];
      for(let i=0;i<16;i++) box(ink[+plan[i]],15+i%4*17.6,5+(i/4|0)*17.6,17.2,17.2,2);
      [[1,'robot-merhaba'],[7,'robot-tamam'],[8,'robot-sevinc'],[14,'robot-merhaba']].forEach(([i,n],k)=>{ const f=Math.max(0,Math.min(1,(t-.06-k*.16)*6)), e=1-(1-f)*(1-f), u=23.6+i%4*17.6, v=13.6+(i/4|0)*17.6; if(f>0) draw(t>.78?'robot-sevinc':n,50+(u-50)*e,92+(v-92)*e-Math.sin(f*Math.PI)*12-(t>.78?Math.abs(sin(a*4+k))*5:0),24,.06*sin(a*2+k)); });
      break;
    }
    case 'color': {
      // Çiçeğin alanları sırayla boyanır.
      box('#fff',14,5,72,72,6); const f=i=>Math.max(0,Math.min(1,(t-.08-i*.11)*9)), part=(c,i,u,v,w,h)=>{ oval('#1c1430',u,v,w+1,h+1); oval('#fff',u,v,w,h); if(f(i)>0) oval(c,u,v,w*f(i),h*f(i)); };
      box('#1c1430',47,45,6,30,1); box(f(6)>.5?'#3cc24a':'#fff',48,46,4,28,1); part('#3cc24a',6,37,63,9,4.5); part('#3cc24a',6,63,63,9,4.5);
      for(let i=0;i<6;i++){ const b=(i+.5)/6*tau; part(i%2?'#ff7ac0':'#8d4bff',i,50+Math.sin(b)*14,31-Math.cos(b)*14,8.6,8.6); } part('#ffd21f',7,50,31,9,9);
      oval('#1c1430',47,30,1.4,1.4); oval('#1c1430',53,30,1.4,1.4); if(t>.9) spark(50,31,(t-.9)*90);
      break;
    }
    case 'brick': {
      // Top çubuktan tünele girer, üstte sekip tuğlaları döker; sonra yeniden başlar.
      const way=[[50,79],[50,30],[34,12],[18,30],[30,44],[14,52],[24,8],[62,20],[84,8],[74,34],[88,50],[70,52],[80,20],[50,24],[50,79]], q=Math.min(way.length-1.001,t*(way.length-1)), k=q|0, f=q-k, at=(i,g)=>[way[i][0]+(way[i+1][0]-way[i][0])*g, way[i][1]+(way[i+1][1]-way[i][1])*g];
      const RAIN=['#ff4d6a','#ff9a2e','#ffd23f','#3ccf6e','#22c7cf','#3d8bff','#a566ff'], [u,v]=at(k,f), path=[]; for(let i=0;i<=k;i++) for(let g=0;g<=(i===k?f:1);g+=.08) path.push(at(i,g));
      box('#0d0826',8,4,84,82,2);
      for(let r=0;r<11;r++) for(let c=0;c<16;c++) { const X=10+c*5, Y=6+r*5, tunnel=r>=5&&c>=6&&c<=9, wall=r===10||r>=5&&(c===6||c===9); if(tunnel&&!wall||r===10&&(c===7||c===8)) continue; if(!wall&&path.some(p=>Math.hypot(p[0]-X-2.2,p[1]-Y-2.2)<6.4)) continue; box(wall?'#9b96bd':RAIN[r*7/10|0],X,Y,4.4,4.4,.5); }
      box('#fff',Math.max(12,Math.min(68,50-10)),81,20,4,2); box('#ff4d63',30.7+10,81.7,18.6,2.6,1.3); oval('#7ff3ff55',u,v,4,4); oval('#fff',u,v,2.4,2.4); break;
    }
    case 'hockey': {
      // Disk iki tokmak arasında gidip gelir, sonunda karşı kaleye girer.
      box('#ffcb2e',12,6,76,70,7); box('#f1f8ff',16,10,68,62,5); box('#ff3d5a',38,6,24,4,1); box('#1e7bff',38,72,24,4,1); box('#ff5a7a',16,40.3,68,1.4,0);
      const seg=[[50,56],[78,40],[60,24],[22,42],[40,56],[50,4]], s=Math.min(4.999,t*5.6), i=s|0, f=s-i, u=seg[i][0]+(seg[i+1][0]-seg[i][0])*f, v=seg[i][1]+(seg[i+1][1]-seg[i][1])*f;
      const top=i<2?50+10*Math.min(1,s/2):60-22*Math.min(1,(s-2)/2), low=i<1?50:50-10*Math.min(1,(s-1)/3);
      const pad=(c,k,X,Y)=>{ oval('#1c1430',X,Y,9.6,9.6); oval(c,X,Y,8.4,8.4); oval(k,X,Y-.6,4.4,4.4); };
      pad('#ff3d5a','#ff9aaa',top,17); pad('#1e7bff','#8cc4ff',low,65);
      if(t<.89){ oval('#1c1430',u,v,5.6,5.6); oval('#ffcb2e',u,v,4.7,4.7); } else spark(50,10,(t-.89)*90);
      break;
    }
    case 'row': {
      box('#ffcb2e',17,7,66,66,6); const seq=[[4,0],[2,1],[0,0],[3,1],[8,0]];
      for(let i=0;i<9;i++){ const u=29+i%3*21, v=19+(i/3|0)*21, k=seq.findIndex(q=>q[0]===i), on=k>=0&&t>.08+k*.13; box(on?seq[k][1]?'#ffd3da':'#cfe6ff':'#fff8e6',u-9.5,v-9.5,19,19,3); if(on) draw(seq[k][1]?'ayi':'ordek',u,v,18*Math.min(1,(t-.08-k*.13)*12)); }
      if(t>.72){ const f=Math.min(1,(t-.72)*8); x.lineCap='round'; for(const [c,w] of [['#1c1430',4],['#7dff9b',2.4]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(29,19); x.lineTo(29+42*f,19+42*f); x.stroke(); } }
      break;
    }
    case 'pairs': {
      const card=(u,v,up,key)=>{ const w=27*Math.max(.05,Math.abs(cos(up*Math.PI))); if(up>.5){ box('#fff',u-w/2,v-17,w,34,4); if(w>20) draw(key,u,v,25); } else { box('#6a3cff',u-w/2,v-17,w,34,4); if(w>20) draw('yildiz',u,v,15); } }, o=d=>Math.max(0,Math.min(1,(t-d)*7))*(1-Math.max(0,Math.min(1,(t-.88)*8)));
      card(20,29,0,'ordek'); card(50,29,o(.12),'ayi'); card(80,29,0,'ordek'); card(20,69,0,'ordek'); card(50,69,0,'ordek'); card(80,69,o(.38),'ayi');
      if(t>.55&&t<.85){ spark(50,29,(t-.55)*50); spark(80,69,(t-.55)*50); }
      break;
    }
    case 'seek': {
      const o=t<.35?0:Math.min(1,(t-.35)*5), door=26*(1-.75*o);
      box('#fff',36,3,28,24,5); draw('ayi',50,15,21); box('#1f7a70',24,32,52,52,3); if(o) draw('ayi',50,59,44+4*Math.sin(Math.max(0,t-.55)*12)*(t>.55?1:0));
      box('#2fc4b2',24,32,door,52,3); box('#2fc4b2',76-door,32,door,52,3); draw('ordek',13,82,24,.06*sin(a)); draw('araba',88,84,24); if(t>.55) spark(50,59,(t-.55)*50);
      break;
    }
    case 'trace': {
      const P=[[50,16],[26,80],[50,16],[74,80],[36,56],[64,56]], stroke=(c,w,f)=>{ x.strokeStyle=c; x.lineWidth=w; x.lineCap='round'; for(let i=0;i<3;i++){ const q=Math.max(0,Math.min(1,f*3-i)), [a,b]=P[i*2], [d,e]=P[i*2+1]; if(!q) continue; x.beginPath(); x.moveTo(a,b); x.lineTo(a+(d-a)*q,b+(e-b)*q); x.stroke(); head=[a+(d-a)*q,b+(e-b)*q]; } }; let head=P[0];
      stroke('#1c1430',17,1); stroke('#fff',13,1); head=P[0]; stroke('#ff3d5a',9,Math.min(1,t/.8));
      if(t<.8){ x.fillStyle='#ffcb2e'; x.beginPath(); x.arc(head[0],head[1],6.5,0,Math.PI*2); x.fill(); } else { draw('yildiz',22,24,22); draw('yildiz',78,24,22); }
      break;
    }
    case 'quiz': {
      const digit=(s,u,v,c='#fff')=>{ x.font='800 15px Rubik,system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=c; x.fillText(s,u,v); }, hit=t>.7, v=78-46*Math.min(1,t/.7);
      box('#fff',18,6,64,20,5); digit(hit?'3+4=7':'3+4=?',50,17,hit?'#12803a':'#1c1430');
      draw('balon0',20,v+8,34); digit('5',20,v+6); draw('balon2',80,v+6,34); digit('9',80,v+4);
      if(!hit) draw('sayi',50,v+8,38); else spark(50,v+8,(t-.7)*60);
      break;
    }
    case 'simon':
      for(let i=0;i<4;i++) {
        const u=32+i%2*36,v=27+Math.floor(i/2)*36;
        const on=[0,3,1,2][Math.floor(t*4)]===i;
        drawLotus(x,u,v,on?18:15.5,i,on?1:0);
      }
      break;
    case 'rps':
      for(let i=0;i<3;i++){
        const b=a+i*tau/3;
        draw(['tas','kagit','makas'][i],50+28*sin(b),45-23*cos(b),37-6*cos(b),.18*sin(b));
      }
      break;
    case 'free':
      for(let i=0;i<3;i++){
        const u=aim,v=26+i*19, bend=13*sin(a+i);
        const c=['#ff6076','#3cfff0','#ffdd5a'][i];
        x.beginPath(); x.moveTo(12,v); x.quadraticCurveTo(u,v+bend*2,88,v);
        x.lineWidth=4; x.strokeStyle=c; x.stroke();
        oval('white',12,v,4); oval('white',88,v,4);
        oval(c,25+u/2,v+bend,5);
      }
      break;
  }
}
