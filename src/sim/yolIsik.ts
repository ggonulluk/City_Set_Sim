import { YOL_ISIK } from '../data/yollar';

/** Şehirlerarası yolu bulmak için gereken dünya parçası (testte küçük nesneyle de çalışır). */
export interface YolIsikDunya {
  size: number;
  roads: Uint8Array;
  zones: Uint8Array;
}

/**
 * Şehirlerarası yol kareleri (Not 103, 2. parça): harita kenarındaki yoldan başlayıp yol boyunca ilerler,
 * bölgeye `sehirYakin` kadar yaklaşan kareye gelince durur (orası şehir içi). 1 = şehirlerarası.
 */
export function sehirlerarasiYol(w: YolIsikDunya, yakin = YOL_ISIK.sehirYakin): Uint8Array {
  const N = w.size, out = new Uint8Array(N * N);
  // Bölgeye yakınlık: tümleşik sayaç (integral görüntü) ile kare başına sabit süre
  const S = new Int32Array((N + 1) * (N + 1));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
    S[(j + 1) * (N + 1) + i + 1] = (w.zones[j * N + i] ? 1 : 0) + S[j * (N + 1) + i + 1] + S[(j + 1) * (N + 1) + i] - S[j * (N + 1) + i];
  const sehirde = (i: number, j: number): boolean => {
    const i0 = Math.max(0, i - yakin), j0 = Math.max(0, j - yakin), i1 = Math.min(N, i + yakin + 1), j1 = Math.min(N, j + yakin + 1);
    return S[j1 * (N + 1) + i1] - S[j0 * (N + 1) + i1] - S[j1 * (N + 1) + i0] + S[j0 * (N + 1) + i0] > 0;
  };
  const kuyruk: number[] = [];
  const dene = (i: number, j: number) => {
    if (i < 0 || j < 0 || i >= N || j >= N) return;
    const k = j * N + i;
    if (out[k] || !w.roads[k] || sehirde(i, j)) return;
    out[k] = 1; kuyruk.push(k);
  };
  for (let n = 0; n < N; n++) { dene(n, 0); dene(n, N - 1); dene(0, n); dene(N - 1, n); }
  while (kuyruk.length) {
    const k = kuyruk.pop()!, i = k % N, j = (k - i) / N;
    dene(i + 1, j); dene(i - 1, j); dene(i, j + 1); dene(i, j - 1);
  }
  return out;
}

/** Lamba konacak kareler: şehirlerarası yolda `aralik` karede bir (kareye göre sabit, yol çizilince kaymaz). */
export function yolLambalari(w: YolIsikDunya, aralik = YOL_ISIK.aralik): number[] {
  const yol = sehirlerarasiYol(w), N = w.size, out: number[] = [];
  for (let k = 0; k < yol.length; k++) {
    if (!yol[k]) continue;
    const i = k % N, j = (k - i) / N;
    if ((i + j) % aralik === 0) out.push(k);
  }
  return out;
}
