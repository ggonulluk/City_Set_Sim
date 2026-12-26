import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { geziYeri } from '../src/data/takip';
import type { World } from '../src/sim/world';
import type { Walker } from '../src/sim/traffic';

/** Verilen saatte sürekli yeni yaya çıkarıp toplar (saat donuk). */
function cikar(w: World, saat: number, n: number): Walker[] {
  w.tick = (24 * 40 + saat - 7) * 150;
  const t = w.traffic as unknown as { spawnWalker(): void };
  const out: Walker[] = [];
  for (let k = 0; k < n; k++) { w.traffic.walkers = []; (w.traffic as unknown as { nextId: number }).nextId++; t.spawnWalker(); out.push(...w.traffic.walkers); }
  return out;
}

describe('yayalar eve döner (SORULAR 231)', () => {
  const w = buildDemoCity();
  for (let n = 0; n < 300; n++) w.step();
  // Başka sistemlerin yayaları (durak, otobüs, maç) bu kuralın dışında
  const kendi = (l: Walker[]) => l.filter((p) => ['yayaEv', 'yayaDukkan', 'yayaGezi', 'yayaBiryer', 'yayaIs', 'yayaZiyaret'].includes(p.amac!));
  const evUcu = (p: Walker, son: boolean) => {
    const k = p.nodes[son ? p.nodes.length - 1 : 0] >> 2;
    return [...w.buildings.values()].some((b) => b.zone === 1 && !b.service && w.walkAccess(b) === k);
  };

  it('gece dükkâna, işe ya da gezmeye giden yok; herkes bir eve varır', () => {
    for (const s of [21.5, 0, 3]) {
      const l = kendi(cikar(w, s, 150));
      expect(l.length).toBeGreaterThan(20);
      expect(new Set(l.map((p) => p.amac))).toEqual(new Set(['yayaEv']));
      expect(l.every((p) => evUcu(p, true))).toBe(true);
    }
  });

  it('öğleden sonra gidenler de dönenler de var; saat ilerledikçe dönen artar', () => {
    const pay = (s: number) => { const l = kendi(cikar(w, s, 400)); return l.filter((p) => p.amac === 'yayaEv').length / l.length; };
    const erken = pay(11.2), gec = pay(15.2);
    expect(erken).toBeGreaterThan(0.02);
    expect(erken).toBeLessThan(0.3);
    expect(gec).toBeGreaterThan(erken + 0.15);
    expect(gec).toBeLessThan(0.75);
  });

  it('sabah işe gidiş ve akşam işten dönüş değişmedi; akşam gezmeye giden hâlâ var', () => {
    expect(kendi(cikar(w, 8, 150)).every((p) => p.amac === 'yayaIs')).toBe(true);
    const aksam = kendi(cikar(w, 17, 400));
    expect(aksam.filter((p) => p.amac === 'yayaEv').length).toBeGreaterThan(aksam.length * 0.6);
    expect(aksam.some((p) => p.amac === 'yayaGezi')).toBe(true);
    expect(geziYeri('park')).toBe(true);
  });
});
