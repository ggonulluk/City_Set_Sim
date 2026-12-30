# Park, çocuk oyun alanı ve çeşme: daha güzel modeller (SORULAR 310)

Durum: ✅ A-E onaylandı ve yapıldı (2026-12-30). Taslak: `docs/gorsel-park-taslak.png`, oyundaki hâli: `docs/gorsel-park-model.png`.

| Model | Bugün | Taslak (üçgen) | Yenilik |
|---|---|---|---|
| Park | 288 | 2.200 | Yuvarlak havuz meydanı, bordürlü yollar, dört çeşit ağaç, alçak çit, iki bank, çiçekler, gece yanan fenerler |
| Çocuk oyun alanı | 108 | 1.126 | Çatılı kule ve kavisli kaydırak, zincirli salıncak, tahterevalli, kum havuzu, yaylı at, bank |
| Çeşme | 156 | 1.286 | Sekizgen havuz, iki katlı kurna, su yayları |

## Kararlar (öneri)
- **A.** Modeller taslaktaki gibi.
- **B.** Uzaktan bugünkü sade modeller (cami ve çiftlikle aynı `LOD.bina` sınırı). Parklar şehirde çok olduğu için şart: 30 park aynı anda yakın görünümdeyse hesapla +57.000 üçgen, gölgeyle iki katı.
- **C.** Çeşme ve park havuzunun suyu ayrı adımda hafifçe kıpırdasın; kışın yaylar dursun.
- **D.** Oyun alanında gündüz birkaç çocuk oynasın, salıncak sallansın; gece ve yağmurda boş. Ayrı adım.
- **E.** Sıra: park, oyun alanı, çeşme, su, çocuklar. Her biri ayrı kayıt, tek satırla kapanır.

Korunacaklar: parkın ön yolundaki boş yer (`PARK_ONU`, kardan adam ve yaprak yığını), çeşmenin yarıçapı (meydan taşları ve bando buna göre), Yık vurgusu, döndürme.

## Yapılanlar
- Kapatma: `src/render/parkModel.ts` `PARK_MODEL` (park, oyun, cesme, su, cocuk).
- Uzaklık: park `SADE_MODELS`, çeşme ve oyun alanı `DecorView.setUzak`; sınır `LOD.bina`.
- Su, salıncak ve çocuklar: `src/render/parkView.ts`. Kışın su durur. Çocuklar 9-19 arası, kuru havada; en düşük grafikte çizilmez.
- Ölçüm (örnek şehir, yüksek grafik, parkın üstünde): 599.400 → 611.600 üçgen (%2,0), çizim 309 → 319; uzakta üçgen aynı. Telefonda ölçülmedi.
- Bilinen: pembe ağaç her mevsim pembe kalır; çocuklar şehrin nüfusundan sayılmaz, yalnızca görüntüdür.
