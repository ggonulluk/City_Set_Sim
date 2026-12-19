/**
 * Hazır yol parçaları (Not 14). Sürüklemenin başı a, sonu b; parçanın yönü sürüklemeden çıkar
 * (döndür düğmesi gerekmez). Dönen kareler görüntüde yumuşak köşe olur (cityView).
 */
import { kavsakPlan, parcaYonu, type KavsakParca } from './kavsakParca';

/** 0 serbest çizim, 1 dörtlü kavşak, 2 S yol; 3-5 hazır kavşaklar (Not 107, sim/kavsakParca.ts). */
export type Parca = 0 | 1 | 2 | 3 | 4 | 5;
export const PARCA = { Serbest: 0, Kavsak: 1, S: 2 } as const;

type T = { i: number; j: number };

/** Parçanın kareleri. Serbest için boş dizi (L sürükleme kullanılır). */
export function pieceTiles(kind: Parca, a: T, b: T): T[] {
  if (kind >= 3) {
    const p = kavsakPlan(kind as KavsakParca, b.i, b.j, parcaYonu(b.i - a.i, b.j - a.j));
    return [...p.kollar, ...p.baglanti].map(([i, j]) => ({ i, j }));
  }
  if (kind === PARCA.Kavsak) {
    // ➕ Dörtlü kavşak: parmağın altındaki kare merkez (sürükleyerek yeri seçilir), dört yöne ikişer kare.
    const out: T[] = [b];
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= 2; k++) out.push({ i: b.i + di * k, j: b.j + dj * k });
    return out;
  }
  if (kind === PARCA.S) {
    // 〰️ S: sürükleme yönünde ilerler, yana bir şerit kayar, yine ilerler.
    const xi = b.i - a.i, xj = b.j - a.j;
    const xAxis = Math.abs(xi) >= Math.abs(xj);
    const fwd = xAxis ? [Math.sign(xi) || 1, 0] : [0, Math.sign(xj) || 1];
    const minor = xAxis ? Math.sign(xj) : Math.sign(xi);
    const side = xAxis ? [0, minor || 1] : [minor || 1, 0];
    return [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]].map(([f, s]) => ({ i: a.i + fwd[0] * f + side[0] * s, j: a.j + fwd[1] * f + side[1] * s }));
  }
  return [];
}
