import { DURAK_TALEP } from '../data/durakTalep';
import { OTOBUSLERIM as O, type OtobusHal } from '../data/otobuslerim';
import type { World } from './world';

/** Bir turun ölçüsü: günlük yolcu isteği, durak sayısı, turu bir kez dönme süresi (saniye). */
export interface TurOlcu { istek: number; durak: number; sure: number }

/**
 * Saf: `n` otobüs yolcu isteğinin ne kadarını karşılar (0..1). Otobüsler turlara durak sayısına göre dağılır;
 * uzun turda otobüs günde az döner, az kişi taşır. `gun`: otobüslerin bir günde çalıştığı saniye.
 */
export function karsilanan(turlar: TurOlcu[], n: number, gun: number): number {
  const durak = turlar.reduce((s, t) => s + t.durak, 0), istek = turlar.reduce((s, t) => s + t.istek, 0);
  if (!istek || !durak) return 1;
  if (n <= 0) return 0;
  return turlar.reduce((s, t) => {
    if (!t.istek) return s;
    const x = (n * t.durak / durak) * O.turKisi * gun / Math.max(1, t.sure) / t.istek;
    return s + t.istek / istek * (x ** -O.keskin + 1) ** (-1 / O.keskin);
  }, 0);
}

/** Saf: isteğe yeten en az otobüs (en çok `enCok`). */
export function onerilen(turlar: TurOlcu[], enCok: number, gun: number): number {
  for (let n = O.enAz; n < enCok; n++) if (karsilanan(turlar, n, gun) >= O.yeter) return n;
  return Math.max(O.enAz, enCok);
}

export interface OtobusBilgi {
  ben: boolean; n: number; enCok: number; oneri: number; belediye: number;
  /** Karşılanan istek (0..1) ve günde yola çıkmayan araba. */
  karsilanan: number; araba: number;
  /** Günlük gider; bütçesiz oyunda null. */
  gider: number | null;
  /** En çok bekleyeni olan durak; kimse beklemiyorsa −1. */
  kalabalik: number;
  hal: OtobusHal;
}

/** "Ben yöneteyim" günlük gideri: her belediyenin ilk otobüsleri bedava. */
export function otobusGider(w: World): number {
  const n = w.traffic.otobusSecilen;
  return n === null ? 0 : Math.max(0, n - w.serviceCount('belediye') * O.bedava) * O.gider;
}

/** Otobüslerim kartının sayıları. */
export function otobusBilgi(w: World): OtobusBilgi {
  const t = w.traffic, secilen = t.otobusSecilen, enCok = t.otobusEnCok, n = secilen ?? t.otobusKendi, k = t.otobusKarsilanan(n), oneri = t.otobusOneri();
  const T = t.durakTalep;
  let kalabalik = -1, dolu = false;
  for (const d of t.otobusTurlari.flat()) {
    const b = T.bekleyen(d);
    if (b >= 1 && (kalabalik < 0 || b > T.bekleyen(kalabalik))) kalabalik = d;
    if (b >= DURAK_TALEP.sigan[0] * DURAK_TALEP.kalabalik) dolu = true;
  }
  const hal: OtobusHal = !t.otobusTurlari.length ? 'yok' : secilen === null ? 'kendi'
    : k < O.yeter ? (n >= enCok ? 'sinir' : 'az') : dolu && n < enCok ? 'kalabalik'
      : n > Math.max(oneri, t.otobusKendi) && !dolu ? 'fazla' : 'yeter';
  return {
    ben: secilen !== null, n, enCok, oneri, belediye: w.serviceCount('belediye'), karsilanan: k, araba: t.otobusAraba(n),
    gider: w.mode === 'serbest' ? null : otobusGider(w), kalabalik, hal,
  };
}
