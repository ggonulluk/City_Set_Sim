import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { TICKS_PER_SECOND, World } from '../src/sim/world';
import { GOREVLER, MOLA } from '../src/data/gorevler';
import { OLAY, OLAY_TURLERI } from '../src/data/olaylar';

const ac = (w: World, sakin = true) => { const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave()))); if (sakin) y.sakinAcilis(); return y; };
/** İlk `sn` saniyede çıkan olaylar: [saniye, tür]. */
function olaylar(w: World, sn: number): [number, string][] {
  const out: [number, string][] = [], gorulen = new Set(w.events.list.map((e) => e.id));
  for (let k = 0; k < sn * TICKS_PER_SECOND; k++) {
    w.step();
    for (const e of w.events.list) if (!gorulen.has(e.id)) { gorulen.add(e.id); out.push([Math.floor(k / TICKS_PER_SECOND), e.tur]); }
  }
  return out;
}

describe('sakin açılış (SORULAR 155)', () => {
  it('kayıt açılınca önce soluk, sonra görev; ilk 30 saniyede olay çıkmaz', () => {
    const w = buildDemoCity();
    w.missions.index = GOREVLER.length;
    const y = ac(w);
    expect(y.missions.view(y)!.mola).toBe(true);
    const ilk = olaylar(y, OLAY.sakinAcilis - 1);
    expect(ilk).toEqual([]);
    expect(MOLA.acilis).toBeLessThan(OLAY.sakinAcilis);
    expect(y.missions.view(y)!.mola).toBeFalsy();
  }, 20000);

  it('mola biterken görev kartı hiç boş kalmaz', () => {
    const w = buildDemoCity();
    w.missions.index = GOREVLER.length;
    const y = ac(w);
    for (let k = 0; k < (MOLA.acilis + 3) * TICKS_PER_SECOND; k++) { y.step(); expect(y.missions.view(y)).not.toBeNull(); }
  }, 20000);

  it('farklı anlarda kaydedilen şehir aynı olayları baştan yaşamaz', () => {
    const w = buildDemoCity();
    const a = olaylar(ac(w), 150);
    for (let k = 0; k < 300; k++) w.step();
    const b = olaylar(ac(w), 150);
    expect(a.length).toBeGreaterThan(0);
    expect(b).not.toEqual(a);
  }, 20000);

  it('verilen haberler hatırlanır; eski kayıtta bütün türler bilinir sayılır', () => {
    const w = buildDemoCity();
    const b = [...w.buildings.values()].find((x) => x.zone === 1)!;
    w.events.start(b, 'yangin');
    expect(ac(w).events.kayit().haber).toContain('yangin');
    const d = JSON.parse(JSON.stringify(w.toSave()));
    delete d.olay;
    expect(World.fromSave(d).events.kayit().haber).toEqual(OLAY_TURLERI);
  });

  it('geri almada (yalnızca fromSave) sakin süre başlamaz', () => {
    expect(ac(buildDemoCity(), false).events.sakin).toBe(0);
  });
});
