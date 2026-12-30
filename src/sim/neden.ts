// Yaşayan şehir E: mutsuz binanın derdini okla ve halkayla göstermek için saf hesap.
import { HIZMETLER, YETERLI, KAPSAMLAR, type Kapsam } from '../data/hizmetler';
import { NEDEN_AYAR, NEDEN_TEMEL } from '../data/neden';
import type { Building, World } from './world';
import { ihtiyacAt } from './ihtiyac';
import { KARGO } from '../data/kargo';

export interface Nokta { x: number; z: number }
export interface NedenGorunum {
  /** Okun ucu: dertli bina */
  bina: Nokta;
  /** Okun başı: en yakın kaynak (hizmet, havalimanı, depo); yoksa null */
  kaynak: Nokta | null;
  /** Yeni yapı bu halkanın içine kurulursa yetişir; yoksa null */
  halka: (Nokta & { r: number }) | null;
  tur: 'uzak' | 'ucak' | 'paket';
}

const merkez = (b: Building): Nokta => ({ x: b.i + (b.w ?? 1) / 2, z: b.j + (b.d ?? 1) / 2 });

/** Temel hizmetin yeterli kapsam verdiği uzaklık (buildCoverage ile aynı eğri: p·(1 − 0,7·d²) ≥ YETERLI). */
export function yeterliYaricap(kind: Kapsam): number {
  const [r, p] = HIZMETLER[NEDEN_TEMEL[kind]].kapsam[kind]!;
  if (p <= YETERLI) return 0;
  return r * Math.min(1, Math.sqrt((1 - YETERLI / p) / 0.7)); // menzilin dışında kapsam yok
}

/** En yakın bina (merkezler arası), süzgece uyan; enUzak dışındaysa null. */
function enYakin(w: World, from: Nokta, uygun: (b: Building) => boolean): Nokta | null {
  let best = NEDEN_AYAR.enUzak, sec: Nokta | null = null;
  for (const b of w.buildings.values()) {
    if (!uygun(b)) continue;
    const m = merkez(b), d = Math.hypot(m.x - from.x, m.z - from.z);
    if (d < best) { best = d; sec = m; }
  }
  return sec;
}

/** Karedeki binanın derdi görsel olarak anlatılabiliyorsa ok ve halka; yoksa null. */
export function nedenAt(w: World, i: number, j: number): NedenGorunum | null {
  const ih = ihtiyacAt(w, i, j);
  if (!ih || ih.tur !== 'ihtiyac') return null;
  const b = w.buildingAt(i, j);
  if (!b) return null;
  const bina = merkez(b);
  const ne = ih.ne;
  if ((KAPSAMLAR as string[]).includes(ne)) {
    const kind = ne as Kapsam;
    const kaynak = enYakin(w, bina, (x) => !!x.service && !!HIZMETLER[x.service].kapsam[kind] && w.serviceConnected(x));
    const r = yeterliYaricap(kind);
    return { bina, kaynak, halka: r > 0 ? { ...bina, r } : null, tur: 'uzak' };
  }
  if (ne === 'ucak') {
    const kaynak = enYakin(w, bina, (x) => x.service === 'havalimani');
    return kaynak ? { bina, kaynak, halka: null, tur: 'ucak' } : null;
  }
  if (ne === 'paketUzak' || ne === 'paketAz' || ne === 'paketDolu') {
    const depo = w.paketDepoOf(w.idx(b.i, b.j));
    const kaynak = depo ? merkez(depo) : enYakin(w, bina, (x) => x.service === 'kargo' && w.serviceConnected(x));
    // Kamyonet eklemek yetiyorsa iş depoda: yalnızca ok. Uzaksa ya da depo doluysa yeni deponun yeri: halka
    if (ne === 'paketAz') return kaynak ? { bina, kaynak, halka: null, tur: 'paket' } : null;
    return { bina, kaynak, halka: { ...bina, r: KARGO.yaricap }, tur: 'paket' };
  }
  return null;
}
