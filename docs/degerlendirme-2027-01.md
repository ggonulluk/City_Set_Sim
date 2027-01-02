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

## Yapılanlar (1-6. bulgu)
- **Hata koruması** (`ui/hataKoruma.ts`, `HATA_KORUMA.acik`): tek hatada oyun sürer; 30 kare üst üste hata gelirse durur, "Yeniden aç" kartı çıkar. Hatalı durumda kayıt yapılmaz. Üç dakika içinde yine durursa şehri kenara koyup yeni şehirle açma da sunulur.
- **Kayıt yapılamıyorsa** oturumda bir kez söylenir, şehri dosyaya saklama düğmesiyle.
- **Açılamayan şehir** silinmez, "Açılamayan şehir" olarak Şehirlerim'de kalır; varsa önceki şehir tek düğmeyle açılır.
- **Kayıt denetimi** (`sim/kayitDenetim.ts`): tek bozuk sayı onarılır, okunamayan bina atlanır, temel katman ya da harita boyu (8-128) bozuksa reddedilir. Dosya en çok 20 MB; dosyadaki şehir önce ayrı bir kopyada bir oyun saati çalıştırılır.
- Yeniden deneme: 420 bozuk kayıtta sonradan çöken ya da sayısı bozulan yok (önce 448'de 18).
- **Doku sızıntısı** (6. bulgu): arazinin boya dokusu kapanışta bırakılmıyordu (normal haritada 0,25 MB, büyükte 1 MB). Düzeltildi; 5 yüklemede doku sayısı sabit.
- Yapılmadı: 9 (iki sekme). Düğme ve menü hataları karta düşmez, yalnızca oyun döngüsü korunur.

## Telefon ölçümü (7. bulgu; iPhone, iOS 27, Chrome, 402×690, deneme şehri 3.394 nüfus)
| Görünüm | Orta: kare/sn (en uzun kare) | Yüksek: kare/sn (en uzun kare) |
|---|---|---|
| Yakın | 53 (282 ms) | 60 (25 ms) |
| Mahalle | 52 (389 ms) | 54 (285 ms) |
| Uzak | 60 (23 ms) | 60 (19 ms) |
| Gece | 59 (133 ms) | 60 (29 ms) |
| Yağmur | 59 (70 ms) | 55 (34 ms) |

- Karelerin %95'i 17 ms (Yüksek yağmurda 22 ms); kare başına JavaScript 2-4 ms. Düşen ortalamalar birkaç tek takılmadan geliyor, sürekli yavaşlıktan değil.
- **4,5 sn donma** ölçümün ilk geçişinde. Nedeni ölçüm ekranının gölgeyi açması (oyunda varsayılan kapalı): gölge açılınca ve Orta ↔ Yüksek arasında ilk geçişte gölgelendirici programlarının hemen hepsi yeniden derleniyor. İlk yorumdaki "telefon Yüksek ayardaydı" çıkarımı yanlıştı; ölçüm Yüksek'e geçişin kendi karesini saymıyordu, "geçişte 19 ms" bu yüzden küçük.
- **Düzeltildi** (`src/render/duzeyGecis.ts`, `DUZEY_GECIS.acik`): eski görüntü sürerken programlar parça parça hazırlanır, sonra geçilir. Ekran kartsız tarayıcıda en uzun kare: gölge açma 2.759 → 521 ms, Orta → Yüksek 2.181 → 472 ms (orada sıradan kare zaten 150 ms). Telefonda henüz denenmedi.
- Ölçüm gölge açıkken yapıldı; gölgesi kapalı oyun bundan ağır değildir.
- Tek takılmaların (282-389 ms) nedeni bilinmiyor. Ölçüm artık takılan karenin hesap ve çizim süresini ve o anda değişenleri yazıyor.
- Ölçümün kusuru: ilk sahnede uzun geçiş ölçülen süreden yiyor (5 sn yerine yaklaşık 2 sn ölçüldü), o yüzden 53 olduğundan düşük. Düzeltildi.
- Ölçülmedi: ikinci ölçüm (ısınma), eski ya da ucuz telefon, tablet, 128 harita, bellek.

### Düzeltmeden sonra (aynı iPhone, sürüm d12863c): büyük ölçüde GEÇERSİZ (SORULAR 333)
- Ölçüm ekranında sayaçları sıfırlayan satır açıklama işaretinin arkasında kalmıştı. Yalnızca ilk ölçümün ilk sahnesi (Orta · Yakın) gerçekten ölçüldü; öteki 39 sonuç onun kopyasıydı.
- Geçerli: Orta · Yakın 60 kare/sn, takılma 0. Geçişte en uzun kare 4.522 → 226 ms (bu sayaç ayrı sıfırlanıyordu).
- Geri alınan sonuçlar: "40 sahnede 60 kare/sn", "ısınma yok", "kısa takılmalar yinelenmedi". Bunlar ölçülmedi.

### Düzeltilmiş ölçüm ekranıyla iPhone (sürüm 962f9fc, 1 ölçüm, gölge açık)
| Görünüm | Orta: kare/sn (en uzun kare) | Yüksek: kare/sn (en uzun kare) |
|---|---|---|
| Yakın | 60 (27 ms) | 60 (31 ms) |
| Mahalle | 60 (22 ms) | 50 (111 ms) |
| Uzak | 60 (20 ms) | 43 (54 ms) |
| Gece | 60 (33 ms) | 59 (35 ms) |
| Yağmur | 59 (27 ms) | 56 (33 ms) |

- Orta'da takılma yok. Geçişlerde en uzun kare 59 ms (ilk ölçümde 4.522 ms).
- Yüksek'te dört takılma (52-111 ms): hesap 0-2 ms, çizim komutları 2-9 ms, şehirde değişiklik yok. Süre bizim hesapta değil; ekran kartı ya da telefonun kendisi olabilir, kanıtlanmadı.
- Yüksek · Uzak ilk ölçümde 60'tı, şimdi 43. Tek ölçümle neden söylenemez (ısınma, arka plan, ekran kartı sınırı).

### Redmi Note 13 Pro (Adreno 710, Android Chrome; sürüm 704e5ce, 1 ölçüm, gölge açık)
| Görünüm | Orta: kare/sn (en uzun kare) | Yüksek: kare/sn (en uzun kare) |
|---|---|---|
| Yakın | 55 (67 ms) | 42 (50 ms) |
| Mahalle | 59 (42 ms) | 41 (75 ms) |
| Uzak | 60 (25 ms) | 33 (67 ms) |
| Gece | 57 (50 ms) | 33 (75 ms) |
| Yağmur | 58 (33 ms) | 36 (58 ms) |

- Orta'da bir takılma: yeni bina çıktı, hesap 50 ms. Yüksek'te 18 takılma; 13'ünün dökümü var, biri yeni bina (hesap 58 ms), çoğunda şehirde değişiklik yok.
- Geçişte en uzun kare: gölge açılırken 616 ms, Orta → Yüksek 599 ms.
- **Yeni bina karesi, kod dökümü (745 binalı deneme şehri, bu ortamda, yapay tetikle):** ek hesap yaklaşık 13 ms. Bina görünümü 6,7 (yarısı köy bilgisi için hizmet kapsamının yeniden hesabı, 2,3'ü bütün binaların yerleştirilmesi), bölge çizimi 2, ekran kartına yollama 2, kalanı dağınık. Tek bina için bütün şehrin görünümü aynı karede yenileniyor.

### Redmi Note 8 Pro (2019, Mali-G76, Android Chrome; sürüm 7eaab3d, aynı hata)
- Geçerli olan yalnızca Orta · Yakın (gölge açık): 38 kare/sn, 5 saniyede 7 takılma, en uzun 83 ms, kare başına hesap 14 ms (iPhone'da 2-3).
- Takılan dört karenin ikisinde şehirde yeni bina çıkmıştı ve süre hesapta geçti (56 ve 74 ms).
- Geçişte en uzun kare: gölge açılırken 984 ms, Orta → Yüksek 1.165 ms.
- Öteki görünümler ve Yüksek yeniden ölçülecek.

## Belgelerdeki çelişkiler
**Düzeltildi (2027-01-01).** Aşağıdaki liste bulunduğu hâliyle durur.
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
