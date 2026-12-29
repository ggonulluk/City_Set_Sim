#!/usr/bin/env python3
"""
Türkiye şehir haritaları (SORULAR 254): gerçek yükseklik verisinden oyunun arazisi. İstanbul'un üreticisi ayrıdır
(scripts/istanbul-harita.py). Kaynak, biçim ve atıf aynıdır: AWS Open Data "Terrain Tiles" (terrarium).

Çıktı: src/data/sehirler.ts (şehir başına 129x129 köşe, base64 Uint8).
DİKKAT: yayınlanmış şehrin verisi değişirse o haritadaki kayıtlı şehirler bozulur (kayıt araziyi yeniden üretir);
tests/sehirler.test.ts verinin özetini denetler.
Çalıştır: python3 scripts/sehir-harita.py [önizleme klasörü]   (önbellek: /tmp/sehir-karolar)
"""
import base64, heapq, io, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

Z, G, W = 11, 129, 0.5   # yakınlık, köşe sayısı, su seviyesi (sim/terrain WATER_LEVEL)
CACHE = '/tmp/sehir-karolar'
TABAN, OLCEK = -1, 25    # Uint8: değer = (yükseklik + 1) * 25, en çok 9,2

# batı, doğu boylam, güney enlem (kuzey: alan kare olacak kadar); tavan: `ref` metredeki oyun yüksekliği, us: eğri
# denizsiz: taban en alçak yerdir; nehir: sırayla geçilen noktalar (arası vadinin en alçak yolu), goller: bir nokta ve göl yüzünün üst sınırı (m)
# enAzSu / enAzKara: bundan küçük su ve kara parçaları (köşe) çevresine katılır
SEHIRLER = {
    # Körfez, Konak, Karşıyaka, Bornova; kuzeyde Gediz deltası
    'izmir': dict(alan=(26.80, 27.22, 38.27), tavan=3.6, ref=1000, us=1.1, enAzSu=200, enAzKara=40),
    # Çubuk Çayı kuzeyden iner, Akköprü'de Ankara Çayı olur ve batıya akar; güneyde Eymir ve Mogan gölleri
    'ankara': dict(alan=(32.63, 33.03, 39.72), tavan=3.6, ref=900, us=1.0, denizsiz=True,
                   nehir=[(32.955, 40.03), (32.935, 40.00), (32.835, 39.95), (32.63, 39.965)], goller=[(32.793, 39.775, 974), (32.824, 39.826, 972.5)]),
}

def tx(lon): return (lon + 180) / 360 * 2 ** Z
def ty(lat):
    r = math.radians(lat)
    return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** Z

def karo(a):
    p = f'{CACHE}/{Z}_{a[0]}_{a[1]}.png'
    if not os.path.exists(p):
        d = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{a[0]}/{a[1]}.png').read()
        open(p, 'wb').write(d)
    c = np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)
    return c[..., 0] * 256 + c[..., 1] + c[..., 2] / 256 - 32768

def uzaklik(m, n=12):
    """Maskeye köşe cinsinden uzaklık (4 komşu, en çok n)."""
    d = np.where(m, 0, 99)
    for _ in range(n):
        q = d.copy()
        q[1:] = np.minimum(q[1:], d[:-1] + 1); q[:-1] = np.minimum(q[:-1], d[1:] + 1)
        q[:, 1:] = np.minimum(q[:, 1:], d[:, :-1] + 1); q[:, :-1] = np.minimum(q[:, :-1], d[:, 1:] + 1)
        d = q
    return d

def kucukleri_sil(m, enaz):
    """Maskede `enaz` köşeden küçük parçaları kaldırır."""
    m, gor = m.copy(), np.zeros(m.shape, bool)
    for j, i in np.argwhere(m):
        if gor[j, i]: continue
        gor[j, i] = True; q = [(j, i)]
        for y, x in q:
            for b, a in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= b < G and 0 <= a < G and m[b, a] and not gor[b, a]: gor[b, a] = True; q.append((b, a))
        if len(q) < enaz:
            for y, x in q: m[y, x] = False
    return m

def akarsu(e, taban, ref, noktalar):
    """Noktaları vadinin en alçak yolundan birleştiren köşeler (Dijkstra: yükseklik pahalı)."""
    yol = []
    for a, b in zip(noktalar, noktalar[1:]):
        D, P, Q = {a: 0}, {}, [(0, a)]
        while Q:
            d, u = heapq.heappop(Q)
            if u == b: break
            if d > D[u]: continue
            for dj in (-1, 0, 1):
                for di in (-1, 0, 1):
                    v = (u[0] + dj, u[1] + di)
                    if v == u or not (0 <= v[0] < G and 0 <= v[1] < G): continue
                    n = d + math.hypot(di, dj) * (0.05 + (max(0, e[v] - taban) / ref * 20) ** 2)
                    if n < D.get(v, 1e18): D[v] = n; P[v] = u; heapq.heappush(Q, (n, v))
        while b != a: yol.append(b); b = P[b]
        yol.append(a)
    return yol

def uret(s):
    lon0, lon1, lat0 = s['alan']
    lat1 = round(lat0 + (lon1 - lon0) * math.cos(math.radians(lat0 + 0.15)), 4)
    xs = range(int(tx(lon0)), int(tx(lon1)) + 1); ys = range(int(ty(lat1)), int(ty(lat0)) + 1)
    liste = [(x, y) for y in ys for x in xs]
    with ThreadPoolExecutor(8) as ex: t = dict(zip(liste, ex.map(karo, liste)))
    E = np.block([[t[(x, y)] for x in xs] for y in ys])
    yari = (tx(lon1) - tx(lon0)) * 256 / (G - 1) / 2
    e, su = np.zeros((G, G)), np.zeros((G, G))
    for j in range(G):
        for i in range(G):
            c = (tx(lon0 + (lon1 - lon0) * i / (G - 1)) - xs[0]) * 256
            r = (ty(lat1 - (lat1 - lat0) * j / (G - 1)) - ys[0]) * 256
            a = E[max(0, int(r - yari)):int(r + yari) + 1, max(0, int(c - yari)):int(c + yari) + 1]
            su[j, i] = (a <= 0).mean()
            e[j, i] = a[a > 0].mean() if (a > 0).any() else 0
    # Çevresiyle ortalama: delta ve kıyı tek karelik su ve kara parçalarına bölünmesin
    p = np.pad(su, 1, mode='edge')
    su = sum(p[1 + b:G + 1 + b, 1 + a:G + 1 + a] for b in (-1, 0, 1) for a in (-1, 0, 1)) / 9
    if s.get('denizsiz'):
        taban = np.percentile(e, 2)
        kare = lambda p: (min(G - 1, max(0, round((lat1 - p[1]) / (lat1 - lat0) * (G - 1)))), min(G - 1, max(0, round((p[0] - lon0) / (lon1 - lon0) * (G - 1)))))
        kara = np.ones((G, G), bool)
        for j, i in akarsu(e, taban, s['ref'], [kare(p) for p in s['nehir']]): kara[j:j + 2, i:i + 2] = False
        for *p, ust in s['goller']:  # göl: noktanın çevresinde, bu yüksekliği aşmayan bağlı alan (ham veri)
            gx, gy = int((tx(p[0]) - xs[0]) * 256), int((ty(p[1]) - ys[0]) * 256)
            bas = min(((b, a) for b, a in np.argwhere(E <= ust)), key=lambda k: abs(k[0] - gy) + abs(k[1] - gx))
            q, m = [bas], np.zeros(E.shape, bool); m[bas] = True
            for y, x in q:
                for b, a in ((y + dj, x + di) for dj in (-1, 0, 1) for di in (-1, 0, 1)):
                    if 0 <= b < E.shape[0] and 0 <= a < E.shape[1] and not m[b, a] and E[b, a] <= ust: m[b, a] = True; q.append((b, a))
            n0 = kara.sum()
            for j in range(G):
                for i in range(G):
                    c = (tx(lon0 + (lon1 - lon0) * i / (G - 1)) - xs[0]) * 256; r = (ty(lat1 - (lat1 - lat0) * j / (G - 1)) - ys[0]) * 256
                    if m[int(r - yari):int(r + yari) + 1, int(c - yari):int(c + yari) + 1].mean() >= 0.35: kara[j, i] = False
            print('  göl', p, 'ham', len(q), 'köşe', n0 - kara.sum())
        e = np.maximum(0, e - taban)
    else:
        kara = ~kucukleri_sil(su >= 0.5, s['enAzSu'])
        kara = kucukleri_sil(kara, s['enAzKara'])
    h = W + 0.2 + s['tavan'] * (e / s['ref']) ** s['us']
    dk, ds = uzaklik(kara), uzaklik(~kara)
    # Deniz kıyıda sığ, açıkta derin; kumsal ilk şerit, yamaç kıyıdan biraz içeride başlar (sahil yolu kurulsun)
    o = np.where(kara, h, np.maximum(W - 1.2, W - 0.1 - 0.2 * np.maximum(0, dk - 1)))
    o = np.where(kara & (ds == 1), W + 0.12, o)
    o = np.where(kara & (ds >= 2), np.minimum(np.maximum(o, W + 0.2), W + 0.2 + 0.35 * (ds - 2)), o)
    return o, (lon0, lon1, lat0, lat1)

os.makedirs(CACHE, exist_ok=True)
ts = '''/**
 * Türkiye şehir haritaları (SORULAR 254): gerçek yükseklik verisinden üretildi, elle düzenleme yapma.
 * Üretici: scripts/sehir-harita.py. 129x129 köşe; yükseklik = taban + değer / olcek. Kuzey üstte (z küçük), doğu sağda.
 * alan: [batı boylam, doğu boylam, güney enlem, kuzey enlem]. Yayınlanmış şehrin verisi değişmez (kayıtlar bozulur).
 */
export interface GercekVeri { boyut: number; taban: number; olcek: number; alan: readonly [number, number, number, number]; veri: string }

export const SEHIR_VERI: Record<string, GercekVeri> = {
'''
for ad, s in SEHIRLER.items():
    o, alan = uret(s)
    q = np.clip(np.round((o - TABAN) * OLCEK), 0, 255).astype(np.uint8)
    ts += f"  {ad}: {{ boyut: {G}, taban: {TABAN}, olcek: {OLCEK}, alan: [{', '.join(map(str, alan))}], veri: '{base64.b64encode(q.tobytes()).decode()}' }},\n"
    print(ad, 'deniz %%%.0f' % (100 * (o < W).mean()), 'en yüksek %.1f' % o.max())
    if len(sys.argv) > 1:
        im = np.where((o < W)[..., None], [40, 90, 200], (np.clip(90 + (o - W) * 40, 0, 255))[..., None].repeat(3, 2)).astype(np.uint8)
        Image.fromarray(im).resize((G * 5, G * 5), Image.NEAREST).save(f'{sys.argv[1]}/{ad}.png')
open('src/data/sehirler.ts', 'w').write(ts + '};\n')
