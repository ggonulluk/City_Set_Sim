/** Küçük ikili yığın (öncelik kuyruğu). */
class Heap {
  private items: number[] = [];
  private prio: number[] = [];

  get size(): number { return this.items.length; }

  push(item: number, p: number): void {
    const a = this.items, b = this.prio;
    let i = a.length;
    a.push(item); b.push(p);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (b[parent] <= p) break;
      a[i] = a[parent]; b[i] = b[parent];
      i = parent;
    }
    a[i] = item; b[i] = p;
  }

  pop(): number {
    const a = this.items, b = this.prio;
    const top = a[0];
    const item = a.pop()!, p = b.pop()!;
    if (a.length) {
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i, mp = p;
        if (l < a.length && b[l] < mp) { m = l; mp = b[l]; }
        if (r < a.length && b[r] < mp) { m = r; mp = b[r]; }
        if (m === i) break;
        a[i] = a[m]; b[i] = b[m];
        i = m;
      }
      a[i] = item; b[i] = p;
    }
    return top;
  }
}

/**
 * A* yol bulma: ızgara üzerinde 4 komşulu.
 * cost(k): o kareye girmenin maliyeti (saniye); Infinity = geçilemez.
 * minCost: bir kare için olası en düşük maliyet (sezgisel tahmin için).
 * edge(a, b): a'dan b'ye geçişin ek maliyeti (≥ 0; ör. yokuş, Not 118). Sezgisel tahmin bozulmaz.
 * Yol bulunamazsa null döner.
 */
export function findPath(size: number, from: number, to: number, cost: (k: number) => number, minCost: number, maxVisits = 20000,
  step?: (a: number, axis: number, b: number) => boolean, edge?: (a: number, b: number, c: number) => number,
  duz?: (k: number) => boolean, alt?: (k: number) => number): number[] | null {
  if (from === to) return [from];
  // Not 111: "düz" karede (dönüşsüz katlı kavşak) araç girdiği eksenden çıkar. Böyle karenin iki düğümü var:
  // k (kuzey-güney katı) ve S + k (doğu-batı katı). Rota yine kare listesi olarak döner.
  // SORULAR 158: alt(k) düz karede yüzeydeki yolun ekseni; orada başlayan ya da biten yolculuk alttaki yoldadır (-1: serbest)
  if (duz) return findPathDuz(size, from, to, cost, minCost, maxVisits, step, edge, duz, alt);
  const g = new Map<number, number>([[from, 0]]);
  const came = new Map<number, number>();
  const open = new Heap();
  const tx = to % size, tz = Math.floor(to / size);
  const h = (k: number) => (Math.abs((k % size) - tx) + Math.abs(Math.floor(k / size) - tz)) * minCost;
  open.push(from, h(from));
  let visits = 0;
  while (open.size && visits++ < maxVisits) {
    const cur = open.pop();
    if (cur === to) {
      const path = [cur];
      let c = cur;
      while (came.has(c)) { c = came.get(c)!; path.push(c); }
      return path.reverse();
    }
    const ci = cur % size, cj = Math.floor(cur / size);
    const gc = g.get(cur)!;
    const nb = [ci + 1 < size ? cur + 1 : -1, ci > 0 ? cur - 1 : -1, cj + 1 < size ? cur + size : -1, cj > 0 ? cur - size : -1];
    for (let d = 0; d < 4; d++) {
      const n = nb[d];
      if (n < 0) continue;
      // Üst geçit: yalnızca izin verilen yönde (d 0-1 i ekseni, 2-3 j ekseni)
      if (step && !step(cur, d < 2 ? 1 : 0, n)) continue;
      const c = cost(n);
      if (c === Infinity) continue;
      const ng = gc + c + (edge ? edge(cur, n, c) : 0);
      if (ng < (g.get(n) ?? Infinity)) {
        g.set(n, ng);
        came.set(n, cur);
        open.push(n, ng + h(n));
      }
    }
  }
  return null;
}

function findPathDuz(size: number, from: number, to: number, cost: (k: number) => number, minCost: number, maxVisits: number,
  step: ((a: number, axis: number, b: number) => boolean) | undefined, edge: ((a: number, b: number, c: number) => number) | undefined,
  duz: (k: number) => boolean, alt?: (k: number) => number): number[] | null {
  const S = size * size;
  const basEksen = alt && duz(from) ? alt(from) : -1, sonEksen = alt && duz(to) ? alt(to) : -1;
  const bas = basEksen === 1 ? from + S : from;
  const g = new Map<number, number>([[bas, 0]]);
  const came = new Map<number, number>();
  const open = new Heap();
  const tx = to % size, tz = Math.floor(to / size);
  const h = (k: number) => (Math.abs((k % size) - tx) + Math.abs(Math.floor(k / size) - tz)) * minCost;
  open.push(bas, h(from));
  let visits = 0;
  while (open.size && visits++ < maxVisits) {
    const node = open.pop();
    const cur = node % S;
    if (cur === to && (sonEksen < 0 || (node >= S ? 1 : 0) === sonEksen)) {
      const path = [cur];
      let c = node;
      while (came.has(c)) { c = came.get(c)!; path.push(c % S); }
      return path.reverse();
    }
    const ci = cur % size, cj = Math.floor(cur / size);
    const gc = g.get(node)!;
    // Düz karede yalnızca girilen eksen (başlangıç karesi: alttaki yol, bilinmiyorsa serbest)
    const yalniz = (node !== bas || basEksen >= 0) && duz(cur) ? (node >= S ? 1 : 0) : -1;
    const nb = [ci + 1 < size ? cur + 1 : -1, ci > 0 ? cur - 1 : -1, cj + 1 < size ? cur + size : -1, cj > 0 ? cur - size : -1];
    for (let d = 0; d < 4; d++) {
      const n = nb[d];
      if (n < 0) continue;
      const axis = d < 2 ? 1 : 0;
      if (yalniz >= 0 && axis !== yalniz) continue;
      if (step && !step(cur, axis, n)) continue;
      const c = cost(n);
      if (c === Infinity) continue;
      const m = axis === 1 && duz(n) ? n + S : n;
      const ng = gc + c + (edge ? edge(cur, n, c) : 0);
      if (ng < (g.get(m) ?? Infinity)) {
        g.set(m, ng);
        came.set(m, node);
        open.push(m, ng + h(n));
      }
    }
  }
  return null;
}

/**
 * Genel A*: düğümler sayı, komşular ve maliyetler çağırana ait.
 * starts: başlangıç düğümleri (maliyet 0). goal: hedef mi? h: kalan maliyet tahmini (aşmamalı).
 */
export function findGraphPath(
  starts: number[],
  goal: (n: number) => boolean,
  neighbors: (n: number, add: (m: number, cost: number) => void) => void,
  h: (n: number) => number,
  maxVisits = 20000,
): number[] | null {
  const g = new Map<number, number>();
  const came = new Map<number, number>();
  const open = new Heap();
  for (const s of starts) { g.set(s, 0); open.push(s, h(s)); }
  let visits = 0, cur = -1, gc = 0;
  const add = (m: number, c: number) => {
    if (c === Infinity) return;
    const ng = gc + c;
    if (ng < (g.get(m) ?? Infinity)) { g.set(m, ng); came.set(m, cur); open.push(m, ng + h(m)); }
  };
  while (open.size && visits++ < maxVisits) {
    cur = open.pop();
    if (goal(cur)) {
      const path = [cur];
      let c = cur;
      while (came.has(c)) { c = came.get(c)!; path.push(c); }
      return path.reverse();
    }
    gc = g.get(cur)!;
    neighbors(cur, add);
  }
  return null;
}
