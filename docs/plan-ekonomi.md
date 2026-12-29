# Gelişmiş ekonomi: dalga, ticaret, birikim, destek (SORULAR 255)

**Durum (2026-12-29): A-F önerildiği gibi onaylandı. 1. adım ✅ (`ses-ogut`).** Taslak: `docs/gorsel-ekonomi-taslak.png` (sayılar örnek); yapılan: `docs/gorsel-ekonomi-dalga.png`.

## Onayla gelen iki istek (2026-12-29)
- **Gerçek / Basit ekonomi seçimi:** Usta Başkan'da Ekonomi kartından her an değişir. Basit = bugünkü ekonomi; sonraki adımlar da (ticaret, faiz, transfer, teşvik) basitte kapalı olacak. Kod: `world.ekonomiSec`, hepsi `world.ekoUsta` kapısından geçer. ✅ 1. adımda.
- **Başarı hibesi:** şehir iki yıl boyunca iyi yönetilirse para gelir. Ayrı küçük adım (1b), aşağıda.

## 1. adımda ölçülen (deneme şehri, 3.366 kişi, normal vergi)
| | Gelir | Gider | Kalan |
|---|---|---|---|
| Basit (eski) | 13.475 | 7.223 | +6.252 (%46) |
| Gerçek, olağan | 13.516 | 12.279 | +1.237 (%9) |
| Gerçek, canlı | 15.099 | 12.279 | +2.820 (%18) |
| Gerçek, durgun | 11.933 | 12.279 | −346 (−%2); yüksek vergiyle +1.402 |

1.000 kişilik şehir: +1.417 yerine olağanda +1.214, durgunda +911. 232 kişilik kasaba: +398 yerine +449, durgunda +380. Yani zorluk şehir büyüdükçe gelir.
Dönemler: olağan 5-9 ay, canlı ve durgun 4-7 ay (plandaki 5-16 ay oyunda çok uzundu: bir ay normal hızda 6 dakika). İlk durgunluk ortalama 15. ayda.
Küçük kasaba indirimi devlet payına katılmadı, olduğu gibi kaldı (küçük şehir kötüleşmesin). Şehirdeki görünür sonuçlar 2b'de yapıldı.

## 1b. Başarı hibesi ✅ (onaylandı 2026-12-29, `docs/gorsel-ekonomi-hibe.png`)
- Kod: `EKONOMI_USTA.hibe` (tek satırla kapanır), `hibeAy`, `world.hibe`. Koşullara her ay saat 18.00'de bakılır (trafiğin yoğun olduğu saat). Basit ekonomide sayaç durur, silinmez.
- Deneme şehri bugün üç koşulu tutuyor, elektriği yetmiyor.
- Ayda bir dört koşula bakılır: refah en az 60, su ve elektrik yetiyor, trafik en az orta, kasa eksiye düşmemiş (destek alınmamış).
- Son 24 ayın en az 22'sinde hepsi tamamsa **bir aylık gelirin yarısı** kadar hibe gelir (en çok 10.000 🪙). Sayaç baştan başlar, yani en erken iki yılda bir.
- Ekonomi kartında ilerleme: “İyi geçen ay 13 / 22” ve dört koşulun bugünkü hâli. Bir kötü ay emeği silmez.
- Neden az: hibe ödül olmalı, bütçenin yerini tutmamalı. Deneme şehrinde iki yılda yaklaşık 6.700 🪙, yani ayda 280.

## 2. Dış ticaret ✅ (`docs/gorsel-ekonomi-ticaret.png`)
- Kod: `TICARET` (`acik: false` = eski hâl), `dunyaFiyat` (tohum + ay, kayda yazılmaz), `world.ticaret` (seçim ve bekleyen mal kayıtta, geri al dokunmaz), kart sekmesi `ticaretHtml`.
- Fabrika malının fiyatı 70-130 arasında oynar. Dışarı satılan malın vergisi ayrı kalem oldu; fiyat olağansa toplam değişmez. Taşıma: yol pahalı, tren orta, gemi ucuz.
- **Hemen sat / Depoda beklet:** bekleyen malın vergisi de bekler, ayda %2 fire olur, depo (kişi başına 3) dolunca artan satılır. Satışa çıkınca iki ayda biter. Beklerken dışarı giden kamyon yoktur.
- **Dışarıdan al:** eksik ekmek ve mal tamamlanır, parası her ay gider. Kart kendi üretiminin kuruluş ve aylık bedelini yanında gösterir (o ayki verimle: kışın daha çok tarla ister).
- Ölçüm (deneme şehri, bir oyun, 24 ay): satış vergisi ayda 826-1.656 🪙. Ekmek açığını almak ayda yaklaşık 250, üretmek (yazın) 600 🪙 kuruluş + ayda 52.

## 2b. Durgunluğun izleri ✅ (`docs/gorsel-ekonomi-durgun-iz.png`)
- Kod: `DURGUN_IZ` (`acik: false` = iz yok), `kiralikDukkanlar`, `render/kiralikView.ts` (iki çizim çağrısı).
- Durgun dönemde dükkânların yaklaşık yedide birinin önüne “KİRALIK” levhası konur; alışverişe giden azalır. Dükkân kapanmaz, bütçeye ek etkisi yoktur.
- Ölçüm (üçer deneme, 7 oyun saati): alışveriş yolculuğu ortalama 98'den 55'e indi; trafik puanı 0,60'tan 0,59'a, yani neredeyse aynı.

## 3. Birikim ve kredi ✅ (`docs/gorsel-ekonomi-birikim.png`)
- Kod: `BIRIKIM` (`acik: false` = sekme yok, eski kredi çalışır), `krediTeklif`, `birikimOgut`, `world.birikim`, `world.ustaKrediAl`, `krediBilgi` (iki kredi türünün ortak bilgisi).
- **Birikim:** ayda %0,3; ay içinde çekilen para o ayın faizini kazanmaz. Kasa eksiye düşerse ya da taksite yetmezse eksik buradan gelir. Basit ekonomiye dönünce hesap kasaya döner.
- **Kredi:** 3.000 / 10.000 / 30.000, 12 / 24 / 36 ay, aynı anda tek kredi. Oran %0,8'den başlar, borcun yıllık gelire payıyla en çok %2'ye çıkar; o yıl destek alındıysa %0,2 fazla. Taksit aylık gelirin %15'ini, faiziyle borç yıllık geliri geçemez.
- Ölçüm (deneme şehri): 10.000 🪙 için 12 ayda 620, 24 ayda 1.208, 36 ayda 1.808 🪙 faiz.
- Eski küçük / büyük kredi sürüyorsa eski koşuluyla biter; destek krediye dönerse yine küçük kredi gelir.

## 4. Sosyal yardım ve şartlı destek ✅ (`docs/gorsel-ekonomi-destek.png`)
- Kod: `DESTEK` (`acik: false` = sekme ve işsizlik etkisi yok), `world.destek`, `world.issiz`, `yardimAyar`, `sartliCevap`, `sartliKur`.
- **İşsiz:** olağan zamanda %2, tam durgun ayda yaklaşık %10; iş yeri azsa artar (en çok %20 daha). %3'ü geçince refah düşer (en çok 5 puan).
- **Yardım:** kişi başına ayda 1,2 (temel) ya da 2,4 (güçlü); %14'ü alışveriş vergisi olarak döner.
- **Şartlı destek:** devlet okul, sağlık ocağı, arıtma gibi on yapıdan birini önerir; kabul edip üç ayda kurarsan fiyatın yarısı geri gelir. Sonraki teklif: yapınca 6, geçince 4, söz tutulmayınca 10 ay sonra. Teklif, yapıya ihtiyaç olup olmadığına bakmaz.
- Ölçüm (deneme şehri, durgun ay): yardım yok −168 🪙 / refah 64; temel −558 / 66; güçlü −949 / 68. Olağan ayda temel yardım 99 🪙.

## 5. Teşvik ve sonuç kartı ✅ (`docs/gorsel-ekonomi-tesvik.png`, levha: `docs/gorsel-ekonomi-yeni.png`)
- Kod: `TESVIK` (`acik: false` = bölüm, indirim ve levha yok), `world.tesvik`, `world.tesvikSon`, `tesvikBasla`, `tesvikIndirim`, `tesvikDene`, `LevhaView`.
- Dükkân ya da fabrika; bütün şehir ya da bir bölge planı. 12 ay boyunca iş yeri vergisi yarıya iner, istek 0,3 artar. Aynı anda tek teşvik, yarıda kesilmez.
- **“Olmasa da gelecekti” tahmini:** her yeni yapı denemesinde aynı zar, teşviksiz istekle de okunur; teşvikle fazladan gelen iş yerleri isteği düşürdüğü için bu etki geri eklenir.
- Ölçüm (deneme şehrinin değiştirilmiş hâlleri, bir yıl; aynı şehir teşviksiz de oynatıldı):

| Durum | Teşviksiz gelen | Teşvikle gelen | Kartın “gelecekti” tahmini | Vazgeçilen vergi |
|---|---|---|---|---|
| Dükkân isteği yüksek | 37 | 37 | 36 | 3.222 |
| Dükkân isteği düşük | 8 | 12 | 8 | 1.749 |
| Fabrika isteği düşük | 9 | 12-13 | 9-10 | 6.260 |
| Fabrika isteği çok düşük | 0 | 0 | 0 | 4.980 |

- Gelen iş yerlerinin önünde, teşvik sürdükçe “YENİ” levhası (bina 2. seviyeye çıkınca kalkar). Durgun dönemdeki “KİRALIK” levhasıyla aynı dükkânda çıkmaz.

## Kime
Yalnızca **🧭 Usta Başkan** (12+ için önerilen tür). 🎨 Serbest Kur, 🪙 Şehir Başkanı ve Görev Modu bugünkü gibi kalır. Tek satırlık kapatma: `EKONOMI_USTA.acik`; her adımın kendi anahtarı da olur.

## Bugün neden karar yok
Deneme şehri (3.406 kişi) ölçüldü: ayda 13.830-14.080 🪙 gelir, 7.223 🪙 gider. Paranın yarısı artıyor, dört ayda kasa 16.800'den 37.300'e çıktı. Kredi, faiz ve tasarrufa gerek kalmıyor.
Dışarı satılan mal (2.700) sabit; fiyatı yok. Ekmek 1.000 eksik ama dışarıdan alınamıyor.

Dalga eklense ne olur? Kaba hesap (oyun değil, ayrı bir model; gelir payları deneme şehrinden, 3.000 deneme × 10 yıl; durgunlukta kalemler %10-20 düşer, mal fiyatı oynar):

| Fazla (gelirin payı) | Eksi geçen ay | En derin toplam açık (aylık gelirin katı): ortanca / 10'da 9 |
|---|---|---|
| %48 (bugün) | %0 | 0 / 0 |
| %15 | %0 | 0 / 0 |
| %10 | %10 | 0,11 / 0,19 |
| %5 | %20 | 0,49 / 0,69 |

Sonuç: dalga tek başına yetmez. Büyük şehirde fazla %10 dolayına inmeli; iki aylık yedek o zaman bütün durgunlukları karşılar.

## Öneri
| Bölüm | Kural | Oyuncunun kararı | Bilimsel dayanak | Gerçekte kimin işi |
|---|---|---|---|---|
| **1. Dalga ve denge** | Ekonomi canlı, olağan, durgun dönemlerden geçer (5-16 ay). İş, alışveriş ve turizm geliri ile talep değişir. Yapılara **yenileme payı** gelir (eskiyen yapı için ayrılan para) | İyi günde harcamak mı, yedek ayırmak mı | Yedek kuralı: en az iki aylık gider (GFOA) | Dalga: kimsenin; yedek: belediye |
| **2. Dış ticaret** | Mal fiyatı her ay oynar (çoğu zaman 76-125, olağanı 100). Satılan malın vergisi fiyatla değişir. Eksik ekmek ve mal dışarıdan alınabilir; yol pahalı, tren ve gemi ucuz | Sat ya da beklet; al ya da kendin üret | Karşılaştırmalı üstünlük ve fırsat maliyeti (OpenStax); dışarı satan iş, şehirde başka iş de doğurur (Moretti 2010; büyüklüğü tartışmalı) | Satış: şirketler; ucuz ekmek alımı: belediye yapabilir |
| **3. Birikim ve kredi** | Birikim hesabı ayda %0,3 faiz, faiz de faiz kazanır. Kredide tutar ve vade seçilir; oran %0,8'den başlar, borç gelire göre büyüdükçe artar. Borcun üst sınırı var | Biriktir, borçlan ya da bekle; kısa vade ya da uzun vade | PISA 2022 finansal okuryazarlık çerçevesi (plan yapma, risk ve getiri) | Belediye; borç sınırı 5393 sayılı Kanun md. 68'de |
| **4. Transfer** | **Devlet payı:** %80 nüfusa, %20 gelişmişliğe göre (az gelişmişe çok). **Sosyal yardım:** işsizlere; bir kısmı alışverişle döner. **Şartlı destek:** okul ya da arıtma yaparsan yarısı devletten | Yardım ne kadar; şartlı destek planıma uyuyor mu | Gelen hibe, aynı gelir artışından çok harcama doğurur (“sinek kâğıdı etkisi”, tartışmalı) | Devlet payı 5779 sayılı Kanun; yardım: ikisi de |
| **5. Teşvik** | Bir sektöre ya da bir bölgeye 12 ay vergi indirimi. Bitince sonuç kartı: kaç yapı geldi, kaçı teşviksiz de gelirdi | Değer mi, nereye | Slattery ve Zidar 2020: iş gelir, ama geniş büyümeye güçlü kanıt yok | Büyük teşvik: devlet; küçük indirim: belediye |

**Oyunun sadeleştirmeleri (kartta “?” ile yazılır):** Gerçekte belediye iş yerinden ve alışverişten bu kadar vergi almaz, çoğu devlete gider. Devlet payı eklenirken bugünkü vergiler o kadar azaltılır; yani yeni bedava para gelmez.
**“Teşviksiz de gelirdi” sayısı** tahmindir: aynı ayda, aynı talepte ve indirimsiz büyüme olasılığından hesaplanır.

## Görünüm
Bütçe kartına tek düğme: **📈 Ekonomi**. Ayrı kart, dört sekme: Durum, Ticaret, Birikim, Destek (transfer ve teşvik). Telefonda kart kayar, sekmeler üstte kalır. Şehirde görünür sonuçlar: durgunlukta dükkânlarda daha az müşteri ve “kiralık” tabelası, ticarette dolu ya da boş giden kamyon, teşvik bölgesinde bayraklı sokak.

## Çelişki denetimi (kod okunarak)
| Mevcut | Çelişki | Çözüm |
|---|---|---|
| Belediye kredisi (150) | İki kredi sistemi olur | Usta'da yenisi eskinin yerine geçer; süren eski kredi eski koşuluyla biter |
| Destek hediyesi (yılda iki) | Yedek ayırmanın anlamı azalır | Usta'da yılda bir hediye, kalanı kredi; oyun yine bitmez |
| Küçük kasaba indirimi | Devlet payıyla aynı iş | Usta'da devlet payının içine girer, küçük kasaba bugünkünden kötü olmaz |
| Depoda bekleyen mal vergiyi düşürüyor | “Depoda beklet” seçeneğini cezalandırır | Bilerek bekletilen mal ceza yemez; depo dolunca satılır |
| Organize sanayi ve çarşı kazancı | Teşvikle üst üste biner | Kazançları kalır; teşvik toplam vergiyi sıfırın altına indiremez |
| Bütçe dengesi testi | Eski hedefler (+4.000..+7.000) Usta'da değişir | Test iki tür için ayrı yazılır; Şehir Başkanı'nınki aynı kalır |
| Süren Usta kayıtları | Gelir birden düşer | Yeni denge 12 ayda yavaş yavaş gelir, başında haberi çıkar |
| “Neden eksi?” cümlesi ve aylık rapor | Yeni nedenler ve kalemler eksik | Durgunluk, yenileme payı, devlet payı ve faiz eklenir |
| Ses | Yeni cümleler kayıtsız | Sayısız sabit cümleler paket 09'a |

## Adımlar (her biri ayrı onay ve ayrı birleştirme)
1. ✅ Dalga, yenileme payı, devlet payı ve yeni denge; Durum bölümü; Gerçek / Basit seçimi.
1b. ✅ Başarı hibesi.
2. ✅ Dış ticaret.
3. ✅ Birikim ve kredi.
4. ✅ Sosyal yardım ve şartlı destek.
5. ✅ Teşvik ve sonuç kartı.

256 (şehirler arası ticaret) sonra 2. adımın üstüne kurulabilir: “dünya” yerine oyuncunun öteki şehri alıcı olur.

## Kararlar
- **A. Kime?** *Öneri: yalnızca Usta Başkan.*
- **B. Büyük şehirde aylık fazla bugünkü yarıdan %10 dolayına insin mi?** *Öneri: evet, 12 ayda yavaş yavaş. Bu olmazsa öteki bölümler süs kalır. Usta belirgin biçimde zorlaşır.*
- **C. Durgunluk önceden haber versin mi?** *Öneri: evet, iki ay önce “işler yavaşlıyor” haberi gelir; ne kadar süreceği söylenmez.*
- **D. Ekonomi terimleri?** *Öneri: “faiz, vade, teşvik, yenileme payı” gerçek adıyla yazılsın, yanında tek cümle açıklama olsun.*
- **E. Yanlış kararın sonucu?** *Öneri: oyun bitmez, ama bedeli gerçek olur: yılda bir hediye destek, pahalanan kredi, duran büyüme.*
- **F. Sıra?** *Öneri: yukarıdaki 1-5.*

## Kaynaklar ve güven
Sayfaların kendisi açılamadı (ağ izni), bilgiler arama özetlerinden okundu. 5393 md. 68'deki borç sınırının oranı ve 5779'un bugünkü metni doğrulanamadı; oyunda oran verilmez, gerekirse önce mevzuattan bakılır.
- Yedek para: https://www.gfoa.org/risk-analysis , https://civicfed.org/node/4150
- Karşılaştırmalı üstünlük: https://openstax.org/books/principles-economics-3e/pages/33-1-absolute-and-comparative-advantage
- Yerel iş çarpanı: https://eml.berkeley.edu/~moretti/multipliers.pdf (yeniden yapılan çalışmalar daha küçük buluyor)
- Teşvik: https://www.nber.org/papers/w26603
- Hibe etkisi: https://www.nber.org/system/files/working_papers/w14579/w14579.pdf
- Devlet payı: https://alomaliye.com/2008/07/15/il-ozel-idarelerine-ve-belediyelere-genel-butce-vergi-gelirlerinden-pay-verilmesi-hakkinda-kanun-5779-sayili-kanun/
- PISA 2022: https://www.oecd.org/en/publications/pisa-2022-assessment-and-analytical-framework_dfe0bf9c-en/full-report/component-4.html
