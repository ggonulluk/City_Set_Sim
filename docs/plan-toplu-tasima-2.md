# Toplu taşıma 2: vapur yolcusu, durak talebi, Otobüslerim (SORULAR 233)

Taslak görsel: `docs/gorsel-toplu2-taslak.png` (sayılar örnek; betik scratchpad `toplu-taslak.cjs`). **A-E önerildiği gibi onaylandı (2026-12-26).**

## Bugün
- Otobüs, tren, tramvay ve metroda yolcu bekler, biner, başka durakta iner. Vapurda yolcu yok.
- Durakta en çok 4-6 kişi bekler. Bu sınır sabit; nüfusa bakmaz.
- Otobüs sayısı kendiliğinden: durak başına 1, belediye başına en çok 6.

## Ölçüm (deneme şehri, 3.390 nüfus, 1 oyun günü; tek koşu, küçük farklar rastlantı olabilir)
| Deneme | Yolculuk | Gecikme | Ortalama araç | Dört duraktan binen |
|---|---|---|---|---|
| Bugün (3 otobüs) | 1.302 | 1,73 | 157 | 78 |
| 6 otobüs | 1.314 | 1,68 | 154 | 114 |
| Durakta en çok 8 kişi | 1.320 | 1,67 | 155 | 150 |

| Otobüs durağının payı | Ortalama araç | Gecikme |
|---|---|---|
| %0 | 159 | 1,67 |
| %5 | 145 | 1,57 |
| %15 (bugünkü üst sınır) | 133 | 1,56 |

Bulgular:
1. **Otobüs eklemek bugün trafiği azaltmıyor.** Pay yalnızca durağa yakın evlere bakıyor.
2. **Pay işlerse ölçü "daha az araba" olmalı.** Yolculuk sayısı artmıyor, çünkü insanlar arabaya binmiyor. En iyi durumda araç 159 → 133.
3. **Deneme şehrinde etki küçük kalır:** dört durağın ikisinin 2 kare yakınında hiç ev yok, durak payı yalnızca %2,1. İki iskelenin 4 kare yakınında da ev yok. Durakların yeri de düzeltilmeli.
4. **Yer var:** yaya sayısı ortalama 115, en çok 179 (tavan 200). Yolcular bu tavanın içinde kalır, çizilecek yeni figür eklenmez.

## Sıra (SORULAR 236 ile genişledi)
1 vapur yolcusu ✅, 2 aktarma ✅, 3 gerçek durak talebi ✅, 4 Otobüslerim ✅, 5 tren garı ve Haydarpaşa Garı.

**Aktarma:** yolcu bir araçtan inince yakındaki başka hattın durağına yürür ve ikinci araca biner (yapıldı; en çok 3 biniş, çünkü otobüs + vapur + otobüs 3 biniştir). Böylece yanında ev olmayan iskele de otobüsle beslenir.

**Tren garı ve Haydarpaşa:** önce taslak görsel, sonra kod. Tren garı her haritada kurulan istasyon binası, Haydarpaşa yalnızca İstanbul haritasında ikonik yapı. Taslak ve kararlar: `plan-tren-gari.md`.

## İlk öneri: üç adım, her biri ayrı commit, ayrı kapatma anahtarı, ayrı main

### 1. Vapur yolcusu ✅
- Yapıldı: `sim/vapur.ts` (tarife oyun saatinden), `VAPUR.yolcu` (`acik: false` kapatır), `docs/gorsel-vapur-yolcu.png`. Deneme şehrinde tek koşuda iki iskeleden günde 9 ve 7 kişi bindi; araba sayısı değişmedi (154), çünkü payı bu adım değiştirmez.
- İskeleye yürür, sırada bekler, vapur yanaşınca biner, karşı iskelede iner, işine yürür. Takipte aynı kişi kalır.
- Vapurun yeri bugün yalnızca görüntüde hesaplanıyor. Saf bir tarifeye (`sim`) taşınır, görüntü onu okur. Vapurların hareketi değişmez.
- Deneme şehrinde iskelenin yakınına ev ya da iş yeri gerekir.

### 2. Gerçek durak talebi ✅
- Durağın isteği yakın evlerden, iş yerlerinden ve saatten hesaplanır.
- Kartta gerçek sayı yazar (26 kişi), durakta en çok 8 figür görünür.
- Durağa dokununca kart: bekleyen, bugün binen, yakındaki evler. Kalabalıksa iki çözüm söyler: otobüs ekle ya da yakına ikinci durak koy.
- Bu adım trafik payını değiştirmez, yalnızca gösterir.

### 3. 🚌 Otobüslerim ✅
- Durak kartından ve trafik danışmanından açılır.
- "Kendiliğinden" açık gelir: bugünkü sayılar ve pay aynen sürer. "Ben yöneteyim" seçilince ➖ ➕ çalışır.
- Pay = yakın evler × isteğin karşılanan bölümü. Az otobüste düşer, yetince bugünkü değere çıkar; fazlası işe yaramaz.
- Bütçeli oyunda otobüs başına günlük gider; aylık raporda kendi satırı.
- Ölçü: "Yola çıkmayan araba".

## Çelişki denetimi (bulunanlar)
- **Eski şehirler:** "Kendiliğinden" varsayılan olmazsa kayıtlı şehirlerin trafiği ve bütçesi bir anda değişirdi.
- **Belediye bakımı:** bugün 🪙200, otobüsler içinde sayılıyor. Kendiliğinden açıkken ek gider yazılmaz.
- **Fazla otobüs:** her otobüs yolda yer kaplar. İsteğin üstünde otobüs trafiği kötüleştirebilir; kart "yeter" demeli.
- **Arabasız gün ve durak ağı:** eşik (%30) ve sayım değişmez. Vapur zaten sayılıyor.
- **İki kez sayma:** hem raya hem otobüse yakın ev bir kez sayılmaya devam eder.
- **Gece:** otobüs 23.00-06.00 arası yok, istek sıfırlanır. Vapur geceleri de çalışıyor.
- **Vapur hızı ve duraklatma:** tarife oyun saatine bağlanınca ⏸ ve ⏩ ile uyumu denetlenmeli.
- **Geri al ve kayıt:** otobüs sayısı kayda girer; Geri al onu bozmamalı.
- **Kartlar:** aynı anda tek kart (`TekKart`), telefonda ekrana sığmalı.
- **Ses:** yaklaşık 12 yeni cümle, paket 07.

## Kararlar
- A. Sıra 1, 2, 3 olsun mu? **Öneri: evet.** Önce görünen, en az riskli iş.
- B. Durakta en çok 8 figür görünsün, gerçek sayı yazsın mı? **Öneri: evet.** Telefonda yaya tavanı 100.
- C. "Kendiliğinden" açık mı gelsin? **Öneri: evet,** Arcade'da da Simülasyon'da da.
- D. Otobüs başına günlük 🪙40 (kargo kamyonetiyle aynı), yalnızca "Ben yöneteyim"de mi? **Öneri: evet.** Her belediyenin ilk 2 otobüsü bedava.
- E. Hat çizmek olsun mu? **Öneri: şimdilik hayır.** Sıra kendiliğinden kurulur; beğenilirse sonra.

**2. adımda ölçülen (4. adıma girdi):** bir belediyenin bütün durakları tek turdur. Deneme şehrinde 4 durakta ortanca bekleme 19 sn, 5 durakta 32 sn, 6 durakta 88 sn (tek koşu). Durak eklemek otobüsü seyrekleştirir; Otobüslerim adımında durak sayısına göre otobüs önerisi gösterilmeli.

**3. adımda ölçülen (deneme şehri, 2 gün, tek koşu):** en kalabalık an otobüs durağında 49, trende 47, vapurda 17 kişi; beş otobüs durağından dördü zamanın %11-19'unda kalabalık. Araba 156 (kapalıyken 154). "Otobüs ekle" önerisi karta 4. adımda girer: bugün ikinci durak otobüsü seyrekleştirir.

**4. adımda ölçülen (deneme şehri, 3 gün, tek koşu):** günlük istek 282 biniş; 1 otobüs %36, 2 otobüs %66, 3 otobüs %87, 4 otobüs %98 taşıyor. Yoldaki araba sayısı 1 otobüste de 8 otobüste de 154-156: şehirde araç tavanı dolu ve otobüs payı yalnızca %2,1. Otobüs eklemek sırayı kısaltır (kalabalık süre 5 otobüste %10-22, 8 otobüste %1-5).
**Hesap:** `karsilanan` (sim/otobuslerim.ts): otobüs başına 70 kişi × günlük sefer süresi / tur süresi; altı şehirde en çok 12 puan sapma (deneme şehrinde tek otobüs), çoğunda 5 puanın altında.
