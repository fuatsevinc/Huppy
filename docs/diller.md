# Diller

Site, ziyaretçinin ülkesinin resmi dilinde açılır. Bugün sekiz dil var: Türkçe, Almanca, İngilizce, Fransızca, İspanyolca, İtalyanca, Felemenkçe, Portekizce.

## Nasıl karar verilir

1. Ziyaretçi menüden dil seçtiyse o dil. Seçim `dil` adlı çerezde bir yıl durur.
2. Ülkenin resmi dili. Birden çok resmi dil varsa (İsviçre, Belçika, Kanada) tarayıcının tercih ettiği, o da yoksa en yaygını.
3. Ülkenin dili henüz çevrilmediyse İngilizce. Ülke bilinmiyorsa (VPN, Tor) tarayıcının dili.

Karar `src/i18n/ulkeler.js` içindedir. Ülkeyi Cloudflare verir, `functions/_middleware.js` dilsiz adresi (`/`, `/tv/`, `/oyun/kaleci/`) dilli adrese (`/de/oyun/kaleci/`) yönlendirir. Dil yazan bir adres her ülkede o dilde açılır: arama motorları ve dil menüsü buna dayanır. Bu yüzden afişte, reklamda ve sosyal medyada **dilsiz adresi** paylaş.

`functions/` yalnızca `public/_routes.json` içindeki adreslerde çalışır. Dilsiz yeni bir sayfa adresi eklenirse oraya da yazılır. Sunucu kodu çalışmazsa ana sayfa (`src/pages/index.astro`) tarayıcının diline bakar.

## Yazı değiştirme

Bütün yazılar `src/i18n/diller/` içindedir, her dil bir dosya. Yeni yazıyı önce `tr.js` içine, sonra aynı anahtarla ötekilere ekle. `{n}` gibi yer tutucular ve bağlantılar aynen kalır. `npm test` eksik anahtarı, unutulan Türkçe yazıyı ve bozuk yer tutucuyu bulur. `play` bölümü tarayıcıya iner, kısa tutulur.

## Dil ekleme

1. `src/i18n/diller/en.js` dosyasını kopyala, çevir.
2. Oyun bölümlerinin yazılarını `src/i18n/bolumler.js`, soru cevap sayfasını `src/i18n/sorular.js`, ailelere bilgiyi `src/i18n/aileler.js`, oyunların aranan adlarını `src/i18n/aramalar.js` içine aynı biçimde ekle.
3. Kodunu `src/i18n/ulkeler.js` içindeki `LANGS` listesine, adını `src/i18n/index.js` içindeki tabloya ekle. Ülke tablosuna dokunma, ülkeler kendiliğinden o dile geçer.
4. `npm run thumbs -- og` ile paylaşım görselini üret.
5. Latin dışı yazılarda (Rusça, Arapça, Japonca) `src/layouts/Base.astro` içine yazı tipi eklenir. Arapça gibi sağdan sola dillerde `dir: 'rtl'` yazılır ve tasarım ayrıca denenir.

Hukuki metinlerin çevirileri taslaktır, avukat kontrolünden geçmedi.
