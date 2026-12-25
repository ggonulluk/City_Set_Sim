import { afterEach, describe, expect, it } from 'vitest';
import { MERKEZ, SEHIR_SAHNE } from '../src/data/merkez';
import { buildDemoCity } from '../src/sim/demo';
import { OLAYLAR, type OlayTuru } from '../src/data/olaylar';
import type { Olay } from '../src/sim/events';
import type { World } from '../src/sim/world';

const TURLER: OlayTuru[] = ['yangin', 'hastalik', 'sizinti', 'kedi', 'yavru'];
/** Demo şehirde, sahnesi sığan bir evde olay başlat; ekip varana kadar ilerlet. */
function kur(tur: OlayTuru): { w: World; ev: Olay } {
  const w = buildDemoCity(); w.events.sakin = 1e9;
  for (const e of [...w.events.list]) w.events.cikar(e);
  for (const b of [...w.buildings.values()].filter((x) => x.zone === 1)) {
    const ev = w.events.start(b, tur);
    if (ev.durum === 'yolda' && w.events.sahne.bul(ev.id)) return { w, ev };
    w.events.cikar(ev);
  }
  throw new Error(`sahne yeri yok: ${tur}`);
}
const varana = (w: World, ev: Olay) => { let n = 0; while (ev.durum !== 'mudahale' && n++ < 3000) w.step(); return n / 10; };
const bitene = (w: World, ev: Olay) => { let n = 0; while (w.events.list.includes(ev) && n++ < 600) w.step(); return n / 10; };

describe('Kendi şehrinde olay yeri (SORULAR 221)', () => {
  it.each(TURLER)('%s: ekip varır, sahne tam oynar, araç istasyona döner', (tur) => {
    const { w, ev } = kur(tur), s = w.events.sahne.bul(ev.id)!, once = w.events.cozulen;
    varana(w, ev);
    expect(s.evre).toBe('is'); expect(s.varan).toBe(1);
    const sn = bitene(w, ev);
    expect(sn).toBeGreaterThanOrEqual(MERKEZ.isBirim - 0.2); expect(sn).toBeLessThan(MERKEZ.isBirim + 1.5);
    expect(w.events.cozulen).toBe(once + 1);
    expect(s.evre).toBe('bitti');
    const say = () => w.traffic.cars.filter((c) => c.path[0] === s.son && c.task === undefined).length, bas = say();
    for (let k = 0; k < 13; k++) w.step();
    expect(say()).toBeGreaterThan(bas);
    expect(w.events.sahne.list).toHaveLength(0);
  });

  it('çocuğun yardımı işi gerçekten hızlandırır; yangında ikinci araç gelir', () => {
    for (const tur of ['hastalik', 'yangin'] as const) {
      const { w, ev } = kur(tur), s = w.events.sahne.bul(ev.id)!;
      varana(w, ev);
      w.events.help(ev.i, ev.j); w.events.help(ev.i, ev.j); // ikinci dokunuş etkisiz
      expect(s.varan).toBe(tur === 'yangin' && s.yer.dur.length > 1 ? 2 : 1);
      expect(bitene(w, ev)).toBeLessThan(MERKEZ.isBirim / SEHIR_SAHNE.yardimHiz + 1.5);
    }
  });

  afterEach(() => { SEHIR_SAHNE.acik = true; });
  it.each(TURLER)('%s: anahtar kapalıyken olay eski hâlindeki gibi', (tur) => {
    const { w, ev } = kur(tur), key = ev.key;
    w.events.cikar(ev); w.events.sahne.list.length = 0;
    SEHIR_SAHNE.acik = false;
    const e = w.events.start(w.buildings.get(key)!, tur);
    expect(e.durum).toBe('yolda'); expect(e.siddet).toBeUndefined(); expect(w.events.sahne.list).toHaveLength(0);
    varana(w, e);
    const sn = bitene(w, e);
    expect(Math.abs(sn - OLAYLAR[tur].sure)).toBeLessThanOrEqual(1.2);
    expect(w.traffic.cars.some((c) => c.kind === OLAYLAR[tur].arac && c.task === undefined)).toBe(true); // dönüş hemen
  });

  it('sahne sığmayan evde olay eskisi gibi çözülür; bina yıkılınca sahne kalkar', () => {
    const { w, ev } = kur('hastalik');
    w.events.sahne.sil(ev.id);
    varana(w, ev); expect(bitene(w, ev)).toBeLessThan(10);
    const b = kur('yangin');
    b.w.buildings.delete(b.ev.key); for (let k = 0; k < 15; k++) b.w.step();
    expect(b.w.events.sahne.list).toHaveLength(0);
    expect(b.w.events.list).not.toContain(b.ev);
  });
});
