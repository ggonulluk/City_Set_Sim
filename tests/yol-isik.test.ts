import { describe, expect, it } from 'vitest';
import { sehirlerarasiYol, yolLambalari } from '../src/sim/yolIsik';
import { YOL_ISIK } from '../src/data/yollar';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';

/** 20×20 küçük dünya: soldan sağa 10. satırda yol, sağ uçta bölge. */
function dunya() {
  const N = 20, roads = new Uint8Array(N * N), zones = new Uint8Array(N * N);
  for (let i = 0; i < N; i++) roads[10 * N + i] = 1;
  for (let i = 14; i < N; i++) for (let j = 11; j < 14; j++) zones[j * N + i] = 1;
  return { size: N, roads, zones };
}

describe('şehirlerarası yol aydınlatması (Not 103)', () => {
  it('kenardan başlar, bölgeye yaklaşınca durur', () => {
    const w = dunya(), y = sehirlerarasiYol(w), N = w.size;
    expect(y[10 * N + 0]).toBe(1);
    expect(y[10 * N + 11]).toBe(1);
    // 14. sütundaki bölgeye 2 kare yakın: 12 ve ötesi şehir içi
    expect(y[10 * N + 12]).toBe(0);
    // Sağ kenar da bölgenin yanında: oradan başlamaz
    expect(y[10 * N + 19]).toBe(0);
  });

  it('kenara bağlı olmayan yol şehirlerarası değildir', () => {
    const w = dunya(), N = w.size;
    w.roads.fill(0);
    for (let i = 3; i < 9; i++) w.roads[5 * N + i] = 1;
    expect(sehirlerarasiYol(w).some((x) => x)).toBe(false);
  });

  it('lambalar aralıkla dizilir', () => {
    const w = dunya(), N = w.size;
    const l = yolLambalari(w);
    expect(l.length).toBe(6); // 0..11 arası her iki karede bir
    for (const k of l) { const i = k % N, j = (k - i) / N; expect((i + j) % YOL_ISIK.aralik).toBe(0); }
  });

  it('deneme şehrinde lamba sayısı makul (görüntü bütçesi)', () => {
    const w = buildDemoCity();
    const n = yolLambalari(w).length;
    expect(n).toBeLessThan(w.size * 2);
  });

  it('büyük haritada yolsuz dünya boş döner', () => {
    const w = new World(1, 64, { flat: true });
    expect(yolLambalari(w)).toEqual([]);
  });
});
