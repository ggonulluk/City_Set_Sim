# Minik Şehir: veri kaynakları

## İstanbul haritası (Not 44)

Yükseklik ve deniz verisi: **AWS Open Data "Terrain Tiles"** (Mapzen), terrarium biçimi,
https://registry.opendata.aws/terrain-tiles/

Bu bölgedeki asıl kaynaklar:
- SRTM: NASA / USGS (kamu malı)
- EU-DEM: "Produced using Copernicus data and information funded by the European Union - EU-DEM layers."
- GMTED2010: USGS (kamu malı)
- ETOPO1: NOAA (kamu malı)

İşleme: `scripts/istanbul-harita.py` yaklaşık 42 km × 42 km'lik alanı (boylam 28.77-29.27, enlem 40.88-41.26)
oyunun ızgarasına küçültür. Oyun için değişiklikler: yükseklikler abartıldı, Boğaz en az 2 kare ve Haliç en az 1 kare
genişliğe açıldı. Ormanlar gerçek konumlarında değil,
kuzeyde daha sık olacak biçimde üretilir. OpenStreetMap verisi kullanılmadı.

## İzmir haritası (SORULAR 254)

Aynı veri ve kaynaklar (AWS Terrain Tiles). İşleme: `scripts/sehir-harita.py`, yaklaşık 37 km × 37 km
(boylam 26.80-27.22, güney enlem 38.27). Oyun için değişiklikler: yükseklikler abartıldı, Gediz deltasındaki küçük su ve
kara parçaları çevresine katıldı. Ormanlar gerçek konumlarında değildir. OpenStreetMap verisi kullanılmadı.

## Ankara haritası (SORULAR 254)

Aynı veri ve kaynaklar (AWS Terrain Tiles). İşleme: `scripts/sehir-harita.py`, yaklaşık 34 km × 34 km
(boylam 32.63-33.03, güney enlem 39.72). Oyun için değişiklikler: yükseklikler abartıldı; Çubuk Çayı ve Ankara Çayı'nın yolu
vadinin en alçak yerinden hesaplandı ve genişletildi; bütün sular oyunda aynı yükseklikte çizilir. Ormanlar gerçek
konumlarında değildir. OpenStreetMap verisi kullanılmadı.

## Sesler

Ayrıntı: `ses/KAYNAKLAR.md`.

## Yedek simgeler

Eski cihazlarda bulunmayan altı simge (🛖 🛝 🪙 🪣 🪨 🪺) için küçük yazı tipi (`src/ui/simge-yedek.woff2`).
- Çizimler: Twemoji, © Twitter, Inc. ve katkıda bulunanlar, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
- Yazı tipi: twemoji-colr-font 15.0.3, SIL Open Font License 1.1 (https://openfontlicense.org)
- Değişiklik: yalnızca bu altı simge ayrıldı.
