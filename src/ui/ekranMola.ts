import { EKRAN_MOLA } from '../data/mola';

/** Ekran molası sayacı (Not 97): saf, gerçek saniyeyle ilerler. */
export interface MolaDurum {
  /** Kesintisiz oyun süresi (sn). */
  toplam: number;
  /** Son göz işaretinden beri (sn). */
  goz: number;
  /** Süren ara (sn): görünmeyen zaman birikir, araSifirla'yı geçince sayaç sıfırlanır. */
  ara: number;
}

export const yeniMola = (): MolaDurum => ({ toplam: 0, goz: 0, ara: 0 });

/**
 * dt: son kareden beri geçen gerçek saniye (kırpılmamış). molaDk: ebeveynin seçimi (0 kapalı).
 * Dönen olay: 'goz' (küçük işaret), 'mola' (oyun durur) ya da null.
 */
export function molaAdim(d: MolaDurum, dt: number, molaDk: number): 'goz' | 'mola' | null {
  const M = EKRAN_MOLA;
  if (dt > M.bosluk) {
    d.ara += dt;
    if (d.ara >= M.araSifirla * 60) { d.toplam = 0; d.goz = 0; d.ara = 0; }
    return null;
  }
  d.ara = 0;
  d.toplam += dt;
  d.goz += dt;
  if (molaDk > 0 && d.toplam >= molaDk * 60) { d.toplam = 0; d.goz = 0; return 'mola'; }
  if (d.goz >= M.gozDakika * 60) { d.goz = 0; return 'goz'; }
  return null;
}
