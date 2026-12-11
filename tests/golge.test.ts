import { describe, expect, it } from 'vitest';
import { shadowFocus } from '../src/render/stage';

describe('gölge odağı', () => {
  it('görülen bölgeyi her zaman kapsar', () => {
    for (const R of [5, 13, 27, 40]) for (const cx of [10, 31.7, 50.2]) {
      const f = shadowFocus(cx, 20.4, R * 1.3 + 4, 128);
      // merkezden kayma + görülen yarıçap gölge kamerasının içinde
      expect(Math.hypot(f.x - cx, f.z - 20.4) + R).toBeLessThanOrEqual(f.r);
    }
  });
  it('küçük kaydırmada ve küçük yakınlaşmada değişmez (her karede yeniden çizim yok)', () => {
    const a = shadowFocus(30, 30, 20, 128), b = shadowFocus(30.3, 29.8, 20.5, 128);
    expect(b).toEqual(a);
  });
  it('uzaktan bakınca tüm haritayı kapsar', () => {
    expect(shadowFocus(5, 5, 500, 64)).toEqual({ r: 64 * 0.78, x: 32, z: 32 });
  });
});
