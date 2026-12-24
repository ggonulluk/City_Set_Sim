"""Kenarı kesilebilen simgeyi (maskable) üretir: resmin tamamı küçülür, kenarlar resmin devamıyla dolar.
Telefon simgeyi daireye kesince yalnızca ortadaki %80'lik daire kesin görünür; el ve fırça onun içinde kalmalı.
Kaynak: scripts/simge-kaynak.png (köşesi yuvarlatılmamış resim) değişirse yeniden çalıştır: python3 scripts/simge-maskeli.py"""
import sys
from PIL import Image

N, OLCEK = 512, 0.76
KAYNAK = sys.argv[1] if len(sys.argv) > 1 else 'scripts/simge-kaynak.png'
HEDEF = sys.argv[2] if len(sys.argv) > 2 else 'public/simge/simge-maskable-512.png'

a = Image.open(KAYNAK).convert('RGB').resize((N, N))
p = a.load()
o = Image.new('RGB', (N, N))
q = o.load()
kay = (N - N * OLCEK) / 2
L = N - 1


def ayna(v):
    v = -v if v < 0 else 2 * L - v if v > L else v
    return max(0, min(L, v))


CIM = p[L, L]
UST, ALT, UFUK, YUMUSAK = p[60, 2], p[60, 200], 262, 34


def kar(a, b, t):
    t = max(0, min(1, t))
    return tuple(round(a[k] + (b[k] - a[k]) * t) for k in range(3))


def fon(y):
    """Resmin arkası: yukarıda gök, ufuktan sonra çim."""
    return kar(kar(UST, ALT, y / 200), CIM, (y - UFUK + 5) / 10)


def nokta(x, y):
    """Resim, dışında devamı: gök ve çim sürer, kol çapraz uzar, bulut aynalanır; yan kenar yumuşar."""
    ic = 0 <= x <= L and 0 <= y <= L
    kol = 440 < x + y < 600 and (x < 90 and y > 400)
    if kol and not ic:
        t = max(-x, y - L)
        if 0 <= y - t <= L and 0 <= x + t <= L:
            return p[int(x + t), int(y - t)]
    if ic:
        r = p[int(x), int(y)]
        if y > 188 and not kol:
            r = kar(fon(y), r, min(x, L - x) / YUMUSAK)
        elif y < YUMUSAK:
            r = kar(fon(y), r, y / YUMUSAK)
        return r
    if 112 < y <= 188:
        d = -x if x < 0 else x - L
        return kar(p[int(ayna(x)), int(y)], fon(y), (d - 60) / 20)
    return CIM if y > L else fon(y)


for Y in range(N):
    for X in range(N):
        # 2 × 2 örnek: küçülürken kenar pürüzsüz kalsın
        c = [nokta((X + u - kay) / OLCEK, (Y + v - kay) / OLCEK) for u in (.25, .75) for v in (.25, .75)]
        q[X, Y] = tuple(round(sum(k[n] for k in c) / 4) for n in range(3))
o.save(HEDEF, optimize=True)
