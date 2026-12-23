import { expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';

/**
 * Performans bekçisi: tamamen dolu 64×64 şehirde bir simülasyon adımı.
 * Bilgisayarda ~0.25 ms ölçüldü; tablet 4-5 kat yavaş olsa bile saniyede 10 adım yükü küçük kalır.
 * Sınır geniş tutuldu, CI makineleri yavaş olabilir: amaç büyük bir gerilemeyi yakalamak.
 */
it('dolu şehirde simülasyon adımı ucuz kalır', () => {
  const w = new World(1, 64, { flat: true });
  for (let k = 2; k < 62; k += 6) {
    w.placeRoads(Array.from({ length: 60 }, (_, i) => [i + 2, k] as [number, number]), k % 18 === 2 ? 3 : 2);
    w.placeRoads(Array.from({ length: 60 }, (_, j) => [k, j + 2] as [number, number]), 2);
  }
  let id = 1;
  for (let j = 2; j < 62; j++) for (let i = 2; i < 62; i++) {
    if (w.isRoad(i, j)) continue;
    const z = i < 22 ? Zone.Commercial : i < 34 ? Zone.Industrial : Zone.Residential;
    w.zoneTiles([[i, j]], z);
    const f = w.roadFacing(i, j);
    if (f >= 0) w.buildings.set(w.idx(i, j), { id: id++, i, j, zone: z, level: 3, facing: f, variant: 0, bornTick: 0 });
  }
  w.version.buildings++;
  for (let k = 0; k < 2000; k++) w.step(); // ısınma: araçlar yola çıksın
  expect(w.traffic.cars.length).toBeGreaterThan(200);
  const t0 = performance.now();
  for (let k = 0; k < 2000; k++) w.step();
  const ms = (performance.now() - t0) / 2000;
  expect(ms).toBeLessThan(2);
  expect(JSON.stringify(w.toSave()).length).toBeLessThan(150_000);
}, 20000); // CI'da toplam 3,4-5,1 sn sürüyor; asıl ölçüt adım başına ms, bu yalnızca zaman aşımı
