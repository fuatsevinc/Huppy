# Rekor tablosu

Puanı olan her oyunun tüm zamanlar tablosu vardır: dünya, ülke ve şehir. Oyuncu her turdan sonra sırasını görür ve paylaşabilir. Çocuklar için kurulduğundan tabloya katılmak isteğe bağlıdır ve serbest yazı yoktur.

| Parça | Dosya |
|---|---|
| Kurallar: adlar, sürümler, kabul edilen en yüksek puan | `src/data/rekor.js` |
| Cihazdaki kayıt ve istek | `src/scripts/rekor.js` |
| Görünüm, katılma, paylaşılan resim | `src/scripts/tablo.js`, `src/components/RecordBox.astro` |
| Oyun sayfasındaki bölüm, oyun sonundaki pencere | `src/components/Records.astro`, `src/components/Player.astro`, `src/engine/player.js` (`rankTurn`) |
| Sunucu | `functions/api/rekor.js`, `src/server/rekor.js` |
| Yönetici sayfası (`/istatistik/rekorlar`) | `functions/istatistik/rekorlar.js`, `src/server/rekorlar.js` |
| Yazılar, gizlilik ve çerez metinleri, on dilde | `src/i18n/rekorlar.js` |

- **Ayrı tablolar:** her sürümün ve kamerasız oynamanın tablosu ayrıdır, çünkü puanları karşılaştırılamaz. Cihazdaki rekor da böyle ayrılır (`Game.key`). Yıldız eşiği olmayan oyunun (çalgılar, boyama) tablosu yoktur. Çevrimiçi alan (`arena`) alınmaz. Huppio IQ Test'in tablosu yoktur (`CLOSED`): sürümleri yaş grubudur, puanla birlikte çocuğun yaşı da saklanırdı. Yasak Kelime ile Gizli Robot'un da yoktur: puanı aile verir.
- **Yeni oyun:** ek iş yoktur, yıldız eşiği yazılan her sürümün tablosu kendiliğinden açılır.
- **Katılmayan oyuncu:** puanı yalnızca sırasını hesaplamak için gönderilir, saklanmaz.
- **Katılan oyuncu:** çarpma sorusu cevaplanınca cihazda rastgele bir numara oluşur. Her sürüm için tek satır saklanır: en iyi puan, hazır ad (“Tilki 482”), ülke, şehir, gün ve numaranın özeti. IP adresi, gerçek ad ve saat yazılmaz.
- **Yer:** Cloudflare'in bağlantıdan tahminidir (`request.cf`). Mobil bağlantıda yanlış şehir çıkabilir. Başkasının şehri hiçbir listede yazmaz, paylaşılan resimde de şehir ve ad yoktur.
- **Silme:** “Tablodan çık” bütün satırları siler. Oyuncu kartı silinince onun satırları da silinir. İki yıl yenilenmeyen satırın numarası ve şehri silinir (`sweep`).
- **Uydurma puan:** puan tarayıcıdan geldiği için kesin engellenemez. Üç yıldız eşiğinin 30 katından büyüğü reddedilir, gerisini yönetici sayfasından silmek gerekir.
- **Sınır:** günde en çok 5.000 satır yazılır. Her istek o tablonun satırlarını sayar; D1 ücretsiz planı günde 5 milyon satır okur ([fiyatlar](https://developers.cloudflare.com/d1/platform/pricing/)). Bir tablo on binlerce oyuncuya ulaşırsa sayım önbelleğe alınmalıdır.
- **Deneme adresleri:** veritabanı bağlı değildir, tabloda yalnızca bakan kişinin turu görünür. Uydurma rakip ya da rekor konmaz.
- **Kurulum:** ek iş yoktur. Sayaçla aynı `DB` kullanılır, tablo kendiliğinden kurulur.

## Hukuki not

Avukata sorulacaklara bu bölüm de eklenir. Dayanak izindir (DSGVO madde 6/1-a). 16 yaşından küçükler için izni veli verir (madde 8); çarpma sorusu bunun için bir eşiktir, kimlik doğrulaması değildir ve yetip yetmediği sorulmalıdır.
