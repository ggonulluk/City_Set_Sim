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

/**
 * Otomatik kalite: kare hızı uzun süre düşük kalırsa kaliteyi bir basamak indirir.
 * 2 = cihaza göre tam kalite, 1 = çözünürlük 1×, 0 = gölgeler de kapalı.
 * Yalnızca aşağı iner: bir gidip bir gelen titreme olmasın.
 */
export class AutoQuality {
  level = 2;
  private time = 0;
  private frames = 0;
  private warmup = 4;

  constructor(private apply: (level: number) => void, private minFps = 28, readonly locked = false) {}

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
