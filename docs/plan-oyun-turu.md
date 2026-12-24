# Oyun türü: tek soruda üç seçenek (SORULAR 200)

Taslak görsel: `docs/gorsel-oyun-turu-taslak.png`. **Kararlar A-E önerildiği gibi onaylandı (2026-12-24).**

## Bugün
- İki ayrı ayar var: Yardım (🕹️ Arcade / 🧭 Sim) Ayarlar'da, oyun türü (🪙 Bütçeli / 🎨 Serbest) Yeni şehir ekranında. Dört birleşim mümkün.
- Çocuk ikisinin farkını anlayamaz. Sim'in açıklaması da eksik: "aracı sen bulursun" diyor, mal zincirinin zorunlu olduğunu söylemiyor.
- Sim + Serbest zayıf: para yok ama dükkân mal bekliyor.
- **Asıl çelişki:** oyun türü şehre, Yardım cihaza ait. Usta şehrinde oynayıp sonra kolay bir şehir açan çocuk orada da zor kurallarla karşılaşır.

## Öneri

| | 🎨 Serbest Kur | 🪙 Şehir Başkanı | 🧭 Usta Başkan |
|---|---|---|---|
| Para | yok | var | var |
| Yapılar | hepsi baştan açık | nüfusla açılır | nüfusla açılır |
| 👉 Götür | var | var | yok, aracı kendin bulursun |
| Mal ve ham madde zinciri | beklemez | beklemez | zorunlu |
| Altta ne var | Arcade + Serbest | Arcade + Bütçeli | Sim + Bütçeli |
| Yaşın önerdiği | 5-8 | 9-11 | 12+ |

Yeni bir kural yazılmıyor: bugünkü iki ayarın üç hazır birleşimi. Yaş yalnızca öneriyi seçer ("Sana önerilen"), çocuk başkasına dokunabilir.

## Nerede
1. **İlk açılış:** yaş sorusundan sonra başlangıç kartında üç tür; önerilen seçili gelir. Yalnızca hiç şehri olmayanda görünür.
2. **Yeni şehir:** Bütçeli / Serbest çiftinin yerine aynı üç kart.
3. **Ayarlar:** Yardım satırı kalır, "bu şehirde" diye yazar ve zinciri de anlatır. Sim + Serbest isteyen buradan yapar.

## Çelişki denetimi
- **Eski kayıtlar:** Yardım artık şehirle kaydedilir. Eski kayıtta bu bilgi yoktur, cihazdaki ayar kullanılır; hiçbir şehir kendiliğinden zorlaşmaz ya da kolaylaşmaz.
- **Geri al, çağ geçişi, destek parası:** Sim'e bağlı kurallar aynı bayraktan okunmaya devam eder.
- **Serbest → Bütçeli geçişi** (🎨 düğmesi) aynen kalır; yeni ad "Şehir Başkanı ol".
- **Adlar:** "Arcade" ve "Sim" yalnızca Ayarlar'da kalır, ilk ekranda görünmez.
- **Telefon:** üç kart alt alta, küçük ekranda kart kayar.

## Adımlar (her biri ayrı main'e)
1. Yardım şehre kaydedilir + Sim açıklaması düzelir. Görünen değişiklik az, ama ötekilerin temeli. **Yapıldı:** `World.yardim/yardimSec`; yeni seçim ayrı anahtarda, açılmamış eski kayıtlar etkilenmez.
2. Üç tür kartı: Yeni şehir ve ilk açılış; testler, telefon görüntüsü. **Yapıldı:** ses paketine 4 cümle (üç ad + Usta Başkan açıklaması); öbür iki açıklamanın kaydı vardı.

Bu iş bitince arayüz tanıtımı (SORULAR 156) bu üç türü anlatarak başlar.

## Kararlar
- **A.** Adlar: Serbest Kur, Şehir Başkanı, Usta Başkan. Öneri: evet.
- **B.** Yardım ayarı şehre ait olsun. Öneri: evet, yoksa iki şehir birbirini etkiler.
- **C.** Sim + Serbest ilk ekranda görünmesin, Ayarlar'da kalsın. Öneri: evet.
- **D.** Usta Başkan'a ebeveyn sorusu konmasın (yalnızca oyun zorluğu, konu değil). Öneri: konmasın.
- **E.** Karta dokununca açıklaması okunsun. Öneri: evet, 5-6 yaş okuyamaz; paket 05'e 3 kısa cümle ekler.
