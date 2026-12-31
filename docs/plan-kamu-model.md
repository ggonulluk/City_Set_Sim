# İtfaiye, polis ve belediye: daha güzel modeller (SORULAR 313)

Durum: ✅ A-E onaylandı; itfaiye ve araç çıkışı yapıldı (2026-12-31). Polis ve belediye de yapıldı. Kalan: 1900 ve kırsal (kullanıcı 2026-12-31: "1900 beklesin"; o açmadan başlanmaz). Taslak: `docs/gorsel-itfaiye-taslak.png`, oyundaki hâli: `docs/gorsel-itfaiye.png`.

| Model | Bugün (üçgen) | Taslak (üçgen) | Yenilik |
|---|---|---|---|
| İtfaiye | 80 | 2.330 | Üç garaj (ikisi açık, içinde araç), camlı üst kat ve balkon, İTFAİYE tabelası, hortum kurutma kulesi, eğitim merdiveni, sarı çizgili çıkış alanı, yangın musluğu, bayrak |
| Polis | 122 | 2.214 | İki kat pencereli gövde, camlı mavi giriş ve saçak, POLİS tabelası, iki ekip aracı, bariyer ve nöbetçi kulübesi, çatıda anten, bahçe, bayrak |
| Belediye | 452 | 3.877 | İki katlı taş bina, altı sütunlu giriş ve BELEDİYE yazısı, geniş merdiven, kiremit çatı, dört yüzü saatli kule, ön meydan (tarh, bank, fener), bayrak |

## Kararlar (öneri)
- **A.** Model taslaktaki gibi.
- **B.** Uzaktan bugünkü sade model (`LOD.bina`), park ve camiyle aynı.
- **C.** Pencereler ve garaj bütün gece ışıklı: itfaiye 24 saat çalışır. Elektrik kesintisinde söner.
- **D.** Araç göreve çıkınca garajdaki yeri boşalsın, dönünce dolsun. Ayrı adım.
- **E.** Sıra: itfaiye, araçların çıkışı, sonra polis taslağı, sonra belediye taslağı. Her biri ayrı kayıt, tek satırla kapanır. 1900 ve kırsal sürümler sonraya.

Korunacaklar: 2 x 2 kare taban, giriş yönü, Yık vurgusu, kapsam renkleri, eski `hizmet-itfaiye@1900` ve `@kirsal` modelleri.

## Yapılanlar
- Model: `src/render/kamuModel.ts` (`KAMU_MODEL.itfaiye`), uzakta `SADE_MODELS`. Taslaktan farkı: kule biraz kısaldı (uzak modele geçerken boy zıplamasın), arkaya ve yana pencere eklendi.
- Araçlar: `src/sim/garaj.ts` (`disaridaki`), `src/render/garajView.ts`, kapatma `KAMU_MODEL.garaj`. Giden, çalışan ve dönen araç dışarıda sayılır; Görev Merkezi de dahil. Garajda en çok iki araç görünür.
- Ölçüm (örnek şehir, yüksek grafik, itfaiyenin üstünde): 438.500 → 445.400 üçgen (%1,6), çizim 171 → 173; uzakta aynı. Telefonda ölçülmedi.
- Bilinen: araç garajdan yola kayarak çıkmaz, garajdan kaybolup yolda belirir. Üçüncü kapı hep kapalı. Bayrak 10 Kasım'da yarıya inmez.

## Polis (✅ P, R, S onaylandı ve yapıldı, 2026-12-31)
Taslak: `docs/gorsel-polis-taslak.png`, oyundaki hâli: `docs/gorsel-polis.png`. Kapatma: `KAMU_MODEL.polis`; araçlar `garajView` (`KAMU_MODEL.garaj`).
Ölçüm (örnek şehir, yüksek grafik, polisin üstünde): 450.400 → 452.400 üçgen (%0,4), çizim 167 → 169; uzakta aynı. Telefonda ölçülmedi.
- **P.** Model taslaktaki gibi; uzakta bugünkü sade model.
- **R.** Ekip aracı göreve çıkınca otoparktaki yeri boşalsın (itfaiyedeki `garajView`).
- **S.** Gerçek emniyet amblemi ve yazı biçimi kullanılmaz; yalnızca düz POLİS yazısı ve mavi beyaz renk.

## Belediye (✅ T, U, V onaylandı ve yapıldı, 2026-12-31)
Taslak: `docs/gorsel-belediye-taslak.png`, oyundaki hâli: `docs/gorsel-belediye.png`. Kapatma: `KAMU_MODEL.belediye`; saat `kuleSaatiView` (`KAMU_MODEL.saat`, kapanınca kollar modelde sabit durur).
Ölçüm (örnek şehir, yüksek grafik, belediyenin üstünde): 440.400 → 447.300 üçgen (%1,6), çizim 159 → 161; uzakta aynı. Telefonda ölçülmedi.
Bu adımda bulunan iki kusur: üç binanın bayrağı 10 Kasım'da yarıya inmiyordu; garaj araçları 1900'den kalma binanın önüne de konuyordu. İkisi de düzeltildi.
- **T.** Model taslaktaki gibi.
- **U.** Uzaktaki sade modelin çatısı da kiremit rengi olsun: bugünkü bej çatı, yakınlaşınca birden renk değiştirirdi. Üçgen aynı kalır.
- **V.** Kuledeki saat oyunun saatini göstersin (akrep ve yelkovan döner). Ayrı adım, yakın görünümde bir çizim işi.
