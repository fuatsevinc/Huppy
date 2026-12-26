# Kullanılan açık kaynak parçalar

| Parça | Yer | Lisans |
|---|---|---|
| MediaPipe Tasks Vision 0.10.35 ve modelleri (hand_landmarker, magic_touch, pose_landmarker_lite, face_landmarker), Google | `public/mp/` | Apache 2.0 |
| Rubik yazı tipi, `@fontsource/rubik` | npm | SIL OFL 1.1 |
| Astro | npm | MIT |
| Natural Earth kıyı ve ülke çizgileri, `world-atlas` paketinden (küçültüldü) | `src/engine/atlas-data.js` | Kamu malı, paket ISC |
| MakeHuman gövde ağı ve ağırlıkları, yalnızca eli (duruşu değiştirildi, deri ve kir bizim kodumuzla üretildi: `tools/el/`) | `public/el/`, `src/engine/el-data.js` | CC0 1.0 |
| Supertonic 3 konuşma modeli, Supertone Inc. Site modeli dağıtmaz, yalnızca onunla üretilen sesleri yayınlar; seslerin yapay zekâyla üretildiği oyun sayfasında yazar (`tools/ses/`) | `public/ses/taraftar/` | OpenRAIL-M |
| Playwright (yalnızca test) | npm | Apache 2.0 |

MediaPipe sürümü sabittir: 1.x sürümünün nesne ayırıcısı farklı bir arayüz ve daha büyük bir model ister.
