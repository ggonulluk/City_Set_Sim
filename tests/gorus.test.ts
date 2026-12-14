import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { gorus, gorusAyarla, gorunur, Suzgec, SUZGEC_PAY } from '../src/render/gorus';
import { ortaAyrinti, roundVehicles, walkerModel } from '../src/render/figures';

/** Performans 2. adım: ekran dışı eleme ve orta ayrıntı. */
describe('görüş alanı eleme', () => {
  it('daire dışındaki örnekler süzülür, kamera kayınca geri gelir; renkler örnekle birlikte taşınır', () => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 100);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    for (let k = 0; k < 100; k++) { mesh.setMatrixAt(k, m.makeTranslation(k, 0, 0)); mesh.setColorAt(k, c.setRGB(k / 100, 0, 0)); }
    gorusAyarla(10, 0, 5);
    const f = new Suzgec(mesh);
    f.yakala(100);
    const r = gorus.r + SUZGEC_PAY;
    expect(mesh.count).toBe(Math.floor(10 + r) - Math.max(0, Math.ceil(10 - r)) + 1);
    // İlk görünen örnek doğru rengi taşır
    const x0 = Math.max(0, Math.ceil(10 - r));
    expect(mesh.instanceMatrix.array[12]).toBe(x0);
    expect(mesh.instanceColor!.array[0]).toBeCloseTo(x0 / 100);
    gorusAyarla(80, 0, 5);
    f.uygula();
    expect(mesh.instanceMatrix.array[12]).toBe(Math.ceil(80 - r));
    expect(f.toplam).toBe(100);
  });

  it('küçük kaydırmada yeniden süzme yok, büyük kaydırmada var', () => {
    gorusAyarla(0, 0, 10);
    const s = gorus.surum;
    gorusAyarla(0.5, 0, 10.2);
    expect(gorus.surum).toBe(s);
    gorusAyarla(3, 0, 10);
    expect(gorus.surum).toBe(s + 1);
    expect(gorunur(3 + gorus.r - 0.1, 0)).toBe(true);
    expect(gorunur(3 + gorus.r + 0.1, 0)).toBe(false);
    gorusAyarla(0, 0, Infinity); // diğer testler için kapat
  });

  it('orta ayrıntı araç ve yaya üçgenlerini üçte bire yakın indirir', () => {
    const tri = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;
    const a = roundVehicles(), b = ortaAyrinti(roundVehicles);
    expect(tri(b.car)).toBeLessThan(tri(a.car) * 0.4);
    expect(tri(ortaAyrinti(walkerModel))).toBeLessThan(tri(walkerModel()) * 0.4);
    // ortaAyrinti sonrası yeniden tam ayrıntı
    expect(tri(roundVehicles().car)).toBe(tri(a.car));
  });
});
