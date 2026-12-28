import { KORDON } from '../data/kordon';
import { OTOYOL } from '../data/yollar';
import { Tile } from './terrain';
import type { World } from './world';

/**
 * Sahil yolu (SORULAR 267, 3. adım): iki uç arasında kıyıyı uzaktan izleyen, az dönen yol.
 * Saf: şehri değiştirmez. Var olan yapıya, bölgeye, süse, patikaya ve raya dokunmaz; var olan yola katılır.
 */
export interface SahilPlani {
  /** Hattın bütün kareleri (var olan yol dahil), sırayla. */
  hat: number[];
  /** Yeni yapılacak kareler (köprü dahil). */
  yeni: number[];
  neden?: 'kiyida' | 'yer';
}

/** Suya uzaklık (kare, çapraz da 1); `enCok`tan uzak kare enCok + 1. */
function suyaUzak(w: World, enCok: number): Uint8Array {
  const N = w.size, U = new Uint8Array(N * N).fill(enCok + 1), q: number[] = [];
  for (let k = 0; k < N * N; k++) if (w.terrain.tiles[k] === Tile.Water) { U[k] = 0; q.push(k); }
  for (let n = 0; n < q.length; n++) {
    const k = q[n], i = k % N, j = Math.floor(k / N), u = U[k] + 1;
    if (u > enCok) continue;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const x = i + a, y = j + b;
      if (x >= 0 && y >= 0 && x < N && y < N && U[y * N + x] > u) { U[y * N + x] = u; q.push(y * N + x); }
    }
  }
  return U;
}

export function sahilPlani(w: World, bas: [number, number], son: [number, number]): SahilPlani {
  const S = KORDON.sahil, N = w.size, U = suyaUzak(w, S.agirlik.length - 1), YON = [1, N, -1, -N];
  const su = (k: number) => w.terrain.tiles[k] === Tile.Water;
  const varYol = (k: number) => !!w.roads[k] && w.roads[k] !== OTOYOL.tur && !w.tunnels[k] && !w.viaduct[k] && w.rampaOf(k) < 0;
  const bosKare = (k: number) => !w.roads[k] && !w.rails[k] && w.canRoad(k % N, Math.floor(k / N), S.yol);
  const olur = (k: number) => !su(k) && bosKare(k) && !w.zones[k] && !w.ground[k] && !w.decor[k] && !w.setler[k];
  /** Uç: parmak yoldaysa o yol, değilse yakındaki uygun kare. */
  const uc = ([i, j]: [number, number]): number => {
    if (w.inBounds(i, j) && varYol(w.idx(i, j)) && U[w.idx(i, j)] < S.agirlik.length) return w.idx(i, j);
    let en = -1, u = Infinity;
    for (let b = -S.yakala; b <= S.yakala; b++) for (let a = -S.yakala; a <= S.yakala; a++) {
      if (!w.inBounds(i + a, j + b)) continue;
      const k = w.idx(i + a, j + b);
      if (U[k] >= S.agirlik.length || !(varYol(k) || olur(k))) continue;
      const d = Math.hypot(a, b) + S.agirlik[U[k]];
      if (d < u) { u = d; en = k; }
    }
    return en;
  };
  const a = uc(bas), b = uc(son);
  if (a < 0 || b < 0) return { hat: [], yeni: [], neden: 'kiyida' };
  if (a === b) return { hat: [a], yeni: varYol(a) ? [] : [a] };

  // Durum = kare × 4 + geliş yönü; tam sayı maliyetli kovalar (düz, kıyıdan 3 kare içeride bir adım 10)
  const uz = Math.abs((a % N) - (b % N)) + Math.abs(Math.floor(a / N) - Math.floor(b / N));
  const sinir = (uz * KORDON.dolanma + KORDON.dolanmaPay) * 10;
  const D = new Map<number, number>(), once = new Map<number, number>(), kova: (number[] | undefined)[] = [[]];
  for (let d = 0; d < 4; d++) { D.set(a * 4 + d, 0); kova[0]!.push(a * 4 + d); }
  /** d yönündeki kare haritanın içinde mi. */
  const yanYana = (k: number, d: number) => (d === 0 ? k % N < N - 1 : d === 1 ? k < N * (N - 1) : d === 2 ? k % N > 0 : k >= N);
  for (let c = 0; c < kova.length && c <= sinir; c++) for (const s of kova[c] ?? []) {
    if (D.get(s) !== c) continue;
    const k = s >> 2, g = s & 3;
    if (k === b) return topla(s);
    for (let d = 0; d < 4; d++) {
      if (d === ((g + 2) & 3) && k !== a) continue;
      const don = d !== g && k !== a ? S.donus : 0;
      let m = k, kopru = 0;
      while (kopru <= S.kopru && yanYana(m, d) && su(m + YON[d]) && bosKare(m + YON[d])) { m += YON[d]; kopru++; }
      if (kopru > S.kopru || !yanYana(m, d)) continue;
      m += YON[d];
      const yol = varYol(m);
      if (!yol && !olur(m)) continue;
      let y = c + don + kopru * S.kopruPay + Math.round(10 * (S.agirlik[U[m]] ?? S.uzak));
      // Var olan yolla yan yana gitmesin: her kare ayrı bir kavşak olurdu
      if (!yol) for (const e of [(d + 1) & 3, (d + 3) & 3]) if (m !== b && yanYana(m, e) && w.roads[m + YON[e]]) y += S.yan;
      const t = m * 4 + d;
      if (y <= sinir && y < (D.get(t) ?? Infinity)) { D.set(t, y); once.set(t, s); (kova[y] ??= []).push(t); }
    }
  }
  return { hat: [], yeni: [], neden: 'yer' };

  function topla(s: number): SahilPlani {
    const hat: number[] = [];
    for (let t: number | undefined = s; t !== undefined; t = once.get(t)) {
      const k = t >> 2, o = once.get(t);
      hat.push(k);
      if (o !== undefined) for (let m = k - YON[t & 3]; m !== o >> 2; m -= YON[t & 3]) hat.push(m);
    }
    hat.reverse();
    return { hat, yeni: hat.filter((k) => !w.roads[k]) };
  }
}
