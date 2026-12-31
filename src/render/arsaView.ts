import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import { ARSA_YAPI } from '../data/arsa';
import type { World } from '../sim/world';
import { SurfaceQuads } from './geo';

const SATILDI = new THREE.Color('#5d6b78'), SECILI = new THREE.Color('#2a78d6');
/** Satılmış arsaların kesik sınır çizgisi ve seçilen yer (SORULAR 315). Yalnızca arsalar, seçim ya da arazi değişince yeniden kurulur. */
export class ArsaView {
  readonly group = new THREE.Group();
  private dolgu: THREE.Mesh;
  private cizgi: THREE.Mesh;
  private seen = '';
  constructor(private readonly world: World) {
    const mat = (opacity: number) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
    this.dolgu = new THREE.Mesh(new THREE.BufferGeometry(), mat(0.28));
    this.cizgi = new THREE.Mesh(new THREE.BufferGeometry(), mat(0.95));
    this.dolgu.renderOrder = this.cizgi.renderOrder = 3;
    this.group.add(this.dolgu, this.cizgi);
    this.group.visible = false;
  }
  /** `hepsi`: kurma aracı elde, satılmış arsaların sınırı görünür. */
  update(hepsi: boolean, secili: { i: number; j: number; n: number } | null): void {
    const w = this.world, L = hepsi || !ARSA_YAPI.acik ? w.arsalar : [];
    this.group.visible = L.length > 0 || !!secili;
    if (!this.group.visible) return;
    const key = `${L.map((a) => `${a.no}${a.kuruldu ? 'k' : ''}`)}|${secili ? `${secili.i},${secili.j},${secili.n}` : ''}|${w.version.terrain}`;
    if (key === this.seen) return;
    this.seen = key;
    const h = (x: number, z: number) => deckHeightAt(w.terrain, x, z), d = new SurfaceQuads(h), c = new SurfaceQuads(h);
    const ciz = (a: { i: number; j: number; n: number }, renk: THREE.Color, dolu: boolean) => {
      const { i, j, n } = a, K = 0.07;
      if (dolu) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d.quad(i + x, j + y, i + x + 1, j + y + 1, 0.05, renk);
      for (let t = 0; t < n * 2; t++) { // kare başına iki kısa çizgi
        const s = t / 2 + 0.08, e = s + 0.34;
        c.quad(i + s, j, i + e, j + K, 0.06, renk); c.quad(i + s, j + n - K, i + e, j + n, 0.06, renk);
        c.quad(i, j + s, i + K, j + e, 0.06, renk); c.quad(i + n - K, j + s, i + n, j + e, 0.06, renk);
      }
    };
    for (const a of L) ciz(a, SATILDI, !a.kuruldu);
    if (secili) ciz(secili, SECILI, true);
    this.dolgu.geometry.dispose(); this.dolgu.geometry = d.toGeometry();
    this.cizgi.geometry.dispose(); this.cizgi.geometry = c.toGeometry();
  }
  dispose(): void {
    for (const m of [this.dolgu, this.cizgi]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  }
}
