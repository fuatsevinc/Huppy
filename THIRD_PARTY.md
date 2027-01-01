# Kullanılan açık kaynak parçalar

| Parça | Yer | Lisans |
|---|---|---|
| MediaPipe Tasks Vision 0.10.35 ve modelleri (hand_landmarker, magic_touch, pose_landmarker_lite, face_landmarker), Google | `public/mp/` | Apache 2.0 |
| Rubik yazı tipi, `@fontsource/rubik` | npm | SIL OFL 1.1 |
| Astro | npm | MIT |
| Natural Earth kıyı ve ülke çizgileri, `world-atlas` paketinden (küçültüldü) | `src/engine/atlas-data.js` | Kamu malı, paket ISC |
| Dünya Küresi'nin yerleri, yolları, suları ve sokakları: © OpenStreetMap katkıcıları, [Overture Maps](https://overturemaps.org) 2026-12-16.0 sürümünden (küçültüldü, karelere bölündü: `tools/dunya/`) | `public/dunya/k/`, `public/dunya/s/*.sik` | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Bu dosyalar da aynı lisansla kullanılabilir. Bir bölümü Esri, LINZ ve geoBoundaries verisidir (CC BY 4.0) |
| Ülke sınırları ve şehir adları, Natural Earth | `public/dunya/ulkeler.json`, `public/dunya/sehir-*.json` | Kamu malı |
| Dünya Küresi'nin yakın uydu görüntüsü: © ESA WorldCover projesi 2021, değiştirilmiş Copernicus Sentinel verisi (2021) içerir, ESA WorldCover ortaklığı işledi (rengi ve boyu değiştirildi) | `public/dunya/f/`, `public/dunya/s/*.webp`, `public/dunya/dunya*.webp` | CC BY 4.0 |
| Dünya Küresi'nin uzak görüntüsü, NASA Blue Marble (`three-globe` paketinden) | `public/dunya/dunya*.webp`, `public/dunya/kucuk.webp` | Kamu malı |
| MakeHuman gövde ağı ve ağırlıkları, yalnızca eli (duruşu değiştirildi, deri ve kir bizim kodumuzla üretildi: `tools/el/`) | `public/el/`, `src/engine/el-data.js` | CC0 1.0 |
| ZONOS3-Mini, Zyphra (yalnızca kayıt üretirken, `tools/ses/`; model depoda yok) | `public/ses/` | Apache 2.0 |
| Leonor, ZONOS3-Mini ile gelen hazır ses, Zyphra (robotun ses kimliği; 1,1 kat inceltilir) | `tools/ses/maskot-ses.npy`, `public/ses/` | Apache 2.0. Kaydı kimin okuduğu belirtilmemiş; sitede sesin yapay zekâ ile üretildiği yazar |
| Whisper large-v3-turbo, OpenAI (yalnızca kayıtları denetlerken) | depoda yok | MIT |
| Playwright (yalnızca test) | npm | Apache 2.0 |
| ECC inceleme yöntemleri, Affaan Mustafa (kısaltılıp bu depoya göre yeniden yazıldı; siteye girmez) | `.agents/skills/` | MIT, metni `.agents/skills/LICENSE-ECC` |

MediaPipe sürümü sabittir: 1.x sürümünün nesne ayırıcısı farklı bir arayüz ve daha büyük bir model ister.
