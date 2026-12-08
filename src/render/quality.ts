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
