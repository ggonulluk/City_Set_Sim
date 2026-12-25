import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { UYDU_GECIS, UYDU_RENK } from '../data/uzay';
import type { World } from '../sim/world';

/** Uydunun gökteki yeri: binaların ortasından geçen bir çizgi, yönü geceden geceye değişir. o: geçişin payı (0..1). Saf. */
export function uyduYeri(orta: { x: number; z: number }, gun: number, o: number): { x: number; y: number; z: number; yon: number } {
  const yon = 0.35 + (gun % 5) * 0.62, r = (o - 0.5) * 2 * UYDU_GECIS.uzak;
  return { x: orta.x + Math.cos(yon) * r, y: UYDU_GECIS.yukseklik, z: orta.z + Math.sin(yon) * r, yon };
}

function uyduModel(renk: string): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.34, 0.36, 0.34, 0, -0.18, 0, renk).box(1.7, 0.03, 0.05, 0, -0.015, 0, '#e8eef2');
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.box(0.21, 0.03, 0.4, s * (0.36 + k * 0.23), 0.005, 0, k % 2 ? '#7cc0f2' : '#5aa7e8');
  g.add(new THREE.SphereGeometry(0.16, 14, 6, 0, Math.PI * 2, 0, 1.2).translate(0, 0.14, 0), '#ffffff');
  g.add(new THREE.SphereGeometry(0.06, 8, 6).translate(0, 0.4, 0), '#ffe27a');
  return g.build();
}

/** SORULAR 207, 3. adım: gece şehrin üstünden geçen uydu. Tek çizim çağrısı; geçmediği sürede hiçbir şey çizilmez. */
export class UyduView {
  readonly group = new THREE.Group();
  /** Gökteyken yeri (dokunma için). */
  yerler: { x: number; y: number; z: number }[] = [];
  private mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;
  private orta = { x: 0, z: 0 };
  private gun = -1;
  constructor(private world: World) { this.group.userData.noAO = true; this.group.visible = false; }

  /** kapali: gökyüzünü örten yağış. saat: akan saat (0-24). */
  update(saat: number, time: number, viewH: number, kapali: boolean): void {
    const w = this.world, o = (saat - UYDU_GECIS.bas) / UYDU_GECIS.sure;
    const var_ = w.uzay.gokte && o > 0 && o < 1 && !kapali;
    this.group.visible = var_;
    if (!var_) { this.yerler.length = 0; return; }
    if (this.gun !== w.day) {
      this.gun = w.day;
      let x = 0, z = 0;
      for (const b of w.buildings.values()) { x += b.i; z += b.j; }
      const n = w.buildings.size;
      this.orta = n ? { x: x / n, z: z / n } : { x: w.size / 2, z: w.size / 2 };
    }
    if (!this.mesh) {
      this.mesh = new THREE.Mesh(uyduModel(UYDU_RENK[w.uzay.renk].renk), new THREE.MeshBasicMaterial({ vertexColors: true }));
      this.mesh.frustumCulled = false;
      this.group.add(this.mesh);
    }
    const p = uyduYeri(this.orta, w.day, o);
    this.mesh.position.set(p.x, p.y, p.z);
    this.mesh.rotation.set(0.35, -p.yon + 0.6, 0.12 * Math.sin(time * 0.5));
    this.mesh.scale.setScalar(Math.min(2.6, Math.max(1, viewH / 18)) * Math.min(1, o * 12, (1 - o) * 12));
    this.yerler[0] = p;
  }
  dispose(): void { if (this.mesh) { this.mesh.geometry.dispose(); this.mesh.material.dispose(); } }
}
