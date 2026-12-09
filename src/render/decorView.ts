import * as THREE from 'three';
import { deckHeightAt, heightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { hash2 } from '../sim/rng';
import { SUS_SIRASI, type SusId } from '../data/suslar';
import { GeoBuilder, SurfaceQuads } from './geo';

/** Bir süs çeşidinin modeli (kare merkezine göre, +z öne bakar). */
type Model = 'cicek0' | 'cicek1' | 'cicek2' | 'susAgaci' | 'caliOrta' | 'caliKol' | 'bank' | 'lambaDirek' | 'lambaBas' | 'isik' | 'cesme' | 'oyun'
  | 'kafe' | 'kiyiKenar' | 'semsiye0' | 'semsiye1' | 'semsiye2' | 'havlu' | 'yatan' | 'yuzen';

const SEMSIYE = ['#ff6b5a', '#3fa9f5', '#ffd23f'];

const FLOWER = ['#ff5d7a', '#ffd23f', '#b57bff'];

function model(m: Model): THREE.BufferGeometry {
  const g = new GeoBuilder();
  switch (m) {
    case 'cicek0': case 'cicek1': case 'cicek2': {
      const c = FLOWER[Number(m[5])];
      g.box(0.56, 0.06, 0.56, 0, 0, 0, '#8a6a4a').box(0.48, 0.03, 0.48, 0, 0.06, 0, '#5c8f3a');
      for (let a = 0; a < 9; a++) {
        const x = ((a % 3) - 1) * 0.15, z = (Math.floor(a / 3) - 1) * 0.15;
        g.add(new THREE.IcosahedronGeometry(0.045, 0).translate(x, 0.12, z), a === 4 ? '#ffffff' : c);
      }
      break;
    }
    case 'susAgaci':
      g.cylinder(0.035, 0.28, 0, 0, 0, '#7a5534', 6);
      g.add(new THREE.IcosahedronGeometry(0.2, 0).scale(1, 0.85, 1).translate(0, 0.38, 0), '#ffa9c8');
      g.add(new THREE.IcosahedronGeometry(0.12, 0).translate(0.1, 0.48, 0.05), '#ffc3da');
      break;
    case 'caliOrta':
      g.box(0.22, 0.2, 0.22, 0, 0, 0, '#3f8a3a');
      break;
    case 'caliKol': // merkezden +x yönüne yarım kare
      g.box(0.4, 0.18, 0.18, 0.25, 0, 0, '#46943f');
      break;
    case 'bank':
      g.box(0.36, 0.03, 0.12, 0, 0.1, 0, '#a8693a').box(0.36, 0.1, 0.025, 0, 0.13, -0.06, '#a8693a');
      g.box(0.025, 0.1, 0.1, -0.15, 0, 0, '#3a3f45').box(0.025, 0.1, 0.1, 0.15, 0, 0, '#3a3f45');
      break;
    case 'lambaDirek':
      g.cylinder(0.018, 0.55, 0, 0, 0, '#3a4048', 6).box(0.14, 0.02, 0.03, 0.05, 0.55, 0, '#3a4048');
      break;
    case 'lambaBas':
      g.box(0.08, 0.04, 0.08, 0.1, 0.51, 0, '#ffffff');
      break;
    case 'isik': // gece yere düşen ışık halkası
      return new THREE.CircleGeometry(0.42, 16).rotateX(-Math.PI / 2).translate(0.1, 0.02, 0);
    case 'cesme':
      g.cylinder(0.36, 0.1, 0, 0, 0, '#d9d4c7', 10).cylinder(0.31, 0.02, 0, 0.09, 0, '#4fb3e8', 10);
      g.cylinder(0.06, 0.24, 0, 0.1, 0, '#d9d4c7', 6).cylinder(0.13, 0.04, 0, 0.3, 0, '#d9d4c7', 8);
      g.add(new THREE.IcosahedronGeometry(0.07, 0).scale(1, 1.6, 1).translate(0, 0.4, 0), '#a8dcf7');
      break;
    case 'kafe':
      g.box(0.36, 0.28, 0.26, -0.2, 0, -0.22, '#fff4dc').panel(0.2, 0.12, -0.2, 0.08, -0.089, '#5a3a24');
      g.add(new THREE.BoxGeometry(0.42, 0.03, 0.14).rotateX(0.35).translate(-0.2, 0.27, -0.05), '#e3402f');
      for (const [x, z] of [[0.18, -0.1], [0.12, 0.25], [-0.2, 0.22]]) {
        g.cylinder(0.08, 0.012, x, 0.13, z, '#ffffff', 10).cylinder(0.008, 0.13, x, 0, z, '#8a8f96', 4);
        g.cylinder(0.006, 0.34, x, 0.13, z, '#8a8f96', 4).add(new THREE.ConeGeometry(0.15, 0.07, 8).translate(x, 0.5, z), '#2fae8f');
        g.box(0.05, 0.07, 0.05, x + 0.1, 0, z, '#a8693a');
      }
      break;
    case 'kiyiKenar': // taş rıhtım kenarı: +x boyunca bir kare
      g.box(1, 0.5, 0.1, 0, -0.44, 0, '#a9a397').box(1, 0.02, 0.12, 0, 0.06, 0, '#c9c3b6');
      break;
    case 'semsiye0': case 'semsiye1': case 'semsiye2':
      g.cylinder(0.01, 0.32, 0, 0, 0, '#f2f2f2', 4);
      g.add(new THREE.ConeGeometry(0.2, 0.08, 8).translate(0, 0.34, 0), SEMSIYE[Number(m[7])]);
      break;
    case 'havlu':
      g.box(0.12, 0.008, 0.26, 0, 0, 0, '#ffffff');
      break;
    case 'yatan': // havluda güneşlenen kişi
      g.box(0.06, 0.035, 0.18, 0, 0.008, 0.01, '#f0b98c').box(0.065, 0.04, 0.06, 0, 0.008, -0.03, '#3fa9f5');
      g.add(new THREE.IcosahedronGeometry(0.03, 0).translate(0, 0.03, 0.12), '#c98a5a');
      break;
    case 'yuzen': // suda baş + simit
      g.add(new THREE.IcosahedronGeometry(0.035, 0).translate(0, 0.04, 0), '#c98a5a');
      g.add(new THREE.TorusGeometry(0.06, 0.022, 5, 10).rotateX(Math.PI / 2), '#ff6b5a');
      break;
    case 'oyun':
      g.box(0.8, 0.02, 0.8, 0, 0, 0, '#e8c48a'); // kum zemin
      // Kaydırak: merdiven kulesi + eğik kayak
      g.box(0.14, 0.32, 0.14, -0.22, 0.02, -0.18, '#ff7a45').box(0.16, 0.03, 0.16, -0.22, 0.34, -0.18, '#ffd23f');
      g.add(new THREE.BoxGeometry(0.12, 0.025, 0.42).rotateX(0.75).translate(-0.22, 0.18, 0.08), '#3fa9f5');
      // Salıncak: iki direk, üst kiriş, iki oturak
      g.box(0.025, 0.36, 0.025, 0.08, 0.02, 0.2, '#5a6470').box(0.025, 0.36, 0.025, 0.36, 0.02, 0.2, '#5a6470');
      g.box(0.3, 0.025, 0.025, 0.22, 0.37, 0.2, '#5a6470');
      g.box(0.07, 0.015, 0.05, 0.16, 0.12, 0.2, '#ff5d7a').box(0.07, 0.015, 0.05, 0.28, 0.12, 0.2, '#57c76a');
      break;
  }
  return g.build();
}

const MODELS: Model[] = ['cicek0', 'cicek1', 'cicek2', 'susAgaci', 'caliOrta', 'caliKol', 'bank', 'lambaDirek', 'lambaBas', 'isik', 'cesme', 'oyun', 'kafe', 'kiyiKenar', 'semsiye0', 'semsiye1', 'semsiye2', 'havlu', 'yatan', 'yuzen'];
/** Yalnızca gündüz plaj saatlerinde görünen modeller. */
const PLAJ_INSAN: Model[] = ['yatan', 'yuzen'];
const PAVE = [new THREE.Color('#d6ccba'), new THREE.Color('#c7bba6')];
const QUAY = [new THREE.Color('#b7b1a4'), new THREE.Color('#a59f92')];
const SAND = [new THREE.Color('#f3e0a8'), new THREE.Color('#efd89a')];
const ZEBRA = new THREE.Color('#f7f7f2');
const DIRS: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const DARK = new THREE.Color('#d8d4c8');
const WARM = new THREE.Color('#ffd58a');

/**
 * Süs öğeleri: çeşit başına tek InstancedMesh (yüzlerce süs birkaç çizim çağrısı).
 * Uzaktan bakınca gizlenir: küçük oldukları için görünmez, çizmek boşa iş.
 */
export class DecorView {
  readonly group = new THREE.Group();
  private meshes = new Map<Model, THREE.InstancedMesh>();
  private seen = { d: -1, t: -1, r: -1, p: -1 };
  /** Zemin kaplaması (meydan, kıyı, plaj) ve yaya geçidi çizgileri. */
  private groundMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  private zebraMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
  /** Yüzenlerin yeri ve dalgalanma evresi (her karede sallanır). */
  private swimmers: { x: number; z: number; ph: number }[] = [];
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true });
  private headMat = new THREE.MeshBasicMaterial({ color: DARK.clone() });
  private glowMat = new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  /** Bu yükseklikten (kamera görüş yüksekliği) sonra süsler gizlenir. */
  static readonly HIDE_VIEW = 70;

  constructor(private world: World) {
    this.groundMesh.receiveShadow = this.zebraMesh.receiveShadow = true;
    this.group.add(this.groundMesh, this.zebraMesh);
  }

  update(night: number, viewH: number, hour = 12, time = 0): void {
    // Zemin uzaktan da görünür (alanı kaplar); küçük süsler gizlenir
    const near = viewH < DecorView.HIDE_VIEW;
    for (const m of this.meshes.values()) m.visible = near;
    const v = this.world.version;
    if (v.decor !== this.seen.d || v.terrain !== this.seen.t || v.roads !== this.seen.r || v.paths !== this.seen.p) {
      this.seen = { d: v.decor, t: v.terrain, r: v.roads, p: v.paths };
      this.rebuild();
    }
    this.headMat.color.copy(DARK).lerp(WARM, night);
    this.glowMat.opacity = night * 0.35;
    const glow = this.meshes.get('isik');
    if (glow) glow.visible = near && night > 0.05;
    // Plaj saati: gündüz insanlar yüzer ve güneşlenir
    const beach = near && hour >= 9 && hour < 19 && night < 0.3;
    for (const m of PLAJ_INSAN) { const x = this.meshes.get(m); if (x) x.visible = beach; }
    const sw = this.meshes.get('yuzen');
    if (beach && sw) {
      const mat = new THREE.Matrix4();
      const wl = this.world.terrain.waterLevel;
      this.swimmers.forEach((s, n) => {
        const dx = Math.sin(time * 0.3 + s.ph) * 0.15, dz = Math.cos(time * 0.23 + s.ph) * 0.15;
        mat.makeTranslation(s.x + dx, wl - 0.02 + Math.sin(time * 2 + s.ph) * 0.012, s.z + dz);
        sw.setMatrixAt(n, mat);
      });
      sw.instanceMatrix.needsUpdate = true;
    }
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size;
    const list = new Map<Model, THREE.Matrix4[]>();
    const put = (m: Model, x: number, z: number, rot = 0, s = 1, y = heightAt(t, x, z)) => {
      const mat = new THREE.Matrix4().makeRotationY(rot).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z);
      (list.get(m) ?? list.set(m, []).get(m)!).push(mat);
    };
    const id = (i: number, j: number): SusId | null => w.decorAt(i, j);
    // Bank ve lamba yola, patikaya dönsün: o yöndeki kenara yaslanır
    const faceTo = (i: number, j: number): number => {
      for (let d = 0; d < 4; d++) { const [di, dj] = DIRS[d]; if (w.isRoad(i + di, j + dj) || w.isPath(i + di, j + dj)) return d; }
      return -1;
    };
    // Zemin kaplaması: kareyi 2×2 desenle döşe
    const gq = new SurfaceQuads((x, z) => heightAt(t, x, z));
    const zq = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    this.swimmers = [];
    for (let k = 0; k < w.ground.length; k++) {
      if (!w.ground[k]) continue;
      const i = k % N, j = (k - i) / N;
      const kind = SUS_SIRASI[w.ground[k] - 1];
      const pal = kind === 'plaj' ? SAND : kind === 'kiyi' ? QUAY : PAVE;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++)
        gq.quad(i + a / 2, j + b / 2, i + (a + 1) / 2, j + (b + 1) / 2, 0.032, pal[(a + b + (kind === 'plaj' ? 0 : i + j)) % 2], 2);
      const h = hash2(i, j, 91);
      if (kind === 'kiyi') {
        // Suya bakan kenarlara taş rıhtım
        DIRS.forEach(([di, dj]) => {
          if (!w.inBounds(i + di, j + dj) || w.terrain.tiles[w.idx(i + di, j + dj)] !== 0) return;
          const x = i + 0.5 + di * 0.46, z = j + 0.5 + dj * 0.46;
          // Kıyı yamaçtır: kenar suyun içine gömülmesin, rıhtım karenin yüksekliğinde dursun
          put('kiyiKenar', x, z, di ? Math.PI / 2 : 0, 1, Math.max(heightAt(t, i + 0.5, j + 0.5), t.waterLevel + 0.1));
        });
      }
      if (kind === 'plaj') {
        if (h < 0.5) {
          const ox = (h - 0.25) * 0.8, oz = (hash2(i, j, 92) - 0.5) * 0.4;
          put(`semsiye${Math.floor(h * 6) as 0 | 1 | 2}`, i + 0.5 + ox, j + 0.5 + oz);
          put('havlu', i + 0.5 + ox + 0.16, j + 0.5 + oz, h * 3);
          put('yatan', i + 0.5 + ox + 0.16, j + 0.5 + oz, h * 3);
        }
        // Suya bitişikse biri yüzüyor
        if (h > 0.2 && h < 0.75) for (const [di, dj] of DIRS) {
          if (!w.inBounds(i + di, j + dj) || w.terrain.tiles[w.idx(i + di, j + dj)] !== 0) continue;
          const x = i + 0.5 + di * 0.9, z = j + 0.5 + dj * 0.9;
          this.swimmers.push({ x, z, ph: h * 40 });
          put('yuzen', x, z);
          break;
        }
      }
    }
    // Yaya geçidi: yolun gidişine paralel beyaz çubuklar, yol boyunca dizili
    for (let k = 0; k < w.crossings.length; k++) {
      if (!w.crossings[k]) continue;
      const i = k % N, j = (k - i) / N;
      if (!w.isRoad(i, j) || w.isJunction(i, j)) continue;
      const ew = w.isRoad(i + 1, j) || w.isRoad(i - 1, j);
      for (let b = 0; b < 5; b++) {
        const a0 = 0.12 + b * 0.16, a1 = a0 + 0.09;
        if (ew) zq.quad(i + 0.34, j + a0, i + 0.66, j + a1, 0.05, ZEBRA);
        else zq.quad(i + a0, j + 0.34, i + a1, j + 0.66, 0.05, ZEBRA);
      }
    }
    this.groundMesh.geometry.dispose();
    this.groundMesh.geometry = gq.toGeometry();
    this.zebraMesh.geometry.dispose();
    this.zebraMesh.geometry = zq.toGeometry();

    for (let k = 0; k < w.decor.length; k++) {
      if (!w.decor[k]) continue;
      const i = k % N, j = (k - i) / N;
      const kind = SUS_SIRASI[w.decor[k] - 1];
      const cx = i + 0.5, cz = j + 0.5;
      const h = hash2(i, j, 77);
      const onPath = w.isPath(i, j);
      // Oyuncunun döndürmesi (↻): kendiliğinden yönün üstüne çeyrek turlar
      const rot = w.decorRot[k], extra = rot * Math.PI / 2;
      switch (kind) {
        case 'cicek': put(`cicek${Math.floor(h * 3) as 0 | 1 | 2}`, cx, cz, Math.floor(h * 4) * Math.PI / 2 + extra); break;
        case 'susAgaci': put('susAgaci', cx + (h - 0.5) * 0.2, cz, h * 6 + extra, 0.9 + h * 0.3); break;
        case 'cali': {
          put('caliOrta', cx, cz);
          DIRS.forEach(([di, dj], d) => { if (id(i + di, j + dj) === 'cali') put('caliKol', cx, cz, -d * Math.PI / 2); });
          break;
        }
        case 'bank': case 'lamba': {
          // Patikanın üstündeyse kenara; yanında yol/patika varsa o kenara, ona bakarak
          // Patikada: kenara, patikaya bakarak. Döndürünce başka kenara geçer.
          const d0 = onPath ? 3 : faceTo(i, j);
          const d = d0 < 0 && !rot ? -1 : (Math.max(d0, 0) + rot) % 4;
          const off = onPath ? 0.4 : 0.32;
          const [di, dj] = d >= 0 ? DIRS[d] : [0, 0];
          const x = cx + di * off, z = cz + dj * off;
          // Model +z'ye bakar; d yönüne döndür (lambada kol yola uzansın: kol +x'te). Patikada içe baksın.
          const face = d < 0 ? 0 : onPath ? Math.atan2(-di, -dj) : Math.atan2(di, dj);
          if (kind === 'bank') put('bank', x, z, face);
          else {
            const arm = face - Math.PI / 2;
            put('lambaDirek', x, z, arm); put('lambaBas', x, z, arm); put('isik', x, z, arm);
          }
          break;
        }
        case 'cesme': put('cesme', cx, cz, extra); break;
        case 'oyun': put('oyun', cx, cz, Math.floor(h * 4) * Math.PI / 2 + extra); break;
        case 'kafe': {
          // Kafe yola ya da suya baksın (masalar önde)
          const d = faceTo(i, j);
          put('kafe', cx, cz, (d >= 0 ? Math.atan2(DIRS[d][0], DIRS[d][1]) : Math.floor(h * 4) * Math.PI / 2) + extra);
          break;
        }
      }
    }
    for (const m of MODELS) {
      const mats = list.get(m) ?? [];
      let mesh = this.meshes.get(m);
      if (mesh && mesh.instanceMatrix.count < mats.length) { this.group.remove(mesh); mesh.dispose(); mesh = undefined; }
      if (!mesh) {
        if (!mats.length) continue;
        const cap = Math.max(32, mats.length * 2);
        const mat = m === 'lambaBas' ? this.headMat : m === 'isik' ? this.glowMat : this.mat;
        mesh = new THREE.InstancedMesh(model(m), mat, cap);
        mesh.castShadow = m !== 'isik' && m !== 'lambaBas';
        mesh.receiveShadow = m !== 'isik';
        mesh.frustumCulled = false;
        this.meshes.set(m, mesh);
        this.group.add(mesh);
      }
      mats.forEach((x, n) => mesh!.setMatrixAt(n, x));
      mesh.count = mats.length;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const m of this.meshes.values()) { m.geometry.dispose(); m.dispose(); }
    this.groundMesh.geometry.dispose(); this.zebraMesh.geometry.dispose();
    this.mat.dispose(); this.headMat.dispose(); this.glowMat.dispose();
  }
}
