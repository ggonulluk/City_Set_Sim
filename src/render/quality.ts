/** Cihaza göre grafik kalitesi. Tablette daha düşük çözünürlük ve gölge. */
export interface Quality {
  isTouch: boolean;
  pixelRatio: number;
  shadowMapSize: number;
}

export function detectQuality(): Quality {
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const dpr = window.devicePixelRatio || 1;
  return {
    isTouch,
    pixelRatio: Math.min(dpr, isTouch ? 1.5 : 2),
    shadowMapSize: isTouch ? 1024 : 2048,
  };
}

/** Oyuncunun grafik seçimi (ayarlar, cihazda kalır). 'oto': cihaza göre başlar, takılırsa iner. */
export type Grafik = 'oto' | 'dusuk' | 'orta' | 'yuksek';
export const GRAFIK_SECIM: Grafik[] = ['oto', 'dusuk', 'orta', 'yuksek'];
export const GRAFIK_DUZEY: Record<Exclude<Grafik, 'oto'>, number> = { dusuk: 0, orta: 1, yuksek: 2 };

/**
 * Görüntü katmanlarının okuduğu güncel ayrıntı ayarları (yalnızca görüntü; oyunun kendisi her düzeyde aynı).
 * walk: yürüme animasyonu; crowd: çizilen yaya oranı.
 */
export const gfx = { level: 2, walk: true, crowd: 1 };

/** Düzeyin görüntü ayarları: 0 düşük, 1 orta, 2 yüksek. */
export function gfxFor(level: number, q: Quality): { pixelRatio: number; shadows: boolean; shadowMapSize: number; walk: boolean; crowd: number } {
  return {
    pixelRatio: level >= 2 ? q.pixelRatio : level === 1 ? Math.min(q.pixelRatio, 1.5) : 1,
    shadows: level >= 1,
    shadowMapSize: level >= 2 ? q.shadowMapSize : 1024,
    walk: level >= 1,
    crowd: level >= 1 ? 1 : 0.5,
  };
}

/** Otomatik seçimde başlangıç düzeyi: dokunmatik cihazda orta, bilgisayarda yüksek. */
export function startLevel(q: Quality): number {
  return q.isTouch ? 1 : 2;
}

/**
 * Otomatik kalite: kare hızı uzun süre düşük kalırsa kaliteyi bir basamak indirir.
 * 2 = yüksek, 1 = orta, 0 = düşük (bkz. `gfxFor`). Oyuncu düzeyi elle seçtiyse (`locked`) inmez.
 * Yalnızca aşağı iner: bir gidip bir gelen titreme olmasın.
 */
export class AutoQuality {
  level = 2;
  private time = 0;
  private frames = 0;
  private warmup = 4;

  constructor(private apply: (level: number) => void, private minFps = 28, public locked = false) {}

  /** Her karede çağrılır. Kaliteyi düşürdüyse true döner. */
  frame(dt: number): boolean {
    if (this.locked || this.level === 0) return false;
    if (this.warmup > 0) { this.warmup -= dt; return false; } // açılıştaki yükleme takılmalarını sayma
    this.time += dt;
    this.frames++;
    if (this.time < 3) return false;
    const fps = this.frames / this.time;
    this.time = 0;
    this.frames = 0;
    if (fps >= this.minFps) return false;
    this.level--;
    this.apply(this.level);
    this.warmup = 2;
    return true;
  }

  /** Sekme arka plandan dönünce ya da harita değişince ölçümü yeniden başlat. */
  reset(): void {
    this.time = 0; this.frames = 0; this.warmup = 3;
  }
}
