import { describe, expect, it } from 'vitest';
import { MERKEZ_ODA } from '../src/data/merkez';
import type { Cagri } from '../src/sim/merkez';
import { PencereOlcum, pencereCagri } from '../src/ui/merkezOda';

const c = (no: number, evre: string) => ({ no, evre }) as unknown as Cagri;
/** `sn` saniye boyunca verilen hızda kare geçir. */
const gec = (o: PencereOlcum, fps: number, sn: number, cizildi = true) => { for (let k = 0; k < sn * fps; k++) o.adim(1 / fps, cizildi); };

describe('kontrol odası (SORULAR 219, 3. adım)', () => {
  it('pencere önce çalışan, sonra yoldaki ekibi gösterir; bekleyen çağrıyı göstermez', () => {
    const a = c(1, 'yolda'), b = c(2, 'is'), d = c(3, 'ekip');
    expect(pencereCagri({ cagri: a, cagrilar: [a, b, d] })).toBe(b);
    expect(pencereCagri({ cagri: d, cagrilar: [a, d] })).toBe(a);
    expect(pencereCagri({ cagri: d, cagrilar: [d] })).toBeNull();
    const e = c(4, 'is');
    expect(pencereCagri({ cagri: e, cagrilar: [b, e] })).toBe(e); // bakılan çağrı önce
  });
  it('hızlı cihazda açılır ve açık kalır', () => {
    const o = new PencereOlcum();
    gec(o, 60, 5, false); expect(o.durum).toBe('acik');
    gec(o, 58, 20); expect(o.durum).toBe('acik');
  });
  it('yavaş cihazda hiç açılmaz', () => {
    const o = new PencereOlcum();
    gec(o, 30, 30, false); expect(o.durum).toBe('kapali');
  });
  it('açılınca oyun yavaşlarsa kapanır ve bir daha açılmaz', () => {
    const o = new PencereOlcum();
    gec(o, 60, 5, false); gec(o, 28, 6); expect(o.durum).toBe('kapali');
    gec(o, 60, 30, false); expect(o.durum).toBe('kapali');
  });
  it('görüntü yokken ya da sekme arkadayken ölçmez', () => {
    const o = new PencereOlcum();
    gec(o, 60, 5, false); gec(o, 20, 10, false); expect(o.durum).toBe('acik');
    for (let k = 0; k < 20; k++) o.adim(1, true);
    expect(o.durum).toBe('acik');
    expect(MERKEZ_ODA.kapaFps).toBeLessThan(MERKEZ_ODA.acFps);
  });
});
