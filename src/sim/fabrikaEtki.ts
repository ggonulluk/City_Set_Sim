import { FABRIKA_ETKI as F } from '../data/fabrikaEtki';
import { SUS_SIRASI } from '../data/suslar';
import type { Building, World } from './world';

/** Fabrikaya yakın ev payları (0..1): gürültüyü duyan ve dumanı gelen (arada ağacı olmayan). Saf: yalnızca okur. */
export function fabrikaEtki(w: World, homes: Building[]): { gurultu: number; hava: number } {
  const N = w.size, fab = new Uint8Array(N * N);
  let var_ = false;
  for (const b of w.buildings.values()) if (b.zone === 3 && !b.service) { fab[b.j * N + b.i] = 1; var_ = true; }
  if (!var_ || !homes.length) return { gurultu: 0, hava: 0 };
  const agac = new Uint8Array(N * N), sus = SUS_SIRASI.indexOf('susAgaci') + 1;
  for (const t of w.terrain.trees) agac[Math.floor(t.z) * N + Math.floor(t.x)] = 1;
  for (let k = 0; k < N * N; k++) if (w.decor[k] === sus) agac[k] = 1;
  /** Ev ile fabrikanın köşe olduğu dikdörtgende ağaç var mı. */
  const temiz = (i: number, j: number, x: number, y: number): boolean => {
    for (let b = Math.min(j, y); b <= Math.max(j, y); b++) for (let a = Math.min(i, x); a <= Math.max(i, x); a++) if (agac[b * N + a]) return true;
    return false;
  };
  const G = F.gurultu.yaricap, H = F.hava.yaricap, R = Math.max(G, H);
  let gurultu = 0, hava = 0;
  for (const h of homes) {
    let duyar = false, duman = false;
    for (let y = Math.max(0, h.j - R); y <= Math.min(N - 1, h.j + R); y++) for (let x = Math.max(0, h.i - R); x <= Math.min(N - 1, h.i + R); x++) {
      if (!fab[y * N + x]) continue;
      const u = Math.max(Math.abs(x - h.i), Math.abs(y - h.j));
      if (u <= G) duyar = true;
      if (!duman && u <= H && !temiz(h.i, h.j, x, y)) duman = true;
    }
    if (duyar) gurultu++;
    if (duman) hava++;
  }
  return { gurultu: gurultu / homes.length, hava: hava / homes.length };
}

/** Paydan eksi puan. */
export const etkiPuan = (pay: number, c: { kat: number; enCok: number }): number => Math.min(c.enCok, Math.round(pay * c.kat));
