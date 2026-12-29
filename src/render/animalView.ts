import * as THREE from 'three';
import { Tile, tileAt } from '../sim/terrain';
import { surfaceY } from './smoothTerrain';
import { terasUst } from './teras';
import { DIRS, Zone, type World } from '../sim/world';
import { hash2, Rng } from '../sim/rng';
import { ANIMAL_GAIT, addWalkAttr, animalModel, walkMaterial } from './figures';
import { gfx } from './quality';
import { agacIzgara, pencere } from '../sim/orman';
import { yakinlik } from '../sim/refah';
import { GeoBuilder } from './geo';
import { KEDI_SERIT, kediEviYeri } from './kediEvi';
import { SUS_SIRASI } from '../data/suslar';

/**
 * Sokak hayvanları (Not 13): yalnızca görüntü, simülasyona yük yok.
 * Kedi ve köpek evlerin önünde, tavuk ve inek şehrin kırsal kıyısında, kuşlar park ve ağaç üstünde.
 * Yerler kareye bağlı sabit karmayla seçilir: şehir büyüdükçe hayvanlar zıplamaz, yalnızca yenileri eklenir.
 */
type Tur = 'kedi' | 'kopek' | 'tavuk' | 'inek' | 'kus' | 'sincap';
const TURLER: Tur[] = ['kedi', 'kopek', 'tavuk', 'inek', 'kus', 'sincap'];
const SINIR: Record<Tur, number> = { kedi: 48, kopek: 18, tavuk: 32, inek: 18, kus: 45, sincap: 14 };
/** Sınırın bu kadarı kedi evlerinin kedilerine ayrılı (SORULAR 245); ev başına en çok üç. */
const EV_KEDISI = 24;
/** Orman hayvanları (Not 117): kuş kümesi sayısı, ormanın sıklığı (5×5'te ağaçlı kare), şehre uzaklık. */
const ORMAN = { kus: 3, sik: 18, kenar: 8, yakin: 12 };
/** Hız (kare/sn) ve dolaşma yarıçapı. */
const HAREKET: Record<Tur, { hiz: number; bekle: number }> = {
  kedi: { hiz: 0.25, bekle: 4 }, kopek: { hiz: 0.45, bekle: 2.5 }, tavuk: { hiz: 0.3, bekle: 0.8 }, inek: { hiz: 0.08, bekle: 5 }, kus: { hiz: 0.7, bekle: 0 }, sincap: { hiz: 0.6, bekle: 1.6 },
};
/** Çizgi film ölçeği: gerçek oranda kareye göre görünmeyecek kadar küçük kalırlar. */
/** Ölçek: insan (yaya) ~0,145 kare boyunda. Kedi, köpek, tavuk insanın yarısı kadar; inek insan boyunda (Not 20). */
const OLCEK: Record<Tur, number> = { kedi: 0.75, kopek: 0.65, tavuk: 0.75, inek: 0.8, kus: 0.9, sincap: 1.2 };
const TINT: Partial<Record<Tur, string[]>> = {
  kedi: ['#f0a050', '#8a8a8a', '#3a3a3a', '#f2ede4'],
  kopek: ['#b07a46', '#e8dcc8', '#5a4030', '#d9a066'],
};

/** Kuş modeli (+x'e bakar). Öteki hayvanlar render/figures.ts `animalModel`. */
function birdModel(): THREE.BufferGeometry {
  return new GeoBuilder().box(0.05, 0.02, 0.025, 0, 0, 0, '#4a5565').box(0.02, 0.006, 0.12, -0.005, 0.012, 0, '#5d6a7c').build();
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
  /** Zemin kaplamasının kalınlığı (kedi evi meydandaysa patileri taşa gömülmesin). */
  yuk: number;
}

export class AnimalView {
  readonly group = new THREE.Group();
  private meshes = {} as Record<Tur, THREE.InstancedMesh>;
  /** Örnek başına (faz, yürüyor) yürüyüş özniteliği (kuş hariç). */
  private walk: Partial<Record<Tur, THREE.InstancedBufferAttribute>> = {};
  /** Okunur: deneme ve ekran görüntüsü için. */
  list: Hayvan[] = [];
  private rng: Rng;
  private seenKey = '';
  private sinceRebuild = 99;
  private mat = new Pose();
  static readonly HIDE_VIEW = 55;

  constructor(private world: World) {
    this.rng = new Rng(world.seed ^ 0x51a7);
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
    for (const t of TURLER) {
      // Görsel paket 3: kedi, köpek, tavuk, inek yuvarlak ve yürüyen (render/figures.ts); kuş eskisi gibi
      const m = t === 'kus' ? new THREE.InstancedMesh(birdModel(), mat(), SINIR[t]) : new THREE.InstancedMesh(animalModel(t), walkMaterial(mat(), ANIMAL_GAIT[t]), SINIR[t]);
      if (t !== 'kus') this.walk[t] = addWalkAttr(m);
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
    const want: { tur: Tur; key: number; ax: number; az: number; ux: number; uz: number; yayil: number; derin: number; n: number; renk?: number; yuk?: number }[] = [];
    const count: Record<Tur, number> = { kedi: 0, kopek: 0, tavuk: 0, inek: 0, kus: 0, sincap: 0 };
    const add = (tur: Tur, key: number, ax: number, az: number, n: number, ux = 0, uz = 0, yayil = 0.6, derin = 0.6, renk?: number, yuk = 0) => {
      if (count[tur] + n > (tur === 'kedi' && renk === undefined ? SINIR.kedi - EV_KEDISI : SINIR[tur])) return;
      count[tur] += n;
      want.push({ tur, key, ax, az, ux, uz, yayil, derin, n, renk, yuk });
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
    // Kedi evi: önünde her biri kendi şeridinde, ayrı renkte kediler (sokak kedilerinin payından yemez)
    const evler: number[] = [], evNo = SUS_SIRASI.indexOf('kediEvi') + 1;
    for (let k = 0; k < w.decor.length; k++) if (w.decor[k] === evNo) evler.push(k);
    const basina = Math.max(1, Math.min(3, Math.floor(EV_KEDISI / Math.max(1, evler.length))));
    for (const k of evler.slice(0, EV_KEDISI)) for (let c = 0; c < basina; c++) {
      const i = k % N, j = Math.floor(k / N), e = kediEviYeri(w, i, j), on = (w.isPath(i, j) ? KEDI_SERIT.onPatika : KEDI_SERIT.on)[c];
      // Anahtar yönü de taşır: ev döndürülünce kediler yeni önüne geçer
      add('kedi', k + N * N * (1 + c + 3 * w.decorRot[k]), e.x + Math.sin(e.yon) * on, e.z + Math.cos(e.yon) * on, 1, Math.cos(e.yon), -Math.sin(e.yon), KEDI_SERIT.yari, 0, (Math.floor(hash2(i, j, seed + 13) * 4) + c) % 4, w.ground[k] ? 0.032 : 0);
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
    // Orman (Not 117): şehre yakın sık ormanın üstünde kuşlar, kenarındaki boş çayırda sincaplar
    const agac = agacIzgara(w), sik = pencere(N, agac), yapi = new Uint8Array(N * N);
    for (const b of w.buildings.values()) yapi[w.idx(b.i, b.j)] = 1;
    const yakin = yakinlik(N, yapi), kusYer: number[] = [], sincapYer: number[] = [];
    for (let k = 0; k < N * N; k++) {
      const i = k % N, j = Math.floor(k / N);
      if (!yakin(i, j, ORMAN.yakin)) continue;
      if (agac[k]) { if (sik(i, j, 2) >= ORMAN.sik) kusYer.push(k); }
      else if (sik(i, j, 2) >= ORMAN.kenar && t.tiles[k] === Tile.Grass && w.editGuard.treeOk(i, j)) sincapYer.push(k);
    }
    const sec = (l: number[], n: number) => l.map((k) => [hash2(k % N, Math.floor(k / N), seed + 11), k]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
    for (const k of sec(kusYer, ORMAN.kus)) add('kus', k, (k % N) + 0.5, Math.floor(k / N) + 0.5, 5, 0, 0, 1.4, 1.4);
    for (const k of sec(sincapYer, SINIR.sincap)) add('sincap', k, (k % N) + 0.5, Math.floor(k / N) + 0.5, 1, 0, 0, 0.8, 0.8);
    // Kuşlar: park, süs ağacı ya da orman kenarındaki şehir üstünde küme
    const spots: [number, number, number][] = [];
    for (const b of w.buildings.values()) if (b.service === 'park' || b.service === 'lunapark') spots.push([b.i, b.j, w.idx(b.i, b.j)]);
    for (let k = 0; k < w.decor.length && spots.length < 12; k += 7) if (w.decor[k] && !w.tekneVar(k)) spots.push([k % N, Math.floor(k / N), k]);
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
        next.push({ tur: s.tur, key: s.key, ax: s.ax, az: s.az, ux: s.ux, uz: s.uz, yayil: s.yayil, derin: s.derin, x, z, tx: x, tz: z, bekle: r.range(0, 3), yon: r.range(0, 6.28), renk: s.renk ?? r.int(0, 3), yuk: s.yuk ?? 0, faz: r.range(0, 6.28) });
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
    const counts: Record<Tur, number> = { kedi: 0, kopek: 0, tavuk: 0, inek: 0, kus: 0, sincap: 0 };
    const m = this.mat;
    const day = night < 0.5;
    for (const a of this.list) {
      // Gece tavuk kümeste, kuş yuvada
      if (!day && (a.tur === 'tavuk' || a.tur === 'kus' || a.tur === 'sincap')) continue;
      const hz = HAREKET[a.tur];
      let y: number, tilt = 0;
      if (a.tur === 'kus') {
        // Küme halinde daire çizer
        a.faz += dt * hz.hiz / a.yayil;
        const k = (a.renk + 1) * 0.15;
        a.x = a.ax + Math.cos(a.faz) * (a.yayil + k);
        a.z = a.az + Math.sin(a.faz) * (a.yayil + k);
        a.yon = a.faz + Math.PI / 2;
        y = surfaceY(t, a.ax, a.az) + 2.2 + a.renk * 0.15 + Math.sin(time * 2 + a.faz) * 0.08;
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
      y = Math.max(surfaceY(t, a.x, a.z), terasUst(this.world, a.x, a.z) ?? -Infinity) + a.yuk;
      // Tavuk yem arar: durunca başını eğer
      if (a.tur === 'tavuk' && a.bekle > 0) tilt = Math.max(0, Math.sin(time * 6 + a.faz)) * 0.5;
      m.compose(a.x, y, a.z, -a.yon, OLCEK[a.tur], 1, tilt);
      this.walk[a.tur]?.setXY(counts[a.tur], a.key * 1.37 + a.renk, a.bekle > 0 || dt === 0 || !gfx.walk ? 0 : 1);
      this.meshes[a.tur].setMatrixAt(counts[a.tur]++, m.m);
    }
    for (const tur of TURLER) {
      this.meshes[tur].count = counts[tur];
      this.meshes[tur].instanceMatrix.needsUpdate = true;
      const w = this.walk[tur]; if (w) w.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const t of TURLER) { this.meshes[t].geometry.dispose(); (this.meshes[t].material as THREE.Material).dispose(); this.meshes[t].dispose(); }
  }
}
