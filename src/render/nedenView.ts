import * as THREE from 'three';
import type { NedenGorunum } from '../sim/neden';
import type { Terrain } from '../sim/terrain';
import { deckHeightAt } from '../sim/terrain';

/**
 * Yaşayan şehir E: mutsuz binanın derdini gösteren ok (kaynaktan binaya) ve yeşil halka (buraya kurarsan yetişir).
 * Zemine yatık şerit; derinlik testi kapalı, binaların ardında kalmasın. Kısa süre görünür, sonra söner.
 */
export class NedenView {
  readonly group = new THREE.Group();
  private okMat = new THREE.MeshBasicMaterial({ color: 0xff8c00, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  private halkaMat = new THREE.MeshBasicMaterial({ color: 0x3ddc5a, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  private bitis = 0;
  private sure = 1;

  constructor() {
    this.group.renderOrder = 20;
    this.group.visible = false;
  }

  /** Ok ve halkayı kur; `sure` saniye sonra söner. null: hemen gizle. */
  show(g: NedenGorunum | null, t: Terrain, now: number, sure: number, kalin = 1, halkaRenk = 0x3ddc5a): void {
    this.clear();
    this.halkaMat.color.setHex(halkaRenk);
    if (!g) { this.group.visible = false; return; }
    const lift = 0.12;
    const y = (x: number, z: number) => deckHeightAt(t, Math.max(0, Math.min(t.size - 0.01, x)), Math.max(0, Math.min(t.size - 0.01, z))) + lift;
    if (g.halka) this.add(this.ribbonRing(g.halka.x, g.halka.z, g.halka.r, 0.3 * kalin, y), this.halkaMat);
    if (g.kaynak) this.add(this.arrow(g.kaynak, g.bina, y, kalin), this.okMat);
    this.group.visible = this.group.children.length > 0;
    this.bitis = now + sure;
    this.sure = sure;
  }

  update(now: number): void {
    if (!this.group.visible) return;
    const kalan = this.bitis - now;
    if (kalan <= 0) { this.show(null, null as unknown as Terrain, now, 0); return; }
    const nabiz = 0.75 + 0.25 * Math.sin(now * 5);
    const son = Math.min(1, kalan / Math.min(1.5, this.sure)); // son anlarda yavaşça söner
    this.okMat.opacity = (0.75 + 0.25 * nabiz) * son;
    this.halkaMat.opacity = 0.85 * son;
  }

  private add(geo: THREE.BufferGeometry, mat: THREE.Material): void {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 20;
    m.frustumCulled = false;
    this.group.add(m);
  }

  private clear(): void {
    for (const c of [...this.group.children]) { (c as THREE.Mesh).geometry.dispose(); this.group.remove(c); }
  }

  /** Yere yatık halka şerit (kesikli: aralıklı parçalar). */
  private ribbonRing(cx: number, cz: number, r: number, w: number, y: (x: number, z: number) => number): THREE.BufferGeometry {
    const seg = Math.max(24, Math.round(r * 6)), pos: number[] = [];
    for (let s = 0; s < seg; s++) {
      if (s % 2) continue; // kesikli
      const a0 = (s / seg) * Math.PI * 2, a1 = ((s + 1) / seg) * Math.PI * 2;
      const p = (a: number, rr: number) => { const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr; return [x, y(x, z), z]; };
      const [o0, o1, i0, i1] = [p(a0, r + w / 2), p(a1, r + w / 2), p(a0, r - w / 2), p(a1, r - w / 2)];
      pos.push(...o0, ...i0, ...o1, ...o1, ...i0, ...i1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }

  /** Kaynaktan binaya düz ok: arazi boyunca şerit ve uçta üçgen baş. */
  private arrow(a: { x: number; z: number }, b: { x: number; z: number }, y: (x: number, z: number) => number, kalin: number): THREE.BufferGeometry {
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
    const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
    const w = 0.22 * kalin, bas = Math.min(1.6 * kalin, len * 0.35), govde = len - bas - 0.6; // binanın tam ortasına girmesin
    const pos: number[] = [];
    const n = Math.max(2, Math.ceil(govde / 0.5));
    for (let s = 0; s < n; s++) {
      const t0 = (s / n) * govde, t1 = ((s + 1) / n) * govde;
      const q = (t: number, side: number) => { const x = a.x + ux * t + nx * w * side, z = a.z + uz * t + nz * w * side; return [x, y(x, z), z]; };
      const [l0, r0, l1, r1] = [q(t0, 1), q(t0, -1), q(t1, 1), q(t1, -1)];
      pos.push(...l0, ...r0, ...l1, ...l1, ...r0, ...r1);
    }
    const hx = a.x + ux * govde, hz = a.z + uz * govde, tx = hx + ux * bas, tz = hz + uz * bas, hw = w * 3;
    pos.push(hx + nx * hw, y(hx, hz), hz + nz * hw, hx - nx * hw, y(hx, hz), hz - nz * hw, tx, y(tx, tz), tz);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }

  dispose(): void {
    this.clear();
    this.okMat.dispose();
    this.halkaMat.dispose();
  }
}
