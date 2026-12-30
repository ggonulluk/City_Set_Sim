import * as THREE from 'three';
import { firtinaGucu } from '../sim/firtina';
import { deckHeightAt } from '../sim/terrain';
import { FIRTINA } from '../data/firtina';
import { TICKS_PER_HOUR, type World } from '../sim/world';

/**
 * Su basan yollar (SORULAR 262, 3. adım): yolun üstünde sığ su, kapalı yolun ağızlarında bariyer, suda kalan arabalar.
 * Uyarı kartı açıkken su basabilecek yer turuncu yanar. Bariyer, o yolda oturan ya da görev aracı geçerken kalkar.
 */
export class SuView {
  readonly group = new THREE.Group();
  /** Uyarı kartı açık: yerler parlar (main yazar). */
  goster = false;
  /** Kıyı seti aracı seçili: seti eksik kıyı kareleri yeşil parlar (main yazar). */
  setGoster = false;
  private key = '';
  private su = new THREE.MeshStandardMaterial({ color: '#4f9cc8', roughness: 0.15, transparent: true, opacity: 0, depthWrite: false });
  private uyari = new THREE.MeshBasicMaterial({ color: '#ff8a1f', transparent: true, opacity: 0.5, depthWrite: false });
  private oneri = new THREE.MeshBasicMaterial({ color: '#2fd07a', transparent: true, opacity: 0.5, depthWrite: false });
  private isik = new THREE.MeshBasicMaterial({ color: '#ffb02e' });
  private kutu = new THREE.BoxGeometry(1, 1, 1);
  private mat = new Map<string, THREE.MeshStandardMaterial>();
  private suMesh: THREE.Mesh | null = null;
  private kumMesh: THREE.InstancedMesh | null = null;
  private kollar: { g: THREE.Group; ic: number; dis: number; a: number }[] = [];
  private arabalar: THREE.Group[] = [];

  constructor(private world: World) {}

  /** Test ve deneme için: bariyer sayısı. */
  get bariyer(): number { return this.kollar.length; }

  private renk(c: string): THREE.MeshStandardMaterial {
    let m = this.mat.get(c);
    if (!m) this.mat.set(c, m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, flatShading: true }));
    return m;
  }

  private parca(g: THREE.Object3D, m: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number): void {
    const o = new THREE.Mesh(this.kutu, m);
    o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true;
    g.add(o);
  }

  /** Karelerin üstüne arazinin eğimini izleyen örtü. */
  private ortu(kareler: number[], y: number, m: THREE.Material): THREE.Mesh {
    const N = this.world.size, t = this.world.terrain, v: number[] = [];
    for (const k of kareler) {
      const i = k % N, j = Math.floor(k / N), p = (a: number, b: number) => [i + a, deckHeightAt(t, Math.min(N - 0.001, i + a), Math.min(N - 0.001, j + b)) + y, j + b];
      for (let q = 0; q < 9; q++) {
        const a = (q % 3) / 3, b = Math.floor(q / 3) / 3, c = a + 1 / 3, d = b + 1 / 3;
        v.push(...p(a, b), ...p(c, d), ...p(c, b), ...p(a, b), ...p(a, d), ...p(c, d));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    const o = new THREE.Mesh(g, m);
    o.renderOrder = 3;
    return o;
  }

  /** Test ve deneme için: çizilen kum torbası. */
  get torba(): number { return this.kumMesh?.count ?? 0; }

  private bosalt(): void {
    for (const o of this.group.children) if (o instanceof THREE.Mesh) o.geometry.dispose();
    this.kumMesh?.dispose(); this.kumMesh = null;
    this.group.clear();
    this.kollar = []; this.arabalar = []; this.suMesh = null;
  }

  /** Dizilen kum torbalarının payı: 0, 0,25 … 1. */
  private kumPay(no: number): number {
    const b = this.world.suKum.get(no);
    return b === undefined ? 0 : Math.max(0, Math.min(1, Math.floor(4 * (1 - (b - this.world.tick) / (FIRTINA.kum.saat * TICKS_PER_HOUR))) / 4));
  }

  private kur(): void {
    this.bosalt();
    const w = this.world, N = w.size, t = w.terrain, suda = w.suda, kapali = w.kapaliYol;
    if (this.goster && !suda) { const l = w.suBilinen.filter((y) => w.suOnlem(y).risk > 0).flatMap((y) => y.kareler); if (l.length) this.group.add(this.ortu(l, 0.07, this.uyari)); }
    if (this.setGoster) { const l = [...new Set(w.kiyiYerleri.flatMap((y) => { const o = w.suOnlem(y); return o.set || !o.risk ? [] : o.eksik; }))]; if (l.length) this.group.add(this.ortu(l, 0.09, this.oneri)); }
    if (suda) this.group.add((this.suMesh = this.ortu([...suda], 0.115, this.su)));
    if (kapali) for (const k of kapali) for (const d of [1, -1, N, -N]) {
      const n = k + d;
      if (kapali.has(n) || !w.roads[n] || (Math.abs(d) === 1 && Math.floor(n / N) !== Math.floor(k / N))) continue;
      const eks = Math.abs(d) === 1 ? 1 : 0;
      if (!w.stepOk(k, eks, n) && !w.stepOk(n, eks, k)) continue;
      // Direk yolun kenarında, kol yolu enine kapatır
      const [dx, dz] = eks ? [Math.sign(d), 0] : [0, Math.sign(d)], x = k % N + 0.5 + dx * 0.38, z = Math.floor(k / N) + 0.5 + dz * 0.38;
      const g = new THREE.Group(), kol = new THREE.Group();
      g.position.set(x, deckHeightAt(t, x, z) + 0.04, z);
      g.rotation.y = eks ? Math.PI / 2 : 0; // yerel x yolu enine keser
      this.parca(g, this.renk('#5b6770'), 0.07, 0.2, 0.07, -0.43, 0.1, 0);
      this.parca(g, this.renk('#5b6770'), 0.04, 0.13, 0.04, 0.42, 0.065, 0);
      kol.position.set(-0.43, 0.17, 0);
      for (let q = 0; q < 6; q++) this.parca(kol, this.renk(q % 2 ? '#ffffff' : '#e2432f'), 0.145, 0.05, 0.03, 0.0725 + q * 0.145, 0, 0);
      for (const q of [0.22, 0.65]) this.parca(kol, this.isik, 0.035, 0.035, 0.035, q, 0.042, 0);
      g.add(kol);
      this.group.add(g);
      this.kollar.push({ g: kol, ic: k, dis: n, a: 0 });
    }
    // Kum torbası (SORULAR 295): yolun iki yanına ve ağızlarının köşelerine dizilir; iş ilerledikçe çoğalır
    const kum: [number, number, boolean][] = [];
    for (const y of w.suKum.size ? w.suYerleri : []) {
      const pay = this.kumPay(y.no);
      if (!pay) continue;
      for (const k of y.kareler) {
        const i = k % N, j = Math.floor(k / N), yatay = y.kareler.length < 2 || y.kareler.some((q) => Math.abs(q - k) === 1);
        for (let q = 0; q < 6 * pay; q++) for (const s of [0.05, 0.95]) if (!w.roads[k + (s > 0.5 ? 1 : -1) * (yatay ? N : 1)]) kum.push(yatay ? [i + (q + 0.5) / 6, j + s, true] : [i + s, j + (q + 0.5) / 6, false]);
      }
    }
    if (kum.length) {
      const m = new THREE.InstancedMesh(this.kutu, this.renk('#cdb58a'), kum.length * 2), M = new THREE.Matrix4(), g = new THREE.Group();
      kum.forEach(([x, z, yatay], n) => [0, 1].forEach((ust) => {
        const a = ust ? 0.13 : 0.155, b = ust ? 0.06 : 0.075;
        M.makeScale(yatay ? a : b, 0.05, yatay ? b : a).setPosition(x + (yatay ? ust * 0.04 : 0), deckHeightAt(t, x, z) + 0.055 + ust * 0.045, z + (yatay ? 0 : ust * 0.04));
        m.setMatrixAt(n * 2 + ust, M); m.setColorAt(n * 2 + ust, new THREE.Color(['#ffffff', '#efe6d6', '#f7f1e6'][(n + ust) % 3]));
      }));
      m.castShadow = true; this.kumMesh = m; this.group.add(g.add(m));
    }
    w.suKalan.forEach(([, k], n) => {
      const x = k % N, z = Math.floor(k / N), yatay = !!(w.roads[k + 1] || w.roads[k - 1]), g = new THREE.Group(), r = this.renk(['#3f86d6', '#f0c93a', '#d8584a', '#6bb37a', '#eef1f4', '#8d74c9'][k % 6]);
      this.parca(g, r, 0.3, 0.065, 0.145, 0, 0.065, 0);
      this.parca(g, this.renk('#cfe4ee'), 0.16, 0.055, 0.125, -0.01, 0.122, 0);
      this.parca(g, r, 0.14, 0.014, 0.128, -0.01, 0.155, 0);
      for (const a of [-0.15, 0.15]) for (const b of [-0.055, 0.055]) this.parca(g, this.isik, 0.012, 0.022, 0.028, a, 0.072, b);
      const yan = 0.36, bo = ((n % 3) - 1) * 0.3;
      const px = x + 0.5 + (yatay ? bo : yan), pz = z + 0.5 + (yatay ? yan : bo);
      g.position.set(px, deckHeightAt(t, px, pz) + 0.035, pz);
      g.rotation.y = (yatay ? 0 : Math.PI / 2) + 0.18;
      this.group.add(g);
      this.arabalar.push(g);
    });
  }

  update(time: number, dt: number): void {
    const w = this.world, key = `${w.suSurum}|${[...w.suKum.keys()].map((n) => this.kumPay(n))}|${w.version.terrain}|${w.version.roads}|${this.goster ? w.suBilinen.map((y) => y.no + '.' + w.suOnlem(y).risk).join() : ''}|${this.setGoster ? `${w.version.decor}.${w.version.trees}.${w.version.buildings}.${w.suBas}` : ''}`;
    if (key !== this.key) { this.key = key; this.kur(); }
    if (!this.group.children.length) return;
    this.isik.color.set(Math.floor(time * 2.4) % 2 ? '#ffb02e' : '#7a5a1e');
    this.oneri.opacity = 0.42 + 0.14 * Math.sin(time * 3);
    this.uyari.opacity = 0.42 + 0.14 * Math.sin(time * 3);
    if (this.suMesh) {
      this.su.opacity = 0.74 * firtinaGucu(w);
      this.suMesh.position.y = 0.006 * Math.sin(time * 1.6);
    }
    for (const b of this.kollar) {
      const gecen = w.traffic.cars.some((c) => { const a = c.path[c.k], s = c.path[c.k + 1], o = c.path[c.k - 1]; return (a === b.dis && s === b.ic) || (a === b.ic && (s === b.dis || o === b.dis)); });
      b.a += Math.max(-dt * 2.5, Math.min(dt * 5, (gecen ? 1.35 : 0) - b.a));
      b.g.rotation.z = b.a;
    }
  }

  dispose(): void {
    this.bosalt();
    this.kutu.dispose();
    for (const m of [this.su, this.uyari, this.oneri, this.isik, ...this.mat.values()]) m.dispose();
  }
}
