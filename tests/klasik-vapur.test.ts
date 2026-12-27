import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { VAPUR } from '../src/data/raylar';
import { klasikVapur } from '../src/render/klasikVapur';
import { ucgen } from '../src/render/lod';
import { istanbulVapuru, VapurView } from '../src/render/vapurView';
import { vapurDonus, type VapurYer } from '../src/sim/vapur';
import { Tile, tileAt } from '../src/sim/terrain';
import { World } from '../src/sim/world';

const basina = VAPUR.hatBasina;
afterEach(() => { VAPUR.klasik.acik = true; VAPUR.hatBasina = basina; });
const gemi = (v: VapurView) => (v as unknown as { gemiler: Record<'yeni' | 'eski', THREE.InstancedMesh> }).gemiler;
/** İstanbul haritasında kıyıdan kıyıya bir hat; hat uzunluğu en az `enAz` su karesi. */
function istanbul(enAz: number): World {
  const w = new World(42, 64, { map: 'istanbul' }), l: [number, number][] = [];
  for (let j = 34; j < 48; j++) for (let i = 22; i < 38; i++) if (w.canIskele(i, j)) l.push([i, j]);
  for (const a of l) for (const b of l) { const y = w.vapurYolu(a, b); if (y && y.length >= enAz && w.placeVapur(a, b)) return w; }
  throw new Error('hat yok');
}

describe('klasik İstanbul vapuru (SORULAR 245)', () => {
  it('şamandırası olmayan kısa hatta da iskeleler çizilir (SORULAR 248)', () => {
    for (const harita of ['istanbul', 'ada'] as const) {
      const w = new World(42, 64, { map: harita }), v = new VapurView(w), l: [number, number][] = [];
      for (let j = 2; j < 62; j++) for (let i = 2; i < 62; i++) if (w.canIskele(i, j)) l.push([i, j]);
      const cift = l.flatMap((a) => l.filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 6).map((b) => [a, b] as const)).find(([a, b]) => (w.vapurYolu(a, b)?.length ?? 99) <= 5)!;
      expect(w.placeVapur(...cift)).toBe(true);
      v.update(1);
      expect(ucgen((v as unknown as { statics: THREE.Mesh }).statics.geometry)).toBeGreaterThan(100);
    }
  });

  it('yalnızca İstanbul haritasında; kapalıyken ve öteki haritalarda sade vapur', () => {
    const boy = (w: World) => ucgen(gemi(new VapurView(w)).yeni.geometry), sade = ucgen(istanbulVapuru());
    const ist = new World(42, 64, { map: 'istanbul' });
    expect(boy(ist)).toBe(ucgen(klasikVapur()));
    expect(boy(new World(42, 64, { map: 'ada' }))).toBe(sade);
    VAPUR.klasik.acik = false;
    expect(boy(ist)).toBe(sade);
  });

  it('model: üçgen bütçesinde, boyu sade vapur kadar, camları gece yanar', () => {
    const a = klasikVapur(), b = istanbulVapuru();
    a.computeBoundingBox(); b.computeBoundingBox();
    expect(ucgen(a)).toBeLessThanOrEqual(2600);
    expect(a.boundingBox!.max.z).toBeLessThanOrEqual(b.boundingBox!.max.z + 0.005);
    expect([...(a.getAttribute('glow').array as Float32Array)].some((g) => g === 1)).toBe(true);
  });

  it('iskeleye burunla yanaşır, yolda önüne bakar, hiç sıçramadan döner', () => {
    for (const enAz of [4, 14]) {
      const w = istanbul(enAz), S = w.vapurSefer, h = S.hatlar[0], tur = 2 * (h.len / VAPUR.hiz + VAPUR.bekle);
      let once: number | null = null;
      for (let sn = 0; sn <= tur + 1; sn += 0.05) {
        const y: VapurYer = S.yerler(sn)[0], a = vapurDonus(y), ileri = Math.cos(a) * (y.geri ? -1 : 1);
        if (y.iskele >= 0) expect(Math.cos(a)).toBeCloseTo(y.iskele === h.b ? 1 : -1, 5); // burun iskeleye
        if ((y.geri ? h.len - y.d : y.d) > Math.min(VAPUR.klasik.donus, h.len * 0.8) + 0.01) expect(ileri).toBeCloseTo(1, 5);
        if (once !== null) expect(Math.abs(Math.atan2(Math.sin(a - once), Math.cos(a - once)))).toBeLessThan(0.35);
        once = a;
      }
    }
  });

  it('dönerken burnu ve kıçı karaya girmez', () => {
    const w = istanbul(14), h = w.vapurSefer.hatlar[0], v = new VapurView(w), m = new THREE.Matrix4(), p = new THREE.Vector3();
    let kara = 0, n = 0;
    for (let sn = 0; sn < 2 * (h.len / VAPUR.hiz + VAPUR.bekle); sn += 0.1) {
      v.update(sn);
      gemi(v).yeni.getMatrixAt(0, m);
      for (const [x, z] of [[0, -0.42], [0, 0.42], [-0.12, 0.25], [0.12, 0.25], [-0.12, -0.3], [0.12, -0.3]]) { p.set(x, 0, z).applyMatrix4(m); n++; if (tileAt(w.terrain, Math.floor(p.x), Math.floor(p.z)) !== Tile.Water) kara++; }
    }
    expect(n).toBeGreaterThan(100);
    expect(kara).toBe(0);
  });

  it('karşılaşan iki vapur birbirinin içinden geçmez', () => {
    VAPUR.hatBasina = 1 / 10;
    const w = istanbul(24), h = w.vapurSefer.hatlar[0], v = new VapurView(w), a = new THREE.Matrix4(), b = new THREE.Matrix4();
    expect(h.sayi).toBeGreaterThan(1);
    let en = Infinity;
    for (let sn = 0; sn < 2 * (h.len / VAPUR.hiz + VAPUR.bekle); sn += 0.1) {
      v.update(sn);
      const g = gemi(v).yeni;
      if (g.count < 2) continue;
      g.getMatrixAt(0, a); g.getMatrixAt(1, b);
      en = Math.min(en, new THREE.Vector3().setFromMatrixPosition(a).distanceTo(new THREE.Vector3().setFromMatrixPosition(b)));
    }
    expect(en).toBeGreaterThan(0.27); // vapurun eni 0,25
  });

  it('1900’de yandan çarklı kalır', () => {
    const w = istanbul(4), v = new VapurView(w);
    w.cag = '1900';
    v.update(1);
    expect(gemi(v).yeni.count).toBe(0);
    expect(gemi(v).eski.count).toBeGreaterThan(0);
  });
});
