# Başlangıç ekranı: harita (SORULAR 223)

Kullanıcı isteği: logo, oyun adı, düğme biçimi ve adları aynı kalsın; düğmeler geniş bir haritada küçük şehirler gibi dağılsın; yaş rahat seçilsin.
Taslak: `docs/gorsel-baslangic-taslak.png` (betik scratchpad `basT.cjs`; şehirler oyunun kendi modelleri, düğmeler çizim, oyunda kod yok).

| Düğme | Haritadaki şehir |
|---|---|
| Devam et | En büyük şehir, ortada |
| Yeni şehir | Yolları çizilmiş, birkaç evli boş arsa |
| Şehirlerim | Yan yana üç küçük şehir |
| Ayarlar | Fabrika ve su kulesi |
| Görev Modu (eski adı Görev Merkezi) | İtfaiye, hastane, polis |

Yaş: altta her zaman görünen üç düğme. Bugün ayrı bir ekrana gidiliyor.

Durum: A-D önerildiği gibi onaylandı ve yapıldı (2026-12-25), `docs/gorsel-baslangic-harita.png`.
Resimler `npm run build && node scripts/baslangic-harita.mjs` ile üretilir; yerler `src/data/baslangicHarita.ts`de.

## Kararlar (onaylı)
- **A. Görev Modu** (ad kullanıcı kararı, 2026-12-25) haritada beşinci şehir olarak kalsın mı? Kullanıcının listesinde yoktu. Öneri: kalsın, başka girişi yok.
- **B. Zemin** hazır resim mi, canlı çizim mi? Öneri: resim. Canlı çizim açılışta ikinci bir şehir yükler. Karşılığı: son şehir artık arkada görünmez, yalnızca Devam et düğmesindeki resimde kalır.
- **C. İlk açılış** (kayıt yok): ortadaki düğme "Başla" olur, basınca bugünkü üç oyun türü kartı açılır.
- **D. 12 yaş ve üstü** için ebeveyn sorusu bugünkü gibi kalır.

## Çelişki denetimi
- Üç düzen: geniş, dik, yatay. Alçak bilgisayar penceresi de (560 pikselden kısa) yatay düzeni kullanır.
- Yaş seçilmemişse şerit sarı çerçeveli durur. "Başla"ya yaşsız basılırsa önce yaş, sonra oyun türü sorulur.
- Canlı şehir resmin arkasında çizilmeye devam eder (bugünkü gibi).
- Şehrim ve Ayarlar panelleri bu ekranın üstünde açılmaya devam eder.
- `BAS_HARITA.acik: false` eski ekranı geri getirir.
