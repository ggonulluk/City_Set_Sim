# Tren garı ve Haydarpaşa Garı (SORULAR 236, 239)

Durum: A-E onaylandı (2026-12-27). 1. adım Haydarpaşa ✅ (`gorsel-haydarpasa.png`, model `src/render/gar.ts`), sırada 2. adım tren garı. Görsel: `gorsel-gar-taslak.png`. Modellerin taslak kodu: `taslak/gar-model.ts` (oyuna bağlı değil).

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
