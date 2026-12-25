# Gönüllü ödeme ve sponsorluk

Fuat'ın kararları (25 Aralık 2026): gelir gönüllü ödeme ve sponsorluktan gelsin, kimse bir rakama zorlanmasın, PayPal ve kartla ödensin, fatura kesilsin. Adı "bağış" değil "ödeme" olsun. Kaynaklar aynı gün okundu, vergi danışmanlığı değildir.

## Nasıl görünür

- Ayrı bir sayfa. Bağlantısı sayfa altında durur, oyun ekranında ve oyun sonunda durmaz.
- Hazır seçili tutar olmaz. Ödeme tek seferliktir.
- Ödeme yapan ek oyun, rozet ya da ayrıcalık almaz.
- Ödeme sağlayıcısının sayfası yalnızca bir yetişkin düğmeye basınca açılır. Siteye sağlayıcının kodu konmaz, böylece ödeme yapmayan ziyaretçinin bilgisi gitmez.

## Ödeme yolu: Stripe ödeme bağlantısı (öneri)

- Tek bağlantıda kart ve PayPal birlikte sunulur. PayPal, Almanya'daki Stripe hesaplarında ve ödeme bağlantılarında çalışır, PayPal iş hesabı ayrıca gerekir ([Stripe](https://docs.stripe.com/payments/paypal)).
- Tutarı ödeyen yazar ([Stripe](https://docs.stripe.com/payments/checkout/pay-what-you-want)).
- Ödemeden sonra faturayı Stripe keser. Bu, işlem başına tutarın %0,4'ü kadar ek ücrettir ([Stripe](https://support.stripe.com/questions/pricing-for-post-payment-invoices-for-one-time-purchases-via-checkout-and-payment-links)).
- "Ödeme" adı burada da doğru: Stripe "bağış"ı yalnızca belirli bir hayır amacı için kabul ediyor, bahşişi ise verilmiş bir hizmet ya da içerik için ([Stripe](https://support.stripe.com/questions/requirements-for-accepting-tips-or-donations)).

## Vergi

- **Gelir vergisi:** Berlin-Brandenburg vergi mahkemesi, bir blog yazarına okurların gönüllü ödemelerini vergiye tabi işletme geliri saydı (12 Haziran 2025, 14 K 14067/24, [özet](https://www.iww.de/pfb/steuern-und-recht-aktuell/freiberufliche-einkuenfte-freiwillige-spenden-fuer-internetblogs-sind-steuerpflichtige-betriebseinnahmen-n173089)). Dava üst mahkemede (VIII R 18/25).
- **KDV (Umsatzsteuer):** Karşılığında bir şey verilmeyen blog desteğinde KDV doğmadı (25 Nisan 2025, 2 K 2085/21, [özet](https://www.ebnerstolz.de/de/unser-angebot/leistungen/steuerberatung/umsatzsteuer/umsatzsteuer-freiwillige-zahlung-website-91851.html)), yayıncıya verilen destekte doğdu (Düsseldorf, 1 K 2812/19 U). Üst mahkeme karar vermedi (V R 10/25, [durum](https://www.etl.de/aktuelles/donations-an-influencer-2026-steuerpflichtig/)). "Ödeme" adı ve fatura, bunun oyunların karşılığı sayılıp KDV'ye girme olasılığını artırabilir. Bu bizim yorumumuz.
- **Küçük işletme (§ 19 UStG):** Önceki yılın cirosu 25.000 €'yu, içinde bulunulan yılınki 100.000 €'yu geçmiyorsa KDV alınmaz ([IHK Hannover](https://www.ihk.de/hannover/hauptnavigation/recht/steuerrecht/umsatzsteuer/kleinunternehmer-im-ust-5213920)). Aynı kişinin bütün işleri birlikte sayılır.

## Açmadan önce

1. Vergi danışmanına sorulacak: Fuat bugün KDV'li mi, küçük işletme mi? Faturaya KDV yazılacak mı, başka ülkeden ödeyende ne olacak? Mevcut Gewerbe kaydı yeter mi?
2. Fuat Stripe ve PayPal iş hesabını açar, fatura bilgisini girer, ödeme bağlantısını oluşturur.
3. Yayın ilkeleri, gizlilik, ailelere bilgi ve kullanım koşulları aynı değişiklikte güncellenir.
4. Android ve iOS uygulamasında ödeme düğmesi olmaz. Mağazaların ödeme kuralları ayrıca incelenmeden eklenmez.
