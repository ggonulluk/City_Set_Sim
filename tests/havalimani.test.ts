import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { HAVALIMANI, HAVALIMANI_METIN } from '../src/data/havalimani';
import { kilitNufus } from '../src/data/ekonomi';
import { ihtiyacAt } from '../src/sim/ihtiyac';
import { turizm } from '../src/sim/refah';
import { inis, kalkis, zeplinYeri } from '../src/render/ucakView';

/** Düz dünya, ortadan geçen ve harita kenarına değen yol (ana yol). */
function dunya(): World {
  const w = new World(1, 40, { flat: true });
  const yol: [number, number][] = [];
  for (let i = 0; i < 40; i++) yol.push([i, 20]);
  w.placeRoads(yol);
  return w;
}

describe('havalimanı (Not 77)', () => {
  it('1000 nüfusta açılır; 3 × 8 kaplar, yola uzun kenarıyla bakar', () => {
    expect(kilitNufus('hizmet', 'havalimani')).toBe(1000);
    const w = dunya();
    const y = w.hizmetYeri(20, 22, 'havalimani');
    expect(y.why).toBeNull();
    expect([y.w, y.d]).toEqual([HAVALIMANI.uzun, 3]);
    expect(w.placeService(y.i, y.j, 'havalimani', y.yon)).toBe(true);
    const b = w.buildingAt(20, 22)!;
    expect([b.w, b.d]).toEqual([8, 3]);
    expect(b.facing).toBe(2); // yol kuzeyde (j küçük)
    for (let i = y.i; i < y.i + 8; i++) expect(w.buildingAt(i, y.j + 2)).toBe(b);
    expect(w.serviceConnected(b)).toBe(true);
  });

  it('yatay sığmazsa dikey kurulur', () => {
    const w = dunya();
    // yatay alanı kesen dikey yollar: 8 kare yatay sığmaz, 3 kare sığar
    w.placeRoads([[16, 22], [16, 23], [16, 24], [16, 25], [16, 26], [16, 27], [16, 28], [16, 29], [16, 30]]);
    w.placeRoads([[20, 22], [20, 23], [20, 24], [20, 25], [20, 26], [20, 27], [20, 28], [20, 29], [20, 30]]);
    const y = w.hizmetYeri(18, 25, 'havalimani');
    expect(y.why).toBeNull();
    expect([y.w, y.d]).toEqual([3, HAVALIMANI.uzun]);
    expect(w.placeService(y.i, y.j, 'havalimani', y.yon)).toBe(true);
    const b = w.buildingAt(18, 25)!;
    expect([b.w, b.d]).toEqual([3, 8]);
    expect(b.facing % 2).toBe(1);
  });

  it('eğimli yeri düzler', () => {
    const w = dunya();
    const S = 41;
    for (let y = 22; y <= 26; y++) for (let x = 15; x <= 25; x++) w.terrain.heights[y * S + x] = 1 + (x - 15) * 0.12;
    w.afterTerraform(false);
    const y = w.hizmetYeri(20, 23, 'havalimani');
    expect(y.why).toBeNull();
    expect(w.placeService(y.i, y.j, 'havalimani', y.yon)).toBe(true);
    const hs: number[] = [];
    for (let j = y.j; j <= y.j + y.d; j++) for (let i = y.i; i <= y.i + y.w; i++) hs.push(w.terrain.heights[j * S + i]);
    expect(Math.max(...hs) - Math.min(...hs)).toBeLessThan(1e-4);
  });

  it('uçuş geliri, turizm, ilk uçuş haberi ve kayıt', () => {
    const w = dunya();
    w.mode = 'simulasyon';
    w.rekor = 2000; w.money = 100000;
    const y = w.hizmetYeri(20, 22, 'havalimani');
    expect(w.placeService(y.i, y.j, 'havalimani', y.yon)).toBe(true);
    expect(w.budgetPerDay().ucus).toBe(HAVALIMANI.gunlukUcus * HAVALIMANI.ucusGelir);
    expect(turizm(w).bagli).toBe(true);
    for (let k = 0; k < 160; k++) w.step();
    expect(w.ucusHaber).toBe(true);
    expect(w.events.news.some((n) => n.text === HAVALIMANI_METIN.haberIlk)).toBe(true);
    const v = World.fromSave(w.toSave());
    expect(v.ucusHaber).toBe(true);
    const b = v.buildingAt(20, 22)!;
    expect([b.service, b.w, b.d]).toEqual(['havalimani', 8, 3]);
  });

  it('uçak sesi yakın evin mutluluğunu azaltır ve açıklaması söylenir', () => {
    const w = dunya();
    w.placeService(5, 23, 'park');
    const once = w.coverageAt(6, 22, 'mutluluk');
    const y = w.hizmetYeri(10, 23, 'havalimani');
    expect(w.placeService(y.i, y.j, 'havalimani', y.yon)).toBe(true);
    expect(w.ucakSesiVar(6, 22)).toBe(true);
    expect(w.coverageAt(6, 22, 'mutluluk')).toBeCloseTo(Math.max(0, once - HAVALIMANI.sesEksi), 5);
    expect(w.ucakSesiVar(30, 30)).toBe(false);
    // Mutluluk bekleyen ev: açıklama uçak sesi
    w.zoneTiles([[6, 21]], Zone.Residential);
    w.placeBuilding(6, 21, 2);
    const b = w.buildingAt(6, 21)!;
    w.blocked.set(w.idx(b.i, b.j), 'mutluluk');
    expect(ihtiyacAt(w, 6, 21)).toEqual({ tur: 'ihtiyac', ne: 'ucak' });
  });

  it('görüntü döngüsü: iniş, kalkış ve zeplin ayrı zamanlarda', () => {
    expect(inis(0.1)).not.toBeNull();
    expect(inis(0.5)).toBeNull();
    expect(kalkis(0.7)).not.toBeNull();
    expect(kalkis(0.2)).toBeNull();
    expect(inis(0.29)!.y).toBe(0); // pistte
    expect(kalkis(0.84)!.y).toBeGreaterThan(2);
    expect(zeplinYeri(0.5)!.olcek).toBe(1);
  });
});
