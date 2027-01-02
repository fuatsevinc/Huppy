// Oyunların site içeriği: adres, bölüm, renk ve sıra. Yazıları src/i18n/diller/ içindedir.
import { GAMES } from '../engine/games.js';
import '../engine/more.js';
import '../engine/music.js';
import '../engine/body.js';
import '../engine/foam.js';
import '../engine/shapes.js';
import '../engine/slime.js';
import '../engine/aim.js';
import '../engine/quiz.js';
import '../engine/trace.js';
import '../engine/seek.js';
import '../engine/pairs.js';
import '../engine/row.js';
import '../engine/hockey.js';
import '../engine/color.js';
import '../engine/rooms.js';
import '../engine/count.js';
import '../engine/circuit.js';
import '../engine/differ.js';
import '../engine/beam.js';
import '../engine/scale.js';
import '../engine/pizza.js';
import '../engine/hours.js';
import '../engine/train.js';
import '../engine/float.js';
import '../engine/molecule.js';
import '../engine/homes.js';
import '../engine/recycle.js';
import '../engine/words.js';
import '../engine/sea.js';
import '../engine/shade.js';
import '../engine/maze.js';
import '../engine/compass.js';
import '../engine/puppet.js';
import '../engine/route.js';
import '../engine/cashier.js';
import '../engine/treasure.js';
import '../engine/tug.js';
import '../engine/prism.js';
import '../engine/gears.js';
import '../engine/atom.js';
import '../engine/acid.js';
import '../engine/split.js';
import '../engine/echo.js';
import '../engine/chain.js';
import '../engine/solar.js';
import '../engine/atlas.js';
import '../engine/grow.js';
import '../engine/weather.js';
import '../engine/onset.js';
import '../engine/lingo.js';
import '../engine/sleuth.js';
import '../engine/dig.js';
import '../engine/lamp.js';
import '../engine/boxes.js';
import '../engine/facts.js';
import '../engine/mask.js';
import '../engine/statue.js';
import '../engine/angle.js';
import '../engine/graph.js';
import '../engine/lever.js';
import '../engine/orbit.js';
import '../engine/bridge.js';
import '../engine/magnet.js';
import '../engine/periodic.js';
import '../engine/equation.js';
import '../engine/matter.js';
import '../engine/germs.js';
import '../engine/organs.js';
import '../engine/syllables.js';
import '../engine/story.js';
import '../engine/typo.js';
import '../engine/station.js';
import '../engine/ages.js';
import '../engine/eyes.js';
import '../engine/checkers.js';
import '../engine/chess.js';
import '../engine/depot.js';
import '../engine/snake.js';
import '../engine/cubes.js';
import '../engine/harvest.js';
import '../engine/four.js';
import '../engine/sudoku.js';
import '../engine/blocks.js';
import '../engine/tower.js';
import '../engine/cargo.js';
import '../engine/merge.js';
import '../engine/pour.js';
import '../engine/vines.js';
import '../engine/hoses.js';
import '../engine/hogs.js';
import '../engine/lantern.js';
import '../engine/yarn.js';
import '../engine/panes.js';
import '../engine/iq.js';
import '../engine/nosay.js';
import '../engine/decoy.js';
import '../engine/jigsaw.js';
import '../engine/tiles.js';
import '../engine/seasons.js';
import '../engine/parade.js';
import '../engine/quay.js';
import '../engine/nook.js';
import '../engine/lido.js';
import '../engine/posy.js';
import '../engine/rill.js';
import '../engine/clover.js';
import '../engine/cirrus.js';
import '../engine/fog.js';
import '../engine/daynight.js';
import '../engine/gelato.js';
import '../engine/brew.js';
import '../engine/homeward.js';
import '../engine/boing.js';
import '../engine/catwalk.js';
import '../engine/floe.js';
import '../engine/sow.js';
import '../engine/whirl.js';
import '../engine/globe.js';
import '../engine/stitch.js';
import '../engine/ladybug.js';
import '../engine/cookie.js';
import '../engine/chick.js';
import '../engine/frogs.js';
import '../engine/flight.js';
import '../engine/crawl.js';
import '../engine/wild.js';
import '../engine/runner.js';
import '../engine/copter.js';
import '../engine/isles.js';
import '../engine/hedge.js';
import '../engine/strider.js';
import '../engine/racer.js';
import '../engine/surf.js';
import '../engine/den.js';
import '../engine/mammoth.js';
import '../engine/hamlet.js';
import '../engine/twang.js';
import '../engine/hopper.js';
import '../engine/helix.js';
import '../engine/climber.js';
import '../engine/meteor.js';
import '../engine/swing.js';
import '../engine/jetpack.js';
import '../engine/rhythm.js';
import '../engine/leap.js';
import '../engine/bowling.js';
import '../engine/hoops.js';
import '../engine/golf.js';
import '../engine/penalty.js';
import '../engine/sled.js';
import '../engine/soar.js';
import '../engine/dash.js';
import '../engine/barrel.js';
import '../engine/trial.js';
import '../engine/park.js';
import '../engine/escort.js';
import '../engine/hole.js';
import '../engine/dew.js';
import '../engine/area.js';
import '../engine/patrol.js';
import '../engine/lander.js';
import '../engine/angler.js';
import '../engine/archer.js';
import '../engine/billiard.js';
import '../engine/pinball.js';
import '../engine/clump.js';
import '../engine/marble.js';
import '../engine/shield.js';
import '../engine/bike.js';
import '../engine/sprinkler.js';
import '../engine/halo.js';
import '../engine/voxel.js';
import '../engine/beacon.js';
import '../engine/glimmer.js';
import '../engine/hilltop.js';
import '../engine/caravan.js';
import '../engine/warden.js';
import '../engine/orchard.js';
import '../engine/cottage.js';
import '../engine/bistro.js';
import '../engine/pamper.js';
import '../engine/brick.js';
import '../engine/sling.js';
import '../engine/balloons.js';
import '../engine/catching.js';
import '../engine/slicing.js';
import '../engine/moles.js';
import '../engine/lotus.js';
import '../engine/bouncing.js';
import '../engine/rally.js';
import '../engine/juggle.js';
import '../engine/keeper.js';
import '../engine/dodge.js';
import '../engine/boxing.js';
import '../engine/posing.js';
import '../engine/drums.js';
import '../engine/sketch.js';
import '../engine/lens.js';
import { texts, playTexts, fill } from '../i18n/index.js';
import { setTexts } from '../i18n/oyun.js';

setTexts(playTexts('tr'));   // motor tarayıcı dışında (derleme, test, kapak üretimi) Türkçe çalışır

const SECTIONS = ['beden', 'hizli', 'muzik', 'zihin'];
export const categories = lang => SECTIONS.map(id => ({ id, ...texts(lang).categories[id] }));

// Tutacağını düşündüğümüz oyunlar. Seçim bizim; yeterince oynanma sayılınca başlarına en çok oynananlar geçer (populer.js).
export const FEATURED = ['snake', 'slice', 'sling', 'pop', 'hole', 'penalty', 'racer', 'iq', 'keeper', 'hoops', 'sketch', 'kick'];

// Sıra, sitedeki sıradır. Adres her dilde aynıdır.
const CONTENT = {
  kick: { slug: 'ayakla-top-sektir', category: 'beden', color: '#17a05c' },
  keeper: { slug: 'kaleci', category: 'beden', color: '#1e7bff' },
  dodge: { slug: 'zipla-ve-egil', category: 'beden', color: '#0c94a6' },
  fight: { slug: 'yumruk-ve-tekme', category: 'beden', color: '#2a1f4a' },
  pose: { slug: 'poz-ver', category: 'beden', color: '#b14bff' },
  pamper: { slug: 'bebek-robota-bak', category: 'hizli', color: '#ff7fae' },
  bistro: { slug: 'robotun-mutfagi', category: 'hizli', color: '#e8542f' },
  cottage: { slug: 'robotun-evi', category: 'hizli', color: '#c8482f' },
  orchard: { slug: 'robotun-bahcesi', category: 'hizli', color: '#4a8f2a' },
  hilltop: { slug: 'isik-tepeleri', category: 'hizli', color: '#c9772b' },
  caravan: { slug: 'pil-kervani', category: 'hizli', color: '#2f8f5b' },
  warden: { slug: 'vadi-bekcisi', category: 'hizli', color: '#6f4bc9' },
  glimmer: { slug: 'isik-dostlari', category: 'hizli', color: '#5a4fc8' },
  beacon: { slug: 'fener-adasi', category: 'hizli', color: '#1f8fc4' },
  voxel: { slug: 'blok-dunyasi', category: 'hizli', color: '#3f9a3a' },
  halo: { slug: 'isik-cemberi', category: 'hizli', color: '#2b4a9c' },
  sprinkler: { slug: 'kule-bekcisi', category: 'zihin', color: '#1f8fc4' },
  bike: { slug: 'vadide-bisiklet', category: 'hizli', color: '#4d7f8f' },
  shield: { slug: 'bahce-kalkani', category: 'zihin', color: '#2f8f3f' },
  marble: { slug: 'bilye-yolu', category: 'hizli', color: '#5a4fc4' },
  clump: { slug: 'yapiskan-top', category: 'hizli', color: '#1f9d6b' },
  pinball: { slug: 'robot-tilti', category: 'hizli', color: '#6a2fd0' },
  billiard: { slug: 'robot-bilardosu', category: 'hizli', color: '#0f7a58' },
  archer: { slug: 'hedef-okcusu', category: 'hizli', color: '#3f9a4c' },
  angler: { slug: 'balik-tut', category: 'hizli', color: '#1f8fb5' },
  lander: { slug: 'aya-inis', category: 'hizli', color: '#5b6b8c' },
  patrol: { slug: 'goktasi-devriyesi', category: 'hizli', color: '#e0702a' },
  area: { slug: 'boya-bolgesi', category: 'hizli', color: '#12a7b8' },
  dew: { slug: 'buyuyen-damla', category: 'hizli', color: '#2fae4a' },
  hole: { slug: 'ac-delik', category: 'hizli', color: '#6a3fd0' },
  escort: { slug: 'balonu-koru', category: 'hizli', color: '#e8324a' },
  park: { slug: 'sisme-parkur', category: 'hizli', color: '#d94a8c' },
  trial: { slug: 'zorlu-parkur', category: 'hizli', color: '#c2452b' },
  barrel: { slug: 'varil-kulesi', category: 'hizli', color: '#a8652a' },
  dash: { slug: 'hizli-teker', category: 'hizli', color: '#0f9fb5' },
  soar: { slug: 'tepe-ucusu', category: 'hizli', color: '#4f9a2c' },
  sled: { slug: 'kar-kizagi', category: 'hizli', color: '#4f8fd8' },
  penalty: { slug: 'penalti-ustasi', category: 'hizli', color: '#2f63c4' },
  golf: { slug: 'mini-golf', category: 'hizli', color: '#2f9a52' },
  hoops: { slug: 'potaya-at', category: 'hizli', color: '#e2622c' },
  bowling: { slug: 'robot-bovling', category: 'hizli', color: '#6a3fd0' },
  leap: { slug: 'kutudan-kutuya', category: 'hizli', color: '#e08a3c' },
  rhythm: { slug: 'ritim-ziplayisi', category: 'hizli', color: '#8a3fd0' },
  jetpack: { slug: 'roket-cantasi', category: 'hizli', color: '#1b7fb8' },
  swing: { slug: 'kancali-robot', category: 'hizli', color: '#e2703a' },
  meteor: { slug: 'uzay-kalkani', category: 'hizli', color: '#2b3a8c' },
  climber: { slug: 'tepe-arabasi', category: 'hizli', color: '#d9601a' },
  helix: { slug: 'sarmal-kule', category: 'hizli', color: '#4f8a3a' },
  hopper: { slug: 'yayli-robot', category: 'hizli', color: '#5a8fe0' },
  hamlet: { slug: 'masamdaki-koy', category: 'zihin', color: '#4fae3a' },
  twang: { slug: 'parmak-yayi', category: 'hizli', color: '#ff8a3a' },
  mammoth: { slug: 'mamut-vadisi', category: 'hizli', color: '#3f74b8' },
  den: { slug: 'yastik-firtinasi', category: 'hizli', color: '#4a5cc8' },
  surf: { slug: 'dalga-kupasi', category: 'hizli', color: '#0f8fb8' },
  racer: { slug: 'robot-rallisi', category: 'hizli', color: '#12a0b4' },
  strider: { slug: 'karsiya-gec', category: 'hizli', color: '#2f6fb5' },
  hedge: { slug: 'pil-labirenti', category: 'hizli', color: '#3b7d33' },
  isles: { slug: 'bulut-adalari', category: 'hizli', color: '#4c9a2e' },
  copter: { slug: 'pervaneli-robot', category: 'hizli', color: '#2f78c4' },
  runner: { slug: 'robot-kosusu', category: 'hizli', color: '#5a43c8' },
  sling: { slug: 'robot-sapani', category: 'hizli', color: '#e0561b' },
  brick: { slug: 'tugla-tuneli', category: 'hizli', color: '#c22a45' },
  pop: { slug: 'balon-patlat', category: 'hizli', color: '#1e7bff' },
  aim: { slug: 'renkli-balon-atisi', category: 'hizli', color: '#0a7fb0' },
  catch: { slug: 'yakala', category: 'hizli', color: '#17b169' },
  slice: { slug: 'meyve-kes', category: 'hizli', color: '#7a3cff' },
  mole: { slug: 'kostebek', category: 'hizli', color: '#ff8a14' },
  ball: { slug: 'top-sektir', category: 'hizli', color: '#00a6c8' },
  pong: { slug: 'hava-tenisi', category: 'hizli', color: '#12632b' },
  crawl: { slug: 'telli-hayvanlar', category: 'muzik', color: '#3f6b1f' },
  sketch: { slug: 'muzik-ciz', category: 'muzik', color: '#8a0f7a' },
  sax: { slug: 'saksafon', category: 'muzik', color: '#b3541e' },
  trumpet: { slug: 'trompet', category: 'muzik', color: '#1a5fc0' },
  guitar: { slug: 'hava-gitari', category: 'muzik', color: '#6a22c0' },
  violin: { slug: 'keman', category: 'muzik', color: '#0b7a72' },
  beat: { slug: 'ritim-yagmuru', category: 'muzik', color: '#b81a6b' },
  drums: { slug: 'bateri', category: 'muzik', color: '#e5263c' },
  piano: { slug: 'piyano', category: 'muzik', color: '#1c1430' },
  wave: { slug: 'sihirli-ses', category: 'muzik', color: '#241a4d' },
  foam: { slug: 'kopuk-patlat', category: 'zihin', color: '#1483b8' },
  shapes: { slug: 'sekil-yerlestir', category: 'zihin', color: '#0f9a8c' },
  slime: { slug: 'slime', category: 'zihin', color: '#2f9e1b' },
  quiz: { slug: 'sayi-balonlari', category: 'zihin', color: '#c2410c' },
  trace: { slug: 'havada-harf-ciz', category: 'zihin', color: '#0f766e' },
  seek: { slug: 'kayip-oyuncaklar', category: 'zihin', color: '#b45309' },
  pairs: { slug: 'esini-bul', category: 'zihin', color: '#6d3bff' },
  row: { slug: 'uclu-sira', category: 'zihin', color: '#c2410c' },
  hockey: { slug: 'hava-hokeyi', category: 'hizli', color: '#0b5fa5' },
  color: { slug: 'boyama-kitabi', category: 'zihin', color: '#b4236f' },
  squirrel: { slug: 'sincabin-hikayeleri', category: 'zihin', color: '#a34a12' },
  fox: { slug: 'tilkinin-hikayeleri', category: 'zihin', color: '#2b3f7a' },
  rabbit: { slug: 'tavsanin-hikayeleri', category: 'zihin', color: '#4f8f2f' },
  hedgehog: { slug: 'kirpinin-hikayeleri', category: 'zihin', color: '#5b3f86' },
  bear: { slug: 'ayinin-hikayeleri', category: 'zihin', color: '#7a4a26' },
  flight: { slug: 'kus-ucusu', category: 'hizli', color: '#a85a1e' },
  wolf: { slug: 'kurdun-hikayeleri', category: 'zihin', color: '#2f4c86' },
  deer: { slug: 'geyigin-hikayeleri', category: 'zihin', color: '#9a5b2a' },
  lion: { slug: 'aslanin-hikayeleri', category: 'zihin', color: '#b06f1c' },
  elephant: { slug: 'filin-hikayeleri', category: 'zihin', color: '#6f7f8c' },
  kangaroo: { slug: 'kangurunun-hikayeleri', category: 'zihin', color: '#a8502a' },
  penguin: { slug: 'penguenin-hikayeleri', category: 'zihin', color: '#2a6f9e' },
  turtle: { slug: 'deniz-kaplumbagasinin-hikayeleri', category: 'zihin', color: '#0f7f8f' },
  dolphin: { slug: 'yunusun-hikayeleri', category: 'zihin', color: '#1f6fa3' },
  octopus: { slug: 'ahtapotun-hikayeleri', category: 'zihin', color: '#a8391a' },
  eagle: { slug: 'kartalin-hikayeleri', category: 'zihin', color: '#7a4a1e' },
  owl: { slug: 'baykusun-hikayeleri', category: 'zihin', color: '#4a4a86' },
  duck: { slug: 'ordegin-hikayeleri', category: 'zihin', color: '#1f7a86' },
  cat: { slug: 'kedinin-hikayeleri', category: 'zihin', color: '#b85a1c' },
  ant: { slug: 'karincanin-hikayeleri', category: 'zihin', color: '#a63a1c' },
  bee: { slug: 'arinin-hikayeleri', category: 'zihin', color: '#c98a08' },
  snake: { slug: 'robot-konvoyu', category: 'zihin', color: '#16806f' },
  cubes: { slug: 'buz-kupleri', category: 'zihin', color: '#1f6db0' },
  harvest: { slug: 'bahce-hasadi', category: 'zihin', color: '#b5502a' },
  four: { slug: 'misket-dortlusu', category: 'zihin', color: '#2f6fd0' },
  sudoku: { slug: 'bahce-sudokusu', category: 'zihin', color: '#1f8a7a' },
  blocks: { slug: 'blok-bahcesi', category: 'zihin', color: '#d8743a' },
  tower: { slug: 'bulut-kulesi', category: 'zihin', color: '#3f8fd0' },
  cargo: { slug: 'hediye-gemisi', category: 'zihin', color: '#d9412f' },
  merge: { slug: 'gezegen-birlestir', category: 'zihin', color: '#4a3fb8' },
  pour: { slug: 'renkleri-ayir', category: 'zihin', color: '#8a3fd0' },
  vines: { slug: 'pil-salincagi', category: 'zihin', color: '#3f9a3a' },
  hoses: { slug: 'hortum-bahcesi', category: 'zihin', color: '#2f9e6a' },
  hogs: { slug: 'uykucu-kirpiler', category: 'zihin', color: '#c96a2b' },
  lantern: { slug: 'harf-fenerleri', category: 'zihin', color: '#2f45a8' },
  iq: { slug: 'huppio-iq-test', category: 'zihin', color: '#5b3bb8' },
  nosay: { slug: 'yasak-kelime', category: 'zihin', color: '#c9283f' },
  decoy: { slug: 'gizli-robot', category: 'zihin', color: '#17877f' },
  panes: { slug: 'sayi-penceresi', category: 'zihin', color: '#2f6fc4' },
  yarn: { slug: 'kelime-yumagi', category: 'zihin', color: '#c0457a' },
  jigsaw: { slug: 'robot-yapbozu', category: 'zihin', color: '#1f8f9e' },
  tiles: { slug: 'taslarin-altindaki-resim', category: 'zihin', color: '#7a56d8' },
  seasons: { slug: 'mevsim-merdiveni', category: 'zihin', color: '#1f8a72' },
  parade: { slug: 'fener-alayi', category: 'zihin', color: '#4a2f9e' },
  quay: { slug: 'yol-ver-kaptan', category: 'zihin', color: '#0f7fb8' },
  nook: { slug: 'bosluktaki-robot', category: 'zihin', color: '#12808a' },
  lido: { slug: 'deniz-simitleri', category: 'zihin', color: '#0e8fc4' },
  posy: { slug: 'cicekten-resim', category: 'zihin', color: '#3f9a3a' },
  rill: { slug: 'pinardan-bahceye', category: 'zihin', color: '#1f8fd0' },
  clover: { slug: 'yonca-turu', category: 'zihin', color: '#2f9e44' },
  cirrus: { slug: 'bulut-destesi', category: 'zihin', color: '#2f7fd0' },
  fog: { slug: 'sisteki-tekneler', category: 'zihin', color: '#2a6fa8' },
  daynight: { slug: 'gunduz-gece-taslari', category: 'zihin', color: '#4a3fb5' },
  gelato: { slug: 'robotun-gizli-dondurmasi', category: 'zihin', color: '#c2447a' },
  brew: { slug: 'merak-kazani', category: 'zihin', color: '#b4561f' },
  homeward: { slug: 'robotlar-eve-donuyor', category: 'zihin', color: '#2f8f4e' },
  boing: { slug: 'zipzip-atolyesi', category: 'zihin', color: '#c93a3f' },
  catwalk: { slug: 'robot-defilesi', category: 'zihin', color: '#b02f86' },
  floe: { slug: 'atla-dal-penguen', category: 'zihin', color: '#1f74c4' },
  sow: { slug: 'mangala-bahcesi', category: 'zihin', color: '#8a5a2a' },
  globe: { slug: 'dunya-kuresi', category: 'zihin', color: '#12489a' },
  whirl: { slug: 'firildak-bahcesi', category: 'zihin', color: '#c2482f' },
  stitch: { slug: 'yildiz-terzisi', category: 'zihin', color: '#3a2f9e' },
  ladybug: { slug: 'benekli-kanatlar', category: 'zihin', color: '#2f7f35' },
  cookie: { slug: 'kurabiyeler-kavanoza', category: 'zihin', color: '#c2466f' },
  chick: { slug: 'civciv-onlusu', category: 'zihin', color: '#b9741a' },
  frogs: { slug: 'kurbaga-kopruleri', category: 'zihin', color: '#0f7f78' },
  depot: { slug: 'robot-deposu', category: 'zihin', color: '#a5652f' },
  chess: { slug: 'satranc', category: 'zihin', color: '#2d4f86' },
  checkers: { slug: 'dama', category: 'zihin', color: '#a5633a' },
  eyes: { slug: 'hayvan-gozu', category: 'zihin', color: '#148a8f' },
  timetrip: { slug: 'zaman-yolcusu', category: 'zihin', color: '#6a35d8' },
  station: { slug: 'uzay-istasyonu', category: 'zihin', color: '#3b3f9e' },
  typo: { slug: 'yazim-avcisi', category: 'zihin', color: '#17826f' },
  story: { slug: 'hikaye-sirala', category: 'zihin', color: '#d9577a' },
  syllables: { slug: 'hece-vagonu', category: 'zihin', color: '#e8493f' },
  organs: { slug: 'icimde-ne-var', category: 'zihin', color: '#e0567f' },
  germs: { slug: 'mikrop-avi', category: 'zihin', color: '#1f8fae' },
  matter: { slug: 'kati-sivi-gaz', category: 'zihin', color: '#4a3cc9' },
  equation: { slug: 'denklemi-dengele', category: 'zihin', color: '#d0483f' },
  periodic: { slug: 'element-avi', category: 'zihin', color: '#1f8f9c' },
  magnet: { slug: 'miknatis-labirenti', category: 'zihin', color: '#5b3fc4' },
  bridge: { slug: 'kopru-muhendisi', category: 'zihin', color: '#2f8fd0' },
  orbit: { slug: 'yorunge', category: 'zihin', color: '#3a2a8c' },
  lever: { slug: 'kaldirac', category: 'zihin', color: '#2f8fd0' },
  graph: { slug: 'grafik-cizeri', category: 'zihin', color: '#5a3fc0' },
  angles: { slug: 'aci-ustasi', category: 'zihin', color: '#2c8a3c' },
  statue: { slug: 'heykel-ol', category: 'beden', color: '#3c7fb8' },
  mask: { slug: 'maske-atolyesi', category: 'zihin', color: '#d6417f' },
  facts: { slug: 'bilgi-duellosu', category: 'zihin', color: '#4b2f8f' },
  boxes: { slug: 'nokta-ve-kutu', category: 'zihin', color: '#4c9a3f' },
  lamp: { slug: 'sihirli-fener', category: 'zihin', color: '#3b3a8f' },
  dig: { slug: 'dinozor-kazisi', category: 'zihin', color: '#d9843c' },
  sleuth: { slug: 'dedektif-odasi', category: 'zihin', color: '#7b52c9' },
  lingo: { slug: 'sozcuk-esleri', category: 'zihin', color: '#1fa9a0' },
  onset: { slug: 'ilk-ses', category: 'zihin', color: '#ff7a59' },
  weather: { slug: 'hava-nasil', category: 'zihin', color: '#3f8fd8' },
  grow: { slug: 'tohumdan-cicege', category: 'zihin', color: '#3fa34a' },
  atlas: { slug: 'haritada-bul', category: 'zihin', color: '#2a86d8' },
  solar: { slug: 'gunes-sistemi', category: 'zihin', color: '#3b2f9e' },
  chain: { slug: 'besin-zinciri', category: 'zihin', color: '#4a9e3f' },
  echo: { slug: 'ritmi-tekrarla', category: 'muzik', color: '#c2388f' },
  split: { slug: 'karisimi-ayir', category: 'zihin', color: '#1f9a83' },
  acid: { slug: 'ph-renkleri', category: 'zihin', color: '#2f6fc4' },
  atom: { slug: 'atom-kur', category: 'zihin', color: '#4b35b8' },
  gears: { slug: 'disli-carklar', category: 'zihin', color: '#0f8a7a' },
  prism: { slug: 'isik-ve-ayna', category: 'zihin', color: '#4a38a8' },
  tug: { slug: 'carpim-duellosu', category: 'zihin', color: '#3aa84a' },
  treasure: { slug: 'koordinat-hazinesi', category: 'zihin', color: '#128fc9' },
  cashier: { slug: 'kucuk-kasiyer', category: 'zihin', color: '#0ea39b' },
  route: { slug: 'robotun-yolu', category: 'zihin', color: '#6a4fd8' },
  puppet: { slug: 'golge-kuklasi', category: 'zihin', color: '#e08a2a' },
  compass: { slug: 'pusula-kaptani', category: 'zihin', color: '#0f7fb0' },
  maze: { slug: 'labirent-mimari', category: 'zihin', color: '#2f9e55' },
  shade: { slug: 'golgenin-esi', category: 'zihin', color: '#7a4fc4' },
  sea: { slug: 'su-alti-hazinesi', category: 'zihin', color: '#0f6fc4' },
  words: { slug: 'kelime-kur', category: 'zihin', color: '#7a3ff2' },
  recycle: { slug: 'geri-donusum', category: 'zihin', color: '#1f8a4c' },
  homes: { slug: 'hayvani-evine-gotur', category: 'zihin', color: '#2f8a35' },
  molecule: { slug: 'molekul-fabrikasi', category: 'zihin', color: '#0c7f86' },
  float: { slug: 'yuzer-mi-batar-mi', category: 'zihin', color: '#0f6fc4' },
  train: { slug: 'oruntu-treni', category: 'zihin', color: '#1c7a4a' },
  xray: { slug: 'rontgen-mercegi', category: 'zihin', color: '#17407a' },
  hours: { slug: 'saati-kur', category: 'zihin', color: '#0f6f8a' },
  pizza: { slug: 'pizza-kesirleri', category: 'zihin', color: '#b3301c' },
  scale: { slug: 'terazi', category: 'zihin', color: '#8a4b12' },
  beam: { slug: 'isik-pasi', category: 'hizli', color: '#123a7a' },
  differ: { slug: 'farki-bul', category: 'zihin', color: '#0f7f8c' },
  circuit: { slug: 'devre-kur', category: 'zihin', color: '#1d4fa8' },
  count: { slug: 'kac-parmak', category: 'zihin', color: '#0b7a5b' },
  rooms: { slug: 'robot-odalari', category: 'zihin', color: '#4b2fb8' },
  simon: { slug: 'renk-hafizasi', category: 'zihin', color: '#4b2a8c' },
  rps: { slug: 'tas-kagit-makas', category: 'zihin', color: '#ff3d5a' },
  free: { slug: 'tel-ve-boya', category: 'zihin', color: '#241a4d' },
};

const ORDER = Object.keys(CONTENT);
for (const g of GAMES) if (!CONTENT[g.id]) throw new Error(`"${g.id}" oyununun içeriği src/data/catalog.js içinde yok`);

export const catalog = lang => {
  const { games, ui } = texts(lang);
  return GAMES.map(g => {
    if (!games[g.id]) throw new Error(`"${g.id}" oyununun ${lang} metni yok: src/i18n/diller/${lang}.js`);
    return {
      id: g.id, fingers: !!g.fingers,   // fingers: parmaklar yakından görünmeli
      goal: g.free ? ui.free : g.time || g.lives ? fill(g.time ? ui.seconds : ui.lives, { n: g.time || g.lives }) : '',   // tur sayısıyla biten oyunda boş kalır
      ...CONTENT[g.id], ...games[g.id],
    };
  }).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
};
export const CATALOG = catalog('tr'), CATEGORIES = categories('tr');
