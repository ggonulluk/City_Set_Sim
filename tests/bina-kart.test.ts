import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { binaBilgi } from '../src/sim/binaBilgi';
import { BINALAR } from '../src/data/binalar';

describe('bina bilgi kartı (Not 119)', () => {
  it('kart, büyüme kuralıyla aynı şeyi söyler', () => {
    const w = buildDemoCity(), durum = new Set<string>();
    for (const zor of [false, true]) {
      w.zincirZor = zor;
      for (const b of w.buildings.values()) {
        const g = binaBilgi(w, b);
        if (b.service) { expect(g).toBeNull(); continue; }
        durum.add(g!.durum);
        const z = b.zone as 1 | 2 | 3;
        expect(g!.kisi).toBe(BINALAR[z][b.level - 1].kapasite);
        // İlk eksik, binanın üstünde gösterilen ihtiyaçla aynı
        expect(g!.gerek.find((x) => !x.tamam)?.ne ?? null).toBe(w.missingNeed(b));
        if (!zor) expect(g!.gerek.some((x) => ['hammadde', 'mal', 'paket'].includes(x.ne))).toBe(false);
      }
    }
    expect([...durum]).toEqual(expect.arrayContaining(['eksik', 'enBuyuk', 'koy']));
  });
  it('köydeki bina büyümesi istenmeyen köy binasıdır', () => {
    const w = buildDemoCity();
    const b = [...w.buildings.values()].find((x) => x.zone === 1 && !x.service && w.density[w.idx(x.i, x.j)] === 2)!;
    expect(binaBilgi(w, b)).toMatchObject({ ad: 'Köy evi', sonra: null, gerek: [], durum: 'koy' });
  });
  it('boş karede kart yok', () => expect(binaBilgi(buildDemoCity(), undefined)).toBeNull());
});
