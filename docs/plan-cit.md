# Ahşap çit, taş duvar, teras ve araya koyma (SORULAR 278, 279)

**Durum (2026-12-29): A-F onaylı. Üç adım da yapıldı (`docs/gorsel-cit.png`, `docs/gorsel-araya.png`, `docs/gorsel-teras.png`).** Taslak: `docs/gorsel-cit-taslak.png` (oyunun kendi çizimiyle, ayrı bir kopyada).

## Amaç
Oyuncu bahçe, çiftlik ve park düzenleyebilsin; bugün boş kalan dik yamaçlar da güzelleşsin. Hepsi ucuz ve görünüş için.

## Ölçülenler (5 harita türü, 3'er şehir)
- Dik ya da dereli olduğu için süs konmayan kara (kaya ve kar hariç): İstanbul %0,8, ova %1,4, vadi %2,7, dağ %3,1, ada %7,2. Bu karelerin %62-96'sı düz bir yere bitişik.
- Bu karelerde iki uç arasındaki yükseklik farkı ortanca 0,9-1 kare.
- Ağaçlı kareler karanın %13-48'i, karede ortalama 2,2-2,4 ağaç. Bugün böyle bir kareye bank koyunca hepsi kesiliyor.

## Nasıl oynanır
- **Ahşap çit:** çiz, komşu kareye kendiliğinden bağlanır, eğimi izler. Bir kareyi boş bırakınca kapı aralığı olur.
- **Taş duvar:** düz yerde alçak bahçe duvarı; çit gibi bağlanır.
- **Taş teras (istinat duvarı):** yamacı boya; duvarlar yamacın eğrisini izler, araları çimenli basamak olur. Dik yamaca da konur.
- **Araya koyma:** süs ağacı ya da çiçek olan kareye fener, bank veya çit de konur. Ormanda yalnızca yer açacak kadar ağaç kalkar.

## Çelişkiler
- Bir karede bugün tek süs durur. İkinci yer eklenince kayıt, geri alma, taşıma, yıkım, seçim kartı, döndürme, sayaçlar ve “bank yakın mı” hesapları da onu görmeli. Eski kayıtlar değişmeden açılmalı.
- Yıkımda önce küçük süs, sonra ağaç kalkar; tek dokunuş ikisini birden silmez.
- Ağaç ortadaysa küçük süs kenara, ağaç öbür yana kayar; yoksa bank ağaca gömülüyor (taslakta görüldü).
- Teras arazinin kendisini değiştirmez, üstüne çizilir: yol, su ve baraj hesapları aynı kalır. Üstüne yol, patika ya da hizmet binası yapılınca teras kalkar; bölge boyamak terası silmez (öteki süsler gibi), önce yıkılır. Dik yamaca bina yine kurulmaz.
- Terasın üstündeki süs basamağın yüksekliğinde durmalı (rıhtımdaki yöntem).
- Patikaya çit: patikayı kapatır gibi görünür, oysa yürüyenler içinden geçer. Bu yüzden önerilmiyor.
- Süs düğmesi 17'den 20'ye çıkar; telefonda sığması denenecek.
- Çizim yükü: çit ve duvar küçük. Teras kare başına ortalama 25-37 üçgen, ek çizim çağrısı yok.

## Kararlar
- **A. Görünüş:** taslaktaki çit, duvar ve teras. *Öneri: evet.*
- **B. Fiyat (kare başına):** ahşap çit 5 ₺, taş duvar 8 ₺, teras 15 ₺ (bodur çit 6 ₺). *Öneri: evet.*
- **C. Düğme:** duvar ile teras iki ayrı düğme olsun; biri çizgi, öbürü alan. *Öneri: evet.*
- **D. Terasın üstü:** oyuncu çiçek, ağaç, bank, fener ve çit koyabilsin; hazır çiçek gelmesin. *Öneri: evet.*
- **E. Araya koyma:** ağaç ya da çiçeğin yanına tek küçük süs (fener, bank, çit, duvar). Ormanda diğer ağaçlar kalır. *Öneri: evet.*
- **F. Patikaya çit:** konmasın, patika kenarındaki kareye konsun. *Öneri: evet, konmasın.*

## Adımlar (her biri ayrı `main`'e, tek satırla kapanır, kapalıyken eski davranış testli)
1. ✅ Ahşap çit ve taş duvar (`CIT.acik`, tests/cit.test.ts). Ek kural: meydan taşında ve rıhtımda çit olan kareden yürünmez, etrafından dolaşılır; dar kordona konmaz.
2. ✅ Araya koyma (`ARAYA.acik`, `world.ek`, tests/araya.test.ts). Sıra önemsiz: çiçekli kareye bank da, banklı kareye çiçek de konur. İki banklı kareye, patikaya ve kordona araya konmaz.
3. ✅ Taş teras (`TERAS`, src/render/teras.ts, tests/teras.test.ts). Karede en az 0,15 yükseklik farkı ister; düz yerde neden olmadığı söylenir. Üstüne yalnızca bitki ve küçük süs konur.
