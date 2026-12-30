# 12+ hava olayları: fırtına, tahmin, su basan yollar (SORULAR 262)

**Durum (2026-12-28): 4. adım ✅, plan bitti (kıyı seti, önlemler, görev; `docs/gorsel-kiyi-seti.png`). 3. adım ✅ (su basan yollar). A-F önerildiği gibi onaylandı. 1. adım ✅ (tahmin, uyarı kartı, görüntü, ses; kural değişmedi; `docs/gorsel-firtina.png`). 2. adım ✅ (vapur seferini durdurma; `docs/gorsel-vapur-durdur.png`). Sırada 3. adım: su basan yerler ve yolu kapatma.**

1. adımda bulunan: bir ay bir oyun günü sürdüğü için fırtınaların yarısına yakını bir bayramın ya da 10 Kasım’ın saatlerine değiyor. Seçimde önce değmeyenler alınıyor (değen pay %55’ten %46’ya indi), değende uyarı plandaki gibi sarı kalıyor. Şimşek çakmıyor: yanıp sönen ışık bazı oyunculara dokunur; yerine uzaktan yumuşak gök gürültüsü var.
 Taslak: `docs/gorsel-hava-taslak.png` (oyunun içinde deneme çizimi; kıyı setinin modeli taslakta kabadır).

2. adımda bulunan: her vapurun bekleme süresini ayrıca saklamak gerekmedi. Vapur iskelede kalıyor, tarifedeki yeri yine o iskeleye gelince sefere katılıyor; bu yüzden sıçrama olmuyor, kayda da yalnızca oyuncunun kararı giriyor. Kayıt fırtına sürerken açılırsa vapurlar yerini tarifeden alır. Durdurulmazsa refah 24 oyun saati boyunca 2 puan düşer, para gitmez. Demo şehirde ölçüm (tek deneme): araç +%2, duran araç payı %34 → %37.

## Erken haberin karşılığı (SORULAR 295)
Eskiden 1,5 dakika önce haber almak da yetiyordu; teknoloji merkezinin fırtınada bir kazancı yoktu. Hazırlığı zaman isteyen önlemler eklendi:

- **👷 Kum torbası** (`FIRTINA.kum`): bir yol 4 oyun saati (1 dakika), kare başına 15 🪙. Yol açık kalır, su basmaz, fırtına geçince kalkar.

- **✋ Rüzgâr gülü** (`FIRTINA.gul`): durdurulmayan her 3 gülden biri arızalanır, fırtınadan sonra 24 saat (bir ay) daha üretmez, onarımı 150 🪙. Bir gül 2 saatte durur; durunca fırtına bitene kadar elektrik üretmez. Elektrik yalnızca bu yüzden azsa oyun yeni santral önermez.

| Haber | Kaç saat önce | Yetişen yol | Yetişen gül |
|---|---|---|---|
| Hiçbir şey yok | en çok 6 | 0 (su basacak yer önceden bilinmiyor) | 2-3 |
| Teknoloji merkezi | en çok 12 | 2, ilk dakikada karar verilirse | 5-6 |
| Uydu | en çok 24 | 2, rahat | 11-12 |

## Kime
Yalnızca 12+ ve bütçeli oyun (🪙 Şehir Başkanı ve 🧭 Usta Başkan). Serbest Kur’da, 5-8 ve 9-11 yaşta, Görev Modu’nda ve hava olayları kapalıyken hiç çıkmaz. Kimse yaralanmaz, bina yıkılmaz.

## Ölçülenler
**Ne sıklıkta?** Günde 4 hava dilimi var, bir dilim yaklaşık 90 gerçek saniye. 200 tohum × 10 yılda art arda yağışlı dilimler sayıldı (kurak yaz kuralı hesaba katılmadı, gerçek sayı biraz daha az):
- En az 2 dilim süren yağış yılda ortalama 1,6 kez var; yılların %85’inde en az bir tane.
- Yani yeni bir zar gerekmez: **fırtına = en az iki dilim süren yağış, yılda en çok 2.** Hava tohumdan geldiği için tahmin her zaman tutar.

**Nereyi su basar?** Su seviyesinden en çok 0,4 birim yüksek ve suya en çok 2 kare uzak yerler. Yeni haritalarda karanın yaklaşık %4-8’i, büyük İstanbul’da yaklaşık %9’u (0,3 ve 0,5 sınırlarıyla sayıldı). Deneme şehrinde 16 ayrı yol parçası çıkar; yalnızca 3’ü üç kareden uzun. Bu yüzden kısa parçalar sayılmamalı, bir fırtınada en çok 2 yer seçilmeli.

**Trafiğe etkisi** (deneme şehri, saat 7, 12, 17; 10 karelik en büyük yer; toplam biten yolculuk):

| Durum | Biten yolculuk | Suda duran araç (ortalama) |
|---|---|---|
| Su yok | 1325 | 4,5 |
| Su var, yol açık, araçlar yavaş | 1276 (−%4) | 5,5 |
| Yol kapalı, yeni çıkanlar başka yoldan | 1267 (−%4) | 2,1 |
| Yol kapalı, yoldakiler de hemen döner | 1176 (−%11) | 0,6 |

(İlk satırdaki araçlar kuru yoldan geçenler.) Tek şehirde üç saat denendi; koşular arasında birkaç yüzdelik oynama var, −%4’lerin farkı anlamlı değil.
- Tıkanma ve yolculuktan vazgeçen araç çıkmadı. 3-5 karelik yerlerde belirgin fark yok.
- **Yolu kapatmak trafiği hızlandırmıyor.** Oyuncuya “kapatırsan trafik rahatlar” denemez. Gerçek kazanç güvenlik: arabalar suda kalmaz, çekici gerekmez. Gerçekte de neden budur.
- Yoldaki bütün araçları bir anda döndürmek pahalı. Yalnızca yeni çıkanlar ve kapalı yere yaklaşanlar dönmeli.
- Tek yolu olan mahalle kapatılırsa ulaşılmaz kalır: böyle yolda “Kapat” sunulmaz, araçlar yavaş geçer.

## Nasıl oynanır
1. **Uyarı.** Renkler gerçekteki MeteoUyarı gibi: 🟡 dikkatli ol, 🟠 tehlikeli, 🔴 çok tehlikeli. Oyunda sarı ve turuncu kullanılır. Ne kadar önce haber geldiği şehre bağlı:
   - Hiçbir şey yokken 1 dilim (~1,5 dk) önce: “Fırtına yaklaşıyor”.
   - 🔬 Teknoloji merkezi varsa 2 dilim (~3 dk) önce ve su basabilecek yerler haritada.
   - 🛰️ Uydu gökteyse 4 dilim (~6 dk) önce, saatiyle.
   - 1900 ve 1950’de teknoloji merkezi yok: ilk satır geçerli (barometre).
2. **Karar.** Vapur seferlerini durdur, su basabilecek yola 🚧 koy.
3. **Fırtına.** Koyu bulut, sık yağmur, dalga; su basan yolda su. Kışın kar fırtınası: su basmaz, yalnızca vapur kararı vardır.
4. **Sonuç kartı.** Ne oldu, hangi karar işe yaradı, bir dahakine ne yapılabilir.

**Vapur durdurulmazsa:** kaptan fırtına başlayınca kendisi durur, iskeledeki yolcular ıslanır, o gün şehrin sevinci biraz düşer. Erken durdurulursa yolcular baştan otobüs ya da köprüyle gider.

**Yol kapatılmazsa:** birkaç araba suda kalır (herkes iyi), belediyenin çekicisi alır, küçük bir gider yazılır.

## Önlemler
Her su basan yerin riski üç basamak: çok, orta, az. Her önlem bir basamak düşürür, kartta ✅ ile görünür:
- 🌧️ Yakında yağmur suyu deposu (var olan yapı).
- 🌳 Çevrede yeterli ağaç (var olan).
- 🧱 **Kıyı seti** (yeni; Peyzaj’da kıyı karelerine çizilir, kare başına ücretli).

Risk “az” ise o yolu su basmaz. Baraj önlem sayılmaz: depo ve ağaçla aynı işi üçüncü kez ödüllendirir.

## Denge
- Bir fırtınanın toplam gideri şehrin bir günlük gelirinin en çok %5’i; önlem alınmışsa 0. Kasa eksiye düşürülmez.
- İlk fırtına 500 nüfustan ve ilk yıldan önce gelmez. Şehir yüklendikten sonraki sakin süreye uyar.
- 255 (gelişmiş ekonomi) açılırsa sigorta ve bakım bütçesi buraya bağlanabilir; şimdi yapılmaz.

## Çelişki denetimi
| Var olan | Karar |
|---|---|
| Hava ayarı “Kapalı” | Fırtına da yok (görünmeyen şey ceza vermesin); “Hafif”te görüntü hafif, kural aynı |
| Vapurun yeri yalnızca saatten hesaplanıyor | **En zor kısım.** Durdurmak için her vapurun beklediği süre ayrıca tutulup kayda yazılmalı; yoksa sefer açılınca vapur sıçrar |
| Vapur bekleyen ve aktarma yapan yolcu | Duran iskeleye yeni yolcu gitmez, bekleyen yürür ya da otobüse geçer |
| Otobüs durağı kapalı yolda | O durak fırtına boyunca atlanır |
| Görev araçları (siren) | Kapalı yoldan yavaş geçebilir; yoksa bir ev yardımsız kalırdı |
| Kaza olayının yavaş yolu | Aynı anda iki yavaşlatma çarpılmaz, büyük olanı geçerli |
| Öteki olaylar ve “Ekipleri ben yöneteyim” | Fırtına sürerken yeni büyük çağrı çıkmaz |
| 10 Kasım, bayram, bando, düğün, maç | O gün fırtına varsa uyarı sarıda kalır, yol su basmaz; tören bozulmaz |
| Kurak yaz | O ay yağmur zaten silinir |
| Uydu kartındaki tahmin | Aynı hesap; kartta ⛈️ görünür |
| Geri al | Kapatılan yol ve durdurulan sefer geri al listesine girmez, kendi düğmesiyle açılır |
| Telefon | Kart altta; aynı anda tek kart kuralına uyar |

## Kararlar (onayını bekliyor)
- **A.** Yalnızca 12+ ve bütçeli oyun. *Öneri: evet.*
- **B.** Yılda en çok 2 fırtına, 500 nüfustan ve ikinci yıldan itibaren. *Öneri: evet.*
- **C.** Yol kapatma “trafiği hızlandırır” diye değil, güvenlik için anlatılsın. *Öneri: evet, ölçüm bunu gösterdi.*
- **D.** Gider en çok günlük gelirin %5’i, önlem varsa 0. *Öneri: evet.*
- **E.** Yeni yapı yalnızca kıyı seti. *Öneri: evet.*
- **F.** Kışın kar fırtınası yalnızca vapuru etkilesin (kar küreme sonraya). *Öneri: evet.*

## Sıra (her biri ayrı commit, ayrı birleştirme, tek satırlık kapatma)
1. Tahmin ve uyarı kartı, fırtına görüntüsü ve sesi. Hiçbir kural değişmez.
2. ✅ Vapur seferini durdurma.
3. ✅ Su basan yerler, yolu kapatma, sonuç kartı ve gider (`docs/gorsel-su-baskini.png`, `FIRTINA.su.acik`).
   - **Yer seçimi değişti:** "en uzun kıyı yolu" kuralı deneme şehrinde kimsenin geçmediği yolu seçti, karar boşa gidiyordu. Artık 90 örnek yolculuğun en çok geçtiği 3-5 karelik düz parça seçiliyor. Seçim fırtına bilinince bir kez yapılır, kayda yazılır.
   - **Kapatılınca bir mahalle yalnız kalacaksa** o yer hiç seçilmez (planda "Kapat sunulmaz, araba yavaş geçer" yazıyordu): "suyla kaplı yola girilmez" derken başka çare bırakmamak çelişki olurdu.
   - Kapalı yoldaki binaya gidenler girer, bariyer onlara kalkar. Süren fırtınada da kapatılıp açılabilir.
   - Su basmışken yangın, kaza ve deprem yeni başlamaz.
   - **Ölçüm (10 saat, tek deneme):** deneme şehri: suda aynı anda 3,0 → 0,25 araba, biten yolculuk açıkken 562-637, kapalıyken 571-595 (fırtına yokken 567-643). Görev Merkezi şehri: suda 9,2 → 1,1 araba, biten yolculuk açıkken 1071-1096, kapalıyken 996-1015 (yaklaşık −%7). Kapatmak trafiği hızlandırmıyor, arabaları sudan uzak tutuyor. Büyük İstanbul ölçülmedi: dolu bir büyük şehir hazır değil. Tek kıyı yolu olan şehir testte: yer seçilmiyor.
   - Dayanak: AFAD, Sel sayfası ("su ile kaplı yoldan gitmeye çalışmayın"), https://www.afad.gov.tr/afadem/sel
4. ✅ Kıyı seti ve önlemler, 12+ yönetici görevi. Risk orta iken su 1,5 yerine 3 saat sonra gelir ve en çok bir araba kalır; az iken su basmaz.

## Kaynaklar (2026-12-28)
- Uyarı renkleri: [MGM, MeteoUyarı](https://www.mgm.gov.tr/Meteouyari/meteouyari-nedir.aspx).
- “Suyla kaplı yoldan geçme” öğüdü AFAD’a dayandırılan haberlerden ([TRT Haber](https://www.trthaber.com/haber/turkiye/seller-artiyor-tedbirleri-ogrenmek-hayat-kurtarir-597683.html)); AFAD’ın kendi sayfası bulunamadı. Metin yazılırken resmî sayfadan doğrulanmalı.
