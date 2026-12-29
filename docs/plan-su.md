# Su yönetimi: tüketim, baraj sayısı, depolar (SORULAR 274)

**Durum (2026-12-28): A-F önerildiği gibi onaylandı; dört adım da yapıldı.** Taslak: `docs/gorsel-su-yonetimi-taslak.png` (kart, deneme şehri üstüne deneme çizimi; karttaki sayılar 15.000 birimlik örnek şehrindir).

## Kime
- **🧭 Usta Başkan:** suyun bütün hesabı (aşağıdaki kurallar). Oyunun zor kısmı burada.
- **🎨 Serbest Kur ve 🪙 Şehir Başkanı:** bugünkü kolay su kalır; tek fark, barajın boşalması şehrin su kullanımına bağlanır (4. adım).

## Bugün neden zor değil
- Su kulesi (🪙500, 1.200 birim) sınırsız kurulabiliyor. Deneme şehrinin bütün suyu (7.450 birim) 7 kuleyle, 🪙3.500'e karşılanır; kurak yaz yalnızca %20 azaltır.
- Baraj (🪙5.000, 6.000 birim) bu yüzden hiçbir zaman gerekmiyor.
- Baraj şehrin büyüklüğüne bakmadan aynı hızda boşalıyor; ikinci baraj depolanan suyu artırmıyor.
- Yağmur suyu deposu bütün şehirde ortak bir hız eki; 6 depodan sonrasının etkisi yok.

## Gerçek rakamlar
TÜİK 2024: belediyeler kişi başına günde 255 litre su çekiyor (evler, dükkânlar ve kayıplar dahil). Kaynaklar: baraj %39,8, kuyu %29,8, pınar %16,8, akarsu %9,6, göl ve deniz %3,9. Şebeke kaybı yaklaşık üçte bir.
Oyunda deneme şehrinde bir kişiye düşen kullanım 2,21 birim (ev 1, dükkân ve fabrika çalışanlarıyla birlikte). 1 birim ≈ 115 litre sayılırsa oyun da kişi başına 255 litre verir; kartta litre bu katsayıyla yazılır. Tüketim kuralı değişmez.
Kaynak: https://www.alomaliye.com/2025/12/09/su-ve-atiksu-istatistikleri-2024/ (arama özetinden okundu; TÜİK bülteninin kendisi açılmadı).

## Usta Başkan'da yeni hesap
| Kaynak | Kural | Neden |
|---|---|---|
| 💧 Su kulesi | Yer altı suyu 3 kuleye yeter (3.600 birim); sonrakiler aynı suyu paylaşır | Kuyular birbirinin suyunu çeker |
| 🚰 Arıtma | 5.000 birim; dere yazın azalır (Haziran %60, Temmuz %50, Ağustos %60), kurakta %30 | Akarsu mevsime bağlıdır |
| 🏞️ Baraj | Her baraj ayrı depo: 480.000 birim-saat. Şehir yalnızca eksik kalanı çeker, en çok saatte 6.000. Yağmur ve kar doldurur, yazın buharlaşır | Yağmur kışın gelir, su yazın gerekir |
| 🌧️ Yağmur suyu deposu | Çevresindeki (4 kare) çatılardan toplar; depolar çatıları paylaşır. 20 çatılı (dolu) depo yılda ortalama saatte yaklaşık 120, en çok 500 birim | Yer seçimi önemli olsun |
| 🌲 Orman | Kara %15'ten çok ağaçlıysa barajlara gelen su +%10 | Bugünkü eşik |

Baraj %10'un altına inerse su yetmemeye başlar: bugünkü gibi bir bölüm bina susuz kalır, büyümez. Kimse zarar görmez.

**Oyuncunun kararları:** ne zaman ve nereye baraj, kaç depo ve hangi çatıların yanına, dağ eteğine orman, sızıntı tamiri, tasarruf kampanyası ve **su kısıntısı** (yok; hafif −%10; sıkı −%25, refah düşer).

## Ölçülenler
Oyunun kendi havasıyla 100 tohum × 10 yıl. “Krizli yıl” = yılın bir saatinde bile suyun %2'den çoğu eksik. 3 kule hep var.

| Su kullanımı | Arıtma | Baraj | Krizli yıl | 20 depo + orman + kampanyayla |
|---|---|---|---|---|
| 1.500 (köy, kasaba) | 0 | 0 | %0 | %0 |
| 3.500 | 0 | 0 | %49 | %0 |
| 7.500 (deneme şehri kadar) | 1 | 0 | %100 | %0 |
| 7.500 | 1 | 1 | %0 | %0 |
| 7.500 | 0 | 1 | %74 | %5 |
| 15.000 | 1 | 2 | %65 | %12 (kısıntıyla %4) |
| 15.000 | 1 | 3 | %12 | %1 |
| 15.000 | 1 | 4 | %1 | %0 |
| 30.000 | 3 | 5 | %29 | %5 (kısıntıyla %1) |

- Küçük şehir hiç zorlanmaz, orta şehre bir baraj ya da iyi yerleştirilmiş depolar yeter, büyük şehir birkaç baraj ister. **Depolar gerçekten işe yarıyor:** 15.000 birimde iyi yönetim yaklaşık bir baraj kazandırıyor.
- Hesapta kısıntı kendiliğinden devreye girer (%35 altında hafif, %15 altında sıkı); oyunda kararı oyuncu verir. Tüketim sabit alındı, şehir büyürken denenmedi. Bu bir hesap modeli; oyunun içinde yeniden ölçülecek.
- **Yer:** boş haritaya 13-22 baraj sığıyor, ama kurulu deneme şehrine yalnızca 1 tane daha. Bu yüzden öneri şehir büyümeden gelmeli; yer kalmadıysa kart arıtma ve depo önermeli.
- Kolay modlar: boşalma kullanım oranıyla (en az 0,5, en çok 1,25 kat) çarpılırsa barajın %30'un altında kaldığı süre bugünkü %18'den küçük şehirde %3'e iner, en büyük şehirde %26'ya çıkar.

## Yönlendirme
- 💧 kartı: su nereden geliyor, barajlar kaç ay yeter, gelecek 12 ay (olağan ve kurak yıl), “en az N baraj gerekir”, 📍 uygun yer.
- N, kurak yılda bile suyu yetiren en küçük sayıdır; nüfus artışı için %20 pay eklenir.
- Haber en çok yılda bir: “Şehir büyüyor, yeni bir baraj yeri ayır”.

## Çelişkiler (bakılacak)
- `barajDegisim`deki `kampanya: 0.5` indirimi: kampanya zaten tüketimi azaltıyor, yeni hesapta iki kez sayılmamalı.
- Bütün barajlar tek doluluk gösterir: göl görüntüsü ve “çekildi / doldu” haberleri aynı kalır.
- Görev metni “Bir su kulesi daha kur” (`suHerkese`), kaynak kartının “kur” düğmesi ve komşu ricası Usta'da 3 kuleden sonra yanlış yönlendirir: doğru yapıyı göstermeli.
- 1900'de baraj yok: şehir 3 kuleyle kalamaz; o çağda yer altı suyu sınırı uygulanmaz.
- Fırtına planında yağmur suyu deposu yolu da korur: iki fayda aynı yapıda, sorun değil.
- Oyun türü değişirse (Usta ↔ Başkan) hesap da değişir; doluluk yüzdesi korunur. Geri al suyu bozmamalı.
- Yeni okunan cümleler ses paketi 07'ye girer.

## Kararlar
- **A. Kime?** Öneri: bütün hesap yalnızca Usta Başkan'da; çocuk modlarında kolay su kalır.
- **B. Su kulesi sınırı 3 olsun mu?** Öneri: evet. Baraja asıl ihtiyacı bu doğuruyor; sınır kalkarsa zorluk da kalkar.
- **C. Zorluk?** Öneri: tablodaki gibi (15.000 birimde 3 baraj ve iyi yönetim). Daha zor istenirse yağmurun getirdiği su azaltılır.
- **D. Su kısıntısı olsun mu?** Öneri: evet, yalnızca Usta'da, refah bedeliyle.
- **E. Var olan Usta şehirleri?** Öneri: bir oyun yılı eski kural sürer, kart yeni hesabı “gelecek yıl” diye gösterir. Kimsenin şehri bir anda susuz kalmaz.
- **F. Kapatma anahtarı?** Öneri: `SU_YONETIM.acik: false` her şeyi bugünkü hâline döndürür, test denetler.

## Adımlar (her biri ayrı `main`'e)
1. Yeni hesap: kule sınırı, mevsimlik arıtma, baraj başına depo, kullanıma bağlı boşalma, geçiş yılı; oyunun içinde yeniden ölçüm.
2. Depolar: çatı toplama, yer seçerken toplayacağı çatıların parlaması.
3. Kart: kaynaklar, kaç ay yeter, 12 aylık tahmin, gereken baraj, 📍 yer, kısıntı.
4. Kolay modlarda boşalmanın kullanıma bağlanması; görev, komşu ve danışman metinlerinin uyumu.

### 1. adım: yapıldı
- `src/data/suYonetim.ts` (`SU_YONETIM`, `acik: false` kapatır), saf `src/sim/suYonetim.ts`, `world.suUsta/suGecis/suHesabi/suOner`; `tests/su-yonetim.test.ts`.
- Oyunun içinde ölçüldü (deneme şehrinin suyu iki katına çıkarılıp 15.000 birim, 3 kule, 1 arıtma, 25 tohum × 6 yıl, deposuz): krizli yıl 2 barajla %61, 3 barajla %5, 4 barajla %0. Modelde %65, %12, %1 çıkmıştı: aynı yön, biraz daha yumuşak.
- Yeni baraj ve depo yarı dolu katılır (plan söylemiyordu): boş başlasa kurulduğu yıl işe yaramaz, dolu başlasa yıkıp yeniden kurmak su kazandırırdı.
- 250 kişiden küçük şehirde geçiş yılı yok (o boyda üç kule bol bol yeter). Yılı kayıt da geri al da korur; geri alınca boşalan baraj dolmaz.
- Yanlış yönlendiren yerler düzeltildi: görev, kaynak kartı, susuz binaya dokunma ve boru cümlesi üç kuleden sonra arıtma, baraj ya da depoyu gösterir; dördüncü kule kurulunca nedeni söylenir.
- Bu adımda depo sabit miktar toplar; çatı hesabı 2. adımda.

### 2. adım: yapıldı
- `src/sim/depoCati.ts`, ayar `SU_YONETIM.depo.cati` (`acik: false` her depoyu dolu sayar, 1. adıma döner); `tests/depo-cati.test.ts`, `docs/gorsel-su-depo.png`.
- Depo, 4 kare yarıçaptaki ev, dükkân ve fabrika çatılarından toplar; hizmet binalarının çatısı sayılmaz. İki depo aynı çatıyı paylaşır.
- Plandaki “30 çatı = dolu” 20'ye indirildi: yola bitişik boş yerlerde deneme şehrinin en iyi yeri 20 çatı görüyor, 30'a ulaşılamıyordu.
- Çatısız depo su toplamaz; yalnızca deposunun hacmi kalır.
- Kurarken (bilgisayarda gezdirince, telefonda parmak basılıyken) su veren çatılar yeşil parlar ve sayısı yazar; seçim kartında da görünür.
- Oyunun içinde ölçüldü (15.000 birim, 3 kule, 1 arıtma, 2 baraj, 25 tohum × 4 yıl): krizli yıl deposuz %61, 10 iyi yerleştirilmiş depoyla %46, çatısız 10 depoyla %55. En iyi 10 yer birlikte yaklaşık 6 dolu depo kadar toplar, çünkü çatılar paylaşılır. Depo barajın yerini tutmaz, onu destekler.

### 3. adım: yapıldı
- Saf `src/sim/suTahmin.ts` (`suYurut`, `barajGerek`, `suKarti`, `barajYeri`), kart `src/ui/suKart.ts`, ayar `SU_YONETIM.tahmin` (`acik: false` eski kart; haber ve kısıntı da kapanır) ve `SU_YONETIM.kisinti`; `tests/su-tahmin.test.ts`, `docs/gorsel-su-kart.png`.
- Tahmin zar atmaz, her ayın ortalama yağışını kullanır. “Kurak yıl”: yağışın %60'ı gelir, Temmuz yağmursuz. Gerçek hava bilinmez, kart bunu yazar.
- Gereken baraj: olağan bir yıldan sonra gelen kurak yılda su yeten en küçük sayı, %20 büyüme payıyla. Oyunun havasıyla denendi (40 tohum, her birinde ilk yıldan sonraki 5 yıl, deposuz): önerilen sayıda krizli yıl 7.500 birimde %0 (1 baraj), 15.000'de %1 (4 baraj), 30.000'de %6 (6 baraj). Şehir %20 büyürse 15.000'de %11'e, 30.000'de %50'ye çıkar: sayı şehirle birlikte yenilenir.
- Ucuz üç su kulesi eksikse kart barajdan önce onu söyler.
- Baraj yeri bütün kıyıda aranır, yola bitişik olan öne geçer. Yalnızca yol kenarına bakmak yeni şehirde haksız yere “yer kalmadı” dedirtiyordu. Duvarla birlikte gölün ve küçük derenin yeri de parlar (`barajAlani`), çünkü baraj kendi gölünü açar.
- Kısıntı bir seçimdir: kayıtta ve geri alda korunur, kolay modlarda işlemez, refah kartında görünür.
- Haber saat 10'da bakılır, en çok yılda bir verilir; geçiş yılında da çalışır.

### 4. adım: yapıldı
- `SU.baraj.kullanim` (`acik: false` eski hız), `world.suKullanim`; `tests/su-kullanim.test.ts`, `docs/gorsel-su-kolay.png` (çok kullanan şehir kartta görünsün diye oran elle 1,2 yapıldı).
- Çarpan = şehrin su kullanımı ÷ su yapılarının dolu barajla verebildiği su, 0,5 ile 1,25 arasında. Barajın o anki doluluğu orana girmez: girseydi boşalan baraj kendini daha da hızlı boşaltırdı.
- Oyunun havasıyla ölçüldü (25 tohum × 5 yıl, deposuz): barajın %30'un altında kaldığı süre eski kuralda %20; çarpan 0,5'te %3, 0,7'de %10, 0,9'da %16, 1,25'te %28. Deneme şehrinin çarpanı 0,59.
- Kampanya iki kez sayılmaz: oran kampanyasız kullanımla bulunur, kampanyanın yarıya indirmesi ayrıca sürer.
- Metinler: çok kullanan şehirde kart “Bir su kaynağı daha kur: baraj daha yavaş boşalır” der. Usta'da üç kuleden sonra refah kartı kule önermez. Komşunun “bir su kulesi daha” ricası 2 kule ister, sınırın içinde: değişmedi.

Ölçüm betikleri: scratchpad `su/zz-olc3.test.ts.txt`, `su/zz-su2.test.ts.txt`, `su/zz-su3.test.ts.txt`; taslak betiği `su/t.cjs`.
