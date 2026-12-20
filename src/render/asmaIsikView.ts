import * as THREE from 'three';
import type { World } from '../sim/world';
import { ASMA_ISIK, asmaIsikRengi } from '../data/kopruler';
import { asmaIsiklari } from './kopru';
import { gfx } from './quality';

/**
 * Not 123: asma köprü askılarında minik ışıklar. Akşam ve gece yanar; sarı, kırmızı, mavi arasında
 * açıklık boyunca dalga gibi yavaşça değişir. Düşük grafikte sabit sarı (her karede renk yazılmaz).
 */
export class AsmaIsikView {
  readonly group = new THREE.Group();
  private mesh: THREE.InstancedMesh | null = null;
  private veri: number[] = [];
  private key = '';
  private geo = new THREE.IcosahedronGeometry(ASMA_ISIK.boy, 0);
  private mat = new THREE.MeshBasicMaterial({ toneMapped: false });
  private renk = ASMA_ISIK.renkler.map((c) => new THREE.Color(c));
  private sabit = new THREE.Color(ASMA_ISIK.sabit);
  private c = new THREE.Color();

  constructor(private world: World) {}

  private kur(): void {
    if (this.mesh) { this.group.remove(this.mesh); this.mesh.dispose(); this.mesh = null; }
    this.veri = asmaIsiklari(this.world);
    const n = this.veri.length / 5;
    if (!n) return;
    const mesh = new THREE.InstancedMesh(this.geo, this.mat, n);
    const m4 = new THREE.Matrix4();
    for (let k = 0; k < n; k++) {
      m4.makeTranslation(this.veri[k * 5], this.veri[k * 5 + 1], this.veri[k * 5 + 2]);
      mesh.setMatrixAt(k, m4);
      mesh.setColorAt(k, this.sabit);
    }
    mesh.computeBoundingSphere();
    this.mesh = mesh;
    this.group.add(mesh);
  }

  /** Işık sayısı (test ve deneme için). */
  get sayi(): number { return this.veri.length / 5; }

  update(night: number, time: number): void {
    const w = this.world, v = w.version;
    const key = `${v.roads}|${v.terrain}|${w.cag}`;
    if (key !== this.key) { this.key = key; this.kur(); this.renkli = -1; }
    const m = this.mesh;
    if (!m) return;
    m.visible = night > ASMA_ISIK.gece;
    if (!m.visible) return;
    const renkli = gfx.level >= 1 ? 1 : 0;
    if (!renkli) {
      if (this.renkli !== 0) { for (let k = 0; k < m.count; k++) m.setColorAt(k, this.sabit); m.instanceColor!.needsUpdate = true; }
      this.renkli = 0;
      return;
    }
    this.renkli = 1;
    for (let k = 0; k < m.count; k++) {
      const [a, b, f] = asmaIsikRengi(this.veri[k * 5 + 3], this.veri[k * 5 + 4], w.seed, time);
      m.setColorAt(k, this.c.copy(this.renk[a]).lerp(this.renk[b], f));
    }
    m.instanceColor!.needsUpdate = true;
  }
  private renkli = -1;

  dispose(): void {
    if (this.mesh) this.mesh.dispose();
    this.geo.dispose();
    this.mat.dispose();
  }
}
