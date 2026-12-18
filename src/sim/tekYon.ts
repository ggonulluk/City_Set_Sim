/**
 * Not 90: tek yönlü yol. Kod: 0 iki yön; 1 +i (doğu), 2 −i, 3 +j (güney), 4 −j.
 * Kural: bir geçiş, uçlarından birinin tek yönüne ters düşüyorsa yasak (yandan girip çıkmak serbest).
 */
export function yonKodu(a: number, b: number, size: number): number {
  const d = b - a;
  return d === 1 ? 1 : d === -1 ? 2 : d === size ? 3 : d === -size ? 4 : 0;
}

export const tersYon = (d: number): number => (d ? (d % 2 ? d + 1 : d - 1) : 0);

export function tekYonGecer(tek: ArrayLike<number>, a: number, b: number, size: number): boolean {
  const o = tersYon(yonKodu(a, b, size));
  return tek[a] !== o && tek[b] !== o;
}

/**
 * Yönlü yol ağında güçlü bağlı bileşenler (Kosaraju, yinelemeli): aynı bileşendeki iki kare
 * birbirine gidip gelebilir. Yol olmayan kare −1.
 */
export function bilesenler(size: number, roads: ArrayLike<number>, gecer: (a: number, b: number) => boolean): Int32Array {
  const N = size * size, comp = new Int32Array(N).fill(-1);
  const komsu = (k: number): number[] => {
    const i = k % size, out: number[] = [];
    if (i + 1 < size) out.push(k + 1);
    if (i > 0) out.push(k - 1);
    if (k + size < N) out.push(k + size);
    if (k >= size) out.push(k - size);
    return out.filter((n) => roads[n]);
  };
  // 1) İleri DFS: bitiş sırası
  const seen = new Uint8Array(N), order: number[] = [];
  for (let s = 0; s < N; s++) {
    if (!roads[s] || seen[s]) continue;
    const st: [number, number[], number][] = [[s, komsu(s).filter((n) => gecer(s, n)), 0]];
    seen[s] = 1;
    while (st.length) {
      const top = st[st.length - 1];
      if (top[2] < top[1].length) {
        const n = top[1][top[2]++];
        if (!seen[n]) { seen[n] = 1; st.push([n, komsu(n).filter((m) => gecer(n, m)), 0]); }
      } else { order.push(top[0]); st.pop(); }
    }
  }
  // 2) Ters grafikte, bitiş sırasının tersinden
  let c = 0;
  for (let q = order.length - 1; q >= 0; q--) {
    const s = order[q];
    if (comp[s] >= 0) continue;
    const st = [s];
    comp[s] = c;
    while (st.length) {
      const k = st.pop()!;
      for (const n of komsu(k)) if (comp[n] < 0 && gecer(n, k)) { comp[n] = c; st.push(n); }
    }
    c++;
  }
  return comp;
}
