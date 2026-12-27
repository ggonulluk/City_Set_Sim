import { afterEach, describe, expect, it } from 'vitest';
import { ARAC_AKIS } from '../src/data/araclar';
import { AracAkisi } from '../src/render/aracAkisi';
import { CarView } from '../src/render/carView';
import { buildDemoCity } from '../src/sim/demo';
import { aracOfset, pose, type Car, type Pose } from '../src/sim/traffic';

const bos = (): Pose => ({ x: 0, z: 0, dx: 0, dz: 0 });

describe('araçların akıcı çizimi (SORULAR 250)', () => {
  afterEach(() => { ARAC_AKIS.acik = true; });

  it('şehirde sıçrama ve geri gitme yok; eski çizimde vardı', () => {
    const w = buildDemoCity(), akis = new AracAkisi(), p = bos(), e = bos();
    for (let n = 0; n < 1300; n++) w.step();
    const son = new Map<Car, { x: number; z: number; ex: number; ez: number; dx: number; dz: number; yol: number[] }>();
    let eski = 0, yeni = 0, geri = 0, kare = 0, enCok = 0;
    for (let n = 0; n < 250; n++) {
      w.step();
      for (let a = 0; a < 1; a += 1 / 6) for (const c of w.traffic.cars) {
        akis.yer(w, c, (w.tick + a) * 0.1, (1 - a) * 0.1, p);
        const t = c.path[c.k];
        pose(w.size, c.path[c.k - 1] ?? -1, t, c.path[c.k + 1] ?? -1, Math.min(0.999, c.t + c.v * 0.1 * a), aracOfset(w.roads[t], !!w.tekYon[t], c), e, w.gobekMi(t));
        const o = son.get(c);
        if (o) {
          const h = Math.hypot(p.x - o.x, p.z - o.z); kare++;
          enCok = Math.max(enCok, h);
          if (h > 0.12) yeni++;
          if (Math.hypot(e.x - o.ex, e.z - o.ez) > 0.12) eski++;
          if (o.yol === c.path && h > 0.004 && (p.x - o.x) * o.dx + (p.z - o.z) * o.dz < -1e-3) geri++;
        }
        son.set(c, { x: p.x, z: p.z, ex: e.x, ez: e.z, dx: p.dx, dz: p.dz, yol: c.path });
      }
    }
    expect(kare).toBeGreaterThan(50000);
    expect(eski).toBeGreaterThan(500);
    expect([yeni, geri, Math.round(enCok * 100) / 100]).toEqual([0, 0, expect.any(Number)]);
  }, 60000);

  it('kuyrukta araçlar iç içe girmez, araç gerçek yerini aşmaz ve sonunda ona oturur', () => {
    const w = { size: 20, roads: new Uint8Array(400).fill(1), tekYon: new Uint8Array(400), gobekMi: () => false }, akis = new AracAkisi();
    const path = Array.from({ length: 12 }, (_, k) => 100 + k), arac = (id: number, x: number) => ({ id, path, k: 0, t: 0, v: 0, lane: 0, x }) as unknown as Car & { x: number };
    const on = arac(1, 3), arka = arac(2, 2.66), a = bos(), b = bos();
    const yaz = (c: Car & { x: number }, yeni: number) => { c.v = (yeni - c.x) / 0.1; c.x = yeni; c.k = Math.floor(yeni); c.t = yeni - c.k; };
    for (let n = 1; n < 80; n++) {
      yaz(on, Math.min(6.4, on.x + 0.22)); yaz(arka, Math.min(on.x - 0.34, arka.x + 0.24)); // öndeki birden durur
      for (let q = 0; q < 6; q++) {
        akis.yer(w, on, (n + q / 6) * 0.1, (1 - q / 6) * 0.1, a); akis.yer(w, arka, (n + q / 6) * 0.1, (1 - q / 6) * 0.1, b);
        expect(a.x - b.x).toBeGreaterThan(0.33); expect(a.x).toBeLessThanOrEqual(on.x + 1e-6);
      }
    }
    expect(a.x).toBeCloseTo(6.4, 2); expect(b.x).toBeCloseTo(6.06, 2);
  });

  it('takip ve dokunuş aracın göründüğü yeri kullanır; kapatılınca eski çizim döner', () => {
    const w = buildDemoCity(), v = new CarView(w, 400, 400), p = bos();
    for (let n = 0; n < 300; n++) w.step();
    v.update(0.5, 0.1); const c = w.traffic.cars[0];
    expect(v.aracYeri(c, p)).toBe(true);
    ARAC_AKIS.acik = false;
    expect(v.aracYeri(c, p)).toBe(false);
    v.update(0.5, 0.1);
    v.dispose();
  });
});
