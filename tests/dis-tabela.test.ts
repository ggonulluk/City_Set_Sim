import { describe, expect, it } from 'vitest';
import { disTabelalar } from '../src/sim/disTabela';

describe('şehir dışı tabelası (SORULAR 321)', () => {
  const N = 20, k = (i: number, j: number) => j * N + i;
  it('kenara dik gelen her yola bir tabela', () => {
    expect(disTabelalar([k(0, 5), k(0, 12), k(7, 0), k(19, 3), k(4, 19)], N).sort((a, b) => a - b)).toEqual([k(0, 5), k(0, 12), k(7, 0), k(19, 3), k(4, 19)].sort((a, b) => a - b));
  });
  it('kenar boyunca giden yolda tek tabela, ortasında', () => {
    expect(disTabelalar(Array.from({ length: 9 }, (_, x) => k(5 + x, 0)), N)).toEqual([k(9, 0)]);
    expect(disTabelalar(Array.from({ length: 5 }, (_, x) => k(19, 5 + x)), N)).toEqual([k(19, 7)]);
  });
  it('bütün çevreyi dolanan yolda kenar başına bir', () => {
    const e = Array.from({ length: N * N }, (_, x) => x).filter((x) => x % N === 0 || x % N === N - 1 || x < N || x >= N * (N - 1));
    expect(disTabelalar(e, N)).toHaveLength(4);
    expect(disTabelalar([], N)).toEqual([]);
  });
});
