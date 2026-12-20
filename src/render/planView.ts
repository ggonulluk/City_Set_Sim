import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { SurfaceQuads } from './geo';
import { PLAN } from '../data/plan';

/**
 * Bölge planı görünümü (Not 112): yarı saydam renk ve bölge sınırında kenar şeridi.
 * Yalnızca açıkken (Planla aracı) ve plan ya da arazi değişince yeniden kurulur.
 */
export class PlanView {
  readonly group = new THREE.Group();
  private dolgu: THREE.Mesh;
  private kenar: THREE.Mesh;
  private seen = '';
  /** 📍 ile gidilen bölge parlar (Not 112, 2. adım): ayrı ağ, saydamlığı nabız gibi. */
  private parlak: THREE.Mesh;
  private parlakNo = 0;
  private parlakSeen = '';
  private parlakBitis = 0;

  constructor(private readonly world: World) {
    const mat = (opacity: number) =>
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
    this.dolgu = new THREE.Mesh(new THREE.BufferGeometry(), mat(PLAN.saydam));
    this.kenar = new THREE.Mesh(new THREE.BufferGeometry(), mat(0.95));
    this.dolgu.renderOrder = this.kenar.renderOrder = 3;
    this.parlak = new THREE.Mesh(new THREE.BufferGeometry(), mat(0.5));
    this.parlak.renderOrder = 4;
    this.parlak.visible = false;
    this.group.add(this.dolgu, this.kenar, this.parlak);
    this.group.visible = false;
  }

  /** Bölgeyi `sure` saniye parlatır (0: söndür). */
  vurgula(no: number, sure: number, now: number): void {
    this.parlakNo = no;
    this.parlakBitis = now + sure;
    this.parlakSeen = '';
  }

  update(on: boolean, now = 0): void {
    this.group.visible = on;
    if (!on) return;
    this.parlakKare(now);
    const w = this.world, p = w.plan, N = w.size;
    const key = `${p.surum}.${w.version.terrain}`;
    if (key === this.seen) return;
    this.seen = key;
    const t = w.terrain;
    const d = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const e = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const renk = PLAN.renkler.map((r) => new THREE.Color(r));
    const K = PLAN.kenar, L = 0.1;
    for (let k = 0; k < p.kare.length; k++) {
      const no = p.kare[k];
      if (!no) continue;
      const b = p.bolge(no);
      if (!b) continue;
      const i = k % N, j = Math.floor(k / N), c = renk[b.renk];
      d.quad(i, j, i + 1, j + 1, L, c);
      const ayri = (di: number, dj: number) => {
        const a = i + di, bj = j + dj;
        return a < 0 || bj < 0 || a >= N || bj >= N || p.kare[bj * N + a] !== no;
      };
      if (ayri(0, -1)) e.quad(i, j, i + 1, j + K, L + 0.01, c);
      if (ayri(0, 1)) e.quad(i, j + 1 - K, i + 1, j + 1, L + 0.01, c);
      if (ayri(-1, 0)) e.quad(i, j, i + K, j + 1, L + 0.01, c);
      if (ayri(1, 0)) e.quad(i + 1 - K, j, i + 1, j + 1, L + 0.01, c);
    }
    this.dolgu.geometry.dispose();
    this.dolgu.geometry = d.toGeometry();
    this.kenar.geometry.dispose();
    this.kenar.geometry = e.toGeometry();
  }

  private parlakKare(now: number): void {
    const w = this.world, p = w.plan, no = this.parlakNo;
    const acik = no > 0 && now < this.parlakBitis && !!p.bolge(no);
    this.parlak.visible = acik;
    if (!acik) return;
    const key = `${no}.${p.surum}.${w.version.terrain}`;
    if (key !== this.parlakSeen) {
      this.parlakSeen = key;
      const t = w.terrain, N = w.size, q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
      const c = new THREE.Color('#ffffff');
      for (const k of p.kareleri(no)) { const i = k % N, j = Math.floor(k / N); q.quad(i, j, i + 1, j + 1, 0.12, c); }
      this.parlak.geometry.dispose();
      this.parlak.geometry = q.toGeometry();
    }
    (this.parlak.material as THREE.MeshBasicMaterial).opacity = 0.15 + 0.3 * (0.5 + 0.5 * Math.sin(now * 6));
  }

  dispose(): void {
    this.parlak.geometry.dispose();
    (this.parlak.material as THREE.Material).dispose();
    this.dolgu.geometry.dispose();
    this.kenar.geometry.dispose();
    (this.dolgu.material as THREE.Material).dispose();
    (this.kenar.material as THREE.Material).dispose();
  }
}
