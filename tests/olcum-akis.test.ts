import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OLCUM } from '../src/data/olcum';
import { Olcum } from '../src/ui/olcum';

/** Sahte ekran: yalnızca ölçümün kullandığı kadar. */
function sahteEkran() {
  const kutu = { value: '' }, dinle: Record<string, (e?: unknown) => void> = {};
  const el = { className: '', innerHTML: '', classList: { add: () => undefined, remove: () => undefined }, appendChild: () => undefined, querySelector: () => kutu,
    addEventListener: (_: string, f: (e?: unknown) => void) => { dinle.tik = f; } };
  const belge = { hidden: false, createElement: () => el, addEventListener: (ad: string, f: () => void) => { dinle[ad] = f; } };
  vi.stubGlobal('document', belge);
  return { el, kutu, dinle, belge, bas: () => dinle.tik({ target: { closest: () => ({ dataset: { olcum: 'basla' } }) } }) };
}

describe('cihaz ölçümünün akışı (SORULAR 333)', () => {
  beforeEach(() => vi.stubGlobal('__SURUM__', 'deneme'));
  /** Her sahne kendi kare süresiyle oynatılır; ms(k): k. sahnenin karesi. */
  const oynat = (o: Olcum, e: ReturnType<typeof sahteEkran>, ms: (k: number) => number, t0: number) => {
    let t = t0, adim = 0;
    const sahne = () => Number(/📏 (\d+)\//.exec(e.el.innerHTML)?.[1] ?? 0);
    while (sahne() && adim++ < 20_000) { t += ms(sahne()); o.once(t); o.sonra(ms(sahne()) / 2); }
    return t;
  };
  const kur = (e: ReturnType<typeof sahteEkran>) => new Olcum(e.el as unknown as HTMLElement, {
    duzey: () => undefined, sahne: () => undefined, hazir: () => true, iz: () => ({ cizim: 1 }), kamera: () => undefined,
    cizim: () => ({ calls: 1, triangles: 1 }), cihaz: () => 'x', don: () => undefined,
  });
  const fpsler = (s: string) => [...s.matchAll(/: (\d+) kare\/sn/g)].map((m) => Number(m[1]));
  const N = OLCUM.duzeyler.length * OLCUM.sahneler.length;

  it('her sahne kendi karelerini sayar, öncekinin sonucunu taşımaz; ikinci ölçüm de baştan başlar', () => {
    const e = sahteEkran(), o = kur(e);
    e.bas();
    const t = oynat(o, e, (k) => 10 * k, 1000);
    const ilk = fpsler(e.kutu.value);
    expect(ilk).toHaveLength(N);
    ilk.forEach((f, k) => expect(Math.abs(f - 100 / (k + 1)), `sahne ${k + 1}`).toBeLessThan(3));
    expect(t).toBeGreaterThan(N * OLCUM.olc * 1000); // her sahne gerçekten ölçüldü
    e.bas();
    oynat(o, e, () => 40, t);
    expect(fpsler(e.kutu.value).slice(N)).toEqual(Array(N).fill(25));
  });
  it('başka uygulamaya geçilince sahne baştan ölçülür ve ölçüm yine biter', () => {
    const e = sahteEkran(), o = kur(e);
    e.dinle.visibilitychange();
    e.bas();
    oynat(o, e, () => 20, 1000);
    expect(fpsler(e.kutu.value)).toEqual(Array(N).fill(50));
  });
});
