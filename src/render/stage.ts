import * as THREE from 'three';
import type { Quality } from './quality';
import type { Daylight } from './daylight';

/** Güneşin geldiği yön (sabit: gölge haritası saatle yeniden çizilmez). */
const SUN_DIR = new THREE.Vector3(-0.6, 1.1, 0.35).normalize();
const UP = new THREE.Vector3(0, 1, 0);

/**
 * Gölge odağı: yarıçap 1.25'in kuvvetlerine yuvarlanır (yakınlaşırken her karede değil, basamakta
 * yeniden çizilir), merkez r/4 adımlarla ilerler; tüm haritayı aşarsa haritanın ortası.
 */
export function shadowFocus(cx: number, cz: number, radius: number, size: number): { r: number; x: number; z: number } {
  const rMax = size * 0.78;
  const r = Math.min(rMax, Math.max(12, Math.pow(1.25, Math.ceil(Math.log(Math.max(1, radius)) / Math.log(1.25)))));
  if (r >= rMax) return { r, x: size / 2, z: size / 2 };
  const step = r / 4;
  return { r, x: Math.round(cx / step) * step, z: Math.round(cz / step) * step };
}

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

  private mapSize = 64;
  /** Güneşi haritanın üzerine konumla; gölge kamerası başta tüm haritayı kapsar. */
  fitSunToMap(size: number): void {
    this.mapSize = size;
    this.focusShadow(size / 2, size / 2, size * 0.78);
  }

  /**
   * Gölge kamerasını görülen bölgeye odakla (Not: gölgeler yakında tırtıklı ve titrek görünüyordu).
   * Yarıçap basamaklıdır, merkez gölge dokusunun piksel ızgarasına oturtulur: kamera kayarken
   * durağan gölgeler kıpırdamaz. Dönen anahtar değişince gölge haritası yeniden çizilmeli.
   */
  focusShadow(cx: number, cz: number, radius: number): string {
    const size = this.mapSize;
    const { r, x, z } = shadowFocus(cx, cz, radius, size);
    const dir = SUN_DIR, d = size * 1.5;
    // Işık uzayının sağ/yukarı eksenlerinde dokunun piksel boyuna yuvarla
    const texel = (2 * r) / this.sun.shadow.mapSize.x;
    const c = new THREE.Vector3(x, 0, z);
    const ax = new THREE.Vector3().crossVectors(UP, dir).normalize();
    const ay = new THREE.Vector3().crossVectors(dir, ax).normalize();
    const px = c.dot(ax), py = c.dot(ay);
    c.addScaledVector(ax, Math.round(px / texel) * texel - px).addScaledVector(ay, Math.round(py / texel) * texel - py);
    this.sun.target.position.copy(c);
    this.sun.position.copy(c).addScaledVector(dir, d);
    this.sun.target.updateMatrixWorld();
    this.sun.updateMatrixWorld();
    const cam = this.sun.shadow.camera;
    cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r;
    cam.near = 1; cam.far = d + size * 1.5;
    cam.updateProjectionMatrix();
    // Ön yüz sapması doku boyuyla ölçeklenir: büyük dokuda gölge lekesi (acne) olmasın
    this.sun.shadow.normalBias = Math.max(0.03, texel * 0.6);
    return `${r.toFixed(2)}.${x.toFixed(2)}.${z.toFixed(2)}`;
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
