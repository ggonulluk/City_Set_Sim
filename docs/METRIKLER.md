# Oyun hesap metrikleri: ne neyi, ne kadar etkiliyor?

Denge ayarlarken bakılacak harita (SORULAR 287). Bina bina tablo: [METRIKLER-BINALAR.md](METRIKLER-BINALAR.md) (koddan üretilir, `npm run metrikler`). Oyuncuya anlatım: [YARDIM-EKONOMI.md](YARDIM-EKONOMI.md).

**Bu dosya elle yazılır.** Denge sayısı değişince buradaki “bugün” ve “+%20” sütunları yeniden ölçülmelidir. Son ölçüm: 2026-12-29, deneme şehri (3.366 kişi, normal vergi, gerçek ekonomi). Seçilen aylar farklı mevsimlere düştüğü için aylar arası refah farkında mevsimin de payı var.

## 1. Büyük resim
```mermaid
flowchart LR
  BINA[Hizmet yapıları] -->|çalışan| IS[İş sayısı]
  BINA -->|kapsam, su, elektrik| SEV[Bina seviyesi]
  BINA -->|bakım| GIDER[Gider]
  BINA -->|turizm| GELIR[Gelir]
  IS --> EVI[Ev isteği]
  TRAFIK[Trafik] -->|sıkışık| EVI
  VERGI[Vergi düzeyi] --> EVI
  VERGI --> GELIR
  VERGI --> REFAH[Refah]
  EVI --> NUFUS[Nüfus]
  SEV --> NUFUS
  NUFUS --> ISI[Dükkân ve fabrika isteği]
  ISI --> IS
  NUFUS -->|vergi, devlet payı| GELIR
  DALGA[Canlı / durgun dönem] --> GELIR
  DALGA --> ISI
  DALGA --> ISSIZ[İşsizlik]
  ISSIZ --> REFAH
  YARDIM[Sosyal yardım] --> REFAH
  YARDIM --> GIDER
  SEV --> REFAH
  TRAFIK --> REFAH
  REFAH -->|en az 60| HIBE[Başarı hibesi]
  HIBE --> KASA[Kasa]
  GELIR --> KASA
  GIDER --> KASA
  FIYAT[Dünya fiyatı] --> GELIR
  TESVIK[Teşvik] --> ISI
  TESVIK --> GIDER
```
**Dikkat:** Refah'tan nüfusa ok yok. Bugün refah yalnızca hibeyi, takımın gücünü ve (ters yönde, az) devlet payını etkiler; ev isteğini etkilemez.

## 2. Nüfus: şehir nasıl büyür, neden durur?
Kod: `world.ts` `updateStats`, `grow`. İstek −1 ile 1 arasındadır, üstüne vergi ve dalga eklenir.

| İstek | Formül | Ekler |
|---|---|---|
| Ev | (iş + 40 − nüfus) / 80 | − (1 − trafik puanı) × 0,8; otogar +0,05; vergi +0,1 / 0 / −0,15 |
| Dükkân | (nüfus × 0,35 − dükkân işi + 8) / 40 | dış yol +0,1; otogar +0,08; vergi; dalga ±0,15; teşvik +0,3 |
| Fabrika | (nüfus × 0,45 − fabrika işi + 12) / 40 | dış yol +0,15; vergi; dalga ±0,15; teşvik +0,3 |

- Boş bölgede, istek 0'ın üstündeyse her denemede yapı çıkma olasılığı 0,3 + istek × 0,5.
- Seviye atlama: istek 0,3'ün üstünde, ihtiyaçları tamam; olasılık 0,08 × istek.

**Doyum noktası.** Dükkân ve fabrika birlikte nüfusun %80'i kadar iş ister. Kalan %20'yi hizmet yapıları verir. Bu yüzden **hizmet yapılarındaki her 1 iş, nüfus tavanını yaklaşık 5 kişi yükseltir.** Düz haritada, bol boş bölge, tam hizmet ve akıcı trafikle oynatıldı:

| Hizmet yapılarındaki iş | Şehrin durduğu nüfus |
|---|---|
| 0 | 732 |
| 200 | 2.096 |
| 480 | 3.320 |
| 1.000 | 5.740 |

**Gerçek ekonomide yüzdeli etkiler** (SORULAR 289, `src/data/cekim.ts`). Yukarıdaki sabit eklerin yanında, 200 kişide başlar, 800 kişide tam olur:

| Ne | Etkisi |
|---|---|
| Refah (50 nötr) | hedef nüfus puan başına %0,4; en az −%10, en çok +%6 |
| Su ya da elektrik hiç yoksa | −%25 (eksik kaldığı kadar) |
| Evler okula ve sağlığa uzaksa | −%18 (uzak evlerin payı kadar) |
| Vergi | düşük +%2, yüksek −%5; iş yerlerinde +%1 / −%2 |
| Dönem | canlı +%2, durgun −%2 iş yeri |
| Teşvik | seçilen türde +%4 iş yeri |
| Turist sınırı | geliri nüfusun 0,8 katı kadar turistle sınırlı; su ve elektrik eksikse daha az |
| Aynı yapıdan çok kurmak | 1 + nüfus/600 tanesi tam iş verir, sonrakiler 1/2, 1/3…; pazar k. yapıda 1/k; boş otel beşte bir |

**Elektrik mevsimi** (SORULAR 293, `src/data/elektrik.ts`; gerçek ekonomide):

| Kurulum | En zor ay | O ay üretilen pay | En zor ayda 1.000 elektriğin kuruluş / bakım bedeli |
|---|---|---|---|
| Yalnızca güneş | Aralık | %60 | 833 / 63 |
| Yalnızca rüzgâr | Temmuz | %75 | 800 / 67 |
| 1 güneş paneli + 6 rüzgâr gülü (%40 / %60) | Aralık, Temmuz | %99 | 566 / 46 |

Karışık kurmak yaklaşık %30 ucuzdur. `tam` planı 48 ayda 1.892 ve 1.900 kişiye çıktı (tohum 5 ve 7): büyüme bozulmadı.

Döngü yüzdeyi büyütür: insan azalınca dükkân da azalır, o da işi azaltır. Şehir küçülmez, yalnızca yeni gelen azalır. Basit ekonomide ve öteki oyun türlerinde hiçbiri yoktur.

Yani şehir yer bitmeden de doyar. Tavanı yükselten: çok çalışanlı yapılar (havalimanı 60, üniversite, AVM ve teknoloji merkezi 40). Bedeli bakımdır.

## 3. Gelir
Kod: `world.ts` `budgetPerDay`, `vergi.ts`. `v` = vergi düzeyi (0,7 / 1 / 1,3), `h` = dönem (−1 durgun, 0, 1 canlı).

| Kalem | Formül | Olağan ay |
|---|---|---|
| Çalışan | (çalışan × 1,4 + işsiz × 0,2) × v × 0,65 × (1 + 0,10h) | 3.071 |
| İş yeri | dolu iş × 1,25 × v × 0,65 × (1 + 0,12h); çarşı +%25, organize sanayi +%20 | 1.098 |
| Dışarı satış | fabrika vergisinin dışarı satılan payı × (1 + 1,5 × (fiyat − 1) + taşıma farkı) | 1.307 |
| Alışveriş | en çok 3 müşteri × dükkân işi × 0,6 × v × 0,65 × (1 + 0,18h) | 1.034 |
| Devlet payı | nüfus × 1,1 × (0,8 + 0,4 × (1 − refah/100)) × (1 + 0,05h) | 3.456 |
| Turizm | yapıların turizmi × 0,4 × çeşit × otel × havalimanı × (1 + 0,20h) | 3.278 |
| Uçuş, paket, pazar, gemi, gişe, takım | sabit bedeller | 554 |

## 4. Gider
| Kalem | Formül | Olağan ay |
|---|---|---|
| Yapı bakımı | her yapının bakımı; 250 kişiye kadar %60'ı indirimli, 600'de indirim biter | 6.925 |
| Yenileme payı | (yapı + yol bakımı) × 0,7 × (nüfus − 400) / 2.600, en çok tam | 5.056 |
| Yol | kare × 0,5 | 298 |
| Sosyal yardım | işsiz × 1,2 ya da 2,4 (%14'ü vergi olarak döner) | 0 / 99 / 199; durgunda 0 / 420 / 840 |
| Teşvik | seçilen türün iş yeri vergisinin yarısı | seçime bağlı |
| Dışarıdan alma | eksik ekmek × 0,26, eksik mal × 0,35 × fiyat × taşıma | seçime bağlı |

## 5. Ağırlıklar: bir sayıyı %20 artırırsam ne olur?
Aylık kalan paranın değişimi (🪙). **Önce en etkililerle oyna.**

| Ağırlık | Yeri | Bugün | Olağan ay | Durgun ay |
|---|---|---|---|---|
| **Bütün bakımlar** | `ekonomi.ts` `HIZMET_FIYAT.*.bakim` | yapıya göre | **−2.327** | −2.327 |
| **Yenileme oranı** | `ekonomiUsta.ts` `yenileme.oran` | 0,7 | **−1.011** | −1.011 |
| Devlete giden vergi payı | `devlet.pay` | 0,35 | −701 | −617 |
| Devlet payı, kişi başı | `devlet.kisi` | 1,1 | +691 | +685 |
| Turizm çarpanı | `ekonomi.ts` `TURIZM.gelirCarpan` | 0,4 | +656 | +525 |
| Çalışan vergisi | `EKONOMI.vergi.calisan` | 1,4 | +614 | +552 |
| Fabrika vergisi | `vergi.sanayi` | 1,25 | +337 | +296 |
| Alışveriş vergisi | `vergi.alisveris` | 0,6 | +207 | +170 |
| Dükkân vergisi | `vergi.ticaret` | 1,25 | +144 | +126 |
| Yol bakımı | `EKONOMI.yolBakim` | 0,5 | −101 | −101 |
| Dalga: turizm | `etki.turizm` | 0,20 | 0 | −131 |
| Dalga: çalışan | `etki.calisan` | 0,10 | 0 | −61 |
| Dalga: iş yeri | `etki.isyeri` | 0,12 | 0 | −58 |
| Dalga: alışveriş | `etki.alisveris` | 0,18 | 0 | −37 |
| Dalga: devlet payı | `etki.devlet` | 0,05 | 0 | −36 |
| Organize sanayi eki | `organize.ts` `gelir` | 0,20 | +16 | +14 |

Oyuncunun kendi düğmeleri: düşük vergi −1.998, yüksek vergi +2.042; temel yardım −83 (durgunda −390), güçlü yardım −165 (durgunda −779).

**Para dışındaki ağırlıklar**

| Ağırlık | Yeri | Bugün | Neyi değiştirir |
|---|---|---|---|
| Dönem uzunluğu | `dalga.olagan`, `dalga.uc` | 5-9, 4-7 ay | Durgunluk sıklığı: on yılın yaklaşık %21'i durgun, ilki ortalama 15. ayda |
| İşsizlik cezası | `DESTEK.refah` | %3'ten sonra 60, en çok 5 | Durgunlukta refah (örnek şehirde −4) |
| Hibe koşulu | `hibe.ay/gerek/refah/pay` | 24 ay, 22 iyi, 60, 0,5 | Hibe ne kadar sık ve ne kadar |
| Şartlı destek | `DESTEK.sartli` | pay 0,5; 3 ay | Teklifin çekiciliği ve sıkışıklığı |
| Teşvik | `TESVIK.indirim/istek/ay` | 0,5; 0,3; 12 | Bedel ve gelen iş yeri |
| Kredi | `BIRIKIM.kredi` | %0,8-2; taksit gelirin %15'i | Borcun bedeli ve sınırı |
| Fiyat oynaklığı | `TICARET.fiyat` | 70-130 | Beklemenin kazancı ve riski |

## 6. Refah
Dokuz parçanın toplamı 100 (tablo: METRIKLER-BINALAR.md). Üstüne eklenenler ve düşenler: gürültü −10'a, fabrika gürültüsü −3'e, kirli hava −3'e, işsizlik −5'e, vergi +3 / −6, su kısıntısı −2 / −6, maç günü ±5, takım kazanınca +2, toplanma alanı hazırlığı.
Örnek şehir, durgun ayda 58: Mutluluk 14/14, Hizmetler 6/16, Doğa 6/10, Herkes için 1/8, Eğlence 10/10, Sofra 3/9, Trafik 7/12, Su ve elektrik 8/12, Turizm 9/9, Gürültü −3, Hazırlık 1, İşsizlik −4.

**Fabrika ve ev (SORULAR 307, `FABRIKA_ETKI`).** Fabrikaya 2 kare yakın ev payı × 6 = gürültü; 4 kare yakın ve arada ağacı olmayan ev payı × 4 = kirli hava; ikisi de en çok 3. `tam` planı, üç tohumun 36. ay ortalaması:
| Şehir | Refah (son yıl) | Nüfus | Kasa |
|---|---|---|---|
| Düzenli, etki açık ya da kapalı | 51,9 | 1.181 | 2.825 |
| İç içe, etki kapalı | 42,1 | 720 | 11.346 |
| İç içe, etki açık | 35,8 | 709 | 7.811 |

## 7. Zor ya da kolay gelirse
Bir seferde **tek sayı** değiştir, sonra `npx vitest run tests/ekonomi-usta.test.ts tests/butce-denge.test.ts`.

| Şikâyet | İlk bakılacak | Yön |
|---|---|---|
| Büyük şehirde para hiç kalmıyor | `yenileme.oran` | 0,7 → 0,6: ayda yaklaşık +720 |
| Büyük şehirde para yine çok | `yenileme.oran` | 0,7 → 0,8 |
| Orta boy şehir birden zorlaşıyor | `yenileme.bas` / `son` | aralığı genişlet (400-3.000 → 600-4.000) |
| Durgunluk hissedilmiyor | `etki.*` birlikte | hepsini 1,5 katına çıkar |
| Durgunluk bezdiriyor | `dalga.uc` | 4-7 → 3-5 ay |
| Turizm her şeyi çözüyor | `TURIZM.gelirCarpan` | 0,4 → 0,35 (basit ekonomiyi de değiştirir) |
| Hibe hiç gelmiyor | `hibe.gerek` | 22 → 20 |
| Kimse teşvik kullanmıyor | `TESVIK.indirim` | 0,5 → 0,3 (ucuzlar) |

`ekonomi.ts`'deki sayılar **Şehir Başkanı**'nı ve basit ekonomiyi de değiştirir. `ekonomiUsta.ts`'dekiler yalnızca gerçek ekonomiyi değiştirir; önce orayı dene.

## 8. Ölçerken görülen zayıf noktalar
**Durum (2026-12-30): 1, 2, 7, 8 ve 9 düzeltildi**, ölçüsü bölüm 9'da. 3'ün etkisi büyüdü ama parası oynanarak ölçülmedi. 4, 5, 6 ve 10 duruyor. Aşağıdaki sayılar düzeltmeden öncesidir.

1. **Refahın nüfusa etkisi yok.** Mutsuz şehir de aynı hızla büyür. Refahı yükseltmenin para karşılığı yalnızca hibedir: iki yılda 6.700, yani ayda yaklaşık 280.
2. **Yüksek vergi çok kârlı.** Ayda +2.042 getirir; bedeli 6 refah ve biraz istek. Doymuş şehirde istek zaten bittiği için bedel neredeyse yoktur. Birinci maddeyle birlikte düzelir.
3. **Teşvik parayla kendini zor öder.** Yeni dükkân 437'ye gelir, ayda 6 getirir; ancak en büyük boya çıkarsa 11 ayda öder. Ders olarak doğru, seçenek olarak zayıf kalabilir.
4. **Durgunluk bütçeyi az sarsar.** Tam durgun ayda örnek şehir yaklaşık sıfırda kalıyor. Kartın önerdiği iki aylık yedek (24.600) buna göre fazla temkinli; yedek asıl kredi taksiti ve yardım varken işe yarar.
5. **Refahı düşük şehir biraz fazla devlet payı alır.** Bilerek öyle (az gelişmişe destek), ama ilk maddeyle birleşince refaha önem vermemek az da olsa kazandırıyor.
6. **Gelirin dörtte biri turizmden.** Turistik yapıların çoğu ayda artıda; hizmetlerin hiçbiri değil.
7. **🔴 Hizmetsiz şehir en zengin şehir.** 1. seviye yapılar su, elektrik, okul istemiyor. Yalnızca yayılıp turistik yapı kuran deneme şehri 4 yılda 127.000-133.000 🪙 biriktirdi; hizmetlerini kuran şehir 2.500-3.300. Refahı 35-39, ama refah parayı etkilemiyor (madde 1).
8. **🔴 Pazar yığmak nüfus tavanını kaldırıyor.** Pazarın geliri k. yapıda 1/k'ya düşüyor ama 8 çalışanı düşmüyor. 350 🪙'ye 8 iş, yaklaşık 40 kişi. 101 pazarlı deneme şehri 4.720 kişiye çıktı. Boş otelin 15 işi de aynı şekilde sayılıyor.
9. **İstek ekleri büyük şehirde neredeyse etkisiz.** Ev isteği farkı 80'e bölündüğü için −0,15'lik yüksek vergi cezası, şehrin büyüklüğü ne olursa olsun yaklaşık 12 kişi eder (0,15 × 80). Teşvikin +0,3'ü ve durgunluğun −0,15'i dükkânda 12 ve 6 iş eder. Yüksek vergili deneme şehri normalden **hızlı** büyüdü (48. ayda 1.516'ya karşı 1.320; aynı tohum, ilk robot sürümü). Çözüm: ekler oranla çalışmalı (hedef nüfusun yüzdesi gibi).
10. ✅ **Düzeltildi (294, `src/data/kasaba.ts`): aileler sırayla taşınır.** Bölüm 9'daki `tam` sayıları hızlı başlangıçladır; aynısı için deneme oyuncusunu `HIZLI=1` ile çalıştır. Önceki hâli: **İlk ay çok hızlı, sonraki yıl çok yavaş.** Deneme şehri ilk ayda (6 dakika) 500 kişiye çıkıyor, 12. ayda 690'da. Yayılan şehirde binalar 2. seviyeye neredeyse hiç geçmiyor: her boş kare isteği tüketiyor, seviye atlamak ise istek 0,3'ün üstünde olsun istiyor.

**Kalan bir pürüz:** okulsuz şehir küçük kalıyor ama parası hâlâ birikiyor (4 yılda yaklaşık 40.000), çünkü harcayacağı bakım yok. Bunu para cezasıyla değil karneyle göstermek daha doğru (SORULAR 290).

## 9. Başvuru kurulumu: denge neye göre ölçülür?
Bu bölüm “en iyi oyun” değil, **karşılaştırma çizgisidir**: şehrin buna göre çok iyi ya da çok kötüyse dengede bir şey var demektir. `node scripts/deneme-oyuncusu.mjs <plan> <tohum> <ay>` şehri kendi kendine kurar. Kredi, teşvik, toplu taşıma ve bölge planı kullanmaz; insan daha iyisini yapabilir. Düz harita, Usta Başkan, gerçek ekonomi.

**Oran.** 10 ev karesi : 5 dükkân : 4 fabrika. Formülden de deneme şehrinden de (411 : 200 : 155) aynı çıkar.

**Yerleşim.** Ortada hizmet yapıları, çevresinde 12-14 kare içinde ev, dükkân, fabrika. İtfaiye ve karakol 12, hastane 14, okul 10 kareye yetişir: aynı çemberde toplanan şehir bir takım hizmetle büyür, dağılan şehir aynı iş için 4 itfaiye kurdu. Ana yol cadde olsun ve haritanın kenarına çıksın.

**Sıra**
| Nüfus | Kurulan | Neden |
|---|---|---|
| 0 | Kenara çıkan cadde, ilk bölgeler, su kulesi, rüzgâr gülü, ilkokul | Şehir dışı bağlantısı turizmin de şartı |
| 200 | Sağlık ocağı, karakol, park, semt pazarı | Ev 2 için gerekenler; pazar açılır açılmaz kâra geçer |
| 350 | Heykel, anıt, ikinci pazar | Bakımı az, turisti var |
| 550-700 | Banka, saat kulesi, ikinci okul, daha çok su | Turizm çeşidi |
| 700-1.000 | Üç otel (üç ayrı turistik yapı olunca) | Her biri 15 iş ve turizmi artırır |
| 1.000+ | Belediye, arıtma, güneş paneli; sonra büyük anıt, müze, otogar | Bakımı bu nüfus taşır |

**Beklenen gidiş** (`tam` planı, tohum 5, düzeltmeden sonra)
| Ay | Nüfus | Ayda kalan 🪙 | Refah |
|---|---|---|---|
| 1 | 508 | 872 | 57 |
| 6 | 544 | 578 | 53 |
| 12 | 608 | 637 | 55 |
| 24 | 956 | 569 | 56 |
| 36 | 1.160 | 662 | 58 |
| 48 | 2.004 | 1.268 | 57 |

**Planlar, düzeltmeden önce ve sonra** (tohum 5, 48 ay)
| Plan | Önce: nüfus / kasa | Sonra: nüfus / kasa | Ne gösteriyor |
|---|---|---|---|
| `tam` | 1.668 / 2.479 | 2.004 / 3.713 | Başvuru |
| `tamYuksek` (hep yüksek vergi) | ölçülmedi | 1.460 / 16.923 | Daha zengin ama dörtte bir küçük: gerçek bir seçim |
| `yalnizSu` (okul, sağlık yok) | ölçülmedi | 452 / 42.675 | Küçük kalır, parası birikir |
| `hizmetsiz` | 1.208 / 127.464 | 384 / 33.306 | Artık en büyük değil |
| `pazarYigan` | 4.720 / 81.074 | 592 / 1.083 | Pazar yığmak işe yaramaz |

Tek tohumluk sayılar kabadır: aynı plan başka tohumda %20 kadar oynar.

**Absürtlük eşikleri.** Şunlardan biri olursa not et: hizmetleri eksik şehir rahatça para biriktiriyor; kasa 24. ayda 15.000'i geçti ve yapacak bir şey yok; aynı yapıdan beşinci kez kurmak hâlâ işe yarıyor; bir yıl boyunca doğru şeyleri yapıp hiç büyüyemiyorsun.

### Plaj ve otel
- **Plaj:** para getirmez, turist çekmez. Kare başı 10 🪙, bakımı yok. 5 kare çevreye mutluluk verir; yan yana 6 kare, Ev 3'ün mutluluk şartını tek başına karşılar (0,27; şart 0,25). Bütün süslerin toplam katkısı 0,30'da durur, yani refahın mutluluk parçasının yarısı.
- **Otel:** kendi başına gelir yazmaz, **turizmi %25 artırır** (otel başına ayda en çok 150 🪙). Bakımı 40, büyük şehirde 68. Turizm gelirin ayda 160'ı (büyük şehirde 270'i) geçmeden bakımını çıkarmaz. En kazançlı hâlinde 1.500 🪙'yi 14-18 ayda öder. En çok 3 otel dolar ve her biri ayrı türde bir gezilecek yer ister. Ayrıca 15 iş verir, bu da yaklaşık 75 kişilik yer açar.

## 10. Bunu genişletmek
Sıradaki adaylar: trafik ağırlıkları (yol hızı, kavşak, toplu taşıma payı), su yönetimi, takım gücü, üretim zinciri. Bina tablosu yeni yapı eklenince kendiliğinden genişler; yeni yapı bir gruba yazılmazsa betik hata verir.
