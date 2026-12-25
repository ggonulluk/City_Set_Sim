import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { BuildingView, SERVICE_MODELS } from '../src/render/buildingView';
import { cornerHeight } from '../src/sim/terrain';

describe('simge çatının üstünde (SORULAR 214)', () => {
  it('tepe, çizilen modelin boyunu izler: bina yükselince o da yükselir', () => {
    const w = new World(5, 48, { flat: true });
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [k, 20] as [number, number]), 2);
    w.zoneTiles([[5, 21]], Zone.Residential);
    w.placeBuilding(5, 21, 1);
    expect(w.placeService(10, 21, 'stadyum')).toBe(true);
    const v = new BuildingView(w), b = w.buildingAt(5, 21)!, yer = cornerHeight(w.terrain, 5, 21);
    v.update(10);
    const kisa = v.tepe(b) - yer;
    b.level = 3; w.version.buildings++;
    v.update(20);
    const uzun = v.tepe(b) - yer;
    expect(uzun).toBeGreaterThan(1.35); // eski sabit yükseklik: simge binanın içinde kalıyordu
    expect(uzun).toBeGreaterThan(kisa + 0.5);
    const g = SERVICE_MODELS['hizmet-stadyum'](); g.computeBoundingBox();
    expect(v.tepe(w.buildingAt(11, 22)!) - yer).toBeCloseTo(g.boundingBox!.max.y, 2);
  });
});
