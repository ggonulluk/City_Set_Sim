# Yaya üst geçidi planı (SORULAR 230)

Durum: **A-E önerildiği gibi onaylandı (2026-12-26). 1. adım yapıldı** (`docs/gorsel-ustgecit.png`; 2026-12-26 main’e alındı, f42f6e4). **2. adım asansör yapıldı** (`docs/gorsel-asansor.png`; 2026-12-26 main’e alındı, b45073a). **3. adım danışman ve istek görevi yapıldı** (`docs/gorsel-ustgecit-ogret.png`; 2026-12-26 main’e alındı, c00d587). Plan bitti. Taslak: `docs/gorsel-ustgecit-taslak.png` (şehir oyunun kendi çizimi, geçit taslak model).
Betikler scratchpad’de: `ug-taslak.cjs`, `ug-kart.cjs`, `olcum-ustgecit.test.ts.txt` + `ustgecit-kanca.patch` (ölçüm için geçici kanca, repoda yok).

## Bugün
- Sokak ve caddede yaya her yerden geçebilir; yaya geçidi varsa onu kullanır, araçlar durur.
- Bulvarda yalnızca yaya geçidinden ve kavşaktan geçilir.
- Otoyola yaya hiç giremez. Yolun iki yakası yürüyerek birbirinden kopuktur.

## Ölçüm (yaklaşık 430 kişilik üç düz deneme şehri, aynı kayıttan başlayıp 2 oyun günü; ortalama)
| Bulvarın ortasında | Ortadaki araç hızı (kare/sn) | Ortadan karşıya geçen yaya |
|---|---|---|
| Hiçbir şey yok | 2,38 | 0 (kavşaklara yürürler) |
| 🚸 Yaya geçidi | 2,08 | 125 |
| Üst geçit | 2,38 | 123 |

| Otoyol | Karşıya geçen yaya |
|---|---|
| Bugün | 0 |
| Üst geçitle | 207 |

- **Bulgu 1:** yaya geçidi ortadaki araçları yaklaşık %13 yavaşlatıyor; üst geçit hiç yavaşlatmıyor, geçen yaya sayısı aynı.
- **Bulgu 2:** asıl kazanç otoyolda: iki yaka ilk kez yürüyerek birleşiyor.
- **Bulgu 3:** bu küçük şehirde biten yolculuk ve gecikme belirgin değişmedi. Üst geçit trafiği “çözen” bir araç diye anlatılmamalı. Kalabalık bulvarda etkisi 1. adımda yeniden ölçülür.

## 1. adım sonrası ölçüm (gerçek kod, aynı üç tohum, 2 oyun günü)
| | Ortadaki araç hızı | Ortadan geçen yaya |
|---|---|---|
| Bulvar, geçit yok | 2,38 | 0 |
| Bulvar, yaya geçidi | 2,09 | 110 |
| Bulvar, üst geçit | 2,38 | 101 |
| Daha geniş şehirde bulvar, yaya geçidi / üst geçit | 2,11 / 2,38 | 106 / 106 |
| Otoyol, üst geçit yok / var | 3,18 / 3,18 | 0 / 188 |

Biten yolculuk yine belirgin değişmedi. “Daha geniş şehir” beklendiği kadar kalabalıklaşmadı (424-468 kişi), gerçekten kalabalık bir bulvar ölçülmedi.
Eğim: 12 doğal haritada denenen düz karelerin bulvarda %2’si, otoyolda %4’ü “çok eğimli” (`YAYA_UST.egim` 0,16).

## Öneri: üç adım, her biri ayrı commit ve ayrı main
1. **Üst geçit.** Yol aracında yeni öğe. Bulvar ve otoyolun düz karesine dokununca kurulur. Bulvarda merdiven kaldırıma, otoyolda iki yandaki patikaya iner. Yayalar merdivenden çıkıp üstten geçer, araçlar durmaz. Kapatma: `UST_GECIT.acik`.
2. **Asansör (♿).** Üst geçide ikinci dokunuşla ya da seçim kartından eklenir. Asansörlü geçit, yaya geçidi gibi “Herkes için” puanına sayılır; asansörsüz olan sayılmaz.
3. **Öğretme.** Danışman bulvarda tıkanan yaya geçidi için üst geçit önerir; otoyolun iki yakasında ev ve dükkân varsa bir istek görevi çıkar.

## Çelişki denetimi (bulunanlar)
- **Ad karışıklığı:** araçların “üst geçit”i zaten var. Bunun adı her yerde “Yaya üst geçidi” olmalı, simgesi de ayrı (yürüyen insan).
- **Yaya geçidi:** aynı karede ikisi olmaz. 5 kare yakınında yaya geçidi varken yaya hangisini seçer: merdiven zahmetli sayılacağı için yakındaki yaya geçidini seçer; oyuncu isterse geçidi kaldırır.
- **Konamayacağı yerler:** kavşak, dönemeç, köprü, tünel, araç üst geçidi, gişe, otobüs durağı, raylı yol, iki yanı su ya da bina olan otoyol karesi. Neden sesle söylenir (gişedeki gibi).
- **Yan yana iki otoyol:** oyunda her kare kavşak sayılıyor, gişe de konamıyor; ilk adımda üst geçit de konmaz.
- **Altındaki yol değişirse** (yıkılır, sokağa çevrilir, yanına kavşak gelir) geçit de kalkar, para geri verilir. Yık, Taşı, Geri al ve kayıt bunu bilmeli; eski kayıtlar değişmez.
- **Yol lambası:** aynı kaldırımda; geçit karesinde lamba çizilmez.
- **Yaya yüksekliği:** yayalar bugün hep zeminde çizilir. Merdiven ve köprü için yükseklik eklenecek; takip kamerası da yayayı yukarıda izlemeli.
- **Rozet:** “Kurallara Uyan Şehir” yaya geçidi sayıyor; asansörlü üst geçit de sayılmalı ki çocuk cezalanmasın.
- **Görev Modu:** hazır şehirde kurma menüsü yok, etkilenmez.
- **Performans:** yeni yaya yok, tavan aynı; geçit başına birkaç yüz üçgen.
- **Ses:** yaklaşık 10 yeni cümle, paket 07’ye eklenir.

## Kararlar
- **A. Hangi yollara?** Öneri: bulvar ve otoyol. Sokak ve caddede gerekmez, orada yaya zaten geçebiliyor.
- **B. Otoyolda patika kendiliğinden gelsin mi?** Öneri: evet, iki yana birer kare. Çocuk oradan evlere kendi patikasını bağlar; bağlı değilse oyun söyler.
- **C. Asansör ayrı mı?** Öneri: evet, ek ücretle. Merdivenin herkese yetmediğini gösterir.
- **D. Fiyat ve kilit?** Öneri: geçit 🪙 150, asansör 🪙 100; bulvar açılınca açılır. (Yaya geçidi 🪙 12.)
- **E. Hangi çağlarda?** Öneri: günümüz ve 1950’ler; 1900 şehrinin görünümüne yakışmaz. Asansör yalnızca günümüzde.
