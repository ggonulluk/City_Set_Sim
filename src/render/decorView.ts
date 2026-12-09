import * as THREE from 'three';
import { heightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { hash2 } from '../sim/rng';
import { SUS_SIRASI, type SusId } from '../data/suslar';
import { GeoBuilder } from './geo';

/** Bir süs çeşidinin modeli (kare merkezine göre, +z öne bakar). */
type Model = 'cicek0' | 'cicek1' | 'cicek2' | 'susAgaci' | 'caliOrta' | 'caliKol' | 'bank' | 'lambaDirek' | 'lambaBas' | 'isik' | 'cesme' | 'oyun';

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

const MODELS: Model[] = ['cicek0', 'cicek1', 'cicek2', 'susAgaci', 'caliOrta', 'caliKol', 'bank', 'lambaDirek', 'lambaBas', 'isik', 'cesme', 'oyun'];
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
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true });
  private headMat = new THREE.MeshBasicMaterial({ color: DARK.clone() });
  private glowMat = new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  /** Bu yükseklikten (kamera görüş yüksekliği) sonra süsler gizlenir. */
  static readonly HIDE_VIEW = 70;

  constructor(private world: World) {}

  update(night: number, viewH: number): void {
    this.group.visible = viewH < DecorView.HIDE_VIEW;
    const v = this.world.version;
    if (v.decor !== this.seen.d || v.terrain !== this.seen.t || v.roads !== this.seen.r || v.paths !== this.seen.p) {
      this.seen = { d: v.decor, t: v.terrain, r: v.roads, p: v.paths };
      this.rebuild();
    }
    this.headMat.color.copy(DARK).lerp(WARM, night);
    this.glowMat.opacity = night * 0.35;
    const glow = this.meshes.get('isik');
    if (glow) glow.visible = night > 0.05;
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size;
    const list = new Map<Model, THREE.Matrix4[]>();
    const put = (m: Model, x: number, z: number, rot = 0, s = 1) => {
      const mat = new THREE.Matrix4().makeRotationY(rot).scale(new THREE.Vector3(s, s, s)).setPosition(x, heightAt(t, x, z), z);
      (list.get(m) ?? list.set(m, []).get(m)!).push(mat);
    };
    const id = (i: number, j: number): SusId | null => w.decorAt(i, j);
    // Bank ve lamba yola, patikaya dönsün: o yöndeki kenara yaslanır
    const faceTo = (i: number, j: number): number => {
      for (let d = 0; d < 4; d++) { const [di, dj] = DIRS[d]; if (w.isRoad(i + di, j + dj) || w.isPath(i + di, j + dj)) return d; }
      return -1;
    };
    for (let k = 0; k < w.decor.length; k++) {
      if (!w.decor[k]) continue;
      const i = k % N, j = (k - i) / N;
      const kind = SUS_SIRASI[w.decor[k] - 1];
      const cx = i + 0.5, cz = j + 0.5;
      const h = hash2(i, j, 77);
      const onPath = w.isPath(i, j);
      switch (kind) {
        case 'cicek': put(`cicek${Math.floor(h * 3) as 0 | 1 | 2}`, cx, cz, Math.floor(h * 4) * Math.PI / 2); break;
        case 'susAgaci': put('susAgaci', cx + (h - 0.5) * 0.2, cz, h * 6, 0.9 + h * 0.3); break;
        case 'cali': {
          put('caliOrta', cx, cz);
          DIRS.forEach(([di, dj], d) => { if (id(i + di, j + dj) === 'cali') put('caliKol', cx, cz, -d * Math.PI / 2); });
          break;
        }
        case 'bank': case 'lamba': {
          // Patikanın üstündeyse kenara; yanında yol/patika varsa o kenara, ona bakarak
          const d = onPath ? 0 : faceTo(i, j);
          const off = onPath ? 0.4 : 0.32;
          const [di, dj] = d >= 0 ? DIRS[d] : [0, 0];
          const x = cx + (onPath ? 0 : di * off), z = cz + (onPath ? -off : dj * off);
          // Model +z'ye bakar; d yönüne döndür (lambada kol yola uzansın: kol +x'te)
          const face = d >= 0 ? Math.atan2(di, dj) : 0;
          if (kind === 'bank') put('bank', x, z, onPath ? 0 : face);
          else {
            const arm = onPath ? 0 : face - Math.PI / 2;
            put('lambaDirek', x, z, arm); put('lambaBas', x, z, arm); put('isik', x, z, arm);
          }
          break;
        }
        case 'cesme': put('cesme', cx, cz); break;
        case 'oyun': put('oyun', cx, cz, Math.floor(h * 4) * Math.PI / 2); break;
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
    this.mat.dispose(); this.headMat.dispose(); this.glowMat.dispose();
  }
}
