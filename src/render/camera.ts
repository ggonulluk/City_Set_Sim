import * as THREE from 'three';
import { clamp, lerp, smoothstep } from '../sim/math';

const ISO_YAW = Math.PI / 4;
/** Döndürme düğmesinin adımı (45°): ara açılar da görülebilsin. */
const STEP = Math.PI / 4;
/** Q/E basılı tutulunca dönüş hızı (radyan/sn). */
const KEY_SPIN = 1.6;
const PITCH_FAR = THREE.MathUtils.degToRad(40);
const PITCH_NEAR = THREE.MathUtils.degToRad(27);
const DISTANCE = 200;

/**
 * İzometrik kamera: ortografik (uzaktaki nesneler küçülmez), her açıya serbestçe döner (düğmeler 45° adımla),
 * yakınlaştıkça hafifçe yatarak daha sinematik bir açıya geçer.
 */
export class CameraRig {
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 600);
  readonly target = new THREE.Vector3();
  /** Oyuncu kamerayı kaydırdıkça artar (takip modu bırakmak için). */
  panSay = 0;
  /** Tam tepeden bakış (yalnızca uydu fotoğrafı). */
  tepe = false;
  /** Sabit eğim (radyan); yalnızca canlı kamera (SORULAR 219). */
  egim: number | null = null;
  yaw = ISO_YAW;
  yawTarget = ISO_YAW;
  /** Görünen alanın yüksekliği (dünya birimi). Küçük = yakın. */
  viewH = 40;
  viewHTarget = 40;
  minViewH = 7;
  maxViewH = 80;
  private aspect = 1;
  private size = 64;
  private zoomAnchor: THREE.Vector2 | null = null;
  private plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1);
  private raycaster = new THREE.Raycaster();
  private tmp = new THREE.Vector3();

  setMapSize(size: number): void {
    this.size = size;
    this.maxViewH = size * 1.25;
    this.target.set(size / 2, 1, size / 2);
    this.viewH = this.viewHTarget = size * 0.95;
    this.yaw = this.yawTarget = ISO_YAW;
    this.apply();
  }

  setAspect(aspect: number): void {
    this.aspect = aspect;
    this.apply();
  }

  get pitch(): number {
    if (this.tepe) return 1.55;
    if (this.egim !== null) return this.egim;
    return lerp(PITCH_NEAR, PITCH_FAR, smoothstep(this.minViewH, this.maxViewH * 0.6, this.viewH));
  }

  /** Ekranda görülen zeminin merkeze en uzak noktasına yaklaşık uzaklık (gölge odağı için). */
  groundRadius(): number {
    const h = this.viewH / 2;
    return Math.hypot(h * this.aspect, h / Math.max(0.3, Math.sin(this.pitch)));
  }

  /** Kamerayı mevcut duruma göre konumlandır. */
  apply(): void {
    const p = this.pitch;
    const c = this.camera;
    this.target.x = clamp(this.target.x, 0, this.size);
    this.target.z = clamp(this.target.z, 0, this.size);
    c.position.set(
      this.target.x + Math.cos(p) * Math.sin(this.yaw) * DISTANCE,
      this.target.y + Math.sin(p) * DISTANCE,
      this.target.z + Math.cos(p) * Math.cos(this.yaw) * DISTANCE,
    );
    c.lookAt(this.target);
    const h = this.viewH / 2;
    c.top = h;
    c.bottom = -h;
    c.left = -h * this.aspect;
    c.right = h * this.aspect;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }

  /** Ekran noktasının (NDC, -1..1) altındaki zemin noktası. */
  groundAt(ndc: THREE.Vector2, out: THREE.Vector3): THREE.Vector3 | null {
    this.raycaster.setFromCamera(ndc, this.camera);
    return this.raycaster.ray.intersectPlane(this.plane, out);
  }

  /** Ekrandaki iki nokta arasında "tutup sürükleme": zemindeki nokta parmağın altında kalır. */
  dragGround(from: THREE.Vector2, to: THREE.Vector2): void {
    const a = this.groundAt(from, new THREE.Vector3());
    const b = this.groundAt(to, this.tmp);
    if (a && b) {
      this.target.add(a.sub(b));
      this.panSay++;
      this.apply();
    }
  }

  /** Yumuşak yakınlaştırma; anchor verilirse o nokta yerinde kalır (imlece doğru yakınlaşma). */
  zoomBy(factor: number, anchor: THREE.Vector2 | null = null): void {
    this.viewHTarget = clamp(this.viewHTarget * factor, this.minViewH, this.maxViewH);
    this.zoomAnchor = anchor ? anchor.clone() : null;
  }

  /** En çok bu kadar yakına gel (yumuşak). İmleç noktası bırakılır: kamera ekranın ortasına yakınlaşır. */
  yakinlas(h: number): void {
    this.viewHTarget = Math.min(this.viewHTarget, clamp(h, this.minViewH, this.maxViewH));
    this.zoomAnchor = null;
  }

  /**
   * Bir yeri göster (📍): hedef oraya taşınır, gerekirse yakınlaşılır.
   * Eski tekerlek yakınlaştırmasının imleç noktası silinir; yoksa yakınlaşırken kamera o noktaya geri kayardı (Not 115).
   */
  odakla(x: number, y: number, z: number, h: number): void {
    this.target.set(x, y, z);
    this.yakinlas(h);
    this.apply();
  }

  /** Anında yakınlaştırma (iki parmak). */
  setViewH(v: number): void {
    this.viewH = this.viewHTarget = clamp(v, this.minViewH, this.maxViewH);
  }

  /** Düğmeyle 45° döndür (bulunduğu açıdan; eksene oturtmaz). */
  rotateStep(dir: 1 | -1): void {
    this.yawTarget += dir * STEP;
  }

  /** Basılı tuşla sürekli döndür. */
  spin(dir: number, dt: number): void {
    this.yaw += dir * KEY_SPIN * dt;
    this.yawTarget = this.yaw;
    this.apply();
  }

  /** Zemin üzerinde kameraya göre ileri/sağ yönde kaydır. */
  pan(right: number, forward: number): void {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    this.target.x += c * right - s * forward;
    this.target.z += -s * right - c * forward;
    this.panSay++;
    this.apply();
  }

  update(dt: number): void {
    const k = 1 - Math.exp(-dt * 10);
    let changed = false;
    if (Math.abs(this.yawTarget - this.yaw) > 1e-4) {
      this.yaw = lerp(this.yaw, this.yawTarget, k);
      changed = true;
    }
    if (Math.abs(this.viewHTarget - this.viewH) > 1e-3) {
      const anchor = this.zoomAnchor;
      const before = anchor && this.groundAt(anchor, new THREE.Vector3());
      this.viewH = lerp(this.viewH, this.viewHTarget, k);
      this.apply();
      const after = anchor && this.groundAt(anchor, this.tmp);
      if (before && after) this.target.add(before.sub(after));
      changed = true;
    }
    if (changed) this.apply();
  }
}
