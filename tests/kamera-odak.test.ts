import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { CameraRig } from '../src/render/camera';

/** Not 115: 📍 yerini göster, kamerayı tam olay yerine götürmeli. */
function hazirla(): CameraRig {
  const rig = new CameraRig();
  rig.setMapSize(128);
  rig.setAspect(2);
  // Oyuncu tekerlekle ekranın köşesine doğru uzaklaştırdı (imleç noktası kalır)
  rig.zoomBy(1.1, new THREE.Vector2(0.8, -0.6));
  for (let k = 0; k < 60; k++) rig.update(1 / 60);
  return rig;
}

describe('kamera odaklama', () => {
  it('tekerlek yakınlaştırmasından sonra 📍 tam yere gider', () => {
    const rig = hazirla();
    rig.odakla(20.5, 1, 90.5, 18);
    for (let k = 0; k < 120; k++) rig.update(1 / 60);
    expect(rig.viewH).toBeCloseTo(18, 1);
    expect(Math.hypot(rig.target.x - 20.5, rig.target.z - 90.5)).toBeLessThan(0.01);
  });

  it('eski yol (yalnızca hedef + yakınlık) kayıyordu', () => {
    const rig = hazirla();
    rig.target.set(20.5, 1, 90.5);
    rig.viewHTarget = 18;
    for (let k = 0; k < 120; k++) rig.update(1 / 60);
    expect(Math.hypot(rig.target.x - 20.5, rig.target.z - 90.5)).toBeGreaterThan(2);
  });
});
