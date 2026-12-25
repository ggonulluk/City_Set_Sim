import { describe, expect, it } from 'vitest';
import { MERKEZ, SAHNE } from '../src/data/merkez';
import { yanindanGec } from '../src/render/sahneView';
import { GorevMerkezi } from '../src/sim/merkez';
import { buildMerkezSehir } from '../src/sim/merkezSehir';
import { HASTA_YER, hastaPoz, kediPoz, olayYeri, ortakPoz, sahneBolum, yavruPoz } from '../src/sim/olayYeri';
import { TICKS_PER_SECOND as TPS } from '../src/sim/world';

const HASTA = 1; // CAGRILAR sırası
const hastaCagrisi = (siddet: number) => {
  const w = buildMerkezSehir(); w.events.yas = 'orta';
  const m = w.merkez = new GorevMerkezi(w, 4);
  let k = 0; do m.yeniCagri(HASTA); while ((m.cagri!.olay.tur !== 'hastalik' || m.cagri!.siddet !== siddet) && k++ < 80);
  const c = m.cagri!;
  expect(c.siddet).toBe(siddet);
  return { w, m, c, yolla: (n: number) => { m.ekipSec(c.hizmet); m.sayiSec(n); c.rota = c.enHizli; expect(m.gonder()).toBe(true); while (c.evre !== 'is') w.step(); } };
};

describe('canlı olay yeri (SORULAR 219)', () => {
  it('hasta çağrısı yola bitişik, üç araçlık düz yolu olan evden gelir; araçlar yolda ve birbirinden ayrı durur', () => {
    const w = buildMerkezSehir(); w.events.yas = 'orta';
    const m = new GorevMerkezi(w, 9), yer = new Set<number>();
    for (let n = 0; n < 30; n++) {
      m.yeniCagri(HASTA);
      const c = m.cagri!; if (c.olay.tur !== 'hastalik') continue;
      const b = w.buildings.get(c.olay.key)!, y = olayYeri(w, b, c.son, c.enHizli[c.enHizli.length - 2]);
      yer.add(c.son);
      expect(y.bitisik).toBe(true); expect(y.dur.length).toBe(3);
      expect(y.ux * y.vx + y.uz * y.vz).toBeCloseTo(0);
      y.dur.forEach((d, k) => {
        if (k) expect(y.dur[k - 1] - d).toBeGreaterThanOrEqual(SAHNE.ara - 1e-9);
        expect(w.roads[w.idx(Math.floor(y.x + y.ux * d), Math.floor(y.z + y.uz * d))]).toBeGreaterThan(0);
      });
      // v binaya bakar
      expect(w.buildingAt(Math.floor(y.x + y.vx), Math.floor(y.z + y.vz))).toBe(b);
    }
    expect(yer.size).toBeGreaterThan(20);
  });

  it('sahne kopuksuz: kimse ışınlanmaz, hasta sedyeye yatmadan sedye geri dönmez, iş bitmeden herkes biner', () => {
    let once = hastaPoz(0);
    for (let t = 0.05; t <= MERKEZ.isBirim; t += 0.05) {
      const p = hastaPoz(t);
      for (const k of [0, 1] as const) if (p.ekip[k].var && once.ekip[k].var) expect(Math.hypot(p.ekip[k].u - once.ekip[k].u, p.ekip[k].v - once.ekip[k].v), `ekip ${k} t=${t.toFixed(2)}`).toBeLessThan(0.05);
      if (p.sedye.var && once.sedye.var) expect(Math.hypot(p.sedye.u - once.sedye.u, p.sedye.v - once.sedye.v)).toBeLessThan(0.03);
      expect(sahneBolum('hastalik', t)).toBeGreaterThanOrEqual(sahneBolum('hastalik', t - 0.05));
      once = p;
    }
    expect(hastaPoz(SAHNE.git).sedye.u).toBeCloseTo(HASTA_YER.u); // sedye hastanın önünde
    expect(hastaPoz(SAHNE.yat).yat).toBe(1);
    expect(hastaPoz(0).ekip.some((e) => e.var) || once.ekip.some((e) => e.var) || once.sedye.var).toBe(false);
  });

  it('her hastaya bir ekip: az ekipte hasta bekler, sonra sırası gelir; destek onu alır', () => {
    const { w, m, c, yolla } = hastaCagrisi(3);
    yolla(2); while (c.varan < 2) w.step(); w.step();
    expect(c.isler.map((x) => x.ekip)).toEqual([0, 1, -1]);
    for (let k = 0; k < 15 * TPS; k++) w.step();
    expect(c.isler[2].ekip).toBeGreaterThanOrEqual(0);
    expect(c.evre).toBe('is');
    while (c.evre !== 'bitti') w.step();
    const ikiyle = c.gecen - c.geldi[0];
    expect(ikiyle).toBeGreaterThan(2 * MERKEZ.isBirim - 1); // iki ekip aynı hastayı hızlandırmaz
    // Araçlar sırayla ayrılır, sahne kapanır
    expect(m.sahneler).toEqual([c]);
    for (let k = 0; k < 4 * TPS; k++) w.step();
    expect(m.sahneler).toEqual([]);
  });

  it('destek yalnızca sırası gelen ekipten önce yetişecekse önerilir ve o zaman süreyi kısaltır', () => {
    const w = buildMerkezSehir(); w.events.yas = 'orta';
    const m = w.merkez = new GorevMerkezi(w, 4);
    const oyna = (destekle: boolean, tohumla: number) => {
      const w = buildMerkezSehir(); w.events.yas = 'orta';
      const m = w.merkez = new GorevMerkezi(w, tohumla);
      let k = 0; do m.yeniCagri(HASTA); while ((m.cagri!.olay.tur !== 'hastalik' || m.cagri!.siddet !== 3) && k++ < 80);
      const c = m.cagri!, yol = w.traffic.idealSure(c.enHizli, 5);
      m.ekipSec(c.hizmet); m.sayiSec(1); c.rota = c.enHizli; m.gonder(); while (c.evre !== 'is') w.step();
      const oneri = m.destekOlur(); if (destekle && oneri) m.destek();
      while (!c.sonuc) { w.step(); if (!c.isler.some((x) => x.ekip < 0)) expect(m.destekOlur()).toBe(false); }
      return { yol, oneri, sure: c.gecen };
    };
    expect(m.destekOlur()).toBe(false);
    for (const t of [1, 4, 7]) { const a = oyna(false, t), b = oyna(true, t); expect(a.oneri, `yol ${a.yol}`).toBe(true); expect(b.sure).toBeLessThan(a.sure - 1); }
  });

  it('ortak işte de destek ancak iş bitmeden yetişecekse önerilir', () => {
    const w = buildMerkezSehir(); w.events.yas = 'orta';
    const m = w.merkez = new GorevMerkezi(w, 4);
    let k = 0; do m.yeniCagri(0); while ((m.cagri!.olay.tur !== 'yangin' || m.cagri!.siddet !== 3) && k++ < 80);
    const c = m.cagri!; m.ekipSec(c.hizmet); m.sayiSec(1); c.rota = c.enHizli; m.gonder(); while (c.evre !== 'is') w.step();
    expect(m.destekOlur()).toBe(true);
    while (c.is > 5) w.step();
    expect(m.destekOlur()).toBe(false);
  });

  it('duran aracın yanından geçen yana açılır, karşı şerit ve uzaktaki etkilenmez', () => {
    const park = [{ x: 0, z: 0.29, vx: 0, vz: 1, kenar: 0.29, bulvar: false }], gec = (x: number, z: number) => { const p = { x, z }; yanindanGec(park, p); return p; };
    expect(gec(0, 0.2).z).toBeCloseTo(0.05); // araç eni 0,15: arada boşluk kalır
    expect(gec(0, -0.2).z).toBe(-0.2);
    expect(gec(1, 0.2).z).toBe(0.2);
    let once = gec(-1, 0.2).z;
    for (let x = -1; x <= 1; x += 0.02) { const z = gec(x, 0.2).z; expect(Math.abs(z - once)).toBeLessThan(0.02); once = z; }
  });

  it('bulvarda iki şerit de duran araca değmeden, birbirine girmeden geçer', () => {
    const park = [{ x: 0, z: SAHNE.bulvar, vx: 0, vz: 1, kenar: SAHNE.bulvar, bulvar: true }], gec = (z: number) => { const p = { x: 0, z }; yanindanGec(park, p); return p.z; };
    expect(SAHNE.bulvar - gec(0.32)).toBeGreaterThan(0.15);
    expect(gec(0.32) - gec(0.16)).toBeGreaterThan(0.14);
    expect(gec(0.16)).toBeGreaterThan(0);
    expect(gec(-0.16)).toBe(-0.16);
  });

  it('kedi, yavru, itfaiye ve tamir sahneleri de kopuksuz: kimse ışınlanmaz, iş bitince herkes biner', () => {
    type N = { u: number; v: number; var: boolean };
    const izle = (ad: string, f: (t: number) => N[]) => {
      let once = f(0);
      for (let t = 0.05; t <= MERKEZ.isBirim + 1e-6; t += 0.05) {
        const p = f(t);
        p.forEach((a, k) => { if (a.var && once[k].var) expect(Math.hypot(a.u - once[k].u, a.v - once[k].v), `${ad} ${k} t=${t.toFixed(2)}`).toBeLessThan(0.055); });
        once = p;
      }
      return once;
    };
    for (const bul of [true, false]) expect(izle('kedi', (t) => { const p = kediPoz(t, bul); return [...p.ekip, p.kedi]; }).map((x) => x.var)).toEqual([false, false, bul]);
    expect(izle('yavru', (t) => { const p = yavruPoz(t); return [p.vet, p.yavru]; }).some((x) => x.var)).toBe(false);
    izle('ortak', (t) => { const p = ortakPoz(t, MERKEZ.isBirim - t); return [{ u: p.yer, v: 0, var: p.var }]; });
    expect(ortakPoz(7, 7).calis).toBe(true);
    expect(ortakPoz(14, 0.1).var).toBe(false);
    for (const tur of ['kedi', 'yavru']) for (let t = 0.1; t < 14; t += 0.1) expect(sahneBolum(tur, t)).toBeGreaterThanOrEqual(sahneBolum(tur, t - 0.1));
  });
});
