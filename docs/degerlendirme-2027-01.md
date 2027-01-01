# Genel değerlendirme (2027-01-01, SORULAR 322)

Kod değişmedi. Aşağıdakiler ya denendi ya da kodda okundu; hangisi olduğu yazılı.

## Ölçümler
| Konu | Sonuç |
|---|---|
| Simülasyon (deneme şehri, 3.400 nüfus) | adım ortalama 0,54-0,61 ms, en uzun 16 ms; iki oyun türünde 11-12 oyun ayı boyunca hata, geçersiz sayı ya da kayıt farkı yok |
| Kayıt | 297 KB; yazma 9 ms, okuma 17 ms |
| Kare başına JavaScript (yazılımla çizen tarayıcı, 400×300) | ortanca 5-6 ms, %95'i 8-15 ms. Ekran kartının yükü bu ölçümde yok |
| İnen kod | 2,6 MB (sıkışmış 0,8 MB); konuşma sesleri gerektikçe iner |
| Testler | 1.577, hepsi geçiyor |
| `npm audit` | 0 açık |

## Bulgular
| No | Önem | Bulgu | Nasıl bulundu |
|---|---|---|---|
| 1 | Yüksek | Oyun döngüsünde hata olursa oyuncuya hiçbir şey söylenmez. Yapay hatada 6 saniyede 353 hata oluştu, zaman durdu, ekran sessiz kaldı. Genel hata yakalayıcı yok | denendi |
| 2 | Yüksek | Hata hâlindeyken sayfa kapanırsa `pagehide` yine kaydeder; aynı şehir olduğu için `onceki` yedeğine geçmez, son sağlam kayıt ezilebilir | kodda okundu |
| 3 | Yüksek | Otomatik kayıt başarısız olursa (depo dolu ya da kapalı) uyarı yok; uyarı yalnızca elle kayıtta var | denendi, kodda okundu |
| 4 | Orta | Otomatik kayıt bozuksa oyun sessizce yeni şehirle açılır. Eski kayıt `onceki` yuvasında durur ama söylenmez; iki yeni şehir sonra o da silinir | ilk kısmı denendi |
| 5 | Orta | Bozuk şehir dosyası: 448 denemenin 18'i kabul edilip sonra hata ya da geçersiz sayı üretti (para, zaman, görev, yol, bina alanları). Harita ve dosya boyu sınırı yok | denendi |
| 6 | Orta | Her şehir yüklemesinde bir doku bellekte kalır (7 yüklemede 26 → 33). Geometri ve JavaScript belleği sabit | denendi |
| 7 | Orta | Gerçek telefon ve tablette kare hızı, ısınma ve uzun oturum ölçülmedi; son günlerde 15 kadar ayrıntılı model eklendi | – |
| 8 | Düşük | Dosyadaki alanlara zararlı kod yazma denemesi 15 alanda çalışmadı; bütün alanlar denenmedi. CSP yok, GitHub Actions sürüm etiketiyle çağrılıyor | denendi |
| 9 | Düşük | İki sekmede aynı oyun açılırsa son kaydeden ötekini ezer | kodda okundu |
| 10 | Düşük | `main.ts` 4.009, `world.ts` 5.788 satır; `main.ts` doğrudan test edilmiyor, yalnızca ekran denemeleriyle görülüyor | kodda okundu |

## Belgelerdeki çelişkiler
- README, CLAUDE.md ve TASARIM bölüm 1 "6-10 yaş" diyor; karar 5-8, 9-11 ve 12+.
- TASARIM ilkesi "Zaman baskısı yok" diyor; Görev Modu'nda hafif zaman baskısı var.
- TASARIM 6.5 bina modeli için en çok 1.500 üçgen diyor; ayrıntılı yakın modellerin sınırı 4.500.
- Çizim çağrısı hedefi bilgisayarda 300'ün, tablette 150'nin altı; deneme şehrinde yüksek ayarda 270-313 ölçüldü, tablette ölçülmedi.

## Önerilen sıra
1. Hata koruması: hata yakalanır, son sağlam kayıt ezilmez, çocuğa sakin bir "Yeniden aç" ekranı çıkar.
2. Kayıt güvenliği: kayıt yapılamazsa bir kez uyarı; bozuk kayıtta "yedekten aç"; dosyaya boy ve alan denetimi.
3. Doku sızıntısı.
4. Telefon ve tablette ölçüm, gerekirse sadeleştirme.
5. Belge çelişkileri.
6. Yeni içerik: ancak bunlardan sonra.
