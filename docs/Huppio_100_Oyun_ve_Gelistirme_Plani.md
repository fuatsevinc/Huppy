# Huppio — Kumanda sensin!

## 100 oyun için ürün ve geliştirme planı

**22 Aralık 2026 · Sürüm 1.0 · Yaş aralığı 2–16 · Karar ve uygulama taslağı**

**Hedef** Çocuk bir oyun seçsin, isterse kamerayı hiç açmadan oturduğu yerden oynasın. Oyun sonunda kendi ilerlemesini görebilsin. Ebeveyn, hesap açmayı ve cihazlar arasında veri taşımayı sonradan seçebilsin.

[01 Durum ve öncelikler](#durum) · [02 Hata kaydı](#hata) · [03 Çocuk deneyimi](#cocuk) · [04 Tam katalog](#katalog) · [05 Örnek oyunlar](#ornek) · [06 Hesap ve skor](#hesap) · [07 Poki uyarlamaları](#poki) · [08 Cihazlar](#cihaz) · [09 Teslim planı](#teslim) · [10 Kaynaklar](#kaynak)

<a id="durum"></a>
## 01 · Yönetici özeti

| Karar alanı | Önerilen yön |
|---|---|
| Katalog | 17 canlı oyun + 5 deneme oyunu + 78 yeni fikir = 100 ayrı oyun. Dil, görünüm, seviye ve zorluk değişimi yeni oyun sayılmaz. |
| İlk öncelik | Kamera ve hareket algılama hatalarını ayır, oturarak oynama ve dokunma alternatiflerini kur, ebeveyn kontrollerini tamamla. |
| İlk yeni sürüm | 8 farklı oyunu pilot olarak dene. Bunlar geçerse katalog 30'a ulaşır. |
| Oyuncu | Büyük bir **Misafir oyna** düğmesi. Kayıt, reklam izleme, telefon numarası veya kamera izni başlangıç şartı olmasın. |
| İki kişi | İlk sürümde aynı cihazda sıra ile veya iki ayrı kontrol alanında. Çevrimiçi yabancı eşleştirme ve sohbet kapsam dışında. |
| Cihaz | Önce tarayıcıda çalışan tek kod tabanı. iOS, Android, tablet, bilgisayar ve televizyon için özelliklere göre farklı kontrol yolları. |
| Ölçüt | Bir çocuğun rahatça oyuna girebilmesi, yönergeyi anlaması, hatadan sonra tekrar deneyebilmesi ve kolayca çıkabilmesi. |

**Önerilen ana menü:** Oyna · Öğren · Birlikte · Geçmişim · Ebeveyn alanı. İlk ekranda “Kamerasız”, “Oturarak”, “İki kişi” ve yaş filtresi yer alsın. Yaş seçimi isteğe bağlı, varsayılan deneyim çocuklara uygun olsun.

**Sınır** Bu belge var olan sürümlerin kayıtlarına, seçili kod dosyalarına ve ürün tasarımına dayanır. Tam kod denetimi, fiziksel cihaz sertifikası, pedagojik değerlendirme veya hukuk görüşü değildir. Aşağıdaki eşikler ürün hedefidir. 78 yeni oyun henüz uygulanmadı.

<a id="hata"></a>
## 02 · Hata, eksik ve risk kaydı

[Ortak günlük](https://github.com/fuatsevinc/Huppy/blob/koordinasyon/ILETISIM.md) · [Canlı sürüm PR 6](https://github.com/fuatsevinc/Huppy/pull/6) · [Müzik sürümü PR 7](https://github.com/fuatsevinc/Huppy/pull/7) · [Başarısız test kaydı](https://github.com/fuatsevinc/Huppy/actions/runs/51051110471/job/157623168609)

**P0** ilgili özelliğin yayını öncesinde çözülmeli. **P1** ilk geliştirme turuna alınmalı. **P2** görsel ve kullanım iyileştirmesi. Bir riskin listelenmesi, o sorunun her cihazda yaşandığı anlamına gelmez.

**Güncel doğrulama:** 22 Aralık kontrolünde Türkçe ana sayfalarda 17 ve 22 benzersiz oyun bağlantısı sayıldı. PR 7'nin incelenen `66be8b4` sürümünde [son GitHub kontrolü](https://github.com/fuatsevinc/Huppy/actions/runs/51053784386) başarıyla tamamlandı. Önceki başarısız çalıştırma tarihsel kayıttır. Tek başarılı koşu, aralıklı zaman aşımının kalıcı olarak giderildiğini göstermez.

### 2.1 Gözlenen veya ekipçe bildirilen bulgular

| No | Öncelik ve durum | Bulgu ve kanıt | Düzeltme ve kapanış koşulu |
|---|---|---|---|
| H01 | P0 · tekrar kontrol | PR 7'nin önceki GitHub çalıştırmasında “vücut oyunları başlar ve çizilir” 40 saniyede zaman aşımına uğradı. PR 6 için benzer test tekrarında başarı kaydı var. Eşzamanlı yük olası açıklama. | Temiz tarayıcıda önce tek tek, sonra iki paralel oturumla çalıştır. Kamera başlangıcı, model yükleme, ilk poz ve ilk çizim sürelerini ayır. Aynı sürümde 10 ardışık geçiş ve gerçek cihaz raporu iste. Salt süreyi uzatarak kapatma. |
| H02 | P0 · süreç | Ortak günlükte PR 6 birleştirilirken otomatik kontrolün henüz geçmediği kaydedildi. Sonradan tekrarlanmış. | Canlı dal için zorunlu derleme, tarayıcı testi ve açık yayın kararı. Başarısız ya da devam eden kontrol varken birleştirme engellensin. |
| H03 | P1 · açık | Claude, yarı kapanan parmakların müzik oyunlarında sık kaçtığını bildirdi. | İki saniyelik açık/kapalı el örneği, kişiye göre eşik, basma ve bırakma için ayrı sınırlar. Düşük güvende notayı uzatma. Her çalgıda 20 basış ve 20 bekleme örneğiyle kaçan ve yanlış notaları ayrı raporla. |
| H04 | P1 · geri bildirim | Telefonda küçük hareketli pencere kapağın bir kısmını örtüyor. Daha önce bazı pencereler taşındı. | 120 CSS pikselden dar kartlarda yalnız sabit kapak göster. Büyük kartta isteğe bağlı hareket. 320, 375, 390 ve 430 pikselde başlık, yüz ve nesne açıkta kalsın. |
| H05 | P2 · açık | Saksafon, hava gitarı ve ritim yağmuru yatay kapaklarında üstten kesilen başlar. | 720×480 kadrajı yeniden kur. Göz, saç çizgisi, parmaklar ve çalgı her iki kırpımda kontrol edilsin. |
| H06 | P2 · açık | Trompet boruları ve saksafon kenarında turkuaz kalıntılar bildirildi. | 400×400 simge ve 2048×2048 referansta maske kenarlarını temizle. Beyaz, siyah ve mor zeminde yüzde 200 büyütmede incele. |
| H07 | P2 · tasarım | Gitar gövdesi ve sap ucunun tanıdık bir modele fazla benzemesi ekipçe işaretlendi. | Özgün yuvarlak gövde, farklı sap ucu ve Huppio renkleri belirle. Kapak, simge ve çalgı modelini aynı referanstan güncelle. |
| H08 | P1 · doğrulama | Yerel 72 birim, 10 tarayıcı, 5 reklam senaryosu ve 22 oyun için video kontrolü ekipçe raporlandı. Bunlar gerçek oyuncu testi sayılmaz. | Gerçek iPhone, Android ve bilgisayarda başlangıç, ses, görüntü, paylaşımı iptal ve oyundan çıkış ayrı kanıtlarla doğrulansın. |
| H09 | P1 · kapatma testi | Sekiz dil yayında. Ülke yönlendirmesi bütün ülkelerde ve hukuki metinler tüm dillerde doğrulanmadı. | Kullanıcının manuel dil tercihi korunmalı. İlk ziyareti, yanlış bölgeyi, dil değişimini, uzun Almanca başlıkları ve küçük ekranı test et. Yasal metinleri uzman incelesin. |
| H10 | P1 · entegrasyon | Kapak üretici komutu elle eklenen resimleri ezebiliyordu. Özel 17 kapak için koruma eklendi. Dil dalı sayfa yollarını değiştirdi. | Temiz kopyada üretim öncesi ve sonrası özel 22 oyunun dosya özetlerini karşılaştır. Sekiz dilde 404 kontrolü yap. Özel kapakları tek manifestte tut. |
| H11 | P2 · düzeltildi, koru | Eski küçük h, koyu zeminde logo kontrastı, TV, simgeler ve paylaşım görselinde farklı marka sürümleri. | Büyük H'li logo ve açık alt zemin korunmalı. Sekiz dilde sosyal paylaşım kartını, önbelleği ve TV açılışını her sürümde denetle. |

### 2.2 Henüz doğrulanmamış riskler ve teslim kapıları

| No | Risk | Zorunlu deney ve beklenen davranış |
|---|---|---|
| R01 · P0 | Çocuğun yüzü, sesi, odası veya ikinci kişi videoya girebilir. | Yeni çocuk profilinde kayıt ve dış paylaşım kapalı. Kamera izni kayıt izni değildir. Birlikte modunda varsayılan yalnız oyun görüntüsü. |
| R02 · P0 | Eski oyunlar zıplama, tekme, geri gitme veya yer değiştirme isteyebilir. | Küçük alan varsayılanı açık. Tüm yolların oturarak bitirilebilir karşılığı olmalı. Mecburi fiziksel hareket kaldırılana kadar bu oyunları küçük yaş vitrininden çıkar. |
| R03 · P0 | Arka plan maskesi kaybolursa gerçek oda bir kare bile görünebilir. | Model yüklenirken, kişi kaybolduğunda ve kayıt sırasında hataya zorla. Çıkış her seferinde kapalı renk veya avatar olmalı. |
| R04 · P1 | Safari'de ses başlamaması, kayıt biçimi uyuşmazlığı, paylaşım iptali veya sekme dönüşünde donma. | Dokunuşla başlat, işlev desteğini ölç. Destek yoksa kayıt düğmesini kaldır, oyunu çalıştır. İptal başarı mesajı üretmemeli. |
| R05 · P1 | Telefon ısınıyor veya iki kişi aynı nesneyi yönetiyor olabilir. | Uzun yük denemesini yetişkinle yap. Kaliteyi düşür. Oyuncu kimliği belirsizleşirse puanı dondur, sırayla moda geç. |
| R06 · P1 | Misafir geçmişi yanlış profile taşınabilir veya silinebilir. | İki kardeş + aile hesabı, tekrar gönderim, çevrimdışı tur, özel pencere, dolu depo ve silme testleri. Aktarım öncesi ve sonrası kayıt sayısı gösterilmeli. |
| R07 · P1 | Müzik sürüm seçici (#pick) küçük veya uzun metinli ekranlarda taşabilir. | 320 piksel, yüzde 200 yazı, klavye, ekran okuyucu ve yatay telefonda ileri, geri ve başlat görünür olsun. |
| R08 · P0 | Yanlış ders cevabı, yanıltıcı deney veya sakıncalı ev yönlendirmesi. | Her soru için çözüm ve gerekçe, ikinci eğitimci incelemesi, otomatik yanıt anahtarı testi. Kimya etkinlikleri yalnız sanal ortamda kalır. |

**Hata kaydı alanları:** oyun kimliği, sürüm özeti, cihaz ve tarayıcı sürümü, dil, kontrol modu, beklenen sonuç, gerçekleşen sonuç, tekrar adımları, önem, sorumlu, düzeltme, yeniden deneme ve kapanış tarihi. Çocuk fotoğrafı, ses veya kamera karesi hata kanıtı olarak istenmez.

<a id="cocuk"></a>
## 03 · Çocuk deneyimi ve fiziksel güvenlik

| Yaş | Başlangıç deneyimi | Önerilen tur | Kaçınılacak tasarım |
|---|---|---|---|
| 2–3 | Yetişkinle birlikte, tek büyük hedef, konuşmalı örnek, kamerasız dokunma | 20–40 sn, sonra serbest bırak | Sayaç baskısı, kaybetme, reklam, bireysel hesap |
| 4–5 | 2–4 görsel seçenek, kısa sesli soru, sıra değişimi | 45–90 sn | Okuma zorunluluğu, seri kaybı |
| 6–8 | Tek adımlı problem ve örnek çözüm | 1–3 dk | Sadece hızla puan alma |
| 9–12 | İki aşamalı görev, neden sorusu, arkadaşla iş bölümü | 3–5 dk | Herkese açık sıralama ve zorunlu kamera |
| 13–16 | Strateji, model kurma, deneyi açıklama ve tekrar | 4–8 dk | Küçük yaşa özgü dil, sosyal baskı ve rastgele ödül döngüsü |

Süreler tasarım önerisidir, sağlık tavsiyesi veya günlük kullanım hedefi değildir. Küçük çocuklarda yetişkinle kısa, isteğe bağlı oyun tercih edilir. Tur bittiğinde otomatik yeni tur açılmaz. DSÖ'nün küçük yaşlarda ekran kullanımına ilişkin rehberi [K1] dikkate alınır.

### Tüm oyunlarda ortak kontroller

- **Yerinde oyun:** Çocuk ekranın karşısında oturabilir. Erişim alanı küçük bir dikdörtgendir. Uzak nesne seçilince oyuncuya yaklaşır. Odanın içinde arama, koşma, gerçek cisim fırlatma, sert yumruk, tekme veya sıçrama hedefi yoktur.
- **Girdi eşdeğerliği:** Tek dokunuşla seç ve tekrar dokunarak bırak. Sürükleme isteğe bağlıdır. Klavyede oklar, Enter ve geri alma bulunur. Kamera kullananlar için kısa bekletme halkası ve temas hassasiyeti ayarı verilir.
- **Kayıp takip:** Hedefi yerinde tut, saati durdur, puan düşürme. “Elini yeniden göster veya dokunarak devam et” mesajı göster. İkinci kişi algılandığında kişiyi takip etmek için oyuncudan yer değiştirmesini isteme.
- **Yumuşak geri bildirim:** Ses ve titreşim kapatılabilir. Renkleri şekil ve desenle destekle. Hızlı yanıp sönme, ürkütücü ses ve cezalı geri sayım kullanma. Hareketi azalt tercihi menü, kartlar ve oyunlarda çalışır [K2].
- **Gizlilik:** Kamera kullanılmadan erişilebilir menü. İzin yalnız ilgili düğmeye basıldığında. Gerçek arka plan hiçbir zaman bulmaca kaynağı olmaz. Gerçek oyuncu görüntüsü olmadan da tam puan alınabilir.

### Bilgisayar ve iki kişi kuralları

1. **Bilgisayar rakibi** yalnız görünür oyun durumunu okur. Kolay düzeyde tek hamle ve aralıklı hata, ortada iki hamle ve ileri düzeyde sınırlı planlama kullanılır. Rakip oyuncunun gizli hamlesini bilmez. Okul öncesinde rakip rolü yardımcıya dönüşür.
2. **Sırayla iki kişi** aynı cihazı sabit tutar. Birinci oyuncu bitirince ekran örtüsü ve “İkinci oyuncu hazır” düğmesi gelir. Kamera gerekmez. İki oyuncu da aynı sayıda hamle alır.
3. **Eşzamanlı iki kişi** yalnız yeterli alan ve çoklu dokunma varsa açılır. Her oyuncunun rengi, simgesi ve giriş bölgesi ayrıdır. Aynı anda tek nesneye dokunulursa ilk sahibi bitirene kadar kilitlenir. İki elin iki kişiye ait olduğu varsayılmaz.
4. **İş birliği** bir oyuncu ipucunu, diğeri çözüm aracını yönetir. Roller tur sonunda değişir. Tek oyuncuda eksik rolü bilgisayar üstlenir. İnternet, sohbet ve yabancı eşleştirme gerekmez.
5. Her yeni oyunda tek kişi ve yerel iki kişi seçeneği hedeflenir. Katalogdaki son sütun, oyuna özel ikinci rolü gösterir. Bilgisayar, tek kişi modunda bu role rakip veya yardımcı olarak atanabilir.


<a id="katalog"></a>
## 04 · 100 oyunluk katalog

İlk 22 satır mevcut oyunların güvenli kontrol ve ikinci oyuncu önerilerini de içerir. Bu seçenekler henüz her oyunda yoktur. Yaşlar pilot hedefidir. 23–100 arasındaki her satır yeni bir oyun fikridir. Yeni oyunlarda tek kişilik, bilgisayar destekli ve aynı cihazda iki kişilik akış planlanır. Son sütun ikinci rolü tarif eder.


### Mevcut oyunlar · 01–17 canlı, 18–22 denemede

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 001 | Ayakla top sektir | 6–16 | Diz veya ayağı temsil eden düğmeyle topu havada tut | En uzun seri | Dönüşümlü rekor |
| 002 | Kaleci | 6–16 | Ekrandaki eldiveni şut yönüne taşı | 10 şutta kurtarış | Biri yön seçer, diğeri kurtarır |
| 003 | Zıpla ve eğil | 6–16 | Yukarı ve aşağı simgeleriyle karakteri yönet | Geçilen engel | Aynı parkurda sıra |
| 004 | Yumruk ve tekme | 9–16 | İki simgeyle renkli hedef seç, fiziksel darbe gerekmez | Doğru hedef oranı | Hedef dizisini kurar |
| 005 | Poz ver | 5–12 | Ekran avatarının eklemlerini örneğe getir | Eşleşen noktalar | Poz tasarlar |
| 006 | Balon patlat | 3–12 | Seçilen şekilli balona dokun | Doğru balonlar | Ortak renk görevi |
| 007 | Yakala | 4–12 | Sepeti düşen meyvenin altına getir | Yakalanan meyveler | Sepeti sırayla devralır |
| 008 | Meyve kes | 6–16 | Yalnız ekranda çizgi çizerek meyveyi böl | İsabet yüzdesi | Farklı meyve seçer |
| 009 | Köstebek | 4–12 | Doğru yuvaya hafif dokun | Doğru seçim | Aynı sırayı tekrarlar |
| 010 | Top sektir | 5–16 | Sanal topa doğru zamanda dokun | En uzun seri | Pas devralır |
| 011 | Hava tenisi | 6–16 | Raketi yatay sürükle | Ralli uzunluğu | Karşı raketi yönetir |
| 012 | Bateri | 4–16 | Davul yüzeylerinde duyulan deseni çal | Ritim uyumu | İkinci ritmi ekler |
| 013 | Piyano | 4–16 | Renk ve simgeli tuşlarla melodiyi izle | Doğru nota | Bas partisini çalar |
| 014 | Sihirli ses | 4–16 | Sanal sürgülerle perdeyi ve şiddeti ayarla | Hedef ses eğrisi | Ses örneği tasarlar |
| 015 | Renk hafızası | 4–16 | Işık ve şekil dizisini tekrarla | Dizi uzunluğu | Diziye adım ekler |
| 016 | Taş kâğıt makas | 5–16 | Gizli simge seç ve birlikte aç | Üç turda galibiyet | Rakip hamle yapar |
| 017 | Tel ve boya | 4–16 | Ekrandaki telleri bağlayıp renk ata | Tamamlanan tasarım | Ortak resmi tamamlar |
| 018 | Saksafon | 7–16 | Altı sanal tuşta melodiyi takip et | Doğru geçiş | Eşlik çalar |
| 019 | Trompet | 7–16 | Üç sanal pistonu seç | Doğru kombinasyon | Melodi sırasını seçer |
| 020 | Hava gitarı | 7–16 | Akortlu sanal telleri ritimde tara | Akor serisi | Akor değiştirir |
| 021 | Keman | 8–16 | Sanal yayı kısa mesafede hareket ettir | Dengeli ses süresi | Nota seçer |
| 022 | Ritim yağmuru | 5–16 | Düşen notaların şeridine dokun | Zamanlama doğruluğu | Şeritleri paylaşır |

### İlk keşifler · 23–32

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 023 | Minik Yuvalar | 2–4 | Üç büyük şekli aynı biçimli yuvaya yerleştir | Dolu yuva | Yetişkin örnek gösterir |
| 024 | Kim Seslendi? | 2–5 | Hayvan sesini veya izi resimle eşleştir | Bulunan hayvan | Sesi veya izi seçer |
| 025 | Büyük Küçük Tren | 2–5 | Vagonları küçükten büyüğe sırala | Doğru sıralama | Eksik vagonu verir |
| 026 | Yüzünü Bul | 3–6 | Hikâyedeki duyguyu çizili yüzlerle ifade et | Tamamlanan anlatım | Farklı bir yorum anlatır |
| 027 | Gölge Tiyatrosu | 3–6 | Nesneyi döndürüp gölgesiyle örtüştür | Örtüşen şekil | Gölge seçer |
| 028 | Oyuncak Tamircisi | 3–6 | Tekerlek ve kanat gibi eksik parçayı tak | Çalışan oyuncak | Parça önerir |
| 029 | Minik Aşçı | 3–6 | Resimli tarife göre sanal tabağı hazırla | Doğru malzeme | Tarif kartını gösterir |
| 030 | Sabah Sırası | 4–6 | Günlük olay kartlarını anlamlı sıraya koy | Tutarlı olay zinciri | Alternatif son seçer |
| 031 | Yarım Kelebek | 4–7 | Sol kanattaki deseni sağa yansıt | Simetrik hücre | Bir kanadı tasarlar |
| 032 | Uykucu Robot | 4–7 | Sesli iki adımı hatırlayıp robotu çalıştır | İzlenen komut | Komutları seçer |

### Matematik · 33–44

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 033 | Sayı Limanı | 4–7 | Gemilere istenen sayıda sandık yükle | Doğru yük | Sipariş verir |
| 034 | Onluk Kule | 6–9 | On birimi tek onluk blokla değiştirerek sayı kur | Doğru basamak | Hedef sayıyı seçer |
| 035 | Terazi Pazarı | 6–10 | İki kefeyi sayı bloklarıyla dengele | Eşitlik sayısı | Bir kefeyi kurar |
| 036 | Çarpım Bahçesi | 7–10 | Fideleri satır ve sütunlara yerleştir | Doğru çarpım | Aynı sayının farklı düzenini bulur |
| 037 | Pizza Paylaşımı | 7–11 | Farklı kesir parçalarıyla aynı bütünü kur | Eşdeğer kesir | Yeni paylaşım yapar |
| 038 | Kalanlı Otobüs | 8–11 | Yolcuları eşit gruplara ayır, kalanı göster | Bölüm ve kalan | Grup boyunu değiştirir |
| 039 | Saat Ustası | 6–10 | Akrep ve yelkovanı hareket ettirerek varış saatini bul | Doğru süre | Kalkış saatini verir |
| 040 | Geometri Atölyesi | 8–12 | Çubuklarla aynı çevrede farklı alanlar oluştur | Geçerli farklı şekil | Alanı büyütür |
| 041 | Koordinat Hazinesi | 9–13 | İki eksende verilen noktaları seçerek rota çiz | Doğru koordinat | Saklı hedef yerleştirir |
| 042 | Denklem Kasası | 11–15 | Eşitliğin iki yanına aynı işlemi uygula | Geçerli en kısa çözüm | Denklem kurar |
| 043 | Olasılık Torbası | 11–16 | Sanal çekilişlerde oranı tahmin et, deneyle karşılaştır | Gerekçeli olasılık | Örnek büyüklüğünü seçer |
| 044 | Fonksiyon Rayları | 13–16 | Eğim ve sabiti ayarlayıp doğruyu istasyonlardan geçir | Ulaşılan noktalar | Yeni noktalar ekler |

### Fizik ve mühendislik · 45–54

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 045 | Işık Labirenti | 7–13 | Sanal aynaları döndürüp ışığı yıldıza taşı | Aydınlanan hedef | İkinci aynayı yönetir |
| 046 | Basit Devre | 8–13 | Sanal pil, ampul ve anahtarı kapalı yola yerleştir | Yanan lambalar | Devrede boşluk bırakır |
| 047 | Kaldıraç Adası | 9–14 | Ağırlıkları farklı uzaklıklara taşı ve dengele | Moment farkı | Karşı yükü ayarlar |
| 048 | Yüzer mi Batar mı? | 6–11 | Sanal nesneleri tahmin sonrası suya bırak | Gerekçeli tahmin | Başka malzeme seçer |
| 049 | Sürtünme Pisti | 8–13 | Aynı başlangıçla farklı yüzeylerde durma mesafesini karşılaştır | Doğru mesafe sırası | Yüzeyleri değiştirir |
| 050 | Ses Dalgası | 10–15 | Frekans ve genliği görsel dalga örneğine uydur | Eğri benzerliği | İkinci parametreyi yönetir |
| 051 | Isı Dedektifi | 9–14 | Sanal kutularda yalıtım seç, sıcaklık grafiğini oku | Doğru grafik | Malzeme önerir |
| 052 | Yörünge Tasarımcısı | 12–16 | Başlangıç yönünü ve hızını ayarlayarak uyduyu dengede tut | Kararlı sanal tur | Başlangıç noktasını belirler |
| 053 | Köprü Ustası | 10–16 | Sınırlı parçayla dijital yükü taşıyan köprü kur | Taşınan yük ve parça sayısı | Sanal yük testi yapar |
| 054 | Fiber Işık Yolu | 11–16 | Çekirdek ve kılıf modelinde ışığın açısını değiştir | Çıkışa ulaşan ışın | Kırılma indisi çiftini seçer |

### Kimya ve madde · 55–62

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 055 | Atom Yapbozu | 9–13 | Proton, nötron ve elektron jetonlarıyla örnek nötr atom kur | Doğru yük ve kütle sayısı | Element kartını seçer |
| 056 | Molekül Stüdyosu | 9–14 | Renk ve yazı kodlu atomları model kartına göre birleştir | Doğru atom sayısı ve bağ | Modeli kontrol eder |
| 057 | Periyodik Mahalle | 11–16 | İlk 18 elementten seçilenleri grup ve periyoda yerleştir | Doğru hücre | Özellik ipucu verir |
| 058 | Maddenin Dansı | 6–11 | Tanecik görüntüsünü katı, sıvı ve gaz ile eşleştir | Doğru hâl | Geçiş yönünü seçer |
| 059 | Karışım Dedektifi | 9–13 | Sanal örnek kartını uygun ayırma ilkesiyle eşleştir | Seçim ve gerekçe | Tanecik özelliklerini gösterir |
| 060 | pH Gökkuşağı | 11–15 | Verilen sayısal pH kartlarını ölçeğe diz | Doğru aralık | Gizli pH için ipucu verir |
| 061 | Denklemi Dengele | 13–16 | Önceden seçilmiş soyut tanecik eşitliğinde yalnız katsayıları değiştir | Atom korunumu | Bir elementi sayar |
| 062 | Kristal Bahçesi | 10–16 | İki tür model taşı aynı örüntüde boş hücrelere yerleştir | Kesintisiz örgü | Eksik noktayı seçer |

### Sanal arka plan ve nesne bulmacaları · 63–72

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 063 | Kayıp Deniz Feneri | 4–8 | Sanal limanda ışık, çapa ve pusulayı seç | Bulunan üç ipucu | Sözlü ipucu verir |
| 064 | Uzay İstasyonu | 6–10 | Sürüklenen araçları biçimli yuvalara sabitle | Kilitlenen modül | Hedef yuvayı işaretler |
| 065 | Müzedeki Fark | 6–12 | İki sanal salon arasındaki değişiklikleri seç | Doğru fark | İkinci sahneyi değiştirir |
| 066 | Orman İzleri | 5–10 | Ayak izlerini doğru hayvanlara bağla | Doğru iz zinciri | İz bırakır |
| 067 | Kütüphane Şifresi | 8–13 | Sırt sembollerine göre kitapları raflara yerleştir | Çözülen örüntü | Bir raf kuralı seçer |
| 068 | Arkeoloji Masası | 7–12 | Dijital fırçayla görseli aç, parçaları birleştir | Birleşen parçalar | Parçaları döndürür |
| 069 | Sualtı Silüetleri | 5–10 | Sanal feneri parmakla gezdirip silüet sahibini tanı | Bulunan canlı | Silueti seçer |
| 070 | Ressamın Hatası | 8–14 | Tarih sahnesindeki döneme uymayan eşyayı işaretle | Gerekçeli keşif | Sahneye nesne ekler |
| 071 | Robot Deposu | 7–12 | Renk, şekil ve boyut koşullarına uyan paketi taşı | Doğru teslimat | Sipariş kuralı seçer |
| 072 | Harita Katmanları | 10–16 | Sanal haritanın şeffaf parçalarını hizala ve saklı yolu bul | Kesintisiz rota | Diğer katmanı döndürür |

### Dil ve anlatım · 73–80

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 073 | İlk Harfim | 4–7 | Duyulan ilk sesi resim ve harfle bağla | Doğru ses eşleştirmesi | Resmi seçer |
| 074 | Hece Vagonu | 5–8 | Heceleri sıraya koyarak sözcük üret | Doğru kelime | Eksik hece verir |
| 075 | Artikel Evi | 7–14 | Almanca isim kartını der, die veya das odasına bırak | Doğru artikel | İpucu cümlesi seçer |
| 076 | İki Dilli Market | 6–12 | Bir dildeki sesli siparişi diğer dilin rafından bul | Doğru sepet | Sipariş hazırlar |
| 077 | Cümle Köprüsü | 8–14 | Karışık kelimeleri geçerli cümleye dönüştür | Kabul edilen dizilim | Zaman veya özne seçer |
| 078 | Dinle ve Çiz | 6–11 | Dinlenen yer tarifine göre nesneleri yerleştir | Doğru konum | Tarif kartını seçer |
| 079 | Hikâye Yönetmeni | 8–16 | Başlangıç, sebep ve sonuç kareleriyle anlatı kur | Tutarlı üç bölüm | Hikâyeyi tamamlar |
| 080 | Anlam Avcısı | 11–16 | Aynı sözcüğün bağlamdaki farklı anlamını seç | Doğru gerekçe | Çeldirici anlam seçer |

### Kodlama, mantık ve tasarım · 81–88

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 081 | Robotun Rotası | 5–9 | Yön oklarını sıraya koyup robotu yıldızlara götür | Doğru rota | Engel yerleştirir |
| 082 | Döngü Fabrikası | 8–12 | Tekrarlanan üretim adımlarını döngü bloğuyla kısalt | Tasarruf edilen komut | Tekrar sayısını seçer |
| 083 | Hata Avcısı | 9–15 | Örnek çalışmadaki hatalı komutu bul ve değiştir | Geçen örnekler | Karşı örnek verir |
| 084 | Mantık Kapıları | 11–16 | VE, VEYA ve DEĞİL bloklarıyla hedef ışık tablosunu kur | Doğru satır | Girişleri sınar |
| 085 | Piksel Dokuma | 7–13 | Satır ve sütun ipuçlarıyla gizli resmi tamamla | Geçerli hücre | Diğer ekseni çözer |
| 086 | Labirent Mimarı | 8–15 | Zemini döndürerek giriş ve çıkışı bağla | Geçerli bağlantı | Yolu çözer |
| 087 | Trafik Akışı | 9–15 | Sanal kavşakta ışık sürelerini düzenle | Bekleme ve çakışma sayısı | Diğer yönü planlar |
| 088 | Fiber Şehir | 11–16 | Sanal NVT'den evlere sınırlı kabloyla bağlantı kur | Bağlı ev ve toplam uzunluk | İkinci mahalleyi tasarlar |

### Doğa, coğrafya ve denizcilik · 89–94

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 089 | Dünya Yapbozu | 6–11 | Kıtaları küre üzerindeki uygun bölgeye yerleştir | Yerleşen kıta | İklim ipucu verir |
| 090 | Su Döngüsü | 7–12 | Buharlaşma, yoğunlaşma ve yağış oklarını bağla | Tam çevrim | Bir aşamayı gizler |
| 091 | Canlıların Evi | 4–9 | Hayvanı uygun yaşam alanına taşı | Uygun eşleşme | İpucu kartı seçer |
| 092 | Besin Ağı | 9–14 | Üreticiler ve tüketiciler arasında enerji yönünü çiz | Doğru oklar | Eksik türü ekler |
| 093 | Pusula Kaptanı | 7–13 | Harita üzerindeki sanal gemiyi yön kartlarıyla limana götür | Doğru yön adımları | Rotayı tarif eder |
| 094 | Hava Haritası | 11–16 | Örnek hava sembollerini grafiklerle eşleştir | Veriye dayalı tahmin | Alternatif grafik verir |

### Ortak problem çözme ve strateji · 95–100

| No | Oyun | Yaş | Ana görev | Başarı ölçütü | İkinci rol |
|---:|---|---|---|---|---|
| 095 | Çift Kumanda | 5–10 | İki oyuncu farklı eksenleri yöneterek işareti hedefe götürür | Ortak hedef | Bir ekseni yönetir |
| 096 | Sessiz Orkestra | 6–12 | Bir oyuncunun işaret ettiği sırada ses grupları girer | Uyumlu girişler | Orkestrayı yönetir |
| 097 | Akıllı Bütçe | 10–16 | Sanal jetonlarla ortak gezi planındaki ihtiyaçları karşıla | Karşılanan koşul | Kısıt kartı seçer |
| 098 | İki Usta Bir Ev | 7–13 | Bir oyuncu planı görür, diğeri sanal blokları dizer | Plana uygun yapı | Yön simgesiyle tarif eder |
| 099 | Ada Enerjisi | 11–16 | Güneş, rüzgâr ve depolamayı talep grafiğine göre paylaştır | Karşılanan enerji | Tüketimi planlar |
| 100 | Huppio Bilim Ekibi | 9–16 | Harita, devre ve ölçüm ipuçlarını birleştirip sanal araştırma istasyonunu aç | Üç aşamada ortak çözüm | Diğer ipuçlarını çözer |

<a id="ornek"></a>
## 05 · Örnek oyunların uygulama tasarımı

### 063 · Kayıp Deniz Feneri — sanal arka plan pilotu

**Sahne:** Hamburg limanından esinlenen özgün bir çizgi film limanı. Sağda deniz feneri, solda tekne, ortada seçim paneli. Maskot “Deniz fenerini yakmak için pusulayı bulalım” der. Ekrandaki pusula kartı, görevi okumayan çocuk için döner.

1. Çocuk “Avatarla oyna” veya “Kendimi ekranda gör” seçer. Avatar seçeneğinde kamera izni istenmez. İki seçenek de aynı bulmacayı açar.
2. Kamera seçilirse cihaz içindeki model yalnız kişiyi ayırır. Arka plana sanal liman çizilir. Çocuk küçük bir çerçevede kalır. İpucu taşıyan nesneler ön katmanda tutulur ve kişinin arkasında kaybolmaz.
3. Üç hedef ekranda erişilebilir bölgeye yerleşir. Elini birkaç santimetre hareket ettiren çocuk tüm sahneyi gezebilir. Parmağını hedefte varsayılan 650 ms bekletince halka dolar. Süre 400–1.500 ms arasında ayarlanabilir. Dokunma için bekleme gerekmez.
4. İlk hatada nesnenin genel alanı, ikinci hatada biçimi vurgulanır. Yanlış seçim puan veya hak kaybettirmez. “Göster” seçeneği her zaman açıktır.
5. Pusula, çapa ve ışık bulununca fener yanar. İki kişide biri ipucu kartı seçer, diğeri arar. Sonraki tur roller değişir. Bilgisayar yaşa göre resimli veya sözel ipucu verir.
6. Başarı, üç görevin tamamlanmasıdır. Süre yalnız isteğe bağlı kişisel gözlem içindir. İkinci tur kendiliğinden başlamaz.

**Uygulama sırası:** Sanal sahne → isteğe bağlı maskelenmiş oyuncu → seçilebilir nesneler → imleç ve doğrulama → arayüz. Görüntü ayırma her zaman kusursuz değildir. Çocuk ve oda gizliliğinin önemli olduğu kayıt akışında yalnız sahne ve avatar çizilir. Canlı görüntü ile kayıt için ayrı çizim yüzeyleri kullanılır. Kamera etkin olsa dahi piksel verileri oyun kaydına girmez.

**Deneme:** Kamera reddi, kişi kaybı, arkadan geçen kişi, düşük ışık, başörtüsü, gözlük, farklı saç dokuları, tekerlekli sandalye, yatay/dikey dönüş, tek el ve klavye. Oda görüntüsünü göstermeden avatar seçeneğine geçilebilmeli. İlk aşamada oda eşyası algılama, odada fiziksel nesne arama ve çocuk görüntüsü saklama kapsam dışı.

### 035 · Terazi Pazarı — matematik, 6–10

- **İlk tur:** Sol kefede 8 var. Sağdaki 3'ün yanına 2, 4, 5 arasından bir kart sürüklenir. 5 seçilince terazi dengelenir ve 3 + 5 = 8 görünür.
- **İlerleme:** İki sayıyı birleştirme → eksik terimi bulma → iki tarafı da kurma → aynı dengeye birden fazla çözüm bulma.
- **Bilgisayar:** İlk yanlışta eksik miktarı bloklarla gösterir. İleri seviyede farklı ama geçerli bir ikinci çözüm sunar.
- **İki kişi:** Aynı hedefe farklı sayı kartlarıyla ulaşırlar. Her iki çözüm de doğruysa ortak yıldız kazanırlar.
- **Kabul:** İşlem sırası değişince eşdeğer sonuçlar kabul edilir. Negatif veya çözümsüz örnekler uygun yaş ve ders seçilmeden üretilmez. Geri alma sınırsızdır.

### 045 · Işık Labirenti — fizik, 7–13

- **İlk tur:** 4×4 karede soldan gelen sanal ışını bir ayna ile üstteki yıldıza taşı. Dokunma aynayı iki çapraz konum arasında döndürür.
- **Sonraki turlar:** Birden çok ayna, engel, iki alıcı. Işının izleyeceği yolu önce tahmin et, sonra çalıştır. Büyük yaşlarda normal doğrusu ve açılar görünür.
- **Teknik:** Satır, sütun ve yön birlikte kaydedilir. Aynı duruma dönülürse döngü güvenle durur. Tahta üreticisi en az bir çözüm olduğunu önce kontrol eder.
- **Kabul:** Ekran okuyucu hücre, ayna yönü ve çıkışı seslendirir. Tüm etkinlik ekrandadır. Gerçek ışık, lazer veya ev deneyi önerilmez.

### 056 · Molekül Stüdyosu — kimya, 9–14

- **İlk tur:** Ekranda iki H ve bir O taşı ile suyun basitleştirilmiş modeli kurulur. Taşlar renk dışında simge ve harf ile ayrılır. Hangi parçanın eksik olduğu gösterilir.
- **İlerleme:** Hazır örnekten kopyalama → formülden kurma → iki modeli karşılaştırma. Benzer görünümlü yanlış cevapta hangi atom sayısının değiştiği gösterilir.
- **Doğrulama:** İçerik editörünün onayladığı model listesiyle eşleştir. Modeli çevirmek veya aynı tür iki taşı yer değiştirmek yanıta etki etmez. Sembolik çizimin gerçek boyutu ve tüm bağ özelliklerini göstermediği belirtilir.
- **İki kişi:** Biri formülü okur, diğeri kurar. Bilgisayar yalnız sonraki eksik parçayı işaret eder. Gerçek maddelerin karıştırılması veya temini oyun akışında yoktur.

### 088 · Fiber Şehir — mühendislik ve optimizasyon, 11–16

Huppio'ya özgü bir eğitim oyunu adayı. Sanal mahallede dağıtım noktasını (NVT) beş eve bağla. Her yol parçasının uzunluğu, kapasitesi ve çevresel maliyeti var. Bu, saha uygulaması talimatı içermeyen bir ağ bulmacasıdır.

- İlk düzeyde hedef 100 metreyi aşmadan bütün evlere ulaşmak. Örnek ortak hat 40 m, beş kol 8, 10, 12, 14 ve 16 m. Toplam **100 m**. Ortak hat yalnız bir kez sayılır.
- Sonraki düzeylerde kapalı yol, sınırlı bağlantı noktası, iki güzergâh ve yedek hat gereksinimi eklenir.
- Bilgisayar geçerli örnek rota üretir. Oyuncu bütün evleri bağladıktan sonra uzunlukları karşılaştırır. En kısa olduğu kanıtlanmayan rota “örnek çözüm” olarak gösterilir.
- İki kişide biri güzergâhı çizer, diğeri metrajı kontrol eder. Ayrı turda roller değişir. Çıkmaz, bağlantısız ev ve mükerrer sayım ayrı açıklanır.

### 095 · Çift Kumanda — tek ekranda iki kişi

Ekranın solu yatay, sağı dikey hareketi yönetir. Her iki oyuncu da hareket etmeden bir denizaltıyı hazineye taşır. İlk turda engel yoktur. Bir sonraki turda akıntı eklenir. Mobilde iki büyük düğme çifti, bilgisayarda A/D ve yukarı/aşağı okları kullanılır. Tek elde eksen seçimi ayrı düğmedir. Aynı anda giriş desteklenmiyorsa her oyuncu bir ekseni sırayla değiştirir. İki kişi tek takım skoru görür.

<a id="hesap"></a>
## 06 · Misafir öncelikli hesap, geçmiş ve skorlar

### 6.1 Kullanıcı yolculuğu

**İlk açılış:** Dil önerisi → “Hemen oyna” → oyun ve kontrol seçimi → 10 saniyeden kısa örnek → oyun → sonuç. Kameraya ihtiyaç yoksa izin kutusu açılmaz. Hesap teklifi yalnız ebeveyn alanında görünür. Deneme hakkı, bölüm ilerleme veya puan için kayıt duvarı yoktur.

| Kullanım | Ne tutulur? | Sonraki açılış | Sınır |
|---|---|---|---|
| Geçici misafir | Sadece açık oturumdaki turlar | Yeni oturumda boş | Ortak okul cihazları için uygun |
| Bu cihazda hatırla | Seçilen takma simge, yerel profil ve skorlar | Aynı cihaz, tarayıcı ve site kökeninde geçmiş | Site verisi silinirse veya tarayıcı depoyu temizlerse kaybolabilir [K4] |
| İsteğe bağlı aile hesabı | Yetişkin oturumu, takma adlı alt profiller, seçilen skorlar | Yetkilendirilmiş cihazlarda eşitleme | Sunucu, gizlilik ve hesap kurtarma geliştirmesi gerekir |
| İki kişi | İki ayrı yerel profil veya geçici ikinci oyuncu | Yalnız seçilen profile kayıt | Konuk oyuncu otomatik olarak aile hesabına eklenmez |

**Önerilen varsayılan:** Geçici misafir. İlk sonuç ekranında “Bu cihazda sakla” ve “Kaydetmeden bitir” eşit ağırlıkta. Sürekli tercih yapıldıysa tekrar sorma. Misafir geçmişinin silinebileceğini çocuk ve ebeveynin anlayacağı dilde belirt. Önizleme alan adı ile canlı alan adı arasında yerel geçmiş otomatik taşınmaz.

**Ebeveyn hesabı:** Yetişkin e-postasıyla güvenilir bir kimlik hizmetinden giriş. Hesap doğrulaması, ebeveyn yetkisinin hukuken doğrulandığı anlamına gelmez. Çocuk alt profilinde rastgele simge, isteğe bağlı yaş bandı ve dil yeterli olsun. Tam ad, doğum tarihi, okul, yüz, ses örneği, hassas konum ve sosyal medya hesabı istenmesin. 13–16 yaş için bağımsız kayıt ancak ülkeye göre inceleme sonrasında düşünülsün.

### 6.2 Geçmişim ekranı

- Üst bölümde profil simgesi, son oynanan oyun ve “Devam et”. Cihazda mı aile hesabında mı saklandığını anlatan kısa işaret.
- Filtreler: tüm zamanlar, son 7 gün, son 30 gün, ders, oyun, sürüm, zorluk, tek kişi ve iki kişi.
- Kartta tarih, oyun, seviye, doğru sayısı, deneme sayısı, ipucu, kişisel en iyi ve “Tekrar oyna” bulunur. Okuma bilmeyen kullanıcıya yıldız ve sesli yönerge.
- Ebeveyn bölümünde profili ayır, yanlış turu sil, tüm geçmişi sil, dışa aktar, hesap kaldır ve hangi cihazların bağlı olduğunu göster.
- Grafik yalnız aynı oyun, aynı kural sürümü ve aynı zorlukta ilerlemeyi gösterir. Hız veya engellilik üzerinden çocukları sıralama yoktur.

**Örnek sonuç ekranı — temsili veri**

| Oyun | Düzey | Son tur | Kişisel en iyi | Sonraki adım |
|---|---|---:|---:|---|
| Terazi Pazarı | 2 | 8/10 | 9/10 | Eksik terim alıştırması |
| Işık Labirenti | 1 | 4/5 | 4/5 | İkinci aynayı dene |
| Kayıp Deniz Feneri | Ortak | 3/3 | 3/3 | Roller değişsin |

### 6.3 Puanlama

- **Ders oyunları:** İlk denemede doğru sayısı ÷ cevaplanan soru sayısı × 100. Örneğin 8/10 = 80. Soru sayısı sıfırsa puan yoktur. Sonradan öğrenilen cevap “yardımla çözüldü” olarak ayrı izlenir.
- **Bulmaca:** Önce görev tamamlanması, sonra isteğe bağlı verim. Doğru bitirmeyen bir tur en yüksek verim puanını alamaz. Kişisel en iyi yalnız tamamlanmış turlar arasında seçilir.
- **Ritim:** Kalibrasyondan sonraki doğru zaman aralığına giren notaların oranı. Ses gecikmesi veya takip kaybı sırasında süre durur. Dokunma ve el takibi farklı karşılaştırma gruplarıdır.
- **Yaratıcı oyun:** Sayısal kalite notu verilmez. Tamamlanan çalışmalar, kullanılan araçlar ve isteğe bağlı yerel kayıt gösterilir.
- **İki kişi:** Ortak görevde ortak sonuç, rekabette iki ayrı sonuç. Beraberlik geçerli sonuçtur. Oyunlar arası evrensel puan tablosu oluşturulmaz.

### 6.4 Önerilen veri modeli

Aşağıdaki JSON geliştirme örneğidir. Kimlikler temsilidir. Gerçek uygulamada çakışmaya dayanıklı rastgele kimlikler kullanılmalıdır.

```json
{
  "sessionId": "demo-round-035-01",
  "profileId": "demo-avatar-03",
  "gameId": "balance-market",
  "rulesVersion": 1,
  "level": 2,
  "mode": "solo",
  "input": "touch",
  "endedAt": "2026-12-22T10:15:00Z",
  "status": "completed",
  "metrics": {"correctFirstTry": 8, "answered": 10, "hints": 1},
  "score": {"value": 80, "unit": "percent"},
  "syncState": "local_only"
}
```

| Veri kümesi | Anahtar ve kullanım |
|---|---|
| Aile | Yetişkin kimlik sağlayıcısı referansı, hesap durumu, ayarlar |
| Profil | Rastgele kimlik, aile kimliği varsa bağ, avatar, yerel tercihler |
| Oyun | Dilden bağımsız sabit kimlik, kategori, yaş, hedef, seçenekler, kontrol yolları, puan şeması |
| Tur | Tur kimliği, oyun, kural sürümü, başlama/bitiş, durum ve mod |
| Katılımcı sonucu | Tur + profil veya yerel oyuncu yuvası. Her çift için tek kayıt, takım puanı ayrı |
| İzin kaydı | Gerekli işleme amacı, sürüm, yetkilendirme durumu ve geri alma zamanı. Çocuk görüntüsü içermez. |

**Eşitleme kuralları**

1. İlk aşamada cihaz içi kayıt için IndexedDB, geçici mod için bellek kullan. Tarayıcı depolama hatası oyunu bitirmesin. “Bu tur cihazda kaydedilemedi” bilgisi gösterilsin.
2. Ebeveyn girişinde “Bu cihazda 12 tur var. Hangilerini hangi profile taşımak istiyorsunuz?” sorusu gösterilsin. Sıfır seçim varsayılan olsun. Taşınacak kayıt sayısı onaylanmadan gönderim yapılmasın.
3. Sunucu aynı tur ve katılımcı anahtarını ikinci kez saymasın. Yeniden denemeler aynı kimliği kullansın. İki cihazın bağımsız oynadığı turlar tek tek korunsun. En iyi skor tur kayıtlarından yeniden hesaplansın.
4. Silme işlemi bekleyen yüklemeleri iptal etsin. Çevrimdışı cihaz yeniden bağlandığında silinen kayıtları yeniden oluşturmasın. Ortak cihazda oturum kapatılınca aile bilgileri görünmesin.
5. Sunucuda her istek için profilin ilgili aileye ait olduğu doğrulansın. İstemciden gelen profil numarası tek başına yeterli değildir. Anahtarlar ve parola değerleri uygulama koduna veya GitHub'a yazılmasın.
6. Önerilen başlangıç saklama politikası, yerelde son 100 tur ve isteğe bağlı bulutta son 12 ay. Ebeveyn daha erken silebilsin. Süreler yayından önce gereklilik, yedek, silme ve mevzuat incelemesiyle kesinleştirilsin.

**Önerilen hizmet sözleşmesi:** Profil oluşturma, profil listeleme, turları toplu gönderme, sayfalı geçmiş okuma, skor özeti, seçili turları silme ve aile verisini dışa aktarma. Yetki hatasında yerel misafir oyunu çalışmaya devam eder. Üretim ortamı ile deneme verileri ayrılır.

### 6.5 Çocuk ve aile gizliliği

AB için GDPR Madde 5, 6, 8, 12, 17, 25, 32 ve gerektiğinde 35 incelenmeli [K3]. Madde 8'in yaş kuralı, doğrudan çocuğa sunulan bilgi toplumu hizmetlerinde rızaya dayalı işlemeye özgüdür. Her ülke ve her işlem için tek bir yaş sınırı varsayılmamalı. Ülke ve veri amacı bazında hukuki dayanak, ebeveyn doğrulaması ve silme süreci ürün sahibi ile uzman tarafından belgelenmeli.

- Çocuk alanında hedefli reklam, izleme pikseli, sohbet, canlı konum, açık profil, herkese açık skor ve otomatik sosyal paylaşım başlangıçta kapalı olsun.
- “Oyunu kaydet” ile “Kamerayı kullan” ayrı izinlerdir. Kayıt ancak açık başlatma ve görünür kayıt göstergesiyle gerçekleşir. Oyun sesi ayrı, mikrofon varsayılan kapalıdır.
- İlk sürümde puan kartı veya avatar videosu paylaşımı yeterli. Ebeveyn incelemesi tamamlanmadan çocuğun görüntüsünü içeren dış paylaşım yolu açılmasın. Yetişkin ekranındaki basit matematik sorusu ebeveyn doğrulaması kabul edilmesin.
- Çocuğun önünde “Bunu kimler görebilir?” ve “Sil” seçenekleri erişilebilir olsun. Video, ses, ham kamera görüntüsü, eklem koordinatları ve arka plan maskeleri skor geçmişiyle saklanmasın.
- Üyelik sunucusu açıldığında gizlilik metni gerçek veri akışıyla uyumlu güncellensin. Hesap eşitlemesi varken “hiçbir veri cihazdan çıkmaz” gibi genel ifadeler kullanılmasın.


<a id="poki"></a>
## 07 · Poki incelemesinden Huppio'ya dokuz oyun tasarımı

**Araştırma kaydı · 22 Aralık 2026.** [Poki Popular Games](https://poki.com/en/popular) sayfasında inceleme anında “Popular this week” alanında görülen sekiz örnek ile genel popüler oyunlar listesinden bir örnek seçildi. Sayfa dinamik olduğundan bu bir kalıcı sıralama, oyuncu sayısı veya gelir tahmini değildir. İnceleme liste ve açıklamalara dayanır. Oyunların tamamı oynanarak ölçülmedi.

**Kapsam:** Aşağıdaki dokuz tasarım katalogdaki numaralara bağlıdır. Toplam 100 içinde sayılır. Referans adları araştırma notudur. Çocuğa gösterilen adlar, çizimler, sesler, karakterler, bölüm düzenleri ve kod Huppio'ya özgü hazırlanır. Poki sayfası gömülmez, kaynak kod veya varlık taşınmaz.

| Kaynak ve seçilen mekanik | Huppio karşılığı | Kamera kontrolü ve amaç | Bilgisayar / yerel iki kişi |
|---|---|---|---|
| [Subway Surfers](https://poki.com/en/g/subway-surfers) · hat değiştirme | **074 Hece Vagonu** | Avuç merkezini üç bölgeden birinde tut. Oyuncu sabit, heceler yaklaşır. “KA” ardından “LEM” seçilince resim belirir. | Yardımcı doğru heceyi seslendirir. İki kişi sırayla birer hece toplar. |
| [Drift Boss](https://poki.com/en/g/drift-boss) · tek girişle zamanlama | **093 Pusula Kaptanı** | Pusula ibresi yavaşça döner. Avuçla onay alanına girince yön sabitlenir. Amaç üç şamandıradan geçmek. | Bilgisayar aynı rotayı kendi hızında dener. Arkadaş yön kartını seçer. |
| [Stickman Hook](https://poki.com/en/g/stickman-hook) · bağlantı ve bırakma anı | **064 Uzay İstasyonu** | Sanal yükü bir çekim noktasına bağla. Yay çizip hedefe yaklaşınca ikinci seçimle serbest bırak. Vücut salınımı gerekmez. | Bilgisayar öngörü çizgisi çizer. İkinci kişi doğru bağlantı noktasını açar. |
| [Monkey Mart](https://poki.com/en/g/monkey-mart) · kaynak ve sipariş yönetimi | **071 Robot Deposu** | Sol panelde gelen ürünleri işaretle, sağda raf seç. Sınırlı stokla üç siparişi tamamla. | Bilgisayar sipariş üretir. İki kişide biri girişleri diğeri dağıtımı yönetir. |
| [Blocky Blast Puzzle](https://poki.com/en/g/blocky-blast-puzzle) · geometrik yerleştirme | **040 Geometri Atölyesi** | Bir parçayı bekleyerek seç, ızgaraya taşı ve bırak. Çevresi 12 birim olan iki farklı alan üret. | Bilgisayar bir örnek sunar. İkinci oyuncu aynı çevreyle daha büyük alan arar. |
| [Tag](https://poki.com/en/g/tag) · kovalama ve rol değişimi | **095 Çift Kumanda** | İkinci aşamada iki sanal denizaltı ışık halkasını birbirine geçirir. Her oyuncu yalnız kendi küçük alanında yön seçer. | Bilgisayar yavaş rota izler. İki kişide roller her başarılı aktarımda değişir. Fiziksel kovalamaca yoktur. |
| [Chess Pro](https://poki.com/en/g/chess-pro) · sıra tabanlı alan kontrolü | **086 Labirent Mimarı** | Dört yönlü parçayı seç, döndür ve geçidi aç. Her hamlede rakibin seçenekleri değişir. | Bilgisayar bir veya iki hamle düşünür. İki kişi sırayla tek karo çevirir. |
| [Level Devil](https://poki.com/en/g/level-devil) · değişen engeller | **083 Hata Avcısı** | Robotun yolunda bir kural değişir. Değişen koşul önceden işaretlenir. Oyuncu yanlış komut kartını değiştirir. | Bilgisayar güvenli bir test örneği üretir. İkinci kişi çözümü farklı girdiyle doğrular. |
| [Vortella’s Dress Up](https://poki.com/en/g/vortellas-dress-up) · katmanlı tasarım, genel liste | **028 Oyuncak Tamircisi** | Robotun işlevine göre tekerlek, kanat ve renk katmanı seç. Tamamlanan robot görev parkurunda denenir. | Yardımcı görevi anlatır. İki oyuncu tasarımcı ve testçi rollerini paylaşır. |

### İlk prototip · Hece Vagonu

**Süre:** 6–8 yaş için 60–90 saniyelik altı sözcük. Okumaya yeni başlayanlar için süresiz örnek modu. Arka plan özgün bir liman demiryolu maketi. Oyuncunun yüzü gösterilmez.

1. Çocuğa kalem resmi gösterilir. İsterse sözcüğü tekrar dinler. “KA”, “SA”, “MA” üç büyük alanda görünür.
2. İlk turda yalnız sol ve sağ alan açıktır. El konumu oyuncunun rahatça gösterebildiği alana göre eşlenir. Sınırda titremeye karşı küçük bir geçiş boşluğu bırakılır.
3. Doğru seçimden sonra “LEM”, “Lİ”, “LU” gelir. Düzeltme isteminde sınırsız tekrar verilir. Tren çarpmaz, çocuk elenmez.
4. İlk seçimde doğru hece sayısı ve tamamlanan sözcük sayısı ayrı tutulur. Sonuçta en çok karışan tek örnek oynatılır.
5. Dokunma, sağ/sol ok ve Enter ile aynı tur geçilir. Takip kaybolunca yaklaşan kartlar durur. Çocuk hiçbir zaman fiziksel olarak şerit değiştirmez.
6. Almanca sürüm için Almanca heceleme ve kendi sözcük havuzu gerekir. Türkçe heceleri otomatik çevirerek kart üretme. Her dil için doğru yanıt, alternatif yazım ve ses kaydını ayrı onayla.

### Ürün tasarımına aktarılacak ilkeler

- Katalogda kart tek bir eylemi göstersin. Ana görsel ile hareketli pencere aynı nesneyi örtmesin. Küçük ekranda hareket yerine dokununca açılan kısa örnek kullan.
- Oyun başlangıcında ilk örnek mümkünse tek eylemle tamamlanmalı. Kamerayı açmadan önce her oyun için “Dokunarak dene” düğmesi olsun.
- Başarısız bir denemenin ardından yalnız ilgili adım yinelensin. Küçük çocuklarda sonsuz koşu, kayıp serisi ve rastgele ödül baskısı kullanılmasın.
- Üç öncelikli prototip **074, 040 ve 071**. Aynı kontrol altyapısıyla sırasıyla zamanlama, geometrik yerleştirme ve iş bölümü denenebilir.

<a id="cihaz"></a>
## 08 · iOS, Android ve diğer cihazlar

### 8.1 Uyum matrisi

Bu tablo hedef kapsamdır. Donanım, işletim sistemi, tarayıcı ve sürüm kaydedilmeden bir platforma “tam destek” etiketi verilmez.

| Cihaz ve tarayıcı | Ana kontrol | Kritik kontrol | Alternatif |
|---|---|---|---|
| iPhone · Safari ve ana ekrandan açılış | Dokunma, ön kamera | Güvenli ekran kenarları, dikey/yatay, ses başlangıcı, kilitle ve geri dön | Dokunma, avatar, sonuç kartı |
| iPad · Safari | Geniş dokunma bölgeleri | İki dokunuş, bölünmüş ekran, Bluetooth klavye | Sıralı iki kişi |
| Android telefon ve tablet · Chrome, Samsung Internet | Dokunma ve el takibi | Düşük bellek, kamera değişimi, izin reddi, uzun yük ve ses gecikmesi | Düşük çizim kalitesi ve sabit arka plan |
| Windows · Edge, Chrome, Firefox | Fare, klavye ve isteğe bağlı kamera | Harici kamera, odak sırası, yüzde 200 büyütme | Klavyeyle tam oynama |
| macOS · Safari ve Chrome | İzleme dörtgeni, klavye ve kamera | Kamera oturumu, ses, tam ekran dönüşü | Fare veya klavye |
| Chromebook ve Linux | Klavye, dokunma, uyumlu kamera | Okul cihazı kısıtları, paylaşılan kullanıcı, çevrimdışı dönüş | Geçici misafir |
| TV, HDMI ve yansıtma | Bilgisayar veya telefon üzerinden kumanda | Görüntü gecikmesi, okunabilirlik, odak, sabit oturma mesafesi | Ekran yansıtma ve ok tuşları. TV kamerası varsayılmaz |
| Uygulama içi tarayıcı | Önce özellik denetimi | İzin, dosya kaydı veya paylaşım engeli | Sistem tarayıcısında açma seçeneği ve kamerasız oyun |

### 8.2 Teknik yapı

Mevcut Astro siteyi ve tarayıcı oyun motorunu koru. Yeni oyunlarda giriş, oyun kuralı, çizim ve skor kaydı birbirinden ayrı modüller olsun. Ortak bir kontrol arayüzü oluştur. Her oyun için bağımsız kamera açma, kayıt ve profil kodu yazılmasın.

| Katman | Sorumluluk | Önerilen kabul kuralı |
|---|---|---|
| Oyun kaydı | Kimlik, yaş, hedef, süre, sürüm, beceri, giriş türleri ve iki kişi politikası | Eksik çeviri, yinelenen kimlik ve yanlış varlık yolu derlemede yakalanır |
| Giriş | Kamera, dokunma, fare ve klavyeyi seç, taşı, bırak, geri al gibi ortak komutlara çevirir | Aynı komut dizisi aynı sonucu üretir |
| Görüntü | 2B çizim, çalgılar için isteğe bağlı 3B ve sanal sahne | Görüntü katmanı devre dışı kalsa da temel görev sürdürülebilir |
| Algılama | El konumu, gerekirse vücut veya maske | Ana sayfada model başlatılmaz. Her oyunda yalnız ihtiyaç duyulan model yüklenir |
| Ses | Ritim, geri bildirim ve sessiz mod | İlk kullanıcının eylemiyle başlar. Görsel karşılık her zaman mevcuttur |
| Geçmiş | Geçici, yerel veya yetkili aile hesabı | Depolama ve ağ hatası oyunu kilitlemez |
| Denetim | Yetişkin alanı, izin ve özellik seçimi | İzin geri alındığında açık medya izleri de durur |

**Kontrol akışı:** Özellik kontrolü → kontrol seçimi → gerekiyorsa izin → kısa kalibrasyon → oyun → duraklama veya bitiş → yerel sonuç → tercih edilmişse eşitleme. Ana sayfa kamera istemez. HTTPS ve kullanıcı izni gerektiren tarayıcı kamera erişimi için [K5] incelenmelidir.

**Sanal fon uygulaması:** Önce avatar modu ve oturarak seçim. İkinci aşamada cihaz içi segmentasyon modeli [K6] ile tek kişi maskesi. İlk pilotta tek model yükleme ölçülür. Ana iş parçacığı tıkanırsa desteklenen cihazlarda ayrı iş parçacığı ve tek bekleyen kare kullan. Eski kareleri kuyrukta biriktirme. Model yavaşsa maske güncellemelerini düşür, ardından avatara dön. Yeniden denemeyi oyuncu seçer.

**Önerilen performans hedefleri**

- Referans orta sınıf telefonda sık kullanılan dokunmatik oyunlarda en az 30 kare/saniye. Görüntü işleme daha seyrek çalışabilir. Ekrandaki hareketi çizmek için sonuçlar arasında yumuşak geçiş kullan.
- Önerilen ölçüm hedefi, dokunmadan geri bildirime 95. yüzdelikte 100 ms, el hareketinden ekrandaki tepkiye 200 ms. Ritim oyununda cihazın ses gecikmesini ayrı ölç. Yavaş cihazı puanla cezalandırma.
- Uzun görevler, kare süresi, ilk oynanabilir an ve model yüklenme süresini test cihazında ölç. İlk 10 saniye boyunca modele ulaşılamıyorsa oynanabilir alternatif önceden hazır olsun.
- Ana sayfada yalnız görünen animasyonları çalıştır. Sekme gizlenince oyun ve kayıt güvenli biçimde durur. Geri dönüşte kendiliğinden kamera kaydı başlamaz.
- Kurulabilir web uygulaması ikinci aşamadır. Çevrimdışı başlangıçta daha önce indirilen oyunları göster. Çocuk videosunu önbelleğe alma. Yeni sürümü tur ortasında etkinleştirme.
- Cihaz desteklemiyorsa bir skor kartı ver. Video oluşturma, dışa aktarma ve paylaşımı ayrı ayrı test et. Başarılı kayıt, başarılı sosyal paylaşım anlamına gelmez.

### 8.3 Bir oyunun tamamlanmış sayılması

- [ ] En az bir sessiz ve kamerasız çözüm yolu var. Fiziksel yer değiştirme gerekmiyor.
- [ ] Dokunma ve klavye ile ana görev tamamlanabiliyor. Sürükleme tek yöntem değil.
- [ ] Tek kişi, bilgisayar ve yerel iki kişilik roller tanımlı. Küçük yaşlarda yardımcı modu yeterli.
- [ ] Kamera reddi, düşük güven, oda maskesi kaybı ve sekme değişimi puan kaybettirmiyor.
- [ ] Matematik ve fen cevaplarını ikinci bir göz kontrol etti. Birden fazla doğru çözüme izin veriliyor.
- [ ] Hesap olmadan başlıyor. Geçmiş ilgili profile yazılıyor. Silme ve aktarım testleri geçti.
- [ ] 320, 375, 390, 768, 1024 ve 1440 CSS piksel genişliklerinde yatay taşma yok. Dokunma hedefi ürün hedefi olarak en az 48×48 CSS piksel.
- [ ] Hareketi azalt tercihi, ses kapatma, renk dışı ipucu ve görünür klavye odağı var.
- [ ] Gerçek iOS ve Android cihazında denendi. Masaüstü tarayıcı öykünmesi ayrı raporlandı.
- [ ] Günlük kaydı, test kanıtı, bilinen sınırlar, geri alma yolu ve deneme bağlantısı var. Canlıya geçiş için açık onay alındı.

<a id="teslim"></a>
## 09 · 22'den 100'e teslim planı

### 9.1 Sayısal yol haritası

Her sıra önceki grubun kabul koşulları sağlandıktan sonra başlar. Yayımlanmış toplam, deneme sürümündeki beş oyun kabul edilene kadar 17'dir. Aşağıdaki kümülatif sayılar plan hedefidir.

| Aşama | Eklenecek kimlikler | Yeni | Toplam | Karar ölçütü |
|---|---|---:|---:|---|
| 0 · Mevcut sürüm | 018–022 | 5 | 22 | Oyun motoru, video izinleri, gerçek cihaz ve el izlemesi |
| 1 · Çeşitli pilotlar | 023, 035, 040, 045, 056, 063, 071, 074 | 8 | 30 | Basit keşif, matematik, fizik, kimya, sanal fon ve Poki incelemesinden üç etkileşim |
| 2 · Temel dersler | 024–034, 036–039, 041–044, 046 | 20 | 50 | Yaş grupları, ders içerikleri, yerel geçmiş ve aile profili pilotu |
| 3 · Bilim ve keşif | 047–055, 057–062, 064–068 | 20 | 70 | Model doğruluğu, düşük donanım ve avatar yedeği |
| 4 · Dil ve mantık | 069–070, 072–073, 075–085 | 15 | 85 | Dil başına içerik kontrolü, sekiz dilde menüler |
| 5 · Strateji ve takım | 086–100 | 15 | 100 | Yerel iki kişi, bilgisayar dengesi, bütün katalog regresyonu |

### 9.2 İlk dört çalışma paketi

| Paket | Teknik uygulama | Tasarım ve kalite | Bitiş kanıtı |
|---|---|---|---|
| A · Kararlı başlangıç | Testleri sırala, kamera ve dokunmayı ortaklaştır, medya çıkışını temizle | H03–H07, sürüm seçici, küçük kartların düzeltilmesi | Aynı sürümde tekrar koşuları ve gerçek cihaz raporu |
| B · Misafir geçmişi | Geçici mod, yerel profil deposu, tur kimliği, silme | Profil seçici, okunabilir sonuç, kardeş ve okul senaryosu | Hesapsız üç oyun, yeniden açma, silme ve başarısız depolama testi |
| C · Oyun şablonları | Nesne seçme, yerleştirme, yol çizme ve ritim düzenekleri | 023, 035, 040, 074 için oynanabilir örnekler | Kamera kapalı ve açıkken aynı yanıtlar ve aynı puanlar |
| D · Sanal sahne | Kişi maskesi, avatar, iki kişilik sırayla kontrol | 045, 056, 063, 071 ve yaşa uygun ipuçları | Sahne kaybında gerçek oda görünmeden görev tamamlanır |

### 9.3 Kalite ve iş bölümü

- **Ürün sahibi** hedef yaş, örnek oyun, kapsam ve yayın kararını verir. Ana dal değişikliği üretime çıkabiliyorsa taslak PR ile çalışılır.
- **ChatGPT için öneri** görsel dil, kapaklar, yaşa göre arayüz, örnek görevler, oyun akışı ve hata tekrar adımları.
- **Claude için öneri** oyun motoru, performans, giriş uyarlayıcıları, hesap eşitleme ve otomatik testler. Yeni görevler ortak kayıtta teyit edilir.
- **Alan uzmanları** ders doğruluğunu, dil doğallığını ve çocuk verisine ilişkin ülkeler arası yükümlülükleri inceler. Küçük yaş denemeleri ebeveyn gözetimli ve kayıtsız yürütülür.
- Ortak dosyada tarih, kişisel bilgileri ayıklanmış talep, sorumlu, kapsam, durum, deneme URL'si, testler ve sonuç aynı kayıtta tutulur. Deneme ortamında gerçek aile hesabı, gerçek çocuk verisi veya aktif reklam kullanılmaz.

### 9.4 İlk sürümün karar panosu

| Ölçüm | Pilot hedefi | Başarısızsa yapılacak |
|---|---|---|
| Kamerasız tamamlama | Pilotların 8/8'i | Alternatif kontrol eklenene kadar ilgili oyunu beklet |
| Hatalı skor tekrarı | 100 tekrar gönderimde 0 çift kayıt | Kimlik ve eşitleme kurallarını düzelt |
| Yanlış profile aktarım | 0 | Hesaba aktarmayı kapat |
| Maske hatasında gerçek arka plan | Avatar/kayıt yüzeyinde 0 kare | İlgili özelliği kapat, yalnız avatar kullan |
| Eğitim doğruluğu | Onaylı test örneklerinin tamamında geçerli çözümler | İçerik paketini geri çek |
| İlk görev anlaşılabilirliği | Gözetimli pilotta 10 denemenin en az 8'inde ek açıklama olmadan ilerleme | Yönergeyi kısalt, örnek hareketi iyileştir |

**İlk karar önerisi:** 22 oyunluk sürümü sabitle. Misafir geçmişini kur. İlk sekiz prototipte kamera ve dokunmanın eşdeğer olduğunu göster. Hesap eşitlemesini ayrı deneme dalında ilerlet. Amaç 100 farklı ve kullanılabilir oyundur. Aynı oyunun yalnız renk, dil veya bölüm değişikliklerini ayrı oyun gibi sayma.

<a id="kaynak"></a>
## 10 · Kaynaklar ve deneme adresleri

İnceleme tarihi 22 Aralık 2026. Canlı sayfalar ve deneme dalları sonradan değişebilir.

- [Canlı Türkçe site](https://huppio.pages.dev/tr/) · [22 oyunlu deneme dalı](https://claude-project-thread-i7ip0r.huppio.pages.dev/tr/) · [Ortak çalışma günlüğü](https://github.com/fuatsevinc/Huppy/blob/koordinasyon/ILETISIM.md)
- [İncelenen müzik sürümü](https://github.com/fuatsevinc/Huppy/tree/66be8b4c7b65abb960ce228a1df0e8ea0b3ef877) · [Oynatıcı kodu](https://github.com/fuatsevinc/Huppy/blob/66be8b4c7b65abb960ce228a1df0e8ea0b3ef877/src/engine/player.js) · [Tarayıcı testleri](https://github.com/fuatsevinc/Huppy/blob/66be8b4c7b65abb960ce228a1df0e8ea0b3ef877/tests/browser.mjs)
- [Poki ana sayfası](https://poki.com/) · [Poki popüler oyunlar](https://poki.com/en/popular). Dokuz oyun sayfasının bağlantıları 07. bölümde.
- K1 · [DSÖ, beş yaş altı çocuklarda fiziksel etkinlik, hareketsiz zaman ve uyku](https://www.who.int/news-room/detail/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more)
- K2 · [W3C, WCAG 2.2](https://www.w3.org/TR/WCAG22/) — erişilebilirlik, hareket ve giriş seçenekleri.
- K3 · [EUR-Lex, AB Genel Veri Koruma Tüzüğü](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- K4 · [MDN, tarayıcı depolama sınırları ve verilerin silinmesi](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- K5 · [MDN, getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- K6 · [Google AI Edge, tarayıcıda görüntü segmentasyonu](https://developers.google.com/edge/mediapipe/solutions/vision/image_segmenter/web_js) — değerlendirme için teknik referans. Huppio'da entegrasyon test edilmedi.

