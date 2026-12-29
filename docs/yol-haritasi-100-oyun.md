# Huppio yol haritası: hatalar, 100 oyun, üyelik ve cihazlar

Tarih: 22 Aralık 2026 · Sürüm: 1 · İş no: HUP-100 · İncelenen canlı sürüm: `49f3774`

Bu belge Fuat, Claude ve ChatGPT'nin ortak çalışma planıdır. Oyun numaraları ortak anahtardır: bir oyundan söz ederken numarasını yazın.

## 1. Kısa özet

- **Önce hatalar.** 17 bulgu var, 6'sı acil. En önemlisi: telefon yatayken oyun menüsündeki ilk dört oyuna ulaşılamıyor. Oyun sayısı arttıkça bu büyür.
- **100 oyunun hesabı:** 17 canlı + 5 onay bekleyen (PR #7) + 78 yeni = 100.
- **78 yeni oyunun hepsi yerinde oynanır.** Koşma, zıplama, tekme ve geri geri yürüme yoktur.
- **78 ayrı oyun yazmıyoruz.** 10 oyun kalıbı yazıyoruz, oyunlar bu kalıpların içerik paketleri oluyor.
- **Misafir oyun esas kalır.** Skor geçmişi önce cihazda tutulur ve kayıt istemez. Üyelik isteğe bağlıdır, hesabı ebeveyn açar.
- **Uygulama mağazaları ayrı bir aşamadır.** Önce tarayıcı sürümü gerçek iPhone ve Android telefonda sağlam çalışmalı.

### Fuat'ın vereceği kararlar

| No | Karar | Önerimiz |
|---|---|---|
| K1 | PR #7 (5 müzik oyunu) yayınlansın mı? | Acil hatalardan sonra, telefonda denenince |
| K2 | Üyeliğe ne zaman geçilsin? | Cihazdaki geçmiş oturduktan sonra |
| K3 | Çocuk bölümünde reklam olsun mu? | Hayır. Apple'ın çocuk kategorisi de bunu istiyor (bölüm 7) |
| K4 | Sosyal medya düğmeleri çocuklara görünsün mü? | Hayır, ebeveyn kapısının arkasına alınsın |
| K5 | Mağaza uygulaması istiyor muyuz? | 40 oyuna ulaşınca karar verilsin |

## 2. Bulunan hatalar

**Kanıt** sütunu bulgunun nasıl anlaşıldığını söyler:

- **Denendi:** yerel Chromium'da sahte kamerayla ya da oyun kuralları çalıştırılarak görüldü.
- **Kodda:** kod okunarak bulundu, sonucu henüz denenmedi.

Gerçek telefon, Safari ve gerçek çocukla deneme yapılmadı. Ayrıca 55 birim testinin hepsi geçiyor, yani mevcut testler bu hataları yakalamıyor.

### Acil

| No | Hata | Oyuncu ne yaşar? | Kanıt | Çözüm |
|---|---|---|---|---|
| H1 | Menünün üstü kesiliyor | 844×390 yatay ekranda başlık ve ilk 4 oyun (Ayakla top sektir, Kaleci, Zıpla ve eğil, Yumruk ve tekme) yukarıda kalıyor, kaydırınca da gelmiyor | Denendi | `#menu` ortalaması `safe center` ya da üstten hizalama olsun |
| H2 | Telefon döndürülünce oyun sıfırlanıyor | 37 puanla oynarken döndürüldü, puan ve süre 0'a döndü, uyarı çıkmadı | Denendi | Oyunu duraklat, ölçüleri yeni ekrana çevir, geri sayımla sürdür. Olmuyorsa önce sor |
| H3 | Kamera koparsa söylenmiyor | USB kamera çıkarsa ya da başka uygulama kamerayı alırsa ekranda "Elini kameraya göster" kalıyor | Denendi | Kameranın `ended` ve `mute` olaylarını dinle, "Kamera kapandı, yeniden aç" düğmesi göster |
| H4 | Ayaklar görünmezken can gidiyor | Vücut oyunu başladıktan sonra ayaklar kadrajdan çıkarsa oyun durmuyor. Zıpla ve eğil ile Kaleci'de 3 can da gitti | Denendi | Ayak kullanan oyunlarda ayak görünürlüğünü oyun boyunca denetle, kaybolunca duraklat |
| H5 | Takip dosyası inmezse oyun boş bekliyor | İnternet zayıfken başka oyuna geçince uyarı kısa sürede kayboluyor, oyun sonsuza dek "Kameranın karşısına geç" diyor | Denendi | "Yeniden dene" ve "Başka oyun" düğmeli kalıcı ekran |
| H6 | Sosyal medya bağlantıları çocuğa açık | Çekilen videodan sonra Instagram, TikTok, YouTube, Facebook ve X düğmeleri doğrudan çıkıyor | Denendi | Ebeveyn kapısı. Çocuk modunda yalnızca "Cihaza kaydet" |

### Önemli

| No | Hata | Oyuncu ne yaşar? | Kanıt | Çözüm |
|---|---|---|---|---|
| H7 | Ses geri gelmiyor | Tarayıcı sesi askıya alırsa sayfaya dönünce ses kapalı kalıyor. Telefonla arama gelince olması beklenir | Denendi (benzetim) | Sayfaya dönünce ve ilk dokunuşta sesi yeniden başlat |
| H8 | Sekme arkadayken kamera açık kalıyor | Oyuncu başka sekmeye geçse de kamera çalışıyor | Denendi (benzetim) | 30 saniye sonra kamerayı kapat, dönünce tek dokunuşla aç |
| H9 | Ekran kararabilir | Uzaktan oynanan oyunda ekrana dokunulmuyor, ekranı açık tutan kod yok | Kodda | Oyun sürerken Screen Wake Lock kullan |
| H10 | Yavaş cihazda süre uzuyor | Saniyede 6 karede 45 saniyelik oyun 63, 4 karede 94 saniye sürdü. Skorlar adil karşılaştırılamaz | Denendi | Süreyi gerçek saatten say, hareketi ayrı sınırla. Çok yavaşsa kaliteyi düşür |
| H11 | Kamerasız cihazda hiç oynanamıyor | Yalnızca "kamera bulunamadı" yazısı çıkıyor | Denendi | Uygun oyunlara dokunma ve fare modu ekle |
| H12 | Menüde el yanlışlıkla oyun seçiyor | Menü açıldığında havada duran el, altındaki oyunu 1,1 saniyede başlatıyor | Denendi | Menü açılınca el önce boş alana çıksın, bekleme 1,5 saniye olsun |
| H13 | Video kaydının süre sınırı yok | 8 Mbit/s hızla dakikada yaklaşık 60 MB bellekte birikiyor, uzun kayıt telefonu kapatabilir | Kodda | 60 saniye sınırı, geri sayım, telefonda daha düşük hız |

### Küçük

| No | Hata | Oyuncu ne yaşar? | Kanıt | Çözüm |
|---|---|---|---|---|
| H14 | "Seri!" yazısı bütün dillerde Türkçe | Meyve kes, İngilizce oynanırken üçüncü kesimde "Seri!" yazıyor. PR #7'de de duruyor | Denendi | Yazıyı `src/i18n/diller/` içine taşı |
| H15 | Kayıt düğmesi oyun alanını örtüyor | Küçük ekranda büyük kırmızı düğme alt ortada, elin durduğu yerde | Denendi | Oyun sırasında küçült ve köşeye al |
| H16 | Çentikli iPhone kenar payı çalışmıyor | Alt düğmeler için pay düşünülmüş ama `viewport-fit=cover` yok, pay hep sıfır | Kodda | Viewport etiketine ekle, üst çubuğa da pay ver |
| H17 | Skor geçmişi yok | Her oyunun yalnızca en yüksek skoru saklanıyor. Oynanan tarih ve önceki skorlar yok | Kodda | Bölüm 6, aşama 1 |

### Mutlaka eklenecek testler

1. Menü 667×375, 844×390 ve 390×844 ekranda en üste kaydırılabilir, her oyun düğmesi görünür.
2. Oyun ortasında döndürme: puan korunur.
3. Oyun ortasında kamera kopması: "yeniden aç" ekranı çıkar.
4. Ayaklar kaybolunca can azalmaz.
5. Sekiz dilde oyun içi yazılarda başka dilden sözcük kalmaz.
6. Saniyede 5 karede 45 saniyelik oyun 45 saniyede biter.

## 3. Bütün oyunlar için iyileştirmeler

1. **Yaş seçimi.** Girişte dört büyük resim: 2–4, 5–7, 8–11, 12–16. Doğum tarihi sorulmaz. Oyun listesi ve zorluk buna göre değişir.
2. **Kolay, orta, zor.** Son üç oyuna bakarak kendini ayarlasın. 2–4 yaşta kaybetmek ve süre baskısı olmasın.
3. **İlk 10 saniyede öğretme.** Yazı yerine hareketi gösteren çizilmiş el. Küçükler için sesli anlatım.
4. **Ortak duraklatma ekranı.** Devam, yeniden başla, oyunlar, ses, çıkış.
5. **Oyun kitaplığı.** 100 oyunda tek menü yetmez: yaş, konu, kişi sayısı ve "oturarak" süzgeçleri, arama ve son oynananlar.
6. **Günün oyunu.** Her gün üç kısa görev. Ceza veren gün serisi olmasın, çocuğu her gün gelmeye zorlamayalım.
7. **Mola hatırlatması.** 20 dakikada bir "Biraz dinlen, su iç".
8. **Erişilebilirlik.** Renkle verilen her bilgi şekille de verilsin, tek elle oynama ve oturarak oynama seçeneği olsun, sarsıntı ve parlama kapatılabilsin.
9. **Gerçek ayar.** Yıldız eşikleri kodda "gerçek oyuncularla ayarlanmadı" diye duruyor. Her yaş grubundan en az üç çocukla, ebeveyn yanında denensin.
10. **Yer açma uyarısı.** Mevcut beş vücut oyununda başlamadan önce: "Çevrende eşya var mı? Zemin kaygan mı?"

## 3a. Vitrindeki 25 oyun

Fuat'ın kararı (22 Aralık 2026): hedef 100 oyun, ama geliştirmede önce vitrindeki 25 oyun gelir. Önce bunlar kusursuz olur, kalan 75 oyun arkadan gelir.

Sitede ziyaret ölçülmüyor, yani neyin sevildiğini henüz bilmiyoruz. Bu ilk liste oyun türlerinin genel sevilirliğine ve yaş dağılımına göre bir öneridir. Çocuk denemelerinden sonra değişir.

| Grup | Oyunlar | Yapılacak iş |
|---|---|---|
| Mevcut 15 | 6 Balon patlat, 8 Meyve kes, 7 Yakala, 9 Köstebek, 2 Kaleci, 11 Hava tenisi, 10 Top sektir, 1 Ayakla top sektir, 3 Zıpla ve eğil, 5 Poz ver, 12 Bateri, 13 Piyano, 22 Ritim yağmuru, 15 Renk hafızası, 16 Taş kağıt makas | Telefonda ve çocuklarla dene, zorluk ve ilk 10 saniyeyi düzelt |
| Yeni, birinci 7 | 90 Köpük patlat, 27 Şekil yerleştir, 23 Sayı balonları, 61 Havada harf çiz, 68 Kayıp oyuncaklar, 83 Eşini bul, 78 Üçlü sıra | Yaz, aynı denemeden geçir |
| Yeni, ikinci 3 | 53 Röntgen merceği (deneme sürümü hazır), 84 Hava hokeyi, 91 Boyama kitabı | Yaz, aynı denemeden geçir |

- 24, 36, 72 ve 87 vitrin sonrasına kalır.
- Bir vitrin oyunu denemede sevilmezse yerine başka bir numara girer, vitrin 25 kalır.
- Vitrin bitmeden yeni oyun ailesine başlanmaz. İçerik, resim ve çeviri hazırlığı sürebilir.

## 4. Oyun kalıpları

Bir kalıp bir kez yazılır, dilleri ve testleri paylaşılır. Yeni oyun çoğunlukla içerik, resim ve ayar demektir.

| Kalıp | Ne yapılır? | Teknik temel | Durum |
|---|---|---|---|
| A Dokun ve seç | Doğru nesneye parmakla dokun | El takibi, `strikes()` | Temeli var |
| B Tut ve yerleştir | Çimdikle tut, taşı, bırak | El takibi. Çimdik algısı Tel ve boya oyununda var | Genelleştirilecek |
| C Çiz ve izle | Parmakla havada yol çiz | El takibi, çizgi karşılaştırma | Yeni |
| D Duruş ve işaret | El şekli ya da üst beden duruşu | El ya da beden takibi, Poz ver | Temeli var |
| E Sahnede bul | Sanal arka planda nesne ara | Kişi ayırma modeli ve sahne | Yeni, ölçülecek |
| F Hatırla ve sırala | Sırayı hatırla ya da diz | A ve B kalıpları | Temeli var |
| G Masa oyunu | Bilgisayara ya da arkadaşa karşı, sırayla | A ve B kalıpları, rakip zekâsı | Yeni |
| H Fizik alanı | Yerçekimi, denge, çarpışma | Küçük bir 2B fizik motoru | Yeni |
| I Ritim ve ses | Vuruş ve melodi | Mevcut ses motoru, PR #7 | Temeli var |
| J Yüz | Ağzını aç, kaşını kaldır, maske tak | Yüz noktaları modeli | Yeni, ölçülecek |

### Sanal arka plan (E kalıbı)

- MediaPipe, kişiyi arka plandan ayıran modeller sunuyor ([belge](https://developers.google.com/edge/mediapipe/solutions/vision/image_segmenter/index)). Bugün sitede bu model yok, yeni bir indirme gerekir.
- El takibiyle aynı anda çalışacağı için telefonu yavaşlatabilir. **Tek oyunda (68) ölçmeden diğerlerine başlamayalım.** Geçme ölçüsü: orta sınıf bir telefonda saniyede en az 20 kare.
- Yavaş cihazda yedek yol: kişi ayrılmaz, sahne tam ekran çizilir, oyuncunun yalnızca eli görünür. Oyun yine oynanır.
- Oyuncu sahnenin içinde sabit durur. Uzaktaki yere gitmek için el sağa ya da sola tutulur, **sahne kayar**. Böylece yer değiştirmek gerekmez.
- Oda görüntüsü hiçbir zaman kaydedilmez ve gönderilmez.

### İki kişi

- Bugün motor en çok 2 el ve 1 beden izliyor. Yan yana iki oyuncu için 4 el ve 2 beden gerekir.
- Kolaydan zora: **sırayla** oynanan (hemen yapılabilir), **ekranı ikiye bölen** (oyuncu başına bir el), **aynı anda iki beden** (ölçülecek).
- Küçük telefonda iki kişi yan yana sığmaz. Bu mod tablet, bilgisayar ve televizyonda önerilsin.
- İnternetten rakip, sohbet ve herkese açık skor tablosu yok. Çocuk güvenliği için bilinçli bir tercih.

## 5. 100 oyunun listesi

**Kişi:** 1 = tek, B = bilgisayara karşı, 2 = aynı cihazda iki kişi. **Aşama:** bölüm 8'deki yapım sırası.

### Hazır olanlar (1–22)

| No | Oyun | Durum | No | Oyun | Durum |
|---|---|---|---|---|---|
| 1 | Ayakla top sektir | Canlı | 12 | Bateri | Canlı |
| 2 | Kaleci | Canlı | 13 | Piyano | Canlı |
| 3 | Zıpla ve eğil | Canlı | 14 | Sihirli ses | Canlı |
| 4 | Yumruk ve tekme | Canlı | 15 | Renk hafızası | Canlı |
| 5 | Poz ver | Canlı | 16 | Taş kağıt makas | Canlı |
| 6 | Balon patlat | Canlı | 17 | Tel ve boya | Canlı |
| 7 | Yakala | Canlı | 18 | Saksafon | PR #7 |
| 8 | Meyve kes | Canlı | 19 | Trompet | PR #7 |
| 9 | Köstebek | Canlı | 20 | Hava gitarı | PR #7 |
| 10 | Top sektir | Canlı | 21 | Keman | PR #7 |
| 11 | Hava tenisi | Canlı | 22 | Ritim yağmuru | PR #7 |

### Matematik (23–34)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 23 | Sayı balonları | 5–8 | İşlemin cevabını taşıyan balonu patlat | A | 1, 2 | 1 |
| 24 | Kaç parmak? | 3–6 | Ekrandaki nesneleri say, o kadar parmak göster | D | 1 | 1 |
| 25 | Terazi | 7–11 | İki kefeyi eşitleyecek ağırlıkları seçip koy | B | 1 | 2 |
| 26 | Pizza kesirleri | 7–11 | Siparişteki kesir kadar dilimi tabağa taşı | B | 1 | 2 |
| 27 | Şekil yerleştir | 2–12 | Parçayı seçip aynı biçime bırak. 8 yaşından itibaren aynı çevreyle iki farklı alan yap. | B | 1, 2 | 1 |
| 28 | Küçük kasiyer | 7–10 | Doğru para üstünü madeni paralarla hazırla | B | 1 | 3 |
| 29 | Saati kur | 6–9 | Akrep ve yelkovanı tutup söylenen saate getir | B | 1 | 2 |
| 30 | Açı ustası | 10–14 | İki parmağınla istenen açıyı oluştur | D | 1, 2 | 4 |
| 31 | Koordinat hazinesi | 10–14 | Verilen noktayı ızgarada bulup hazineyi çıkar | A | 1 | 3 |
| 32 | Örüntü treni | 4–7 | Vagon dizisindeki eksik rengi ya da şekli tamamla | B | 1 | 2 |
| 33 | Çarpım düellosu | 7–11 | Doğru sonuca rakipten önce dokun | A | B, 2 | 3 |
| 34 | Grafik çizeri | 13–16 | Verilen fonksiyonun eğrisini havada çiz, benzerlik puanı al | C | 1 | 4 |

### Fizik (35–43)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 35 | Mancınık | 9–16 | Geri çek, açıyı ve gücü ayarla, sanal hedefi vur | H | 1, B, 2 | 3 |
| 36 | Devre kur | 9–14 | Pil, kablo ve lambayı bağla, ampul yansın | B | 1 | 1 |
| 37 | Kaldıraç | 8–13 | Yükü ve desteği taşı, tahtayı dengede tut | H | 1 | 4 |
| 38 | Işık ve ayna | 9–15 | Aynaları döndür, ışığı kristale ulaştır | B | 1 | 3 |
| 39 | Yörünge | 11–16 | Uyduyu doğru hızla fırlat, gezegenin çevresinde kalsın | H | 1 | 4 |
| 40 | Köprü mühendisi | 9–16 | Parçaları yerleştir, araç geçerken köprü yıkılmasın | H | 1 | 4 |
| 41 | Dişli çarklar | 7–12 | Dişlileri diz, son çark istenen yöne dönsün | B | 1 | 3 |
| 42 | Mıknatıs labirenti | 6–11 | Elindeki mıknatısla bilyeyi çıkışa götür | H | 1 | 4 |
| 43 | Yüzer mi, batar mı? | 4–8 | Tahmin et, nesneyi suya bırak, sonucu gör | B | 1 | 2 |

### Kimya (44–51)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 44 | Atom kur | 11–16 | Proton, nötron ve elektronları doğru yere koy | B | 1 | 3 |
| 45 | Molekül fabrikası | 11–16 | Atomları birleştir: su, karbondioksit, metan | B | 1 | 2 |
| 46 | Element avı | 11–16 | Adı söylenen elementi tabloda bul | A | 1, B, 2 | 4 |
| 47 | Denklemi dengele | 13–16 | İki taraftaki atom sayısı eşit olana dek molekül ekle | B | 1 | 4 |
| 48 | pH renkleri | 10–15 | Sanal sıvıları asitten baza doğru sırala | B | 1 | 3 |
| 49 | Katı, sıvı, gaz | 8–12 | Isıyı elinle ayarla, taneciklerin değişimini izle | H | 1 | 4 |
| 50 | Karışımı ayır | 9–13 | Mıknatıs, süzgeç ya da buharlaştırmadan doğrusunu seç | B | 1 | 3 |
| 51 | Mikrop avı | 4–10 | Mercekle sanal elindeki komik mikropları bul, köpükle yıka | D | 1 | 4 |

Kimya oyunlarında evde denenebilecek tarif, miktar ya da tehlikeli tepkime anlatılmaz.

### Doğa, insan ve dünya (52–60)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 52 | İçimde ne var? | 5–11 | Merceği gövdende gezdir, atan kalbi, nefes alan akciğeri ve guruldayan mideyi bul | D | 1, 2 | 2 |
| 53 | Röntgen merceği | 4–12 | İki elinle mercek aç, elinin ve kolunun sevimli kemiklerini gör, söylenen kemiği bul | D | 1, 2 | 3 |
| 54 | Hayvanı evine götür | 2–6 | Hayvanı tut, yuvasına bırak | B | 1 | 2 |
| 55 | Besin zinciri | 8–12 | Canlıları kim kimi yer sırasına diz | F | 1 | 3 |
| 56 | Geri dönüşüm | 4–9 | Atığı doğru kutuya at. Ülkeye göre kutu renkleri değişir | B | 1, 2 | 2 |
| 57 | Güneş sistemi | 6–12 | Gezegenleri yörüngelerine sırayla yerleştir | B | 1 | 3 |
| 58 | Haritada bul | 9–16 | Söylenen ülkeye ya da şehre dokun | A | 1, B, 2 | 3 |
| 59 | Tohumdan çiçeğe | 3–7 | Büyüme resimlerini sıraya diz | F | 1 | 3 |
| 60 | Hava nasıl? | 3–6 | Yağmura, kara ya da güneşe göre kendine sanal kıyafet giydir | B | 1 | 3 |

### Dil ve harfler (61–67)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 61 | Havada harf çiz | 4–8 | Yolu izleyerek harfi parmağınla çiz | C | 1 | 1 |
| 62 | Kelime kur | 6–11 | Harfleri tutup resmin adını oluştur | B | 1 | 2 |
| 63 | İlk ses | 4–7 | Söylenen sesle başlayan resme dokun | A | 1 | 3 |
| 64 | Sözcük eşleri | 7–16 | Yabancı dildeki sözcüğü resmiyle ya da çevirisiyle eşle | A | 1, B, 2 | 3 |
| 65 | Hece Vagonu | 6–10 | Avuç merkezini iki veya üç alandan birinde beklet. Yaklaşan heceleri sırayla topla. | F | 1, 2 | 4 |
| 66 | Hikâye sırala | 4–8 | Üç ile beş resmi olay sırasına koy | F | 1 | 4 |
| 67 | Yazım avcısı | 8–13 | Cümledeki yanlış yazılmış sözcüğü yakala | A | 1 | 4 |

Bu bölümün içeriği her dil için ayrı hazırlanır, çeviri yetmez.

### Sanal arka plan ve nesne bulma (68–77)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 68 | Kayıp oyuncaklar | 3–7 | Sanal çocuk odasında gösterilen oyuncağı bul | E | 1 | 1 |
| 69 | Su altı hazinesi | 5–10 | Balıkların arasında deniz kabuğu ve sandık ara | E | 1 | 2 |
| 70 | Dedektif odası | 9–16 | İpuçlarını topla, kilitli çekmecenin şifresini çöz | E | 1, 2 | 3 |
| 71 | Gölgenin eşi | 3–6 | Nesneyi kendi gölgesinin üstüne bırak | B | 1 | 2 |
| 72 | Farkı bul | 6–14 | İki sahne arasındaki farklara dokun | E | 1, 2 | 2 |
| 73 | Uzay istasyonu | 8–13 | Sanal sahnede eksik modülü bul. Yükü çekim noktasına bağla ve hedef hizasında bırak. | E + H | 1, 2 | 4 |
| 74 | Dinozor kazısı | 5–10 | Elinle toprağı süpür, fosili ortaya çıkar | C | 1 | 3 |
| 75 | Sihirli fener | 5–11 | Karanlık sahnede elin fener olur, saklananları bul | E | 1 | 3 |
| 76 | Zaman yolcusu | 8–14 | O çağa ait olmayan nesneyi yakala | E | 1 | 4 |
| 77 | Hayvan gözü | 5–12 | Mercekten bir köpeğin ya da arının renkleri nasıl ayırt ettiğini gör, hangi hayvan olduğunu bil | A | 1, B, 2 | 4 |

### Bilgisayara karşı ve iki kişilik (78–89)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 78 | Üçlü sıra | 5–12 | Üç işaretini yan yana getir | G | B, 2 | 1 |
| 79 | Labirent Mimarı | 8–16 | Sırayla bir yol karosunu çevir. Kendi fenerine kesintisiz rota kur. | G | 1, B, 2 | 2 |
| 80 | Dama | 8–16 | Taşı çimdikle tut ve oyna | G | B, 2 | 4 |
| 81 | Satranç | 7–16 | Beş güç seviyesi, taş hareketlerini gösteren yardım | G | B, 2 | 4 |
| 82 | Nokta ve kutu | 7–14 | Çizgi çek, kutuyu kapatan puanı alır | G | B, 2 | 3 |
| 83 | Eşini bul | 4–12 | Kapalı kartların eşlerini hatırla | F | 1, B, 2 | 1 |
| 84 | Hava hokeyi | 6–16 | Elinle diski karşı kaleye yolla | H | B, 2 | 2 |
| 85 | Pusula Kaptanı | 7–16 | İbre doğru yönü gösterince onay alanına gir. Gemiyi üç şamandıradan geçir. | A | 1, B, 2 | 2 |
| 86 | Bilgi düellosu | 8–16 | Doğru cevaba rakipten önce dokun | A | B, 2 | 3 |
| 87 | Işık Pası | 4–10 | İki sanal denizaltı arasında ışık halkası aktar. Her oyuncu yalnız kendi panelinden yön seçer. | A | 1, B, 2 | 1 |
| 88 | Ayna dansı | 5–12 | Biri kol duruşu yapar, öteki aynısını tekrarlar | D | B, 2 | 4 |
| 89 | Robot Deposu | 7–14 | Sipariş simgesine göre ürünü raftan seç ve doğru teslim alanına bırak. | B + G | 1, B, 2 | 4 |

### Küçükler, sanat ve sakin oyunlar (90–100)

| No | Oyun | Yaş | Nasıl oynanır? | Kalıp | Kişi | Aşama |
|---|---|---|---|---|---|---|
| 90 | Köpük patlat | 2–4 | Köpüklere dokun. Kaybetmek, süre ve puan yok | A | 1 | 1 |
| 91 | Boyama kitabı | 3–8 | Renk seç, büyük alanları parmağınla doldur | C | 1 | 2 |
| 92 | Maske atölyesi | 3–9 | Kendine sanal kulak, burun ve şapka tasarla | J | 1 | 3 |
| 93 | Dinozor kafası | 4–12 | Başın dinozor ya da hayvan kafatasına dönüşür, ağzını açınca o da açar. Kime ait olduğunu bil | J | 1, 2 | 4 |
| 94 | Oyuncak Tamircisi | 3–8 | Uçmak veya yüzmek için uygun parçayı seç. Oyuncağı birleştir ve sanal sahnede dene. | B | 1, 2 | 4 |
| 95 | Gölge kuklası | 4–10 | Elinle kuş, köpek ve tavşan gölgesi yap | D | 1 | 2 |
| 96 | Heykel ol | 4–12 | Müzikle kollarını oynat, müzik durunca kıpırdama | D | 1, 2 | 3 |
| 97 | Nefes balonu | 4–16 | Balon büyürken nefes al, küçülürken ver | C | 1 | 4 |
| 98 | Orkestra şefi | 7–14 | Elinle tempoyu ve çalgıların gücünü yönet | I | 1 | 4 |
| 99 | Ritmi tekrarla | 5–12 | Duyduğun vuruşları aynı sırayla çal | I | 1, B, 2 | 2 |
| 100 | Robotun yolu | 6–13 | Yön komutlarını diz. İkinci turda işaretli yol değişince bir komutu düzelt. | B + F | 1, 2 | 2 |

### Oyun seçimi ve uyarlama kararları

Bu öneride numaralar PR #8'e aittir. PR #9'un bağımsız sıra numaraları uygulamada kullanılmaz. [Poki incelemesindeki](https://poki.com/en/popular) temel etkileşimler yukarıdaki satırlara işlendi. Kaynak isimleri yalnız inceleme içindir. Huppio'nun sahneleri, karakterleri, sesleri ve bölümleri özgün hazırlanır.

| Ortak no | Önceki satır → öneri | Kaynak | Karar ve ikinci oyuncu |
|---|---|---|---|
| 27 | Şekil yerleştir korunuyor | [Blocky Blast Puzzle](https://poki.com/en/g/blocky-blast-puzzle) | Temel eşleme korunur. İleri turda 1×5 ve 2×4 dikdörtgenleri karşılaştır. İki çocuk birer çözüm kurar. |
| 65 | Uzay gemisi → Hece Vagonu | [Subway Surfers](https://poki.com/en/g/subway-surfers) | Harf tahmini yerine sesleri birleştir. KA ve LEM ile başla. Arkadaş ikinci heceyi seçer. Her dil için ayrı sözcük havuzu gerekir. |
| 73 | Uzay istasyonu korunuyor | [Stickman Hook](https://poki.com/en/g/stickman-hook) | Onarım hedefi korunur. Bir oyuncu bağlantıyı açar, diğeri yükü bırakır. Öngörü çizgisi ve geri alma bulunur. |
| 79 | Dörtlü sıra → Labirent Mimarı | [Chess Pro](https://poki.com/en/g/chess-pro) | 78 ile benzer hizalama hedefini kaldır. Rakip iki hamle sonrasını hesaplayabilir. Çıkmazda son hamleyi geri al. |
| 85 | Refleks düellosu → Pusula Kaptanı | [Drift Boss](https://poki.com/en/g/drift-boss) | Tepki yarışı yerine tek seçimle yön bul. Arkadaş rota çizer, bilgisayar aynı rotayı oynar. İbre hızı ayarlanır. |
| 87 | Balon yarışı → Işık Pası | [Tag](https://poki.com/en/g/tag) | 6 ve 23 ile çakışan balon temasını değiştir. Her aktarımda roller değişir. 4 yaşta süre ve rakip yok, yetişkin eşlik eder. |
| 89 | Gizli filo → Robot Deposu | [Monkey Mart](https://poki.com/en/g/monkey-mart) | 31 ile ortak koordinat alıştırmasını stok bulmacasına dönüştür. Biri raf doldurur, diğeri sipariş hazırlar. Üç siparişte stok hatası sayılır. |
| 94 | Meyve kapan → Oyuncak Tamircisi | [Vortella’s Dress Up](https://poki.com/en/g/vortellas-dress-up) | Ağız takibi yerine katmanlı tasarım. Küçük çocuk iki şekilden seçer, yetişkin örnek gösterir. İleri turda rol değişir. |
| 100 | Robotun yolu korunuyor | [Level Devil](https://poki.com/en/g/level-devil) | İlk rota korunur. İkinci oyuncu değişen hücreyi belirler. Kural değişimi önceden gösterilir, ani korkutma ve hak kaybı yok. |

Her görev yerinde ve küçük bir el alanında bitirilebilmeli. Kamerasız eşdeğerler seçim için dokunma veya Enter, taşıma için önce nesneye sonra hedefe dokunma, sıralama için ok tuşlarıdır. El kaybolursa süre ve hareket durur. Tek kişi seçeneğinde yardımcı örnek gösterir, yarış modunda bilgisayar yalnız açık durumu kullanır. Ekran darsa iki kişi sırayla oynar. Kamera iki farklı eli otomatik olarak iki kişi saymaz.

**27 için aşama sınırı:** İlk aşamada yalnız şekil eşleme çıkar. Çevre karşılaştırması sonraki ders paketinde açılır ve ayrı oyun sayılmaz. Her iki örnekte de çevre 12 birimdir, alanlar 5 ve 8 birimkaredir.

**Yaş uygunluğu:** 24'te el işaretine alternatif sayılabilir taşlar, 61'de önce düz yol sonra harf, 68'de kamera yerine çizili oda, 90'da bitişi çocuğun belirlediği serbest oyun sunulur. 96 oturarak tek el işaretiyle oynanabilir. 97 yalnız görsel ritim izleme sunar, soluk tutma veya nefesi ölçme görevi verilmez.

### Dört yaş görünümü ve oyun kitaplığı

| Yaş | Ana sayfada ilk görünüm | Oyun seçimi ve geri bildirim |
|---|---|---|
| 2–4 | Yetişkin eşliğinde iki büyük resim, 27 ve 90. Okuma ve kamera gerektirmez. | Bir eylemi sesli örnekle. Süre, sıralama, kayıp ve otomatik sonraki tur yok. |
| 5–7 | Dört resim. Say, çiz, bul ve sırala. | İki seçenekli örnek. İpuçları tekrar dinlenebilir. Dokunma ve el işareti eşdeğer. |
| 8–11 | Son oyun, ders ve birlikte oyna satırları. | Önce bir örnek, sonra bağımsız deneme. Yanıt gerekçesi ve kişisel ilerleme. |
| 12–16 | Arama, strateji ve deney kartları. | Zorluk, kontrol yöntemi ve rakip seçimi. Yalnız aynı kural sürümündeki kendi skorlarını karşılaştır. |

**Akış:** Misafir oyna → yaş görünümünü seç veya geç → kart → kontrol seçimi → örnek → oyun. Filtreler yaş, ders, oturarak, kamerasız, bilgisayar ve iki kişi. Boş sonuçta tek dokunuşla filtreleri temizle. Geri dönüşte son seçilen kart ve kaydırma konumu korunur. İlk ekran için üyelik ve kamera izni gerekmez.

**Menü kabul ölçütleri**

- H1: 844×390 yatayda başlık ve ilk dört oyun üstten erişilebilir olmalı. İlk ve son kart klavyeyle seçilebilmeli. Kaydırma alanı güvenli ekran kenarlarını hesaba katar.
- H6: Çocuk modunda sosyal ağ bağlantılarını gösterme. Sonuçta önce “Tekrar oyna” ve “Bitir”. Kayıt ve paylaşım yetişkin alanından ayrı ayrı yönetilir.
- H12: Menü açılırken hedef üzerinde duran el seçim başlatmaz. Elin çıkıp geri girmesi gerekir. Seçim halkası 1,5 saniyede dolar, hedef dışına çıkınca sıfırlanır.
- H15: Kayıt denetimi oyun alanı dışında, güvenli köşede ve erişilebilir boyutta kalır. 320 piksel genişlikte ve yatay telefonda hedeflerin üstüne binmez.
- Müzik sürümü seçimi: Başlık, kısa örnek ve seçili durumu tek kartta. Dokunma ve klavye aynı tercihi yapar. Geri dönüldüğünde son tercih korunur. Uzun Almanca metinde başlatma düğmesi erişilebilir kalır.

### 78 oyun için görsel sistem ve ilk on kapak

Kare kapak 640×640, yatay kapak 720×480 WebP. Her dosya en fazla 60 KB. Kare ve yatay kadraj ayrı kontrol edilir. Sol alt başlık alanı sakin, ana nesne ortada ve eller kesilmemiş olmalı. Metin resme gömülmez. 120 pikselden dar kartlarda küçük pencere gösterilmez. Hareketi azalt ayarında ilk kare sabit kalır.

Matematikte turkuaz sayma taşları, fizikte lacivert deney masası, kimyada mor tanecik modelleri, doğada yeşil keşif sahnesi, dilde mercan harf blokları, sanal aramada mavi derinlik katmanları, ikili oyunlarda karşılıklı iki simge, küçüklerde sade sıcak fon kullanılır. Her grubun ayrımı şekille de yapılır. Başarı ekranında eşit büyüklükte tekrar ve çıkış seçenekleri yer alır.

| No | Kapak odağı | Hareketli tanıtım |
|---|---|---|
| 23 | İki yıldızlı balon ve iki taş | Taşlar doğru balona akar |
| 24 | Açık el ve üç küp | Parmaklar birer birer aydınlanır |
| 27 | Turkuaz daire ve geniş oyuk | Daire yavaşça yuvasına oturur |
| 36 | Simgesel devre panosu ve lamba | Bağlantı tamamlanınca lamba yanar |
| 61 | İz noktaları ve parmak | Çizgi soldan sağa ilerler |
| 68 | Çizili oda ve oyuncak ördek | Ördek perdenin ardından belirir |
| 78 | İki simgeli oyun tahtası | Üçüncü taş yerleşir |
| 83 | İki eş deniz kabuğu | Bir çift sırayla açılır |
| 87 | İki denizaltı arasında parlak halka | Işık iki araç arasında el değiştirir |
| 90 | Pastel köpükler ve gülümseyen robot | Tek kabarcık sessizce kaybolur |

### Yeni oyunlar için güvenlik kuralları

- Ayaklar yerinden kalkmaz. Oyun oturarak da oynanabilir.
- Hedefler ekranın kenarına değil, omuz genişliğinde rahat uzanma alanına konur.
- Hızlı kafa çevirme, geriye eğilme ve gözleri kapatma istenmez.
- Evden eşya getirme görevi yoktur. Bulunacak her nesne sanaldır.
- 2–4 yaş oyunları "Bir büyüğünle oyna" yazısıyla açılır.
- Yüz oyunları yalnızca ağız ve kaş hareketini ölçer. Duygu tahmini, yüz tanıma ve kimlik eşleme yapılmaz, yüz noktaları saklanmaz.

### Sihirli mercek ailesi: 51, 52, 53, 77, 93

Fuat'ın önerisi (22 Aralık 2026): çocuğun kendi görüntüsünde güldüren ve bilgi veren oyunlar. Örnek olarak kafanın içini gösteren bir röntgen merceği videosu gönderdi. Yalnızca fikir alınır, çizim ve ekran düzeni özgün yapılır.

- **Ortak düzen:** İki el bir pencere açar. Pencerenin içinde başka bir dünya görünür, dışında normal kamera. Eller uzaklaşınca pencere büyür. Tek elle ya da dokunarak da oynanır.
- **Güldüren an, sonra tek bilgi:** Kemikler gıdıklanınca güler, mide guruldar. Her bulguda bir kısa cümle. Örnek: "Elinde 27 kemik var."
- **Korkutmaz:** Beyaz ışıklı gerçekçi kafatası yerine yuvarlak hatlı, gülümseyen çizim. Küçük yaşta kafatası hiç gösterilmez, yalnızca el ve kol.
- **Gerçek röntgen değildir:** Ekranda "Bu bir çizim, gerçek içini göstermez" yazar. Sağlık yorumu yapılmaz.
- **Teknik sıra:** 53 önce yalnızca elle başlar, çünkü el noktaları motorda var. Gövde için beden takibi de var. 77 yalnızca renk değişimi ister. 93 yüz modeli gerektirir, en sona kalır.
- 51, 52, 53, 77 ve 93'ün önceki fikirleri bunlarla değişti, toplam 100 kaldı. İskelet yapbozu 53'ün ikinci bölümü olabilir.
- **Fuat onayladı (22 Aralık 2026):** 53 vitrindeki 25'e girdi, 72 Farkı bul vitrin sonrasına kaldı.

## 6. Misafir oyun, üyelik ve skor geçmişi

### Aşama 1: Cihazda geçmiş, kayıt yok

- Herkes doğrudan oynar. Kayıt hiçbir oyunun önüne çıkmaz.
- Cihazda saklanan: oyun, tarih, skor, süre, zorluk, yıldız. Son 500 oyun yeterli.
- **Oyunlarım** sayfası: son oynananlar, her oyunun en iyi skoru, son 10 skorun çizgisi, konuya göre süre.
- Aynı cihazda en çok 6 takma adlı profil, resimle seçilir.
- Bugünkü `rekor-...` kayıtları bu sayfaya taşınır, kimse rekorunu kaybetmez.
- "Bu cihazdaki geçmişi sil" düğmesi bulunur. Tarayıcı verisi silinirse geçmişin de gideceği açıkça yazılır.

### Aşama 2: İsteğe bağlı aile hesabı

| Konu | Öneri |
|---|---|
| Hesabı kim açar? | Ebeveyn ya da 16 yaşını doldurmuş kişi |
| Giriş | E-postaya gelen tek kullanımlık bağlantı ya da cihaz anahtarı (passkey). Şifre saklamayız |
| Çocuk profili | Takma ad, hazır resim, yaş grubu. Gerçek ad, fotoğraf, okul ve doğum tarihi yok |
| Ne kazandırır? | Geçmiş telefon, tablet ve bilgisayarda aynı görünür |
| Misafirden geçiş | "Bu cihazdaki skorları hesabıma ekle" sorusu |
| Haklar | Hesabı ve bütün skorları uygulama içinden sil, verileri indir |
| Kullanılmayan hesap | 24 ay sonra haber verilip silinir |
| Asla sunucuya gitmeyen | Kamera görüntüsü, el, beden ve yüz noktaları, ses, çekilen video |

**Yaş sınırı.** GDPR 8. madde rızaya dayanan çevrimiçi hizmetlerde 16 yaşı esas alır, ülkeler 13'e kadar indirebilir ([özet](https://gdprlocal.com/digital-age-of-consent-under-the-gdpr/)). Almanya 16'da kaldı ([ülke tablosu](https://fra.europa.eu/en/publication/2017/mapping-minimum-age-requirements-concerning-rights-child-eu/consent-use-data-children)). Hesabı baştan ebeveyne açtırmak her ülkede en sade yoldur. Türkiye'nin kuralları ayrıdır. **Aşama 2 yayına girmeden gizlilik metnini ve onay akışını bir avukat incelemeli.**

### Veri yapısı

| Tablo | Alanlar |
|---|---|
| `aile` | kimlik, e-posta, oluşturma tarihi, son giriş |
| `profil` | kimlik, aile, takma ad, resim no, yaş grubu |
| `oyun_kaydi` | cihazda üretilen kimlik, profil, oyun no, skor, süre, zorluk, tarih |

- Kayıt kimliği cihazda üretilir. Böylece internet kesilip aynı kayıt iki kez gönderilirse geçmişte bir kez görünür.
- Site zaten Cloudflare'da olduğu için uygun yer Cloudflare D1 veritabanıdır. Ücretsiz planda günde 5 milyon satır okuma ve 100.000 satır yazma var ([fiyatlar](https://developers.cloudflare.com/d1/platform/pricing/)). 1 Eylül 2026'dan beri sınır aşılınca sorgular hata veriyor ([duyuru](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/)). Bu yüzden skor her zaman önce cihaza yazılır, sunucuya sonra toplu gönderilir.
- Gizlilik ve çerez sayfaları aynı değişiklikte sekiz dilde güncellenir. Bugünkü sayfalar hesap olmadığını varsayar.

## 7. iOS, Android ve diğer cihazlar

### Tarayıcı sürümü

| Cihaz | Hedef | Özel dikkat |
|---|---|---|
| iPhone | Safari, son üç iOS sürümü | Ekranı açık tutma Safari'de 16.4'ten, ana ekrana eklenen sitede 18.4'ten beri çalışıyor ([kaynak](https://progressier.com/pwa-capabilities/screen-wake-lock)). Çentik payı ve aramadan sonra ses denenecek |
| iPad | Safari, dik ve yatay | İki kişilik oyunlar için en uygun taşınabilir ekran |
| Android telefon | Chrome, orta ve düşük donanım | Kare hızı, ısınma ve bellek |
| Android tablet ve Chromebook | Chrome | Okullarda yaygın. Dik ekran ve yatay kamera bir arada olabilir |
| Bilgisayar | Chrome, Edge, Firefox, Safari | Fare ve klavye yedeği |
| Televizyon | Kameralı bilgisayar HDMI ile | Çoğu televizyon tarayıcısı kamera açamaz |
| Kamerasız cihaz | Dokunma ve fare modu | A, B, C, F, G ve H kalıplarının çoğu kamerasız oynanabilir |

**Her yeni oyunun geçmesi gereken ölçüler**

- 320 piksel genişlikten televizyona kadar taşma yok, dik ve yatay oynanıyor.
- Orta sınıf telefonda saniyede en az 20 kare, 10 dakika sonunda da.
- İlk açılışta model indirmesi gösteriliyor. Bugün el takibi için yaklaşık 19 MB (sıkıştırılmamış) dosya gerekiyor.
- İkinci açılışta internet yavaşken de başlıyor. Bunun için takip dosyaları kalıcı önbelleğe alınmalı.
- Sekiz dilin hepsinde yazılar sığıyor.

### Mağaza uygulaması

- Apple, yalnızca paketlenmiş bir web sitesi olan uygulamaları kabul etmiyor ([kural 4.2](https://developer.apple.com/app-store/review/guidelines/)). Çevrimdışı oyun, bildirimsiz günlük görev ve cihazda geçmiş gibi gerçek uygulama özellikleri gerekir.
- Apple'ın çocuk kategorisinde dışarı bağlantılar ve satın alma ebeveyn kapısının arkasında olmalı, üçüncü taraf reklam ve ölçüm kural olarak bulunmamalı (kural 1.3).
- Hesap açılabiliyorsa uygulamanın içinden silinebilmeli, hesap gerektirmeyen bölüm girişsiz kullanılmalı (kural 5.1.1). Bölüm 6 buna göre tasarlandı.
- Google Play, çocuklara yönelik uygulamalarda aile kurallarını zorunlu tutuyor ve kamera ile mikrofon verisini hassas bilgi sayıyor ([kural](https://support.google.com/googleplay/android-developer/answer/9893335)).
- Tek kod tabanı kalsın: aynı oyunlar bir uygulama kabuğunda (örneğin Capacitor) çalışsın. Önce tek oyunla iki telefonda kamera ve hız denensin.

## 8. Yapım sırası

**Öncelik bölüm 3a'dadır.** Aşağıdaki aşamalar 100 oyunun genel sırasını gösterir. Çakışırsa vitrin önce gelir.

| Aşama | İçerik | Bitince toplam oyun |
|---|---|---|
| 0 | H1–H6, sonra H7–H17. Testler. Gerçek telefon denemesi. PR #7 | 22 |
| 1 | A, B, C, D, E, F ve G kalıplarının ilk sürümü, cihazda geçmiş, yaş seçimi. Oyunlar: 23, 24, 27, 36, 61, 68, 78, 83, 87, 90 | 32 |
| 2 | H kalıbı, oyun kitaplığı, dokunma modu. 20 oyun | 52 |
| 3 | J kalıbı, aile hesabı (avukat onayından sonra). 24 oyun | 76 |
| 4 | Aynı anda iki beden, mağaza denemesi. 24 oyun | 100 |

Aşama 1'deki on oyun bilerek seçildi: matematik, fizik, dil, sanal arka plan, bilgisayara karşı, iki kişi ve 2 yaş grubunu bir arada dener. Hangi kalıbın sevildiğini burada görüp sonraki 68 oyunu ona göre değiştirebiliriz.

**Aşama atlama kuralı:** bir önceki aşamanın oyunları gerçek bir iPhone'da, gerçek bir Android telefonda ve en az üç çocukla denenmeden sonrakine geçilmez.

### Bir oyun ne zaman biter?

1. Kural testi var: iyi oynayan puan alıyor, bekleyen haksız yere kaybetmiyor.
2. Sekiz dilde metni, kapağı, simgesi ve hareketli kartı var.
3. Dik, yatay, küçük ekran ve döndürme denendi.
4. Kamera koparsa, el çıkarsa ve sekme değişirse doğru davranıyor.
5. Ders içeriği varsa cevapları ikinci bir kişi kontrol etti.
6. Skoru geçmişe doğru yazılıyor.
7. Fuat deneme bağlantısında oynadı ve onayladı.

## 9. Kim ne yapar?

| İş | Claude | ChatGPT | Fuat |
|---|---|---|---|
| H1–H17 | Düzeltir, test yazar | H1, H6, H12 ve H15 için ekran tasarımı önerir | Telefonda dener |
| Oyun kalıpları | Motoru ve kuralları yazar | Oynanışı ve yaş uygunluğunu inceler | İlk on oyunu oynar |
| Oyun listesi | Teknik zorluğu işaretler | Zayıf fikirleri eler, yerine yenisini önerir | Son seçimi yapar |
| Görseller | Boyut ve biçimi verir | Kapak, simge, sahne ve karakter | Tarzı onaylar |
| Ders içeriği | Birinci kontrol | İkinci kontrol | Bir öğretmene gösterir |
| Üyelik | Veritabanı, giriş, silme | Ekranlar ve sade metinler | Avukatla görüşür |

**Tasarım incelemesi:** Dokuz uyarlama, yaş görünümleri ve ilk on kapak tarifi bölüm 5 içinde değerlendirmeye sunuldu. Bu belge plandır. Fuat onaylamadan kod yazılmaz, canlı site değişmez.
