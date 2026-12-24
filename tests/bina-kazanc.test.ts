import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { binaBilgi, binaKazanc } from '../src/sim/binaBilgi';
import { BINALAR } from '../src/data/binalar';
import { EKONOMI } from '../src/data/ekonomi';
import { HIZMETLER } from '../src/data/hizmetler';
import type { World } from '../src/sim/world';

const V = EKONOMI.vergi;
const sehir = () => { const w = buildDemoCity(); w.mode = 'simulasyon'; return w; };
/** Kartlardaki kazançların toplamı. */
function topla(w: World) {
  const t = { isyeri: 0, calisan: 0, alisveris: 0 };
  for (const b of w.buildings.values()) { const z = binaKazanc(w, b); if (z) { t.isyeri += z.isyeri; t.calisan += z.calisan; t.alisveris += z.alisveris; } }
  return t;
}

describe('bina kartında kazanç (SORULAR 199)', () => {
  it('kartların toplamı bütçe kartındaki vergiyle tutar', () => {
    for (const zor of [false, true]) for (const vergi of [0, 1, 2]) {
      const w = sehir(); w.zincirZor = zor; w.tax = vergi;
      // Olay yüzünden kapalı bir dükkân ve bir fabrika da olsun
      for (const zone of [2, 3]) { const b = [...w.buildings.values()].find((x) => x.zone === zone && !x.service)!; w.events.kapali.add(w.idx(b.i, b.j)); }
      const g = w.budgetPerDay(), t = topla(w), c = EKONOMI.vergiKademe[vergi].carpan;
      let pop = 0, isler = 0, hizmet = 0;
      for (const b of w.buildings.values()) {
        if (b.service) hizmet += HIZMETLER[b.service].calisan;
        else if (b.zone === 1) pop += BINALAR[1][b.level - 1].kapasite;
        else if (b.zone) isler += BINALAR[b.zone][b.level - 1].kapasite;
      }
      const issiz = pop - Math.min(pop, isler + hizmet);
      expect(t.isyeri).toBeCloseTo(g.isyeri, 4);
      expect(t.alisveris).toBeCloseTo(g.alisveris, 4);
      expect(t.calisan + hizmet * g.doluluk * V.calisan * c + issiz * V.issiz * c).toBeCloseTo(g.calisan, 4);
    }
  });
  it('büyük fabrika küçükten çok getirir; evde, hizmette ve serbest oyunda satır yok', () => {
    const w = sehir(), f = [...w.buildings.values()].filter((b) => b.zone === 3 && !b.service);
    const b = f[0]; b.level = 1; const az = binaKazanc(w, b)!.toplam; b.level = 3;
    expect(binaKazanc(w, b)!.toplam).toBeGreaterThan(az * 3);
    for (const x of w.buildings.values()) if (x.service || x.zone === 1) expect(binaKazanc(w, x)).toBeNull();
    w.mode = 'serbest';
    expect(binaBilgi(w, b)!.kazanc).toBeNull();
  });
  it('neden: kapalıysa kapalı, evler yıkılınca çalışan az', () => {
    const w = sehir(), b = [...w.buildings.values()].find((x) => x.zone === 3 && !x.service)!, k = w.idx(b.i, b.j);
    w.events.kapali.add(k);
    expect(binaKazanc(w, b)).toMatchObject({ neden: 'kapali', isyeri: 0 });
    w.events.kapali.delete(k);
    for (const [n, x] of [...w.buildings]) if (x.zone === 1) w.buildings.delete(n);
    expect(binaKazanc(w, b)).toMatchObject({ neden: 'calisanAz', toplam: 0, dolu: 0 });
  });
});
