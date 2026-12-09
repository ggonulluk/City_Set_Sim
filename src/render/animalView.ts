import * as THREE from 'three';
import { heightAt, Tile, tileAt } from '../sim/terrain';
import { DIRS, Zone, type World } from '../sim/world';
import { hash2, Rng } from '../sim/rng';
import { GeoBuilder } from './geo';

/**
 * Sokak hayvanları (Not 13): yalnızca görüntü, simülasyona yük yok.
 * Kedi ve köpek evlerin önünde, tavuk ve inek şehrin kırsal kıyısında, kuşlar park ve ağaç üstünde.
 * Yerler kareye bağlı sabit karmayla seçilir: şehir büyüdükçe hayvanlar zıplamaz, yalnızca yenileri eklenir.
 */
type Tur = 'kedi' | 'kopek' | 'tavuk' | 'inek' | 'kus';
const TURLER: Tur[] = ['kedi', 'kopek', 'tavuk', 'inek', 'kus'];
const SINIR: Record<Tur, number> = { kedi: 24, kopek: 18, tavuk: 32, inek: 18, kus: 30 };
/** Hız (kare/sn) ve dolaşma yarıçapı. */
const HAREKET: Record<Tur, { hiz: number; bekle: number }> = {
  kedi: { hiz: 0.25, bekle: 4 }, kopek: { hiz: 0.45, bekle: 2.5 }, tavuk: { hiz: 0.3, bekle: 0.8 }, inek: { hiz: 0.08, bekle: 5 }, kus: { hiz: 0.7, bekle: 0 },
};
/** Çizgi film ölçeği: gerçek oranda kareye göre görünmeyecek kadar küçük kalırlar. */
/** Ölçek: insan (yaya) ~0,145 kare boyunda. Kedi, köpek, tavuk insanın yarısı kadar; inek insan boyunda (Not 20). */
const OLCEK: Record<Tur, number> = { kedi: 0.75, kopek: 0.65, tavuk: 0.75, inek: 0.8, kus: 0.9 };
const TINT: Partial<Record<Tur, string[]>> = {
  kedi: ['#f0a050', '#8a8a8a', '#3a3a3a', '#f2ede4'],
  kopek: ['#b07a46', '#e8dcc8', '#5a4030', '#d9a066'],
};

function model(t: Tur): THREE.BufferGeometry {
  const g = new GeoBuilder();
  // Model +x yönüne bakar; boyutlar kare cinsinden
  switch (t) {
    case 'kedi':
      g.box(0.1, 0.045, 0.045, 0, 0.03, 0, '#ffffff').box(0.045, 0.045, 0.045, 0.06, 0.06, 0, '#ffffff');
      g.box(0.012, 0.02, 0.012, 0.065, 0.09, 0.014, '#ffffff').box(0.012, 0.02, 0.012, 0.065, 0.09, -0.014, '#ffffff');
      g.add(new THREE.BoxGeometry(0.012, 0.06, 0.012).rotateZ(0.5).translate(-0.06, 0.08, 0), '#ffffff');
      g.box(0.012, 0.03, 0.04, 0.03, 0, 0, '#ffffff').box(0.012, 0.03, 0.04, -0.03, 0, 0, '#ffffff');
      break;
    case 'kopek':
      g.box(0.13, 0.06, 0.055, 0, 0.045, 0, '#ffffff').box(0.06, 0.055, 0.05, 0.08, 0.08, 0, '#ffffff');
      g.box(0.03, 0.025, 0.03, 0.115, 0.07, 0, '#3a2a20');
      g.add(new THREE.BoxGeometry(0.012, 0.05, 0.012).rotateZ(-0.6).translate(-0.075, 0.1, 0), '#ffffff');
      for (const [x, z] of [[0.045, 0.02], [0.045, -0.02], [-0.045, 0.02], [-0.045, -0.02]]) g.box(0.014, 0.045, 0.014, x, 0, z, '#ffffff');
      break;
    case 'tavuk':
      g.box(0.06, 0.05, 0.045, 0, 0.025, 0, '#fbf6ea').box(0.03, 0.035, 0.03, 0.03, 0.065, 0, '#fbf6ea');
      g.box(0.012, 0.015, 0.012, 0.05, 0.07, 0, '#f2b134').box(0.02, 0.015, 0.008, 0.03, 0.088, 0, '#e3402f');
      break;
    case 'inek':
      g.box(0.22, 0.1, 0.11, 0, 0.07, 0, '#f6f3ee').box(0.08, 0.08, 0.08, 0.14, 0.1, 0, '#f6f3ee');
      g.box(0.04, 0.035, 0.07, 0.185, 0.085, 0, '#f2b0b0');
      g.box(0.07, 0.06, 0.004, -0.03, 0.09, 0.056, '#2a2a2a').box(0.05, 0.05, 0.004, 0.05, 0.08, -0.056, '#2a2a2a');
      for (const [x, z] of [[0.08, 0.04], [0.08, -0.04], [-0.08, 0.04], [-0.08, -0.04]]) g.box(0.025, 0.07, 0.025, x, 0, z, '#f6f3ee');
      break;
    case 'kus':
      g.box(0.05, 0.02, 0.025, 0, 0, 0, '#4a5565').box(0.02, 0.006, 0.12, -0.005, 0.012, 0, '#5d6a7c');
      break;
  }
  return g.build();
}

/** Konum + yön + ölçek → matris (her karede yüzlerce kez; nesne üretmeden). */
class Pose {
  readonly m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler(0, 0, 0, 'YXZ');
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  /** rotY: dünya Y ekseninde dönüş; sz: kanat açıklığı (kuş); tilt: başını eğme. */
  compose(x: number, y: number, z: number, rotY: number, k: number, sz = 1, tilt = 0): void {
    this.e.set(0, rotY, -tilt);
    this.q.setFromEuler(this.e);
    this.m.compose(this.p.set(x, y, z), this.q, this.s.set(k, k, k * sz));
  }
}

interface Hayvan {
  tur: Tur;
  key: number;
  ax: number; az: number;
  /** Dolaşma alanı: kedi/köpek için evin önündeki şerit (ux, uz yönünde ±yayil). */
  ux: number; uz: number; yayil: number; derin: number;
  x: number; z: number; tx: number; tz: number;
  bekle: number; yon: number; renk: number; faz: number;
}

export class AnimalView {
  readonly group = new THREE.Group();
  private meshes = {} as Record<Tur, THREE.InstancedMesh>;
  /** Okunur: deneme ve ekran görüntüsü için. */
  list: Hayvan[] = [];
  private rng: Rng;
  private seenKey = '';
  private sinceRebuild = 99;
  private mat = new Pose();
  static readonly HIDE_VIEW = 55;

  constructor(private world: World) {
    this.rng = new Rng(world.seed ^ 0x51a7);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
    for (const t of TURLER) {
      const m = new THREE.InstancedMesh(model(t), mat, SINIR[t]);
      m.count = 0;
      m.frustumCulled = false;
      m.castShadow = false; // gölge haritası yalnızca şehir değişince güncellenir: hareketli gölge bırakmasın
      if (TINT[t]) m.setColorAt(0, new THREE.Color('#ffffff'));
      this.meshes[t] = m;
      this.group.add(m);
    }
  }

  update(dt: number, time: number, night: number, viewH: number): void {
    const visible = viewH < AnimalView.HIDE_VIEW;
    this.group.visible = visible;
    if (!visible) return;
    const v = this.world.version;
    const key = `${v.buildings}.${v.zones}.${v.terrain}.${v.decor}.${v.trees}.${v.roads}`;
    this.sinceRebuild += dt;
    // Şehir büyürken sık değişir: en fazla 4 sn'de bir yeniden seç
    if (key !== this.seenKey && this.sinceRebuild > 4) { this.seenKey = key; this.sinceRebuild = 0; this.rebuild(); }
    this.step(Math.min(dt, 0.1), time, night);
  }

  /** Hayvanların yerlerini seç; yeri hâlâ uygun olanlar olduğu gibi kalır. */
  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size, seed = w.seed;
    const want: { tur: Tur; key: number; ax: number; az: number; ux: number; uz: number; yayil: number; derin: number; n: number }[] = [];
    const count: Record<Tur, number> = { kedi: 0, kopek: 0, tavuk: 0, inek: 0, kus: 0 };
    const add = (tur: Tur, key: number, ax: number, az: number, n: number, ux = 0, uz = 0, yayil = 0.6, derin = 0.6) => {
      if (count[tur] + n > SINIR[tur]) return;
      count[tur] += n;
      want.push({ tur, key, ax, az, ux, uz, yayil, derin, n });
    };
    // Evlerin önü: kedi ve köpek (her evde değil)
    for (const b of w.buildings.values()) {
      if (b.zone !== Zone.Residential) continue;
      const h = hash2(b.i, b.j, seed + 3);
      if (h > 0.07) continue;
      const [di, dj] = DIRS[b.facing];
      const key = w.idx(b.i, b.j);
      // Ön kenar: evle yol arasındaki şerit, yola paralel
      add(h < 0.04 ? 'kedi' : 'kopek', key, b.i + 0.5 + di * 0.42, b.j + 0.5 + dj * 0.42, 1, dj, di, 0.4, 0.03);
    }
    // Kırsal: boş çayır, yakında küçük ev var ama şehir seyrek
    const rural = (i: number, j: number) => {
      if (tileAt(t, i, j) !== Tile.Grass || w.roads[w.idx(i, j)] || w.zones[w.idx(i, j)] || w.decor[w.idx(i, j)] || w.isPath(i, j) || w.buildingAt(i, j)) return false;
      let homes = 0, dense = 0;
      for (let y = j - 4; y <= j + 4; y++) for (let x = i - 4; x <= i + 4; x++) {
        const b = w.buildingAt(x, y);
        if (!b) continue;
        if (b.zone === Zone.Residential && b.level === 1) homes++;
        if (b.level > 1 || b.zone === Zone.Industrial || b.service) dense++;
      }
      return homes >= 1 && dense <= 2;
    };
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const h = hash2(i, j, seed + 5);
      if (h > 0.05 || !rural(i, j)) continue;
      add(h < 0.025 ? 'inek' : 'tavuk', w.idx(i, j), i + 0.5, j + 0.5, h < 0.025 ? 2 : 4, 0, 0, 0.9, 0.9);
    }
    // Kuşlar: park, süs ağacı ya da orman kenarındaki şehir üstünde küme
    const spots: [number, number, number][] = [];
    for (const b of w.buildings.values()) if (b.service === 'park' || b.service === 'lunapark') spots.push([b.i, b.j, w.idx(b.i, b.j)]);
    for (let k = 0; k < w.decor.length && spots.length < 12; k += 7) if (w.decor[k]) spots.push([k % N, Math.floor(k / N), k]);
    for (const [i, j, k] of spots) if (hash2(i, j, seed + 9) < 0.6) add('kus', k, i + 0.5, j + 0.5, 5, 0, 0, 1.4, 1.4);

    // Var olanları koru, yenileri ekle
    const old = new Map<string, Hayvan[]>();
    for (const a of this.list) { const id = `${a.tur}.${a.key}`; (old.get(id) ?? old.set(id, []).get(id)!).push(a); }
    const next: Hayvan[] = [];
    for (const s of want) {
      const kept = old.get(`${s.tur}.${s.key}`);
      for (let n = 0; n < s.n; n++) {
        if (kept && kept[n]) { next.push(kept[n]); continue; }
        const r = this.rng;
        const x = s.ax + (s.ux ? s.ux * r.range(-s.yayil, s.yayil) : r.range(-0.3, 0.3)), z = s.az + (s.uz ? s.uz * r.range(-s.yayil, s.yayil) : r.range(-0.3, 0.3));
        next.push({ tur: s.tur, key: s.key, ax: s.ax, az: s.az, ux: s.ux, uz: s.uz, yayil: s.yayil, derin: s.derin, x, z, tx: x, tz: z, bekle: r.range(0, 3), yon: r.range(0, 6.28), renk: r.int(0, 3), faz: r.range(0, 6.28) });
      }
    }
    this.list = next;
    for (const tur of TURLER) {
      const tint = TINT[tur];
      if (!tint) continue;
      let n = 0;
      const c = new THREE.Color();
      for (const a of this.list) if (a.tur === tur) this.meshes[tur].setColorAt(n++, c.set(tint[a.renk % tint.length]));
      if (this.meshes[tur].instanceColor) this.meshes[tur].instanceColor!.needsUpdate = true;
    }
  }

  private step(dt: number, time: number, night: number): void {
    const t = this.world.terrain, r = this.rng;
    const counts: Record<Tur, number> = { kedi: 0, kopek: 0, tavuk: 0, inek: 0, kus: 0 };
    const m = this.mat;
    const day = night < 0.5;
    for (const a of this.list) {
      // Gece tavuk kümeste, kuş yuvada
      if (!day && (a.tur === 'tavuk' || a.tur === 'kus')) continue;
      const hz = HAREKET[a.tur];
      let y: number, tilt = 0;
      if (a.tur === 'kus') {
        // Küme halinde daire çizer
        a.faz += dt * hz.hiz / a.yayil;
        const k = (a.renk + 1) * 0.15;
        a.x = a.ax + Math.cos(a.faz) * (a.yayil + k);
        a.z = a.az + Math.sin(a.faz) * (a.yayil + k);
        a.yon = a.faz + Math.PI / 2;
        y = heightAt(t, a.ax, a.az) + 2.2 + a.renk * 0.15 + Math.sin(time * 2 + a.faz) * 0.08;
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(time * 9 + a.faz * 3));
        m.compose(a.x, y, a.z, -a.yon, OLCEK.kus, flap);
        this.meshes.kus.setMatrixAt(counts.kus++, m.m);
        continue;
      }
      if (a.bekle > 0) a.bekle -= dt;
      else {
        const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
        if (d < 0.02) {
          a.bekle = r.range(0.3, 1) * hz.bekle * (a.tur === 'kedi' && !day ? 0.5 : 1);
          if (a.ux || a.uz) { const s = r.range(-a.yayil, a.yayil); a.tx = a.ax + a.ux * s; a.tz = a.az + a.uz * s; }
          else { a.tx = a.ax + r.range(-a.yayil, a.yayil) * 0.5; a.tz = a.az + r.range(-a.derin, a.derin) * 0.5; }
        } else {
          const s = Math.min(d, hz.hiz * dt);
          a.x += (dx / d) * s; a.z += (dz / d) * s;
          a.yon = Math.atan2(dz, dx);
        }
      }
      y = heightAt(t, a.x, a.z);
      // Tavuk yem arar: durunca başını eğer
      if (a.tur === 'tavuk' && a.bekle > 0) tilt = Math.max(0, Math.sin(time * 6 + a.faz)) * 0.5;
      m.compose(a.x, y, a.z, -a.yon, OLCEK[a.tur], 1, tilt);
      this.meshes[a.tur].setMatrixAt(counts[a.tur]++, m.m);
    }
    for (const tur of TURLER) {
      this.meshes[tur].count = counts[tur];
      this.meshes[tur].instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const t of TURLER) { this.meshes[t].geometry.dispose(); this.meshes[t].dispose(); }
  }
}
