# Birlikte çalışma

1. Her iş için varsayılan daldan (şu an `claude/project-thread-wfxere`) yeni bir dal aç: `oyun/kaleci`, `duzelt/ses` gibi.
2. Değişikliği yap, `npm test` ve `npm run build` çalıştır. Oyun ekranına dokunduysan `npm run test:tarayici` de çalıştır.
3. GitHub'da pull request aç. Otomatik kontrol geçince ötekiniz okuyup onaylar, sonra birleştirilir.

Kurallar:

- Varsayılan dala giren her şey kendiliğinden yayınlanır. Bu yüzden her zaman çalışır durumda kalır ve değişiklikler pull request ile girer.
- Yapay zekâ araçları [AGENTS.md](AGENTS.md) kurallarına uyar ve `koordinasyon` dalındaki `ILETISIM.md` üzerinden haberleşir.
- Oyunları gerçek elle, bir telefonda ve bir bilgisayarda dene. Testler zorluğu ölçemez.
- Kamera görüntüsünü, el ve vücut noktalarını ya da sesi dışarı gönderen kod eklenmez. Gizlilik sayfası bunun sözünü veriyor.
- Yeni bir dış adrese istek atan kod (ölçüm, yazı tipi, reklam) önce konuşulur, gizlilik ve çerez sayfaları aynı pull request'te güncellenir.
- Parola ve gizli anahtar depoya konmaz.
