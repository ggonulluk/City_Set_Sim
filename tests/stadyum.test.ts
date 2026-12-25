import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MAC } from '../src/data/araclar';
import { macIsigi, macIsikModel, MacIsikView } from '../src/render/macIsikView';
import { stadyumModel } from '../src/render/stadyum';
import { ucgen } from '../src/render/lod';

const at = (w: World, gun: number, saat: number) => { w.tick = Math.round(((gun - 1) * 24 + saat - 7) * 150); return w; };

function sehir(): World {
  const w = new World(5, 48, { flat: true });
  w.placeRoads(Array.from({ length: 30 }, (_, k) => [k, 20] as [number, number]), 2);
  expect(w.placeService(10, 21, 'stadyum')).toBe(true);
  return w;
}

describe('stadyum (SORULAR 213)', () => {
  it('model 3 × 3 kareye sığar, yüzey yönleri normalle aynı', () => {
    const g = stadyumModel('#888888');
    g.computeBoundingBox();
    const b = g.boundingBox!;
    for (const v of [b.max.x, b.max.z, -b.min.x, -b.min.z]) expect(v).toBeLessThanOrEqual(1.5);
    // Ters normal, gölgeyi ve karı bozar (yüksek grafikte tribün simsiyah çıkmıştı)
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    let ters = 0;
    for (let k = 0; k < p.count; k += 3) {
      const d = (a: number) => [p.getX(k + a) - p.getX(k), p.getY(k + a) - p.getY(k), p.getZ(k + a) - p.getZ(k)];
      const [a, c] = [d(1), d(2)];
      if ((a[1] * c[2] - a[2] * c[1]) * n.getX(k) + (a[2] * c[0] - a[0] * c[2]) * n.getY(k) + (a[0] * c[1] - a[1] * c[0]) * n.getZ(k) < -1e-7) ters++;
    }
    expect(ters).toBe(0);
  });

  it('ışık maçtan önce yanar, taraftar dağılınca söner, maçsız gün yanmaz', () => {
    const w = sehir();
    expect(macIsigi(at(w, 4, 17))).toBe(0);
    expect(macIsigi(at(w, 4, MAC.bas))).toBe(1);
    expect(macIsigi(at(w, 4, MAC.bit))).toBe(1);
    expect(macIsigi(at(w, 4, 23))).toBe(0);
    expect(macIsigi(at(w, 5, 20))).toBe(0);
  });

  it('tek çizim; yolsuz ya da elektriği kesik stadyum karanlık; düşük grafikte huzme yok', () => {
    const w = at(sehir(), 4, 20), v = new MacIsikView(w);
    v.update(1, true); expect(v.sayi).toBe(1); expect(v.group.children).toHaveLength(1);
    v.update(1, false); expect(v.sayi).toBe(0);
    w.events.karanlik.push([11.5, 22.5, 3]);
    v.update(1, true); expect(v.sayi).toBe(0);
    w.events.karanlik.length = 0;
    v.update(1, true); expect(v.sayi).toBe(1);
    w.bulldoze(Array.from({ length: 30 }, (_, k) => [k, 20] as [number, number]));
    v.update(1, true); expect(v.sayi).toBe(0);
    expect(ucgen(macIsikModel(false))).toBeLessThan(ucgen(macIsikModel(true)));
    expect(ucgen(macIsikModel(true))).toBeLessThan(2500);
  });
});
