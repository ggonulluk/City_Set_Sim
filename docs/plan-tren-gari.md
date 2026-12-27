# Tren garı ve Haydarpaşa Garı (SORULAR 236, 239)

Durum: A-E onaylandı (2026-12-27). 1. adım Haydarpaşa ✅ (`gorsel-haydarpasa.png`), 2. adım tren garı ve yolcu etkisi ✅ (`gorsel-tren-gari.png`), sırada 3. adım şehir dışı treni. Modeller: `src/render/gar.ts`, sayılar: `src/data/gar.ts`.

## Haydarpaşa Garı modeli
- 3 × 2 kare, 4.924 üçgen (ikonik yapı sınırı 5.000), penceresi 200'ün üstünde, gece ışıklı.
- U plan (deniz tarafından bakınca bir kolu uzun, öteki kısa), açık tarafı karada: üç ray, iki peron, sundurmalar, bekleyen vagon.
- Deniz cephesi: iki köşede yukarı doğru incelen yuvarlak kule, dik koyu çatı ve çatı pencereleri, ortada saatli alınlık, renkli camlı üç büyük pencere, balkon, denize inen basamaklar, rıhtım.
- Gerçek yeri (29.0187, 40.9962) oyunda kıyıya düşüyor: 64'lük haritada (31, 44) karesinde denize dönük kuruldu.

**Kaynakta doğrulanan:** U plan ve kolların farklı uzunluğu, deniz cephesinin iki ucunda yukarı doğru daralan yuvarlak kuleler, dik çatı (bir kaynakta arduvaz ve bakır kaplı kuleler), sarı-yeşil Lefke (Osmaneli) taşı, dikdörtgen pencereler arasında süs sütunları, konum.
**Doğrulanamayan:** saatin alınlıkta oluşu (bir kaynak ortada saat kulesi diyor), renkli camlar, balkon, basamakların biçimi, pencere sayısı. Fotoğrafa bakılamadı (siteler ağ ayarında kapalı). Kullanıcı fotoğrafla karşılaştırınca düzeltilir.

## Önerilen kararlar
- **A. Tren garı (her harita):** 3 × 1, ray kenarına kurulur, sırtı raya döner. Yanındaki düz rayda istasyon yoksa kendisi açar; varsa onu kullanır. Eski istasyonlar olduğu gibi kalır, gar zorunlu değildir.
- **B. Ne işe yarar:** o istasyon yolcuyu 4 kare yerine 7 kareden toplar, peronda 6 yerine 12 kişi bekler. Tren sayısı değişmez. Araba sayısına etkisi ölçülüp söylenir.
- **C. Haydarpaşa (yalnızca İstanbul):** bir tane, kıyıda. Raysız da kurulur ve turist getirir (öteki ikonik yapılar gibi, gerçek yerinde 1,5 kat). Avlusunun önüne ray gelirse tren garının işini de yapar.
- **D. Bedel:** tren garı 900 (istasyon içinde), günlük bakım 20; Haydarpaşa 1.600, bakım 40, turizm 250 (Dolmabahçe ile aynı). Tren garı raylarla birlikte, Haydarpaşa 500 nüfusta açılır.
- **E. Şehir dışı treni:** ray harita kenarına ulaşırsa gara uzak şehirden tren gelir, turist getirir. Ayrı ve son adım.

## Sıra (her biri ayrı commit, ayrı main)
1. Haydarpaşa: model, menü, doğru yer, turizm. 2. Tren garı ve garın yolcu etkisi (`GAR.acik` ile kapanır). 3. Şehir dışı treni.

## Çelişki denetimi (taslakta görülen)
- Hazır istasyonun turuncu sundurması garın peronuyla üst üste biniyor: gar varken o taraftaki sundurma çizilmeyecek.
- Gar da "yol bağla" simgesi gösteriyor: otogar gibi yola ihtiyacı var, simge doğru. Haydarpaşa'ya patika yeter.
- 🚉 tren istasyonunun simgesi; karışmasın diye Haydarpaşa'nın simgesi 🚂.
- Uzun yapı döndürülünce çeyrek tur dönüp yandaki kareye taşıyordu (havalimanı ve saraylar da): kare olmayan yapı artık yarım tur döner.

## 2. adım: ölçüm ve bulunanlar
- Ölçüm (deneme şehri, 3.422 nüfus, 3 gar, iki gün, aynı binalarla `GAR.acik` kapalı ve açık; tek koşu): raylı payı %9,7 → %14,6, ortalama araba 155 → 142, bugün binen 292 → 606, dört istasyonda bekleyen 7 → 21. Uzak evi olmayan yerde gar bir şey değiştirmez.
- Gar yol ile rayın arasına girince yolcu istasyona yürüyemiyordu: artık garın içinden geçer (`Yolcular.garGecis`).
- Garın kendisi iş yeri sayılmaz: sayılsaydı boş bir istasyonu "kullanışlı" gösterirdi.
- Döndürme garın sırtını raydan çevirebiliyordu: öbür yanda ray yoksa dönmez, nedeni söylenir.
- Gara dokununca perondaki yolcu izleniyordu: duraklardaki gibi yalnızca tam üstüne dokununca izlenir.
- Gar yıkılınca istasyon kalır; ray yıkılınca gar "ray gelmiyor" der.

## 3. adım: trenler nereden çıkar, nereye varır (SORULAR 241, E kararının yerine geçer)
Kullanıcının kuralı: gar ilk çıkış ve son varış yeridir, duraklar uğrak yeridir. Gar yoksa ve ray harita dışına uzanıyorsa tren şehir dışından gelir, duraklarda yolcu alıp bırakır, yoluna devam eder.

| Hat | Tren |
|---|---|
| Bir gar, harita dışına ray yok | gardan çıkar, duraklara uğrar, son durakta döner, garda biter |
| İki ya da daha çok gar | gardan gara |
| Gar + harita dışına ray | gardan çıkar, şehir dışına gider; dışarıdan gelen garda biter |
| Gar yok, harita dışına ray | dışarıdan gelir, duraklara uğrar, ray iki uçtan da dışarı çıkıyorsa öbür uçtan gider, çıkmıyorsa son duraktan geri döner |
| Gar yok, dışarıya ray da yok | bugünkü gibi (onaylandı) en uzak iki istasyon arasında; eski şehirlerin hattı durmasın |

- Bugünkü davranış: trenler hep en uzak iki istasyon arasında gidip gelir; gar ortadaysa uğrak yeri gibi kalır.
- Dikkat: tek duraklı hat bugün çalışmaz; dışarıya bağlanınca çalışmalı. Çatallı rayda uç seçimi, kayıt, geçit bariyeri ve yolcunun ineceği durak da denetlenecek.
- Yalnızca tren; tramvay ve metro değişmez. Tek satırla kapanır, kapalıyken bugünkü davranış döner.

### Sonuç (yapıldı)
- Gar hattın ortasındaysa tren iki yana da gider ve her seferinde gardan geçer: garın bir yanındaki duraklar trensiz kalmaz.
- Şehir dışından gelen trenden birkaç konuk iner ve yürüyerek gezer; bazı yolcular da trenle şehir dışına gider. Demiryolu bağlantısı turizmde dış bağlantı sayılır, turist ×1,1.
- Kenar boyunca giden ray dışarı açılmaz; rayın ucu haritadan dışarı bakmalıdır. Kenarda yeşil tabela durur.
- Kapatma: `SEFER.acik: false` (test denetler).
- **Üst üste binen trenler:** eski düzende hemzemin geçitte takılan trene arkadaki yetişiyor ve bir daha ayrılmıyordu (deneme şehrinde ölçümün tamamında). Artık gar ve kenar aralık tutar (`aralikPay`): 1400 ölçümün 4'ünde. Garı ve dış bağlantısı olmayan hat ile tramvay ve metroda eski davranış sürer.
- Ölçüm (deneme şehri, tek koşu, kapalı → açık): araba 143 → 141, raylı payı %14,6 aynı, bekleyen 15 → 19, bugün binen 641 → 597. Yani bu adım trafiği değiştirmez; garda uzun bekleme seferi biraz seyrekleştirir.
