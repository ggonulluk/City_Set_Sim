import * as THREE from 'three';
import type { Quality } from './quality';
import type { Daylight } from './daylight';

/** Çizici, sahne ve ışıklar. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly sun: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;

  constructor(container: HTMLElement, q: Quality) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(q.pixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Gölgeler her karede değil, yalnızca şehir değişince çizilir (main.ts). Hareketli araçlar gölge vermez.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    this.hemi = new THREE.HemisphereLight('#e4f3ff', '#6b5a43', 1.4);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff1d6', 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);
  }

  /** Güneşi haritanın üzerine konumla; gölge kamerası tüm haritayı kapsar. */
  fitSunToMap(size: number): void {
    const c = size / 2;
    this.sun.target.position.set(c, 0, c);
    this.sun.position.set(c - size * 0.6, size * 1.1, c + size * 0.35);
    const cam = this.sun.shadow.camera;
    const r = size * 0.78;
    cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r;
    cam.near = 1; cam.far = size * 3;
    cam.updateProjectionMatrix();
  }

  /** Günün saatine göre ışıklar. Güneşin yönü değişmez (gölge haritası yeniden çizilmesin). */
  applyDaylight(d: Daylight): void {
    this.sun.intensity = d.sun;
    this.sun.color.copy(d.sunColor);
    this.hemi.intensity = d.hemi;
    this.hemi.color.copy(d.hemiSky);
    this.hemi.groundColor.copy(d.hemiGround);
  }

  /** Çizim tamponunun boyutu. Tuvalin ekrandaki boyutu CSS'te (%100): satır içi piksel yazılmaz, yoksa eski boyutta kalabilir. */
  resize(w: number, h: number): void {
    this.renderer.setSize(w, h, false);
  }
}
