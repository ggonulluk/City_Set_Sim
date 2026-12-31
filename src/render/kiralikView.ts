import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { Building, World } from '../sim/world';

const DIR_X = [0, 1, 0, -1], DIR_Z = [1, 0, -1, 0];

const EN = 0.5, BOY = 0.24;

export interface LevhaAyar {
  yazi: string; renk: string;
  /** Kapının hangi yanında (1 ya da -1): iki tür levha üst üste binmesin. */
  yan: 1 | -1;
  enCok: number; uzak: number;
  /** Değişince yerler yeniden hesaplanır; null = levha yok. */
  anahtar(w: World): string | null;
  liste(w: World): Pick<Building, 'i' | 'j' | 'facing'>[];
}

/** SORULAR 255: iş yerlerinin önünde levha (durgun dönemde "KİRALIK", teşvikte "YENİ"). İki çizim çağrısı; başka zaman sıfır. */
export class LevhaView {
  readonly group = new THREE.Group();
  private levha: THREE.InstancedMesh;
  private direk: THREE.InstancedMesh;
  private doku: THREE.CanvasTexture;
  private surum = '';

  constructor(private world: World, private ayar: LevhaAyar) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff7df'; x.fillRect(0, 0, 256, 128);
    x.strokeStyle = ayar.renk; x.lineWidth = 12; x.strokeRect(6, 6, 244, 116);
    x.fillStyle = ayar.renk; x.font = '800 50px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(ayar.yazi, 128, 69, 216);
    this.doku = new THREE.CanvasTexture(c);
    this.doku.colorSpace = THREE.SRGBColorSpace; this.doku.anisotropy = 4;
    const yazi = new THREE.MeshStandardMaterial({ map: this.doku, roughness: 0.8 }), yan = new THREE.MeshStandardMaterial({ color: '#8a5a3c', roughness: 0.9 });
    this.levha = new THREE.InstancedMesh(new THREE.BoxGeometry(EN, BOY, 0.02).translate(0, 0.5, 0), [yan, yan, yan, yan, yazi, yazi], ayar.enCok);
    this.direk = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.4, 0.035).translate(0, 0.2, 0), yan, ayar.enCok);
    for (const m of [this.levha, this.direk]) { m.count = 0; m.visible = false; m.frustumCulled = false; m.castShadow = true; this.group.add(m); }
  }

  get sayi(): number { return this.levha.visible ? this.levha.count : 0; }

  update(viewH: number, acik: boolean): void {
    const w = this.world, A = this.ayar, n = A.anahtar(w), gor = acik && n !== null && viewH < A.uzak;
    this.levha.visible = this.direk.visible = gor && (this.levha.count > 0 || !this.surum);
    if (!gor) { if (n === null) { this.surum = ''; this.levha.count = this.direk.count = 0; } return; }
    const v = w.version, a = `${v.buildings}|${v.terrain}|${n}`;
    if (a === this.surum) return;
    this.surum = a;
    const o = new THREE.Object3D(), l = A.liste(w), s = 0.26 * A.yan;
    l.forEach((b, k) => {
      const dx = DIR_X[b.facing], dz = DIR_Z[b.facing], x = b.i + 0.5 + dx * 0.47 + dz * s, z = b.j + 0.5 + dz * 0.47 - dx * s;
      o.position.set(x, deckHeightAt(w.terrain, x, z) + 0.02, z);
      o.rotation.y = Math.atan2(dx, dz); o.updateMatrix();
      this.levha.setMatrixAt(k, o.matrix); this.direk.setMatrixAt(k, o.matrix);
    });
    for (const m of [this.levha, this.direk]) { m.count = l.length; m.instanceMatrix.needsUpdate = true; m.visible = l.length > 0; }
  }

  dispose(): void {
    for (const m of [this.levha, this.direk]) { m.geometry.dispose(); for (const x of [m.material].flat()) x.dispose(); m.dispose(); }
    this.doku.dispose();
  }
}
