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

## Sesler

Ayrıntı: `ses/KAYNAKLAR.md`.
