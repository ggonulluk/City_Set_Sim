# Arsa satışı: bugün para, yarın yük (SORULAR 315)

**Durum (2026-12-31): A-J onaylandı. 1. adım (kurallar, kilitler, kayıt, ölçüm) kodda; ekranda henüz görünmez. Ölçümle değişen kurallar en alttaki "1. adımın sonucu" bölümünde: çelişirse orası geçerlidir.** Taslak: `docs/gorsel-arsa-taslak.png`.

## Fikir
Oyuncu boş bir yeri parselleyip satar, parasını hemen alır. O arsada söz hakkını yitirir: alıcı istediğini kurar, şehir yükünü taşır. İsterse sonra bugünkü bedeliyle geri alır (kamulaştırma). Yalnızca simülasyon, 12+ ve gerçek ekonomi.

**Boyalı bölgeden farkı:** bölgeyi de özel kişiler doldurur, ama oyuncu yıkıp değiştirebilir ve peşin para almaz.

## Ölçümler
Deneme oyuncusu, `tam` planı, düz harita, tohum 5, 7 ve 11. 24. ayda (yaklaşık 940 kişi) şehir dallandırıldı, 48. aya kadar oynatıldı. Üç tohumun ortalaması:

| 24. ayda ne oldu | Nüfus (48. ay) | Kasa (48. ay) | Refah (son yıl ortalaması) |
|---|---|---|---|
| Hiçbir şey | 1.379 | 1.016 | 52 |
| Yalnızca 3.000 🪙 | 1.980 | 3.797 | 56 |
| Yalnızca site (9 ev, 270 kişi) | 1.777 | 3.062 | 56 |
| Yalnızca 6 büyük dükkân | 1.892 | 2.218 | 56 |
| Satış: 3.000 🪙 ve site | 2.131 | 7.596 | 59 |
| Satış, ayda 300 🪙 ek yük | 2.091 | 4.962 | 59 |
| Satış, ayda 600 🪙 ek yük | 1.762 | 3.401 | 57 |

Sitenin kurulduğu anda: gelir +407 ile +522, gider +142 ile +167, su +285 ile +321, elektrik +285 ile +332, refah −5 ile −6.

**Çıkan sonuçlar**
1. **Doğal yük yetmez.** Su, elektrik ve hizmet ihtiyacına karşın satış her tohumda kazandırıyor. Ayrı ve görünür bir aylık yük gerekir.
2. **Erken para çok güçlü.** Büyüyen şehir parayı hemen yatırıma çevirdiği için 3.000 🪙 iki yılda nüfusu %36-49 artırıyor. Ayda 600 yük bile (bedelin %20'si) iki yılda bunu silmiyor. Yani yük tek başına dengelemez; **ne zaman ve kaç kez** satılabildiği de sınırlanmalı.
3. **Al-sat açığı.** Canlı dönemde satıp durgunlukta geri alan oyuncunun 10 yıllık kârı (200 tohum, arsa bedelinin yüzdesi):

| Dönem etkisi | Geri alma payı %0 | %20 | %30 | %50 |
|---|---|---|---|---|
| ±%10 | +65 | +1 | **−32, hiçbir tohumda kâr yok** | −97 |
| ±%20 | +131 | +72 | +43 | −16 |
| ±%30 | +196 | +143 | +117 | +64 |

**Bilinmeyenler:** deneme oyuncusu kredi kullanmaz ve parasını hep yatırır; insan böyle oynamayabilir. İki yıldan sonrası ve 1.500 kişinin üstünde satış ölçülmedi. Tohum sayısı az.

## Fiyat
`kare × 120 × konum × bölge × şehir × dönem`
- **Konum:** merkezde 1,8, şehrin kenarında 0,6. Merkez belediyedir; yoksa binaların ortası.
- **Bölge:** plana ya da boyaya göre dükkân 1,3; konut 1,0; plansız 0,8; sanayi 0,8.
- **Şehir:** 0,7 + nüfus / 3.000, en az 0,8, en çok 2.
- **Dönem:** canlı +%10, durgun −%10.

| 3×3 arsa | 1.500 kişi | 2.000 kişi | 3.000 kişi |
|---|---|---|---|
| Kenar, konut | 780 | 890 | 1.100 |
| Orta, konut | 1.560 | 1.770 | 2.200 |
| Merkez, dükkân | 3.030 | 3.450 | 4.300 |

Örnek şehirde (3.366 kişi) yola yakın 270 boş 3×3 yer var; konut bedeli 1.180 ile 3.260 arasında, ortancası 2.550.

## Kararlar
- **A. Kimde?** *Öneri: Usta Başkan, gerçek ekonomi ve 12+ birlikte. Biri eksikse düğme hiç görünmez.*
- **B. Ne zaman açılır?** *Öneri: 1.500 kişi ve belediye binası. Ölçümde erken para dengeyi en çok bozan şeydi.*
- **C. Kaç arsa?** *Öneri: yılda en çok 2; aynı anda satılmış en çok 6 arsa.*
- **D. Büyüklük ve yer?** *Öneri: 2×2, 3×3, 4×4; boş, düz ve yola yakın. Köy, kıyı, park, koruluk ve toplanma alanı satılamaz (kıyı herkesindir).*
- **E. Alıcı?** *Öneri: iki teklif. Yapı kuran (bölgeye göre site, çarşı ya da atölye) ve bekleten: %10 çok verir, aylık yükü yok, ama arsa 6-18 ay boş durur, çevrenin mutluluğu düşer, sonra kendisi kurar.*
- **F. Aylık yük?** *Öneri: vergisi düşüldükten sonra bedelin %10'u. Satmadan önce kartta yazar. Ayrıca su, elektrik, okul ve trafik ihtiyacı gerçekten artar.*
- **G. Geri alma?** *Öneri: bugünkü arsa bedeli + %30 + üstündeki yapı (kare başına 250). Satıştan sonra 12 ay geçmeli. Yapı kalkar, arsa boşalır.*
- **H. Dönemin fiyata etkisi?** *Öneri: ±%10. Daha fazlası, %30 payla bile al-satı kârlı yapıyor.*
- **I. Karne ve hibe?** *Öneri: satış geliri başarı hibesinin gelir hesabına girmez. Karnede puan vermez, yıl satırında "satılan arsa" diye yazar.*
- **J. Denge ölçütü?** *Öneri: satan şehir 24. ayda önde, 60. ayda satmayandan geride ya da başa baş olmalı. Tutmazsa F ve C değişir; ölçülmeden oyuna açılmaz.*

## Çelişki denetimi (kod okunarak)
| Mevcut | Çelişki | Çözüm |
|---|---|---|
| Yık, Taşı, boyama, yol, süs, arazi | Satılmış arsayı bozar | Araç orada çalışmaz, nedenini söyler |
| Geri Al | Eski kayda dönünce arsa boşalır, para kasada kalabilir | Satış ve geri alma Geri Al adımı olmaz; eski bir adım geri alınınca satışlar kredi gibi korunur |
| Belediye kredisi | İkisi de peşin para | Kredi biter, arsanın yükü bitmez; kart ikisini karşılaştırır |
| Basit ekonomiye geçiş | Yük durur, satıp geçen kazanır | Basitte yeni satış yok, satılmış arsa kilitli ve yükü sürer |
| Yaş değişince | Kart kaybolur, arsa kilitli kalır | Yük durur, arsa kilitli kalır; geri dönünce sürer |
| Büyük şehirde gelir fazlası (yaklaşık %10, 255) | Peşin para bozabilir | J ölçütüyle birlikte ölçülür |
| Karne yarışı | Biri satar, öteki satmaz | İkisinde de açık; karnede satılan arsa sayısı görünür |
| Olaylar | Özel yapıda yangın | Ekipler her yapıya gider, değişmez |
| Nüfus tavanı | Site işten çok kişi getirir | Ev isteği düşer, işsizlik artabilir; bu da yükün parçası |
| Eski kayıtlar | Alan yok | Boş sayılır |

## Adımlar (her biri ayrı kayıt, tek satırla kapanır: `ARSA.acik`)
1. Kurallar ve ölçüm: fiyat, yük, satış, geri alma (görüntüsüz). 60 aylık ölçümle F ve C kesinleşir.
2. ✅ Arsa kartı (Bölgeler > Arsa sat), haritada parsel çizgisi, satılmış arsanın kartı, kilit ve uyarı cümleleri. Görsel: `docs/gorsel-arsa-kart.png`.
3. ✅ Alıcının yapıları: şantiye (2 ay), sonra aynı biçim ve renkte binalarla site, çarşı ya da atölye; boş bekleyen arsa ve “SATILDI” levhası; yapı bitince haber. Kapatma: `ARSA_YAPI.acik`. Görsel: `docs/gorsel-arsa-yapi.png`.
4. ✅ Geri alma kartı (bedelin parçaları, taşınacak kişi, vergi ve pay ayrı, kaç ayda döneceği), bütçe raporu satırları (satış, altyapı, geri alınan arsa) ve karnede 🏷️ satılan arsa sütunu (yalnızca satış olan şehirde; puanı etkilemez, yarışta da görünür). Kapatma: `ARSA.geri.acik`. Görsel: `docs/gorsel-arsa-geri.png`.

1. adımdan sonra ölçüm sonucu kullanıcıya gösterilir; ölçüt tutmazsa 2. adıma geçilmez.

## 1. adımın sonucu (2026-12-31)

Kullanıcının sorusu: "Bekletecek alıcıya satmak, her ay gider ödemekten daha mı avantajlı? Fırsat maliyeti ve o anki kent durumuna göre değişen bir tercih olmalı." Haklıydı: ilk kuralda satılabilir yerlerin %0'ında kuran alıcı daha iyiydi, seçim yoktu.

**Değişen kurallar**

| Karar | Önce | Şimdi | Neden (ölçüm) |
|---|---|---|---|
| C | Aynı anda 6 arsa | **4** | 6 arsa satan şehir her tohumda battı (60. ayda ayda 2.000-3.000 🪙 açık) |
| E, fiyat | Bekleten %10 çok verir | **Bekleten az verir:** kuranın %80'i; canlı dönemde %95'i, durgunda %65'i | Parasını bağlayan alıcı pazarlık eder. Eski kuralda canlıda satıp durgunda geri almak da kârlıydı |
| E, bedel | Yalnızca mutluluk | **Çevredeki yapıların (6 kare) vergisi %30 azalır + kare başına 5 🪙 çit ve temizlik + refah en çok −3** | Kalabalık yerde pahalı, kenarda ucuz |
| F | Bedelin %10'u, vergi geri alınır | **Kare başına 22-60 🪙 altyapı payı; vergisi gerçekten gelir** | Bedele bağlı yük, ucuz kenar arsasını bedava kazanç yapıyordu |

Altyapı payı şehrin durumuna bağlıdır: su ve elektrik doldukça, hizmet bekleyen bina çoğaldıkça 22'den 60'a çıkar; şehrin kenarında %25 fazladır. Yapının vergisi de duruma bağlıdır: şehirde boş iş varsa gelenler çok, yoksa az vergi getirir. Oyuncu su kulesi ya da okul kurunca satılmış arsanın yükü de hafifler.

**Hangi alıcı ne zaman?** (24 ay sonunda kasada kalan; tohum 7 ve 11, 56-88. aylar, her seferinde 173-237 yer)
- Kuran, yerlerin %2 ile %28'inde daha iyi. Payı canlı dönemde ve merkeze yakın, çevresi dolu yerlerde artıyor.
- Kenarda, durgunda ya da altyapı dolduğunda bekleten daha az zarar ettiriyor.
- 24 ay sonunda çoğu yerde ikisi de eksi: satış, bugün acil paraya ihtiyaç varsa ya da o parayla hemen gelir getiren bir şey kurulacaksa anlamlı. Fırsat maliyeti dersi budur.

**Ölçüt J (60 ay, hep kuran alıcıya 4 arsa, satmayana göre fark)**

| | 24. ay kasa | 60. ay kasa |
|---|---|---|
| Tohum 7 | −1.316 | −3.678 |
| Tohum 11 | +12.061 | +5.357 |

Ortalama 2. yılda önde, 5. yılda başa başa yakın. **Kesin değil:** iki tohum ve tek şehirler; yolu değişen şehrin kasası kendiliğinden ±10.000 oynuyor. Hep bekletene satan şehir (tohum 11) 60. ayda 22.600, duruma göre seçen 23.900 geride kaldı: **24 aylık hesaba göre seçmek uzun vadede kazandırmadı.** Bu yüzden kart "en iyisi bu" demeyecek; iki seçeneğin bugün ve her ay tutarını yan yana gösterecek.

**Plandan sapma:** Geri Al satıştan önceki adımlara dönmez (satış listeyi kapatır). Dönseydi kendi arsanın üstünde kalkmış yapılar geri gelirdi. Satıştan sonraki adımlar geri alınır, arsa ve ödenen para korunur.

**Kart (2. adım):** taslaktan farkı: önce iki alıcı yan yana, bedelin hesabı kapalı bölümde; satış iki dokunuş (İncele, Sat), çünkü geri alınmıyor. Taslaktaki tutarlar eski kurala göredir.
