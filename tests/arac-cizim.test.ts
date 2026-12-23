import { describe, it, expect } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { CARGO_COLORS, CarView } from '../src/render/carView';
import { roundMissionVehicles } from '../src/render/figures';
import { baskinRenk } from '../src/render/lod';

/** Not 120: trafikteki her araç çizilebilmeli (tür başına yer, yoldaki en çok sayıdan az olmamalı). */
describe('araç çizim yeri', () => {
  it('bir günde hiçbir tür yerini aşmaz', () => {
    const w = buildDemoCity();
    const enCok = new Map<number, number>();
    for (let t = 0; t < 150 * 24; t++) {
      w.step();
      const say = new Map<number, number>();
      for (const c of w.traffic.cars) say.set(c.kind, (say.get(c.kind) ?? 0) + 1);
      for (const [k, n] of say) enCok.set(k, Math.max(enCok.get(k) ?? 0, n));
    }
    expect(enCok.get(14) ?? 0).toBeGreaterThan(24); // eski sınırı aşan tür var (hata buradan çıkıyordu)
    const v = new CarView(w, w.traffic.maxCars, w.traffic.maxWalkers);
    const kinds = (v as unknown as { kinds: { instanceMatrix: { count: number } }[] }).kinds;
    for (const [k, n] of enCok) expect(kinds[k].instanceMatrix.count, `tür ${k}`).toBeGreaterThanOrEqual(n);
  }, 15000); // tam bir gün: tüm testler birlikte koşarken 5 sn sınırına yaklaşıyordu

  it('kargo kamyonetlerinin kasası araçtan araca değişir, itfaiye ve ambulans değişmez (SORULAR 159)', () => {
    const mv = roundMissionVehicles();
    // Boyanabilir kasa beyaz olmalı ki uzak görünüm de örnek rengini alsın
    expect(baskinRenk(mv.cargo).getHexString()).toBe('ffffff');
    expect(baskinRenk(mv.fire).getHexString()).not.toBe('ffffff');
    expect(new Set(CARGO_COLORS.map((c) => c.getHexString())).size).toBe(8);
    const w = buildDemoCity(), renk = new Set<number>();
    for (let t = 0; t < 1500; t++) { w.step(); for (const c of w.traffic.cars) if (c.kind === 14) renk.add(c.color % 8); }
    expect(renk.size).toBeGreaterThanOrEqual(5);
  }, 15000);
});
