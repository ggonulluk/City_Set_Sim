# Sağlık ocağı (SORULAR 253)

**Durum (2026-12-28): plan ve taslak hazır, onay bekliyor. Oyun kodu yazılmadı.** Taslak: `docs/gorsel-saglik-taslak.png`.

## Bugün
- Evler 2. seviyeye çıkarken sağlık ister. Bunu karşılayan tek yapı hastane: 4 kare, 🪙2.500, bakım 300, 100 nüfusta açılır. Aynı aşamadaki okul 🪙1.000.
- Köydeki evler 1. seviyeyi geçmez, bu yüzden köyde sağlık hiçbir şeyi durdurmaz. Muhtarlık kartının ihtiyaç listesinde de sağlık yok.

## Ölçüm
Küçük, dengeli, bütçeli şehir: 39 ev, 8 oyun günü, 2 farklı rastgele başlangıç. Sağlık yapısı mahallenin kenarında, yani zor yerde.

| Sağlık | Kapsanan ev | 2. seviye ev | Sağlık bekleyen | Nüfus | Günlük net |
|---|---|---|---|---|---|
| Yok | 0 | 0 | 30 | 156 | 🪙184 |
| Ocak, yarıçap 5 | 4 | 3-4 | 26 | 180-188 | 🪙226-252 |
| Ocak, yarıçap 7 | 21 | 9-10 | 12 | 228-236 | 🪙379-404 |
| Ocak, yarıçap 9 | 30 | 9-10 | 8 | 228-236 | 🪙380-404 |
| Hastane, yarıçap 14 | 39 | 20 | 0 | 316 | 🪙446 |

- Şikâyet doğru: sağlık yapısı olmadan şehir 2. seviyeye hiç geçemiyor.
- Yarıçap 5 çok kısa. 7 ile 9 arasında büyümede fark çıkmadı; 9 yalnızca bekleyen ev sayısını azalttı.
- Hastane yine belirgin güçlü kalıyor, gereksizleşmiyor.
- Ölçülmeyen: yarıçap 8, büyük şehir ve 3. seviyeye geçiş. 1. adımda ölçülecek.

## Öneri
**🩺 Sağlık ocağı:** 1 kare, 🪙600, bakım 80, baştan açık, yarıçap 8 (ölçümle kesinleşir).
- **2. seviye ev:** sağlık ocağı yeter, hastane de olur.
- **3. seviye ev (apartman):** hastane ister. Bunun için yalnızca hastanenin verdiği ayrı bir ihtiyaç gerekir.
- Hastane sağlık ocağının işini de görür. Kurulu şehirde hiçbir ev ihtiyacını kaybetmez, seviye düşmez.
- Hastanenin fiyatı, menzili ve 100 nüfus kilidi değişmez.
- **Köy:** muhtarlık listesine “Sağlık ocağı” girer. Kırsala kurulunca kendiliğinden köy görünümünü alır, patika yeter.
- **1900 ve 1950:** adı ve görünümü “Dispanser”. Sağlık ocakları 1961’de çıkan yasayla kurulmaya başladı.
- **Kapatma:** `SAGLIK_OCAGI.acik: false` eski kuralı getirir; testle denetlenir.

## Çelişki denetimi
| Bulunan | Çözüm |
|---|---|
| Tamamlanmış köyler listeye yeni madde girince “eksik” olur, ürün ödülünü kaybeder. | Daha önce kutlanmış köy (`kutlandi`) ödülünü korur; sağlık ocağı orada yalnızca öneri olarak görünür. |
| 3. seviyeye çıkmak bugün zaten sağlık ister, yani hastanesiz şehirde olmaz. | Kural sertleşmiyor; ocak yalnızca 2. seviyeyi kolaylaştırıyor. |
| Yaklaşık 10 yerde “hastane kur” deniyor (ihtiyaç, danışman, görev, komşu, rozet, istek). | Cümleler yapıya göre ayrılır. Yeni sesler paket 07’ye girer. |
| İhtiyaç oku ve halkası yanlış yapıyı gösterebilir (banka uyarısındaki hata, 217). | 2. seviye için ocağın kısa menzili, 3. seviye için hastaneninki gösterilir. |
| Mahalle yıldızı ve takım gücü sağlığa bakıyor. | Sağlık ocağı yeter. |
| Hasta komşu olayında ambulans hastaneden çıkıyor. | Yakında hastane yoksa sağlık ocağından çıkar. Ocak bu yüzden yol ister; köyde patika yeter. |
| Görev Modu şehri hastaneye göre kurulu. | Değişmez. |

## Yan bulgular
- **Kırmızı haç:** hastanenin çatısında kırmızı haç var. Bu işaret Cenevre Sözleşmeleri ile korunur; oyunlardan kaldırılmasının istendiği örnekler var. Hukuki görüş değildir. Yeni yapıda kalp kullandım; hastanenin işareti için karar E.
- **Denge testi:** `tests/butce-denge.test.ts` içindeki ilk şehrin su kulesi yolun üstüne denk geldiği için kurulmuyor, yani test susuz bir şehri ölçüyor. 1. adımda düzeltilir, sınırlar yeniden ölçülür.

## Kararlar (onay bekliyor)
- **A.** 2. seviyeye sağlık ocağı yetsin, 3. seviye hastane istesin.
- **B.** 🪙600, bakım 80, baştan açık, yarıçap 8.
- **C.** Köy listesine girsin; kutlanmış köyler ödülünü korusun.
- **D.** 1900 ve 1950’de adı “Dispanser” olsun.
- **E.** Hastanenin kırmızı haçı da kalp ya da “H” harfi olsun. Önerim “H”: uzaktan okunur ve ocaktan ayrılır.

## Sıra (her biri ayrı commit, ayrı birleştirme)
1. Yapı, kural, cümleler, denge testi ve yarıçap ölçümü.
2. Köy: liste, köy modeli, kutlanmış köyün korunması.
3. Ambulans, Dispanser ve hastane işareti.
