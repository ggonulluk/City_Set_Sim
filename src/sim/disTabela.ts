/** Harita kenarının yönü (dışarıya doğru); köşede önce x. */
export const disYon = (k: number, N: number): [number, number] => {
  const i = k % N, j = Math.floor(k / N);
  return i === 0 ? [-1, 0] : i === N - 1 ? [1, 0] : j === 0 ? [0, -1] : [0, 1];
};

/**
 * Şehir dışı tabelası duracak kareler (SORULAR 321): kenar boyunca yan yana giden yolda her kareye değil, ortasına bir tane.
 * `edges`: harita kenarındaki yol kareleri.
 */
export function disTabelalar(edges: number[], N: number): number[] {
  const kalan = new Set(edges), out: number[] = [];
  for (const bas of [...edges].sort((a, b) => a - b)) {
    if (!kalan.has(bas)) continue;
    const [dx] = disYon(bas, N), adim = dx ? N : 1, dizi: number[] = [];
    // Aynı kenardaki komşu kareler tek dizi; köşe kendi kenarında sayılır
    for (let k = bas; kalan.has(k) && disYon(k, N)[0] === dx; k += adim) { dizi.push(k); kalan.delete(k); }
    out.push(dizi[Math.floor(dizi.length / 2)]);
  }
  return out;
}
