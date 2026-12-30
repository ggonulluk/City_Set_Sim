# Doyan şehir: Usta Başkan büyüme bitince ne yapar? (SORULAR 285)

**Durum (2026-12-29): yalnızca plan ve taslak. Kod yok, onay bekliyor.** Taslak: `docs/gorsel-doyan-taslak.png` (sayılar ve adlar örnek).

## Şehir neden durur?
Ölçüldü (docs/METRIKLER.md bölüm 2): boş bölge bol, hizmet tam, trafik akıcıyken bile şehir bir nüfusta duruyor. Hizmet yapılarında 200 iş varken 2.096, 1.000 iş varken 5.740 kişide. Yani doyum bir hata değil, kuralın sonucu. O andan sonra oyunda sorulan soru kalmıyor: “daha büyük” bitince “daha iyi” başlamalı.

## Bugün elimizde olanlar
Rozetler, mahalle oylaması, takım ve kupa, uydu projesi, başarı hibesi, şartlı destek, bölge planları (organize sanayi, çarşı, eğlence semti, koruluk, okul mahallesi). Hepsi tek tek var; onları bir araya getiren uzun hedef yok.

## Öneri: omurga “başkanlık dönemi”
Bir dönem **iki yıl** (24 ay). Normal hızda yaklaşık 2,5 saat, ⏩ ile 50 dakika. Dört yıl ilk düşüncemizdi; 5 saat ederdi, sonucu görmek için fazla uzun. Başarı hibesi de 24 aya baktığı için ikisi aynı ritimde olur.

1. **Başlangıç:** şehrin bugünkü hâlinden çıkan altı sözden **üçünü** seçersin. Her sözün yanında bugünkü sayı, hedef ve zorluğu yazar. Bazı sözler birbiriyle yarışır (vergiyi düşürmek ile büyük proje gibi).
2. **Ortası:** bir yıl sonra kısa ara rapor; istersen bir sözü değiştirirsin, karnede yazar.
3. **Sonu:** **dönem karnesi.** Söz söz: başta kaçtı, şimdi kaç. Sonra “bu dönem en çok ne değişti” ve mahallelerin görüşü.
4. **Sonraki dönem:** yeni sözler; önceki dönemin ihmal ettiği konu öne gelir.

Ceza ve seçim kaybetme yok. Ödül para değil, kalıcı iz: dönem plaketi, kent meydanında bayrak, şehir günlüğünde sayfa. (Para ödülü zengin şehri daha da zenginleştirir, kararları kolaylaştırırdı.)

### Söz kartları (oyunun zaten ölçtükleriyle)
| Söz | Ölçüsü | Zorlayan yanı |
|---|---|---|
| 🌳 Yeşil şehir | Doğa parçası | Arsa ister, bakım artar |
| 🚗 Akan yollar | Trafik puanı, yoğun saatte | Yıkım ve toplu taşıma parası |
| ♿ Herkes için | Bank, gölge, geçidi yakın ev payı | Mahalle mahalle emek |
| 💧 Kurağa hazır | Barajların yaz sonu doluluğu | Yıllar öncesinden yatırım |
| 🛡️ Sağlam kasa | Durgunlukta eksiye düşmeden, kredisiz | Öteki sözlere para kalmaz |
| 🍽️ Kendi ekmeğimiz | Dışarıdan almadan yeten ekmek | Köy ve yer ister |
| 📷 Misafir şehir | Turist sayısı | Trafik ve gürültü artar |
| 🧾 Hafif vergi | Bir yıl düşük vergi | Ayda yaklaşık 2.000 🪙 eksik |
| 🏘️ Geride mahalle kalmasın | En düşük mahallenin puanı | Parayı merkeze değil kenara |

### Karne yarışı (SORULAR 290)
İki oyuncu aynı süreyi oynar (ör. 10 oyun yılı), karnelerini yan yana koyar.
- **Zaman çizgisi:** her yılın sonunda refah, mutluluk, trafik, nüfus, kasa ve geride kalan mahalle yazılır. İki çizgi üst üste gösterilir: kim nerede öne geçti, neden?
- **Dip toplam yılların ortalamasıdır**, son günün değil. Son yıl park yığmak ya da dokuz yıl ihmal edip toparlamak kazandırmaz.
- **Para tek başına puan değildir.** Boşta duran büyük kasa puan vermez; kasanın eksiye düşmemesi verir. Yoksa hizmetsiz şehir yine kazanır.
- **Adil başlangıç:** aynı harita, aynı tohum (durgunluklar aynı aya gelir), aynı oyun türü ve ekonomi. Ayrı ise karne bunu yazar.
- **Süre:** 10 oyun yılı normal hızda 12 saat, ⏩ ile 4 saat. 2 ve 4 yıllık kısa yarış da olmalı.
- **Çevrimiçi olmadan:** karne küçük bir dosya ya da kodla paylaşılır; hesap, sunucu ve kişisel bilgi gerekmez. Dosya elle değiştirilebilir, bu yüzden arkadaş arası yarış içindir.
- **Karar H:** puanın ağırlıkları. *Öneri: refah 40, geride kalan mahalle 20, trafik 15, nüfus 15, sağlam kasa 10. Deneme oyuncusunun şehirleriyle sınanır: hizmetsiz şehir en altta çıkmıyorsa ağırlıklar yanlıştır.*

#### Genel karne taslağı (2026-12-30, docs/gorsel-karne-taslak.png)
Tek başına yapılabilir, dönem sözlerini beklemez. H-L önerildiği gibi onaylandı.
- **Dört ekran:** Şehir karnem (ortalama, çizgi, beş ölçü, en çok puan bekleyen yer), Yıl yıl, Karne yarışı, Yarış kur.
- **Ölçüm** (deneme oyuncusu, tohum 5, 48 ay, önerilen ağırlıklar): hizmetli şehir 48, pazar yığan 43, su ve elektrikten başka hizmeti olmayan 38. Hizmetsiz şehir 41.081 🪙 biriktirdiği hâlde sonuncu. Tek tohum.
- **Görülen zayıflıklar:** sağlam kasa üçünde de 10/10, bu ölçümde ayırt etmedi. Geride kalan mahalle fabrikadan uzaksa hiçbir şey yapılmadan 5 puan alıyor. Trafik refahın içinde de sayılıyor, etkisi iki kez.
- **Karar I. Yer?** *Öneri: 📊 göstergeler panelinde "🎓 Karnem" düğmesi; ekrana yeni sabit düğme eklenmez.*
- **Karar J. Kime?** *Öneri: yalnızca Usta Başkan.*
- **Karar K. Nüfusta tam puan kaç kişide?** *Öneri: 3.000 (taslaktaki varsayım); büyük haritada yeniden ölçülür.*
- **Karar L. Var olan şehir?** *Öneri: karne bugünden başlar, geçmiş yıllar uydurulmaz. Yarış yalnızca yeni şehirde.*
- **Adımlar:** 1. Karnem ve yıl yıl ✅ (SORULAR 303). 2. Yarış kurma, dosya, karşılaştırma ✅ (SORULAR 305).
- **İkinci ölçüm** (oyunun gerçek karnesi, 36 ay): hizmetli şehir tohum 7'de 44,1, tohum 11'de 44,5; hizmetsiz 37,9 ve 38,3. Sıralama üç tohumda da aynı.
- **Trafik:** hizmetli şehir büyüdükçe trafikten hizmetsizden az puan alıyor (3,7'ye karşı 5).

## Omurgaya takılan bölümler
| Bölüm | Ne olur | Karar |
|---|---|---|
| **1. Refah işe yarasın** (önkoşul) | Usta'da refah ev isteğini biraz artırır ya da azaltır | Yüksek vergi ile mutlu şehir arasında gerçek bir seçim |
| **2. Dönem ve karne** | Yukarıdaki omurga | Hangi üç söz |
| **3. Mahalle dönüşümü** | Eski mahalle seçilir; üç yoldan biri: onar, yeşillendir, yenile. Birkaç ay sürer, evler iskeleyle görünür | Ucuz ve yavaş mı, pahalı ve hızlı mı; o sırada mahallede iş azalır |
| **4. Büyük projeler** | Yıllara yayılan, aşamalı işler: trafiksiz merkez, metro hattı, temiz enerjiye geçiş, dere ıslahı. Her aşamada taksit | Dönem boyunca para bağlanır; durgunlukta beklet ya da borçlan |
| **5. Şehrin kimliği** | Turizm, sanayi, bilim ya da liman kenti: birini güçlendirir, birini zayıflatır; dönemde bir kez değişir | Neyden vazgeçiyorum |
| **6. İkinci şehir** (256) | Öteki kayıttaki şehirle mal ve yolcu alışverişi | Yalnızca sen 256'yı açınca |
| **7. Hazır senaryolar** | “Kurak yıllar”, “borçlu şehir”, “sıkışan merkez”: hazır şehir, üç söz, bir dönem | Doyan şehri olmayan da oynar |

## Ne zaman başlar?
Nüfus 1.500'ü geçmiş ve son 12 ayda %3'ten az büyümüşse bir kez sorulur: “Şehrin büyüdü. Bundan sonra nasıl bir şehir olsun?” İsteyen 1.000 nüfustan sonra Şehrim menüsünden kendisi başlatır. “Şimdi değil” denirse tekrar tekrar sorulmaz.

## Çelişki denetimi (kod okunarak)
| Mevcut | Çelişki | Çözüm |
|---|---|---|
| Görev kartı | Sözler de kart isterse iki görev listesi olur | Dönem sürerken görev kartı sözleri gösterir; hikâye görevleri bitmiş olur |
| Rozetler | Aynı ölçüler (yeşil, su) iki kez ödül | Rozet eşiği geçince bir kez; söz, başladığın yere göre iyileşme ister |
| Başarı hibesi | “Sağlam kasa” ile aynı koşullar | Hibe para, söz plaket verir; aynı sayaç kullanılır, ayrı hesap yok |
| Şartlı destek | Büyük proje ile aynı yapı | Projeye giren yapı şartlı destekte önerilmez |
| Uydu projesi | Büyük projenin ilk örneği | Aynı aşama kartı kullanılır, uydu olduğu gibi kalır |
| Mahalle oylaması | Karnedeki mahalle görüşü | Aynı mahalle hesabı kullanılır |
| Basit ekonomi | “Sağlam kasa”, “Hafif vergi” anlamını yitirir | Basitte bu iki söz önerilmez, dönem yine oynanır |
| Ev isteği ve refah | Var olan şehirlerde nüfus oynayabilir | Yavaş yavaş gelir; şehir küçülmez, yalnızca yeni gelen azalır |
| Kaydetme, geri al | Sözlerin başlangıç sayıları | Kayda yazılır, geri al dokunmaz |
| Çocuk modları | Karmaşıklık | Yalnızca Usta Başkan; öteki türler aynı kalır |

## Adımlar (her biri ayrı onay, ayrı birleştirme, ayrı kapatma anahtarı)
1. Refah ev isteğini etkiler (ölçüm ve denge).
2. Dönem: söz seçimi, ara rapor, karne, plaket.
3. Mahalle dönüşümü.
4. Büyük projeler (önce trafiksiz merkez).
5. Şehrin kimliği.
6. Hazır senaryolar.

İlk iki adım tek başına yeterli bir bütün: oyuncu amaçsız kalmaz. Gerisi beğenilirse eklenir.

## Kararlar
- **A. Kime?** *Öneri: yalnızca Usta Başkan.*
- **B. Dönem iki yıl mı?** *Öneri: evet, 24 ay. Dört yıl çok uzun, bir yıl sözlerin tutulmasına yetmiyor.*
- **C. Kaç söz?** *Öneri: altıdan üç. Hepsini seçememek kararın kendisi.*
- **D. Tutulmayan sözün sonucu?** *Öneri: ceza yok, karnede açıkça yazar ve sonraki dönem öne gelir. Seçim kaybetme yok.*
- **E. Refah ev isteğini etkilesin mi?** *Öneri: evet. **Düzeltme (2026-12-30):** ilk önerim olan ±0,15 ölçülünce yalnızca 12 kişi etti, işe yaramaz. Etki nüfus hedefinin yüzdesi olmalı (docs/METRIKLER.md bölüm 8, madde 9). Bu olmazsa sözlerin çoğu şehirde bir şey değiştirmez.*
- **F. Kendiliğinden mi sorulsun?** *Öneri: evet, bir kez; ayrıca menüden başlatılabilir.*
- **G. Sıra?** *Öneri: 1 ve 2, sonra dur ve dene.*

## Bilinmeyenler
- Süreler hesapla bulundu, gerçek oyuncuyla denenmedi.
- Refahın nüfus hedefini yüzde kaç oynatacağı 1. adımda ölçülecek.
- Ekonomi denemen bittikten sonra bu plandaki para sayıları değişebilir.
