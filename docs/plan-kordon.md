# Kordon ve sahil yolu (SORULAR 267)

**Durum (2026-12-28): A-F onaylı, üç adım da yapıldı, plan bitti.** Taslak: `docs/gorsel-kordon-taslak.png` (oyunun içinde deneme çizimi; kaldırım ve duvar modeli kabadır).

## Amaç
Kıyı varsayılan olarak doğal kalır. Oyuncu isterse parmağını kıyı boyunca sürükler, kordon tek seferde kurulur. İsterse arkasına sahil yolu da gelir.

## Ölçülenler (geçici betikle, 2026-12-28)
**Kıyının ne kadarı uygun?** (64’lük haritalar, 5’er tohum; engel neredeyse hep eğim)

| Harita | Uygun kıyı karesi |
|---|---|
| İstanbul | %99 (büyük harita %100) |
| Ada | %81 |
| Ova | %78 |
| Nehir vadisi | %72 |
| Dağ | %63 |

**Kıyıyı izleme:** iki nokta arasındaki kıyı hattı yaklaşık 1 ms’de bulunuyor, sürüklerken canlı gösterilebilir.

**Sahil yolu ne kadar kıvrılıyor?** (yaklaşık 15 kare arayla seçilen kıyı hatları)

| Harita | Kıyıyı birebir izlerse | Biraz esnek olursa | Yol çıkmayan |
|---|---|---|---|
| İstanbul | 450 karede 216 dönüş | 450 karede 72 dönüş | 0 / 18 |
| Ada | 582 karede 245 dönüş | 554 karede 57 dönüş | 9 / 34 |
| Nehir vadisi | 476 karede 179 dönüş | 464 karede 50 dönüş | 10 / 28 |

Yol kıyıya birebir yapışırsa neredeyse her iki karede bir döner. Kordondan 1-3 kare uzaklaşmasına izin verince dönüşler üçte birine ya da daha azına iniyor. Trafik hızına etkisi henüz ölçülmedi; 3. adımda ölçülecek.

## Bulunanlar
- **Testere dişi:** kıyı taşı kare kare çizildiği için çapraz kıyıda zikzak yapıyor. Kordon kareleri yine tutar (kayıt, Yık, fiyat kolay kalır) ama görüntüsü bu karelerden geçen yumuşak bir eğri olur.
- **Bugünkü hata:** Kıyı taşının ipucu “Yürüyüş yolu olur” diyor, ama yaya yol bulması yalnızca patika ve meydan taşını tanıyor. Kıyı taşında kimse yürümüyor. 2. adımda ikisi birden düzelir.

## Nasıl oynanır
1. Peyzaj > Süs > 🌊 Kordon. Kıyıda bir yere bas, kıyı boyunca sürükle.
2. Hat kıyıyı kendisi izler; önizleme ve toplam fiyat görünür. Konamayan yer önizlemede kırmızı kalır, atlanır.
3. Bırakınca taş, korkuluksuz alçak rıhtım, fener, bank, arkada ağaç ve çiçek birlikte kurulur. Geri al hepsini tek adımda kaldırır.
4. Sonradan her parça tek tek değiştirilebilir: bankı taşı, ağacı sil, simitçi koy.

Fiyat parçaların kendi fiyatlarının toplamıdır (gizli indirim yok). Taslaktaki yaklaşık 17 karelik hat kabaca ₺400 eder.

## Kararlar (öneri)
- **A. Görüntü:** kıvrılan kordon (taslakta 4). Eski kıyı taşı olduğu gibi kalır; eski şehirler değişmez.
- **B. İki çeşit:** “Yeşil” (fener, bank, ağaç, çiçek; varsayılan) ve “Sade” (yalnızca taş ve fener; ucuz).
- **C. Yürüyüş:** insanlar kordonda ve kıyı taşında yürür.
- **D. Sahil yolu:** ayrı bir düğme olarak, bütün haritalarda. Cadde türünde; kıyıya birebir yapışmaz, az döner. Kordonsuz da çekilebilir.
- **E. Var olanlara dokunmaz:** bina, yol, ray, bölge, plaj ve iskele olan kare atlanır. Köprü ve iskele ağzı açık kalır. Kıyı seti kordonun kenarında durabilir.
- **F. Kapatma:** `KORDON.acik: false` düğmeyi gizler, kurulmuş olan kalır.

## Sıra (her biri ayrı commit ve ayrı birleştirme)
1. ✅ Kordon aracı: kıyıyı izleme, önizleme, fiyat, kıvrılan görüntü, iki çeşit.
2. ✅ Yayalar kordonda ve kıyı taşında yürür. Trafik ölçüldü (deneme şehri, 15 koşu): biten yolculuk 1300 → 1272, gecikme 1,64 → 1,67.
3. ✅ Sahil yolu (`docs/gorsel-sahil-yolu.png`). Planda olmayan ek: en çok 4 karelik suyu köprüyle geçer. Trafik ölçüldü: deneme şehrinde biten yolculuk 1018 → 1159, Görev Modu şehrinde fark yok.

Sonra 267 dışında: çay bahçesi ve balık ekmek teknesi kordona yakışacak biçimde.

## Denetlenecek
Yık ve Taşı (tek kare silinince eğri kopmadan ikiye ayrılmalı), kayıt boyu, eski kayıt, dar burun ve küçük ada (eğri kendi üstüne binmesin), dereler, kıyı seti ve su basan yollar, kardan adam ve kar örtüsü, gece ışığı, telefonda önizleme, düşük grafik ayarı, büyük haritada çizim süresi.
