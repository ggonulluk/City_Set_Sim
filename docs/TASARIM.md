# Minik Şehir: Başlangıç ve Tasarım Belgesi

> Çalışma adıdır, sonra değiştirilebilir.
> Bu belge projenin pusulasıdır. Yeni bir karar alındığında **Karar Günlüğü** (bölüm 12) güncellenir.
> Belge sürümü: 0.2 · Tarih: 2026-12-08

---

## 1. Vizyon

5-8, 9-11 ve 12+ yaş için tarayıcıda oynanan, **sakin ama bağlayıcı** bir şehir kurma simülasyonu.
Çocuk yol, ev, okul, park ve itfaiye kurar. Şehir canlanır: insanlar yürür, araçlar gezer, olaylar çıkar.
Çocuk bu olaylara **çözüm üretmeyi** öğrenir: yangına itfaiye, sıkışan trafiğe yeni yol, hastaya hastane.

**Tek cümlelik hedef:** "Şehrim yaşıyor ve sorunlarını ben çözüyorum" hissi.

### Temel ilkeler
1. **Sakin:** Şehir kurarken zaman baskısı yok, ani korkutucu ses ve görüntü yok. Oyun istenince durdurulabilir. Tek istisna Görev Modu (🎧): hedef süre yıldızı ve karneyi etkiler, ama geç kalmak görevi bozmaz (SORULAR 160).
2. **Bağlayıcı:** Küçük hedefler, görünür ilerleme ve şehrin kendiliğinden büyümesi.
3. **Öğretici:** Her sorunun anlaşılır bir nedeni ve bir çözümü var. Neden-sonuç ilişkisi görünür.
4. **Cezalandırmayan:** Kaybetme yok. Kötü gidişat yumuşak uyarı ve ipuçlarıyla geri çevrilir. Usta Başkan'da gerçek ekonomiyle yanlış karar pahalıya gelir, yine de oyun bitmez (SORULAR 255).

---

## 2. Hedef kitle ve cihazlar

| Konu | Karar |
|---|---|
| Yaş | 5-8, 9-11 ve 12+ (Ayarlar’dan seçilir; 2026-12-23’e kadar 6-10). Okuma becerisi değişken, bu yüzden **ikon öncelikli, az yazılı** arayüz |
| Dil | Türkçe (çeviri altyapısı baştan kurulacak, metinler tek dosyada tutulacak) |
| Cihaz | **Bilgisayar, tablet ve telefon** (telefonda oynanır; iPhone'da ölçüldü, SORULAR 324) |
| Tarayıcı | Güncel Chrome, Safari (iPadOS dahil), Edge, Firefox. WebGL2 zorunlu |
| Girdi | Fare, klavye ve **dokunmatik** (tek parmakla seçme/kurma, iki parmakla kaydırma/yakınlaştırma/döndürme) |
| Oturum süresi | 10-30 dakika. Otomatik kayıt ile kalınan yerden devam |

---

## 3. Oyun modları

### 3.1 Serbest Mod
- Para sınırı yok, tüm binalar açık.
- Simülasyon yine çalışır (trafik, olaylar), ama olaylar isteğe bağlı kapatılabilir.
- Amaç: hayal gücü ve deneme.

### 3.2 Simülasyon Modu
- Başlangıç bütçesi ile başlanır. Gelir kaynakları: vergiler (nüfus, iş yerleri), turizm (park, müze).
- Giderler: bina kurma maliyeti ve hizmet binalarının bakım ücreti.
- **Kilit açma:** Nüfus eşikleri yeni binaları açar (ör. 50 kişi: okul, 150 kişi: hastane, 300 kişi: stadyum).
- **Görevler:** "Şehrine 100 kişi getir", "Tüm evlere su ulaştır", "Trafiği yeşile çevir".
- Bütçe biterse iflas yok: "Belediye başkanı yardım istiyor" uyarısı, ipucu ve küçük destek parası.

---

## 4. Oyun sistemleri

### 4.1 Harita ve arazi
- Izgara (grid) tabanlı harita. Başlangıçta **64×64 kare**, performans izin verirse 128×128.
- Arazi öğeleri: **dağ/tepe** (yükseklik haritası), **göl**, **nehir**, **orman**, çayır, kumsal.
- Haritalar tohum (seed) ile üretilir. Aynı tohum her zaman aynı haritayı verir.
- Kurulum kuralları: suya ve dik eğime bina kurulmaz. Nehrin üzerinden köprü ile geçilir. Ağaç kesilerek yer açılır.

**Harita türleri** (`src/data/haritalar.ts`): Nehir vadisi 🏞️ (dengeli), Geniş ova 🌾 (en kolay), Ada 🏝️ (az yer, çok köprü), Dağ köyü ⛰️ (yüksek dağ, çok orman). Hepsi aynı üreticinin farklı ayarlarıdır; `tests/terrain.test.ts` her türün oynanabilirliğini denetler.

### 4.2 Yollar
- Sürükleyerek yol çizme. Kavşaklar otomatik oluşur.
- Yol türleri (zamanla açılır): **sokak** (düşük kapasite), **cadde** (orta), **bulvar** (yüksek), köprü.
- Daha sonra: trafik ışığı, kavşak/göbek (roundabout), tek yön.

### 4.3 Bölgeler ve binalar
- **Bölge (zone)** türleri: Konut (yeşil), Ticaret (mavi), İş/Sanayi (sarı). Çocuk alanı boyar, binalar talebe göre kendiliğinden belirir ve büyür.
- **Hizmet binaları** (doğrudan kurulur): itfaiye, polis, hastane, okul, park, su kulesi, elektrik santrali (rüzgâr ve güneş öncelikli), çöp toplama.
- Her hizmet binasının bir **kapsama alanı** vardır ve kurarken renkli halka olarak gösterilir.

### 4.4 Nüfus ve şehir yaşamı
- Simülasyonda her kişinin bir evi, işi veya okulu vardır.
- Günlük döngü: sabah ev → iş/okul, akşam → ev, hafta sonu → park/çarşı.
- **Gösterim ilkesi:** Simülasyonda binlerce kişi olabilir, ekranda ise bir **örneklem** gösterilir (ör. her 10 kişiden biri). Böylece şehir kalabalık görünür ama performans korunur.

### 4.5 Trafik (oyunun öğretici çekirdeği)
- Yollar bir **ağ (graf)** olarak tutulur: kavşaklar düğüm, yol parçaları kenardır.
- Araçlar **A\*** algoritmasıyla rota bulur.
- Her yol parçasının bir **kapasitesi** vardır. Üzerindeki araç sayısı kapasiteye yaklaştıkça hız düşer.
- Rota maliyeti anlık yoğunluğu hesaba katar, böylece araçlar alternatif yollara kayar.
- **Sonuç:** Oyuncu alternatif yol, bulvar veya otobüs hattı eklerse trafik gerçekten açılır. Tek yola yüklenirse sıkışır.
- **Trafik haritası:** Yollar yeşil, sarı ve kırmızı renkle gösterilir. Çocuk sorunu gözüyle görür.
- Sonraki aşamada toplu taşıma (otobüs durakları ve hattı) trafiği azaltan bir çözüm olarak eklenir.

### 4.6 Rastgele olaylar (çocuklara uyarlanmış)
| Olay | Tetikleyen | Çözüm | Çözülmezse |
|---|---|---|---|
| Yangın | Rastgele, yaşlı binalarda daha olası | İtfaiye kapsamı. İtfaiye aracı yola çıkar ve trafikte ilerler | Bina hasar görür, yeniden yapılabilir (kimse zarar görmez) |
| Hafif deprem | Nadir | Dayanıklı binalar (yükseltme). Ekran hafifçe sallanır | Birkaç yol veya bina onarım ister |
| Hastalık / grip | Kirlilik, düşük hastane kapsamı | Hastane, park, temiz hava | Mutluluk düşer, iş yerleri yavaşlar |
| Bisiklet kayboldu, duvara izinsiz çizim, kaybolan kedi | Polis kapsamı dışı bölgeler | Polis karakolu. Polis aracı gelir ve sorunu çözer | Mutluluk düşer |
| Elektrik/su kesintisi | Yetersiz santral veya su kulesi | Yeni tesis kurmak | O bölgede binalar büyümez |
| Kar, yağmur (görsel) | Mevsim | Gerekmez (atmosfer için) | — |

**Kural:** Olaylar asla kişilere zarar verdiği şekilde gösterilmez. Dil hep yapıcıdır: "Hadi itfaiyecilere yardım edelim!"

### 4.7 Mutluluk ve geri bildirim
- Her binanın bir mutluluk puanı vardır (hizmetler, gürültü, yeşil alan, trafik).
- Şehir genelinde bir **gülen yüz göstergesi** bulunur.
- Bina üzerinde ikon baloncukları çıkar (💧 su yok, ⚡ elektrik yok, 🚗 trafik var). Okuma gerektirmez.

---

## 5. Görsel ve ses tasarımı

- **Stil:** Düşük poligonlu ama özenli. Yumuşak gölgeler, sıcak renkler, gün döngüsü (sabah, gün, akşam, gece ışıkları).
- **Kamera:** İzometrik görünüm (ortografik kamera). 90° adımlarla döndürme, serbest yakınlaştırma ve kaydırma. Belirli bir yakınlıkta kamera hafifçe eğilerek daha sinematik bir açı alır.
- **3D modeller (başlangıç):** Ücretsiz ve ticari kullanıma açık (CC0) paketler:
  - Kenney: City Kit (Roads, Suburban, Commercial, Industrial), Car Kit, Nature Kit
  - Quaternius: Ultimate Nature, City paketleri
  - Lisans bilgisi `assets/LISANSLAR.md` dosyasında tutulacak.
- **Ses:** Yumuşak ortam sesleri (kuş, uzak trafik), tıklama ve kurulum sesleri, isteğe bağlı sakin müzik. Tüm sesler ayrı ayrı kapatılabilir.
- **Erişilebilirlik:** Büyük dokunma alanları (en az 48 px), renk körlüğüne uygun palet (renk yanında ikon da kullanılır), metinlerin isteğe bağlı sesli okunması (Web Speech API).

---

## 6. Teknik mimari

### 6.1 Teknoloji yığını
| Katman | Seçim | Neden |
|---|---|---|
| Dil | **TypeScript** | Büyüyen projede hataları erken yakalar |
| Geliştirme aracı | **Vite** | Hızlı, sade, tek komutla yayın paketi üretir |
| 3D | **Three.js** | En yaygın WebGL kütüphanesi, geniş kaynak ve örnek |
| Arayüz | Sade HTML/CSS katmanı (gerekirse daha sonra hafif bir çerçeve) | Gereksiz bağımlılıktan kaçınmak için |
| Kayıt | localStorage, büyük kayıtlar için IndexedDB | Sunucu gerekmez |
| Yayın | **GitHub Pages** | Her cihazdan bağlantıyla oynanabilir, ücretsiz |
| Test | Vitest (simülasyon mantığı için) | Simülasyon kuralları grafiksiz test edilebilir |

### 6.2 En önemli mimari ilke: simülasyon ile görüntü ayrıdır
```
┌─────────────────────┐   durum (state)   ┌────────────────────┐
│  SİMÜLASYON (sim/)  │ ────────────────▶ │  GÖRÜNTÜ (render/) │
│  sabit tik: 10/sn   │                   │  her kare: 60/sn   │
│  grafik bilmez      │ ◀──────────────── │  sadece çizer      │
└─────────────────────┘   komutlar        └────────────────────┘
          ▲            (yol kur, bina kur)          ▲
          └──────────────── ARAYÜZ (ui/) ───────────┘
```
- **Simülasyon** saf veridir: harita, yollar, binalar, kişiler, bütçe. Three.js'i bilmez. Testi kolaydır ve ileride başka bir iş parçacığına (Web Worker) taşınabilir.
- **Görüntü** simülasyonun durumunu okur ve çizer. Simülasyonu değiştirmez.
- **Arayüz** oyuncunun isteğini **komut** olarak simülasyona iletir. Bu yapı geri al/yinele ve kayıt sistemini de kolaylaştırır.

### 6.3 Simülasyon döngüsü (her tikte)
1. Komutları uygula (oyuncunun kurduğu yollar ve binalar)
2. Talebi hesapla (konut, ticaret, iş)
3. Binaları büyüt veya küçült
4. Kişileri ve araçları hareket ettir, trafik yoğunluğunu güncelle
5. Hizmet kapsamlarını, su ve elektriği kontrol et
6. Olayları tetikle ve süren olayları ilerlet
7. Bütçe ve mutluluğu güncelle

Rastgelelik **tohumlu rastgele sayı üreteci** ile sağlanır. Böylece hatalar tekrar üretilebilir.

### 6.4 Klasör yapısı (planlanan)
```
minik-sehir/
├── docs/            Tasarım belgeleri (bu dosya)
├── public/assets/   3D modeller, dokular, sesler
├── src/
│   ├── sim/         Simülasyon (harita, yollar, trafik, nüfus, olaylar, ekonomi)
│   ├── render/      Three.js sahnesi, kamera, arazi, instancing
│   ├── ui/          Araç çubuğu, paneller, dokunmatik kontroller
│   ├── data/        Bina tanımları, olay tablosu, Türkçe metinler
│   └── main.ts      Giriş noktası
├── tests/           Simülasyon testleri
└── CLAUDE.md        Yapay zekâ oturumları için proje özeti
```

### 6.5 Performans bütçesi
| Ölçüt | Bilgisayar | Orta seviye tablet |
|---|---|---|
| Kare hızı | 60 FPS | en az 30 FPS |
| Çizim çağrısı (draw call) | yol gösterici: ~500 | bilinmiyor, eski cihazda ölçülecek |
| Ekranda araç | ≤ 400 | ≤ 150 |
| Ekranda yaya | ≤ 300 | ≤ 100 |
| İlk yükleme | < 5 sn | < 8 sn |

Asıl ölçüt kare hızıdır. Çizim çağrısında ilk hedef bilgisayarda 300, tablette 150'ydi; deneme şehri bunu aştı (yüksek ayarda 270-470, yer yer 670). 2027-01-01'de güncel bir iPhone yaklaşık 470 çağrı ve 0,8 milyon üçgende iki ölçümde 60 ve 43 kare/sn verdi (SORULAR 324). Zayıf cihaz ölçülene kadar çağrıyı gereksiz artırma.

**Ölçülen (2026-12-08, tamamen dolu 64×64 şehir, ~2100 bina, 300 araç, 200 yaya):** simülasyon adımı ~0.25 ms (bilgisayar); kayıt ~100 KB, kaydetme 3 ms, yükleme 45 ms; ekranda 21 çizim çağrısı, ~274 bin üçgen.

Uygulananlar:
- Gölge haritası her karede değil, yalnızca şehir değişince ya da bina büyürken çizilir; araçlar gölge vermez. Bu, durgun karelerde üçgen yükünü yarıya indirdi.
- Pencere ve kapılar kutu yerine düz levha (12 yerine 2 üçgen).
- **Otomatik kalite:** kare hızı 3 sn boyunca 28'in altında kalırsa önce çözünürlük 1×'e, sonra gölgeler kapanır. Yalnızca aşağı iner. `?kalite=yuksek` kapatır.
- `tests/perf.test.ts` dolu şehirde adım süresini bekçi olarak denetler.
- **Ölçüm (2026-12-12, deneme şehri, 685 bina, ~320 araç, ~160 yaya):** simülasyon tiki ort. 0.32 ms (en kötü 2.6 ms, saatlik tik); kayıt 265 KB; ~170 çizim çağrısı. Ekrandaki üçgenin büyük kısmı araç (1540-3600 üçgen/model) ve yayadan (1092) geliyordu: düşükte ~0.8 milyon, yüksekte ~1.2 milyon. Bina modelleri en çok ~1270 üçgen, sorun değil.
- **Uzak görünüm (LOD, `render/lod.ts`):** görüş yüksekliği 18'in (düşük grafikte 12) üstünde araçlar 24, yayalar 36 üçgenlik kutu modelle çizilir (`sadeArac`: ayrıntılı modelin sınır kutusu ve baskın gövde rengi; `sadeYaya`). 2 birimlik pay ile titremez. Yalnızca görüntü. Sonuç (aynı görünüm): düşük 795 bin → 237 bin, orta/yüksek 1.2 milyon → 558 bin üçgen. Kalanın çoğu tombul ağaçlar (sonraki aday).
- **Performans 2. adım (2026-12-14): görüş alanı eleme ve orta ayrıntı.** `render/gorus.ts`: ekrandaki yer bölgesi bir daire (`rig.groundRadius()` + 2.5 kare pay); dışındaki araç ve yayalar yazılmaz, ağaç ve binalar için `Suzgec` tam listeyi saklar, görünenleri başa toplar (kamera 1 kareden ya da yarıçap %8'den çok değişince; +3 kare ek pay). Üç ayrıntı: görüş yüksekliği 6'nın altında tam, 6-18 arası orta (`figures.ortaAyrinti`: aynı biçim, az dilim; araç 1540 → 484, yaya 1092 → 352 üçgen), üstünde sade kutu. Uzakta ağaçlar köşeli sade model (`TerrainView.setTreeView`). Sonuç, deneme şehri yüksek ayar: yakın (h 9) 1.21 milyon → ~340 bin, uzak (h 30) 554 bin → ~300 bin üçgen. Bekçi: `tests/gorus.test.ts`.
- **Son işlem ölçümü (Not 65, 2026-12-15):** yazılımla çizimde (demo, gece yağmur, 1000×640) yüksek ayar ortadan ~3 kat yavaştı. Geçiş geçiş kapatınca: AO (GTAO) son işlemin ~%90'ı, parıltı (bloom) bedava denecek kadar ucuz, gölge ~%15. AO artık yarım çözünürlükte, 8 örnek + 8 süzgeç örneği (`AO_AYAR`, `CityAO.olcek`): AO maliyeti ~%65 düştü (kare 507 → 299 ms; AO'suz 190), görüntü farkı gözle seçilmiyor. Kalan AO maliyeti sahnenin normal/derinlik için ikinci kez çizilmesi; ana çizimin derinliğini kullanmak sonraki adım (balon ve su derinlik yazıyorsa hale riski). Gerçek GPU'da kazanç kullanıcının ölçümüyle doğrulanacak. Ölçüm kancaları: `oyun.post.deneme.ao/bloom`, `oyun.post.aoAyarla(olcek, ornek, suzgec)`, `oyun.renderer`.
- **AO 2. deneme (2026-12-15):** kullanıcı bilgisayarında yarım çözünürlük sonrası 17 → 30 FPS (gönderim 6.4 ms: sınır ekran kartında). AO'nun ikinci sahne çizimini kaldırmak için ana çizimin derinliği (`AO_AYAR.anaDerinlik`, `CityAO.render` okunan tamponun derinliğini kullanır, normaller derinlikten): yazılımla çizimde kazanç yok (253-273 ms her iki yolla), görüntü aynı. Varsayılan kapalı; gerçek GPU'da `?ao=ana` ile ölçülecek (satırda `AO x0.5 ana`).
- **Üçgen bütçesi bekçisi (`tests/ucgen-butcesi.test.ts`):** bina modeli ≤ 1500 (ayrıntılı hizmet modeli yakında ≤ 4500, uzakta ≤ 700: `KOY_BUTCE`; şehirde tek olan ikonik yapı ≤ 5000, stadyum ≤ 2200), ayrıntılı araç ≤ 4000, yaya ≤ 1200, sade model ≤ 40, uzak sahnede 600 araç + 400 yaya ≤ 30 bin üçgen; geçiş eşiğinin histerezisi.

Teknikler: **instancing** (aynı modelin binlerce kopyası tek çizimde), tablette düşük gölge çözünürlüğü, uzak nesnelerde basitleştirilmiş modeller (LOD), harita parçalarının gerektiğinde güncellenmesi, otomatik kalite ayarı.

---

## 7. Yol haritası

Her aşamanın sonunda oynanabilir bir sürüm GitHub Pages'te yayınlanır.

### Aşama 1: Temel ve arazi
- Proje kurulumu (Vite + TypeScript + Three.js), GitHub Pages yayını
- Tohumla üretilen arazi: tepe, göl, nehir, orman
- İzometrik kamera: döndürme, yakınlaştırma, kaydırma (fare ve dokunmatik)
- Yol çizme, bölge boyama, binaların kendiliğinden belirmesi
- Basit araçların yollarda gezmesi
- **Bitti sayılır:** Tablette ve bilgisayarda akıcı çalışıyor ve bir çocuk yardımsız yol ve ev kurabiliyor.

### Aşama 2: Trafik ve insanlar
- Yol ağı, A\* rota bulma, kapasite ve sıkışma
- Ev → iş/okul yolculukları, yayalar
- Trafik haritası (yeşil/sarı/kırmızı), cadde ve bulvar türleri
- **Bitti sayılır:** Tek yolla sıkışan bir bölge, alternatif yol eklenince ölçülebilir şekilde rahatlıyor.
- **2. parça (kavşaklar ve eğim):** trafik ışığı, göbek kavşak (roundabout), tek yön; yolun altındaki arazinin düzleştirilmesi (meyilli yol, rampa görünümü), gerekirse tünel/viyadük.

### Aşama 3: Şehir yaşamı, hizmetler ve olaylar
İlke: **"Hesapta herkes, ekranda örnek."** Şehir arka planda sayılarla yaşar; ekranda temsili bir örnek görünür (ör. 10 yolculuktan 1 araç). Ayrıntı: docs/SORULAR.md, notlar 3-5.
1. ✅ **Saat ve gün döngüsü (temel):** oyun saati (1 gün = 6 dk, `src/data/zaman.ts`), saate göre hareketlilik çarpanı ve yolculuk amacı (sabah işe, öğlen alışverişe, akşam eve), amaçlı yayalar (yakın binaya yürüyüp kaybolur), gece-gündüz ışığı ve gece pencere ışıkları, ⏸ ▶ ⏩ hız düğmeleri (boşluk tuşu durdurur). 1b. ✅ **Araç çeşitliliği ve şehir dışı:** araç türleri (otomobil, kamyonet, kamyon, tır; `src/data/araclar.ts`), konutta kişi başı araç çarpanı (müstakil 1.4, apartman 0.75), yolculuklar bina büyüklüğüne göre ağırlıklı, fabrikalardan yük seferleri (dükkâna teslimat, dışarı ihracat), harita kenarına ulaşan yol = şehir dışı bağlantısı (yolculukların %15'i dışarıdan; ticaret ve sanayi talebi artar; yeşil tabela).
   Plan: oyun saati, gece-gündüz ışığı, amaçlı yayalar (sabah işe ve okula, akşam eve). Trafik saate göre dalgalanır. Hane başı araç oranı, şehir dışı bağlantısı, fabrikalardan kamyon ve tır.
2. ✅ **Çok kareli bina altyapısı** (bina `w`×`d`, kare doluluğu `buildingAt`), **garaj çıkışları** (binadan araç yoluna beton giriş, `roadAccess` 4 yönde arar), **🚶 Patika aracı** (araç giremez, suda ahşap yaya köprüsü; yalnızca patikaya bakan evler de büyür ama arabası olmaz, yürür). Kayıt biçimi v2 (v1 okunur).
3. ✅ **Hizmet binaları ve kapsama:** 🏛️ Hizmet aracı, 11 bina (`src/data/hizmetler.ts`: park, ilkokul, lise, üniversite, hastane, itfaiye, karakol, belediye, banka, cami, kilise). Her biri çevresine kapsam yayar (eğitim, sağlık, güvenlik, yangın, mutluluk, ekonomi). Seviye atlamak için ihtiyaç gerekir (`IHTIYACLAR`, eşik 0.25); eksikse binanın üstünde simge çıkar (her 3×3 alanda ihtiyaç başına bir tane). Hizmet aracı seçiliyken binalar kapsama göre boyanır (gri = yok). Meslekler sayı olarak tutulur (`world.meslekler`); bina paneli sonra.
4. ✅ **Basit altyapı:** su ve elektrik (sonra gaz, yakıt). Boru ve kablo yok; kapasite: tesisler bütün şehre üretir (💧 su kulesi 1200, 🚰 arıtma 5000, 🌬️ rüzgâr gülü 1000, ☀️ güneş paneli 4000), binalar kapasite × çarpan tüketir (`TUKETIM`). Üretim yetmezse eksik oran kadar bina (kimliğinden, hep aynıları) büyüyemez, üstünde 💧/⚡ çıkar. HUD'da iki gösterge (kırmızı = yetmiyor). Her bölgede 2. seviye için su ve elektrik gerekir. Simgeler artık 4×4 alanda bir tane (en yaygın eksik).
5. ✅ **Olaylar ve hizmet araçları (temel):** 🔥 yangın (itfaiye aracı), 🤒 hasta komşu (ambulans, yalnızca evlerde), 🐱 kayıp kedi (polis aracı). `src/data/olaylar.ts`, `src/sim/events.ts`. En yakın istasyon aracı trafikte gönderir; siren çalan araç kuyruğa, kalabalığa ve kavşağa takılmaz ama mesafe önemli (istasyonu yakına kurmak işe yarar). Vardıktan sonra müdahale, sonra araç istasyonuna döner ve haber balonu çıkar. İstasyon yoksa olay kendiliğinden ama yavaş geçer, dokununca "itfaiye kurarsan gelirler" ipucu. Çocuk Gez aracıyla olay simgesine dokunursa iş hızlanır (bir kez). Kapsamı iyi mahallede olay seyrek. Olaylar kaydedilmez.
   5b. ✅ **Kesinti ve hafif deprem:** 🔧 arıza su/elektrik tesisinde çıkar, onarılana kadar tesis üretmez (göstergeler düşer); belediyenin turuncu tamir aracı gelir. Hafif deprem (büyük şehirde ortalama 4 günde bir): ekran 2.5 sn titrer, "Herkes iyi!" haberi, 4 binada ⚠️ hasar kontrolü (bina yıkılmaz). Deneme: `oyun.world.events.quake()`.
   5c. ✅ **Gündelik araçlar** (`GUNDELIK`, data/araclar.ts): sarı okul servisi (07-09 evden okula, 15-17 okuldan eve), yeşil belediye otobüsü (06-23 ev ↔ dükkân; her belediye araba yolculuklarını %5 azaltır, en çok %15), çöp kamyonu (06-10 belediyeden evlere), beton mikseri (yeni ya da seviye atlayan binaya %25 olasılıkla). Bu araçlar az olduğu için araç tavanını 20 aşabilir.
6. ✅ **Otogar, lunapark, stadyum:** 🚌 otogar (harita kenarına bağlı yol varsa şehirlerarası otobüsler, ticaret +0.08 ve konut +0.05 talep), 🎡 lunapark (3×3, 22 karelik mutluluk, en çok ziyaret edilen yer), 🏟️ stadyum (3×3; her 2 günde bir 18-21 arası maç: yolculukların %35'i stadyuma, haber balonu). Ziyaret yerleri artık veriyle (`ziyaret` alanı).
- **Bitti sayılır:** Şehir günün saatine göre canlı görünüyor; her olayın görünür bir nedeni ve çocuğun anlayabileceği bir çözümü var.

### Ara adım (2026-12-08): Kayıt, harita türleri, performans (tamam)
- 3 kayıt yuvası + otomatik kayıt (30 sn'de bir ve sekme kapanırken), küçük resimli kartlar, "📁 Şehrim" paneli.
- Açılışta son şehir otomatik açılır. Kayıt cihazın tarayıcı deposundadır (hesap yok).
- 4 harita türü, yeni şehir kurarken seçilir. Kaydedilmemiş şehir varsa uyarı çıkar.

### Aşama 3b: Harita atölyesi (Not 7) ✅ temel
- ✅ Menüde ✏️ "Kendi haritam" kartı (adres: `?atolye`): boş, düz çayırdan başlanır (harita türü `ozel`).
- ✅ Fırçalar (`src/sim/mapEdit.ts`): ⛰️ yükselt, 🕳️ alçalt, 🟫 düzle (başladığın yüksekliğe), 💧 su, 🌲 orman, 🧽 temizle; 3 boyut; basılı tutunca yükseklik fırçaları işlemeye devam eder; ↩️ geri al (20 adım). Kare türü yükseklikten yeniden hesaplanır (`classifyTile`): çok yükselen tepe kayalık, sonra karlı zirve olur; suya, kuma, kayaya ağaç dikilmez.
- ✅ "🏙️ Bu haritada şehir kur" ile oyuna geçilir; harita şehirle birlikte kaydedilir.
- ✅ Kayıt biçimi v3: `ozel` haritalarda ağaç listesi (`treeList`) de saklanır; v1-v2 okunur.
- Sonra: hazır haritadan (vadi, ada…) başlayıp düzenleme; haritayı şehirsiz ayrı yuvada saklama ve yeniden açma; kaya fırçası (şimdilik yükseklikle kendiliğinden oluyor); fırça önizleme dairesi.

### Aşama 4: Ekonomi ve Simülasyon Modu
- Bütçe, vergi, bakım ücretleri, kilit açma, görevler
- 4a. ✅ **Para ve bütçe** (`src/data/ekonomi.ts`): menüde "🪙 Bütçeli / 🎨 Serbest" seçimi (yeni şehir varsayılanı bütçeli; eski kayıtlar ve deneme şehri serbest). 🪙 10.000 ile başlanır. Yol kare başına 10/25/50 (köprü 3 kat, yükseltmede fark), patika 5, ışık 100, göbek 200, yıkım 5, hizmet binaları 100-5000; bölge boyamak bedava. Günlük vergi (kişi 2, iş 3) ve turizm (otogar, lunapark, stadyum) gelir; bina ve yol bakımı gider; her oyun saatinde 1/24'ü işlenir. Vergi kademesi (düşük/normal/yüksek) geliri ×0.7/×1/×1.3, talebi +0.1/0/−0.15 değiştirir. İflas yok: eksiye düşünce günde bir destek ve ipucu. Para yetmezse komut yapılmaz, balon uyarır. Kayıt v4.
- ✅ 4b. Kilit açma: `KILITLER` (data/ekonomi.ts) nüfus rekoruna göre açar (0/100/250/500/800/1200). Rekor düşmez, açılan kapanmaz. Kilitli düğmede 🔒 N rozeti, ipucunda "N kişi olunca açılır". Yalnızca Simülasyon modunda.
- ✅ 4c. Görevler (`src/data/gorevler.ts`, `sim/missions.ts`): 16 görevlik zincir, aynı anda tek görev (yol → ilk evler → su → elektrik → iş → 100 kişi → okul → herkese su → 3 park → trafiği yeşile çevir (30 sn) → 250 kişi → herkese elektrik → dış bağlantı → 500 → lunapark → 1000). Sol üstte kart: ikon, cümle, ilerleme çubuğu, ödül. Bütçeli modda ödül parası, serbestte alkış. Saniyede en fazla bir görev biter. Kayıt alanı `gorev`; görevsiz eski kayıtta yapılmışlar ödülsüz geçilir.
- Serbest ve Simülasyon modu seçimi
- **Bitti sayılır:** 20-30 dakikalık bir oturumda belirgin ilerleme hissi var ve bütçe dengesi test edilmiş.

### Ses ve trafik danışmanı (2026-12-09) ✅
- **Sesler** (`src/audio/sound.ts`, `src/data/ses.ts`): hepsi Web Audio ile kodla üretilir, dosya ve lisans yok. Dört kanal: 🎵 müzik (C-Am-F-G akorlarıyla kendiliğinden çalan müzik kutusu; gece yavaş ve pes), 🐦 şehir (gündüz kuş, gece cırcır böceği, araç sayısı ve kamera yakınlığıyla trafik uğultusu), 🚒 olaylar (yumuşak siren, uyarı, çözüldü, görev, kilit, deprem gümbürtüsü), 🖱️ düğmeler ve kurma (tık, yol, bölge, hizmet, yıkım, "olmaz"). Sağ alttaki 🔊 panelinde ana ses, her kanal için aç/kapa ve düzey; ayar cihazda saklanır (`minik-sehir-ses`). Tarayıcı kuralı gereği ses ilk dokunuşta açılır.
- **Yürüme payı** (`traffic.walkShare`, `YURUME` data/yollar.ts): evin 6 kare yakınında dükkân, iş yeri ya da gezilecek yer varsa yolculukların %12'si yürüyerek; evin 3 kare yakınında patika da varsa +%10. Bu pay kadar az araba çıkar ve ekranda daha çok yaya görünür. Daha önce yayalar yalnızca görseldi.
- **Trafik danışmanı** (`src/sim/advisor.ts`, `src/data/ogutler.ts`, `ui/advisorPanel.ts`): üstteki 🚗 yüzüne dokununca açılır. Şehre bakıp nedeni bulur ve her sorun için birden çok çözüm önerir: tıkalı yol-ver kavşağı (ışık / göbek / ikinci yol), dar yol (genişlet / paralel yol / yakına dükkân), dolan bulvar (ikinci ana yol / otobüs / patika), otobüs yok (belediye), evler uzak (karma bölge), patika yok, maç akşamı. "📍 Göster" kamerayı oraya götürür, büyük atan işaret koyar ve trafik haritasını açar. Panelde yürüyen ve otobüs payı, altta "Biliyor musun?" bilgisi. Trafik 20 sn sıkışık kalırsa haber balonu danışmanı hatırlatır.
- **Seslendirme (okumayı bilmeyen çocuklar için)** (`src/audio/speech.ts`): tarayıcının Türkçe sesiyle (Web Speech API) haber balonları, yeni görev, seçilen aracın ipucu ve danışmanın ilk öğüdü okunur. Balona dokununca, görev kartındaki ve her öğütteki 🔈 düğmesiyle yeniden dinlenir. Ses panelinde 🗣️ kanalı (aç/kapa, düzey, 🐢-🐇 hız); cihazda Türkçe ses yoksa panel bunu söyler. Emojiler okunmaz, "🪙 300" → "300 altın", "%13" → "yüzde 13". Kalite cihaza bağlı; yetmezse kaydedilmiş seslere geçilir (yalnızca bu sınıf değişir).
- **Serbest döndürme:** sağ tıkla sürükleme ve iki parmakla çevirme bırakılan açıda kalır (eskiden 90°'ye oturuyordu); ⟲⟳ düğmeleri 45° adım; Q/E basılı tutulunca sürekli döner.
- **Bölgedeki binaları gizle (🏢 → 🏗️):** ekranın ortasındaki dairede binalar yere yassılaşır, taban izi kalır; yollar ve kavşaklar rahat görülür. Daire kamerayla gelir, yakınlaştıkça küçülür. Gölge de aynı şekilde kalkar (derinlik malzemesi). Gizleme yalnızca görüntüde, simülasyon değişmez.
- Sonra: müzik için gerçek bestelenmiş parçalar (lisans kontrolüyle); kaydedilmiş ortam sesleri (CC0); danışmanın "bunu dene" düğmesiyle aracı hazır seçmesi.

### Peyzaj ve çevre düzenleme (Not 9, 10, 13, 19) — 5a ✅ 5b ✅ 5c ✅ 5d ✅ 5e ✅
- **5a Arazi düzenleme (⛰️ Arazi aracı, normal oyunda):** atölyedeki fırçalar (yükselt, alçalt, düzle, 📐 rampa, su, orman, temizle) şehirde de kullanılır. Yol, patika ve bina altındaki köşeler kilitli (`world.editGuard`), ağaç yalnızca boş ve bölgesiz kareye. Simülasyon modunda bedel: değişen köşe başına 1, dikilen kare başına 8 altın (`EKONOMI.arazi`); para biterse vuruş durur. ↶ Geri al parayı iade eder; yol, bina ya da patika değişince geri alma sıfırlanır. Rampa: sürüklemenin başı ile sonu arasında düz eğim. Normal haritada dikilen ağaçlar artık kayda girer (`treesEdited`).
- **Hizmet binaları serbest (Not 10):** her boş düz araziye konur. 3 kare içinde yola (park, cami, kilise için patikaya da) bağlanınca çalışır ve yüzünü yola döner; bağlanmayanın üstünde 🛣️ görünür ve kapsama vermez. Olay istasyonu da bağlı olmalı.
- **Sustur (Not 11):** konuşma sürerken üstte ⏹ Sustur düğmesi çıkar.
- **5b Süs öğeleri (🌷 Süs aracı, `data/suslar.ts`, `render/decorView.ts`):** çiçek tarhı (üç renk), süs ağacı, çit (yan yana konunca birleşir), bank, lamba (gece yanar, yere ışık düşer), çeşme, oyun alanı (kaydırak ve salıncak). Tek kareye konur; boş arazi ya da (bank, lamba) patika. Sürükleyince hat boyunca konur, lambalar iki karede bir. Bank ve lamba yanındaki yola dönük. Her süs çevresine küçük mutluluk verir, katkılar toplanır ama sınırlı (mutluluk en çok 0,3; lambanın güveni en çok 0,15): süs parkı tamamlar, yerini tutmaz. Bölge boyama süsü silmez; yol, hizmet binası ve Yık kaldırır. Kayıt v5 (`decor`). Yeni görev: "Parkının çevresini süsle" (9. sıra; eski kayıtların görev sırası kaydırılır). Uzaktan bakınca (görüş > 70) gizlenir.
- **Sokak hayvanları (Not 13, `render/animalView.ts`):** yalnızca görüntü, hesapta yok. Kedi ve köpek bazı evlerin önünde dolaşır, tavuk ve inek kırsalda (boş çayır, yakında küçük ev var, şehir seyrek), kuşlar park ve süslerin üstünde küme halinde döner. Gece tavuk ve kuş görünmez. En fazla ~120 hayvan, tür başına tek InstancedMesh, görüş > 55 olunca hiç çizilmez. Yerler kareye bağlı sabit karmayla seçilir: şehir büyüyünce hayvanlar zıplamaz.
- **5c Zemin, kıyı, plaj, kafe, yaya geçidi:** Süs çubuğuna eklendi. Meydan taşı, kıyı taşı ve plaj zemin katmanıdır (`world.ground`): dikdörtgen sürüklenir, üstüne süs konur (meydanın ortasına çeşme). Kıyı taşı ve plaj yalnızca suya bitişik, dik olmayan kareye; kıyı taşının suya bakan kenarında taş rıhtım. Plajda şemsiye ve havlu; gündüz 09-19 arası güneşlenen ve simitle yüzen insanlar (yalnızca görüntü). Kafe tek karelik süs: mutluluk ve biraz ekonomi. Yaya geçidi (`world.crossings`) düz yol karesine; yürüme payında patika gibi sayılır (yakındaki evlerde daha çok kişi yürür). Tüm süsler dik yamaca konmaz.
- **Sesler (Not 14'ün bir kısmı):** 'sevinc' (çocukların "yaşasın"ı: ünlü süzgeçli testere dalgası, birkaç ses + küçük alkış) park, okul, lise, üniversite, lunapark, oyun alanı ve plaj yapılınca; 'alkis' (yüzlerce el çırpışı) büyük hizmet binası ve görev tamamlanınca. Kayıt dosyası yok. Seslendirmede cihazda ikinci Türkçe ses varsa haberler ve öğütler onunla, yoksa aynı ses daha ince perdeyle okunur.
- **Gerçek çocuk sesi:** Freesound #675108 (craigsmith, CC0, lisans sayfada doğrulandı) iki bağırışa kesildi: `public/ses/cocuk-sevinc-1/2.mp3`, kaynak `public/ses/KAYNAKLAR.md`. Ses açılınca yüklenir; yüklenemezse kodla üretilen sevinç çalar. Bunun için kullanıcı onayıyla freesound.org erişimli ayrı bir bulut ortamı açıldı.
- **5d Arazi fırçaları (Not 15):** 〰️ Dere (tek kare, sığ, yatık kıyı), 🚣 Kanal (düz kenarlı, derin; genişlik fırça boyutuyla 1-3 kare), 🪣 Doldur (su ve bataklık kumsal düzeyine çıkar, kara olur), ⬇️ Sıfırla (tepeyi su seviyesi + 0,6 zemine indirir, alçak yere dokunmaz). Atölyede ve şehirdeki ⛰️ Arazi aracında. Arazi ve süs çubukları dar ekranda kayar.
- **Seçip döndürme:** Gez aracıyla süse ya da hizmet binasına dokununca seçim kartı (ad, ↻ Döndür, ✖); seçilen yer vurgulanır, adı okunur. Süs dönüşü `world.decorRot` (kendiliğinden yönün üstüne çeyrek tur; bank ve lamba başka kenara geçer). Döndürülen hizmet binası `turned` olur, yol sonradan gelse de kendiliğinden dönmez. İkisi de kayda girer. Bu kart Not 16'daki ekip görevlendirme panelinin de temeli.
- **5e İnce dere, kumsal, yaya geçişi (Not 19):**
  - 〰️ Dere artık araziyi kazmaz: çayırın üstüne kare genişliğinin üçte biri kadar, kıvrılan bir su şeridi çizer (`terrain.streams`, kayıtta `streams`). Kare çayır kalır; bina, bölge ve süs konmaz; yol ve patika üstünden geçer (menfez). Sürüklerken atlanan kareler 4 komşulu çizgiyle doldurulur. Göle ya da nehre değen kol suya kadar uzanır. 🪣 Doldur dereyi siler. Kıyı taşı ve plaj derenin yanına konmaz (su karesi değil).
  - 🏖️ Kumsal fırçası: kıyıdaki kara köşelerini su seviyesi +0,1'e (kum), su köşelerini −0,22'ye (sığ) çeker. Dik yar tatlı bir eğime döner, kumsal kendiliğinden kum karesi olur, plaj konabilir. Tepeye (+1,2 üstü) ve derin suya dokunmaz.
  - Yayalar artık yolun iki kaldırımından birinde yürür: rota düğümü kare × 4 köşe (`Walker.nodes`). Aynı karede iki köşe arasında yol kolu varsa karşıya geçiştir. Maliyet: yaya geçidi 0,3; ışıklı kavşak 1,5; işaretsiz 2; yakında (5 kare) geçit varken başka yerden 12 (`GECIS`). Yani geçidi olan yerde yalnızca geçitten geçilir.
  - Yaya geçidinde bekleyen ya da geçen yaya varken araçlar o kareye girmez (görev araçları hariç). İşaretsiz yerde yaya araç boşluğu bekler (en çok 6 sn). Geçit karesinde köşeler zebranın uçlarına çekilir: çizgilerin üstünden geçilir.
  - Işıklı kavşak artık durumlu (`advanceLights`): kuzey-güney → doğu-batı → (bekleyen yaya varsa) 4 sn yaya yeşili, araçlara kırmızı. Yaya düğmeye basar gibi çağırır. Sakin kavşakta trafik değişmez, kalabalık yaya kavşağı yavaşlatır.
  - Danışman: tıkanan yerin 2 kare yakınında geçit ya da yaya yeşili çağrılan ışık varsa 🚸 öğüdü (geçidi kavşaktan uzaklaştır, karşı yana patika yap, ikinci yol aç; ileride üst geçit).
  - Deneme şehri: bulvarda ışıklı kavşağın yanında üç geçit, bir bloktan inen ince dere, plaj kıyısı kumsal fırçasıyla sığ. Ölçüm (deneme şehri, 1500 tik): geçitler tamamlanan yolculuğu ~%11 azaltıyor.
  - Bedel: yaya rota araması 4 kat düğümle, testlerin süresi ~%20 arttı; perf bekçisi geçiyor.
- **Ulaşım 2 (Not 19):** 2a raylı sistemler ✅, 2b teleferik ve kayak merkezi ✅, 2c katlı yollar ✅ (aşağıda). Liman, havalimanı ve harita büyütme Aşama 4c'de kalıyor.

### Peyzaj 5f ve arayüz (Notlar 20, 22, 23) ✅
- Hayvanlar insana oranlı ("oyuncak oranı"): kedi, köpek, tavuk insanın yarısı kadar, inek insan boyunda (`animalView` OLCEK).
- Yaya geçidi Süs aracından Yol aracına taşındı (yol türü seçicide 🦓, `roadType` 4).
- Otopark: 🅿️ açık otopark (çizgili zemin, park etmiş renkli arabalar) ve katlı otopark (üç kat). Süs öğesi; yakındaki dükkânlara küçük ekonomi katkısı. Araçlar park etmez (yolculuk modeli değişmedi).
- Çiçek ve süs ağacı öbekleri: karede 1-4 küçük öbek (`world.decorN`, `clumps(k)`), aynı kareye dokundukça eklenir. Süs fırçası boyutu: tek tek / seyrek alan (karelerin ~%45'i, 1-2 öbek) / sık alan (3 öbek). Renkler gerçekçi paletlerden tohumlu rastgele (`CICEK_RENK`, `AGAC_RENK`), örnek rengiyle (ek çizim çağrısı yok).
- "Ne istiyorlar?" çubuklarının altında 🏠 🏪 🏭; en çok istenen zıplar. Dokununca kart: her bölge için düzey, nedenler (`demand.why`: iş var/yok, trafik, vergi, dış bağlantı, otogar), boyama düğmesi; büyümek için bekleyen binalar (💧⚡…). Kart sesli okunur.

### Sorun görevleri (Not 21) ✅
- 18 görevlik zincir bitince şehre bakılır, en önemli sorun görev olur (`sim/problems.ts`, `findProblem`): su / elektrik yetmiyor → en çok beklenen hizmet (≥6 bina, %80'i büyüyünce biter) → trafik sıkışık (30 sn yeşil tut) → bütçe açığı (bütçeli oyunda) → yeni açılan özellik tanıtımı (`TANITIMLAR`, bir kez) → sorun yoksa büyüme (nüfusun %20 fazlası).
- Üst üste aynı tür gelmez (başka sorun varsa). Görevler arası 15 sn. Büyüme görevindeyken gerçek sorun çıkarsa ona geçilir.
- Görev kartında 📍: kamera sorunun yerine gider (hizmet bekleyenlerin ortası, danışmanın tıkalı yeri). Kart "Görev 18" gibi toplamsız sayar.
- Kayıt: gösterilen tanıtımlar ve biten sorun sayısı (`tanitim`, `sorun`).

### Coğrafi boya (Not 39) ✅
- ⛰️ Arazi aracında (ve atölyede) beş fırça: ❄️ Kar, 🪨 Kayalık, 🌿 Çayır, 🟨 Kum, 🏜️ Çöl. Kare türünü yükseklikten bağımsız belirler; boya ayrı katmanda (`terrain.paint`, `BOYA_TUR`, `classifyTile`) durduğu için yükselt/alçalt sonrası da kalır. Su boyanmaz. Ücret kare başına iki köşe kadar.
- Oyuna etkisi: kar, kayalık ve kumda bina ve yol kurulmaz; kar kayak merkezi ve pist için kar alanı sağlar; çayır yüksek ya da kayalık düzlüğü kurulabilir yapar; yeni tür çöl (`Tile.Desert`): bina kurulur, ağaç yetişmez.
- Kar, kayalık ve kum yalnızca boş kareye; çayır ve çöl şehrin altına da sürülür (yol, bina, bölge olan kareler: yükseklik yüzünden kayalığa dönmüş şehir alanı düzeltilebilir).
- ~~Sınır: boya kare kare~~ → serbest boya (Not 43), aşağıda.

### Büyük harita (128 × 128) ✅ (2026-12-14)
- Yeni şehir kurarken "🗺️ Normal harita / 🌍 Büyük harita" (`HARITA_BOYU`, menü `boyu`, `newMap(.., size)`, adres `?boyut=128`). Kod zaten boyuttan bağımsızdı; kayıt `size` taşıyordu.
- Büyük haritada yol trafiği tavanı 600 araç / 400 yaya (`BUYUK_TRAFIK`). Deneme şehri 64'te kalır.
- Ölçüm (boş harita): 128'de 6.800 ağaç, boş tik 0.1 ms, kayıt 196 KB; 256 bu yaş ve tabletler için ağır bulundu (30 bin ağaç, 782 KB boş kayıt).
- İstanbul 128'de veri ızgarasıyla birebir (kare ~550 m); Boğaz ve Haliç genişletmesi 64'e göre ayarlı olduğundan 128'de Boğaz en az ~4 kare.
- Test: `tests/harita-boyu.test.ts`.

### Köprü biçimleri (Not 63, 1. kısım) ✅ (2026-12-14)
- Yalnızca görüntü (`render/kopru.ts`): yol suda yine köprü olur. Düz açıklık (`kopruAcikliklari`: aynı eksende bağlı ardışık köprü kareleri) 4 ve daha uzunsa **asma köprü**: açıklığın 1/5 ve 4/5'inde iki bacaklı kule (yükseklik açıklıkla büyür, en çok 1.6), kıyıdan kuleye çıkan ve arada sarkan ana halatlar, çeyrek karede bir askı; bu karelerde sütun ayağı yok. 2-3 kare açıklık **fenerli alçak köprü** (Galata Köprüsü gibi): iki yanda korkuluk ve yarım karede bir fener. 1900 çağında asma köprü yok (fenerli).
- Her haritada çalışır (göl, ada, nehir). Test: `tests/kopru.test.ts`.

### İkonik İstanbul yapıları (Not 63, 2. kısım) ✅ (2026-12-14)
- Beş hizmet binası: 🕌 Ayasofya, 🕌 Sultanahmet Camii (6 minare), 🕌 Süleymaniye (2×2), 🗼 Galata Kulesi, 🏝️ Kız Kulesi (1×1, kıyıya). Menüde "🌉 İstanbul" grubu; yalnızca İstanbul haritasında görünür (`HizmetTanimi.harita`, `hizmetVar(id, cag, map)`; harita verilmezse yok sayılır, deneme şehri etkilenmez). Şehirde birer tane (`tek`). Kilit: Galata ve Kız Kulesi 100, camiler 250 nüfus.
- Turistik (turizm 150-250) ve mutluluk kapsamı. İpucu metni gerçek yerini anlatır.
- **Doğru yer:** `gercekYer` (haritada oran; enlem-boylamdan, betikteki alana göre). Bina ortası gerçek yere `max(6 kare, %5 harita)` yakınsa turizmi 1.5 kat (`gercekYerde`, `IKONIK`) ve kurunca "📍 Doğru yer!" haberi + alkış; uzaksa "gerçek yerine kursan..." ipucu. Kayıt biçimi değişmedi (her seferinde konumdan hesaplanır).
- 64'te bir kare ~1.1 km, tarihî yarımada birkaç kare: yarıçap bu yüzden "doğru semt" kadar cömert; 64'te Ayasofya'ya en yakın kurulabilir yer Asya yakasında da kalabiliyor. 128'de yarımada belirgin.
- Harita verisi düzeltmesi: Boğaz genişletmesi artık 41.035° kuzeyinde (önce 41.0); güney ağzında Sarayburnu ve Üsküdar kıyısını yutuyordu. 64'te Boğaz kesintisiz kalan en güney değer.
- Kıyı binası denetimi (`nearWaterArea`) kumsalı da kıyı sayar: İstanbul kıyısında suya değen tek kare kum şeridi var, Kız Kulesi ve balıkçı başka türlü kurulamıyordu.
- **Alan daraltıldı (2026-12-14, kullanıcı seçimi):** 70 km'den 42 km'ye (boylam 28.77-29.27, enlem 40.88-41.26); deniz %50'den %27'ye, kare 64'te ~660 m, 128'de ~330 m. Terkos ve Büyükçekmece dışarıda; Boğaz, Haliç, tarihî yarımada, Üsküdar merkezde. Gerçek yerler artık enlem-boylam (`data/istanbulYer.ts` `ISTANBUL_YER`, `istanbulKare`; alan `ISTANBUL_VERI.alan`dan), alan değişse de doğru kalır. Boğaz ağzına (41.0-41.035) yarım kare genişletme. Eski İstanbul kayıtları etkilenmez (kayıt yükseklik ve kare türünü kendi taşır); yalnızca doğru yer hesabı yeni alana göre.
- Kare boyunu üçte bire indirmek (aynı alan 384 kare) konuşuldu: 9 kat kare, kayıt ~2 MB boş, iPad performansı riski. Gerekirse yalnızca İstanbul için 192/256 denenip ölçülür.
- Modeller `SERVICE_MODELS['hizmet-<id>']`, `minare()` yardımcısı, `dome(.., seg)` küçük kubbeler az bölmeli (en çok Sultanahmet 1070 üçgen). Test: `tests/ikonik.test.ts`.

### Vapur (Not 64) 🔶 1-2. adım (2026-12-14)
- Ulaşım → Raylar → ⛴️ Vapur (mod 7, `VAPUR` data/raylar.ts, kilit 250 nüfus). Kıyıdaki bir kareden karşı kıyıya sürüklenir: iki uca iskele (suya 4 komşudan değen boş kara karesi, kumsal olur; `canIskele`), hat su karelerinden en kısa yol (`vapurYolu`: 8 komşulu Dijkstra, çaprazda iki yan da su, ikili yığın, son sonuç önbellekte; uzunluk 2-90). Bedel: iskele 300 × 2 + su karesi başına 6.
- Kayıt: `vapur` yalnızca iki uç (kayıt biçimi sürümü değişmedi); yol yüklemede ve arazi değişince yeniden bulunur (`vapurYenile`). İskele kareyi kaplar (`ucDurak`: teleferik istasyonu ile ortak), Yık katmanı `iskele`, iki iskele birlikte gider.
- Görüntü `render/vapurView.ts`: taş rıhtım, salon (günümüz krem + kiremit, 1900 ahşap + kurşuni), suya uzanan ahşap iskele, kazık ve babalar; hat boyunca 3 karede bir şamandıra. Deneme şehrinde bir hat (`demo.ts ferry`). Test: `tests/vapur.test.ts`.
- **2. adım:** vapurlar hatta gidip gelir (`VAPUR.hiz` 0.8 kare/sn, uçta `bekle` 3 sn, hat 18 karede bir vapur, en çok 3), iskelenin ucuna burunla yanaşır; yol su kare ortalarından iki kez Chaikin ile yumuşatılır (`vapurView.hatYap/konum`), ekran dışındakiler çizilmez. Modeller: günümüz ve 1950 **İstanbul vapuru** (beyaz gövde, koyu su hattı, iki katlı pencere şeritli salon, sarı baca siyah başlık, iki uçlu), 1900 **yandan çarklı** (siyah gövde, çark kutuları, uzun ince baca). Yalnızca görüntü.
- Yolcu: karşı iskelenin `VAPUR.yakin` (4) karesinde iş varsa, bu iskelenin 4 karesindeki evlerin %30'u vapura biner; raylı paya katılır (`Traffic.computeRailShare`, `TrafficWorld.vapurlar`): araba yolculuğu azalır, refah ulaşım puanı ve rozetler de sayar. Deneme şehrinde raylı + vapur payı ~%10.
- Rötuş (2026-12-14): iskele tahtası hep su seviyesinde (W+0.08), kara yüksekse taş rıhtım suya kadar iner ve salondan basamaklarla inilir; vapur iskele ucuna 1.55 karede yanaşır. Danışmanda ⛴️ Vapurla payı ayrı (`Traffic.vapurShare`, railShare'in vapur kısmı).
- Ders: uzaklık dizisi Float32 iken yığındaki Float64 değerle karşılaştırma yuvarlama yüzünden kareleri atlatıyordu (yalnızca kısa yollar bulunuyordu); Float64Array.

### İstanbul haritası (Not 44) ✅
- Yeni harita türü `istanbul` (`HARITALAR`, `gercek: true`): yükseklikler veriden (`data/istanbul.ts`, 129×129 köşe, base64 Uint8), `realHeights(size)` çift doğrusal örnekler. Tohum yalnızca ormanı değiştirir; kayıt tohum + türden yeniden kurulur (kayıt biçimi değişmedi).
- Veri: AWS Terrain Tiles (terrarium, z11), deniz altı eksi olduğu için kıyı ayrı veri istemedi. Üretici `scripts/istanbul-harita.py` (bir kez çalışır, çıktı depoda). Alan ~70×70 km, kare ~1.1 km.
- Oyun için abartmalar: yükseklik ~4 kat, Boğaz en az 2 kare, Haliç ~1 kare; Terkos (deniz üstünde, veride yok) elle elips. Ömerli dışarıda kaldı. Orman kuzeyde sık (`ormanKuzey` eşiği kuzeyden güneye değişir).
- Atıf: yeni şehir kartında kısa satır ve kartların altında tam metin (`HARITA_KAYNAK`), `public/KAYNAKLAR.md` (EU-DEM'in istediği cümle dahil). OpenStreetMap kullanılmadı.
- Test: `tests/istanbul.test.ts` (Boğaz iki denizi bağlar, kıtaları ayırır, her satırda ≥2 kare; Terkos ayrı göl; Haliç ve Çekmeceler; kuzey ormanı; kayıt).
- Alçak kıyı (2026-12-14, kullanıcı: "kıyılar aşırı yüksek"): yükseklik eğrisi üs 1.4 (alçak yerler sıkışır, tepeler içeride), denize değen ilk köşe şeridi W+0.12 (tek kare kumsal), içeride taban W+0.2 (çayır) ve kıyıdan uzaklıkla sınırlı yamaç; kıyıya yakın deniz sığ (sahanlık). Test: Boğaz kıyı karelerinin %85+ sında sokak kurulur.
- Sonra: İzmir; gerçek orman konumları; istenirse tarihî yer simgeleri (Galata, Kız Kulesi) süs olarak.

### Serbest boya (Not 43) ✅
- Arazi kare sayısı aynı kaldı (64², 128²). Boya ayrı, ince bir ızgarada: kare başına 4×4 alt hücre (`terrain.paintFine`, `BOYA_INCE`).
- Fırça dokunulan noktaya yuvarlak boyar (`TerrainView.pick` kesirli x, z verir; `MapEditor.paint(..., at)`); sürüklerken çeyrek kare kayınca yeniden boyar. En küçük fırça yarıçapı 0.35 kare.
- Oyun kuralları kare başına kalır: karenin boyası alt hücrelerin çoğunluğu (`tileFromFine`), `classifyTile` değişmedi. Az boyanmış kare doğal türünde kalır (yalnızca görüntü).
- Görüntü: köşe renkleri boyasız doğal türden (`classifyTile(..., ignorePaint)`), boya üstüne bir doku (`paintTexture`, alfa ile çarpılı RGBA, doğrusal süzgeç: yumuşak kenar) arazi malzemesine `onBeforeCompile` ile karışır. Su karesi boyanmaz.
- Kayıt: `paintFine` isteğe bağlı; eski kayıtta kare boyasından genişletilir (`fineView`). Geri al ve "para yetmedi" geri alması artık boyayı da geri getirir (önceden getirmiyordu).
- Ücret: 8 alt hücre başına bir köşe (tam kare eskisi gibi 2 köşe).
- Karlı ağaç (Not 61, 2026-12-14): kar boyalı noktadaki her ağaç karlı görünür: çam dağdaki karlı çam olur, yuvarlak ağacın öbeklerine kar başlığı gelir (`KARLI_YUV`). Saf denetim `karBoyali(t, x, z)` (sim/terrain), görünüm `treeLooks(t)` (render/terrainView). Boya `version.terrain`ı artırır; `syncTerrain` ağaç görünüm imzası (`lookKey`) değiştiyse ağaçları yeniden kurar. Yalnızca görüntü: oyun kuralı değişmez. Başka boyayla üstüne boyanınca kar gider.

### Gıda zinciri (Not 8, ilk zincir) ✅
- Hizmetler → 🍞 Gıda: 🌾 Buğday tarlası (2×2, günde 800 buğday; çöl karesinde yarı ürün), 🥖 Fırın (en çok 2000 ekmek, ama buğday kadar), 🛒 Market (9 kare ekmek kapsamı). Nüfus 100'de açılır.
- Zincir boru ve stok tutmaz (su ve elektrik gibi): ekmek = en az(buğday, fırın kapasitesi), gereken = nüfus × 1 (`world.gida`, `GIDA`).
- Etki: evler 3. seviyeye çıkmak için market kapsamı ve ekmek ister (`IHTIYACLAR`'da 'gida'). Ekmek yetmezse eksik oran kadar ev ekmeksiz kalır (`hasFood`, hep aynı evler). Ekmeksiz ev 🍞 simgesi gösterir, refahın "hizmet" parçası düşer.
- HUD'da 🍞 göstergesi (nüfus 100'den ya da zincirden bina kurulunca). Sorun görevi eksik halkayı önerir (`foodNext`: tarla → fırın → market). Tanıtım görevi: üçünü de kur.
- Kargo kamyoneti 06-19 arası tarladan fırına buğday, fırından markete ekmek taşır (`GUNDELIK.gida`).
- Tarla patikayla da çalışır (traktör yolu). Not 42: anıt, heykel, saat kulesi, büyük anıt da patikayla çalışır.
- **Sofra ve servis yapıldı (2026-12-11):**
  - 🐄 Çiftlik (süt 800), 🍎 Meyve bahçesi (meyve 800), 🎣 Balıkçı (balık 700; bir kare yakınında su olmalı, `kiyi`). Çiftlik ve bahçe çölde yarı verir. Her tür nüfusun kişi başı 0,2'sine yeterse sofraya girer (`TAZE`, `world.taze`). Refahta yeni 🍽️ Sofra parçası (10 puan; mutluluk 25→20, eğlence 15→10): türlerin üçte biri başına puan. Bir takımı yaklaşık 4000 kişiye yeter.
  - ⛽ Benzinci (kapsam `yakit`, 12 kare) ve 🔧 Tamirci (kapsam `tamir`, 10 kare): 3. seviye fabrika benzinci, 3. seviye dükkân tamirci ister (her iki yardım düzeyinde). Eksikse binanın üstünde ⛽ / 🔧 simgesi.
  - Çağ: 1900'de benzinci 🛢️ Gaz yağı deposu (varil yığını, el pompası, atlı araba), tamirci ⚒️ Demirci (taş ocak, örs); çiftlik ahşap ahır ve saman yığını, bahçe taş çit ve merdiven, balıkçı yelkenli kayık. Günümüzde kırmızı ahır ve silo, motorlu tekne, tenteli benzinci, garaj.
  - Araç (süt kamyonu, tanker) henüz yok.

### Ham madde zinciri (Not 8, ikinci zincir) ✅
- Hizmetler → 🏭 Ham madde: 🪨 Taş ocağı (2×2, günde 600; 2 kare yakınında kaya ya da kar yoksa yarısı, `quarryYield`), ⛏️ Maden (2×2, 1500; dağda, kayalığın yanına kurulur: `kaya` bayrağı, `nearRock`). Kilit: ocak nüfus 100, maden 250.
- Hesap stoksuz (`world.ham`, `HAM`): fabrika ihtiyacı = sanayi işleri, mal = en az(ham madde, fabrika ihtiyacı) × 2, dükkân ihtiyacı = ticaret işleri.
- Etki yalnızca 🧭 Sim yardımında (`world.zincirZor`, main'den `missions.zor` ile birlikte): 3. seviye fabrika 🪨 ham madde, 3. seviye dükkân 📦 mal bekler (`hasGoods`, eksik oran kadar, hep aynı binalar). Arcade'de binalar beklemez; ocak, maden ve kamyonlar yine çalışır (görüntü ve trafik).
- HUD'da 🪨 ve 📦 göstergeleri yalnızca Sim yardımında ve zincirden bina varken. Sorun görevi eksik halkayı önerir (`goodsNext`: ham madde azsa ocak, yoksa sanayi boya).
- Kamyon 07-19 arası ocaktan fabrikaya, kamyonet fabrikadan dükkâna (`GUNDELIK.ham`).

### Görev akışı (Not 32) ✅
- Hikâye görevleri şehirden doğar: her görevin açılma koşulu var (`Gorev.kosul`): iş görevi nüfus 20'de, okul 60'ta, park 80'de, süsleme ilk parktan sonra, trafik görevi 10 araba olunca, dış bağlantı nüfus 200'de, lunapark kilidi açılınca. Koşul gelene dek kart "☀️ Serbest zaman: şehrin büyüdükçe yeni görev gelecek" der.
- Görevler arası mola (`MOLA`): ilk 4 öğretici görevden sonra her görevin (ve her sorun görevinin) ardından arcade'de 90 sn, sim'de 240 sn serbest zaman; kartta sarı çubuk molanın ne kadar geçtiğini gösterir.
- Açıldığında zaten yapılmış görev ödülsüz ve sessizce geçilir (hemen biten görev bir şey öğretmez, peş peşe "görev tamam" yağmuru olmaz).
- Her görevin kısa bir neden cümlesi var (`Gorev.neden`), kartta başlığın altında; sesli okumada önce neden, sonra görev.
- Sim yardımında hedefler büyük (`hedefSim`, `tutSim`; metinde {n}): yol 15, iş 50, park 4, süs 12, trafik 60 sn.
- Görev kartı uzayınca sol menü kartın altına kayar (`hud.fitRail`).

### Bisiklet yolu ve bisikletliler (Not 41) ✅
- Ulaşım → Yol → 🚲 Bisiklet yolu (tür 7, kare başına 6 🪙, nüfus 100'de): yüzeydeki yolun üstüne çizilince kaldırım yanına yeşil şerit, patikaya çizilince yeşil bisiklet patikası (`world.bikes`, `placeBikes`, `canBike`). Üst geçit ve tünelde olmaz. Yık önce şeridi kaldırır (katman 'bisiklet'), yol ya da patika yıkılınca şerit de gider.
- Etki: evin 3 kare yakınında bisiklet yolu, 14 kare menzilde iş ya da dükkân varsa o evin yolculuklarının %10'u bisikletle (`traffic.bikeShare`, `BISIKLET`); araba yolculuğu o kadar azalır.
- Bisikletliler yalnızca görüntü (`render/bikeView.ts`): ağda dolaşır, yolda sağ şeritte, patikada ortada; sayı paya ve ağ büyüklüğüne göre, en çok 36. Ağ yalnızca yol/patika değişince kurulur.

### Silme vurgusu, geri al, uzun üst geçit (Not 38) ✅
- Yık: fare üstündeyken (basmadan) silinecek şey kırmızı yanıp söner ve adı yazar; bina ve süs modelinin kendisi parlar (`render/highlight.ts`: kare maskesi dokusu, örneklenmiş malzemelere eklenir, yalnızca seçim değişince yazılır). Bir karelik parmak kayması dokunma sayılır: alan silmek için en az 2 kare sürükle (`tools.tiles`).
- ↩️ Geri al (sağ alttaki düğmeler): kurma, silme, döndürme adımından önce şehrin kaydı saklanır (`sim/undo.ts` `GeriAl`, son 15 adım, deneme şehrinde ~6 ms ve ~160 KB). Geri alınca şehir kayıttan kurulur, kamera yerinde kalır; yalnızca o adımın harcaması geri döner, saat ve aradaki gelir korunur. Arazi fırçasının kendi geri alı ayrı kalır.
- 🌉 Üst geçit (Yol aracı, tür 6, kare başına 45 🪙, nüfus 500'de): düz çizgi, istenen uzunlukta. Uçlar rampa, ara kareler havada (`world.viaduct`: eksen + 1, altından yol geçiyorsa +4). Çapraz düz yolun, suyun, çayırın, ormanın üstünden geçer; alttaki yol beklemez (kesişme karesi katlı kavşak). Havadaki kareye yalnızca kendi ekseninde girilir (`world.stepOk`, `roadMask`, `findPath` adım süzgeci), yandaki yola sapılmaz ve binalar ona bağlanmaz (`surfaceRoad`). Bir karesi yıkılınca bütün geçit gider, alttaki yol ve rampalar kalır. Görüntü: `junctionView.viaduct` (tabla, korkuluk, ayak, rampa).
- Sınır: kesişme karesinde araç rota gereği katlar arasında dönebilir (eski katlı kavşaktaki gibi); geçit düz çizgi (dönemez).

### Posta ve kargo (Not 37) ✅ ilk adım + basit yönetim
- Hizmetler → 📮 Postane (1×1, 600 🪙, nüfus 100'de açılır) ve 📦 Kargo deposu (2×2, 1500 🪙, nüfus 250'de). Kapsamları ekonomi (dükkânlar büyür) ve postane için biraz mutluluk; yeni kapsam türü eklenmedi.
- Araçlar: sarı posta minibüsü postaneden evlere (08-18), turuncu kargo kamyoneti depodan dükkân ve evlere (08-21). Bazı kamyonetler şehir dışından depoya gelir. Var olan rutin araç düzeni kullanılır (`traffic.spawnRoutine`, `GUNDELIK.posta/kargo`), ek maliyet yok.
- Basit yönetim (2026-12-12): kargo deposuna Gez'le dokun → seçim kartında 🚚 ➖ n ➕ (1-6, yeni depo 2) ve durum satırı ("Bugün 30 / 42 paket dağıtılıyor · 9 bina paket bekliyor · …"). Ayarlar `src/data/kargo.ts` (`KARGO`, `KARGO_METIN`).
  - Paket isteği: dükkân 2/4/8, ev 0/1/2 (seviye 1/2/3). Her bina 14 kare içindeki en yakın yola bağlı depoya gider; depo kamyonet × 30 paket dağıtır, önce yakındakiler (`world.kargoHesap`, büyüme tikinde). Kalanlar ve depoya uzak binalar `world.paketBekleyen`.
  - Simge: en az bir depo varsa paket bekleyen binada küçük 🚚 (4×4 hücrede başka ihtiyaç ya da olay simgesi yoksa; gerçek eksikler önce).
  - Arcade: paket yalnızca simge, büyümeyi durdurmaz. Sim yardımı (`zincirZor`): 3. seviye dükkân paket ister (`IHTIYACLAR` ticaret 3'te `paket`, görevlerde çözüm 📦 kargo deposu).
  - Bütçeli oyun: kamyonet başına günlük bakım 40 (deponun bakımına eklenir, vergi kartında da), dağıtılan paket başına 2 gelir (bütçe kartında "Kargo teslimatı").
  - Haritadaki kargo kamyonu sıklığı kamyonet sayısıyla orantılı. Kayıtta `kamyonet: [[kare, n], …]` (yalnızca başlangıçtan farklı olanlar).
- Sonra (yönetim, 2. adım): bkz. "Sonra" listesi: rota çizme, fabrika → kargo → dükkân, geç teslimat mutluluğu, postane yönetimi.

### Yumuşak ray dönüşü (Not 36) ✅
- Dönen ray karesi (tren ve tramvay) çeyrek yay çizilir: balast, traversler ve raylar yay boyunca (`railView`, yoldaki `softCorner/cornerArc` ile aynı). İstasyon ve köprü karesi düz kalır. Tramvaylı yol köşesi de artık yuvarlak.
- Tren ve vagonlar yayı izler, yaya teğet döner (`RailNet.pose`, dönen düğümde yay). Simülasyon ızgarası ve hat süreleri aynı.
- Geniş yay (2026-12-24): tren ve metroda dönüş komşu düz karelere yayılır, `RailNet.donus` (`RAY.genisYay` 1,2; `yakinYay` 1; `darYay` 0,5). Çizim ve tren aynı değeri okur. Vagonlar yay uzunluğuna göre dizilir (`ilerle`), dönüşte iç içe girmez.

### Kayak pisti (Not 35) ✅
- Ulaşım → Raylar → ⛷️ Kayak pisti: kayak merkezinin yanından (her yönde 3 kare) yokuş aşağı sürüklenir; hangi uçtan çizildiği fark etmez (yüksek uç üst). Toplamda en az 0.5 inmeli, yokuş yukarı çıkmamalı (`world.pistePlan`, `PIST` data/raylar.ts). Kare başına 8 🪙, ağaçlar temizlenir.
- Zorluk eğimden: kare başına en büyük iniş < 0.35 🟢 kolay, < 0.7 🔵 orta, üstü 🔴 zor (`pisteLevel`). Bayraklar bu renkte.
- Turizm: pistsiz kayak merkezi ×0.6 kazanır; pist uzadıkça ×1.6'ya kadar, her farklı zorluk +0.15 (`pisteBonus`, refah.ts `turizm`).
- Görüntü: kare merkezlerinden geçen yumuşak eğri (Catmull-Rom) boyunca ezilmiş kar şeridi; kayakçılar pisti izler. Pistsiz merkezde birkaç kişi yanındaki kısa yamaçta alıştırma yapar (artık uzağa kaybolmaz). Geometri yalnızca pist değişince kurulur (`cableView`).
- Kayıt: `pistes` (isteğe bağlı alan). Yık: bir karesine dokunmak bütün pisti kaldırır (katman 'pist').

### Ana yol ağı ve teleferik bağlantısı (Not 34) ✅
- Hizmet binası ancak **ana yol ağına** bağlı bir yolu sayar: şehir dışına (harita kenarına) çıkan yol ağları; hiçbiri yoksa en büyük ağ (`world.onMainRoad`, yol değişince bir kez taşkın doldurma). Kopuk tek kare yol yetmez. Evler, dükkânlar ve fabrikalar için kural değişmedi (patika da yeter).
- Teleferik istasyonu çevresindeki binaları her yönde (çapraz dahil) 3 kare içinde bağlar (`cableStationsNear`); öbür uç ana ağa bağlı olmalı.
- Görünür alan: Hizmet ya da teleferik aracı seçiliyken istasyon çevresi mavi, ana ağa bağlı olmayan yollar turuncu (`cityView.setLinkView`, `world.cableReach`).

### Yol parçaları ve yumuşak köşe (Not 14) ✅
- Dönen yol karesi (iki dik bağlantı) çeyrek daire çizilir: asfalt, kaldırım ve şerit çizgileri yay boyunca, dış köşe çimen kalır (`cityView.drawCorner`, `softCorner`, `cornerArc`, `SurfaceQuads.ring`). Yalnızca görüntü: simülasyon ızgarası aynı. Köprü, yaya geçidi ve ray olan karede köşe düz kalır.
- Yol çekmecesinde "Parça": ✏️ Serbest (L sürükleme), ➕ Dörtlü kavşak (parmağın altında, sürükleyerek yeri seçilir), 〰️ S yol (sürükleme yönüne gider, yana kaydırınca öbür yana kıvrılır). Döndür düğmesi yok: yön sürüklemeden (`sim/roadPieces.ts`, `tools.roadPiece`).
- Deneme şehrinde ızgara dışına çıkan kıvrımlı köy yolu (iki S art arda).
- Sınır: araçlar köşede kare merkezinden geçer (asfaltın içinde kalır, yayı tam izlemez); yayalar dış köşede çimene basabilir. Gerekirse sonra araç yolu da eğriye oturtulur.

### Ekip seçimi ve yeni olaylar (Not 12 + 16) ✅
- Kendiliğinden çıkan olay 12 sn bekler (`OLAY.kendiGonder`): simgenin üstünde ❓. Çocuk olaya dokununca kart açılır: "Hangi ekip gitsin?" 🚒 İtfaiye / 🚑 Ambulans / 🚓 Polis / 🛠️ Tamirci (`EKIPLER`, `EKIP_METIN`).
- Doğru seçim: ekip hemen ve hızlı gider (yardım çarpanı), sevinç sesi. Yanlış seçim cezasız: "Balon için İtfaiye gerekir, bir daha dene"; arcade yardımda doğru düğme parlar. Seçilmezse süre bitince en yakın ekip kendiliğinden gider: oyun kilitlenmez.
- Yeni senaryolar: 🦆 yoldaki ördek ailesi (polis), 🧳 dükkânda unutulan valiz (polis, yalnızca ticaret), 🎈 ağaca takılan balon (itfaiye, yalnızca konut). Kimse zarar görmez.
- Sim: `events.waitingAt`, `events.choose(ev, hizmet)`, `Olay.bekle`. Arayüz: `.evcard`, `hud.showTeams`, `hud.onTeam`.

### Dağ ormanı ve karlı ağaçlar (Not 33) ✅
- 🌲 Orman fırçası (atölye ve şehirde ⛰️ Arazi) kaya ve kar karelerine de ağaç diker; kare türü değişmez (kayalık inşaata açılmaz). Çok dik yamaçta (köşe farkı > 1.6, `DAG_ORMANI.enDik`) tutunmaz. Yamaçta hep çam.
- Görüntü: kar sınırına yaklaştıkça çamlar karlanır (yükseklik 4.9 ile 6.0 arası geçiş kuşağı, karışık), yukarıda hepsi karlı (`terrainView`, üçüncü ağaç türü). Performans aynı: tür başına tek InstancedMesh.
- Sonra: kış mevsimi (bütün ağaçlar karlanır), mevsimlerle birlikte.

### Kırsal, kasaba, şehir (Not 31) ✅
- Bölge boyarken yoğunluk seçilir (Bölgeler çekmecesi: 🏙️ Şehir / 🏘️ Kasaba / 🏡 Kırsal); kareye yazılır (`world.density`, kayıtta isteğe bağlı alan). Tavan: şehir 3, kasaba 2, kırsal 1. Hizmet ne kadar iyi olursa olsun tavanı aşmaz, tavandaki bina hizmet de beklemez (simge çıkmaz).
- Kırsalda görünüm farklı: bahçeli, çitli köy evi; tenteli köy bakkalı; ahır + silo + tarla (`kirsal-1/2/3`).
- Var olan bölge yeni yoğunlukla boyanırsa bina yıkılmaz, gerekirse alçalır.
- Sonra (fikir): kırsal evin az kişiye çok mutluluk vermesi, tarla bölgesi.

### Olaylar kendini anlatır (Not 28) ✅
- Olay çıkınca haber balonu + sesli okuma + 📍: ne oldu ve yardım geliyor mu ("Bir kedi kayboldu! 🐱 Polis kediyi arıyor 🚓" ya da "Karakol yok. Karakol kurarsan…"). Kalabalık olmasın: her türün ilki hep, sonra en sık 90 sn'de bir (`OLAY.haberAra`).
- Olay simgesinin üstünde küçük işaret (`events.status`): ekip yolda ya da işte → araç (🚒 🚑 🚓 🛠️); hiç ekip gelemiyorsa gereken bina (👮 🏥 🚒 🏛️).

### Sol menü ve yardım düzeyi (Not 27 + 30) ✅
- Alt araç şeridi kalktı. Solda grup sütunu (`data/menu.ts`, `GRUPLAR`): ✋ Gez, 🛣️ Ulaşım (yol, patika, kavşak, raylar), 🏘️ Bölgeler, 🏛️ Hizmetler, 🌷 Peyzaj (süs, arazi), 🛠️ Düzenle (taşı, yık).
- Gruba dokununca yanında çekmece açılır: üstte grubun araçları, altta seçili aracın seçenekleri ızgara hâlinde (dikey kaydırma). Grup son kullanılan aracını hatırlar; aynı gruba yine dokununca çekmece kapanır, araç seçili kalır.
- Hizmetler başlıklı (`HIZMET_GRUPLARI`): Su ve elektrik, Eğitim ve sağlık, Güvenlik ve yönetim, Mahalle, Eğlence, Turistik yerler, Dağ.
- Yardım düzeyi (📁 Şehrim → Yardım, cihazda saklanır, şehirden bağımsız): 🕹️ Arcade (varsayılan): görev kartında 👉, refah kartında "👉 Götür", trafik danışmanında "Göster": doğru araç ve seçenek açılır, çekmecedeki düğme turuncu parlar, kamera yere gider. 🧭 Sim: öneri yalnızca sorunu söyler. Her öneri bir `Eylem` taşır (`data/eylem.ts`: araç + seçenek + yer); tek işlev `hud.goTo`.
- Ertelendi: Sim'de daha yüksek ödül (görev sıklığıyla birlikte, Not 32 tartışmasında).

### Eğlence, refah ve turizm (Not 26 + 29) ✅
- 10 yeni hizmet (`data/hizmetler.ts`): 🍦 dondurmacı, 🍝 lokanta, 🎬 sinema, 🛍️ AVM (2×2), 🎵 konser salonu (2×2), 🏺 müze (2×2, eğitime de katkı), 🗿 heykel, 🗽 anıt, 🗼 büyük anıt (2×2), 🕰️ saat kulesi. Bar ve disko yerine çocuğa uygun karşılıklar. Kilitler 0 / 100 / 250 / 500 / 800 nüfus.
- **Şehrin refahı** 0-100 (`sim/refah.ts`, ayarlar `data/refah.ts`): mutluluk 25, hizmetler 20, eğlence çeşidi 15, trafik 15, su ve elektrik 15, turizm 10; eksiler: 🔊 gürültü (konser, stadyum, lunapark evlerin 2 kare yakınında, en çok -10), ⚽ maç günü ±5. Eğlence puanı farklı tür sayısıyla, gereken tür nüfusla artar ("her şeyden biraz"). 20 tikte bir hesaplanır (`world.refah`).
- HUD: üst çubukta yüz + sayı; dokununca kart: parça çubukları, 📷 turist sayısı, "En çok buna bak" (en zayıf parçanın öğüdü), seslendirilir.
- **Turizm** (`turizm(w)`): yalnızca şehir dışına yol varsa. Aynı türün k'ıncı yapısı 1/k gelir (azalan getiri), her farklı tür +%6 (en çok %48). Turist = gelir / 5. Turistler gündüz şehir kenarından turistik yerlere araçla gelir (`traffic.spawnTourists`).
- Ertelendi: 🏞️ su kemeri (çizgi gibi çizilen yapı gerekir), refahın ev talebine etkisi (denge için önce oyuncu denemesi).

### Katmanlı Yık, Taşı aracı, bank grubu (Not 25) ✅
- Karede üst üste duran şeyler sıralı (`data/katmanlar.ts`, `KATMAN_SIRA`): metro girişi, teleferik, tünel, süs, bina, yol lambası, yaya geçidi, zemin, bölge, tramvay rayı, yol, patika, tren rayı, metro hattı.
- 🚜 Yık iki kipli: 🎯 Üstteki (varsayılan): seçili karelerde en üstteki katmanların en yükseği kalkar, yalnızca o (`world.bulldozePlan/bulldozeTop`). Önizlemede yalnızca silinecek kareler kırmızı, ipucunda adı: "🪑 Bank ×2 silinecek". 💥 Hepsi: eski davranış. Bölgedeki bina bölgesiyle birlikte kalkar (yoksa yerine hemen yeni bina çıkardı).
- 🔀 Taşı aracı: süsü ya da hizmet binasını tut, sürükle, bırak (`world.moveAt`, önizleme `canMove`, ücretsiz). Süs yönü ve öbeğiyle taşınır; hizmet binası tutulan karesiyle kayar, kendi eski yerine binebilir, oyuncu döndürmediyse yeni yola döner. Bırakılan öğe seçili kalır: kartta ↻ Döndür ve 🗑️ Sil.
- Bank öbekli (en çok 2): aynı kareye bir daha dokununca karşısına ikinci bank (patikada iki kenarda, düzlükte yüz yüze); süs fırçasıyla bank grubu. Bank modeli %75'e küçüldü.

### Lambalar ve maç günü otoparkı (Not 24) ✅
- 💡 Yol lambası (`yolLambasi`, `katman: 'kaldirim'`): yolun üstünde sürüklenir, iki karede bir kaldırıma dizilir (`world.lamps`). Düz yolda iki yana sırayla, kavşakta köşeye; kolu yola uzanır, gece yanar. Güvenlik ve mutluluk katkısı fenerle aynı. Yol yıkılınca lamba da gider. Eski 'Lamba' artık 🏮 Fener: patikaya, parka, serbest araziye.
- Maç günü otoparkı: stadyuma `MAC.yakin` (6) kare yakın açık (6 yer) ve katlı (24 yer) otoparklar taraftar arabası alır. Stadyuma giden araba yer ayırır, otoparkın önündeki yola gider, park eder (görüntüde boş park yerleri dolar). Yer yoksa stadyumun çevresinde `MAC.dolasma` tur atar: yollar dolar, yolculuk uzar, trafik yüzü kötüleşir.
- Maç bitince otoparktakiler azar azar (`MAC.cikis`) eve döner.
- Haber: maç başında "otoparka park ediyor" ya da "otopark yok"; maç sonunda park eden ya da dolaşan araba sayısı ve "otopark kur" önerisi. Haber balonunda 📍: dokununca kamera stadyuma gider (yeri olan her haber için).
- Sonra (Not 26): `traffic.matchStats` refah göstergesine "maç keyfi" olarak bağlanacak.

### Ulaşım 2c: Katlı yollar (Not 19) ✅
- 🌉 **Katlı kavşak**: Kavşak aracında dördüncü tür (`Junction.Katli`). Bir eksen köprüyle üstten geçer (`world.overAxis`: iki yanı düz yol olan, büyük yollu eksen), öbürü alttan; kimse beklemez (`junctionAllows` hep evet), karenin kapasitesi iki kat (iki kat yol). Görüntü: tabla, iki yanda rampa, korkuluk, ayaklar (`junctionView.bridge`); üst eksendeki araç rampadan çıkar (`world.katliLift`).
- Hemzemin geçide konunca **üst geçit**: yol rayın üstünden geçer, hat o geçidi saymaz (`crossIdx`), bariyer inmez, tren ve araçlar birbirini beklemez.
- Ölçüm (artı kavşak, seviye 3 evler, 2000 tik): yol ver 372, ışık 801, katlı 1102 yolculuk (ışığın ~1,4 katı). İlk denemede 616 çıktı: karenin doluluğu iki katı tek yola sayıyordu, herkes yavaşlıyordu.
- ⛰️ **Tünel**: Yol aracında "Tünel" (düz çizgi, en az 3 kare). İki ucu ağız (yüzey yolu ya da yol yapılabilen kare), arası dağın içi: kaya, kar, dik yamaç, orman olur; su, bina, ray olmaz. İçi cadde hızında, yüzeyde görünmez (`world.tunnels`, `surfaceRoad`); araçlar ve yayalar içeride gizlenir, ağızda taş kemer. Tünel üstündeki kareye bina bağlanmaz. Bir karesi yıkılınca bütün tünel gider.
- Kilit: katlı kavşak ve tünel 500 nüfus; bedel 1200 ve kare başına 60.
- Deneme şehri: bir cadde kavşağı ve son tren geçidi katlı; kuzey caddesinden güneydeki yola kayalık sırtın içinden tünel.
- Ertelenen: yaya üst geçidi (yaya geçidi zaten var), birden çok katlı yol katmanı (ayrı ağ gerekir), tünelin yer altı görünümü.

### Ulaşım 2b: Teleferik ve kayak merkezi (Not 19) ✅
- 🚡 Teleferik: Raylar aracında beşinci düğme. İki uç arasına sürüklenir (3-24 kare), halat her şeyin üstünden geçer; yalnızca iki istasyon yer kaplar. Alçaktaki uç alt istasyon olur. Ayarlar `TELEFERIK` (data/raylar.ts), veri `world.cables` ([alt, üst] kare indisleri, kayıtta isteğe bağlı alan), Yık bir istasyona dokununca hat gider.
- Teleferik **bağlantı taşır**: yolu olmayan hizmet binasının 3 kare yakınında istasyon varsa `roadAccess` öbür istasyonun yolunu döndürür. Kapsama, ziyaretçi yolculukları ve görev araçları kendiliğinden oradan gelir (`world.viaCable(b)`).
- Dağ binaları (`dag: true`): ⛷️ Kayak merkezi (2×2, 2 kare yakında kar şart, mutluluk 12 kare, ziyaret 20, turizm geliri) ve 🍽️ Dağ restoranı (1×1, manzaralı). Kar, kaya ve dik yamaçta kurulur; görüntüde yamaca gömülü taş teras. Kilit: restoran 250, kayak ve teleferik 800 nüfus.
- Görüntü `render/cableView.ts`: istasyon (çarklı), direkler (halat araziye yaklaşınca yükselir), iki halatta karşılıklı kabinler; kayak merkezinin çevresinde karlı yamaçtan en dik inişi izleyerek kıvrıla kıvrıla kayan kayakçılar (yalnızca görüntü).
- Deneme şehri: kuzey caddesinin ucundan karlı zirveye teleferik, üstte kayak merkezi ve restoran (ikisinin de yolu yok).

### Ulaşım 2a: Raylı sistemler (Not 19) ✅
- 🚆 Raylar aracı, dört düğme: Tren, Tramvay, Metro (hat çizer, L biçimli sürükleme) ve 🚉 İstasyon (raya dokun). Ayarlar `src/data/raylar.ts`, simülasyon `src/sim/rail.ts` (`RailNet`), görüntü `src/render/railView.ts`.
- Katmanlar: `world.rails` yer üstü (1 tren, 2 tramvay), `world.stops`; `world.metro` ve `world.metroStops` yer altı. Metro her şeyin altından geçer, yalnızca istasyon girişi yer kaplar. Tramvay yolun üstündedir, yol yıkılınca gider.
- Tren yolu yer kaplar (bina, bölge, süs olmaz), suda köprü olur, yamaçta yol gibi düzlenir. Yolu yalnızca dik keser: **hemzemin geçit**. Tren 2,5 kare kala bariyer iner; araçlar (görev araçları da) ve yayalar bekler. Geçitte kalan araç varsa tren girmez.
- Hat = aynı türden bitişik raylar. En az iki istasyonu olan hat çalışır; tren en uzak iki istasyon arasında gidip gelir (iki başlı tren), her istasyonda durur. Hat uzunluğuna göre 1-3 tren.
- Yolculuk: yakınında (tren/metro 4, tramvay 3 kare) istasyon olan ev, hattın başka bir istasyonu iş ya da dükkân yakınındaysa yolculuklarının %40/%30/%45'ini raylıyla yapar. Şehir geneli en çok %40 (`railShare`). Araba yolculuğu çarpanı en az %15'te kalır.
- Kilitler (bütçeli mod): tramvay 100, tren 250, metro 500 kişi. Danışman: büyük şehirde raylı pay düşükse 🚆 öğüdü; panelde 🚆 raylıyla payı.
- Yer altı görünümü: Raylar aracı seçiliyken metro hatları mor kesikli çizgi, metro trenleri yarı saydam görünür.
- Deneme şehri: blokların içinden tren (3 istasyon, 4 hemzemin geçit, gölde köprü), bulvarda tramvay, şehrin altından metro (3 istasyon). Raylı pay ~%10.
- Kayıt: `rails`, `stops`, `metro`, `metroStops` (isteğe bağlı alanlar; sürüm değişmedi, eski kayıt okunur).
- Bilinen sınırlar: tramvay araç kuyruğuna girmez (yolun ortasından geçer, arabaları durdurmaz). Dallanan hatta tren yalnızca en uzun kolu kullanır. Raylıyla gidenler sayıca hesaplanır, ekranda yolcu çizilmez ("Hesapta herkes").
- Bölgeye odaklanma (Not 9) ertelendi: 🏢 bina gizleme + seçim kartı ihtiyacın çoğunu karşılıyor; kullanıcı denedikten sonra karar.
- Sıradaki: yol parçaları (Not 14), güvenlik olayları ve görevlendirme (Not 12, 16), üretim zincirleri (Not 8).

### Aşama 4b: Çağlar (öneri, Aşama 4'ten sonra)
- Şehir **1900'lerden** başlar: taş/ahşap evler, at arabası ve ilk otomobiller, buharlı tren, gaz lambası.
- Nüfus ve gelişmeyle çağ atlanır: **1950'ler** → **günümüz** → **gelecek** (güneş panelli kuleler, uçan araçlar, maglev).
- Çağ atlamak bir **ödüldür**: yeni binalar ve araçlar açılır, eski binalar zamanla yenilenir (ya da "tarihi eser" olarak korunur).
- Öğretici yanı: teknolojinin şehir sorunlarını nasıl değiştirdiği (ör. otomobil gelince trafik doğar, toplu taşıma onu çözer).
- **Şimdiden alınan önlem:** Her bina ve araç tanımında bir `cag` alanı olacak ve görsel model tanımdan ayrı tutulacak. Böylece çağ sistemi sonradan kodu yeniden yazmadan eklenir.
- **Dürüst not:** Her çağ için ayrı 3D model seti gerekir. Ücretsiz paketler çoğunlukla günümüz şehri içindir. 1900'ler ve gelecek modellerini kendimiz basit biçimde üretmemiz ya da ayrıca bulmamız gerekecek. Bu, çağ sisteminin en büyük iş kalemidir.

- **1. adım yapıldı (2026-12-10, Not 2 ve 40): çağ seçimi, yalnızca görüntü.**
  - Yeni şehir kurarken çağ seçilir: 🕰️ 1900'ler ya da 🏙️ Günümüz (`CAG_SECIM`, Şehrim paneli). Varsayılan günümüz; eski kayıtlar günümüz açılır. `world.cag`, kayıtta `cag` (günümüzde yazılmaz). Adres: `?demo&cag=1900`.
  - Binalar: `<model>@1900` modelleri (tek katlı kiremitli ev, cumbalı ahşap konak, taş apartman, bakkal, kemerli han, kubbeli pasaj, tuğla atölye, bacalı fabrikalar), toprak tonlu palet (`PALETTE_1900`). Kırsal modeller ortak. Bir şehir yalnızca kendi çağının modellerini yükler (ek çizim çağrısı yok).
  - Araçlar: eski otomobil, fayton, eski kamyon, atlı yük arabası, atlı omnibüs (otobüs ve belediye otobüsü yerine). Görev araçları şimdilik günümüz.
  - Yol: taş döşeme rengi, soluk çizgi, ahşap köprü (`ERA_COL`, cityView).
  - Oyun kuralları değişmedi (aynı kapasite, aynı hizmetler).
- **2. adım yapıldı (2026-12-10): hizmetler ve sokak.**
  - Hizmet adları çağa göre (`CAG_HIZMET`): Yel değirmeni, Kapalı çarşı, Araba durağı, Bakkal, Nakliye ambarı, Darülfünun; ipucu ve görev metni de (`cagaGore`). Menü `hud.setCag` ile yeniden adlanır, o çağda olmayan düğme gizlenir.
  - Erişim: `HizmetTanimi.caglar`. Güneş paneli 1900'de yok; yeni 🏭 Buhar santrali (4000 elektrik, gürültülü, 250 nüfusta açılır) yalnızca 1900 ve 1950'de.
  - Görünüm: 14 `hizmet-<id>@1900` modeli (taş mektep ve çan kulesi, hilal levhalı hastane, gözetleme kuleli itfaiye, karakol, saat kuleli belediye, sütunlu banka, posta, bakkal, sinema, kubbeli çarşı, ahır ve atlı araba, tuğla ambar, yel değirmeni) ve buhar santrali. Görev araçları atlı (tulumba arabası, hasta arabası, posta arabası, çöp, okul arabası), polis kapalı atlı araba, tamirci eski kamyon. Yol lambası kolsuz gaz feneri, trafik ışığı yeşil dökme demir direk.
  - Deneme şehri çağla kurulur (`buildDemoCity(cag)`).
- **2b (2026-12-10):** 1900'de buharlı lokomotif, ahşap vagon, açık tramvay, koyu kırmızı metro; istasyon ve durak eski renklerde (`railView` `old`). Metro ve teleferik 1900'de açık kaldı (Londra 1863, Paris 1900 metrosu, İstanbul Tünel 1875).
- **3. adım yapıldı (2026-12-11): ileri çağa geçiş.**
  - Sıradaki çağ `CAG_SECIM` sırasından (`sonrakiCag`; şimdilik 1900 → günümüz, 1950 modelleri gelince araya girer).
  - Arcade: nüfus 400 olunca görev kartının altında "🏙️ Günümüz çağına geç" düğmesi çıkar; oyuncu ne zaman isterse basar. Sim: nüfus 1500 ve 10. gün olunca kendiliğinden geçer (`CAG_GECIS`, `world.cagHazir/cagIlerle`).
  - Geçişte kurallar, araçlar, yol, lamba, ışık ve hizmet menüsü hemen yeni çağa geçer (görünümler `version.cag` ile yeniden kurulur, kamera yerinde kalır). Binalar eski çağda kalır (`Building.cag`, kayıtta), her oyun saatinde kalanların onda biri (en az 1) yenilenir ve yeniden "büyür"; büyüyen bina hemen yenilenir. Bir oyun gününde (6 dakika) binaların onda dokuzu yenilenir.
  - Eski çağın kendine özgü yapıları (buhar santrali) çalışmayı sürdürür, yenisi kurulamaz.
- **4a. 1950'ler yapıldı (2026-12-11):** çağ sırası 1900 → 1950 → günümüz (`CAG_SECIM`, yeni şehirde de seçilir). 9 bölge modeli `@1950` (bungalov, balkonlu apartman, pilotili modernist blok, neon tabelalı köşe dükkânı, krom lokanta, dikey neonlu mağaza, testere dişi atölye, su depolu fabrika, küresel tanklı tesis), pastel palet (`PALETTE_1950`). Hizmetler: neon sinema, kanatlı tenteli benzinci, camlı tonozlu Pasaj (avm), yel değirmeni ve bakkal (1900 modeli). Araçlar: yuvarlak otomobil, kamyonet, burunlu kamyon ve otobüs (`fiftiesVehicles`, pastel renkler); görev araçları, yol, lamba günümüzdeki gibi. Geçiş eşikleri çağa göre (`CAG_GECIS.esik`): 1900→1950 Arcade 400 / Sim 1500 kişi ve 10. gün; 1950→günümüz 1200 / 3500 kişi ve 25. gün. Buhar santrali 1950'de de var.
- **Sonraki adımlar:** (4b) gelecek çağı (uzay üssü, robot merkezi, uçan araç); geri dönüş yok (ileri tek yön).

### Aşama 4c: Ulaşım ve ticaret (Aşama 4b'den sonra)
- Tren yolu (yolcu ve yük treni), deniz yolu (yolcu ve yük gemisi), liman, havalimanı, ticari lojistik.
- Harita 64×64'ten 96 veya 128'e büyütülür; büyütmeden önce tablette performans ölçülür.
- Komşu şehirlerle ticaret bu aşamada değerlendirilir.

### Görsel paket (2026-12-11) 🔶 1. adım
Kullanıcı karşılaştırma görsellerinden sonra onayladı. Sıra: yaygın araçlar ve yayalar → görev araçları → hayvanlar → son işlem efektleri → su ve hava (Not 50).
- **1. adım ✅:** günümüzün otomobil, kamyonet, kamyon, tır ve iki otobüsü yuvarlak hatlı (`render/figures.ts` `roundVehicles`: yuvarlatılmış kutu, silindir tekerlek + jant, far/stop). 1900 ve 1950 araçları kendi modellerinde kalır. Yayalar her çağda yuvarlak (kapsül bacak/kol, küre baş, saç).
- Yürüyüş köşe gölgelendiricisinde (`walkMaterial`, `Gait`): bacak kalça, kol omuz çevresinde `sin(zaman × hız + faz)` ile, kollar ters yönde; gövde adımla hafif zıplar. Örnek başına `aWalk` = (faz, yürüyor): bekleyen yaya ve duraklatılmış oyunda uzuvlar düz. Saat `walkClock` oyun hızıyla ilerler (`carView.update(.., walkDt)`).
- `GeoBuilder(true)` parçalara `limb` özniteliği ekler (uzuv kodu, örnek rengi almasın): tişört örnek rengini alır, ten, saç, pantolon almaz (önceden kafa da tişört rengine boyanıyordu). Yuvarlak araçlarda da cam, tekerlek, far ve yük kasası araç rengine boyanmaz (`keepColorMaterial`); 1900/1950 araçları ve görev araçları henüz eski yolda.
- **Grafik ayarı ✅** (kullanıcı isteği, her PC ve tablette çalışsın): 📁 Şehrim panelinde ✨ Otomatik / 🐢 Düşük / 🙂 Orta / 🌟 Yüksek (`GRAFIK_SECIM`, `ui/ayarlar.ts` `loadGrafik/saveGrafik`, cihazda kalır). Düzey 0-2 `gfxFor`: düşük = 1× çözünürlük, gölge yok, yürüyüş yok, yayaların yarısı çizilir; orta = en çok 1,5×, 1024 gölge, yürüyüş; yüksek = cihaz çözünürlüğü, cihazın gölge haritası. Otomatik tablette ortadan, bilgisayarda yüksekten başlar ve takılırsa iner (`AutoQuality`); elle seçimde inmez (`locked`). Görüntü katmanları `gfx` nesnesini okur. Yalnızca görüntü: oyun her ayarda aynı. Sonraki görsel öğeler (bina giydirme, son işlem, su, hava) bu düzeylere bağlanır.
- **Bina giydirme ✅** (karşılaştırma görseliyle onaylandı; gölgelendiricide, üçgen eklemez; `DRESS_FRAG` buildingView): çeşitlilik her düzeyde (kırmızı kiremit çatı binaya göre kiremit/arduvaz/kahve/koyu kırmızı, duvar tonu ±%7); orta ve yüksekte sahte gölgelenme (duvar dibi, saçak altı) ve desen (kiremit sırası, tuğla derzi, sıva kumu; `fwidth` ile uzakta söner). Hizmet binaları ayrı malzemede (`serviceMaterial`): desen var, çeşitlilik yok (tanınır kalsın). `buildingView.dress` her karede `gfx.level`den. Kapsam görünümünde gri boyanan çatılar kırmızı sayılmaz, çeşitlilik karışmaz.
- **2. adım ✅ görev araçları:** itfaiye (merdiven, dolap kapakları), ambulans (kırmızı haç), polis, tamir (turuncu tepe lambası), okul servisi, çöp, mikser (kazan + şerit), posta, kargo yuvarlak (`roundMissionVehicles`); kırmızı-mavi tepe lambası çubuğu (`lightbar`). 1950 şehri de bunları kullanır, 1900 kendi atlı/eski araçlarında.
- **3. adım ✅ hayvanlar:** kedi, köpek, tavuk (artık bacaklı), inek yuvarlak ve yürüyen (`animalModel`, `ANIMAL_GAIT`: axis 'x', çapraz çift bacak, `reach` = bacağın kendi kalça noktası). Duran hayvanda ve düşük grafikte bacaklar düz. Kuş eskisi gibi (kanat çırpar).
- **4. adım ✅ son işlem** (`render/post.ts` `PostFX`): yalnızca yüksek grafikte, ilk gerektiğinde kurulur. GTAO ortam kapatması (saydam yüzeyler ve `userData.noAO` simge balonları katılmaz: `CityAO`), gece güçlenen hafif parıltı (pencereler), renk tonu + kenar kararması. Binalar gizlenirken (🏢) AO kapalı: gizli binanın gölgesi kalmasın. Otomatik grafik takılınca yüksekten ortaya inerek bunu ilk kapatır. Renk tonu ve yumuşak gölge ortada yok (ek tam ekran geçişi ve gölgelendirici yeniden derlemesi gerekir; ileride).
- **5. adım ✅ yumuşak arazi (Not 52)** (`render/smoothTerrain.ts`): orta ve yüksekte arazi kare başına S×S ince hücre (64 haritada 3, 128'de 2; düşükte eski köşeli arazi). Boş doğada yükseklik köşe ızgarasından Catmull-Rom (köşelerden geçer, karenin köşe aralığına kırpılır: sivri tepe, su altına taşma yok); paylaşılan köşeler, yumuşak normal, köşe başına renk (geçişler yumuşar). Şehir öğesi olan kareler (`lockMask`: yol, bölge, bina, ray, patika, süs, zemin, pist, teleferik ucu...) birebir eski düzlemde: ince köşegen karenin köşegeniyle aynı yönde, her şey yine yüzeye tam oturur. Ağaç, dere, hayvan, teleferik direği `surfaceY` ile yumuşak yüzeye oturur. Yalnızca görüntü: oyun kuralları kare başına aynı. Kilitli küme değişince (yol, bölge, hizmet binası) yeniden kurulur; bina büyümesi kümeyi değiştirmediği için yeniden kurmaz.
- **Gölge düzeltmesi ✅** (kullanıcı: gezinirken bozulma): eskiden gölge dokusu tüm haritayı kapsıyordu, yakında bir doku pikseli ~0.1-0.2 kareye düşüyor, gölgeler bulanık ve tırtıklıydı. Artık görülen bölgeye odaklı (`stage.focusShadow`): yarıçap basamaklı, merkez kayarken doku pikseline oturtulur (durağan gölge kıpırdamaz), yalnızca basamak değişince yeniden çizilir. 📁 Şehrim'de ayrı 🌤️ Gölgeler Açık/Kapalı, varsayılan kapalı (kullanıcı isteği).
- **Arazi renk sınırı ✅:** yumuşak arazide köşe rengi çevredeki 4 karenin türünden (kare ortalarına göre ağırlıklı) karışır; kum/kaya/çayır sınırları kare kenarında testere dişi yapmıyor.
- **Tombul ağaçlar ✅ (Not 53):** orta/yüksekte `roundTreeGeometry` (yuvarlak ağaç 3 öbek, çam `puffTier` katları), ağaç malzemesi yumuşak gölgeli; düşükte eski köşeli ağaçlar. Bedel: ağaç başına ~4 kat üçgen; tablet takılırsa otomatik ayar düşüğe iner.
- **Su ✅ (Not 50 ilk yarısı):** `render/water.ts` `waterMaterial` + `depthTexture` (bayt doku, yumuşak arazide ince ızgaradan, `unpackAlignment = 1`). Derinlik rengi her düzeyde; köpük ve parıltı `uFx` (orta/yüksek), parıltı gece yok (`uSun`). Dalga artık köşe gölgelendiricisinde: 128 haritada her karede ~16 bin köşelik işlemci döngüsü kalktı.
- **Ev tipleri 1. adım ✅ (Not 51):** `TIPLER` (`konut-<seviye>~<n>`, n 1-3; 0 ana model), `TIP_SAYISI` 4, `tipKey` = `hash2(i, j, 51)`; tanımsız tip ana modele düşer. Beşik çatı `gable()`. Yalnızca günümüz çağı olan şehirde yüklenir. 3. adım ✅: dükkân ve fabrika tipleri (`ticaret-<sv>~<n>`, `sanayi-<sv>~<n>`; günümüz 3'er, 1900 ve 1950 birer tip: `ticaret-1@1900~1` gibi). Galeri betiği düz arazide 3 yol + 6 sıra kurar.
- **Ev tipleri 2. adım ✅:** kırsal (`kirsal-<bölge>~n`, her çağda yüklenir), `konut-<sv>@1900~n`, `konut-<sv>@1950~n` (kendi çağında yüklenir). Eksik tip ana modele düşer (1900/1950 2. ve 3. seviyede ana model daha sık).
- **Hava ✅ (Not 50 ikinci yarısı):** `sim/hava.ts` + `data/hava.ts` (yalnızca görüntü), `render/weatherView.ts` (yağmur/kar `aDrop` örnek özniteliği, `uShift` ile eğik bakışta ekranı doldurur; gökkuşağı yarım halka), `daylight.withWeather/weatherIcon`, arazide bulut gölgesi (`withPaint` uCloud). Tercih `loadHava/saveHava`, `HAVA_METIN`. Deneme için `?hava=yagmur|kar|bulutlu|gokkusagi`. Kullanıcı yakında büyük/yoğun buldu: damla boyu, düşüş yüksekliği ve hız `uScale` = viewH/16 ile ölçeklenir (ekranda hep aynı), yağmur ince ve kar tanesinin %55'i kadar sık. Ayar üç seçenekli: Açık / Hafif (yağış ~%35, kararma yarı) / Hep güneşli.
- Sonraki: dükkân ve fabrika tipleri; mevsim görüntüsü (Not 54: kışın kar örtüsü, sonbahar ağaçları) gelince mevsim belirteci.

### Değerler (Not 56) ✅
Ceza yok, kutlama var. Her özellik hafif olmalı (saatlik denetim, ek görüntü yok).
- 🌳 **Doğa puanı** refah parçası (en çok 10; diğerleri yeniden dağıtıldı, toplam 100): 0.5 × yeşil ev payı (2 kare içinde ağaç, park, ağaç/çiçek/çalı süsü; toplam tablosuyla) + 0.25 × arabasız yolculuk (yürüme + bisiklet + raylı, %30'da tam) + 0.25 × temiz elektrik (santral kirli). `sim/refah.ts dogaOrani`, `DOGA`.
- ☀️ **Kurak yaz**: yazların yarısı (tohumdan yıl başına) saat 9'dan sonra kurak; o gün yağmur yağmaz, su üretimi ×0.8. Haber balonu. `world.kurak/kurakYil`, `data/su.ts`.
- 🚿 **Su tasarrufu kampanyası**: 💧 göstergesine dokun → kart (üretim, tüketim, kuraklık, düğme). 12 saat tüketim −%20, sonra 12 saat bekleme. Kayıtta `su`. `world.suKampanya()`.
- 🏅 **Rozet albümü**: Yeşil Filiz, Yeşil Şehir, Su Dostu, Pedallı Şehir, Temiz Enerji (`data/rozetler.ts`, `sim/rozetler.ts`). Saatte bir denetlenir, kalıcı (kayıtta `rozet`), haber + sevinç sesi. Refah kartındaki 🏅 düğmesi albümü açar (şehir adıyla).
- 2. adım: ♻️ `geridonusum` (kapsamsız; 14 kare içindeki evler doğa puanının geri payına: ağırlıklar yeşil 0.4, ulaşım 0.2, temiz 0.2, geri 0.2; 1900/1950 adı Eskici), 🐾 `barinak` (küçük mutluluk kapsamı) + olay `yavru` (hayvan ambulansı = ambulans aracı, yeni model yok; ekip seçiminde 🐾 Veteriner), `world.hayvanDostu` (kayıtta `hayvan`), rozetler `geriDonusum` (%70 ev), `hayvanDostu` (3 yavru).
- 3. adım: 🤝 komşu olayları (`OlayTanimi.komsu`: ekip yok, `events.help` çözer, dokunulmazsa sessizce geçer; `world.iyiKomsu`), ♿ `erisimOrani` (`ERISIM` bank 3, gölge 2, geçit 4 kare; `Refah.erisim`, kartta satır; ortak `yakinlik` toplam tablosu), 💦 olay `sizinti` (`SU.sizinti`), 🏞️ `baraj` + 🌧️ `yagmurdeposu` (`HizmetTanimi.birikinti`, `world.baraj/barajCarpan`, Not 57).
- 4. adım: 🧹 gönüllü günü (`OlayTanimi.gonullu`: komşu olayı gibi ama parkta `parkTemizlik`, kütüphanede `kitapGunu`; `world.gonullu`, kayıtta `gonullu`), 📚 `kutuphane` (eğitim 8 + mutluluk 6, 100 nüfusta açılır), 🗳️ mahalle oylaması (`sim/vatandas.ts`, `data/vatandas.ts`: 80 nüfustan sonra saat 10'da, 3 seçenek; her ev yakınında olmayana ve biraz zevkine göre oy verir, oylar 8 saatte yavaş yavaş gelir, çocuğun bir oyu var; kazanan 3 gün içinde kurulursa teşekkür; `world.oylama/sonrakiOylama/oylamaYapildi`, kayıtta `oylama`; HUD 🗳️ → `.ocard`), 🧾 "Vergim nereye gidiyor?" (bütçe kartında; `vergiNereye`, `kalemOf`, 8 kalem, en büyüğü cümleyle), 🚦 rozet Kurallara Uyan Şehir (4 yaya geçidi, 2 ışıklı kavşak, trafik ≥ 0.75; `trafikKurallari`). Rozetler 12 (+ Gönüllü, Mahallenin Sesi).
- Ek düzeltme: simge atlası olay tanımlarından üretilir (komşu olaylarının simgeleri atlasta yoktu, ilk simge görünüyordu).
- Kalan fikir ("Sonra"): yaban hayatı (korunan ormanda sincap, geyik), rozetin şehre özel süs açması.

### Boş kalan bölgeye geri bildirim (Not 59) ✅
Kural aynı (yol 3 kare, talep artı), yalnızca başarısızlık artık sessiz değil. Arcade'de talep yapay olarak artıda tutulmaz.
- Sürüklerken: yola uzak bölge kareleri kırmızımsı (`cityView.setPreview` `uzak`), etiket "🛣️ Kırmızı kareler yola uzak". Yine boyanabilir.
- Bırakınca: yol uzaksa (iki yardımda da) ya da talep yoksa (yalnızca Arcade) tek cümle neden, talepte ilgili çubuk 3 sn yanıp söner (`hud.flashDemand`). Aynı neden 90 sn susar (`BOS_BOLGE.susSn`). `world.talepEngel(zone)`, `world.bosNeden(i, j)`.
- Simge: 6 oyun saatidir boş ve nedenli karede soluk, küçük, nabızsız simge (🛣️ 💼 🚗 🪙 🏠), 4×4 hücrede bir, hücrede başka simge yoksa (`sim/bosBolge.ts bosSimgeler`, `world.zoneTick` kayda girmez, `IconSpot.soluk`).
- Sorun görevi `talep` (yalnızca Arcade): ev talebi 3 saattir eksi, neden iş yok, yola erişen 6+ boş ev karesi → "Dükkân boya, iş olsun", 👉 ticaret aracı, talep 10 sn artıda kalınca biter (`world.evTalepEksi`).
- Veriler `data/bosBolge.ts`.

### Başlangıç, ayarlar ve kayıt (Not 49 + 60) ✅
Kullanıcı 2026-12-13'te kabul etti. Sıra:
1. **Kayıt güvenliği (Not 49) ✅ 2026-12-13:**
   - Şehrim'de "Şehrini dosya olarak sakla": 💾 Dosyaya kaydet (indirme; iPad'de Dosyalar'a kaydet sorar), 📂 Dosyadan aç (kaydedilmemiş değişiklik varsa önce sorar). Biçim `{ oyun: 'minik-sehir', dosya: 1, ad, kayit }` (`ui/dosya.ts` `dosyaYap/dosyaOku/dosyaAdi`); K tuşunun ham kaydı da açılır. Bozuk, başka oyunun ve yeni sürümün dosyası nedeniyle reddedilir. Açılan şehir hemen otomatik kayda yazılır.
   - Açılışta `navigator.storage.persist()` istenir; Şehrim'de durum satırı (`korumaIste`): 🔒 korunuyor / 📲 iPad-iPhone Safari sekmesinde "Ana Ekrana Ekle" yönlendirmesi / 💡 arada bir dosyaya kaydet.
   - Ana ekrana eklenebilir uygulama: `public/manifest.webmanifest` (göreli yollar, Pages alt klasöründe çalışır), simgeler `public/simge/` (kodla çizildi), iOS meta etiketleri. Ana ekrandan açılan site Safari'nin 7 gün silme kuralından muaftır.
   - Bilerek yapılmayanlar: IndexedDB'ye taşıma (Safari'nin silme kuralı IndexedDB'yi de kapsar, yalnızca kota kazancı var; kayıtlar ~265 KB, 5 MB'ye uzak); çevrimdışı çalışma (service worker): geliştirme sürerken eski sürümün önbellekte takılı kalma riski, yayın öncesine (Not 48).
2. **Başlangıç ekranı ✅ 2026-12-14** (iki taslaktan kullanıcı A'yı seçti: şehir arkada, ortada kart; B büyük resimli kartlardı):
   - `ui/baslangic.ts` (`Baslangic`, `DevamBilgi`), metinler `T.baslangic`. Büyük yeşil ▶ Devam et (otomatik kaydın küçük resmi, şehir adı, nüfus, gün); kayıt yoksa ▶ Başla ("Yeni bir şehir seni bekliyor"). Altta 🏙️ Yeni şehir, 📂 Şehirlerim, ⚙️ Ayarlar: şimdilik Şehrim panelini ilgili bölümüne kaydırarak açar (`menu.open('yeni' | 'kayit' | 'ayar')`, `data-bolum`); 3. adımda Ayarlar ayrı panel olur.
   - Açıkken şehir arkada durur (zaman akmaz, `setSpeed(0)`), HUD gizlenir (`#hud.bas-acik`), boşluk tuşu hızı değiştirmez. Panel kapatılırsa başlangıç ekranı yerinde kalır; şehir açılınca, yeni harita kurulunca ya da dosyadan yüklenince kapanır (`baslangicKapat`).
   - Geliştirme adresleri (`?demo`, `?harita`, `?atolye`) doğrudan oyuna girer; `?baslangic` zorla gösterir. Eski ekran görüntüsü betikleri etkilenmez.
   - Not: otomatik kayıt oyun zamanıyla 30 sn'de bir (kare süresi en çok 0.1 sn sayılır); çok yavaş çizen ortamda ilk resim gecikebilir, o zaman kartta 🏗️ çıkar.
3. **Ayarlar ayrı panel ✅ 2026-12-14:** sağ şeritte 📁'nin altında ⚙️ (`hud` eylem `openAyar`), başlangıç ekranındaki ⚙️ Ayarlar da onu açar. Aynı panel iki görünüm (`menu.gorunum`: 'sehir' | 'ayar', `menu.open('ayar')`): ⚙️ Ayarlar = Yardım, Grafik, Gölgeler, Hava olayları, Sesler (🔊 Sesleri ayarla → ses paneli, `SoundPanel.open`); 📁 Şehrim = kayıtlı şehirler, dosya, yeni şehir. 🔊 düğmesi sağ şeritte yerinde kaldı (sık kullanılan, tek dokunuşla).
4. **Deneme şehri ebeveyn sorusunun arkasında ✅ 2026-12-15:** ⚙️ Ayarlar'ın sonunda 👪 Ebeveyn bölümü. 🧪 Deneme şehrini göster → "Bu bölüm büyükler için. 13 × 6 kaç eder?" (12-19 × 3-8, cevap yazılır, yanlışta yeni soru; `ebeveynSorusu`). Doğruysa tercih cihazda kalır ('minik-sehir:gelistirici') ve 🧪 kartı Şehrim > Yeni şehir'de çıkar; aynı yerden gizlenir. Varsayılan gizli. Geliştirme adresi `?demo` çalışmaya devam eder.
5. **İlk oturum öğreticisi ✅ 2026-12-15:** 🦉 rehber, altta ortada balon, 6 kısa adım (`data/ogretici.ts` `OGRETICI`, `ui/ogretici.ts` `Ogretici`):
   - gez (haritayı sürükle, el animasyonu) → yakın (yakınlaştır, + düğmesi parlar) → görev (görev kartı parlar, 👉 ya da Ulaşım > Yol) → yol (4 kare yol yap) → ev (Bölgeler parlar, 4 kare Ev boya) → talep (üstteki çubuklar, Tamam).
   - Adım yazıyla değil gerçek eylemle ilerler (`adimBitti`: kamera kayması, yükseklik oranı, araç, yol sayısı, konut sayısı; eşikler `OGRETICI_ESIK`); her adımda Geç. Adım değişiminde 0.6 sn bekleme ve 'cozuldu' sesi; metin seslendirilir (yapım kanalı, 🔈 tekrar).
   - Fare ve dokunmatik için ayrı metin (dokun/sürükle). Bitince ya da geçilince cihazda kalır ('minik-sehir:ogretici'='bitti').
   - Yalnızca boş şehirde (yol yok), özel harita (atölye) dışında, demo dışında kendiliğinden başlar; ⚙️ Ayarlar > Yardım altında 🎓 Öğreticiyi yeniden oyna (`ogreticiDene(true)`).

### Ortam sesi (Not 67) ✅ 1. adım
- Kamera baktığı yerin özetini yarım saniyede bir çıkarır (`audio/ortam.ts` `ortamOlc`): su payı, karadaki orman/park payı, en yakın yer üstü tren, görülen vapur iskelesi, rüzgâr (uzaklık + kaya/kar). Büyük haritada da en fazla ~24×24 örnek.
- Sürekli katmanlar: trafik uğultusu, deniz dalgası (yavaş kabarıp çekilir), rüzgâr (perdesi dalgalanır), yaprak hışırtısı. `ortamKarisim`: en baskın 3 katman tam, gerisi %25 (`ORTAM`). Geçişler 1-2 saniyelik yumuşak.
- Ara sıra: kıyıda kuş yerine martı, yeşil çoksa kuş daha sık, iskele görünürse 25-60 sn'de bir vapur düdüğü, tren yakınsa ray takırtısı ve ara sıra düdük. Uzaktan tren duyulmaz.
- Hepsi kodla üretilir (dosya yok), 🐦 Şehir sesleri kanalında. Sonraki adım (istenirse): gerçek kayıtlar (Freesound CC0), mevsim (kışın kuş yok), yağmur sesi.

### Aşama 5: Cilalama
- Menüdeki 🧪 Deneme şehri kaldırılır (ya da ebeveyn/geliştirici ayarına taşınır)
- Mevsimler ve **mevsim olayları** (kar, bayram, hasat şenliği): ayarlardan açılıp kapatılabilir (isteğe bağlı), sesler ve müzik
- Sesli yönlendirme, öğretici ilk oturum (✅ öğretici 2026-12-15)
- Çocuklarla oyun testi ve denge ayarları, performans iyileştirme

---

### Yaşayan şehir paketi (2026-12-15, plan; beyin fırtınası 1-2-3)
Kullanıcı kararı: hepsi yapılacak, performansı bozmadan, planlı ve aşamalı. Seslendirme metinleri biriktirilir, toplu Excel ile kaydettirilir (kadın/erkek karma, duruma göre).

**Performans maliyeti (ön değerlendirme):**
- Çoğu iş simülasyon verisi ve arayüz (HTML kart): kare hızına etkisi yok denecek kadar az. Takvim denetimi saatte bir, günlük günde bir çalışır.
- Görüntü getiren tek kısımlar: süs ışıkları, havai fişek, kardan adam, gökkuşağı, takip modunun kamerası. Kural: her biri tek InstancedMesh ya da tek parçacık sistemi (1-2 çizim çağrısı), yalnızca etkinlik sürerken sahnede, `gfx.level` düşükte sade ya da kapalı, görüş elemesine uyar. Bütçe: etkinlik başına ≤ 2 çizim çağrısı, ≤ 20 bin üçgen.
- İsimli komşular yeni yaya modeli istemez: mevcut yayalardan biri renkle/şapkayla işaretlenir (ek üçgen ~0).
- Fotoğraf albümü: tuvalden küçük JPEG (ör. 480×300, ~40 KB). Kayıt dosyasına değil, ayrı localStorage anahtarına; en çok 12 foto (~0.5 MB, localStorage sınırı ~5 MB). Fotoğraf çekmek tek bir karelik iş.
- Bekçi: `tests/perf.test.ts` ve `ucgen-butcesi` yeni öğeleri de kapsayacak.

**Oyunun boyutu (ölçüm 2026-12-15):**
- Yayın paketi `dist` 36 MB; bunun 35 MB'ı 824 ses kaydı (ort. 40 KB, mp3 128 kbps mono). Kod (JS) 1.3 MB.
- Ses dosyaları açılışta indirilmez: `import.meta.glob(..., '?url')` yalnızca adresleri koyar, kayıt ilk çalındığında indirilir. Açılış süresi kayıt sayısıyla büyümez.
- Paket için tahmini yeni metin: 300-400 satır → +12-16 MB (bugünkü kalitede), toplam ~50 MB. GitHub Pages sınırı 1 GB, sorun değil.
- Öneri (ayrı adım): konuşma için 48 kbps mono yeterli; mevcut kayıtlar `ffmpeg` ile dönüştürülürse 35 MB → ~13 MB, yeni paketle toplam ~20 MB. Gözle (kulakla) karşılaştırıp kullanıcı onaylarsa.
- Depo (`.git`) 104 MB; her zip yüklemesi geçmişte kalır. Zipler hep kaldırılıyor ama geçmişten silinmiyor. Sorun değil; 1 GB'a yaklaşırsa geçmiş temizliği düşünülür.

**Takvim notu:** bir oyun günü bir ay (6 dk), bir yıl 72 dk. Takvim olayları oyun takvimine bağlanır (gerçek takvime değil): her çocuk oynadığı sürece görür. Ör. "23 Nisan" = Nisan gününün bir bölümü.

**Aşamalar (sırayla, her biri ayrı main birleştirmesi):**
1. **A. Takvim altyapısı + yılbaşı (Not 85) + 23 Nisan.** ✅ (2026-12-15: `data/takvim.ts`, `world.takvimOlay/armaganVar/takvimSaatlik`, `render/takvimView.ts`, HUD `.yilpop`, `tests/takvim-olay.test.ts`; yılın özeti C'ye kaldı) `data/takvim.ts` (ay, saat aralığı, süs, haber, ses); `world.takvimOlay`; yılbaşı süs ışıkları ve yumuşak havai fişek, yılın özeti kartı; 23 Nisan: bayraklar, çocuk korosu sesi, "bugün şehri çocuklar yönetiyor" (çocuğun seçtiği bir hizmet bedava ya da bir dilek kabul). Sonra 29 Ekim, ilk kar, karne günü veri satırı olarak eklenir.
2. **B. İsimli komşular.** ✅ (2026-12-15: `data/komsular.ts` `KOMSULAR/KOMSU_AYAR/KOMSULAR_METIN`, `sim/komsular.ts` `komsuSaat/komsuKartlari/komsuKayit/komsuYukle`, `world.komsular/komsuSaatlik/komsuYeri/susSay`, kayıtta `komsular`; haber balonu `Haber.kim/soz`, okuma türü 🏘️ Komşular (varsayılan açık); albümde Komşularım bölümü, refah kartında düğme; zaten karşılanmış rica sorulmaz, hatırası verilir. Yaya işaretleme sonraya.) `data/komsular.ts`: 5 sabit karakter (ör. fırıncı, öğretmen, çiftçi, itfaiyeci, emekli dede/nine); her birinin evi/işi bir binaya bağlanır, istekleri şehir düzeyine göre aşamalı (liste, rastgele değil tohumlu). Teşekkür ve hatıra. Oylama ve komşu olaylarıyla ortak dil. Ses: kişi başına sabit ses (kadın/erkek), cümleler kalıp; isim cümlenin başında sabit kayıt.
3. **C. Şehir Günlüğü.** ✅ (2026-12-15: `data/gunluk.ts` `GUNLUK/GUNLUK_METIN`, `sim/gunluk.ts` `yeniGunluk/gunlugeYaz/gunlukSaat/gunlukYukle`, `world.gunluk/gunlukSaatlik/yilAni`, `events.gunluk`, kayıtta `gunluk`; kart saate dokununca ve başlangıç ekranından dönünce açılır, yeni ayda saatte 📰; geçen ay = önceki oyun günü; yılın özeti Ocak boyunca. Oturum hedefleri sonraya.) Açılışta (ve istenince 📰) kısa kart: dün ne oldu (sim kaydından 2-3 olay), bugün özel (takvim), komşudan 1-2 rica. Kaçırınca kayıp yok, seri yok. Oturum hedefleri burada.
4. **D. Takip modu.** ✅ (2026-12-15: `data/takip.ts` `TAKIP/TAKIP_AYAR/TAKIP_METIN`, `Car.amac`/`Walker.amac` doğdukları yerde (yalnızca anlatım), `sim/takip.ts` `amacOf/takipKart/ilerlemeOf/aracKonum/yayaKonum/enYakinAday`, `camera.panSay`; main `takipAday/takipBasla/takipKare` (Gez’de dokunuşa 28 piksel içindeki araç ya da yaya; kaydırınca, başka araç seçince ya da ✖ ile biter; varınca kart beş saniye kalır), HUD `.tkcard` + `.tkisaret`. Su takibi yok: su borusu simülasyonda araç değil.) Bir araca/yayaya/zincir ürününe dokun → kamera izler, altta adım adım anlatım (tarla → fırın → market; su; çöp). Yalnızca kamera ve arayüz.
5. **E. Neden-sonuç ve kumbara.** ✅ (2026-12-16: `data/neden.ts` `NEDEN_TEMEL/NEDEN_AYAR/NEDEN_METIN/KUMBARA_METIN`, `sim/neden.ts` `nedenAt/yeterliYaricap` (saf; halka yarıçapı kapsam eğrisinden: temel hizmet halkanın içine kurulursa eşiği geçer), `render/nedenView.ts` (zemine yatık turuncu ok + kesikli yeşil halka, derinlik testi yok, dokuz saniye, uzakta kalın), `sim/kumbara.ts`; bütçe kartında iki kavanoz (SVG, sayısız), açılınca durum cümlesi okunur. Simgeye ya da dertli binaya dokunuş takipten önce gelir. Su, elektrik, ham madde şehir geneli: ok yok, açıklama yeter.) Mutsuz binada okla nedenini göster (ihtiyaç açıklamasının görsel hâli, tek çizgi katmanı); bütçede gelir/gider kavanozu (HTML/SVG, 3B değil).
6. **F. Fotoğraf albümü + çağ karşılaştırma.** 📷 çek, albüme koy, önce/sonra; çağ kaydırıcısı. Plan: `docs/plan-foto.md` (A-D onaylı, üç adım da yapıldı; kaydırıcı yerine önce/sonra fotoğrafı).
7. **G. Küçük hikâyeler ve mevsim izleri.** Kayıp kedi, pazar kurulması, gökkuşağı, düğün konvoyu (olay sistemi); kışın kardan adam, sonbaharda yaprak gönüllüleri, havuzun kapanması (var). Plan: `docs/plan-hikaye.md` (2026-12-25, onaylı; üç adım da yapıldı).
8. **H. Ebeveyn özeti.** 👪 bölümünde "bu hafta neleri denedi" (yerel, dışarı gönderilmez). Plan: `docs/plan-ebeveyn.md` (onaylı; iki adım da yapıldı ✅).

**İlkeler:** seri/kaçırma baskısı yok; quiz yok; her yeni öğe demo şehre ve testlere girer; metinler `src/data/` altında, konuşma listesine modül olarak eklenir.

**Seslendirme yöntemi:** her aşamanın metinleri `--toplu <etiket>` tablosunda birikir. Tabloya **Ses** sütunu eklenecek (Kadın/Erkek/Çocuk; komşularda kişinin sesi). Kayıt sistemi metin izine göre çalıştığı için ses seçimi koda dokunmaz; aynı cümle iki farklı sesle gerekirse metin ayrıştırılır.

## 8. Riskler ve önlemler

| Risk | Etki | Önlem |
|---|---|---|
| Tablette düşük performans | Yüksek | Performans bütçesi, en baştan tablet testi, otomatik kalite ayarı |
| Kapsamın büyümesi | Yüksek | Aşama sırasına sadık kalmak. Yeni fikirler "Sonra" listesine yazılır |
| 3D model tutarsızlığı (farklı paketler) | Orta | Mümkün olduğunca tek bir paket ailesi (Kenney) ve ortak renk paleti |
| Trafik simülasyonunun yavaşlaması | Orta | Rota önbelleği, araç sayısı sınırı, gerekirse Web Worker |
| Oyun dengesinin sıkıcı veya zor olması | Orta | Sayısal değerlerin tek dosyada tutulması ve gerçek çocuklarla test |
| Bulut oturumunda kaybolan iş | Yüksek | Her çalışma oturumu sonunda GitHub'a gönderme (push) |

---

## 9. Çalışma düzeni (bulut ve çoklu cihaz)

- Kodun tek doğru kaynağı **GitHub deposudur**. Bulut oturumları geçicidir. Gönderilmeyen iş kaybolur.
- Her yeni oturum depoyu çekerek başlar. `CLAUDE.md` ve bu belge bağlamı taşır.
- Küçük ve test edilmiş adımlar doğrudan `main` dalına gönderilir (Pages yalnızca oradan yayın yapar). Deneysel veya büyük işler ayrı bir dalda yapılır.
- Oyun her cihazdan GitHub Pages bağlantısıyla denenir.

---

## 10. Çocuk güvenliği ve gizlilik

- Hesap, sohbet, reklam ve uygulama içi satın alma yok.
- Kişisel veri toplanmaz. Kayıtlar yalnızca cihazdadır.
- İnternet bağlantısı yalnızca oyunun yüklenmesi için gerekir.

---

## 11. Sonra (fikir deposu)
Şimdilik yapılmayacak ama kaybolmasın diye not edilen fikirler:
- **Cuma planı (kullanıcı kararı, 2026-12-16), sırayla:**
  1. Bina duvar renk paleti (Not 105 ilk adım; gölgelendiricide, ek yük yok).
  2. Rozetler ve mahalle puanı (Not 96 sayılı rozetler, Not 104 tasarım puanı; Not 112 adlandırılmış plan alanlarıyla birlikte düşün).
  3. Su paketi (Not 108 + 110): yağmur deposu sayısı yağmurda dolmayı hızlandırır (depo başına küçük ek, üst sınırlı; baraj daha çok); su kartında “suyu ne azaltıyor” satırları (sızıntı, kuraklık, baraj doluluğu, tüketim artışı); kuraklıkta danışman önerisi (depo kur, kampanya başlat, sızıntıyı tamir et). Kampanya boşalmayı, depo dolmayı etkiler: iki ayrı araç. Orman (Not 117): kara karelerinin ağaçlı payı eşiğin altındaysa (ör. %5) danışman “Şehrine orman dik” der, Götür orman fırçasını seçer ve kent dışı / dağ eteği / dere kenarı yer gösterir; gerçek faydalar: orman payı baraj dolmasına küçük katkı ve kurak yazda boşalmayı yavaşlatma, fabrika yakınında mutluluk +, ormanda kuş/hayvan, doğa ve turizm puanı; akademi dersi “Orman ne işe yarar?”, rozet Orman Dostu.
  4. Yol ve kavşak sistemi planı (Not 90 + 107 + 111): tek yönlü yol kuralı (rampa için şart); katlı kavşakta üstten yalnızca düz geçiş, dönüş yandaki bağlantı rampalarından; elmas, yarım yonca, yonca hazır parçaları; akademi dersi “kavşak türleri” (Not 94). Önce plan ve taslak görseller, kullanıcı onayıyla kod. Eski kayıtlardaki tek kare katlı kavşaklar çalışmaya devam eder. Yokuş (Not 118): yokuş yukarı hız düşer (kamyon/otobüs daha çok), rota maliyeti eğimi bilir (tünel ve düz yol avantajı), trafik haritasında dik yokuş, danışman “tünel düşün”.
  5. Köy ve tarım paketi (Not 114): tarla, çiftlik, bahçe yalnızca kırsal bölgeye ya da ona komşu karelere (eski kayıtta kentteki tarım çalışır, verimi yarıya iner, öğüt taşımayı önerir); köy kapasitesi (köyün ürettiği / kentin istediği), yetmezse “köyünü büyüt”, köy yoksa uygun yeri göster; köyde ambar (ürün toplanır, kente tek kamyon); traktör (gündüz tarlada), biçerdöver (Temmuz-Ağustos hasat, buğday artar); akademi dersi “Tarladan sofraya”. Sıra: kural ve öğüt, ambar, araçlar. Kırsal hizmet binaları (Not 116): çevresi çoğunlukla kırsal olan itfaiye, polis, belediye kırsal modele geçer (`@kirsal` eki; tek katlı, beşik çatı, ahşap/taş, bahçe çiti; itfaiye küçük garaj + çan kulesi, köy karakolu, belediye yerine muhtarlık); kapsam ve kural aynı, yalnızca görüntü ve ad (`KIRSAL_HIZMET`). Kırsalda patika yol sayılır (kullanıcı isteği): çevresi kırsal olan hizmet binası (araç çıkaranlar dahil, `ARAC_ISTER`) ana ağa bağlı patikayla bağlı sayılır; araçlar o patikada toprak yol gibi yavaş gider. Kentte kural aynı kalır (Not 72: araç çıkaran hizmet yol ister).
  6. Gemini raporu düzeltmeleri (Not 119): menü başlığı sabit (✕ hep görünür), Esc üst bar kartlarını da kapatır, danışman öteki kartlarla tekli açılır, başlangıç ekranında ses paneli görünür; denenecekler: tarih tek satır, harita değişince çekmece kapanır, uzun yokuş yolda gri kare. Öneriler: yüzen +/− para bildirimi, serbest modda su/elektrik ∞ açıklaması, bina bilgi kartı.
  7. Köprü türleri (Not 125): Yol aracında köprü seçici (Kendiliğinden, Düz beton, Kemerli taş, Fenerli/Galata, Açılır kapanır, Asma, Kafes çelik), `data/kopruler.ts` `KOPRU_TUR`, kare başına `world.kopruTur` (kayıt sürümü + dönüştürücü, eskiler Kendiliğinden), uymayan seçimde neden balonu, tür başına fiyat; açılır köprü belli saatte ya da gemi gelince kalkar (araçlar bekler, gemi/vapur geçer; alçak köprü gemi yolunu kesiyor mu bakılacak). Önce 7 türün taslak görseli, kullanıcı onayıyla kod. Asma köprü ışıkları (Not 123) bu paketle birlikte düşünülebilir.
- Spor ve sağlık (Not 84 sonrası, kullanıcı "şu an kalsın" dedi): spor tesisinin çevresinde 🤒 Hasta komşu olayı daha seyrek çıksın ("spor yapan mahallede daha az hasta"). Sağlık kapsamı vermez, hastanenin yerini almaz.
- Otobüs/tramvay hatları
- **Akademiler (Not 94, 2026-12-16):** alan başına kısa sesli dersler + gerçek şehirde “dene” görevi; ders bitince gelişmiş öğeler açılır (trafik: tek yön, katılım rampası, alt geçit, karmaşık kavşak, akıllı sinyal; su: yer altı boru ağı, yağmur suyu, kanalizasyon, pompa, arıtma, baraj). Gelişmiş sistemler Sim yardımında, isteğe bağlı, ölçülebilir fayda verir; Arcade sade kalır; açık öğeler eski kayıtlarda kapanmaz. Sıra ve ayrıntı SORULAR 94.
- **Kamuya yayın (2026-12-16, kullanıcı: zamanı gelince konuşulacak):** statik site olduğu için ücretsiz barındırma yeter. Öneri: Cloudflare Pages (trafik sınırsız) + kendi alan adı, keşif için itch.io sayfası; Vercel Hobby yalnızca ticari olmayan kullanım. Öncesinde: ses kayıtlarının (Gemini) yayın izni, veri toplanmadığını söyleyen gizlilik notu (KVKK/COPPA; analitik ve reklam yok), atıflar, deneme şehrinin menüden kaldırılması, deponun açık mı gizli mi kalacağı (gizliyse yalnızca `dist` yüklenir).
- Şehrin fotoğrafını çekip kaydetme
- Komşu şehirlerle ticaret
- Ebeveyn paneli (süre sınırı)
- Kaydı dosyaya indirme ve dosyadan yükleme (cihazlar arası taşıma)
- Yaban hayatı: korunan ormanda sincap, geyik, kuş (Not 56)
- Rozet kazanınca şehre özel süs açılsın (Not 56)
- Kargo rotası çizme: çocuk depodan çıkan kamyonetin hangi mahalleye önce gideceğini çizer/seçer (Not 37)
- Fabrika malı dükkâna kargoyla gitsin: Not 8 ham madde zincirindeki "mal" kamyonla taşınır, depo kapasitesi zinciri de sınırlar (Not 37)
- Geç teslimatın etkisi: paket uzun beklerse binada küçük üzgün yüz ve az mutluluk kaybı, zamanında gelirse teşekkür haberi (Not 37)
- Postane yönetimi: mektup ve kartpostal, çocuk kendi şehrine kart yollar (Not 37)

---
- Çapraz köprü (2026-12-15, kullanıcı: şimdilik gerek yok): su üzerinde iki kıyı arası düz çapraz köprü yalnızca görüntüde (sim ızgarada kalır, arabalar düz çizgide; vapur hattı `hatYap` gibi). Her yerde 45° yol önerilmedi (çok büyük değişiklik).
- **Godot sürümü (2026-12-15, kullanıcı kararı: bu proje bitince başlanacak).** Tablet ve PC'de daha akıcı ve gerçekçi grafik için ayrı bir kardeş proje. Motor: Godot (ücretsiz, açık kaynak, C#; bulut ortamında ekransız derleme, test ve ekran görüntüsü alınabildiği için Unity'ye tercih edildi). Plan: (1) önce küçük deneme (arazi + yol + birkaç bina), iPad'de FPS ölçümü; (2) `src/sim` C#'a birebir taşınır (Three'ye bağlı değil), testler de taşınır ve aynı tohumla iki sürümün aynı sonucu verdiği denetlenir; (3) görüntü, arayüz ve girdi yeniden yazılır, modeller Blender ya da hazır varlıklarla; (4) metinler, tasarım belgeleri ve ses kayıtları aynen kullanılır. iPad dağıtımı için Mac, Xcode ve Apple geliştirici hesabı gerekir. Web sürümü sürer; iki sürüm aynı simülasyon mantığını paylaşır. Süre: aylar.

## 12. Karar günlüğü
| Tarih | Karar | Gerekçe |
|---|---|---|
| 2027-01-01 | Şehri saklamanın asıl yolu dosya: oyun bunu öğretir, kayıt biçimi sıkıştırılmaz (SORULAR 326) | Kullanıcı kararı. Tarayıcı deposu sınırlı ve silinebilir; dosya sayısı sınırsız ve başka cihazda açılır. Bedeli: küçük çocuk dosyayı bulurken büyüğüne ihtiyaç duyar |
| 2027-01-01 | Performansta asıl ölçüt kare hızı; 300/150 çizim çağrısı hedefi yol göstericiye döndü (SORULAR 325) | Hedef oyun küçükken konmuştu. iPhone ~470 çağrıda 43-60 kare/sn veriyor; zayıf cihaz ölçülünce sayı yeniden konur |
| 2026-12-31 | Arsa kartı hangi alıcının daha iyi olduğunu söylemez; bugünkü ve aylık tutarı yan yana gösterir | 24 aylık hesaba göre seçen şehir uzun vadede öne geçmedi; oyun tutmayacak bir söz vermesin, kararı oyuncu versin |
| 2026-12-31 | Sokak lambası ışığı: orta ve yüksek grafikte ışık haritası, düşük grafikte yumuşak kenarlı iz | Keskin kenarlı daire çıkartma gibi duruyordu; iz tamamen kalkınca sokak yavan kaldı. Harita lamba sayısından bağımsız yük getirir |
| 2026-12-30 | Park, oyun alanı ve çeşme ayrıntılı; su akar, çocuklar oynar (SORULAR 310) | Kullanıcı kararı: köy modelleriyle aynı yöntem, uzaktan sade model |
| 2026-12-30 | Cami, çiftlik, tarla ve traktör ayrıntılı; uzaktan sade model (SORULAR 308) | Kullanıcı kararı: güzel görünsün ama telefonu yormasın. Ayrıntı yalnızca yaklaşınca çizilir |
| 2026-12-30 | Fabrika evlere yakınsa gürültü ve kirli hava, en çok −3 ve −3 refah (SORULAR 307) | Kullanıcı kararı: yumuşak ayar. Mahalle "Sessiz" ölçütü aynı hatayı zaten saydığı için sert ceza seçilmedi |
| 2026-12-30 | Karne yarışı dosyayla, çevrimdışı (SORULAR 305) | Hesap, sunucu ve kişisel bilgi gerekmesin; arkadaş arası olduğu için hile koruması yok |
| 2026-12-30 | Şehir karnesi (SORULAR 303): refah 40, geride kalan mahalle 20, trafik 15, nüfus 15, kasa 10; yılların ortalaması | Son günü parlatmak ya da para biriktirmek kazandırmasın |
| 2026-12-30 | Fırtınadan önce kum torbası ve rüzgâr güllerini durdurma (295) | Hazırlık zaman isteyince teknoloji merkezi ve uydunun erken haberi somut kazanç getirir; ikisi de tek satırla kapanır |
| 2026-12-30 | Bütçeli yeni şehre aileler sırayla taşınır (294) | İlk ayda 480 kişi olunca kasaba dönemi ve bütçe öğrenimi yaşanmıyordu; 3. yılda şehirler yine aynı büyüklükte |
| 2026-12-30 | Gerçek ekonomide güneş yazın, rüzgâr kışın çok üretir; yıl ortalaması aynı (293) | Panel açılınca rüzgâr gülünün anlamı kalmıyordu; ikisini karıştırmak gerçek bir seçim oldu |
| 2026-12-30 | Gerçek ekonomide refah, su-elektrik, okul-sağlık ve vergi nüfus hedefini yüzdeyle değiştirir; turist ve hizmet işi şehrin büyüklüğüyle sınırlı (289) | Hizmetsiz şehir en zengini oluyordu, pazar yığmak nüfus tavanını kaldırıyordu; şehir küçülmez, basit ekonomi ve öteki türler değişmez |
| 2026-12-08 | Düşük poligonlu ama özenli görsel stil | Performans ve çocuklar için okunaklılık |
| 2026-12-08 | Hedef cihaz: bilgisayar ve tablet | Kullanıcı isteği |
| 2026-12-08 | Three.js + TypeScript + Vite | Olgun ekosistem, tarayıcıda performans |
| 2026-12-08 | Simülasyon ve görüntü katmanları ayrı | Test edilebilirlik ve performans |
| 2026-12-08 | Geliştirme bulutta, kaynak GitHub | Farklı cihazlardan devam edebilmek |
| 2026-12-08 | Çağ sistemi (1900 → günümüz → gelecek) Aşama 4'ten sonra | Temel oyun döngüsü önce oturmalı. Veri yapısı şimdiden buna hazır kurulacak |
| 2026-12-08 | Küçük ve test edilmiş adımlar doğrudan `main` dalına gönderilir | GitHub Pages yalnızca `main` dalından yayın yapıyor. Deneysel işler ayrı dalda yapılır |
| 2026-12-08 | Arazi: 64×64, köşeli (low-poly) yüzey, ağaçlar instancing ile | İlk ölçümde 11 çizim çağrısı, performans bütçesinin çok altında |
| 2026-12-08 | Bina modelleri şimdilik kodla üretiliyor (hazır paket yerine) | Dış dosya gerektirmez, tutarlı stil, çağ sistemine uygun. Kenney paketleri ileride değerlendirilir |
| 2026-12-08 | Trafik karşılaştırması gerçek yolculuk süresiyle yapılır; oyuncuya gösterilen puan gecikme oranından gelir | Bulvar ideal süreyi de kısalttığı için oran tek başına yanıltıcıydı |
| 2026-12-08 | Trafik iyileştirmeleri "aynı sürede tamamlanan yolculuk sayısı" ile karşılaştırılır | Ortalama süre yalnızca varabilen araçları sayıyor, sıkışmada kalanları gizliyordu |
| 2026-12-08 | Kavşak düzeni: yol ver / ışık / göbek; tek yön ertelendi | Kalabalık kavşakta ışık, ortada göbek işe yarıyor; tek yönün şimdiki modelde katkısı az |
| 2026-12-08 | Kişi başı yolculuk oranı 0.01/sn | 0.012'de 200 kişilik kasaba tek sokakta fazla sert kilitleniyordu |
| 2026-12-08 | Bölge kareleri yola 3 kare uzaklığa kadar bina alır | Çocuk geniş alan boyadığında arka sıraların boş kalması kafa karıştırıyordu |
| 2026-12-08 | Aşama 3 gün döngüsüyle başlar; gün döngüsü Aşama 5'ten Aşama 3'e alındı | Amaçlı yayalar ve saate göre trafik şehri en çok canlı gösteren özellik; hizmetler bunun üstüne oturur |
| 2026-12-08 | Hizmet araçları otomatik gider, çocuk isterse yardım eder | Etkileşim sağlar ama kaçırılan olay şehri cezalandırmaz |
| 2026-12-08 | Tren, gemi, havalimanı ve liman ayrı "Ulaşım ve ticaret" aşamasında; harita o zaman büyür | 64×64 haritada yer yok; büyütmenin tablet maliyeti o zaman ölçülür |
| 2026-12-08 | "Hesapta herkes, ekranda örnek" ilkesi | Tablet performansı: sayılarla simülasyon, temsili görüntü |
| 2026-12-08 | Kayıt Aşama 4'ten öne alındı; tarayıcı deposunda, arazi tohumdan yeniden üretilir | Çocuk yaptığını kaybetmemeli. Yalnızca değişiklikler saklanınca kayıt küçük (dolu şehir ~100 KB) |
| 2026-12-08 | Yoldaki araçlar kaydedilmez | Yüklenince birkaç saniyede yeniden çıkıyorlar; kayıt küçük ve basit kalıyor |
| 2026-12-08 | 4 harita türü: vadi, ova, ada, dağ (boyut 64 sabit) | Kullanıcı isteği. Zorluk ve çeşitlilik harita türüyle geliyor |
| 2026-12-08 | Gölge yalnızca değişince, otomatik kalite yalnızca aşağı | Kullanıcı önceliği performans; tablet henüz denenmedi, güvenlik ağı gerekli |
| 2026-12-08 | Mevsim olayları isteğe bağlı (ayarla açılır) | Kullanıcı isteği |
| 2026-12-08 | Geliştirme için hazır "Deneme şehri" (🧪, `?demo`) | Kullanıcı her denemede sıfırdan kurmasın. Oyuncunun komutlarıyla kurulur, kuralları atlamaz. Yayın öncesi kaldırılır |
| 2026-12-08 | Bir oyun günü 6 dk; saat tikten hesaplanır | Zirve saatleri birkaç dakikada bir yaşanır; ayrıca kaydetmeye gerek yok |
| 2026-12-08 | Güneşin yönü gün boyu sabit, yalnızca renk ve şiddet değişir | Gölge haritası her karede yeniden çizilmesin (performans). Çocuk için fark edilmez |
| 2026-12-08 | Pencere ışıkları gölgelendiricide (shader), ek nesne yok | Binlerce ışık için çizim çağrısı ve üçgen artmıyor |
| 2026-12-08 | Hizmet eksikse bina küçülmez, yalnızca seviye atlamaz | Çocuk cezalandırılmaz; neden-sonuç simgeyle görünür, çözüm bina kurmak |
| 2026-12-08 | Su ve elektrik kapasiteyle, kapsama yarıçapıyla değil | Çocuk "şehir büyüdü, yeni tesis gerek" ilişkisini öğrenir (arz-talep); boru döşemek bu yaş için angarya |
| 2026-12-08 | Elektrik yalnızca temiz kaynaklardan (rüzgâr, güneş) | Tasarım ilkesi; santral ve kirlilik sonra düşünülebilir |
| 2026-12-09 | Bölge boyamak bedava, yol ve hizmet paralı | Çocuk alan denemekten çekinmesin; para kararı yol ağı ve hizmetlerde öğretici |
| 2026-12-09 | Gelir saat saat işlenir | Para gözle görülür aksın; "gün sonu" beklemek 6 dk ve soyut |
| 2026-12-09 | Atölye haritası şehirle birlikte saklanır, ayrı harita yuvası sonraya | En kısa yol: çiz → kur → oyna. Ayrı yuva ve yeniden düzenleme ikinci adım |
| 2026-12-09 | Atölyede zaman durur | Çizerken araç, olay ya da saat akmasın; çocuk yalnızca araziye odaklansın |
| 2026-12-09 | Çöp toplama ayrı bina değil, belediyenin işi; ayrı "çöp" ihtiyacı yok | Yeni bir ihtiyaç çocuğa yük; araç şehri canlı gösteriyor, bu yeterli |
| 2026-12-09 | Belediye otobüsü sayıyla toplu taşıma (yolcu modeli yok) | "Hesapta herkes": durak ve hat çizimi Aşama 4c'de düşünülür |
| 2026-12-08 | Maç günü sabit aralıkla (2 günde bir), rastgele değil | Çocuk "yarın maç var" diye bekleyebilsin; trafik dalgası öngörülebilir |
| 2026-12-08 | Olay kendiliğinden de geçer; bina zarar görmez, seviye düşmez | Çocuk dostu: kaçırılan olay cezalandırmaz, yardım hızlandırır |
| 2026-12-08 | Görev araçları kuyruk ve kalabalığı atlar | Kalabalık şehirde itfaiye 60 sn gecikiyordu; mesafe yine de belirleyici (25 sn) |
| 2026-12-08 | Olaylar kayda yazılmaz | Yoldaki araçlar gibi geçici; kayıt biçimi değişmiyor |
| 2026-12-08 | Eksik simgeleri alan başına teke indirilir (4×4, en yaygın eksik) | Yüzlerce simge ekranı boğuyordu; "ekranda örnek" ilkesi |
| 2026-12-09 | Kilitler nüfus rekoruna bağlı (anlık nüfusa değil) | Şehir küçülünce açılan şey geri kapanırsa çocuk cezalandırılmış hisseder |
| 2026-12-09 | Görevler zincir halinde, aynı anda tek görev | 6-10 yaş için "şimdi ne yapayım?" sorusuna tek cevap; liste kalabalığı kafa karıştırır. Yapılmış görev kendiliğinden geçilir |
| 2026-12-09 | Sesler kodla üretiliyor (Web Audio), dosya yok | Lisans derdi yok, indirme yok, tarz tutarlı; sonra istenirse CC0 kayıtlar eklenir |
| 2026-12-09 | Yürüme gerçek etki: yakın dükkân ve patika araba sayısını azaltır | Danışman "dükkân boya, patika yap" diyorsa bunun gerçekten işe yaraması gerekir; öğüt ile model aynı olmalı |
| 2026-12-09 | Danışman her sorun için birden çok çözüm gösterir | Çocuk tek doğru yol olmadığını, aynı sorunun farklı yollarla çözüldüğünü öğrensin |
| 2026-12-09 | Seslendirme önce tarayıcı sesiyle (Web Speech API) | Yarım günlük iş, dosya ve lisans yok; tablette Türkçe ses genelde hazır. Ses kalitesi yetmezse kayıtlı seslere geçilir |
| 2026-12-09 | Şehirde arazi düzenleme ucuz ama paralı; yol ve bina altı kilitli | Bedava olunca ekonomi anlamsızlaşır; kilit, kurulu şeylerin havada kalmasını önler |
| 2026-12-09 | Seçim Gez aracında dokunarak, ayrı araç yok | Araç çubuğu zaten kalabalık; çocuk "dokun, seç"i doğal yapıyor. Olaya dokunmak önce gelir |
| 2026-12-09 | Kayıtlı ses yalnızca CC0 ve kaynak dosyasıyla | Lisans derdi olmasın; yüklenemezse kodla üretilen ses yedek |
| 2026-12-09 | Süs katkısı toplanır ama tavanlı (mutluluk 0,3) | Çiçek dikmek işe yarasın, ama park ve hizmet binası gereksizleşmesin |
| 2026-12-09 | Hayvanlar yalnızca görüntüde | Oyuna canlılık katar; hesaba katmak yeni bir bakım yükü getirir, çocuğa yeni bir şey öğretmez |
| 2026-12-09 | İnce dere arazi değil, çayır üstünde şerit | Kare ızgarada en ince su yolu bir kare + kıyı halkasıydı (~3 kare). Şerit çizmek kareyi bozmaz, yol menfezle geçer |
| 2026-12-09 | Yaya kaldırım köşesinde yürür (kare × 4 düğüm) | "Karşıya geçmek" ancak yolun hangi yanında olduğunu bilince anlam kazanır; rota araması büyür ama kısa yürüyüşte ucuz |
| 2026-12-09 | Yaya yeşili yalnızca çağrılınca | Her döngüde yaya fazı herkesi yavaşlatırdı; düğmeli ışık gerçeğe uygun, yaya kalabalığı trafiği yine de etkiler |
| 2026-12-09 | Çiçek öbekleri kareye bağlı kalır (1-4 öbek) | Serbest konum kayıt ve seçimi zorlaştırır; kare içinde dağınık öbekler hem minimal hem bol görünümü verir |
| 2026-12-09 | Talep kartı nedenleri sim'den gelir (`demand.why`) | Çocuk çubuğun neden düşük olduğunu öğrenir; metin anahtarları sim'de, cümleler data/metinler'de |
| 2026-12-09 | Teleferik bağlantı taşır (`roadAccess` istasyon üzerinden) | Ayrı bir "dağ ağı" yerine mevcut yol erişimini genişletmek: kapsama, yolculuk ve görev araçları kod değişmeden çalışır; çocuk için kural basit: "yol yoksa teleferik" |
| 2026-12-09 | Kayak merkezi karın içine de kurulur (dağ binası) | Haritalarda kar dik kayalarla çevrili, yanında düz arazi yok; kuralı "karın yanında düz yer" yapmak kayağı neredeyse imkânsız kılardı |
| 2026-12-09 | Katlı yol ayrı bir katman değil, kavşak türü | Trafik modeli kare tabanlı; ikinci yol katmanı bütün rota, kuyruk ve görüntü kodunu ikiye katlardı. Kavşak türü olarak çocuk için tek dokunuş, oyuna etkisi aynı (bekleme yok) |
| 2026-12-09 | Tünel yolun bir türü (`tunnels` işareti) | Rota ve araçlar değişmeden çalışır; yalnızca görüntü ve bina bağlantısı ayrılır |
| 2026-12-09 | Kayıtlı seslendirme, dosya adındaki metin iziyle bulunur | Çağrı yerleri değişmez; metin değişince eski kayıt kendiliğinden devre dışı kalır, yanlış cümle okunmaz. Eksik kayıtta tarayıcı sesi |
| 2026-12-09 | Yık varsayılanı "yalnızca üstteki", alanda en üst katman seçilir | Çocuk bankı silerken patikayı kaybetmez; alanda karışık katmanlar olsa da bir seferde tek tür kalkar, önizleme bunu adıyla söyler |
| 2026-12-09 | Taşıma ücretsiz | Yanlış yere koymanın cezası olmasın; çocuk denesin, yerleşimi düzeltsin |
| 2026-12-09 | Yol lambası ayrı katman (`lamps`), süs değil | Yol karesine süs konamaz; kaldırım katmanı yol yıkılınca birlikte gider, yaya geçidiyle çakışmaz |
| 2026-12-09 | Maç otoparkı yer ayırarak çalışır | Araba yola çıkarken yeri ayırır: iki araba aynı yere gitmez, yer yoksa hemen "dolaş" kararı verilir. Model basit, test edilebilir |
| 2026-12-10 | Yoğunluk bölgeden ayrı, karede saklanır | Seviye sistemi (hizmet → büyüme) aynen kalır; yalnızca tavan değişir. Çocuk köyü köy bırakabilir, sim kuralları bozulmaz |
| 2026-12-10 | Araçlar solda gruplu sütun + çekmece | 13 araç ve 30 hizmet tek şeride sığmıyordu; tablette sol kenar başparmak bölgesi, harita sağda geniş kalır. Gruplar son aracı hatırlar: sık iş yine tek dokunuş |
| 2026-12-10 | Yardım düzeyi mod seçiminden ayrı, cihaz ayarı | Bütçeli/serbest şehrin kuralıdır; yardım çocuğun yaşına göre oyuncu tercihi. Kardeşler aynı şehri farklı yardımla oynayabilir |
| 2026-12-09 | Bar ve disko yerine dondurmacı, sinema, konser salonu | Hedef kitle 6-10 yaş; eğlence çeşitliliği aynı oyun etkisiyle korunur |
| 2026-12-09 | Refah tek sayı ama parçaları görünür | Çocuk "neden düşük?" sorusunun cevabını kartta görür; en zayıf parça için tek öğüt verilir |
| 2026-12-09 | Turizm geliri şehir dışı yol bağlantısı ister, azalan getirili | Bağlantıyı kurmayı öğretir; aynı yapıyı çoğaltmak yerine çeşitlilik ödüllenir |
| 2026-12-09 | Sorun görevleri kurallı, rastgele değil | Çocuk şehrinde gerçekten olan sorunu görür ve çözünce sonucu görür; danışman ve ihtiyaç simgeleri yeniden kullanılır |
| 2026-12-09 | Raylı yolculuk oran olarak hesaplanır, yolcu tek tek yürümez | Yürüme ve otobüs payıyla aynı model: performans sabit, etki trafik yüzünde ve danışmanda görülür |
| 2026-12-09 | Metro ayrı yer altı katmanı | Tek katmanda metro tramvayın ya da yolun altından geçemiyordu; yer altı ayrı dizi olunca her şeyin altından geçer |
| 2026-12-09 | Tren yolu yolu yalnızca dik keser (hemzemin geçit) | Boylamasına ray yolu kullanılmaz yapardı; dik kesişme gerçeğe uygun ve bariyer kuralı basit kalır |
| 2026-12-10 | Pist zorluğu eğimden, turizm çeşitten | Çocuk zorluğu ayrıca seçmez: dağın biçimi belirler (gerçekçi, öğretici). Çeşit bonusu farklı yamaçlara pist çizmeyi özendirir; pistsiz merkez az kazanır: eksiklik hissedilir |
| 2026-12-10 | Hizmet binası ana yol ağına bağlı olmalı; evlere uygulanmaz | Kopuk yol parçası "bağlı" sayılmasın (kullanıcı isteği). Evler patikayla da yaşar; eski kayıtlı şehirlerde mahalleler durmasın |
| 2026-12-10 | Postane ve kargo ekonomi kapsamını kullanır | Yeni kapsam türü (iletişim) çocuk için bir gösterge daha demek; dükkân büyümesine katkı aynı işi görür. Yönetim katmanı sonraya. |
| 2026-12-10 | Geri al tam kayıt kopyasıyla | Her komut için ayrı "geri al" yazmak yerine kaydın kopyası: yeni özellikler kendiliğinden geri alınır, bedeli bir adımda ~6 ms. Harcama geri döner, zaman geri gitmez. |
| 2026-12-10 | Üst geçit tünelin havadaki eşi | Ayrı yol katmanı (iki kat ızgara) büyük iş; karede eksen bayrağı ve komşu geçiş kuralı aynı sonucu verir: alttaki yol akar, üstteki istenen uzunlukta. |
| 2026-12-10 | Bisiklet yolu yolun üstüne şerit | Ayrı kare türü yer kaplar ve yolla yarışır; şerit var olan yolu ve patikayı değerlendirir. Bisikletliler yürüme gibi pay olarak sayılır, görüntüdekiler yalnızca süs (ucuz). |
| 2026-12-10 | Boya ayrı katman, tür ondan | Kare türü yükseklikten hesaplanıyor; boya doğrudan türe yazılsa ilk arazi değişikliğinde silinirdi. Boya katmanı sınıflamada önce gelir. |
| 2026-12-10 | Görevler şehirden doğar, arada mola | Çocuk görev yağmurunda değil kendi kurarak öğrensin: görev koşulu (nüfus, araba, kilit) gelince açılır, bitince serbest zaman. Mola kayda yazılmaz (yüklemede sıfırlanır), sade kalsın. Zaten yapılmış görev ödülsüz geçilir |
| 2026-12-10 | Gıda zinciri kapasite modeliyle, stoksuz | Su ve elektrik gibi şehir geneli hesap: çocuk zinciri (tarla → fırın → market) görür, stok ve depo yönetimi yük olmaz. Kamyonet taşıması görüntü ve trafik içindir, hesabı değiştirmez. Ekmek yalnızca 3. seviye evler için gerekli: eski şehirler bozulmaz |
| 2026-12-10 | Ham madde zinciri yalnızca Sim yardımında engel | Kullanıcı isteği: zor gelirse oyunu tıkamasın. Arcade'de zincir süs ve trafik olarak görünür, Sim'de 3. seviye fabrika ve dükkânı bekletir. Mal fabrika ihtiyacına bağlı: ocak olmadan sanayi büyüdükçe dükkânlar da durur, çocuk zinciri sonuçtan görür |
| 2026-12-10 | Serbest boya için ince ızgara, kare sayısı aynı | Kare sayısını artırmak yol, bina, trafik, kayıt boyutu ve performansı birlikte büyütürdü. Boya yalnızca görüntü ve kare türü için gerekli: 4×4 alt hücre ve doku yumuşak kenar verir, oyun kuralları çoğunlukla kare başına kalır |
| 2026-12-10 | Çağ yeni şehirde seçilir, ilk adım yalnızca görüntü | Kullanıcıyla konuşuldu: çağ değişimi oyunu kastırmaz (model takımı değişir), risk içerik kısıtlarında. Önce görüntü, sonra içerik ve geçiş: her adım tek başına çalışır, eski kayıtlar günümüz açılır |
| 2026-12-10 | Tuval CSS ile ekranı kaplar, çizim boyutu her karede denetlenir | iPad'de şehir sağdan ve alttan kesik görünüyordu: boyut yalnızca 'resize' olayında ve satır içi piksel olarak yazılıyordu; Safari döndürme ve adres çubuğunda olayı kaçırabiliyor. Artık `setSize(w, h, false)`, boyut tuvalin gerçek ölçüsünden, olay gelmese de bir karede düzelir. Alçak ekranda (≤640 px) sol menü ve sağ düğmeler küçülür |
| 2026-12-10 | Sağ düğmeler tek sütun şerit, aç/kapa ve kilit | Kullanıcı isteği (iPad): harita daha az kapansın. Varsayılan açık ve kilitli (davranış değişmez); kilit çözülünce son dokunuştan 6 sn sonra kapanır, ‹ ile geri açılır. Tercih tarayıcıda (`minik-sehir-sag-menu`). Alçak ekranda küçük düğme, çok alçakta (≤560 px) iki sütun |
| 2026-12-10 | Kendiliğinden okuma türlere ayrıldı, varsayılan yalnızca yapım (Not 45) | Kullanıcı isteği: sürekli konuşan oyun yorar. Yapım (araç ne işe yarar, para yetmedi) çocuğun o anki eylemine yanıt olduğu için açık; görev, haber, olay okumaları ayarla açılır. Oyuncunun dokunarak istediği her okuma ayardan bağımsız |
| 2026-12-10 | Kurma modundan çıkış: Esc, iki parmakla kısa dokunuş; araca göre imleç (Not 46) | Yanlışlıkla kurmayı azaltır. Tek parmak kurmaya devam eder (çocuk için en kolay); iki parmak zaten kamera, kısa iki parmak dokunuşu Gez'e döndürür. Kurma parmak kalkınca yapıldığı için ikinci parmak gelen dokunuş hiçbir şey kurmaz |
| 2026-12-10 | Yayla çayırdır | Yüksek (4,3 üstü) ama düz kare kayalık değil çayır (üretimde ve `classifyTile`'da); kayıt yüklenirken eski düz kayalık kareler çayıra döner. Kullanıcının yükselttiği şehir alanı griye dönüp kurulamaz oluyordu. |
| 2026-12-10 | Çağ 2. adım: hizmetler çağa göre ad, model ve erişim | Kapatmak yerine yeniden adlandırma: aynı işi gören hizmet 1900'de o zamanın adıyla çıkar (Yel değirmeni, Kapalı çarşı, Araba durağı, Bakkal, Nakliye ambarı, Darülfünun; `CAG_HIZMET`, `hizmetAd/hizmetIkon/hizmetIpucu`, görev metinleri `cagaGore`). Yalnızca karşılığı olmayan kapanır: güneş paneli 1900'de yok, yerine yalnızca eski çağlarda açık 🏭 Buhar santrali (`HizmetTanimi.caglar`, `hizmetVar`, `serviceFacing` reddeder). Çocuk menüde aynı yerde aynı işi bulur; kurallar değişmez. |
| 2026-12-11 | Çağ atlama: Arcade düğme, Sim kendiliğinden; binalar kademeli | Arcade çocuğa seçim bırakır (eski şehrini sevebilir), Sim gerçek akışa benzer. Her şey birden değişse çocuk şehrini tanımaz; binalar saat saat yenilenir, yeniden büyüme animasyonuyla değişim fark edilir. Geri dönüş yok: tek yön, sade. |
| 2026-12-11 | Sofra refahta, benzinci ve tamirci ihtiyaçta | Süt, meyve, balık ekmek gibi zorunlu yapılmadı (çocuğa yük); eksikliği refahın Sofra parçasında hissedilir, çeşit arttıkça puan artar. Benzinci ve tamirci kapsama hizmeti: büyük fabrika ve dükkânın büyümesini bekletir, ⛽ 🔧 simgesiyle görünür. Her yapının 1900 karşılığı var (gaz yağı deposu, demirci, yelkenli). |
| 2026-12-11 | 1950'ler araya girdi, eşikler çağa göre | Aynı eşik olsaydı 1900'den çıkan şehir hemen bir sonrakine de hazır olurdu; her çağ biraz daha büyük şehir ister. 1950 hizmetlerinden yalnızca dönemi belli edenler (sinema, benzinci, pasaj) yeni model aldı, ötekiler günümüz modeliyle zamansız durur. |
| 2026-12-11 | Görsel paket: yuvarlak modeller, yürüyüş gölgelendiricide | Karşılaştırma görselleriyle kullanıcı onayladı. Yüzlerce yaya için iskelet animasyonu tablette ağır ve kopyalı çizimle (InstancedMesh) çalışmaz; uzuvları köşe gölgelendiricisinde sallamak işlemciye yük bindirmez. Yuvarlak modeller üçgen sayısını artırır ama tür başına tek kopyalı çizim olduğu için çizim çağrısı değişmez. |
| 2026-12-11 | Grafik ayarı yalnızca görüntüyü değiştirir | Düşük ayardaki çocuk aynı şehri kurar; yaya ve araç simülasyonu ayara bakmaz, yalnızca çizilen yaya sayısı azalır. Otomatik varsayılan, elle seçim otomatik düşürmeyi kapatır (oyuncunun seçimi bozulmasın). |
| 2026-12-11 | Gölgeler ayrı ayar, varsayılan kapalı; açıkken görülen bölgeye odaklı | Kullanıcı gezinirken bozulma gördü ve isteğe bağlı açılmasını istedi. Tüm haritayı kapsayan gölge dokusu yakın görünümde kaba kalıyordu; odaklı doku aynı boyutta 3-8 kat keskin. Bedeli: kaydırırken ara sıra (r/4 yolda bir) yeniden çizim. |
| 2026-12-11 | Su efektleri gölgelendiricide, derinlik bayt dokudan | Yansıma/kırılma için sahneyi ikinci kez çizmek tablette pahalı. Derinlik dokusu yalnızca arazi değişince kurulur; köpük ve parıltı birkaç sinüs, ek çizim yok. |
| 2026-12-11 | Ev tipi kayıtta değil, kareden seçilir | Kayıt biçimi değişmez, eski şehirler de çeşitlenir. Bina aynı karede yenilense de aynı tip kalır (çocuk evini tanır). Bedel: tip başına bir çizim çağrısı. |
| 2026-12-11 | Arazi geri alı yalnızca gerçek çakışmada engellenir | Eskisi her bina büyümesinde listeyi siliyordu; çocuk boyayı geri alamıyordu (Not 55). Engel yalnızca geri almanın yol/bina altındaki bir köşeyi oynatacağı durumda. |
| 2026-12-11 | Takvim: çağ başına yıl, 4 gün = 1 yıl | Yıl oyunun gidişini anlatır ama çağı aşmamalı (1900'de 1980 yazmasın). 4 gün: her gün bir mevsim olabilir (Not 54 mevsim adımı). Mevsim belirteci, görüntüde mevsim yokken yanıltmasın diye şimdilik gizli. |
| 2026-12-11 | Hava yalnızca görüntü, tohumdan hesaplanır | Çocuk yağmur yüzünden ceza almaz; kayıt biçimi değişmez ve aynı şehirde hava hep aynı akar. Yağış kışın kar: mevsim adımına hazırlık. Kapatılabilir (bazı çocuklar için yağmur karamsar olabilir). |
| 2026-12-11 | Değerler ödülle, cezasız (Not 56) | 6-10 yaş için kutlama ve rozet yeterli motivasyon; kuraklık bile yalnızca üretimi biraz azaltır ve çözümü (kampanya) tek dokunuş. Doğa puanı refaha girdi: oyuncu yeşil seçimin etkisini hemen görür. Performans: hepsi saatlik/20 tiklik hesap, yeni görüntü katmanı yok. |
| 2026-12-11 | Komşu olaylarında ekip yok (Not 56) | Empati "birini gönder" değil "ben yardım ederim" duygusuyla öğrenilir; dokunulmazsa ceza yok, olay sessizce geçer. Baraj tek ortak doluluk değeri: hesap yükü yok, stok-akış düşüncesini öğretir. |
| 2026-12-11 | Boş bölge nedeni söylenir, talep zorlanmaz (Not 59) | Çocuk boyadığı yerde bina çıkmayınca nedenini bilmiyordu. Talebi Arcade'de yapay artıda tutmak sebep-sonuç öğretmezdi; onun yerine tek cümle + çubuk parlaması + soluk simge. Sim'de yalnızca görsel ipuçları (yol uzak kırmızısı, simgeler), konuşma ve görev yok. |
| 2026-12-12 | Mahalle oylaması ihtiyaca göre, siyasetsiz (Not 56) | Seçenekler yalnızca mahalle yapıları; evler yakınında olmayanı ister (sebep-sonuç), çocuğun oyu bir evinki kadar (çoğunluk fikri). Kazanan zorunlu değil: kurulmazsa ceza yok, yalnızca yeni oylama. Oy kartı yapı değişmedikçe yeniden çizilmez (dokunuş kaçmasın). |
| 2026-12-12 | Dükkân ve fabrikada da tipler, eski çağlarda birer (Not 51) | Günümüz şehri en kalabalık olanı, çeşitlilik en çok orada fark edilir. 1900 ve 1950'de birer ek tip: yarıya yakın bina yine ana model, ama tekrar gözle görülür biçimde kırılıyor; gerekirse sonra artırılır. |
| 2026-12-12 | Kargo yönetimi basit: depo başına kamyonet sayısı | Çocuğun tek kararı ➖/➕ ve sonucu hemen görünür (durum satırı, 🚚 simgesi). Rota çizme 6-10 yaş için ağır, ileriye kaldı. Arcade'de paket büyümeyi durdurmaz; Sim'de yalnızca 3. seviye dükkânda zincir halkası. 🚚 simgesi gerçek eksiklerin arkasında: aynı hücrede başka simge varsa çıkmaz. |
| 2026-12-12 | Araç ve yayada uzak görünüm (LOD), üçgen bütçesi testi | Ölçümde üçgenlerin yarıdan fazlası birkaç piksellik araç ve yayadan geliyordu. Geçiş kamera yüksekliğine göre bütün kümede (araç başına uzaklık değil): izometrik kamerada hepsi aşağı yukarı aynı boyda görünür, kod basit kalır. Sade model ayrıntılıdan otomatik türetilir: yeni araç eklenince ayrıca çizmek gerekmez. |
| 2026-12-13 | Kayıt güvenliği: dosya + kalıcılık izni + ana ekran; IndexedDB ve service worker yok | Çocuğun şehrini kaybetmesi en büyük risk; dosya tarayıcıdan bağımsız tek gerçek yedek. IndexedDB Safari'nin 7 gün kuralından kurtarmaz, yalnızca ana ekran kurtarır. Service worker geliştirme sırasında eski sürümü önbellekte tutabilir; yayına yakın eklenir. |
| 2026-12-14 | Başlangıç ekranı: taslak A (şehir arkada, ortada kart) | Kullanıcı seçti. Çocuk şehrini hemen görür, "Devam et" tek ve en büyük düğme; oyuna geçiş kesintisiz (şehir zaten yüklü). Ayarlar ve Şehirlerim şimdilik Şehrim panelinin bölümleri; ayrı Ayarlar paneli 3. adımda. |
| 2026-12-14 | Kar boyası ağaçları karlatır (Not 61) | Çocuk dağdaki karlı ağaçları görüp karı başka yere boyadığında aynısını bekliyor. Ağaç türü değişmez (yuvarlak ağaç çama dönmez), yalnızca kar başlığı alır; ağaçlar yalnızca görünüm imzası değişince yeniden kurulur. |
| 2026-12-14 | İstanbul: tek veri kaynağı, elle abartma (Not 44) | Yükseklik karoları deniz altını eksi verdiği için kıyı, Boğaz ve Çekmece gölleri tek kaynaktan çıktı; OpenStreetMap bu ortamdan erişilemedi ve gerekmedi. Gerçek ölçekte Haliç ve Boğaz kaybolurdu: oynanabilirlik için genişletildi. Veri koda gömülü (22 KB): harita tohum gibi anında, ağsız kurulur. |
| 2026-12-14 | Dere suya karışır (Not 62) | Dere şeridi su yüzeyinin altında çizilmez, suya giden kol su karesinin içine (`STREAM.agiz`) uzanır; kıyı çizgisi neredeyse dere orada biter. Kare suya dönünce `retile` dere izini siler (kayıt da temizlenir). Dere rengi göl renginden koyu kalır: kıyıda hafif bir ağız izi verir. |
| 2026-12-14 | İstanbul kıyıları alçak (Not 44) | Gerçekte Boğaz yamaçları dik ama kıyıda yol şeridi var; oyunda çocuk sahil yolunu sıfıra sıfır kurabilmeli. Kumsal tek kare: geniş kum alanı bina kurmayı engelliyordu. |
| 2026-12-14 | Görüş eleme daireyle, örnek sıkıştırmayla (performans 2) | Haritayı parçalara bölmek çizim çağrısı sayısını katlardı; tek mesh içinde görünen örnekleri başa toplamak çağrı sayısını değiştirmez, kamera kayınca yalnızca dizi kopyası. Daire, döndürmede de doğru kalır. Orta ayrıntı aynı model kurucusundan (dilim sayısı düşük): ayrı model çizmeye gerek yok. |
| 2026-12-14 | Büyük harita 128, 256 değil | 6-10 yaş 64 kareyi bile zor dolduruyor; 128 "kocaman şehir" isteyene yeter. 256 tablette ağır (30 bin ağaç) ve dolu şehir tarayıcı kaydına sığmaz. Büyük harita performans 2. adımından (görüş eleme) sonra açıldı. |
| 2026-12-14 | Köprü biçimi açıklık uzunluğundan (Not 63) | Çocuk yalnızca yol çizer; köprünün biçimini oyun seçer. İstanbul için ayrı kural yerine genel kural: Boğaz üstünde asma köprü, Haliç gibi dar suda fenerli köprü kendiliğinden çıkar, başka haritalarda da çalışır. |
| 2026-12-14 | İkonik yapılar yalnızca İstanbul'da, birer tane, doğru yer ödüllü (Not 63) | Başka haritada anlamsız; tek olması yapıyı özel kılar. Doğru yer zorunlu değil, ödüllü: çocuk yanlış yere de kurabilir, coğrafyayı oynayarak öğrenir. Yarıçap ızgara kabalığı yüzünden cömert. |
| 2026-12-14 | İstanbul alanı 42 km (Öneri 2) | Oyun Boğaz, Haliç, tarihî yarımada ve Üsküdar çevresine odaklanacak; deniz yarıdan dörtte bire iner, önemli yerler birkaç kare genişliğe çıkar. Batı ilçeleri ve Terkos feda edildi. |
| 2026-12-14 | Vapur hattı su üstünde kendiliğinden yol bulur (Not 64) | Çocuk yalnızca iki kıyıyı seçer; teleferik gibi düz çizgi suda karayı keserdi. Kayıtta yalnızca uçlar: arazi değişse de hat yeniden bulunur. |
| 2026-12-14 | Ayarlar ve Şehrim aynı panelin iki görünümü (Not 60) | Ayrı bir pencere sınıfı yerine aynı panel: görünüm, kapatma ve kaydırma davranışı tek yerde. Ses paneli kendi düğmesinde kalır, Ayarlar ondan yalnızca bir kapı açar (iki yerde aynı ayar çoğaltılmaz). |
| 2026-12-14 | Ortam sesi bakılan yere göre, en çok 3 katman (Not 67) | Çocuk kameranın gösterdiği yeri duymalı: denize bakınca dalga, ormanda yaprak. Katmanlar üst üste binerse uğultu olur; en baskın üçü yeter. Kodla üretim: indirme yok, lisans derdi yok. |
| 2026-12-15 | Kız Kulesi denize kurulur; kurulamayan hizmet nedenini söyler (Not 68) | Gerçeği denizde, çocuk da oraya dokunuyor. Sessiz ret çocuğu şaşırtır: kırmızı önizleme neden kırmızı, söylenmeli. Tek dokunuşta etiket görünmeden kaybolduğu için neden balonda da söylenir. |
| 2026-12-15 | Deneme şehri ebeveyn sorusunun arkasında (Not 60 4. adım) | Hazır şehir çocuğun kendi kurma sevincini elinden alır; ama geliştirme ve gösteri için gerekli. Çarpma sorusu çocuk uygulamalarında yaygın ebeveyn kapısı: okuma yazma bilen ama iki basamaklı çarpmayı zor yapan yaşa uygun, ek ekran gerektirmez. |
| 2026-12-15 | Denizdeki yapı çevredeki yola bağlanır | Kıyı eğri: düz çizgi taraması yolu kaçırıyordu. Kayıkla geçilir varsayımıyla 5 kare çevre. |
| 2026-12-15 | Tarihî yarımada yapılarına patika yeter (Not 69) | Gerçekte yaya bölgesi, dar sokaklar; çocuk da anıtı meydanla, patikayla çevirmek istiyor. Cami ve anıtla aynı kural. |
| 2026-12-15 | Öğretici gerçek eylemle ilerler, her adım geçilebilir | 6-10 yaş okumayı atlar; Sonraki düğmesine basmak öğretmez. Çocuk eylemi yapınca adım kendiliğinden geçer (yap-öğren), balon hep kısa ve sesli. Geç düğmesi sabırsızı ve tekrar oynayanı rahatlatır; yalnızca boş şehirde başlar ki kurulu şehri olanı rahatsız etmesin. |
| 2026-12-15 | AO yarım çözünürlükte (Not 65) | Ölçüm, yüksek ayardaki yavaşlığın neredeyse tamamını AO'ya bağladı. AO zaten bulanık bir gölge: yarım çözünürlükte ve yarı örnekle gözle fark yok, maliyet ~%65 az. Önce ölç, sonra kes: gölge ve parıltı dokunulmadı. |
| 2026-12-15 | İhtiyaç simgesi dokununca kendini anlatır (Not 71) | Simge neyin eksik olduğunu gösteriyor ama ne yapılacağını söylemiyordu. Çocuk ihtiyacı binada görür, çözümü de orada duymalı. Fareyle üstüne gelmek tablette yok; dokunmak her cihazda aynı. Cümleler sabit: seslendirilebilir. |
| 2026-12-15 | Ana yola bağlanan patika ağı araç çıkarmayan yapılara yeter (Not 72) | Gerçek şehirde yaya bölgesindeki müzeye, okula yürüyerek gidilir; çocuk binalar arasına patika döşeyip sonunda ana yola bağlamayı öğrenir (ağ fikri). Ekip ve kamyon çıkaran yapılar yol ister: araç patikadan geçemez, yoksa olaylar çözülmez ve zincirler sessizce durur. |
| 2026-12-15 | Takvim ay ay ilerler (Not 70) | Bir gün bir ay; mevsim 3 ay; geçiş aylarında karışık hava; yıl Ocakta artar. Mevsimler bir günde değişmesin diye. |
| 2026-12-15 | Ekran kaybı ele alınır | Three.js bağlam geri gelince her şeyi yeniden yükler (denendi); gelmezse (iPad) 4 sn sonra şehir kaydedilir ve Yeniden aç düğmesi çıkar (?devam ile başlangıç ekranı atlanır). |
| 2026-12-15 | Okunan metin sayısız | Seslendirme kaydı sabit cümle ister: sayılı görevlerin okunan hali `soz`, refah sayı yerine düzey sözü, talep düzeyleri sabit tablo. Kartlarda sayı görünmeye devam eder. |
| 2026-12-15 | Ticaret gemileri ve liman (Not 74) | Gemi kenardan kenara su yolu olan haritada geçer, para yolun sonunda gelir (bütçe tahmini ayrı kalem, saatlik gelirden düşülür). Liman yalnızca gemi yoluna bağlı kıyıda; gemi açık suda bekler. Gemiler kayda girmez. Seslendirme her geliştirmede ayrı "yeni" Excel ile verilir. |
| 2026-12-15 | Kıyı yapısı yerini kendi düzler, iskele adayı bağlar (Not 75, 76) | Çocuk kıyıya dokunur, oyun gerisini yapar: liman ve balıkçı kumsala ve eğimli kıyıya kurulur, altı düzlenir (bedeli arazi parasıyla). Yalnızca kıyı yapılarında; öteki binalarda eğim kuralı sürer (yerleşim seçmek oyunun parçası). Vapur hattı iki iskelenin çevresindeki yolları birleştirir: adadaki yol ana yol ağına katılır, araçlar yine suyu geçmez. |
| 2026-12-15 | Havalimanı: uzun yapı, kendi yerini düzler, hafif gürültü (Not 77) | Kullanıcı kararı: 3×8, 1000 nüfus, hafif gürültü, 1900'de zeplin iskelesi. Kare olmayan ilk hizmet: yön otomatik (önce yatay, sığmazsa dikey), çocuk döndürmekle uğraşmaz. Uçaklar yalnızca görüntü (gemi gibi), gelir günlük sabit tahmin. Gürültü mutluluk kapsamından düşülür: ceza değil öğüt (evleri uzağa kur, park koy). |
| 2026-12-15 | Serbest modda bütçe göstergesi görünür, bütçeli oyuna geçilebilir (Not 78) | Gizli gösterge çocuğa "bütçe yok mu?" dedirtiyordu. Gösterge hep yerinde: Serbest modda 🎨 yazar, dokununca açıklar. Bütçeliye tek yönlü geçiş (onaylı, başlangıç parası, kilitler bugünkü nüfusa göre); geri dönüş para oyununu anlamsızlaştırır, yeni şehirde seçilir. |
| 2026-12-15 | Görüş elemesinde sınır küresi sıfırlanır | Kullanıcı yakınlaşınca ağaçların kaybolduğunu gördü: bilinçli değil, hataydı. Three.js örnekli kümenin sınır küresini bir kez hesaplayıp saklıyor; süzgeç örnekleri başka bölgeye taşıyınca eski küre ekran dışında kalıyor, bütün küme çizilmiyordu (gölgesi kalıyordu). `Suzgec.uygula` artık `boundingSphere`/`boundingBox` sıfırlar. |
| 2026-12-15 | Yık ağaçları da keser (Not 79) | Çocuk silmeyi Yık'ta arar; ağaç ayrı katman (en altta, bölgeden sonra), Hepsi modu da keser, geri al kapsar. Temizle fırçası Arazi'de kalır. |
| 2026-12-15 | Gemi, vapur, uçak yuvarlak (Not 80) | Araçlarla aynı görsel dil: tekne gövdesi çizgiden çekilir (sivri baş, yuvarlak kıç, pah); eğri 4 parça, pah tek basamak ki bina bütçesi (havalimanındaki park uçağı) tutsun. |
| 2026-12-15 | Sonraki sürüm Godot ile | Bu proje bitince ayrı proje; Unity yerine Godot, çünkü ücretsiz ve bulutta ekransız derleme/test mümkün (Sonra listesinde ayrıntı). |
| 2026-12-15 | Panel sesleri kayda uygun (danışman, Ne istiyorlar, oylama) | Okunan cümle sayısız ve sabit: tek kelimeler yapıştırılmaz, bölge+düzey tam cümle; oylama süresi sözle ("birazdan bitiyor"), kartta sayı kalır. `tests/ses-kayit.test.ts` oyunun eşleştirmesiyle denetler. |
| 2026-12-15 | Bina ipucu sesi kendiliğinden susar (Not 83) | Ad ve ipucu ayrı ayarda; ipucu ilk 3 kez okunur, sonra 💡 İpuçları kapanır (panelde görünür, yeniden açılabilir). Gizli sayaç yerine ayarın kendisini kapatmak: oyuncu neden susduğunu panelde görür. |
| 2026-12-15 | Komşu olayları çocuğu bekler (Not 82) | Süre 210 gerçek saniye (⏩ kısaltmaz), 60 sn kala bir hatırlatma; komşu haberi aralık sınırına takılmaz. Üst çubukta 📍 n düğmesi: yardım bekleyen komşu olayları ve ekip seçimi bekleyenler, her dokunuşta sıradakine gider ve olayı anlatır. Ödül: çevrede 1 gün mutluluk +0.15 (yarıçap 4), bütçeli modda +50 bağış. Yapılmazsa ceza yok, yalnızca "komşun kendi halletti". |
| 2026-12-15 | Spor alanları (Not 84) | 🏅 Spor grubu: basketbol sahası 1×1, tenis kortu 1×2 (uzun yapı), açık yüzme havuzu 2×2. Patika yeter, eğlence sayılır. Havuz mevsimlik (mayıs-eylül tam, kışın kapsam ×0.3, açılış ve kapanış haberi). Basketbol ve havuz 1950 ve sonrası; tenis her çağda (1900 çim kort). Rozet 🏅 Sporcu Şehir. |
| 2026-12-15 | Yaşayan şehir paketi aşamalı, oyun takvimiyle | Geri getiren şey (isimli komşular, günlük), öğrenme (takip, neden-sonuç, kumbara), yaşayan şehir (takvim olayları) tek pakette, 8 aşama; görüntü getiren her öğe ≤ 2 çizim çağrısı ve yalnızca etkinlikte sahnede. Sesler isteğe bağlı indirildiği için kayıt sayısı açılışı yavaşlatmaz. Seri/kaçırma baskısı yok. |
| 2026-12-15 | Takvim olayları veri satırı, oyun takvimiyle | `data/takvim.ts` (`TAKVIM`, takvim saati = ay × 24 + saat, iki aya yayılabilir); yeni olay eklemek veri satırı. Süsler yalnızca olay sürerken sahnede (en çok 900 parça tek InstancedMesh + ip + fişek noktaları: 3 çizim çağrısı). 23 Nisan 1929 öncesi yok (tarih doğruluğu). Yılın özeti Şehir Günlüğü (C) aşamasına kaldı. |
| 2026-12-15 | Otomatik kaydın önceki şehri yedeklenir | Kullanıcının İstanbul şehri kayboldu: tek oto yuvası, açılan başka şehir (yeni harita, adres, ikinci sekme) tarafından eziliyordu. Artık oto yuvasına farklı bir şehir (harita türü + tohum) yazılmadan önce eskisi `onceki` yuvasına taşınır (Şehrim’de "Önceki şehir (yedek)", yalnızca Aç); deneme şehri oto yuvasına hiç yazılmaz. Aynı şehrin iki sekmesi hâlâ birbirini ezebilir. |
| 2026-12-15 | Telefon düzeni ayrı bir arayüz değil, aynı HUD’un CSS kırılımı (Not 88) | Tek kod yolu; telefonda ikincil göstergeler 📊 ile açılır, görev kartı rozet olur. Yatay öncelikli, dik ekranda çevir önerisi. Ölçüt: `(max-width: 560px), (max-height: 460px)`; iPad bu aralığa girmez. |
| 2026-12-15 | Şehir Günlüğü saate bağlı, “dün” yerine “geçen ay” (Yaşayan şehir C) | Bir oyun günü bir ay olduğu için takvimle tutarlı dil. Kart yalnızca kayıtlı şehre dönüşte kendiliğinden açılır; oyun sırasında yeni ay yalnızca saatte 📰 işaretiyle duyurulur, akış bölünmez. Günlüğe kendiliğinden giren olaylar seçilmiştir (çözülen olay, görev, rozet, komşu, yeni açılanlar, çağ); haber balonunun hepsi değil. |
| 2026-12-16 | Bulvarda banket (Not 103, 1. parça) | Banket yalnızca bulvarda (`BANKET.turler`); sokak ve caddede çocuklar her yerden geçebilsin. Yaya bulvarı yalnızca yaya geçidinden, kavşaktan (en az 3 bağlantı) ya da yolun ucundan dolanarak geçer (`crossCost` sonsuz). Görüntüde kaldırım çizgisinde ince beton şerit + kırmızı dikmeler; kavşak, geçit ve köprü karelerinde çizilmez. Ek geometri bulvar kenarı başına birkaç kutu, ölçülebilir yük yok. Şehirlerarası yol aydınlatması ve paralı otoyol sonraki parçalar. |
| 2026-12-16 | Şehirlerarası yol aydınlatması (Not 103, 2. parça) | Ayrı yol türü yok: harita kenarından başlayıp bölgeye 2 kare yaklaşana kadar uzanan yol şehirlerarası sayılır (`sehirlerarasiYol`, tümleşik sayaçla). Lamba iki karede bir, kendiliğinden; kavşakta ve elle konmuş lambada atlanır. Yalnızca görüntü (oyuna etkisi yok, para tutmaz), çünkü çocuğun kurmadığı şeyin bedelini ödemesi anlamsız. Şehir büyüyünce lambalar kendiliğinden geri çekilir (bölge sürümü değişince yeniden çizilir). |
| 2026-12-16 | Otoyol ve ücret gişesi (Not 103, 3. parça) | Otoyol yeni yol türü 8 (hız 3.2, kapasite 10): yanına bina bağlanmaz (`binaYolu`), yaya hiç giremez ve geçemez, iki yanında banket ve beton orta refüj; nüfus 500’de açılır. Gişe (araç türü 9) otoyolun düz karesine konur; geçen araç ücret öder (görev araçları ödemez), sürücü ücreti rotasına süre gibi ekler (`GISE.sure`). Ücret tek ayar, bütçe kartında Ucuz/Orta/Pahalı: çocuk “çok para mı, çok araç mı” dengesini görür. Gişe karesinde araç %30 yavaşlar. Gelir geçişte gelir (gemi gibi), bütçede dünkü gelir tahmin olarak görünür. |
| 2026-12-16 | Üst geçit bir bütündür (Not 106) | Yık’ta havadaki tabla ve rampa zeminden önce yakalanır (ışın, tablanın yüksekliğinde kısa adımlarla yürür; yalnızca Yık seçiliyken ve haritada üst geçit varken). Rampa kareleri üst geçit katmanı sayılır; bir karesine dokununca bütün geçit vurgulanır ve kalkar, alttaki yollar kalır. |
| 2026-12-18 | İkonik yapı ayrıntısı (Not 121) | Şehirde tek olan ikonik yapılara ayrı üçgen bütçesi 5.000 (öteki binalar 1.500). Ayasofya 690 → 2.516 üçgen; sahneye etkisi %1’in altında, uzak görünüm gerekmez. Sonra Sultanahmet 4.616, Süleymaniye 3.620, Galata 1.506, Kız Kulesi 650; beşi birlikte ~12.900 (tek tek kurulur, aynı anda en çok bu kadar). |
| 2026-12-18 | Saraylar (Not 124) | Topkapı (2×3, patika yeter), Dolmabahçe (1×3 kıyı), Beylerbeyi (1×2 kıyı) yalnızca İstanbul’da, tek, gerçek yerinde turizm 1.5 kat. Kıyı + uzun yapı: kıyı denetimi bütün alana (`nearWaterArea` m). Kıyı saraylarında rıhtım modelin arkasında (−z), ön yüz yola bakar. |
| 2026-12-26 | Görev Modu yatırımında çağrı yeri ve hedef süre ilk istasyona göre kalır, kazanılan süre çocuğundur; yatırımlı şehrin rekoru ayrı | Hedefi yeni istasyona göre kısaltmak: çağrılar uzağa kayar, yatırım işe yaramamış görünürdü |
| 2026-12-26 | Yatırım köprüsünde ekip başına daha çabuk varılan bina sayısı gösterilir | Ortalama yol süresi: çoğu ekipte 1 sn’nin altında değişiyor, köprü hiçbir işe yaramıyor görünürdü |
| 2026-12-26 | Geniş yolda her ekibe en çok yarayan sokak, köprünün devamı ve bir zayıf sokak gösterilir | On üç sokağın hepsi: telefonda simgeler üst üste biner; yalnızca köprünün devamı: ölçümde istasyonun kendi sokağı daha çok yaradı |
| 2026-12-26 | Görev Modu şehri cihazda yatırım listesi olarak saklanır; rozet kazanılan süreye bakar ve karnede durur | Bütün şehri kaydetmek: hazır şehir düzelince eski kayıt eskide kalır; üç yatırım yapana rozet: yer seçimini ödüllendirmez; şehir albümü: o rozetler çocuğun kendi şehrine ait |
| 2026-12-26 | Yaya üst geçidi (SORULAR 230) yalnızca bulvar ve otoyolda; merdiven bulvarda kaldırıma, otoyolda kendiliğinden gelen patikaya iner; altındaki yol ya da patika değişince kalkar, parası geri gelir | Sokakta yaya zaten geçer; otoyolda iki yaka ilk kez yürüyerek birleşir, araçlar durmaz |
| 2026-12-26 | Yayalar eve döner (SORULAR 231): gece hedef hep ev; dönüş payı saatle artar; yayanın varışı ekonomiyi etkilemez | Gece dükkâna yürüyenler gerçekçi değildi; ekonomiye bağlamak dengeyi bozar ve çocuk nedenini göremez |
| 2026-12-26 | Üst geçidin asansörü ayrı ve ek ücretli; yalnızca asansörlü geçit “Herkes için” sayılır; asansörlü geçidin rota zahmeti daha az, ama geçiş süresi aynı | Merdivenin herkese yetmediğini çocuk kendi kararıyla görür |
| 2026-12-26 | Üst geçit yaya geçidinin yerine tek dokunuşla konur; danışman onu yalnızca kurulabildiği bulvar geçidinde önerir | Geçidin yanına önermek: yayalar yakındaki geçidi seçmeye devam eder, kuyruk azalmaz; önce Yık istemek: çocuk iki araç arasında kaybolur |
| 2026-12-26 | Bütün gün yalnızca izlenen tek kişi için, düğmeye basınca hesaplanır; gidilemeyen durak plandan çıkar | Herkese gün planı vermek: telefonda yük, görünmeyen kişiler için boşa iş. Planı olduğu gibi göstermek: kart gidilmeyen yeri gidilmiş sayıyordu |
| 2026-12-26 | Arabaların yönü de saate bağlı: gece %90 eve, gündüz gezi ve alışverişte dönüş payı saatle artar; yayalarla ortak `donusPayi` | Gece herkesi eve yollamak: gece vardiyası kaybolurdu. Yolculuk sayısını değiştirmek: trafik dengesi ve testler oynardı |
| 2026-12-26 | Danışman dar yolu kavşaktan kavşağa bütün gösterir, en çok 40 kare, kuyruk sürüyorsa kavşağın ötesine geçer | Tek kare göstermek: kuyruk yan kareye kayıyordu. Yolu kendiliğinden genişletmek: işi çocuk yapsın |
| 2026-12-26 | Deneme şehrinin kuzey-güney bağlantısı cadde | Araç tavanını yükseltmek: gecikme 3,8’e çıkıyordu. Bulvar: biraz daha iyi (1.480 yolculuk) ama şehirde hiç dar yer kalmıyordu |
| 2026-12-26 | Vapurun yeri simülasyonda, oyun saatinden hesaplanır (`sim/vapur.ts`); görüntü ve yolcular aynı tarifeyi okur. Vapur yolcusu trafik payını değiştirmez. | Yolcu vapurla aynı anda aynı yerde olmalı; ⏸ ve ⏩ kendiliğinden doğru çalışır, kayda alan eklenmez |
| 2026-12-29 | Kolay modlarda baraj, şehrin su kullanımının kurulu su gücüne oranıyla boşalır (0,5-1,25 kat) | Küçük şehir rahat etsin, büyüyen şehir yeni kaynak kurunca farkı görsün (SORULAR 274, 4. adım) |
| 2026-12-29 | Ekran dışındaki süsler çizilmez | Yeni ağaç ve çiçek ayrıntısına yer açılsın; görünüm aynı kalır (SORULAR 266, 1. adım) |
| 2026-12-29 | Süs ağacı ve çiçeğin türünü rengi belirler: kiraz, erguvan, mimoza, mor salkım; lale, papatya, lavanta, gül | Yakından bakınca tür tanınsın, oyuncuya yeni seçim yükü gelmesin (SORULAR 266) |
| 2026-12-29 | Kıyı taşı düz, kesme taş bir rıhtım; plajın kumu su çizgisinde ve yumuşak kenarla biter | Köşeli kareler suya taşıyordu, duvar boşta duruyordu (SORULAR 280) |
| 2026-12-29 | Çit ve taş duvar yürüyeni durdurur: meydanda etrafından dolaşılır, kordona ve patikaya konmaz | İçinden geçen insan görüntüyü bozar; dar yolun kapanması da oyuncuyu şaşırtır (SORULAR 278) |
| 2026-12-29 | Bir karede bitkinin yanında bir küçük süs durabilir; yıkma ve taşıma önce küçüğü alır | Bank ağacın altına konabilsin; tek dokunuş iki şeyi birden silmesin (SORULAR 279) |
| 2026-12-29 | Taş teras araziyi değiştirmez, üstüne çizilir; basamaklar bütün haritada aynı yüksekliktedir | Yol, su ve baraj hesapları aynı kalsın; ayrı ayrı boyanan teraslar birleşsin (SORULAR 278) |
| 2026-12-29 | Toplanma alanı bina değil tabeladır; çevresindeki 5×5 karenin boşluğu sayılır | Oyuncu alanı kendi parkı ve meydanıyla kursun, açık yerin önemini görsün (SORULAR 270) |
| 2026-12-29 | Toplananlar günlük yayalardan ayrı sayılır (en çok 60); toplanma kayda yazılmaz, tatbikat geri alma listesine girmez | Sokaklar toplanma sırasında boşalmasın; yarım kalan yürüyüş kayıt açılınca sorun çıkarmasın (SORULAR 270, 2. adım) |
| 2026-12-29 | Hazırlık satırı en çok +3; ilk sarsıntıda yalnızca öneri, eksi en çok −2 ve bir gün, 5-8 yaşta hiç yok | Önce öğretsin, sonra hatırlatsın; ceza gibi durmasın (SORULAR 270, 3. adım) |
| 2026-12-29 | Türkiye şehirleri 1. adım (SORULAR 254): İzmir haritası, yalnızca büyük boy; gerçek şehirler yeni şehir ekranında tek kartta. Üretici `scripts/sehir-harita.py`, veri `src/data/sehirler.ts`, kapatma `SEHIRLER.acik` | Şehirler tek tek ve kullanıcı onayıyla gelir. Yayınlanan harita verisi değişmez (kayıtlar araziyi veriden yeniden üretir), test özetle denetler |
| 2026-12-29 | İzmir'in ikonik yapıları (SORULAR 254, 2. adım): İzmir Saat Kulesi, Tarihî Asansör, Kadifekale; yalnızca İzmir haritasında, birer tane, patika yeter | İstanbul yapılarının kuralıyla aynı: gerçek yerine kurulunca turizm 1,5 kat |
| 2026-12-29 | Ankara haritası (SORULAR 254, 3. adım): Çubuk ve Ankara çayları, Mogan, Eymir, Elmadağ; `denizsiz` haritada gemi ve liman yok, bozkırda orman seyrek. "Yeni açıldı" haberi yalnızca bu haritada kurulabilenleri sayar | Denizi olmayan şehirde yük gemisi ve liman gerçeğe aykırı; çocuk kuramayacağı şeyin haberini almasın |
| 2026-12-29 | Ankara'nın yapıları (SORULAR 254): Anıtkabir, Ankara Kalesi, Birinci Meclis; sütun, burç ve kule sayıları gerçeğiyle aynı. Anıtkabir para, turist ve alkış getirmez, bayrağı 10 Kasım'da yarıya iner | Kullanıcı gerçeğe yakın istedi; anma yeri kazanç aracı olmasın |
| 2026-12-29 | Usta Başkan'da gerçek ekonomi: canlı ve durgun dönemler, devlet payı, yenileme payı; oyuncu her an basit ekonomiye dönebilir | Büyük şehirde gelirin yarısı artıyordu, para kararı kalmıyordu; zorlanan oyuncu da oyundan soğumasın (SORULAR 255) |
| 2026-12-29 | Başarı hibesi: son 24 ayın 22'sinde refah, su-elektrik, trafik ve kasa iyiyse yarım aylık gelir kadar ödül | İyi yönetimin karşılığı olsun; bir iki kötü ay emeği silmesin (SORULAR 255) |
| 2026-12-29 | Dünya fiyatı 70-130 arasında oynar ve hep 100'e döner; bekletilen malın vergisi de bekler | Karar anlamlı olsun ama beklemek bedava para vermesin; her ay %2 fire olur (SORULAR 255, 2. adım) |
| 2026-12-29 | Eksik ekmek ve mal dışarıdan alınabilir; kart bunu kendi üretiminin bedeliyle yan yana gösterir | Fırsat maliyeti görünsün: tarla ucuz ama yer ister (SORULAR 255, 2. adım) |
| 2026-12-29 | Birikim faizi yalnızca bütün ay hesapta duran paraya gelir; kasa boşalırsa eksik önce birikimden tamamlanır | Yatırıp hemen çekmek kazanç olmasın, birikim dururken hediye destek harcanmasın (SORULAR 255, 3. adım) |
| 2026-12-29 | Gerçek ekonomide tek kredi yeri Birikim sekmesidir; tutar ve vade seçilir, oran borcun gelire payıyla artar. Durgun ayda eksi bütçe tek başına engel değildir | İki kredi sistemi olmasın; geçici açık için borçlanmak öğretici ve gerçekçi (SORULAR 255, 3. adım) |
| 2026-12-29 | İşsizlik durgunlukta artar ve refahı en çok 5 puan düşürür; sosyal yardım bunu karşılar ama bütçeyi zorlar | İki iyi şey arasında gerçek bir seçim olsun; yardımın yalnızca bir kısmı vergi olarak döner (SORULAR 255, 4. adım) |
| 2026-12-29 | Devletin şartlı desteği yapının yarısını, yapı kurulunca öder; söz tutulmazsa ceza yok, yeni teklif geç gelir | Karar “bu yapı planıma uyuyor mu, bakımını ödeyebilir miyim” olsun (SORULAR 255, 4. adım) |
| 2026-12-29 | Teşvik: seçilen türün (istenirse yalnızca bir bölgenin) iş yeri vergisi bir yıl yarıya iner, o türe istek biraz artar; yarıda kesilmez | Karar verip sonucuna bakmak öğretir; sonuç kartı “teşvik olmasa da gelecekti” sayısını tahmin olarak gösterir (SORULAR 255, 5. adım) |
| 2026-12-28 | Su kartındaki tahmin ortalama yağışla hesaplanır, oyunun gerçek gelecek havasını göstermez; gereken baraj kurak yıla göre ve %20 payla bulunur | Zar önceden görülseydi kurak yaz sürpriz olmaktan çıkar, yedek plan yapmanın anlamı kalmazdı (SORULAR 274, 3. adım) |
| 2026-12-28 | İstek bütün şehir için kalır; istek kartındaki “📍 Nereye?” en çok 3 uygun yeri parlatır ve nedenini söyler, kuralları değiştirmez | İnsan şehre taşınır, semte değil; oyuncunun eksiği istek değil yer bilgisiydi (SORULAR 277) |
| 2026-12-28 | Oylama tek mahallede olur; kazanan o mahallenin içine ya da en çok 3 kare dışına kurulunca sayılır. Mahallede yeri olmayan yapı oylanmaz | Büyük haritada “hangi mahalleye?” belli değildi, 📍 iki semtin arasına düşebiliyordu (SORULAR 277) |
| 2026-12-28 | Usta Başkan'da yağmur suyu deposu yalnızca 4 kare yakınındaki çatılardan toplar, depolar çatıları paylaşır; 20 çatı dolu sayılır | Deponun yeri önemli olsun; 30 çatıya oyunda ulaşılamadığı ölçüldü (SORULAR 274) |
| 2026-12-28 | Kalkışı kaybolan parmak bir sonraki dokunuşta listeden silinir | Telefonda çevirme takılı kalıyor, araç çizmiyordu; sayfa yenilenene kadar düzelmiyordu (SORULAR 276) |
| 2026-12-28 | WebGL 2 yoksa açılış ekranı nedenini ve çözüm yolunu yazar; denetim oyun kodundan ayrı, `index.html` içinde durur | Eskiden “Şehrin hazırlanıyor” yazısı kalıyor, 25 saniye sonra yanlış yere internet suçlanıyordu (SORULAR 275) |
| 2026-12-28 | Su yönetimi 1. adım (yalnızca Usta Başkan): yer altı suyu 3 kuleye yeter, arıtma yazın azalır, her baraj ayrı depodur ve şehir yalnızca eksik kalanı çeker | 7 ucuz kule her şehre yetiyordu, baraj hiç gerekmiyordu. Var olan şehirlere bir yıl geçiş (SORULAR 274) |
| 2026-12-28 | Baraj gölü 2. adım: göl doluluğa göre yükselir ve çekilir | Doluluk yalnızca kartta bir yüzdeydi; çocuk kuraklığı ve yağmurun etkisini artık şehirde görüyor. Denge değişmedi (SORULAR 269) |
| 2026-12-28 | Baraj gölü 1. adım: duvar suya bakar, arkasına göl yatağı kazılır; göl kareleri barajındır | Baraj suyu kendi kutusundaydı. Yalnızca doğal vadiyi kapatmak çoğu haritada yer bırakmıyordu; yatağı kazmak kıyıların yaklaşık yarısından çoğunda çalışıyor (SORULAR 269) |
| 2026-12-28 | Balık ekmek teknesi doğrudan kıyıdaki su karesine konur, kıyı çizgisine paralel durur; vapur ve gemi yolu ondan önce gelir | Seç, taşı, yık ve kayıt kendiliğinden çalışsın; ulaşım kesilmesin (SORULAR 273) |
| 2026-12-28 | Çay bahçesi bütün kareyi kaplar; meydanda çevresinden yürünür, kordonun üstüne değil yanına konur | Masaların içinden yürünmesin, tek kare genişliğindeki kordon kesilmesin (SORULAR 272) |
| 2026-12-28 | İstanbul haritasında vapur iskeleleri çinili taş ve ahşap salonlu; hattın iki ucu farklı | Gerçek iskeleler şehrin simgesi (kullanıcı notu 271). Kendi çizimimiz, şirket adı ve logosu yok; yolcu yolu ve tarife değişmedi |
| 2026-12-28 | Simit tezgâhı, kestaneci ve kedi evi bütün haritalarda; süs çekmecesinde “İstanbul” grubunun yerini “Sokak” aldı | Bu nesneler Türkiye'nin her şehrinde var (kullanıcı notu 268). İstanbul grubu yalnızca oraya özgü nesne gelince döner |
| 2026-12-28 | Sahil yolu ayrı bir yol düğmesi; çizilen yol sıradan caddedir. Kıyıdan 2-3 kare içeriden gider, dönüş 4 kare yol kadar pahalıdır, en çok 4 kare suyu düz köprüyle geçer; bina, bölge, süs, patika ve raya dokunmaz | Birebir izleyen yol iki karede bir dönüyordu; araya kordon da sığsın. Köprü olmadan dere ağzında yol kesiliyordu |
| 2026-12-28 | Kordonda ve kıyı taşında yürünür; gezi saatlerinde yayaların %15'i su kenarına gelir ve orada birkaç tur atar. Fırtınada yeni gelen olmaz | Kıyı taşının ipucu “Yürüyüş yolu olur” diyordu ama kimse yürümüyordu. Bedeli ölçüldü: deneme şehrinde biten yolculuk yaklaşık %2 azalır |
| 2026-12-28 | Kordonun iki çeşidi (Yeşil, Sade) iki ayrı süs düğmesi oldu; ikisi de aynı zemini kurar. Kordona dokununca eğriye en yakın kare seçilir | Ayrı bir ek seçici telefonda çekmecenin kapanma kuralıyla çelişirdi. Eğri kareden 0,4 kareye kadar kayar, düz kare seçimi feneri ıskalardı (SORULAR 267) |
| 2026-12-28 | Kestaneci yılın her ayında tezgâhta: ekim-mart kestane, öteki aylarda közde mısır | Yazın boş duran tezgâh çocuğa bozulmuş gibi görünür; mevsimi de anlatır. Yalnızca görüntü, etkisi her ay aynı |
| 2026-12-28 | Bando çalan bayramda düğün konserden sonra (16-19) çıkar, bando yoksa her zamanki saatte | Konvoy 3-5 saat sürüyor: yalnızca konser saatini kapatmak yetmezdi, 12’de çıkan konvoy 14’teki konsere sarkardı. Düğün yılda 1-2’den yaklaşık 3’e çıktı |
| 2026-12-28 | Kıyı seti ayrı katman (yol, süs ve zeminle aynı karede durur); önlemler kayda yazılmaz, şehirde görünen setten, ağaçtan ve depodan hesaplanır; iki önlem yolu bütünüyle korur | Su basan yollar zaten kıyıdaki yollar: set zemin olsaydı tam gereken yere kurulamazdı. Üçünü birden istemek pahalı, biri yetseydi seçim kalmazdı |
| 2026-12-28 | Su basan yer en uzun değil en işlek kıyı yolu; kapatılınca mahalleyi yalnız bırakacak yer hiç seçilmez; ceza en çok günlük gelirin %5’i | Kimsenin geçmediği yolda karar anlamsız, çaresi olmayan yerde ceza haksız olurdu; duyurulmamış fırtına kimseyi cezalandırmaz |
| 2026-12-28 | Fırtınada vapur iskelede bekler, tarifesi aynı iskeleye gelince sefere katılır; durdurmayan oyuncu para değil bir gün 2 refah puanı kaybeder | Vapur hiç sıçramaz, bekleme süresi saklanmaz; ceza hissedilir ama şehri zora sokmaz |
| 2026-12-28 | 12+ fırtınası yeni bir zar değil: en az iki dilim süren yağış, yılda en çok iki; önce bayrama değmeyen seçilir, şimşek çakmaz | Hava tohumdan geldiği için tahmin hep tutar; yanıp sönen ışık bazı oyunculara dokunur |
| 2026-12-28 | Ambulans en yakın sağlık yapısından çıkar (hastane ya da sağlık ocağı); hastanenin işareti mavi H, ambulansınki kalp | Küçük şehir ve köy de yardım alsın; kırmızı haç korunan bir işaret |
| 2026-12-28 | Köyün ihtiyaç listesine sağlık ocağı girdi; daha önce kutlanmış köy ödülünü korur, ocak orada yalnızca öneri | Güncelleme çocuğun kazandığı ödülü geri almasın |
| 2026-12-28 | 2. seviye eve sağlık ocağı yeter, 3. seviye ev hastane ister. Hastane, ocağın işini de görür | Küçük şehir 🪙2.500’lük hastaneye mecbur kalmaz; kurulu şehirde hiçbir ev ihtiyacını kaybetmez, hastane de gereksizleşmez |
| 2026-12-28 | Bandonun marşı kayıt değil, kodla çalınan özgün bir ezgi; çalarken arka plan müziği susar, ses paneline ayrı “Bando” kanalı geldi. Bando ve izleyiciler yalnızca görüntü | Telif ve dosya boyu derdi yok; iki ezgi üst üste binmez. Trafik, yaya sayısı ve kayıt etkilenmez |
| 2026-12-28 | Kent meydanı yeni bina değil, var olan parçaların birlikteliği: içinde 3×3 dolu alan olan taş, simge ve yol bağlantısı. Var olan meydan sayılır, görev istenmez | Oyuncunun eski meydanı boşa gitmez; ince uzun taş yol meydan sanılmaz. Meydan yaya ve trafik kurallarını değiştirmez |
| 2026-12-28 | Mahya ışıkları yalnızca görüntü; tarihi saatten hesaplanır, kayda yazılmaz. 1929’dan önce yazı yerine resim | Ramazan her yıl kayar, basit formül yeter (en çok 1 gün fark). 1900 çağında Latin harfli mahya tarihe aykırı olurdu |
| 2026-12-27 | 10 Kasım 09.05’te yalnızca araçlar değil bütün simülasyon 10 gerçek saniye durur | Yalnızca araçlar dursaydı arkadan yeni araçlar çıkar, tıkanma olurdu. Tören, saat tikine bağlıdır: hız düğmesi kısaltmaz, kayıttan açılınca yinelenmez |
| 2026-12-27 | Gün yalnızca önemli günlerde yazar; öteki aylarda ay ve yıl | Bir oyun günü bir ay: ilerleyen gün, güneş bir kez batarken 30 kez değişiyor ve gece-gündüzle uyuşmuyordu (kullanıcı fark etti) |
| 2026-12-27 | Kurma aracında yalnızca yapıların karı çekilir, yer ve ağaç karlı kalır | Bütün karın kalkması mevsim değişmiş gibi görünüyordu; bilgi taşıyan yalnızca binaların rengi (SORULAR 261) |
| 2026-12-27 | 12+ yaşta kuş yuvası ve çiçek sulama yok, hayvan olayları yarı yarıya seyrek | Büyük oyuncuya küçük yaşın olayları çok geliyordu; barınak ve karakolun işi olduğu için hayvanlar tümden kalkmadı (SORULAR 260) |
| 2026-12-27 | Vapura yürünerek ulaşılan bütün karadan yolcu gelir; uzak bina uzaklığın karesiyle seyrekleşir | Tek bina bile yolcu göndersin istendi; bütün uzak evler tam sayılsaydı trafik olduğundan rahat görünürdü (SORULAR 258) |
| 2026-12-27 | Olayların saati var: sergi gündüz, elektrik kesintisi akşam ve gece; aciller her saat | Gece 2.30’da okul sergisi inandırıcı değildi; gece yalnızca iki özel olay olduğu için olay da seyrekleşir (SORULAR 259) |
| 2026-12-27 | Bisikletli virajda çeyrek daire izler, yeşil şerit de aynı yayda | İkisi aynı geometriden gelince bisikletli şeritten çıkmaz ve sıçramaz (SORULAR 257) |
| 2026-12-27 | Araç yatarken döndürülmez, gövdenin üstü kaydırılır | Döndürülseydi tekerlekler bir yanda yola gömülür, öteki yanda havada kalırdı (SORULAR 250) |
| 2026-12-27 | Virajda gövdenin ortası şeridi izler, arka tekerlek peşinden gelir | Şeridi ön tekerlek izleseydi uzun aracın arkası dar dönüşte kaldırım köşesine çıkardı (SORULAR 250) |
| 2026-12-27 | Araçlar gerçek yerini 0,24 sn gecikmeyle izler, ileriyi tahmin etmez | Tahmin, araç durunca geri zıplatıyordu; gecikme her araçta aynı olduğu için kuyruk bozulmaz (SORULAR 250) |
| 2026-12-27 | Yavruyu bulan komşu açıkta bekler, yavru giderken el sallar | Eski yeri yandaki evin duvarına gömülüydü, hareketi görünmüyordu (SORULAR 249) |
| 2026-12-27 | Kedi sahibi beklerken seslenir, kedi gelince eğilip sever | Kavuşma sahnenin asıl anı; çocuk işin neden yapıldığını görsün (SORULAR 249) |
| 2026-12-27 | Sedyenin tutma kolları var; görevli sedyenin ucuna yaklaştıkça kolu tutar, uzaklaşınca bırakır | Ayrı zaman çizelgesi gerekmez, sahne değişse de el doğru yerde kalır (SORULAR 249) |
| 2026-12-27 | Yangın hortumu görevlilerin ellerinden geçer, su lansın ucundan çıkar | Hortum havada durmasın; hortum duruşu izler, tersi değil (SORULAR 249) |
| 2026-12-27 | Olay yerinde her işin kendi hareketi ve aleti var; duruş kişi başına dört sayı, uzuvları ekran kartı döndürür | İş görünsün, yük artmasın; önce su ekibi, beğenilirse ötekiler (SORULAR 249) |
| 2026-12-27 | Vapur hattı kurulunca yolcu gelemiyorsa tek neden söylenir: önce yol, sonra ev, sonra karşıda iş yeri | Çocuk üç eksiği bir anda duymasın, sırayla tamamlasın (SORULAR 247) |
| 2026-12-27 | Kedi evinin kedileri sokak kedilerinden ayrı sayılır (şehirde en çok 24, ev başına 3); patikadaki tezgâh ve ev patikanın uzanmadığı kenarda durur | Kedi evi koymak sokaktaki kedileri azaltmasın, kuzey-güney patikada yol kapanmasın (SORULAR 245) |
| 2026-12-27 | Süs çekmecesinde 🌉 İstanbul grubu yalnızca İstanbul haritasında: telefonda sekme, bilgisayarda başlık. İlk nesne simit tezgâhı | Hizmetler çekmecesiyle aynı düzen; öteki haritalarda Süs çekmecesi hiç değişmez (SORULAR 245) |
| 2026-12-27 | İstanbul nesneleri üç kategoride: kendiliğinden gelenler (menüde yok), sokak nesneleri (Süs içinde İstanbul sekmesi), büyük yapılar (Hizmetler). İlk nesne klasik vapur | Çocuk aynı şeyi iki menüde aramasın; vapur için yeni düğme gerekmesin. Şirket adı ve arması izin istediği için konmadı (SORULAR 245) |
| 2026-12-27 | Her raylı hat kalkış aralığı tutar: gar, harita kenarı ya da iki uç durak; araç sayısı değişmez | SORULAR 243: üst üste binen araçlar durağı uzun süre boş bırakıyordu; `SEFER.aralikHep: false` eski hâli getirir |
| 2026-12-27 | Tren seferleri: gar ilk çıkış ve son varış, durak uğrak yeri; gar yoksa kenara uzanan raydan şehir dışından gelir; gardan ve kenardan kalkışlar aralıklı | SORULAR 241, kullanıcının kuralı; garı ve dış bağlantısı olmayan hat değişmez, `SEFER.acik: false` eski hâli getirir |
| 2026-12-27 | Tren garı ve garın yolcu etkisi (SORULAR 240) | Gar istasyonun yolcu alanını 4 → 7 kareye, perondaki yeri 6 → 12 kişiye çıkarır; tren sayısı aynı. Sırtı rayda kalır, istasyonu kendisi açar, yolcu garın içinden geçer. `GAR.acik` ile kapanır. |
| 2026-12-27 | Haydarpaşa Garı yola değil denize döner (`denizeBak`), raysız da kurulur; kare olmayan yapılar yarım tur döner | SORULAR 239: deniz cephesi yapının tanınan yüzü; çeyrek dönen uzun yapı komşu kareye taşıyordu |
| 2026-12-27 | 🚌 Otobüslerim: varsayılan “Kendiliğinden”; “Ben yöneteyim”de pay karşılanan istekle azalır, kendiliğinden sayının payını geçmez; otobüs başına günlük 40, her belediyenin ilk 2’si bedava; `OTOBUSLERIM.acik: false` kapatır | SORULAR 233: eski şehirler değişmesin, fazla otobüs trafiği düzeltiyormuş gibi görünmesin |
| 2026-12-27 | Durakta en çok 8 kişi görünür, kart gerçek sayıyı yazar; her evin payı günde bir kez gider, bir kez döner; `DURAK_TALEP.acik: false` eski hâli getirir | SORULAR 233: sayı gerçek olsun, telefon yorulmasın; trafik payını bu adım değiştirmez |
| 2026-12-27 | Aktarma: yolcu en çok 3 kez biner, duraklar arası en çok 6 kare yürür; yalnız aktarmayla işe ulaşan durak yarım sayılır; `AKTARMA.acik: false` eski davranışı getirir | SORULAR 236: evi olmayan iskele otobüsle beslensin, öbür yakaya ve köye ağla gidilsin; her adım kapatılabilir olsun |
| 2026-12-25 | Kendi şehrinde yönetilen çağrı olağan olayın yerine gelir, kart kendiliğinden açılmaz, bakılmazsa ekip gider | Kartı hemen açmak: çocuk yol çizerken işi bölünürdü. Ek olay üretmek: haber kalabalığı artardı |
| 2026-12-25 | Oyundan ana ekrana dönüş Ayarlar ve Şehrim panelinin üstünde; sayfa yenilenmez, şehir arkada bekler | Ekrana ayrı bir 🏠 düğmesi: telefonda yer dar, çocuk yanlışlıkla basardı |
| 2026-12-25 | Günlüğün selamı ekrandaki şehir saatine uyar; kaydı olmayan selam atlanır | Cihazın saatine uymak: gökyüzü gündüzken “İyi akşamlar” derdi |
| 2026-12-25 | Kontrol odası: canlı pencere saniyede 10 kez çizilir, açılıp açılmayacağına her cihazda oyunun kendi hız ölçümü karar verir | Pencereyi her karede çizmek: şehir iki kez çizilir, yük iki katına yaklaşır |
| 2026-12-25 | Başlangıç ekranı harita: düğmeler hazır bir resmin üstünde küçük şehirler gibi durur, yaş altta hep görünür | Haritayı canlı çizmek: açılışta ikinci bir şehir yüklenirdi |
| 2026-12-25 | Bisikletle gez: bisikletli kendisi ilerler, çocuk kavşakta yön seçer; ödül kutlama ve yerel sevinç, para ve süre yok | Tuşa basılı tutarak sürmek: telefonda yorucu |
| 2026-12-25 | Olay sahneleri kendi şehrinde de oynar; sığmayan yerde olay eskisi gibi çözülür, ev ya da yer zorlanmaz. Yardım sahneyi gerçekten hızlandırır | Sahne sığan evleri seçmek: olaylar hep aynı sokaklarda çıkardı |
| 2026-12-25 | Görev Merkezi'nde “Gönder” hiç kilitlenmez, eksik olanı söyler; yarım yol en kısa yoldan tamamlanır | En hızlı yolla tamamlamak: yol seçmenin anlamı kalmazdı |
| 2026-12-25 | Yangın ve sızıntı sahnesi kalan işe bağlıdır (alev, duman, su birikintisi iş azaldıkça küçülür); hasta, kedi ve yavru sahnesi her işin kendi süresine bağlıdır. Bütün çağrılar yola bitişik, önü düz üç kare olan yerden gelir | Hepsine aynı süre: az ekiple uzayan yangında alev erken sönerdi |
| 2026-12-25 | Canlı kamera ayrı bir çizim değil, aynı kameranın yakın bakışı; önünü bina kapatmayan açıyı kendisi seçer. Hasta, yavru ve sokak çağrılarında her ekip ayrı işle ilgilenir; destek yalnızca sırası gelen ekipten önce yetişecekse önerilir | İkinci pencere çizim yükünü artırır. İki ambulans aynı hastayı hızlandırmaz; işe yaramayan desteği önermek çocuğa yanlış öğretir (SORULAR 219) |
| 2026-12-25 | Görev Merkezi: üst üste çağrılar (SORULAR 160) | Yeni çağrı çocuğun baktığı ekranı değiştirmez, yalnızca haber verir; hangisine bakacağına çocuk karar verir. Bekleyen çağrının hedef süresi uzar: baskı hafif kalsın. Türler ve yerler ayrıdır. Rekor yaş aralığı başına tutulur. |
| 2026-12-25 | Görev Merkezi vardiyası (SORULAR 160) | 4 çağrı ve aralarında 20-40 sn sakinlik: peş peşe olay sıkar. Ara boş geçmesin diye haber gelir ve ekip hazır bekletilir. Hedef süre merkeze göre hesaplanır, hazırlığın kazancı çocuğa kalır. Mod hep gündüz geçer: geniş yol seçilebilsin. |
| 2026-12-25 | Görev Merkezi’nde rota kavşak kavşak çizilir (SORULAR 160) | Oyun yolu en hızlı biçimde tamamlayınca karar çocuğun olmuyordu. Kestirme isteyen uzağa dokunabilir, oyun oraya en kısa (en hızlı değil) yoldan gider. |
| 2026-12-25 | Görev Merkezi 1. adım (SORULAR 160) | Üç ayrı yıldız (yol, ekip sayısı, süre): çocuk neyi iyi yaptığını görür. Geç kalmak görevi bozmaz. Büyüklük sayıyla söylenmez, ihbardan anlaşılır. |
| 2026-12-25 | Görev aracının rotası kalabalıktan kaçmaz (SORULAR 218) | Siren kuyruğa takılmadığı hâlde rota doluluğu sayıyor, yol gereksiz uzuyordu. Yol kuralları ve yokuş geçerli. |
| 2026-12-25 | Banka uyarısı üç yapıyı sayar, halka en kısa menzilliye göre (SORULAR 217) | Söylenen her seçenek halkanın içinde gerçekten işe yaramalı |
| 2026-12-25 | Meydana kar hafif ve öbekli (SORULAR 216) | Tam örtü taş desenini siliyordu; üstünde yürünen yerin çimden farklı durması da doğal |
| 2026-12-25 | Meydan taşı deseni gölgelendiricide çizilir (SORULAR 215) | Taş taş model büyük meydanda on binlerce üçgen eder; desen ek çizim istemez ve uzakta yumuşatılabilir |
| 2026-12-25 | Stadyum ışığı gerçek lamba değil, toplamalı tek model (SORULAR 213) | Gerçek ışık kaynağı ekrandaki her yüzeyi pahalılaştırır; bu yöntem maç yokken sıfır, varken en çok birkaç çizim |
| 2026-12-25 | Ebeveyn özetinde konu yalnızca kanıttan çıkar, “öğrendi” denmez (SORULAR 212) | Oyun dersin bittiğini bilir, öğrenildiğini bilemez; ölçemediğimiz yerde yargı yerine sohbet sorusu |
| 2026-12-25 | Ebeveyn özeti: işler `GeriAl` kapısında sayılır, yalnızca cihazda, son dört hafta (SORULAR 212) | Tek sayım yeri olunca hiçbir araç unutulmaz, geri alınan iş kendiliğinden düşer. Süre yorumsuz; çocuk da özetten haberdar |
| 2026-12-25 | Bütçeli ↔ serbest iki yönlü; serbestte kasa ve kredi donar (SORULAR 211) | Çocuk emek verdiği şehri bırakmak zorunda kalmasın; ama gidip gelmek bedava para ya da borçtan kaçış olmasın |
| 2026-12-25 | Taraftarlar yalnızca hayat katar, ek para getirmez (SORULAR 210) | Bilet geliri maçta zaten var; ikinci kez saymak bütçe dengesini bozardı. Yaya tavanı artmaz: taraftar, yeni çıkacak yayaların bir kısmının yerini alır |
| 2026-12-25 | Uydunun faydaları para değil bilgi verir: hava tahmini, haziranda kurak temmuz uyarısı, tepeden şehir fotoğrafı (SORULAR 207) | Çocuk bilimin işe yaradığını görür; hava tohumdan hesaplandığı için tahmin hiç yanılmaz. Oyunda bir gün bir ay olduğu için “yarın” denmez, sabah/öğlen/akşam ve ay adı yazılır |
| 2026-12-25 | Geri sayım düğmesine basılınca uydu hemen “gökte” kaydedilir; kalkış 13 gerçek saniyelik bir gösteridir ve oyun hızına bağlı değildir. Kalkışta rampa yıkılmaz, geri al çalışmaz, haberler bekler (SORULAR 207) | Kalkışın ortasında sekme kapansa da emek kaybolmaz; hızlı oyunda da gösteri kaçmaz |
| 2026-12-25 | Uydu üç aşamada yapılır; aşamayı çocuk başlatır, başlayan aşama kesilmez, eksik varsa (yol, üniversite, elektrik) bekler ve geri gitmez. Merkez yıkılsa da emek silinmez; geri al ilerlemeyi ve ödenen aşamayı değiştirmez (SORULAR 207) | Uzun bir işin emeği tek yanlış dokunuşla kaybolmamalı. Kartta kalan süre yazmaz: oyun saati gerçek saat sanılıyordu, çubuk yeter |
| 2026-12-25 | Düğün konvoyu gerçek araçlardan oluşur; öndeki, arkadaki uzak kalınca yavaşlar ama hiç durmaz. Trafik puanına ve vazgeçen yolculuk sayısına girmez. Son konvoyun ayı kayda yazılır (`dugun`). | Deneme şehrinde 10 koşuda konvoylu 152-155, konvoysuz 152-160 sefer: fark dalgalanmanın içinde. Durup bekleyen konvoy arkasını kilitlerdi. |
| 2026-12-25 | Kayıp kediyi çocuk bulur, ekip kartı bu olayda açılmaz; polis yedekte kalır (SORULAR 208) | Aynı dokunuş iki iş yapamaz. Süre dolunca polis bulduğu için kaçırma baskısı yok |
| 2026-12-25 | Hikâye için yeni olay türü eklenmez; var olan olay mevsime göre değişir (SORULAR 208) | Ölçümde normal hızda yaklaşık 18 saniyede bir haber çıkıyor; eksik olan olay sayısı değil, izlenebilirlik |
| 2026-12-25 | Fotoğraf paylaşma penceresiyle değil, yalnızca cihaza indirilerek verilir (SORULAR 206) | Paylaşma penceresi çocuğu mesajlaşma uygulamalarına bir dokunuş uzağa getirirdi |
| 2026-12-25 | Çağ geçişi fotoğrafları oyuncunun kamerasını oynatmadan, aynı yerden ve aynı saatte çekilir (SORULAR 206) | Kendiliğinden olan bir şey çocuğun elindeki işi bölmemeli; saat farklı olsaydı çocuk çağı değil ışığı karşılaştırırdı |
| 2026-12-25 | Fotoğraflar şehir kaydından ayrı durur ve depoda şehir kaydına yer bırakır (SORULAR 206) | Fotoğraf hoş bir ek, şehir ise çocuğun emeği; depo dolarsa vazgeçilen fotoğraf olmalı |
| 2026-12-24 | Eski çağ ve köyde yeni biçimler boş tip numaralarına kondu (Not 105) | Numarası boş olan binalar zaten ana biçime düşüyordu; yalnızca onlar değişir, çocuğun şehrindeki öbür evler aynı kalır |
| 2026-12-24 | Akademi rozetinin en üst katı 4 ders (SORULAR 94) | Beşinci ders (Akıllı Işık) 1900 ve 1950’de yok; eşik 5 olsa o çağların çocuğu rozeti tamamlayamazdı |
| 2026-12-24 | Kaçak, şikâyet eden binanın borusunda birkaç kare içinde çıkar (SORULAR 94) | Çocuk şikâyetten yola çıkıp boruyu izler ve yakında bulur. Bütün şehre rastgele dağıtmak aramayı uzatırdı; ders bitince yeri haritada da görünür, ödülü budur |
| 2026-12-24 | Boru döşenmez, yolun altından kendiliğinden geçer ve yalnızca gösterilir (SORULAR 94) | Elle döşeme yolu ikinci kez çizmek olur ve eski şehirleri susuz bırakır. Su kuralı kapasite olarak kalır; yola uzak bina susuz sayılmaz, kesik çizgili hatla gösterilir |
| 2026-12-24 | Kısa turlar ve bütün dersler tek 🎓 Öğren kartında; Ayarlar’dan ve albümden açılır, yeni üst düğme yok | Dersler menülere dağınıktı, çocuk tesadüfen buluyordu; üst şerit telefonda zaten dolu |
| 2026-12-24 | Menü cümlesi ilk açılışta bir kez okunur, kurmayı durdurmaz; öğeye dokununca ya da menü kapanınca kart da kapanır; şehri olan oyuncuda kapalı başlar | Yeni çocuk menüyü merak ettiği anda öğrensin, bilen oyuncu ise rahatsız olmasın |
| 2026-12-24 | İlk adımlar yön söylemez, yapılacak yeri parlatır; menü başka araçla açıldıysa çekmecedeki doğru araç parlar, sıra haritaya gelince telefonda çekmece kapanır | Düzen cihaza göre değişiyor; “soldaki kart” telefonda yanlıştı ve açık çekmece haritayı örtüyordu |
| 2026-12-24 | Açılış ekranı yalnızca yükleme sürdükçe görünür, bekletme süresi yok; 25 saniyeyi aşarsa “Yeniden dene” düğmesi çıkar | Çocuk boş sayfa görmesin ama gereksiz de beklemesin |
| 2026-12-24 | Yıl sonu kupası tek final maçıyla değil, yıl içindeki galibiyet sayısıyla kazanılır (4, yüzmede 2); takım kartında 🏆 n/4 olarak görünür | Bir yılın emeği tek zara bağlı kalmaz, çocuk hedefe ne kadar kaldığını görür; havuz yalnızca yazın açık olduğu için yüzmenin eşiği düşük |
| 2026-12-24 | Maçın sonucu şehrin tohumundan ve günden hesaplanır; şans var ama güç belirleyici, en zayıf takım da kazanabilir, en güçlü de kaybedebilir | Kaydet-yükle ile sonuç değişmez; çocuk hem çabanın işe yaradığını görür hem yenilgiyi olağan karşılar |
| 2026-12-24 | Takım kurmanın şartı bozulunca emek durur ama silinmez; yüzme takımı 4 ayda kurulur | Çocuk kısa bir aksaklık yüzünden aylarca emeğini kaybetmesin; havuz yılda yalnızca 5 ay açık |
| 2026-12-24 | Çocuk iki ayar yerine tek soruda üç oyun türünden birini seçer; yaş yalnızca öneriyi belirler | İki ayarın farkını çocuk anlayamıyor; üç birleşim zaten yaş seçiminde vardı, dördüncüsü (Sim + Serbest) zayıf |
| 2026-12-24 | Yardım düzeyi (Arcade / Sim) cihaza değil şehre aittir | Sim yalnızca ipucunu değil kuralları da değiştiriyor; bir şehirdeki seçim başka şehri zorlaştırıyordu |
| 2026-12-24 | Kenarı kesilebilen simgede el ve fırça ortadaki %80’lik dairede kalır | Oyunun fikri boyayarak kurmak; cihaz simgeyi daireye kesince bu fikir kayboluyordu |
| 2026-12-24 | Fabrikanın ürünü bahçesinde durur, çatısında değil; fabrikayı baca, silo, tank, vinç ve gri çatı anlatır | Çatıdaki nesne dükkânın işareti (SORULAR 195). Aynı işaret iki türde olsaydı çocuk ikisini karıştırırdı |
| 2026-12-24 | Tren ve metro dönüşü kendiliğinden genişler (yarıçap 1,2 kare); oyuncu yine kare kare çizer, tramvay dar döner | 1,2 kare, balastın ray karelerinden taşmadığı en büyük yarıçapa yakın; yandaki bina, ağaç ve yol etkilenmez, eski kayıtlar da kendiliğinden güzelleşir |
| 2026-12-24 | Bina kartındaki kazanç sabit değil, o günkü gerçek katkıdır ve bütçe kartındaki vergiyle tutar; serbest oyunda görünmez | Sabit sayı, çalışan yokken de fabrika dizmeyi öğretirdi. Nedeniyle birlikte yazınca oyuncu ev ve iş dengesini öğrenir |
| 2026-12-24 | 29 Ekim ayrı süsle kutlanır: ay yıldızlı bayrak kodla ve kanundaki oranlarla çizilir, iki yüzünden de doğru okunur; 1925 öncesinde yok, armağan yok | Bayrak yanlış ya da ayna görüntüsünde olmamalı. Armağan Çocuk Bayramı’na özel kalır, bayramlar birbirinden ayrılır |
| 2026-12-24 | Her dükkân modeli ne sattığını gösteren büyük bir nesne ve çizgili tente taşır; apartmanlarda hiçbiri yoktur | Okuma bilmeyen çocuk dükkânı ilk bakışta ve her yönden tanır (cephe arkadan görünmez, çatı görünür). Var olan modele eklenir, yeni çizim çağrısı yok |
| 2026-12-24 | Leylekler yuvarlak hatlı ve gerçekten kanat çırpar; uzak için ayrı sade model yok | Bütün sürü 9.620 üçgen ve tek çizim; ikinci model kazançtan çok karmaşıklık getirirdi. Kanat köşe gölgelendiricisinde bükülür, işlemci leylek başına yalnızca iki açı yazar |
| 2026-12-24 | Doğa planı koruluk olabilir: ağaç bol, park dışında bina yok; temiz havası bir kare daha uzağa ulaşır, yürüyüşe gelinir. Orman dikme önerisi Doğa bölgesini önce seçer | Korunan ormanın çevresine iyi geldiğini öğretir. Yeni mutluluk eki değil var olanın menzili, para yok. Eski öneri planlı yeri atladığı için çocuğun doğa diye ayırdığı yer hiç önerilmiyordu |
| 2026-12-24 | Eğlence planı eğlence semti olabilir: yola bağlı 3 ayrı tür bir arada; turizmde fazladan üç çeşit, tavan aynı | Çeşidin bir arada daha çok ziyaretçi çektiğini öğretir. İkinci semt eklemez, tavandaki büyük şehirde para artmaz ve kart bunu açıkça söyler. Araç sayısı artmaz, yolculuğun yeri değişir |
| 2026-12-24 | Okul mahallesi yürünen okul olabilir: evler okula yürüme mesafesindeyse servis çıkmaz, çocuklar yürür. Bölge haberleri saatte bir verilir | Okul eve yakınsa araba gerekmediğini öğretir; para getirmez. Yalnızca yakın ev sayılır, uzun bir şerit boyamak yetmez. Aynı saatte iki bölge tamamlanınca biri görünmeden kayboluyordu |
| 2026-12-24 | Merkez planı çarşı olabilir: dükkânlar ve bir buluşma yeri yan yana, fabrika yok; tek çarşı kazandırır | Yan yana dükkânların birbirine müşteri getirdiğini öğretir. Koşul tutmazsa ceza yok; bütün şehri Merkez boyamak kazancı katlamaz |
| 2026-12-24 | Bina türleri tek düğmeden sayılır ve parlatılır (🔎 Binalarım); durak görevi dükkânları kendisi gösterir | Çocuk görevin istediği binayı aramakla vakit kaybetmesin. Var olan parlama maskesi kullanıldığı için çizim yükü artmaz. Yık önizlemesi ve 🔍 öne geçer, bitince parlama geri gelir |
| 2026-12-24 | Otel tek başına turist getirmez, gezilecek yerleri büyütür; pazarın kapsamı gece de sürer, yalnızca görüntüsü ve müşterisi saate bağlı (SORULAR 193) | Otel dikerek para basılmasın, müze ve anıt değerli kalsın; kapsam saatle değişseydi evlerin ihtiyaç simgeleri her akşam yanıp sönerdi |
| 2026-12-24 | Mahalle yıldızları haritada sürekli durmaz, albümdeki düğmeyle açılır (SORULAR 104) | Haritada zaten ihtiyaç ve olay simgeleri var; sürekli yıldız hem kalabalık hem çocuğa sürekli not vermek olurdu |
| 2026-12-24 | Sis yalnızca sabah ve yalnızca gezerken; hava hâlâ oyun kuralını değiştirmez (SORULAR 50) | Çocuk bir şey kurarken yeri net görmeli. Sis `scene.fog` değil yatay yüzey: kamera eğik ve paralel, derinlik sisi ekranın üstünü boyar, sokağı değil |
| 2026-12-24 | Kar ve sonbahar yeni model değil, var olan malzemeye eklenen renk (SORULAR 54) | Çizim çağrısı ve üçgen artmaz, düşük grafikte de çalışır. Örtü takvime bağlı, o an yağan kara değil: çocuk aya bakınca ne göreceğini bilir. Yol karlanmaz (yağmurda ve karda trafik kuralı değişmiyor, görüntü de öyle demesin) |
| 2026-12-24 | Akıllı ışık yeni bir kavşak türü, düz ışığın yerini almaz; su dersinin ödülü yeni yapı değil su ekibi (SORULAR 94) | Eski şehirlerin ışığı değişmez, kapatılan bir şey yok. Yeşil en az 2, en çok 6 saniye: daha uzun üst sınır dengesiz kavşakta daha iyi, tam dolu kavşakta düz ışıktan kötü ölçüldü. Yer altı boru ağı büyük iş: önce plan ve taslak |
| 2026-12-24 | Yan ve arka pencereler elle değil, ön yüzden türetilir (SORULAR 192) | 30’dan fazla modele tek tek yazmak yerine tek kural: yeni bir yüksek bina modeli de kendiliğinden dört yüzlü olur. Aynı kalıbın içinde kaldığı için çizim çağrısı artmaz |
| 2026-12-23 | Günümüz konutunda seviye başına 8 biçim; evlerin yarısı eski biçiminde kalır (Not 105) | Tekrar azalır, oyuncunun tanıdığı şehir bir günde değişmez; bedeli ölçüldü: +22..+24 çizim çağrısı |
| 2026-12-23 | Leylek göçü (SORULAR 190) takvim saatinin saf işlevi | Durum tutulmaz, kayda yazılmaz: duraklat, yükle, geri al bozamaz; göç yokken maliyeti yok |
| 2026-12-23 | Geri al her kurma kartında; şehirde tek geri al listesi (SORULAR 191) | Hata yapılan yer ile düzeltilen yer aynı olsun; iki ayrı liste adımların sırasını karıştırıyordu, arazi vuruşu da ortak listeye girdi |
| 2026-12-23 | Ormanın faydaları (SORULAR 117) | Derste anlatılan her fayda oyunda gerçekten vardır (baraj, mutluluk, hayvanlar); söz ile sistem ayrışmasın. Görev istek altyapısında: ilerleme kayda yazılır. Eşik %15 (%5 hiçbir hazır haritada oluşmuyor). Orman havası +0,08 mutluluk kapsamı, yeterlilik sınırının (0,25) çok altında: park gereksizleşmez. Ders öğe açmaz. |
| 2026-12-23 | Bina boyama (SORULAR 18) | Renk, binanın zaten var olan duvar rengi yuvasına yazılır (`Building.renk`): ek üçgen ve çizim yok. Bedava ve etkisiz, çünkü amaç çocuğun şehri sahiplenmesi; para ya da puan bağlanırsa boyama göreve dönüşürdü. Bir kart açıkken denenen bütün renkler tek geri al adımıdır (sınır 15 adım). Hizmet binaları boyanmaz: çocuk hastaneyi ve itfaiyeyi renginden tanır. |
| 2026-12-23 | Yoldaki araç dağılımı ve gezinti (SORULAR 128) | Yük araçları araç tavanından en çok iki pay alır (fabrika seferleri ve öteki yük, %14'er; en az 8). Bu seferler yalnızca görüntü: üretim, satış ve bütçe değişmez. Yaz tatili tek yerde (`OKUL_TATIL`): servis, yürüyen çocuk ve bahçe sesi birlikte durur. |
| 2026-12-23 | Paket bekleyen bina öğüdü (SORULAR 189) | Öğüt yalnızca o binanın derdini gerçekten çözen işi söyler; iki seçenekli genel cümle yok. |
| 2026-12-23 | Ders “şimdi sen dene” derken (SORULAR 186, 187) | Kart, kullanılacak menünün üstüne gelmez. Halka var olan yapıyı değil, yenisinin gerçekten kurulabileceği yeri gösterir; gösterecek yer yoksa eski halka silinir. |
| 2026-12-23 | Depoda bekleyen mal (SORULAR 170, 2. adım) | Satış sınırı dükkân + nüfus; gemi uğrayınca geminin getirdiği malın iki katı kadar artar, yoksa liman ceza yazdırırdı. Dengeli şehirde kayıp 0 kalmalı (denge bekçisi testleri). |
| 2026-12-23 | Kaynak kartı ve ekmek simgesi (SORULAR 170, 180) | Beş kaynak aynı kartı kullanır, “kur” düğmesi yalnızca Arcade'da. Fazla fırın ve ocak, biri kaldırılsa da üretim %125 yetiyorsa sayılır; fazla buğday sayılmaz (kışa gerekir). Simge, market yetişiyorsa market önermez: ekmeğin gerçek nedenini söyler. |
| 2026-12-23 | Köyü kasaba yap (SORULAR 167, 3. adım) | Soluk düğme, öndeki seçenek “Köy kalsın”; oyun hiç önermez. Yalnızca o köyün kareleri değişir, bina yıkılmaz, geri alınır. Sonuç kartı şehrin kopyasında gerçekten yapıp okur, kural değişse de doğru kalır. Köy planı çizili yerdeki tarla tam ürün vermeyi sürdürür. Ardından bir ay “köy kur” görevi gelmez. |
| 2026-12-23 | Tamamlanan köy (SORULAR 167, 2. adım) | Beş ihtiyacı tamam ve muhtarlığı olan köyün tarım yapıları %10 fazla ürün verir; muhtarlık bayrak ve çiçekle süslenir, muhtarlık başına bir kez havai fişek ve haber. Bir ihtiyaç eksilirse süs ve artış kalkar, geri gelince yeniden kutlanmaz. Muhtarlığı olmayan köyde oyun sessiz (karar C). |
| 2026-12-23 | Organize sanayi (SORULAR 176) | Ödül var, ceza yok: plansız fabrikalar aynı çalışır. Fabrika evden çok olmalı, yoksa bütün şehri sanayi boyamak bedava kazanç olurdu. Deneme şehrinde (fabrikaların %28’i organize, iki gün) yoldaki araç %8 az, toplam gelir %1 çok. Yola çıkamayan servis yanmaz, yeniden dener. |
| 2026-12-23 | Köy planı tarım için yeter (SORULAR 175) | Planın kurala karışmaması ilkesi (Not 112) köy için değişti: oyuncu “köy” dediği yerde reddedilmemeli. Yapı kurulunca altı kırsal işaretlenir, böylece planı silmek ürünü yarıya düşürmez. Ev, okul ve muhtarlık kartı kuralları aynı. |
| 2026-12-23 | Yürünemeyen durak ipucu ve M tabelası (SORULAR 174) | Yanında patika olması yetmez, patikanın bir yola çıkması aranır. İpucu yalnızca durak kurulurken ve dokununca verilir, kendiliğinden tekrarlanmaz. Tabela küp: kamera her yöne döndüğü için harf dört yüzde. |
| 2026-12-23 | Raylı durak yolcuları, 3. adım (SORULAR 169) | Tren, tramvay ve metro aynı yolcu sistemini kullanır. Peronda en çok 6, tramvayda 4 kişi. Yolcu geldiği yandaki perondan biner, raydan geçmez. Metroda yer altındaki yolcu çizilmez. Hat değişirse trendekiler ineceği durakta çıkar. Teleferik ve vapurda yolcu eskisi gibi varınca kaybolur. |
| 2026-12-23 | Otobüs yolcuları, 2. adım (SORULAR 169) | Yolcu baştan sona aynı yayadır, otobüsteyken çizilmez ama yaya tavanına sayılır (performans aynı). Durakta en çok 4 kişi; 120 sn otobüs gelmezse ya da gece olursa eve yürür. Yalnızca durduğu yana yanaşan otobüse biner: kimse yolu ortasından kesmez. Yolcular görüntü ve anlatımdır; araba azaltma payı 1. adımdaki hesapla kalır. |
| 2026-12-23 | Otobüs durağı 1. adım (SORULAR 169) | Durak yol karesine konur (🪙100, 100 nüfus). Belediyenin bugünkü payı kalır, durak üstüne ekler (yakın ev × 0,2, şehirde en çok 0,15). Tur kendiliğinden kurulur, durak başına bir otobüs. Duraksız şehir eskisi gibi çalışır. Yol kavşak ya da otoyol olursa durak kalkar, para geri gelir. |
| 2026-12-23 | Muhtarlık kartı 1. adım (SORULAR 167) ve durak yönlendirmesi (169) | Köy köy kalır: kart yalnızca köy ihtiyaçlarını sorar. Parlayan yerler köy bölgesini yemeyen karelerdir. Ray yoksa durak görevi önce tramvayı açar. |
| 2026-12-23 | Bina bilgi kartı (SORULAR 119) | Kart, büyüme kuralının kendisine sorar (`needMet`); köy binası için büyüme önerilmez, köy köy kalır. Sayılar ekranda, okunan cümleler sayısız. |
| 2026-12-23 | Eksik ev alanı (SORULAR 113) | Oyun yalnızca yapılabilecek bir şeyi ister: gösterilen evin yakınında eksik öğeye boş yer olmalı. Boyanan kareye konunca eksik gerçekten kapanır (test). |
| 2026-12-23 | Kurulacak yer ipucu (SORULAR 131) | Zorunlu koşul (kıyı, kar, kaya) seçince kendiliğinden parlar; ikonik yapının gerçek yeri yalnızca 💡 ile gösterilir ki çocuk önce açıklamadan kendisi arayabilsin. |
| 2026-12-23 | Kurulanı bulma (SORULAR 92) | Aynı türden binalar 🔍 ile sırayla gezilir, bulunan yeşil parlar (kırmızı Yık’ta “silinecek” demek). Düğme çekmecede değil: öğe seçilince çekmece kapanıyor. Gezerken ad her adımda okunmaz. |
| 2026-12-23 | 12+ yönetici görevleri (SORULAR 164, 3. adım) | Bütçe üç ay üst üste artıda kapansın (yeni yapı, kredi, destek sayılmaz), trafik 24 saat akıcı kalsın (skor ≥ 0,6; kötü saat bir geri götürür), evlerin %50’si durağa yakın olsun. 300 nüfustan sonra, istek sırasında, ödül 900, geçilebilir. Su ya da elektrik biterse o öne geçer. |
| 2026-12-23 | 9+ ve 12+ olayları (SORULAR 164, 2. adım) | Kapanan dükkân ve fabrikanın yalnızca iş yeri vergisi eksilir. Kazada şerit kapatmak yerine o yol karesi yavaşlar (hız × 0,45): kilitlenme riski yok. Ölçüm (3 koşu, sürekli kaza): biten yolculuk ortalama 289 → 304, vazgeçen 5 → 14, gecikme aynı. Hırsız gösterilmez, kimse zarar görmez. |
| 2026-12-23 | Yaş aralığı seçimi (SORULAR 164, 1. adım) | 5-8, 9-11, 12+. Yaş olayların konusunu, Yardım zorluğu belirler; yaş Yardım ve oyun türüne yalnızca başlangıç değeri verir. 12+ ebeveyn sorusuyla. “Kimse zarar görmez” her yaşta sürer. |
| 2026-12-23 | Yedek simge yazı tipi (SORULAR 165) | Yeni emojiler eski cihazda boş kutu çıkıyor. Simgeleri değiştirmek yerine yalnızca eksik olabilecek altısı oyunla gelir (Twemoji, 4 KB); bu altısı her cihazda aynı görünür. |
| 2026-12-23 | Destek kuralı (SORULAR 150, 3. adım) | Sim yardımında bir takvim yılında iki destek hediye, sonraki küçük kredi. Kredi sürerken kasa boşalırsa 300’e tamamlanır: borç büyümez, çocuk yıkım yapıp gideri azaltabilir. Arcade’de değişiklik yok. |
| 2026-12-23 | Belediye kredisi 1-2 (SORULAR 150) | Taksit krediden sonra her 24 oyun saatinde bir; kasa yetmezse ertelenir. Geri al kasayı koruduğu için krediyi, raporu ve kampanyaları da korur (yoksa borç silinirdi). |
| 2026-12-23 | Arabasız gün (SORULAR 148, 3. adım) | Etki durak ağına bağlı: yalnızca durağa yakın evlerde raylı ve vapur payı 1,5 kat. Ağ yetmezse başlamaz, durak bekleyen yeri gösterir. |
| 2026-12-23 | Gerçekçi araç hareketi (SORULAR 161) | Araç eğime yatar, göbekte adanın çevresinden döner. Yalnızca görüntü: trafik süreleri değişmez. |
| 2026-12-23 | Plaj ve havuz mevsimi (SORULAR 162) | Plajda yüzme mayıs-eylül, gündüz, yağmursuz. Açık havuz kışın örtülü görünür. |
| 2026-12-23 | İstek görevleri (SORULAR 157, 2. adım) | Hikâye bitince bir sorun, bir istek. Su ya da elektrik yetmiyorsa istek bekler. Sekiz isteğin hepsi gelmeden biri tekrarlanmaz (şehre uymayan atlanır). Ödül 300. |
| 2026-12-23 | Kargo kasaları renkli (SORULAR 159) | Kasa sekiz renkten biri, aracın kendi renk numarasından. Renginden tanınan araçlar (itfaiye, ambulans, polis, tamir, servis, çöp, posta) sabit kalır. |
| 2026-12-23 | Araçlar kat değiştirmez (SORULAR 158) | Üst geçidin altından geçen yola köprüden inilmez, tünelin içinden yana çıkılmaz. Dönmek için yan bağlantı yolu gerekir. Eski katlı kavşak yan bağlantısı varsa dönüşe kapanır. |
| 2026-12-23 | Görev ve olay tekrarı azaldı, 1. adım (SORULAR 157) | Olaylar torbadan çekilir; komşu hatırlatması ve “kendi halletti” haber değil (📍 düğmesi ve günlük yeter); hikâye sonrası her görev geçilebilir; son 3 görev hemen tekrar gelmez, 5 dakikada unutulur. |
| 2026-12-23 | Sakin açılış (SORULAR 155) | Devam edince sıra: günlük (şehir bekler, en çok 25 sn) → 10 sn soluk → görev → 30 sn sonra olaylar. Olay rastgeleliği kayıttan sürer; her açılışta aynı olaylar çıkmaz. Geri almada sakin süre başlamaz. |
| 2026-12-23 | “Bekliyor” görevlerinde sayaç geri gitmez (SORULAR 154) | Yalnızca görev verildiğinde bekleyen binalar sayılır; şehir büyüdükçe hedef kaymaz. 📍 en çok bekleyenin olduğu mahalleyi gösterir ve çözüldükçe sıradakine geçer. |
| 2026-12-23 | Durak ağı ölçüsü (SORULAR 148, 2. adım) | Danışman kartında durağa yakın evlerin payı (nüfus ağırlıklı, yalnızca işe yarayan raylı durak ve iskele) ve %30 “yeter” işareti; 📍 yeni durağın en çok eve yarayacağı yeri gösterir. 150 nüfustan önce, durak yoksa gizli. Telefonda danışmanın 📍 düğmeleri kartı kapatır. |
| 2026-12-22 | Kavşak kilidi (SORULAR 152): çıkışı dolu kavşağa girilmez | Bekleyen aracın 20 sn sonra zorla girmesi kaldırıldı; kavşaktaki araç çıkış şeridinde yer ayırtır (katlı kavşak hariç). 75 sn bekleyen araç vazgeçer ve gecikmeye sayılır, yani puan sıkışıklığı saklamaz. Araç tavanı arabasız payla azalır (en az yarısı kalır), toplu taşıma büyük şehirde de hissedilir. |
| 2026-12-22 | Tek bilgi kartı, uçan sayılar, büyüyen görev bağışı | Üst bilgi kartlarından aynı anda biri açık (`ui/tekKart.ts` `hidden`ı izler, yeni kart listeye eklenir), Esc önce kartı kapatır. Para ve gelen kişi haritada uçar, okunmaz. Bağış günlük verginin dörtte biri. Serbest modda su/elektriğe ∞ konmadı: orada yalnızca para sınırsız. |
| 2026-12-20 | Bütçe denge ayarı (bütçe planı 3. adım) + bütçe kartında ✖ | Dört senaryo ölçülüp hedef aralığa çekildi: vergi oranları aşağı, turizm geliri ×0,4 (turizm yapıları bakımının iki katını kazandırıyordu), eğlence yapılarının bakımı biraz yukarı, küçük kasaba indirimi 250 kişiye kadar %60. Bekçi test aralıkları korur; oranlar değişecekse önce plandaki hedefler güncellenir. |
| 2026-12-20 | Üç kalemli vergi, küçük kasaba indirimi, neden cümlesi (Not 144 + 149, bütçe planı 2. adım) | Vergi binanın kapasitesinden değil, gerçek bağlardan: çalışan (nüfus ile işin küçüğü; işsiz az verir), dolu iş (iş yeri işçi bulduğu kadar), satış (nüfus ile dükkân işi × 3'ün küçüğü). Kademe üçünü çarpar. Nüfus 200'e kadar hizmet bakımının yarısı belediyeden, 500'e doğru kalkar. Net eksiyse bütçe kartında en büyük neden, 4 saat sürerse bir kez haber. Vergi kademesi refahı da etkiler (düşük +3, yüksek −6). Çocuk ev-iş-dükkân zincirini parada görsün diye. |
| 2026-12-20 | Aylık bütçe raporu (Not 142, bütçe planı 1. adım) | Her para hareketi açık ayın defterine yazılır (saatlik vergi/turizm/kargo/uçuş/yol, bakım 6 hizmet grubuna bölünmüş; gemi, gişe, bağış, destek geldiği anda; yapım harcaması `pay`/`refund`ta). Ay dönünce defter son 12 aya eklenir (yuvarlanmış, kayıtta küçük). Kart son kapanan ayı gösterir, okunan cümleler sabit ve sayısız. |
| 2026-12-20 | Seçim kartında 🔀 Taşı (Not 146) | Erişilebilirlik: sürüklemeden iki dokunuşla taşıma. Karttaki düğme bekleme durumuna geçer (`tasiyor`), sonraki dokunuş `world.moveAt` ile götürür; uymazsa söyler ve bekler; taşınan öğe seçili kalır. Taşı aracı ve sürükleme olduğu gibi. |
| 2026-12-20 | Bütçe planı kararları (Not 142 + 144) | Vergi üç kalemden: çalışan, dolu iş yeri, alışveriş. Nüfus 200'e kadar hizmet bakımına yarı indirim (500'e doğru kalkar) ve eksi bütçede neden cümlesi. Büyük şehir kazancı hedef aralığa iner (deneme şehri +4.000 ile +7.000), bekçi testle. Sıra: aylık rapor → vergi + indirim + neden → denge ayarı; her adım ayrı main'e. Ayrıntı docs/plan-butce.md. |
| 2026-12-20 | Bölge planı 3. adım: mahalle puanı ve uyum ipucu (Not 112) | Çocuğun çizdiği mahalle, puanın da mahallesi olsun: evi yeterli (en az 6) plan bölgesi tek mahalle sayılır, kalan evler eski 8×8 parçalarda. Örnek mahalle rozeti aynı listeyi kullandığı için kendiliğinden plana bağlandı. Uyum ipucu yalnızca bölge boyamada, hazır adlı bölgede ve bölge başına bir kez; okuma türü yapım (kurma eylemine bağlı). Oyunun kuralı değişmez. |
| 2026-12-20 | Bölge planı 2. adım: Bölgelerim kartı (Not 112) | Plan bir kez çizilip unutulmasın diye sağ şeritte bölgelerin listesi. Bilgi yalnızca kart açıkken hesaplanır (2 sn’de bir). Eksik hizmet: evlerin yarısına yetmeyen beş temel hizmet; evsiz bölgede yazılmaz. Silme binalara dokunmaz ve geri alınır, onay sorulmaz. Mahalle yıldızı 3. adımda. |
| 2026-12-20 | Bölge planı 1. adım: Planla aracı (Not 112) | Çocuk şehrini kendi gözüyle bölebilsin diye boyayarak bölge açar. Plan oyunun kuralını değiştirmez (2. ve 3. adımda yalnızca bilgi ve ipucu). Ayrı katman `PlanKatmani` (kare başına bölge no, en çok 8), kayıtta `plan`; görünüm yalnızca araç seçiliyken. Çocuğun yazdığı ad okunmaz (kaydı olamaz), okunan cümleler sabit. |
| 2026-12-20 | Kesilen haber geri gelir (Not 141) | Dokunuş çocuğun o anki merakıdır, hemen yanıtlanır; ama kendiliğinden gelen haber, komşu ve görev cümlesi kaybolmaz, dokunuştan sonra baştan okunur (en çok 2 kez, aynı cümleye dokunmak tekrarlatmaz, ⏹ hepsini susturur). Kural saf `kesinceSira`da. |
| 2026-12-20 | TTS denetimi (Not 135, 141) | Okunan cümle kayıtla eşleşmezse tarayıcı sesi okur. Kural: ekrandaki metin ad ve sayı içerebilir, okunan hâl (`soz`) yalnızca kaydedilebilir sabit cümlelerden kurulur; ad gerekiyorsa ayrı cümle olur (`Ad.`). Haber balonuna dokununca da `soz` okunur. `tests/ses-kayit.test.ts` deneme şehrinin bir yıllık haberlerini denetler: yeni haber eklerken bu test bekçidir. |
| 2026-12-20 | Köprü türleri 4. adım (Not 123) | Asma köprü askı ışıkları: `ASMA_ISIK`, saf `asmaIsikRengi` (tohumlu dalga), render `asmaIsiklari/asmaKareleri` (kopru.ts), `render/asmaIsikView.ts` (gece görünür, düşük grafikte sabit sarı); decorView asma karelerinde lamba çizmez (kayıttaki lamba kalır). | Işıklar akşam görülür, çocuk için köprü gece de özel olsun; direk asma köprünün görünüşünü bozuyordu. |
| 2026-12-20 | Köprü türleri 3. adım (Not 125) | Açılır köprü simde: `sim/acilirKopru.ts` (`AcilirKopruler`, `acilirBolum`, dönem + gemi tetiği, kayda yazılmaz), `ACILIR` ayarları, araç ve yaya `acilir.kapali` ile bekler; ray ve üst geçitle birlikte olmaz (`kopruRed` 'ray'/'gecit', `viaductOk`). Görüntü: `render/acilirView.ts` kanatlar ve yelkenli, `acilirYapilari` kule evleri. | Kanatlar gerçek gibi ortadan iki yana kalkar; gemi yolu olmayan haritada da görülsün diye dönemli açılır. |
| 2026-12-20 | Köprü türleri 2. adım (Not 125) | Kemerli, açılır ve kafes köprünün kendi görüntüsü (`render/kopru.ts`). Güverte sudan yalnızca 0.18 yukarıda olduğu için kemerli köprüde kare başına iki küçük kemer, koyu kemer içi ve ayak burunları; büyük tek kemer okunmuyordu. Yapı parçaları su altına inmez (saydam suyun içinden görünmesin). Görüntü türü açıklığın herhangi bir karesinden alınır: yüksekliğe göre görüntü açıklığı kıyıda simin su karesinden uzun olabilir. |
| 2026-12-20 | Köprü türleri 1. adım (Not 125) | Yol aracında Köprü seçici: Kendiliğinden + 6 tür (`data/kopruler.ts`). Tür sudaki yol karesine yazılır (`world.kopruTur`, kayıtta isteğe bağlı alan, eski kayıt kendiliğinden). Açıklık ve çağ uymazsa köprü hiç yapılmaz, sabit cümleyle nedeni söylenir. Fiyat çarpanı köprü karesine. Var olan köprünün üstüne başka türle çizmek yalnızca türü değiştirir. Gemiler bugünkü gibi her köprünün altından geçer (karar B). |
| 2026-12-20 | Tarladan Sofraya dersi (Not 114, 5. aşama) | Akademi altyapısı genelleşti: adım başına `olcu` (ne sayılır) ve `kosul` (yapılamıyorsa açıklama + Tamam). Ders 6 anlatım + 1 dene (köye ambar kur); haritada tarla, ambar, fırın, market gösterilir. Bitince biçerdöver açılır. Düğme Hizmetler > Gıda grubunun sonunda; ilk tarla kurulunca haberle önerilir. Ders açılınca Gez aracına geçilir (kapsama boyası örtmesin). |
| 2026-12-19 | Traktör ve biçerdöver (Not 114, 4. aşama) | Traktör yalnızca görüntü: gündüz (7-19) tarla sıralarının arasında gidip gelir; gece, kışın, 1900’de ahır önünde durur. Biçerdöver Tarladan sofraya dersiyle açılır (`akademi` ‘tarim’); Temmuz’da tarlada çalışır, buğday 1,5 kat olur, artan ambara girer (yaz hasadı → kış deposu bağı). Hasat başında/sonunda haber. Deneme şehrinde ders açık. |
| 2026-12-19 | Köy alanı vurgusu ve 🍞 cümlesi (Not 114, 131) | Tarım ve köy yapısı seçilince kurulabilen boş kareler sarı-yeşil parlar (köy karelerinin yarıçap çevresi, bina/yol/patika/su hariç). 🍞 göstergesine dokununca durumdan tek sabit, sayısız cümle: köy yok / yetiyor / kışın ambar / köy küçük / fırın az. Çocuğa sayı ve kural yerine “ne yapmalıyım” söylenir. |
| 2026-12-19 | Ambar (Not 114, 3. aşama): kışın (Aralık-Şubat) tarım ürünü 0,3 kat; ambar yazın artan buğdayı saklar (ambar başına 3.000), kışın eksiği verir; buğday fırına ambardan kamyonla gider. | Kullanıcı önerilen “kış deposu + tek kamyon” seçeneğini onayladı; çocuk saklamayı ve planlamayı görsün. |
| 2026-12-19 | Köy hizmetleri (Not 116): köyün ortasındaki itfaiye, polis, belediye, ilkokul köy modelini ve adını alır (kural ve kapsam aynı); köy ortası = çevredeki bölge karelerinin en az yarısı kırsal; köyde patika hizmet binasına yol sayılır, görev aracı patikada yavaş. | Kullanıcı taslağı onayladı; tek kırsal kare yetmesin ki şehir kıyısındaki binalar köyleşmesin. |
| 2026-12-19 | Telefonda bilgi kartları (Not 136): iki kenara bağlı, üst bölümle alt çubuk arasına sınırlı, içinde kayar; ✕ başta ve yapışık. | Sabit 320 px kart 390 px ekranda ✕'yi dışarıda bırakıyordu. |
| 2026-12-19 | Köy kuralı (Not 114, köy paketi 1. aşama) | Tarla, çiftlik, bahçe yalnızca kırsal bölgeye en çok 3 kare uzağa kurulur (`KOY`, `koyYakin`); altı kırsal çizilmiş tarım yapısı bölge silinse de köydedir. Eski kayıtta köy dışındaki tarım yapısı yıkılmaz, yarı ürün verir ve dokununca nedeni söylenir. Ekmek buğday yüzünden yetmezse sorun görevi: köy yoksa “köy kur” (Götür: konut + kırsal), varsa “köye tarla” ve 📍 köyün yerini gösterir. Bütün cümleler sayısız, kayda uygun. Kararlar: A hiç kurulamaz, B ambar kış deposu + tek kamyon, C ders biçerdöveri açar. |
| 2026-12-19 | Telefonda görev rozeti ve küçük üst bölüm (Not 134) | Görev kartı telefonda tek satır rozet: yeni görev gelince kırmızı nokta, dokununca açılır, 10 sn sonra kapanır. Şehir adı kutusu küçüldü, üst şerit ekranın üstüne çıktı. Yalnızca `.alt-cubuk`. |
| 2026-12-19 | Telefonda kurma etiketi ve ⋯ (Not 88, 2. parça) | Şerit kapanınca alt çubuğun yanında (dikeyde üstünde) seçili öğe + fiyat + ✕; etikete dokununca şerit yeniden açılır, ✕ Gez’e döner. İpucu seçimden sonra 4 sn görünür, sonra solar (`ETIKET_IPUCU_SURE`). Sağ düğmeler alt çubuğa geçince ⋯ içine katlanır, şerit açılınca kendiliğinden kapanır; 📌 ile açık tutulabilir. Yalnızca `.alt-cubuk`. |
| 2026-12-19 | Telefonda Hizmetler grup sekmeleri (Not 88) | Tek uzun sıra (54 bina) yerine üstte grup sekmeleri, altta yalnızca seçili grup; dikeyde seçili olmayan sekme yalnızca simge, binalar dörtlü sıralar. Son grup hatırlanır, oyun bir hizmet seçerse (görev, Götür) sekme kendiliğinden o gruba geçer. Yalnızca `.alt-cubuk` düzeninde; tablet ve bilgisayar aynı. Sekme adı şimdilik okunmuyor. |
| 2026-12-19 | Telefonda alt çubuk (Not 88 2. adım, deneme) | Telefonda (`Hud.TELEFON`) sol şerit alta iner, çekmece tek sıra yana kaydırılan öğe şeridi olur; yatay ve dikey aynı düzen. Bayrak `ALT_CUBUK` (data/menu.ts): kullanıcı beğenmezse false ile eski düzene dönülür. Aşamalı: 1) çubuk ve şerit, 2) kurma etiketi + ⋯, 3) onaylı kurma (çocukların telefonu nasıl tuttuğu öğrenilince). |
| 2026-12-19 | Çekmece son seçimde kapanır (Not 126, telefon geri bildirimi) | Her cihazda: alt seçici kalemi ya da alt seçicisi olmayan araç seçilince ve haritada kurmaya başlayınca çekmece kapanır; alt seçicisi olan araç, kilitli öğe, boyut düğmesi açık bırakır. Seçim ipucu satırında görünür; grup düğmesi yeniden açar. Bedel: aynı gruptan art arda seçimde bir dokunuş fazla. |
| 2026-12-19 | Akademi çerçevesi ve Ulaşım Akademisi kavşak dersi (Not 94, yol paketi 6. aşama) | Ders öğretici balonunda: kısa anlatım (sesli), haritada kalabalık kavşak gösterilir, sonunda gerçek şehirde dene (bir kavşağa ışık/göbek/rampa); quiz yok. Bitince hazır kavşaklar açılır ve günlüğe yazılır. “Sonra” dersi kapatır, yeniden baştan başlar. Tek yön ve rampa açık kalır (yayındaki öğe geri kilitlenmez). |
| 2026-12-19 | Hazır kavşak parçaları (Not 107, yol paketi 5. aşama): Elmas, Yarım yonca, Yonca; orta katlı kavşak dönüşsüz, dönüş iki yönlü bağlantı halkasından, kol uçlarında rampa; bağlantı yolu koldan büyük olmaz (ölçümle: büyük halka trafiği emip tıkıyor). Rampa yöne duyarlı: yan araç yalnız katılacağı yönü bekler. Parçalar Ulaşım Akademisi dersinden sonra açılır. | Ölçüm: yarım yonca ışığın ~1,3 katı yolculuk, eski (dönülen) katlıya yakın; elle bağlantı tıkanıyordu. |
| 2026-12-18 | Katlı kavşakta dönüş yok (Not 111, yol paketi 4. aşama) | Yeni kurulan katlı kavşakta köprüden dönülmez; rota motorunda böyle karenin iki düğümü var (kuzey-güney ve doğu-batı katı), durum kare×yön'e büyümüyor. Eski kayıtlardakiler eski tip kalır (kullanıcı kararı). Bağlantısız kurulunca uyarı + 📍. Ölçüm: elle yapılan bağlantılar tıkanıyor; iyi kavşak için 5. aşamadaki rampalı hazır parçalar şart. |
| 2026-12-18 | Katılım rampası (Not 90b, yol paketi 3. aşama) | Yeni kavşak türü ↗️ Rampa (`Junction.Rampa` 4). Ana eksen otomatik seçilir (kol sayısı, yol büyüklüğü, çift yönlü kol). Ana yol hiç beklemez; yan yol ana yol boşken ve yaklaşan araç yokken katılır. Ayrı rampa yolu çizmek yerine kavşak kuralı: çocuk için tek dokunuş, modelde ucuz. |
| 2026-12-18 | Tek yön (Not 90a, yol paketi 2. aşama) | Yol aracında ⬆️ Tek yön (tür 10, ücretsiz). Sürükle yön koyar, dokun parçayı çevirir, kavşak iki yön kalır. Kural `stepOk` içinde (ters yöne giriş/çıkış yok, yandan serbest). Tek yönde iki şerit de aynı yöne akar. Değişiklik bir binayı yolsuz bırakırsa uyarı + 📍 (güçlü bağlı bileşen). |
| 2026-12-18 | Yokuş (Not 118, yol paketi 1. aşama) | Yokuşta hız düşer (`YOKUS`, ağır araç daha çok), A* kenar maliyetiyle eğimi bilir, ideal süre yokuşu sayar (gecikme oranı yalnızca kalabalık), trafik haritasında dik yol sarı, danışman ⛰️. Yol paketi kararları: sıra planlandığı gibi; eski katlı kavşaklar dönüşe açık; hazır kavşaklar akademi dersinden sonra, oyuncuya kilit nedeni söylenir. |
| 2026-12-18 | Okunan metin kayda uygun (Not 133) | Kargo deposu seçiminde ve olaya dokununca okunan cümleler sayısız ve veri dosyasında (`KARGO_METIN.soz*`, `EKIP_METIN.yolda/ekGeldi`); ekranda sayı kalır. Bekçi testi `ses-kayit.test.ts`. |
| 2026-12-18 | Su paketi (Not 108, 110, 117) | Yağmuru tutan yapı sayısı ve orman payı barajın yağmurda dolmasını hızlandırır (ek sınırlı); orman kurakta boşalmayı yavaşlatır. Su kartı azaltanları ve tek öneriyi gösterir. Orman Dostu rozeti. | Çocuk iki ayrı kolu görür: depo/orman doldurur, kampanya boşalmayı azaltır. Tek öneri seçim yorgunluğunu önler. |
| 2026-12-18 | Rozet katları ve mahalle puanı (Not 96 + 104) | Rozetler 3 kat (×2, ×3), kat düşmez. 8×8 mahalle, 4 sonuç odaklı ölçüt (dükkân yakın, okul ve hastane, yeşil, sessiz) → 0-3 yıldız; albümde Mahallelerim ve Örnek Mahalle rozeti. | Rozet kazanınca iş bitmesin; ‘mükemmel’ tek biçim dayatmadan çocuğa somut, gösterilebilir hedef (eksik ölçüt + 📍). |
| 2026-12-18 | Duvar renk paleti (Not 105 1. adım) | Çağ ve bölge başına 16 renk, 4 ton ailesi; 8×8 mahalle bir aileye yatkın (%70); renk bina kimliğinden (`render/duvarRenk.ts`). | Çeşitlilik bedava (yalnızca örnek rengi); mahalle tonu rastgele serpiştirmeden daha düzenli ve gerçekçi görünür. |
| 2026-12-18 | Uygun olmayan görev ve olay çeşitliliği (Not 130) | Tanıtım görevi haritaya uygun değilse çıkmaz (`uygun`, ör. kayak için kar); çıkmış tanıtım görevi ‘Şimdilik geç’ ile kapatılabilir. 8 yeni minik olay; son 3 tür tekrar edilmez; olay türü yalnız şehirde uygun binası varsa seçilir. | Çocuk çıkmaza girmesin ve hep aynı olayı görüp sıkılmasın; geçme düğmesi zorlamadan seçim hakkı verir. |
| 2026-12-17 | Araç çizim yeri (Not 120) | Her araç türüne trafik tavanı + 40 yer. Görev/hizmet araçlarındaki 24 sınırı kargo kamyonetlerinin çoğunu görünmez yapıyordu. |
| 2026-12-16 | 📍 yer gösterme kamerası (Not 115) | Yer gösteren her düğme `rig.odakla` ile gider: tekerlek yakınlaştırmasının imleç noktası ve araç takibi temizlenir. Eskiden imleç noktası yakınlaşırken kamerayı olaydan uzağa kaydırıyordu. |
| 2026-12-16 | Ekran molası ve Hakkında (Not 97, 100) | Göz işareti 20-20-20 kuralına göre her yirmi dakikada, oyunu kesmez; mola süresini ebeveyn seçer (varsayılan 45 dk), çocuk sorusuz değiştiremez. Süre gerçek ve yalnızca görünürken sayılır. Hakkında okunmaz; gizlilik cümlesi yayın hazırlığının parçası. |
| 2026-12-16 | Konuşma sırası | Çocuk dokunmadan gelen konuşma (haber, uyarı) çalanı kesmez, sıraya girer; sıra en çok 2 bekleyen (eskiler atılır). Dokunuşla gelen konuşma her şeyi keser. Kaydı ararken emojiyle ayrılmış cümleler ayrıca cümle cümle denenir (ana temizlik değişmez, eski kayıtların izi bozulmaz). |
| 2026-12-16 | Çocuk sesi ortam katmanı (Not 98) | Çocuk karakter seslendirmesi yerine ortam sesi: okul ve oyun yerlerine yakından bakınca CC0 kayıttan döngü ve teneffüs zili. Saate ve aya bağlı (okul tatili, kış), uzaktan duyulmaz; oyuncunun kendi sesi kaydedilmez. |
| 2026-12-16 | Erişilebilirlik refah parçası (Not 95) | ♿ Herkes için refahın 8 puanlık parçası; her ev bank, gölge ve yaya geçidinin her biri için üçte bir alır (sıfır ya da bir yerine kısmi ilerleme görünür). Kart çevresinde en çok eksik ev olan evi gösterir: tek bir bank çok evi birden düzeltsin. Rozet hâlâ üçü de yakın ev payıyla. |
| 2026-12-16 | Trafik kilitlenmesi oyunun parçası, kilit çözücü yok (Not 91) | Ölçümde araçlar gece de azalmıyor: yolculuk eğrisi doğru ama sıkışan araçlar boşalmıyor. Kullanıcı kararı: gerçek şehirde de yanlış kurulan yol ağı kilitlenir; bunu çözmek oyuncunun asıl görevi. Araçları sessizce silmek sorunu gizler, çocuğa yol, kavşak ve toplu taşımanın değerini öğretmez. |
| 2026-12-16 | Neden oku en yakın yapıdan eve, halka yeni yapının yerini gösterir | Çocuğa yalnızca “okul kur” demek yerini söylemiyor. Ok en yakın okulu gösterir: okul var ama uzak (neden). Halka çözümün alanıdır: içine kurulan okul yetişir (sonuç). Halka yarıçapı oyunun kendi kapsam formülünden hesaplanır; görsel ile kural ayrışmaz. Kumbarada sayı yok: iki kavanozun boyu karşılaştırmayı sayı okumadan anlatır, tablo yine altta. |
| 2026-12-15 | Takip modu: araç doğduğu yerde amacını taşır | Anlatımı araçtan sonradan tahmin etmek (türü ve rotası) belirsiz: kargo kamyoneti hem paket hem ekmek taşır. Amaç, aracı çıkaran satırda zaten biliniyor; oraya tek alan eklemek en doğrusu. Simülasyon bu alanı okumaz, yalnızca kart okur. Takip kamera kaydırılınca biter: çocuğun kendi hareketi hep önce gelir. |
| 2026-12-15 | İsimli komşular sıralı rica ister, zaten olanı sormaz (Yaşayan şehir B) | Rica gerçek bir eksiği göstermeli; gelişmiş şehirde var olan şeyi isteyip hemen teşekkür etmek anlamsız. Saatte en çok bir komşu konuşur ve o saat başka haber varsa bekler (balon tek haber gösterir). Her komşunun kendi sesi var; Excel’de Ses ve Ton sütunları karakteri yazar. |
| 2026-12-11 | Yumuşak arazi yalnızca boş doğada | Şehir öğelerinin oturduğu kareler eski düzlemde kalmazsa yol, bina, araç yüzeyden kopar ya da gömülür; sim tarafına dokunmadan (heightAt aynı) görüntü yumuşar. Düşük grafikte eski köşeli arazi: üçgen sayısı 4-9 katı. |
| 2026-12-09 | Yumuşak köşe yalnızca görüntüde, ızgara aynı | Kavisli yol için serbest geometri büyük iş (yol bulma, bölge, kayıt); dönen kareyi yay çizmek aynı tatlı görüntüyü sıfır sim maliyetiyle verir. Hazır parçanın yönü sürüklemeden: çocuk için döndür düğmesinden kolay |
| 2026-12-09 | Ekip seçimi beklemeli, cezasız ve kendiliğinden biten | Seçim öğretir (yangına itfaiye); yanlışta yol gösterir, çocuk seçmezse ekip yine gider: oyun hiç kilitlenmez. Bekleyen olayda simge ❓ gösterir, cevabı ele vermez |
| 2026-12-09 | Hizmet binası yolsuz konur, bağlanınca çalışır (🛣️) | Çocuk önce yeri seçer, sonra yolu çeker: planlama öğretir. Yasak yerine "henüz çalışmıyor" daha yapıcı |

---

## 13. Öğrenme notları (sözlük)
Her adımın uzun öğrenme notları tarih sırasıyla `docs/OGRENME.md` dosyasında; burada yalnızca kısa terimler.
- **İzometrik / ortografik kamera:** Uzaktaki nesnelerin küçülmediği kamera. Şehir oyunlarındaki "maket" görünümünü verir.
- **Instancing:** Aynı modeli (ör. ağaç) farklı konumlarda tek bir çizim komutuyla binlerce kez çizmek.
- **Draw call (çizim çağrısı):** İşlemciden ekran kartına giden her "şunu çiz" komutu. Az olması performans demektir.
- **Graf:** Düğümler (kavşaklar) ve bunları bağlayan kenarlardan (yollar) oluşan yapı.
- **A\*:** Bir graf üzerinde en kısa ya da en ucuz yolu hızlıca bulan algoritma.
- **Tik (tick):** Simülasyonun bir adımı. Görüntüden bağımsız, sabit aralıklarla çalışır.
- **Tohum (seed):** Rastgele sayı üretecinin başlangıç değeri. Aynı tohum aynı sonucu verir.
- **LOD (Level of Detail):** Uzaktaki nesneleri daha basit modelle çizmek.
