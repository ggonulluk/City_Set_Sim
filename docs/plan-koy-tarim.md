# Köy ve tarım paketi (Not 114 + 116)

Amaç: çocuk "ekmek nereden geliyor?" zincirini görsün. Tarım köyde yapılır, ürün kente taşınır, köy yetmezse oyun bunu söyler.

## Bugün olan
- Kırsal yoğunluk (Not 31): bölge çizerken 🏡 Kırsal seçilirse binalar hep alçak, bahçeli kalır.
- Gıda zinciri (Not 8): 🌾 tarla buğday → 🥖 fırın ekmek → 🛒 market → ev. Çiftlik süt, bahçe meyve, balıkçı balık verir (sofra puanı). Kamyonetler taşır.
- Eksik: tarım yapıları yer seçmiyor (kent ortasına da konuyor), "köy" diye bir ölçü yok, ambar ve tarım araçları yok, kırsalda hizmet binaları kent binasıyla aynı görünüyor.

## Aşamalar (her biri ayrı main’e)

### 1. Köy kuralı ve köy yeterliliği
- **Köy** = kırsal yoğunlukla çizilmiş bölge kareleri.
- 🌾 tarla, 🐄 çiftlik, 🍎 bahçe yalnızca köye (kırsal bölgeye en çok 3 kare uzağa) kurulur. Uymazsa neden söylenir: "Tarım köyde yapılır: önce yakına 🏡 Kırsal bölge çiz". 🎣 balıkçı kıyı kuralıyla kalır.
- Eski kayıtlar: kentteki tarım yapısı yıkılmaz, çalışmaya devam eder ama ürünü yarıya düşer. Seçim kartı nedenini söyler.
- **Köy yeterliliği**: köyün ürettiği ile kentin istediği karşılaştırılır. Yetmezse sorun görevi ve öğüt: köy yoksa "köy kur", varsa "köyünü büyüt". 📍 düğmesi uygun yeri gösterir (kent dışında, düz, yola yakın).
- Ekmek görevi (tanit-gida) önce kırsal bölge ister.
- Deneme şehrine küçük bir köy eklenir.

### 2. Kırsal hizmetler (Not 116)
- Kırsalda patika da hizmet binasına yol sayılır, araç çıkaranlar dahil. Araç patikada yavaş gider.
- Kırsal bölgenin ortasındaki hizmet binası kırsal modeli ve adı alır. Kural ve kapsam değişmez, yalnızca görüntü ve ad değişir:
  - itfaiye → küçük köy itfaiyesi (çan kulesi)
  - karakol → köy karakolu
  - belediye → muhtarlık
  - ilkokul → köy okulu
- Önce taslak görsel hazırlanır, kod onaydan sonra yazılır.

### 3. Ambar
- 🏚️ Ambar: 1 kare, köye kurulur.
- **Öneri:** Kışın (Aralık-Şubat) tarlalar az ürün verir. Ambar yazın artanı saklar, kışın kente verir. Ambarsız köyde kışın ekmek azalır. Çocuk "saklamak, planlamak" fikrini görür.
- Kente giden kamyon tarladan değil ambardan çıkar. Birkaç kamyonet yerine tek kamyon gider, trafik azalır.

### 4. Tarım araçları
- 🚜 Traktör: gündüz tarlada gidip gelir (görüntü).
- Biçerdöver: hasat ayında (Temmuz) tarlada çalışır, o ay buğday artar. Haber: "Hasat başladı!"

### 5. Akademi: "Tarladan sofraya"
- Mevcut akademi düzeniyle 6-7 adımlık ders: buğday → ambar → fırın → market → ev. Bir de "sen dene" adımı: ambar kur.
- **Öneri:** Ders biçerdöveri açar (yol paketindeki gibi ders bir şeyi açsın). Ambar dersten önce de kurulabilir.
- Çocuk derse hazırsa ilk tarla kurulunca ya da köy yetmezse ders önerilir.

## İlerleme
- 2026-12-19: kararlar önerildiği gibi onaylandı. 1. aşama yapıldı.
- 2026-12-19: 2. aşama taslağı (`docs/gorsel-kirsal-hizmet.png`), modeller kodda `@kirsal` ekiyle.
- 2026-12-19: kullanıcı modelleri onayladı; 2. aşama yapıldı (köy modeli ve adı, köy patikası yol sayılır, görev aracı yavaş).
- 2026-12-19: 3. aşama yapıldı (ambar, kış, stok, kamyon).
- 2026-12-19: köy alanı vurgusu ve 🍞 cümlesi; 4. aşama yapıldı (traktör, biçerdöver ‘tarim’ dersine bağlı, hasat ×1,5).
- 2026-12-20: 5. aşama yapıldı (Tarladan Sofraya dersi, biçerdöveri açar). Paket tamam.

## Kararlar (kullanıcı)
- A. Kural sertliği: yeni tarım yapısı köy dışına **hiç kurulamaz** (öneri) / kurulur ama yarı ürün verir.
- B. Ambarın etkisi: **kış deposu + tek kamyon** (öneri) / yalnızca tek kamyon (trafik).
- C. Akademi dersi: **biçerdöveri açar** (öneri) / yalnızca bilgi ve rozet.
- Sıra: 1 → 2 → 3 → 4 → 5 (öneri).

## Seslendirme
Yeni cümleler (neden, öğüt, haber, ders) paket 04’te birikir.
