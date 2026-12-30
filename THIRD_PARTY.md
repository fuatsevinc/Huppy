# Kullanılan açık kaynak parçalar

| Parça | Yer | Lisans |
|---|---|---|
| MediaPipe Tasks Vision 0.10.35 ve modelleri (hand_landmarker, magic_touch, pose_landmarker_lite, face_landmarker), Google | `public/mp/` | Apache 2.0 |
| Rubik yazı tipi, `@fontsource/rubik` | npm | SIL OFL 1.1 |
| Astro | npm | MIT |
| Natural Earth kıyı ve ülke çizgileri, `world-atlas` paketinden (küçültüldü) | `src/engine/atlas-data.js` | Kamu malı, paket ISC |
| MakeHuman gövde ağı ve ağırlıkları, yalnızca eli (duruşu değiştirildi, deri ve kir bizim kodumuzla üretildi: `tools/el/`) | `public/el/`, `src/engine/el-data.js` | CC0 1.0 |
| Playwright (yalnızca test) | npm | Apache 2.0 |
| ECC inceleme yöntemleri, Affaan Mustafa (kısaltılıp bu depoya göre yeniden yazıldı; siteye girmez) | `.agents/skills/` | MIT, metni `.agents/skills/LICENSE-ECC` |

MediaPipe sürümü sabittir: 1.x sürümünün nesne ayırıcısı farklı bir arayüz ve daha büyük bir model ister.
