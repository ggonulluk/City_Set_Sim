import { generateTerrain, type Terrain } from './terrain';

/** Saniyedeki simülasyon adımı (tik). Görüntüden bağımsızdır. */
export const TICKS_PER_SECOND = 10;

/**
 * Şehrin tüm durumu. İleride yollar, binalar, nüfus, bütçe buraya eklenecek.
 * Grafik bilmez; görüntü katmanı yalnızca okur.
 */
export class World {
  readonly terrain: Terrain;
  tick = 0;

  constructor(readonly seed: number, size = 64) {
    this.terrain = generateTerrain(seed, size);
  }

  /** Bir simülasyon adımı. Aşama 1'de yalnızca sayaç; sistemler sonraki adımlarda gelecek. */
  step(): void {
    this.tick++;
  }
}
