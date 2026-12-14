#!/usr/bin/env python3
"""
İstanbul haritası (Not 44): gerçek yükseklik verisinden oyunun arazisini üretir.

Kaynak: AWS Open Data "Terrain Tiles" (Mapzen), terrarium biçimi:
  https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
  yükseklik (m) = R*256 + G + B/256 - 32768 (deniz altı eksi)
Bu bölgede verinin kaynakları: SRTM (NASA), EU-DEM (Copernicus), GMTED2010 (USGS), ETOPO1 (NOAA).
Atıf oyunda yeni şehir kartında ve public/KAYNAKLAR.md'de.

Çıktı: src/data/istanbul.ts (129x129 köşe yüksekliği, oyun biriminde, base64 Uint8).
Oyun kuralları için abartmalar (gerçek ölçekte kaybolurlar):
  - Boğaz en az ~2 kare, Haliç en az ~1 kare genişliğe açılır.
  - Deniz seviyesi üstündeki Terkos Gölü verde yok: yaklaşık konumuna elle eklenir.
  - Yükseklik ~4 kat abartılır (çocuk tepeleri görsün), dağ karı yok.
Çalıştır: python3 scripts/istanbul-harita.py  (önbellek: /tmp/istanbul-karolar)
"""
import base64, io, math, os, sys, urllib.request
import numpy as np
from PIL import Image

Z = 11
LON0, LON1 = 28.50, 29.34   # ~70 km
LAT0, LAT1 = 40.77, 41.40   # ~70 km
G = 129                      # köşe sayısı (128 kare); oyun 64 kareye örnekler
W = 0.5                      # su seviyesi (sim/terrain WATER_LEVEL)
CACHE = '/tmp/istanbul-karolar'

def tx(lon): return (lon + 180) / 360 * 2 ** Z
def ty(lat):
    r = math.radians(lat)
    return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** Z

def tile(x, y):
    os.makedirs(CACHE, exist_ok=True)
    p = f'{CACHE}/{Z}_{x}_{y}.png'
    if not os.path.exists(p):
        d = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png').read()
        open(p, 'wb').write(d)
    a = np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

x0, x1 = int(tx(LON0)), int(tx(LON1))
y0, y1 = int(ty(LAT1)), int(ty(LAT0))
elev = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        elev[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = tile(x, y)

def px(lon, lat):
    """Coğrafi nokta -> yüksek çözünürlüklü dizideki (sütun, satır)."""
    return (tx(lon) - x0) * 256, (ty(lat) - y0) * 256

def dilate(mask, r):
    out = mask.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r:
                out |= np.roll(np.roll(mask, dy, 0), dx, 1)
    return out

def box(lon_a, lon_b, lat_a, lat_b):
    m = np.zeros(elev.shape, bool)
    ca, ra = px(lon_a, lat_b); cb, rb = px(lon_b, lat_a)
    m[int(ra):int(rb) + 1, int(ca):int(cb) + 1] = True
    return m

# Bir oyun karesi kaç piksel: genişletme yarıçapları buna göre
cell_px = (px(LON1, LAT0)[0] - px(LON0, LAT0)[0]) / 64
sea = elev <= 0  # açık deniz verisi çoğu yerde tam 0
# Boğaz: ~2 kare genişlik (her yandan ~0.7 kare)
bogaz = box(28.97, 29.16, 41.0, 41.26)
sea |= dilate(sea, int(cell_px * 1.0)) & bogaz
# Haliç: ~1 kare
halic = box(28.925, 28.985, 41.013, 41.075)
sea |= dilate(sea, int(cell_px * 0.45)) & halic
elev = np.where(sea & (elev >= 0), -15.0, elev)  # deniz artık hep eksi

# Terkos Gölü (deniz seviyesinin üstünde, veride kara): yaklaşık elips
rows, cols = np.indices(elev.shape)
for lon, lat, rx_km, ry_km, ang in [(28.585, 41.312, 5.5, 1.5, -12)]:
    c, r = px(lon, lat)
    kmpx = cell_px / (70.5 / 64)
    a = math.radians(ang)
    dx, dy = cols - c, rows - r
    u = (dx * math.cos(a) + dy * math.sin(a)) / (rx_km * kmpx)
    v = (-dx * math.sin(a) + dy * math.cos(a)) / (ry_km * kmpx)
    elev = np.where(u * u + v * v < 1, -8.0, elev)

# Köşe noktalarında, çevresinin ortalaması (kutu süzgeci): G x G
out = np.zeros((G, G))
half = cell_px * 64 / (G - 1) / 2
for j in range(G):
    lat = LAT1 - (LAT1 - LAT0) * j / (G - 1)   # j büyüdükçe güney (oyunda z aşağı = güney)
    for i in range(G):
        lon = LON0 + (LON1 - LON0) * i / (G - 1)
        c, r = px(lon, lat)
        a = elev[max(0, int(r - half)):int(r + half) + 1, max(0, int(c - half)):int(c + half) + 1]
        land = (a >= 0).mean()
        e = a[a >= 0].mean() if land >= 0.5 else a[a < 0].mean()
        if land >= 0.5:
            h = W + 0.3 + 3.0 * (max(e, 0) / 540) ** 0.85
        else:
            h = W - 0.35 - 0.75 * min(1.0, -e / 40)
        out[j, i] = h

lo, hi = -1.0, 5.375
q = np.clip(np.round((out - lo) * 40), 0, 255).astype(np.uint8)
b64 = base64.b64encode(q.tobytes()).decode()
ts = f'''/**
 * İstanbul haritası (Not 44): gerçek yükseklik verisinden üretildi, elle düzenleme yapma.
 * Üretici: scripts/istanbul-harita.py. Alan: boylam {LON0}-{LON1}, enlem {LAT0}-{LAT1} (~70 km x 70 km).
 * {G}x{G} köşe; değer = (yükseklik - ({lo})) * 40, Uint8, base64. Kuzey üstte (z küçük), doğu sağda (x büyük).
 * Kaynak ve atıf: HARITA_KAYNAK (data/haritalar.ts), public/KAYNAKLAR.md.
 */
export const ISTANBUL_VERI = {{
  boyut: {G},
  taban: {lo},
  olcek: 40,
  veri: '{b64}',
}};
'''
open('src/data/istanbul.ts', 'w').write(ts)
# Göz kontrolü için önizleme
img = Image.new('RGB', (G, G))
p = img.load()
for j in range(G):
    for i in range(G):
        h = out[j, i]
        p[i, j] = (40, 90, 200) if h < W else (int(90 + (h - W) * 45),) * 3
img.resize((G * 4, G * 4), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/istanbul-onizleme.png')
print('tamam', len(b64), 'karakter')
