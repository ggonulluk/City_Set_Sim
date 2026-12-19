# Yol ve kavşak paketi: plan (Cuma 4. madde)

Notlar: 90 (tek yön, rampa), 94 (akademi dersi), 107 (hazır kavşaklar), 111 (katlı kavşakta dönüş), 118 (yokuş).
Taslak görsel: `docs/gorsel-yol-plani.png`. Kod, kullanıcı onayından sonra aşama aşama yazılır; her aşama ayrı main'e alınır.

## Bugünkü durum (kodda bulunanlar)
- Rota: `src/sim/pathfind.ts` A*, 4 komşulu ızgara. Durum yalnızca kare (geliş yönü yok).
- `step(a, eksen, b)` kancası zaten var (üst geçit ekseni için). Tek yön bu kancayla çözülür: rota motorunu yeniden yazmak gerekmiyor.
- Katlı kavşak (`Junction.Katli`, `overAxis`, `katliLift`): araç köprünün üstünde yan yola dönebiliyor. Gerçekte olamaz (Not 111).
- Yükseklik `cornerHeight` ile biliniyor ama rota maliyetine ve araç hızına girmiyor.

## Aşamalar (önerilen sıra)

| # | Aşama | Ne değişir | Teknik yol | Risk |
|---|---|---|---|---|
| 1 | Yokuş (Not 118) | Yokuş yukarı araç yavaşlar (kamyon, otobüs daha çok); rota eğimi bilir; trafik haritasında dik yokuş sarı; danışman "tünel düşün" der | A* maliyetine `egim × çarpan`; `Car` hızına aynı çarpan; ayarlar `YOKUS` (data/yollar.ts) | Düşük. Eski kayıtlar etkilenmez |
| 2 | Tek yön (Not 90a) | Yol aracında "tek yön" seçeneği; yola dokununca yön çevrilir; ok işaretleri; hiç ulaşılamayan ev olursa uyarı | `world.tekYon` (kare → yön), kayıtta yeni alan; `step` kancası ters yönü kapatır; `laneKey` zaten yönlü; ulaşılamazlık için iki yönlü erişim taraması | Orta. Çocuk kendi mahallesini kapatabilir: uyarı ve ↩️ geri al şart |
| 3 | Katılım rampası (Not 90b) | Yeni kavşak türü "Rampa": yan yol durmadan katılır, boşluk bulunca karışır | `Junction.Rampa`: yol ver mantığı ama kuyrukta beklemeden boşluk arar; rampa parçası = tek yön + Rampa kavşağı | Orta |
| 4 | Katlı kavşakta dönüş yok (Not 111) | Köprüden yalnızca düz geçilir; dönen araç yan bağlantıyı kullanır | Rota grafiğinde katlı karelere ikinci "üst kat" düğümü (N×N+k); bu düğümden yalnızca aynı eksende çıkılır. Durumu kare×4 yöne büyütmeden çözer | Yüksek: eski kayıtlarda trafik kilitlenebilir (soru b) |
| 5 | Hazır parçalar (Not 107) | Elmas 5×5, yarım yonca, yonca 7×7 tek dokunuşla | `sim/roadPieces.ts`'e şablon: üst geçit + tek yönlü rampalar + Rampa kavşakları. 2-4 bittikten sonra yalnızca veri | Düşük (altyapı hazırsa) |
| 6 | Akademi trafik dersi (Not 94) | "Neden yonca?" kısa ders: sola dönüş, ışık, akış | Ders çerçevesi (Not 117 orman dersiyle ortak); ders sonunda deneme görevi | Düşük |

## Test ölçütleri
- Yokuş: aynı yolda eğimli rota düz rotadan yavaş; tünel varsa A* tüneli seçer.
- Tek yön: ters yönde rota bulunmaz; tek yön çifti yoğun kavşakta `tripsDone`'u artırır; ulaşılamayan ev tespit edilir.
- Rampa: rampalı katılımda `tripsDone` dur-bak-geçten yüksek.
- Katlı: üst katta dönüş yolu yok; yan bağlantı varken bütün yolculuklar tamamlanır.
- Hazır parçalar: her şablon kurulunca dört yönden dört yöne rota var.

## Kararlar (kullanıcı, 2026-12-18)
- (a) Sıra yukarıdaki gibi.
- (b) Eski kayıtlardaki katlı kavşaklar "eski tip" kalır, dönüşe açık; yeni kurulanlar yeni kurala uyar.
- (c) Hazır kavşak parçaları akademi dersinden sonra açılır. Oyuncuya açıkça söylenir: kilitli parçaya dokununca ve ilgili danışman öğüdünde "Gelişmiş yollar için 🎓 Ulaşım Akademisi derslerini bitir" (ders adı ve nereden açılacağı). Tek yön ve rampa da dersle mi açılsın: 6. aşamada birlikte bakılacak.

## İlerleme
- 1. aşama yokuş tamam (2026-12-18): `YOKUS` (data/yollar.ts), `sim/yokus.ts` (`yokusCarpani`, `agirArac`, `kareEgimi`), `world.yolYuksek`, `traffic.egim/idealSure`, `findPath(.., edge)`, trafik haritasında dik yol sarı, danışman `yokus` öğüdü; `tests/yokus.test.ts`, `docs/gorsel-yokus.png`.

- 2. aşama tek yön tamam (2026-12-18): Yol aracında ⬆️ Tek yön (tür 10, ücretsiz, 100 nüfusta açılır); sürükleme yönü koyar, dokunuş bütün düz parçayı çevirir (iki yön → yön → ters → iki yön), kavşak iki yön kalır. `world.tekYon` (kayıtta), `sim/tekYon.ts` (`yonKodu/tersYon/tekYonGecer/bilesenler`), `world.stepOk` kuralı, `placeTekYon/tekYonParcasi/ulasilamayanlar/tekYonUyari`; tek yönde karşı şeritler de aynı yöne (`aracSerit/aracOfset`); oklar `cityView`; deneme şehrinde iki tek yönlü sokak; `tests/tek-yon.test.ts`, `docs/gorsel-tek-yon.png`. Ölçüm (deneme şehri, 3.000 adım): tek yönle 253 yolculuk, tek yönsüz 242; gecikme 3,79 → 3,36.

- 3. aşama katılım rampası tamam (2026-12-18): `Junction.Rampa` (4), 🚦 Kavşak aracında ↗️ Rampa (🪙150, 250 nüfusta açılır). Ana eksen `sim/rampa.ts` `rampaAna` (çok kollu, büyük yol, çift yönlü kol); ana yol hiç beklemez (`KAVSAK.hizRampa` 1), yan yol kavşakta ana yönden araç yokken ve ana yoldan yaklaşan (`KAVSAK.rampaBosluk`) yokken girer (`traffic.rampaDolu`). Görsel: yan yolun kavşağa giren kolunda beyaz yol ver dişleri (`junctionView`). Deneme şehrinde bir rampa; `tests/rampa.test.ts` (yoğun T kavşakta rampa 926, yol ver 625 yolculuk), `docs/gorsel-rampa.png`.

- 4. aşama katlı kavşakta dönüş yok tamam (2026-12-18): `world.katliDuz` (kayıtta `katliDuz`; alanı olmayan eski kayıt = eski tip, dönüşe açık), `katliDuzMu/katliDonusYok/katliUyari`, `findPath(.., duz)` düz karede iki kat düğümü (k ve S + k; girilen eksenden çıkılır), `traffic.duzFn`, `onRoadsChanged` dönen rotayı kaldırır, `KATLI_METIN.uyari` (📍), Kavşak ipucu güncellendi; `tests/katli-donus.test.ts`. Ölçüm (artı kavşak, 2.000 adım): eski tip 1.102, ışık 801, yeni tip bağlantısız 659 (yalnız düz yolculuk), elle sokak/cadde bağlantılarıyla 268-551. Elle yapılan bağlantılar ana caddeyi kesen yeni kavşaklar doğurup tıkanıyor: iyi sonuç için tek yönlü rampalı hazır parçalar gerekli (5. aşama; tasarım orada ölçülerek seçilecek).

- 5. aşama hazır kavşak parçaları tamam (2026-12-19, main’e alınmadı): `sim/kavsakParca.ts` (`KAVSAK_PARCA` Elmas 3 / Yarım yonca 4 / Yonca 5, `kavsakPlan`, `baglantiTuru` bağlantı koldan büyük olmaz, `parcaYonu`), `world.placeKavsakParca/kavsakParcaSigar`, `world.akademi` (kayıtta; `trafik` yoksa `refused='akademi'`), Yol aracı parça seçicisinde 🔒 🎓, kilitte `KAVSAK_PARCA_METIN.kilit`, sığmazsa `.yer`; danışmanda yonca öğüdü; demo bir yonca (37,5). Rampa kuralı yöne duyarlı oldu (`rampaDolu` yön bitleri; yan araç yalnız katılacağı yönde boşluk bekler) ve `rampaAna`ya düz yol boyu eşitlik bozucusu eklendi. Ölçüm (çapraz senaryo, 2000 adım, yolculuk): ışık 801, eski katlı 1102, yarım yonca cadde 1065-1072, yarım yonca bulvar ≈1135-1140, tam halka cadde 1052-1073; bulvar halka cadde kollarla 791-871 (kötü: bağlantı koldan büyük olmamalı); tek yönlü halka daha kötüydü. `tests/kavsak-parca.test.ts`, `docs/gorsel-yonca.png`.

- 6. aşama akademi trafik dersi tamam (2026-12-19): `data/akademi.ts` (`AKADEMI.trafik`: 7 anlatım + 1 dene adımı, `AKADEMI_METIN`), `ui/ders.ts` (`Ders` öğretici balonunu kullanır, saf `dersAdimBitti`: düzenli kavşak sayısı artınca biter; şehirde kavşak yoksa Tamam), `world.akademiBitir` (günlüğe yazar), main `dersAc/dersDurum/dersYeri` (kalabalık kavşağa kamera ve halka; 'parca' adımı şehirdeki yoncayı gösterir), kilitli parçaya dokununca ders açılır, Yol aracında 🎓 Akademi düğmesi (yeniden oynanır), `oyun.ders`; `tests/akademi.test.ts`, `docs/gorsel-akademi-ders.png`. Karar: tek yön ve rampa dersle kilitlenmez (zaten yayında, açık kalır). Yol paketi bitti.

## İlk sorular (yanıtlandı)
- (a) Sıra yukarıdaki gibi mi? Öneri: yokuş önce (küçük, bağımsız), sonra tek yön.
- (b) Eski kayıtlardaki katlı kavşaklar: "eski tip" olarak dönüşe açık kalsın mı (önerim; İstanbul kaydın bozulmaz), yoksa hepsi yeni kurala mı geçsin?
- (c) Hazır kavşak parçaları akademi dersinden sonra mı açılsın, yoksa hemen mi?
