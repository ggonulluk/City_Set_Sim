# "Ne kazandırır?" kartı (SORULAR 319)

Durum: ✅ A-H onaylandı; üç adım da bitti (2026-12-31). Taslak: `docs/gorsel-bilgi-taslak.png`, oyundaki hâli: `docs/gorsel-bilgi-kart.png`.

İstek: her ögenin fiyatı, ortalama ne kadar gelir getirdiği ve neleri etkilediği; büyüteç menüsü gibi, Age of Empires'taki bilgi ekranı gibi.

## Ölçüm: tek bir "ortalama gelir" yanıltır
Örnek şehir, 3.386 kişi, gerçek ekonomi açık, aylık (oyunda bir gün = bir ay). Bütçe hesabına aynı yapıdan bir tane eklenip çıkarılarak ölçüldü.

| Yapı | Fiyat | Bakım | Şehirdeki getiriyor | Bir tane daha kurulursa |
|---|---|---|---|---|
| Müze | 2.200 | 160 | +120 | −14 |
| Lunapark | 4.000 | 400 | +88 | −169 |
| Büyük anıt | 3.000 | 60 | +251 | +98 |
| Semt pazarı | 350 | 25 | +75 | +30 |
| Hastane | 2.500 | 300 | −266 | −304 |
| İlkokul | 1.000 | 150 | −139 | −139 |
| Park | 100 | 20 | −18 | −18 |
| Küçük dükkân / dükkân / büyük mağaza | bedava | yok | | +13 / +34 / +69 |
| Atölye / fabrika / büyük fabrika | bedava | yok | | +12 / +29 / +34 |
| Ev / apartman / yüksek apartman | bedava | yok | | +1 / +3 / +6 |

- İkinci turistik yapı daha az getirir (azalan getiri), bakımı aynıdır.
- Evin getirisi iş durumuna bağlıdır: bu şehirde boş iş yok, yeni gelen işsiz kalır ve az vergi verir. Boş iş olan şehirde aynı ev daha çok getirir.
- Hizmetlerin çoğu para getirmez; faydası dolaylıdır (evler büyür, mutluluk artar). Kart bunu paraya çevirmez, sözle anlatır.

## Kararlar (öneri)
- **A.** Yeni düğme açılmaz: 🔎 Binalarım kartına ikinci sekme gelir, "📖 Ne kazandırır?". Sağ menü telefonda zaten dolu.
- **B.** Satıra dokununca ayrıntı: fiyat, bakım, "Senin şehrinde, şimdi" (şehirdeki + bir tane daha), "Genelde" (sabit değerler), neyi etkiler, büyümek için ne ister, "🔨 Bunu kur".
- **C.** Dolaylı fayda para olarak yazılmaz; eksi yazan yapının neden gerekli olduğu tek cümleyle söylenir.
- **D.** Sıralama: türe göre, en çok kazandıran, en ucuz. Açılış türe göre; yoksa oyuncu yalnızca kazandıranı kurmaya itilir.
- **E.** Yaş ve tür: serbest oyunda para satırları çıkmaz, etkiler kalır. 5-8 yaşta sayı yerine "para getirir / bakımı var"; 9-11 ve 12+ sayıları görür.
- **F.** Dil: her yerde "ayda". Bina kartı bugün "günde" diyor, aynı sayının adı değişir (yalnızca ekranda, ses kaydı gerekmez).
- **G.** Kapsam: bölgeler ve hizmet yapıları; sonra yollar, raylar, peyzaj (fiyat ve etki; süsler gelir getirmez).
- **H.** Sıra: 1) hesap ve testler, 2) sekme ve ayrıntı kartı, 3) yollar, raylar, peyzaj. Her adım ayrı kayıt, `BILGI.acik` ile kapanır.

## Korunacaklar ve riskler
- Hesap yalnızca okur; şehre sahte yapı ekleyip çıkarmaz (ölçüm betiği öyle yaptı, oyunda yapılmaz). Sonuç bütçe kartıyla tutmalı: test, yapıyı gerçekten kurup farkı karşılaştırır.
- Kart açıkken en çok saatte bir yenilenir; bir bütçe hesabı test ortamında yaklaşık 0,25 ms.
- Yere bağlı olanlar (semt pazarı, liman, havalimanı, otogar) için "yerine göre değişir" yazılır; sahte kesinlik verilmez.
- Binalarım'ın parlatma işi aynen kalır.

## Yapılanlar (1. ve 2. adım)
- Hesap `src/sim/bilgi.ts` (`ogeBilgileri`): şehrin yalnızca bina listesi değişik bir görünümü üzerinden `budgetPerDay` sorulur, şehir değişmez. Test: söylenen fark, yapı gerçekten kurulunca bütçede çıkan farkla aynı.
- Kart `src/ui/bilgiKart.ts`, metin `src/data/bilgi.ts` (yalnızca ekranda; okunan tek şey yapının adı). Kapatma `BILGI.acik`.
- Yere bağlı sayılanlar (`BILGI.yereBagli`): semt pazarı, liman, kargo deposu, kayak merkezi, tren garı. Şehirdekinin toplamı yine gösterilir.
- Gerçek ekonomide bakımın üstüne binen yenileme payı ayrı satırda yazar (ör. su arıtma: bakım 200, yenileme payı yaklaşık 140).
- "Günde/günlük" para yazıları "ayda/aylık" oldu: bütçe düğmesi ve kartı, bina kartı, otobüs gideri. Sayılar değişmedi.
- Liste hesabı test ortamında örnek şehirde yaklaşık 45 ms; açılışta ve oyun saatinde bir yapılır. Ayrıntı açıkken yalnızca o öge hesaplanır.
- Bilinen: liste sayıları şehir dışına bağlı ve yola bağlı kurulduğunu varsayar; takım gelirleri (stadyum, saha) "bir tane daha"ya girmez, çünkü önce takım kurulur.

## Yapılanlar (3. adım: yollar, raylar, peyzaj)
- Kartta dört bölüm: 🏠 Yapılar, 🛣️ Yollar (yola eklenenler ve kavşaklar dahil), 🚆 Raylar (teleferik, vapur, pist dahil), 🌷 Peyzaj (ve arazi). Hesap `src/sim/bilgiDiger.ts`, metin `BILGI_DIGER`; kapatma `BILGI_BOLUM.diger`.
- Bunlar doğrudan para getirmez (gişe dışında), bakımı olan yalnızca yoldur: kare başına 0,5; gerçek ekonomide yenileme payıyla daha çok (örnek şehirde 0,85).
- Fiyatlar ve etkiler oyunun kendi tablolarından okunur; test, kurunca ödenen parayla karşılaştırır.
- Hazır kavşak parçaları (yonca, elmas) ve yıkım ücreti listede yok. "En çok kazandıran / En ucuz" sıralaması yalnızca Yapılar'da.
- Görsel: `docs/gorsel-bilgi-yol.png`.
- Düzeltme: 2. adımın stil adları (`bsatir`, `bsira`, `bgeri`) Bölgelerim kartı ve başlangıç ekranında da vardı; kurallar artık yalnızca `.ccard` içinde.
