import { afterEach, describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { CIT, SUSLAR, susVar } from '../src/data/suslar';
import { DecorView } from '../src/render/decorView';
import { gorusAyarla } from '../src/render/gorus';
import { tasYurunur } from '../src/sim/kordon';
import { heightAt } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

const sira = (a: number, b: number, j: number) => Array.from({ length: b - a + 1 }, (_, k) => [a + k, j] as [number, number]);
const sehir = () => { const w = new World(5, 64, { flat: true }); w.terrain.trees = []; w.money = 1e5; return w; };
/** Çizilen parçalar: model başına matris dizisi (sayıları küçük olduğu için sıra önemsiz). */
const cizim = (w: World) => {
  gorusAyarla(0, 0, Infinity);
  const v = new DecorView(w); v.update(0, 10);
  return (v.group.children.filter((x) => (x as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh[]).map((m) => ({ ucgen: (m.geometry.index?.count ?? m.geometry.getAttribute('position').count) / 3, l: Array.from({ length: m.count }, (_, k) => [...m.instanceMatrix.array.slice(k * 16, k * 16 + 16)]) }));
};
afterEach(() => { CIT.acik = true; });

describe('ahşap çit ve taş duvar (SORULAR 278)', () => {
  for (const id of ['ahsapCit', 'tasDuvar'] as const) {
    it(`${id}: bedeli kare başına, kayıtta kalır, geri alınır, yıkılır`, () => {
      const w = sehir(), g = new GeriAl(), l = sira(20, 24, 20);
      w.mode = 'simulasyon'; w.money = 1000;
      g.before(w); w.placeDecor(l, id); g.commit(w);
      expect(g.undo(w)!.decorAt(22, 20)).toBeNull();
      expect(w.money).toBe(1000 - 5 * SUSLAR[id].fiyat);
      expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).decorAt(22, 20)).toBe(id);
      w.bulldoze([[22, 20]]);
      expect(w.decorAt(22, 20)).toBeNull();
      expect(w.decorAt(21, 20)).toBe(id);
    });
  }

  it('komşusuna bağlanır, tek başınayken döndürülür; iki tür birbirine karışmaz', () => {
    const w = sehir();
    w.placeDecor(sira(20, 22, 20), 'ahsapCit');
    const kol = (x: ReturnType<typeof cizim>) => x.flatMap((m) => m.l).length;
    expect(kol(cizim(w))).toBe(3 + 4); // üç direk, aralarında dört yarım kol
    w.placeDecor([[21, 21]], 'tasDuvar');
    expect(kol(cizim(w))).toBe(7 + 1 + 2); // duvar çite bağlanmaz: tek başına iki kol
    const yon = () => cizim(w).flatMap((m) => m.l).filter((a) => a[12] === 21.5 && a[14] === 21.5).map((a) => Math.abs(a[0]).toFixed(0)).join();
    const once = yon();
    expect(w.rotateAt(21, 21)).toBe(true);
    expect(yon()).not.toBe(once);
  });

  it('eğimde iki yarım kol karenin sınırında aynı yükseklikte buluşur', () => {
    const w = new World(42, 64, { map: 'dag' }), t = w.terrain; w.money = 1e5;
    let en: [number, number] | null = null, fark = 0;
    for (let j = 8; j < 56; j++) for (let i = 8; i < 55; i++) if (w.canDecor(i, j, 'ahsapCit') && w.canDecor(i + 1, j, 'ahsapCit')) { const f = Math.abs(heightAt(t, i + 0.5, j + 0.5) - heightAt(t, i + 1.5, j + 0.5)); if (f > fark) { fark = f; en = [i, j]; } }
    expect(fark).toBeGreaterThan(0.3);
    const [i, j] = en!;
    w.placeDecor([[i, j], [i + 1, j]], 'ahsapCit');
    const uc = cizim(w).flatMap((m) => m.l).filter((a) => a[1] !== 0).map((a) => [a[12] + a[0] / 2, a[13] + a[1] / 2]);
    expect(uc.length).toBe(2);
    expect(uc[0][0]).toBeCloseTo(uc[1][0], 5);
    expect(uc[0][1]).toBeCloseTo(uc[1][1], 5);
  });

  it('patikaya ve kordona konmaz; meydan taşında yürüyenler etrafından dolaşır', () => {
    const w = sehir();
    w.placePaths(sira(10, 14, 10));
    expect(w.isPath(12, 10)).toBe(true);
    expect(w.canDecor(12, 10, 'ahsapCit')).toBe(false);
    const k = new World(42, 64, { map: 'istanbul' }), kare: [number, number][] = [];
    k.money = 1e6;
    for (let j = 8; j < 56; j++) for (let i = 8; i < 56; i++) if (k.canDecor(i, j, 'plaj') && Math.hypot(i - 26, j - 39) < 9 && j > 40) kare.push([i, j]);
    kare.sort((a, b) => a[0] - b[0]);
    expect(k.placeKordon(kare[0], kare[Math.floor(kare.length / 2)], true)).toBeGreaterThan(3);
    const kor = kare.find(([i, j]) => k.groundAt(i, j) === 'kordon' && !k.decorAt(i, j))!;
    expect(k.canDecor(...kor, 'bank')).toBe(true);
    expect(k.canDecor(...kor, 'ahsapCit')).toBe(false);
    w.placeDecor([20, 21, 22].flatMap((j) => sira(20, 24, j)), 'meydan');
    const m = w.idx(22, 21);
    expect(w.traffic.yurunur(m)).toBe(true);
    w.placeDecor([[22, 21]], 'cali'); // bodur çitte kural değişmedi
    expect(w.traffic.yurunur(m)).toBe(true);
    w.bulldoze([[22, 21]]);
    w.placeDecor([[22, 21]], 'meydan');
    expect(w.placeDecor([[22, 21]], 'tasDuvar')).toBe(1);
    expect(w.traffic.yurunur(m)).toBe(false);
    expect(tasYurunur(w, w.idx(21, 21))).toBe(true);
  });

  it('kapatınca düğmeleri gizlenir, kurulmuş olan kalır', () => {
    expect(susVar('ahsapCit') && susVar('tasDuvar')).toBe(true);
    const w = sehir(); w.placeDecor([[20, 20]], 'ahsapCit');
    CIT.acik = false;
    expect(susVar('ahsapCit') || susVar('tasDuvar')).toBe(false);
    expect(susVar('cali')).toBe(true);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).decorAt(20, 20)).toBe('ahsapCit');
  });
});
