import * as THREE from 'three';
import { MAHYA, MAHYA_CAMI } from '../data/mahya';
import { mahyaAt, mahyaCamileri, mahyaNoktalari } from '../sim/mahya';
import { cornerHeight } from '../sim/terrain';
import type { World } from '../sim/world';

const DIR_X = [0, 1, 0, -1], DIR_Z = [1, 0, -1, 0];

/**
 * SORULAR 251, 3. adım: Ramazan gecelerinde minareler arasında ışıklı yazı. Bütün camiler tek çizim çağrısı,
 * mahya yokken sıfır. Yazı kameranın baktığı yüze göre kurulur: arkadan bakınca ters okunmaz.
 */
export class MahyaView {
  readonly group = new THREE.Group();
  private mesh: THREE.InstancedMesh | null = null;
  private geo = new THREE.IcosahedronGeometry(MAHYA.lamba, 0);
  private mat = new THREE.MeshBasicMaterial({ toneMapped: false });
  private renk = new THREE.Color();
  private anahtar = '';

  constructor(private world: World) { this.group.userData.noAO = true; }

  /** Yanan lamba sayısı (deneme ve test için). */
  get sayi(): number { return this.mesh?.visible ? this.mesh.count : 0; }

  /** yaw: kameranın dönüşü (kamera hedefin +sin, +cos yanında durur). goster: kapsam ve içini göster görünümünde gizli. */
  update(yaw: number, goster: boolean): void {
    const w = this.world, an = goster && w.map === 'istanbul' ? mahyaAt(w.ay, w.hour, w.year) : null;
    if (!an) { if (this.mesh) this.mesh.visible = false; return; }
    const v = w.version, sira = Math.floor(w.hour), on = (f: number) => DIR_X[f] * Math.sin(yaw) + DIR_Z[f] * Math.cos(yaw) >= -1e-3;
    const a = `${v.buildings}.${v.terrain}.${v.roads}.${w.events.karanlik.length}.${sira}.${an.elveda}.${on(0)}.${on(1)}.${on(2)}.${on(3)}`;
    if (a !== this.anahtar) { this.anahtar = a; this.kur(an, sira, on); }
    if (!this.mesh) return;
    this.mesh.visible = true;
    this.mat.color.copy(this.renk.set(w.cag === '1900' ? MAHYA.renk.eski : MAHYA.renk.gunumuz)).multiplyScalar(an.guc);
  }

  private kur(an: { elveda: boolean; resim: boolean }, sira: number, on: (f: number) => boolean): void {
    this.sil();
    const w = this.world, yer: [THREE.Matrix4, number, number, number, number][] = [];
    mahyaCamileri(w).forEach((b, n) => {
      const c = MAHYA_CAMI[b.service!]!, { en, nokta } = mahyaNoktalari(an, sira + n); // camiler ayrı yazı gösterir
      let h = -Infinity;
      for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) h = Math.max(h, cornerHeight(w.terrain, b.i + i, b.j + j));
      const m = new THREE.Matrix4().makeRotationY(Math.atan2(DIR_X[b.facing], DIR_Z[b.facing])).setPosition(b.i + 1, h, b.j + 1);
      const yan = on(b.facing) ? 1 : -1, ara = Math.min(MAHYA.aralik, (c.x * 2 * 0.86) / 35), harf = an.resim ? MAHYA.resimAralik : ara;
      for (const [x, y] of nokta) yer.push([m, yan * (x - (en - 1) / 2) * harf, c.y - MAHYA.sark - (y + 1.5) * harf, c.z, harf / ara]);
      const adim = Math.round((c.x * 2) / ara);
      for (let k = 0; k <= adim; k++) { const u = k / adim; yer.push([m, (u * 2 - 1) * c.x, c.y - 4 * u * (1 - u) * MAHYA.sark, c.z, MAHYA.ip]); }
    });
    if (!yer.length) return;
    const mesh = (this.mesh = new THREE.InstancedMesh(this.geo, this.mat, yer.length));
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), o = new THREE.Matrix4();
    yer.forEach(([m, x, y, z, b], k) => mesh.setMatrixAt(k, o.compose(p.set(x, y, z).applyMatrix4(m), q, s.setScalar(b))));
    mesh.computeBoundingSphere();
    this.group.add(mesh);
  }

  private sil(): void {
    if (!this.mesh) return;
    this.group.remove(this.mesh); this.mesh.dispose(); this.mesh = null;
  }
  dispose(): void { this.sil(); this.geo.dispose(); this.mat.dispose(); }
}
