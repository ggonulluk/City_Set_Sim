# Minik Şehir: veri kaynakları

## İstanbul haritası (Not 44)

Yükseklik ve deniz verisi: **AWS Open Data "Terrain Tiles"** (Mapzen), terrarium biçimi,
https://registry.opendata.aws/terrain-tiles/

Bu bölgedeki asıl kaynaklar:
- SRTM: NASA / USGS (kamu malı)
- EU-DEM: "Produced using Copernicus data and information funded by the European Union - EU-DEM layers."
- GMTED2010: USGS (kamu malı)
- ETOPO1: NOAA (kamu malı)

İşleme: `scripts/istanbul-harita.py` yaklaşık 70 km × 70 km'lik alanı (boylam 28.50-29.34, enlem 40.77-41.40)
oyunun ızgarasına küçültür. Oyun için değişiklikler: yükseklikler abartıldı, Boğaz en az 2 kare ve Haliç en az 1 kare
genişliğe açıldı, deniz seviyesinin üstündeki Terkos Gölü yaklaşık yerine elle eklendi. Ormanlar gerçek konumlarında değil,
kuzeyde daha sık olacak biçimde üretilir. OpenStreetMap verisi kullanılmadı.

## Sesler

Ayrıntı: `ses/KAYNAKLAR.md`.
