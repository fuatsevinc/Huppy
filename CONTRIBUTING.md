# Birlikte çalışma

1. Her iş için `main` dalından yeni bir dal aç: `oyun/kaleci`, `duzelt/ses` gibi.
2. Değişikliği yap, `npm test` ve `npm run build` çalıştır. Oyun ekranına dokunduysan `npm run test:tarayici` de çalıştır.
3. GitHub'da pull request aç. Otomatik kontrol geçince ötekiniz okuyup onaylar, sonra birleştirilir.

Kurallar:

- `main` her zaman yayınlanabilir durumda kalır, oraya doğrudan gönderim yapılmaz.
- Oyunları gerçek elle, bir telefonda ve bir bilgisayarda dene. Testler zorluğu ölçemez.
- Kamera görüntüsünü, el ve vücut noktalarını ya da sesi dışarı gönderen kod eklenmez. Gizlilik sayfası bunun sözünü veriyor.
- Yeni bir dış adrese istek atan kod (ölçüm, yazı tipi, reklam) önce konuşulur, gizlilik ve çerez sayfaları aynı pull request'te güncellenir.
- Parola ve gizli anahtar depoya konmaz.
