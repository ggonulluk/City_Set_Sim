import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { Building, World } from '../sim/world';

/**
 * Olayların şehirdeki izi (SORULAR 164): trafik kazasında yol kenarında duran iki araba, dubalar ve uyarı üçgeni;
 * fabrikada gri duman, sızan borunun üstünde su birikintisi (SORULAR 94). Kimse zarar görmez: arabalar sağlam, dörtlüleri yanıp söner.
 */
export class OlayView {
  readonly group = new THREE.Group();
  private surum = '';
  private sinyal = new THREE.MeshBasicMaterial({ color: '#ffb02e' });
  private mat = {
    a: new THREE.MeshStandardMaterial({ color: '#3f86d6', roughness: 0.5, flatShading: true }),
    b: new THREE.MeshStandardMaterial({ color: '#f0c93a', roughness: 0.5, flatShading: true }),
    cam: new THREE.MeshStandardMaterial({ color: '#cfe4ee', roughness: 0.3 }),
    teker: new THREE.MeshStandardMaterial({ color: '#2d3238', roughness: 0.9 }),
    duba: new THREE.MeshStandardMaterial({ color: '#f0672a', roughness: 0.8 }),
    ucgen: new THREE.MeshStandardMaterial({ color: '#d8342b', roughness: 0.7 }),
    su: new THREE.MeshStandardMaterial({ color: '#4fa9dc', roughness: 0.12, transparent: true, opacity: 0.85 }),
    alev: new THREE.MeshBasicMaterial({ color: '#ff8a1f', transparent: true, opacity: 0.92 }),
    alevIc: new THREE.MeshBasicMaterial({ color: '#ffd23a' }),
    duman: new THREE.MeshLambertMaterial({ color: '#8b9096', transparent: true, opacity: 0.72, depthWrite: false }),
  };
  private kutu = new THREE.BoxGeometry(1, 1, 1);
  private koni = new THREE.ConeGeometry(0.028, 0.085, 8);
  private uc = new THREE.CylinderGeometry(0.06, 0.06, 0.012, 3);
  private daire = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
  private sular: { m: THREE.Mesh; f: number }[] = [];
  private top = new THREE.IcosahedronGeometry(1, 1);
  private alevler: { m: THREE.Mesh; x: number; y: number; z: number; f: number; b: number; no: number }[] = [];
  private dumanlar: { m: THREE.Mesh; x: number; y: number; z: number; f: number; no?: number }[] = [];

  constructor(private world: World, /** Çatının dünyadaki yüksekliği. */ private tepe: (b: Building) => number) {}

  private parca(g: THREE.Object3D, m: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number): void {
    const o = new THREE.Mesh(this.kutu, m);
    o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true;
    g.add(o);
  }

  private araba(m: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    this.parca(g, m, 0.26, 0.055, 0.125, 0, 0.055, 0);
    this.parca(g, this.mat.cam, 0.14, 0.05, 0.11, -0.01, 0.105, 0);
    this.parca(g, m, 0.12, 0.012, 0.112, -0.01, 0.135, 0);
    for (const x of [-0.08, 0.08]) for (const z of [-0.058, 0.058]) this.parca(g, this.mat.teker, 0.05, 0.05, 0.02, x, 0.027, z);
    for (const x of [-0.13, 0.13]) for (const z of [-0.048, 0.048]) this.parca(g, this.sinyal, 0.01, 0.02, 0.024, x, 0.062, z);
    return g;
  }

  private kur(): void {
    this.group.clear();
    this.dumanlar = [];
    this.alevler = [];
    this.sular = [];
    const w = this.world, N = w.size;
    for (const e of w.events.list) {
      if (e.tur === 'kaza' && e.yol !== undefined) {
        const i = e.yol % N, j = Math.floor(e.yol / N);
        const yatay = !!(w.roads[e.yol + 1] || w.roads[e.yol - 1]) && i > 0 && i < N - 1;
        const g = new THREE.Group();
        // Kaldırım kenarına çekilmiş: akan araçlar yanından yavaşça geçer
        const p = this.araba(this.mat.a), q = this.araba(this.mat.b);
        p.position.set(-0.17, 0.02, 0.43); p.rotation.y = 0.3; p.scale.setScalar(1.15);
        q.position.set(0.15, 0.02, 0.43); q.rotation.y = -0.2; q.scale.setScalar(1.15);
        g.add(p, q);
        for (const [x, z] of [[-0.45, 0.36], [-0.27, 0.3], [-0.09, 0.28], [0.09, 0.28], [0.27, 0.3], [0.45, 0.36]]) {
          const d = new THREE.Mesh(this.koni, this.mat.duba); d.position.set(x, 0.043, z); g.add(d);
        }
        const u = new THREE.Mesh(this.uc, this.mat.ucgen); u.rotation.x = Math.PI / 2; u.position.set(-0.5, 0.07, 0.45); g.add(u);
        g.position.set(i + 0.5, deckHeightAt(w.terrain, i + 0.5, j + 0.5) + 0.03, j + 0.5);
        if (!yatay) g.rotation.y = Math.PI / 2;
        this.group.add(g);
      } else if (e.boru !== undefined && !w.merkez && !w.events.sahne.bul(e.id)) { // sahnesi varsa sahneView çizer
        const x = (e.boru % N) + 0.5, z = Math.floor(e.boru / N) + 0.5, g = new THREE.Group();
        for (const [dx, dz, r] of [[0, 0, 0.27], [0.2, 0.1, 0.17], [-0.19, 0.08, 0.15], [0.03, -0.2, 0.15]]) {
          const m = new THREE.Mesh(this.daire, this.mat.su); m.position.set(dx, 0.045 + r * 0.01, dz); m.scale.set(r, 1, r * 0.85); g.add(m);
        }
        for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(this.top, this.mat.su); g.add(m); this.sular.push({ m, f: k / 5 }); }
        g.position.set(x, deckHeightAt(w.terrain, x, z), z);
        this.group.add(g);
      } else if (e.tur === 'yangin' && e.siddet) {
        // Alev ve duman büyüklüğü (Görev Merkezi'nde ihbarı doğrular; kendi şehrinde hep küçük)
        const b = w.buildings.get(e.key);
        if (!b) continue;
        const n = b.w ?? 1, m = b.d ?? n, x = b.i + n / 2, z = b.j + m / 2, y = this.tepe(b), s = e.siddet;
        for (let k = 0; k < [0, 1, 3, 6][s]; k++) {
          const a = k * 2.4, r = k ? 0.16 + 0.04 * s : 0, ax = x + Math.cos(a) * r * n, az = z + Math.sin(a) * r * m, buy = (0.07 + 0.035 * s) * (k ? 0.8 : 1);
          for (const [mt, o] of [[this.mat.alev, 1], [this.mat.alevIc, 0.55]] as const) {
            const g = new THREE.Mesh(this.top, mt); this.group.add(g);
            this.alevler.push({ m: g, x: ax, y: y + buy * 0.6 * o, z: az, f: k * 1.7, b: buy * o, no: e.id });
          }
        }
        for (let k = 0; k < s * 4; k++) {
          const g = new THREE.Mesh(this.top, this.mat.duman); this.group.add(g);
          this.dumanlar.push({ m: g, x, y: y + 0.12, z, f: k / (s * 4), no: e.id });
        }
      } else if (e.tur === 'duman') {
        const b = w.buildings.get(e.key);
        if (!b) continue;
        const x = b.i + 0.5, z = b.j + 0.5, y = deckHeightAt(w.terrain, x, z) + 0.45 + b.level * 0.15;
        for (let k = 0; k < 6; k++) {
          const m = new THREE.Mesh(this.top, this.mat.duman);
          this.group.add(m);
          this.dumanlar.push({ m, x, y, z, f: k / 6 });
        }
      }
    }
  }

  /** cagrilar: olay yerinde söndürülen yangın iş ilerledikçe küçülür. */
  update(time: number, cagrilar?: readonly { olay: { id: number }; is: number; isTop: number }[]): void {
    const v = this.world.version, key = `${this.world.events.version}|${v.terrain}|${v.roads}`;
    if (key !== this.surum) { this.surum = key; this.kur(); }
    if (!this.group.children.length) return;
    this.sinyal.color.set(Math.floor(time * 2.4) % 2 ? '#ffb02e' : '#7a5a1e');
    // Çatlaktan fışkıran küçük damlalar
    for (const s of this.sular) {
      const f = (s.f + time * 0.9) % 1, a = s.f * Math.PI * 2;
      s.m.position.set(Math.cos(a) * f * 0.16, 0.05 + 4 * f * (1 - f) * 0.24, Math.sin(a) * f * 0.16);
      s.m.scale.setScalar(0.03 * (1.2 - f));
    }
    const kalan = (no?: number) => { const c = cagrilar?.find((x) => x.olay.id === no); if (c) return Math.max(0, c.is / c.isTop); const e = this.world.events.list.find((x) => x.id === no); return e?.durum === 'mudahale' ? Math.min(1, e.kalan / 12) : 1; };
    for (const a of this.alevler) {
      const g = 0.12 + 0.88 * kalan(a.no), n = g * (1 + 0.18 * Math.sin(time * 9 + a.f) + 0.1 * Math.sin(time * 17 + a.f * 2));
      a.m.position.set(a.x, a.y + a.b * 0.5 * n, a.z);
      a.m.scale.set(a.b * 0.8 * g, a.b * 1.7 * n, a.b * 0.8 * g);
    }
    for (const d of this.dumanlar) {
      const f = (d.f + time * 0.16) % 1;
      d.m.position.set(d.x + Math.sin((f + d.f) * 5) * 0.08 + f * 0.25, d.y + f * 1.1, d.z);
      d.m.scale.setScalar((0.35 + 0.65 * kalan(d.no)) * (0.13 + f * 0.26) * Math.min(1, (1 - f) * 4));
    }
  }

  dispose(): void {
    for (const g of [this.kutu, this.koni, this.uc, this.top, this.daire]) g.dispose();
    for (const m of [this.sinyal, ...Object.values(this.mat)]) m.dispose();
  }
}
