# Otobüs durağı ve yolcu planı (SORULAR 169 = Not 128 + 129)

Taslak görsel: `docs/gorsel-otobus-taslak.png`. Kararlar onaylandı (2026-12-23): A evet, B önerildiği gibi (2 kare, sayılır), C kendiliğinden, D evet. **1. adım yapıldı** (`docs/gorsel-otobus-duragi.png`), **2. adım yapıldı** (`docs/gorsel-otobus-yolcu.png`), **3. adım yapıldı** (`docs/gorsel-ray-yolcu.png`). Plan bitti.

## Bugün
- Belediye otobüsü var ama durağı yok: rastgele bir ev ile dükkân arasında gider, varınca kaybolur.
- Otobüsün araba azaltma payı durağa bağlı değil: belediye başına %5, en çok %15 (`traffic.transitShare`).
- Yayalar ray duraklarına yürüyor ama varınca kayboluyor (Not 122). Biniş ve iniş yok.

## Ölçüm (deneme şehri, 3.280 nüfus, tek koşu)
| Durak (en iyi yerlere) | 2 | 4 | 6 | 10 | 16 |
|---|---|---|---|---|---|
| 2 kare yürüme | %14 | %24 | %34 | %50 | %69 |
| 3 kare yürüme | %23 | %40 | %54 | %78 | %94 |

Bugün raylı duraklara yakın evler: %27.

| 1,5 oyun günü | Otobüsler durmadan | 10 durakta 3 sn bekleyerek |
|---|---|---|
| Biten yolculuk | 1.076 | 1.053 |
| Akıcılık | 0,37 | 0,33 |
| Sokaktaki belediye otobüsü (ortalama) | 16,6 | 19,3 |

Duran otobüs arkasındakini bekletiyor, etkisi küçük (yaklaşık %2). Tek koşu olduğu için kesin sayı değil; 1. adımda bekçi testle tekrar ölçülecek.

## Öneri: üç adım, ayrı ayrı main'e

### 1. Durak ve duran otobüs
- Ulaşım > Yollar'da 🚏 **Otobüs durağı**. Yola dokununca kurulur, yolun iki yanına sundurma gelir (tek yönlü yolda bir yana). 🪙 100, belediyeyle birlikte açılır.
- Şehirde birbirine yolla bağlı en az iki durak olunca belediye otobüsleri duraktan durağa dolaşır, her durakta 2-3 saniye bekler. Hat çizmek gerekmez; sıra kendiliğinden kurulur.
- Durak yokken otobüsler bugünkü gibi gider: eski şehirlerde bir şey kaybolmaz.
- Durağa yakın evler otobüse daha çok biner, arabalar azalır.
- Çağa göre görünüm: 1900 ve 1950'de ahşap ya da demir direkli sade durak.

### 2. Yolcular
- Durağa yürüyen insan orada bekler (görünen en çok 4 kişi, kalanı sayı).
- Otobüs durunca binerler; başka durakta iner, yakındaki işe ya da dükkâna yürürler.
- Yolcuya dokununca kamera izler: durağa yürüyor → otobüse bindi → indi.
- Durağa dokununca kart: kaç kişi bekliyor, bugün kaç kişi bindi.

### 3. Tren, tramvay ve metro
- Aynı biniş ve iniş ray duraklarında. Metroda insanlar girişte kaybolur, öbür girişten çıkar.

## Çelişki denetimi (bulunanlar)
- **Arabasız gün:** düğme evlerin %30'u durağa yakınsa açılıyor. Otobüs durağı sayılırsa 6 ucuz durak yeter, ray kurmaya gerek kalmaz (karar B).
- **Durak görevleri ve danışman:** "durağa uzak evler" hesabı ve `durakEylem` bugün yalnızca ray durağı ve tramvay öneriyor. Otobüs durağı gelince ray olmayan yerde önce onu önermeli; "Burada ray yok" cümlesi gereksizleşir.
- **İki kez sayma:** hem ray durağına hem otobüse yakın ev bir kez sayılmalı, pay raylınınki olur.
- **Ad karışıklığı:** "Ray durağı" ile "Otobüs durağı" ayrı öğeler. Danışmandaki 🚏 simgesi ikisini birden anlatır.
- **Konamayacağı yerler:** kavşak, köprü, tünel, otoyol, yaya geçidi, ray durağı olan kare. Oyuncu nedenini duyar.
- **Altındaki yol değişince:** yol yıkılır, otoyola çevrilir ya da kareye kavşak gelirse durak da kalkar, parası geri verilir. Yık, Geri al ve kayıt bunu bilmeli.
- **Yol lambası:** aynı kaldırımda; durak karesinde lamba çizilmez.
- **Trafik:** otobüs durakta beklerken kavşağı kapatmamalı; durak kavşağın hemen çıkışındaysa bekleme kısalır.
- **Otobüs izleme isteği ve takip:** otobüs duraktan sonra aynı otobüs olarak sürmeli, yoksa takip her durakta biter.
- **Gece:** otobüsler 23.00-06.00 arası yok; bekleyenler eve döner, durakta kimse kalmaz.
- **Performans:** yeni araç yok, yaya tavanı aynı. Bekleyen figürler uzakta çizilmez.
- **Telefon:** Ulaşım şeridine bir öğe daha eklenir; şerit kayar.
- **Ses:** yaklaşık 10 yeni cümle, paket 05'e eklenir.

## Kararlar (onaylandı)
- A. Otobüsün payı: bugünkü belediye payı kalsın, duraklar üstüne eklesin mi? **Öneri: evet.** Eski şehirler bir şey kaybetmez, ilk durak hemen işe yarar.
- B. Otobüs durağı "durağa yakın evler" ölçüsüne sayılsın mı? **Öneri: evet, ama 2 kare uzaklıkla** (tramvay 3, tren 4). Arabasız gün böylece küçük şehirde de açılır; ray daha uzaktan insan topladığı için değerini korur.
- C. Hattı oyuncu mu çizsin, kendiliğinden mi kurulsun? **Öneri: kendiliğinden.** Küçük çocuk için yalın; hat çizme ileride 12+ için eklenebilir.
- D. Üç adım ayrı ayrı main'e. **Öneri: evet.**
