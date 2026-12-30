import * as THREE from 'three';

/**
 * Binaların üstünde süzülen simgeler (eksik hizmet, ileride 💧⚡🔥).
 * Tek InstancedMesh + emoji dokusu (atlas): yüzlerce simge tek çizimde. Simgeler hep kameraya döner.
 */
/**
 * size: büyüklük çarpanı (ör. danışmanın 📍 işareti 2, nabız gibi atar).
 * ilerle: 0..1, simgenin çevresinde yeşil halka dolar (iş sürüyor); nabız atmaz. Gölgelendiricide çizilir, ek çizim yok.
 * soluk: nabız atmaz, donuk renkli (Not 59: boş bölgenin neden simgesi, dikkat çalmasın).
 */
export interface IconSpot { x: number; y: number; z: number; icon: string; size?: number; soluk?: boolean; ilerle?: () => number }

const CELL = 96;

/** Rengi soluk simgeler beyaz balonda kaybolur: balonu renkli (stetoskop, SORULAR 253). */
const ZEMIN: Record<string, string> = { '🩺': '#f0776b' };

export class IconView {
  readonly group = new THREE.Group();
  private mesh: THREE.InstancedMesh;
  private uv: THREE.InstancedBufferAttribute;
  private halka: THREE.InstancedBufferAttribute;
  private index = new Map<string, number>();
  private spots: IconSpot[] = [];
  private m = new THREE.Matrix4();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private texture: THREE.CanvasTexture;

  constructor(icons: string[], capacity = 400) {
    const cols = 4, rows = Math.ceil(icons.length / cols);
    const canvas = document.createElement('canvas');
    canvas.width = cols * CELL; canvas.height = rows * CELL;
    const ctx = canvas.getContext('2d')!;
    const ciz = () => icons.forEach((ic, k) => {
      const x = (k % cols) * CELL + CELL / 2, y = Math.floor(k / cols) * CELL + CELL / 2;
      // Beyaz yuvarlak zemin: simge her renkte zeminde okunsun
      ctx.fillStyle = ZEMIN[ic] ?? 'rgba(255,255,255,0.92)';
      ctx.clearRect(x - CELL / 2, y - CELL / 2, CELL, CELL);
      ctx.beginPath(); ctx.arc(x, y, CELL * 0.46, 0, Math.PI * 2); ctx.fill();
      ctx.font = `${CELL * 0.58}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Simge Yedek",sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ic, x, y + CELL * 0.04);
      this.index.set(ic, k);
    });
    ciz();
    this.texture = new THREE.CanvasTexture(canvas);
    // Yedek simge yazı tipi sonradan gelir: gelince atlas yeniden çizilir (SORULAR 165)
    document.fonts?.load('48px "Simge Yedek"', '🪨').then(() => { ciz(); this.texture.needsUpdate = true; }).catch(() => { /* yazı tipi inmedi: cihazınkiyle kalır */ });
    this.texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, depthWrite: false, alphaTest: 0.05 });
    const scale = new THREE.Vector2(1 / cols, 1 / rows);
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 iconUv;\nattribute float halka;\nvarying float vHalka;\nvarying vec2 vKose;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = vMapUv * vec2(${scale.x.toFixed(5)}, ${scale.y.toFixed(5)}) + iconUv;\nvHalka = halka; vKose = uv - 0.5;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vHalka;\nvarying vec2 vKose;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          if (vHalka >= 0.0) {
            float uzak = length(vKose), aci = atan(vKose.x, vKose.y) / 6.2831853; // tepeden saat yönünde
            if (uzak < 0.36) diffuseColor.rgb *= vec3(0.66, 1.0, 0.68);
            else if (uzak < 0.46) diffuseColor.rgb = (aci < 0.0 ? aci + 1.0 : aci) < vHalka ? vec3(0.0, 0.33, 0.06) : vec3(0.7);
          }`);
    };
    const geo = new THREE.PlaneGeometry(0.62, 0.62);
    this.uv = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 2), 2);
    geo.setAttribute('iconUv', this.uv);
    this.halka = new THREE.InstancedBufferAttribute(new Float32Array(capacity).fill(-1), 1);
    geo.setAttribute('halka', this.halka);
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.count = 0;
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.group.add(this.mesh);
    this.cols = cols; this.rows = rows;
  }
  private cols: number;
  private rows: number;

  set(spots: IconSpot[]): void {
    this.spots = spots.slice(0, this.mesh.instanceMatrix.count);
    this.spots.forEach((sp, k) => {
      const n = this.index.get(sp.icon) ?? 0;
      // Doku koordinatı alttan başlar: satırı ters çevir
      this.uv.setXY(k, (n % this.cols) / this.cols, 1 - (Math.floor(n / this.cols) + 1) / this.rows);
    });
    this.uv.needsUpdate = true;
    this.spots.forEach((sp, k) => this.halka.setX(k, sp.ilerle ? sp.ilerle() : -1));
    this.halka.needsUpdate = true;
    const col = this.mesh.instanceColor!;
    this.spots.forEach((sp, k) => { const c = sp.soluk ? 0.72 : 1; col.setXYZ(k, c, c, c); });
    col.needsUpdate = true;
    this.mesh.count = this.spots.length;
  }

  /** Her karede: kameraya dön, hafifçe süzül. Kamera uzaklaştıkça simgeler büyür ki okunsun. */
  update(camera: THREE.Camera, time: number, zoom = 1): void {
    if (!this.spots.length) return;
    const q = camera.quaternion;
    const sc = Math.min(2.2, Math.max(0.8, zoom));
    // Uzakta simge büyür: alt yarısı çatıya girmesin diye o kadar yükselir
    const kalk = 0.31 * Math.max(0, sc - 1);
    this.spots.forEach((sp, k) => {
      if (sp.ilerle) { this.halka.setX(k, sp.ilerle()); this.halka.needsUpdate = true; }
      const z = sp.size ? sc * sp.size * (sp.soluk || sp.ilerle ? 1 : 1 + Math.sin(time * 6) * 0.12) : sc;
      this.s.set(z, z, z);
      this.p.set(sp.x, sp.y + kalk + Math.sin(time * 2 + k) * 0.06 + (sp.size ? (sp.size - 1) * 0.5 : 0), sp.z);
      this.mesh.setMatrixAt(k, this.m.compose(this.p, q, this.s));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.texture.dispose();
  }
}
