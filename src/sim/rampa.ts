/**
 * Katılım rampası (Not 90b): yan yoldan gelen araç durmadan ana yoldaki boşluğu kollar.
 * Ana eksen: daha çok kolu olan, eşitse daha büyük yolun, o da eşitse çift yönlü kolları çok olanın ekseni
 * (0 kuzey-güney, 1 doğu-batı). Tek yönlü giriş kolu böylece yan yol sayılır. Hepsi eşitse düz devam eden
 * yolu uzun olan eksen (kavşak parçasında ana cadde, kısa bağlantı halkası değil).
 */
export function rampaAna(size: number, roads: ArrayLike<number>, k: number, tekYon?: ArrayLike<number>): 0 | 1 {
  const i = k % size, j = (k - i) / size;
  const puan = (axis: 0 | 1): number => {
    let n = 0, enBuyuk = 0, cift = 0;
    for (const s of [-1, 1]) {
      const ii = axis === 1 ? i + s : i, jj = axis === 0 ? j + s : j;
      if (ii < 0 || jj < 0 || ii >= size || jj >= size) continue;
      const r = roads[jj * size + ii];
      if (!r) continue;
      n++;
      enBuyuk = Math.max(enBuyuk, r);
      if (!tekYon?.[jj * size + ii]) cift++;
    }
    // Düz devam eden yol boyu (iki yana, en çok 8 kare)
    let boy = 0;
    for (const s of [-1, 1]) for (let q = 1; q <= 8; q++) {
      const ii = axis === 1 ? i + s * q : i, jj = axis === 0 ? j + s * q : j;
      if (ii < 0 || jj < 0 || ii >= size || jj >= size || !roads[jj * size + ii]) break;
      boy++;
    }
    return n * 100000 + enBuyuk * 1000 + cift * 100 + boy;
  };
  return puan(1) > puan(0) ? 1 : 0;
}
