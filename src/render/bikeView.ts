import * as THREE from 'three';
import { DIRS, type World } from '../sim/world';
import { Rng } from '../sim/rng';
import { BISIKLET } from '../data/yollar';
import { GeoBuilder } from './geo';
import { deckHeightAt } from '../sim/terrain';
import { pose, type Pose } from '../sim/traffic';

/**
 * Bisikletliler (Not 41): yalnızca görüntü. Bisiklet yolu ağında dolaşırlar; yolda kaldırım yanındaki şeritte
 * (sağdan), patikada ortada. Sayı bisiklet payına ve ağın büyüklüğüne göre (en çok BISIKLET.enCok).
 * Ağ yalnızca yol ya da patika değişince kurulur; her karede yalnızca konumlar yazılır.
 */
const SHIRTS = ['#e8412c', '#2f6fe0', '#f2b134', '#2fae5d', '#9b59b6', '#f07c2e', '#1fb5b0'].map((c) => new THREE.Color(c));
const SPEED = 0.85; // kare/sn

/** o: önceki, a: üstünde olduğu, b: sonraki kare; t: a karesinin girişinden çıkışına ilerleme (0..1). */
interface Rider { o: number; a: number; b: number; t: number; speed: number }

/**
 * Karedeki yer ve yön (SORULAR 257): virajda karenin köşesi çevresinde çeyrek daire; yeşil şerit de öyle çizilir.
 * Eskiden kare ortasından ortasına düz gidilirdi; yön bir anda dönünce yan pay da dönüyor, bisikletli yarım kare sıçrıyordu.
 * yan: yol ortasından sağa uzaklık. Dönen değer: karedeki yolun uzunluğu (hız virajda da aynı kalsın).
 */
export function bisikletYeri(size: number, o: number, a: number, b: number, t: number, yan: number, out: Pose): number {
  const gx = (a % size) - (o % size), gz = Math.floor(a / size) - Math.floor(o / size);
  const cx = (b % size) - (a % size), cz = Math.floor(b / size) - Math.floor(a / size);
  if (gx * cx + gz * cz) { pose(size, o, a, b, t, yan, out); return 1; } // düz ya da çıkmazda geri dönüş
  const r = 0.5 + (gx * cz - gz * cx > 0 ? -yan : yan), f = (t * Math.PI) / 2, s = Math.sin(f), c = Math.cos(f);
  out.x = (a % size) + 0.5 + (cx - gx) / 2 + (gx * s - cx * c) * r;
  out.z = Math.floor(a / size) + 0.5 + (cz - gz) / 2 + (gz * s - cz * c) * r;
  out.dx = gx * c + cx * s; out.dz = gz * c + cz * s;
  return (r * Math.PI) / 2;
}

export function bikeModel(): THREE.BufferGeometry {
  // +x yönüne bakar; insan ~0,145 kare boyunda
  const g = new GeoBuilder();
  for (const x of [-0.045, 0.045]) g.add(new THREE.TorusGeometry(0.026, 0.006, 4, 10).translate(x, 0.028, 0), '#2a2d31');
  g.add(new THREE.BoxGeometry(0.09, 0.008, 0.008).translate(0, 0.045, 0), '#c0392b');
  g.add(new THREE.BoxGeometry(0.008, 0.035, 0.008).rotateZ(0.3).translate(-0.02, 0.055, 0), '#c0392b');
  g.add(new THREE.BoxGeometry(0.008, 0.04, 0.04).translate(0.04, 0.07, 0), '#2a2d31'); // gidon
  return g.build();
}

export function riderModel(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.add(new THREE.BoxGeometry(0.03, 0.05, 0.035).rotateZ(-0.35).translate(-0.005, 0.098, 0), '#ffffff'); // gövde (tişört rengi)
  g.add(new THREE.BoxGeometry(0.012, 0.045, 0.012).translate(-0.01, 0.06, 0.01), '#3b4a6b');
  g.add(new THREE.BoxGeometry(0.012, 0.045, 0.012).translate(-0.01, 0.06, -0.01), '#3b4a6b');
  g.add(new THREE.BoxGeometry(0.024, 0.024, 0.024).translate(0.008, 0.135, 0), '#f1c9a5'); // baş
  g.add(new THREE.BoxGeometry(0.028, 0.01, 0.028).translate(0.008, 0.15, 0), '#f2d64a'); // kask
  return g.build();
}

export class BikeView {
  readonly group = new THREE.Group();
  private bikes: THREE.InstancedMesh;
  private people: THREE.InstancedMesh;
  private riders: Rider[] = [];
  private nb: Int32Array = new Int32Array(0); // kare başına 4 komşu (-1 yok)
  private net: number[] = [];
  private seen = '';
  private rng: Rng;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private one = new THREE.Vector3(1, 1, 1);
  private up = new THREE.Vector3(0, 1, 0);
  private yer: Pose = { x: 0, z: 0, dx: 1, dz: 0 };

  constructor(private world: World) {
    this.rng = new Rng(world.seed ^ 0xb1c7);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true });
    this.bikes = new THREE.InstancedMesh(bikeModel(), mat, BISIKLET.enCok);
    this.people = new THREE.InstancedMesh(riderModel(), mat.clone(), BISIKLET.enCok);
    for (const im of [this.bikes, this.people]) { im.count = 0; im.frustumCulled = false; im.castShadow = true; this.group.add(im); }
    for (let n = 0; n < BISIKLET.enCok; n++) this.people.setColorAt(n, SHIRTS[n % SHIRTS.length]);
  }

  private rebuild(): void {
    const w = this.world, N = w.size;
    this.nb = new Int32Array(N * N * 4).fill(-1);
    this.net = [];
    const on = (k: number) => w.bikes[k] === 1 && (w.roads[k] > 0 || w.paths[k] > 0);
    for (let k = 0; k < N * N; k++) {
      if (!on(k)) continue;
      this.net.push(k);
      const i = k % N, j = (k - i) / N;
      DIRS.forEach(([di, dj], d) => {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= N || nj >= N) return;
        if (on(nj * N + ni)) this.nb[k * 4 + d] = nj * N + ni;
      });
    }
    const want = Math.min(BISIKLET.enCok, Math.floor(this.net.length * 0.4),
      2 + Math.floor(w.population * w.traffic.bikeShare * 0.04));
    // Ağ değişince bisikletliler kalabildiği yerde kalır, fazlası iner, eksik binebilir
    this.riders = this.riders.filter((r) => on(r.o) && on(r.a) && on(r.b)).slice(0, Math.max(0, want));
    while (this.riders.length < want) {
      const a = this.net[this.rng.int(0, this.net.length - 1)];
      const b = this.next(a, -1);
      if (b < 0) break;
      this.riders.push({ o: this.next(a, b), a, b, t: this.rng.next(), speed: SPEED * (0.8 + this.rng.next() * 0.4) });
    }
  }

  /** a'dan sonraki kare: geri dönmeden rastgele bir komşu (çıkmaz sokakta geri). */
  private next(a: number, from: number): number {
    const opts: number[] = [];
    for (let d = 0; d < 4; d++) { const n = this.nb[a * 4 + d]; if (n >= 0 && n !== from) opts.push(n); }
    if (!opts.length) return from;
    return opts[this.rng.int(0, opts.length - 1)];
  }

  update(dt: number, viewH: number): void {
    const w = this.world, v = w.version;
    const key = `${v.paths}.${v.roads}.${v.buildings}`;
    if (key !== this.seen) { this.seen = key; this.rebuild(); }
    const show = viewH < 70 && this.riders.length > 0;
    this.group.visible = show;
    if (!show) return;
    const N = w.size, t = w.terrain;
    let n = 0;
    for (const r of this.riders) {
      // Yolda kaldırım yanı, patikada ortaya yakın; ikisi arasında kare boyunca kayar
      const off = (k: number) => (w.roads[k] ? 0.33 : 0.06), ps = this.yer;
      const yan = () => { const e = off(r.a), k = r.t < 0.5 ? off(r.o) : off(r.b); return e + ((k - e) / 2) * Math.abs(2 * r.t - 1); };
      let boy = bisikletYeri(N, r.o, r.a, r.b, r.t, yan(), ps);
      r.t += (dt * r.speed) / boy;
      while (r.t >= 1) { // artan yol yeni karenin boyuna çevrilir: kısa virajdan çıkınca atlamasın
        const kalan = (r.t - 1) * boy, nx = this.next(r.b, r.a);
        r.o = r.a; r.a = r.b; r.b = nx;
        boy = bisikletYeri(N, r.o, r.a, r.b, 0, off(r.a), ps); r.t = kalan / boy;
      }
      bisikletYeri(N, r.o, r.a, r.b, r.t, yan(), ps);
      const { x, z, dx, dz } = ps;
      this.p.set(x, deckHeightAt(t, x, z) + 0.035, z);
      this.q.setFromAxisAngle(this.up, Math.atan2(-dz, dx));
      this.m.compose(this.p, this.q, this.one);
      this.bikes.setMatrixAt(n, this.m);
      this.people.setMatrixAt(n, this.m);
      n++;
    }
    this.bikes.count = this.people.count = n;
    this.bikes.instanceMatrix.needsUpdate = this.people.instanceMatrix.needsUpdate = true;
    if (this.people.instanceColor) this.people.instanceColor.needsUpdate = true;
  }

  get count(): number {
    return this.riders.length;
  }

  dispose(): void {
    for (const im of [this.bikes, this.people]) { im.geometry.dispose(); (im.material as THREE.Material).dispose(); im.dispose(); }
  }
}
