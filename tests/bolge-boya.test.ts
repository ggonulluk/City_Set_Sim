import { expect, it } from 'vitest';
import type * as THREE from 'three';
import { BOLGE_BOYA, bolgeParlaklik, CityView } from '../src/render/cityView';
import { World } from '../src/sim/world';

it('bölge boyası binanın altından taşmaz, gece kararır; kapalıyken eski görünüm (SORULAR 309)', () => {
  const w = new World(42, 32, { flat: true });
  w.placeRoads(Array.from({ length: 6 }, (_, k) => [5 + k, 10]), 1);
  w.zones[w.idx(6, 9)] = w.zones[w.idx(8, 9)] = 1;
  const nokta = () => { const v = new CityView(w); v.update(); return ((v as unknown as { zones: THREE.Mesh }).zones.geometry.getAttribute('position')?.count) ?? 0; };
  const bos = nokta();
  w.placeBuilding(6, 9); w.version.buildings++;
  expect(w.buildingAt(6, 9)).toBeTruthy();
  expect(nokta()).toBe(bos / 2); // yalnızca boş kare boyalı
  BOLGE_BOYA.serit = true; const eski = nokta(); BOLGE_BOYA.serit = false;
  expect(eski).toBeGreaterThan(bos / 2);
  expect(bolgeParlaklik(0, false)).toBe(1);
  expect(bolgeParlaklik(1, false)).toBeCloseTo(BOLGE_BOYA.gece);
  expect(bolgeParlaklik(1, true)).toBe(1); // kurma aracında plan gece de okunur
});
