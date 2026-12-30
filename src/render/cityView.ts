import { islakYol } from './islakYol';
import { gercekKareler, YerTarama } from '../sim/yerIpucu';
import type { HizmetId } from '../data/hizmetler';
import { ERISIM_METIN } from '../data/refah';
import type { ErisimAlan } from '../sim/refah';
import * as THREE from 'three';
import { deckHeightAt, heightAt } from '../sim/terrain';
import { TERAS } from '../data/suslar';
import { DIRS, Zone, type World } from '../sim/world';
import { SurfaceQuads } from './geo';
import { acilirYapilari, aciklikBicim, aciklikKareleri, ayaksiz, kopruAcikliklari, kopruYapilari } from './kopru';
import { KAPSAM_BILGI, type Kapsam } from '../data/hizmetler';
import { BANKET, OTOYOL, YOKUS, YOLLAR } from '../data/yollar';

/** Tek yön kodunun yönü (Not 90; sim/tekYon.ts): 1 +i, 2 −i, 3 +j, 4 −j. */
const TEK_OK: Record<number, [number, number]> = { 1: [1, 0], 2: [-1, 0], 3: [0, 1], 4: [0, -1] };
import { kareEgimi } from '../sim/yokus';

export const COL = {
  gol: new THREE.Color('#3fa9e8'),
  bike: new THREE.Color('#3fae5a'),
  bikePath: new THREE.Color('#78b98a'),
  cableReach: new THREE.Color('#5fb7ff'),
  koy: new THREE.Color('#f2ff5c'),
  /** İstek kartının gösterdiği yer (SORULAR 277). */
  istek: new THREE.Color('#ff8a00'),
  /** Danışmanın gösterdiği dar yol: trafik haritasının ve bölgelerin renklerinden ayrı. */
  darYol: new THREE.Color('#c81dff'),
  gercek: new THREE.Color('#ff9a1f'),
  cutRoad: new THREE.Color('#ff8a3d'),
  asphalt: new THREE.Color('#50565d'),
  bridge: new THREE.Color('#6b6f75'),
  stripe: new THREE.Color('#f4ecc9'),
  yellow: new THREE.Color('#f2c230'),
  median: new THREE.Color('#6fbf4f'),
  curb: new THREE.Color('#e2ded4'),
  banket: new THREE.Color('#ecebe6'),
  banketDikme: new THREE.Color('#d0563c'),
  free: new THREE.Color('#3ccf4e'),
  busy: new THREE.Color('#f5c518'),
  jam: new THREE.Color('#e8412c'),
  sidewalk: new THREE.Color('#cfccc3'),
  pillar: new THREE.Color('#a39f96'),
  path: new THREE.Color('#ddd0b0'),
  pathEdge: new THREE.Color('#bfb08c'),
  wood: new THREE.Color('#a8825a'),
  driveway: new THREE.Color('#8e8b85'),
  zone: {
    [Zone.Residential]: new THREE.Color('#5fd36b'),
    [Zone.Commercial]: new THREE.Color('#4aa8f0'),
    [Zone.Industrial]: new THREE.Color('#f2c53d'),
  } as Record<number, THREE.Color>,
  ok: new THREE.Color('#ffffff'),
  bad: new THREE.Color('#ff5a4f'),
};

/** Çağa göre yol renkleri (Not 2, 40): 1900'de taş döşeme, soluk çizgi. Yeni CityView kurulurken COL'a yazılır. */
const ERA_COL: Record<string, Partial<Record<'asphalt' | 'stripe' | 'yellow' | 'bridge' | 'sidewalk', string>>> = {
  gunumuz: { asphalt: '#50565d', stripe: '#f4ecc9', yellow: '#f2c230', bridge: '#6b6f75', sidewalk: '#cfccc3' },
  '1900': { asphalt: '#857a6c', stripe: '#958a7b', yellow: '#958a7b', bridge: '#8a6f52', sidewalk: '#c9bda6' },
};

const SIDE = 0.12;

/** Yollar ve bölge zeminleri. Dünya değiştikçe (version) yeniden kurulur. */
/** SORULAR 309: serit true, gece 1 olursa eski görünüm döner. gece: gece yarısı boyanın kalan parlaklığı. */
export const BOLGE_BOYA = { serit: false, gece: 0.3 };
export const bolgeParlaklik = (gece: number, net: boolean): number => (net ? 1 : 1 - (1 - BOLGE_BOYA.gece) * Math.min(1, Math.max(0, gece)));

export class CityView {
  readonly group = new THREE.Group();
  private roads: THREE.Mesh;
  private zones: THREE.Mesh;
  /** Garaj çıkışları (opak, binalar değişince yeniden kurulur). */
  private drives: THREE.Mesh;
  private preview: THREE.Mesh;
  private traffic: THREE.Mesh;
  /** Hizmet kapsam haritası (hizmet aracı seçiliyken). */
  private cover: THREE.Mesh;
  /** Bağlantı görünümü (Not 34): teleferik istasyonunun bağladığı alan ve ana ağa bağlı olmayan yollar. */
  private link: THREE.Mesh;
  private linkSeen = '';
  /** Not 131 / köy: tarım ve köy yapısı seçiliyken kurulabilen kareler yeşil. */
  private koy: THREE.Mesh;
  private koyYer: THREE.Mesh;
  private yer: THREE.Mesh;
  private erisim: THREE.Mesh;
  private koySeen = '';
  private coverKind: Kapsam | null = null;
  private coverSeen = -1;
  private seen = { roads: -1, zones: -1, buildings: -1, terrain: -1, paths: -1 };

  constructor(private world: World) {
    const era = ERA_COL[world.cag] ?? ERA_COL.gunumuz;
    for (const [k, v] of Object.entries({ ...ERA_COL.gunumuz, ...era })) COL[k as keyof typeof era & keyof typeof COL].set(v);
    const roadMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    roadMat.onBeforeCompile = (sh) => islakYol(sh);
    roadMat.customProgramCacheKey = () => 'yol-islak';
    this.roads = new THREE.Mesh(new THREE.BufferGeometry(), roadMat);
    this.roads.receiveShadow = true;
    this.drives = new THREE.Mesh(new THREE.BufferGeometry(), roadMat);
    this.drives.receiveShadow = true;

    const overlay = (opacity: number) =>
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.zones = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.42));
    this.zones.renderOrder = 1;
    this.preview = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.55));
    this.preview.renderOrder = 3;
    this.traffic = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.7));
    this.traffic.renderOrder = 2;
    this.traffic.visible = false;
    this.cover = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.5));
    this.cover.renderOrder = 2;
    this.group.add(this.cover);
    this.link = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.45));
    this.link.renderOrder = 2;
    this.link.visible = false;
    this.group.add(this.link);
    this.koy = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.5));
    this.koy.renderOrder = 2;
    this.koy.visible = false;
    this.group.add(this.koy);
    this.koyYer = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.6));
    this.koyYer.renderOrder = 3;
    this.koyYer.visible = false;
    this.group.add(this.koyYer);
    this.yer = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.5));
    this.yer.renderOrder = 2;
    this.yer.visible = false;
    this.group.add(this.yer);
    this.erisim = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.6));
    (this.erisim.material as THREE.MeshBasicMaterial).depthTest = false; // binaların ardındaki boş kare de görünsün
    this.erisim.renderOrder = 3;
    this.erisim.visible = false;
    this.group.add(this.erisim);
    this.group.add(this.roads, this.drives, this.zones, this.preview, this.traffic);
  }

  update(): void {
    const v = this.world.version;
    const terrainChanged = v.terrain !== this.seen.terrain;
    this.seen.terrain = v.terrain;
    if (v.roads !== this.seen.roads || v.paths !== this.seen.paths || terrainChanged) { this.seen.roads = v.roads; this.seen.paths = v.paths; this.buildRoads(); }
    if (v.zones !== this.seen.zones || v.buildings !== this.seen.buildings || v.roads !== this.seen.roads || terrainChanged) {
      this.seen.zones = v.zones; this.seen.buildings = v.buildings; this.buildZones();
    }
    if (this.coverKind) this.updateCoverage();
    if (this.link.visible) this.updateLink();
    if (this.koy.visible) this.updateKoy();
    if (this.yerId) this.updateYer();
  }

  /** Not 113: eksik bank, ağaç ve geçidin konacağı kareler (null: gizle). */
  setErisim(alan: ErisimAlan[] | null): void {
    this.erisim.visible = !!alan?.length;
    if (!alan?.length) return;
    const t = this.world.terrain, n = this.world.size, q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const renk = { bank: new THREE.Color(ERISIM_METIN.renk.bank), golge: new THREE.Color(ERISIM_METIN.renk.golge), gecit: new THREE.Color(ERISIM_METIN.renk.gecit) };
    for (const { kare, oge } of alan) {
      const i = kare % n, j = Math.floor(kare / n);
      q.quad(i + 0.05, j + 0.05, i + 0.95, j + 0.95, 0.16, renk[oge]);
    }
    this.erisim.geometry.dispose();
    this.erisim.geometry = q.toGeometry();
  }

  /** Hafif yanıp sönme; son bir buçuk saniyede söner. */
  erisimNabiz(now: number, kalan: number): void {
    (this.erisim.material as THREE.MeshBasicMaterial).opacity = (0.6 + 0.15 * Math.sin(now * 3)) * Math.min(1, kalan / 1.5);
  }

  private yerId: HizmetId | null = null;
  private yerGercek = false;
  private yerSeen = '';
  private yerSon = 0;
  private yerTarama: YerTarama | null = null;

  /** Not 131: yeri seçici yapı (liman, maden, Kız Kulesi…) seçiliyken kurulabilen kareler hafif yanıp söner; `gercek`: ikonik yapının gerçek yeri turuncu. */
  setYerView(id: HizmetId | null, gercek = false): void {
    if (id === this.yerId && gercek === this.yerGercek) return;
    this.yerId = id;
    this.yerGercek = gercek;
    this.yerSeen = '';
    this.yerTarama = null;
    this.yer.visible = false;
  }

  private updateYer(): void {
    const w = this.world, v = w.version, simdi = performance.now() / 1000;
    (this.yer.material as THREE.MeshBasicMaterial).opacity = 0.52 + 0.14 * Math.sin(simdi * 3);
    const key = `${v.buildings}.${v.roads}.${v.paths}.${v.rails}.${v.terrain}`;
    // Evler büyüdükçe sürüm sık değişir: yeniden tarama en çok saniyede bir, birkaç satır birden
    if (key !== this.yerSeen && !this.yerTarama && (!this.yerSeen || simdi - this.yerSon > 1)) {
      this.yerSeen = key; this.yerSon = simdi;
      this.yerTarama = new YerTarama(w, this.yerId!);
    }
    if (!this.yerTarama?.ilerle(this.yerId === 'baraj' ? 1 : 4)) return;
    const uygun = this.yerTarama.kareler, gercek = new Set(this.yerGercek ? gercekKareler(w, this.yerId!) : []);
    this.yerTarama = null;
    const su = w.terrain.waterLevel, q = new SurfaceQuads((x, z) => Math.max(su, deckHeightAt(w.terrain, x, z)));
    for (const k of new Set([...uygun, ...gercek])) {
      const i = k % w.size, j = Math.floor(k / w.size);
      q.quad(i + 0.06, j + 0.06, i + 0.94, j + 0.94, 0.15, gercek.has(k) ? COL.gercek : COL.koy);
    }
    this.yer.geometry.dispose();
    this.yer.geometry = q.toGeometry();
    this.yer.visible = q.pos.length > 0;
  }

  /** Muhtarlık kartı: parlayan kareler (köyün kendisi ya da eksiğin konacağı yerler; null: gizle). */
  setKoyYer(kareler: number[] | null, renk = COL.koy): void {
    this.koyYer.visible = !!kareler?.length;
    (this.koyYer.material as THREE.MeshBasicMaterial).depthTest = renk === COL.koy; // dar yol binaların ardında da görünsün
    if (!kareler?.length) return;
    const w = this.world, q = new SurfaceQuads((x, z) => deckHeightAt(w.terrain, x, z));
    for (const k of kareler) { const i = k % w.size, j = Math.floor(k / w.size); q.quad(i + 0.06, j + 0.06, i + 0.94, j + 0.94, 0.16, renk); }
    this.koyYer.geometry.dispose();
    this.koyYer.geometry = q.toGeometry();
  }
  koyNabiz(now: number, kalan: number): void {
    (this.koyYer.material as THREE.MeshBasicMaterial).opacity = (0.62 + 0.2 * Math.sin(now * 3)) * Math.min(1, kalan / 1.5);
  }

  /** Köy alanı görünümü: tarla, çiftlik, ambar gibi köy yapısı seçiliyken açık. */
  setKoyView(on: boolean): void {
    this.koy.visible = on;
    if (on) { this.koySeen = ''; this.updateKoy(); }
  }

  private updateKoy(): void {
    const w = this.world, t = w.terrain, v = w.version;
    const key = `${v.zones}.${v.buildings}.${v.roads}.${v.paths}.${v.terrain}.${w.plan.surum}`;
    if (key === this.koySeen) return;
    this.koySeen = key;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    for (const k of w.koyAlani()) {
      const i = k % w.size, j = Math.floor(k / w.size);
      q.quad(i + 0.06, j + 0.06, i + 0.94, j + 0.94, 0.08, COL.koy);
    }
    this.koy.geometry.dispose();
    this.koy.geometry = q.toGeometry();
  }

  /** Bağlantı görünümünü aç/kapat (hizmet ve teleferik araçlarında açık). */
  setLinkView(on: boolean): void {
    this.link.visible = on;
    if (on) { this.linkSeen = ''; this.updateLink(); }
  }

  private updateLink(): void {
    const w = this.world, t = w.terrain, v = w.version;
    const key = `${v.roads}.${v.rails}.${v.terrain}`;
    if (key === this.linkSeen) return;
    this.linkSeen = key;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    for (const k of w.cableReach()) {
      const i = k % w.size, j = Math.floor(k / w.size);
      q.quad(i + 0.04, j + 0.04, i + 0.96, j + 0.96, 0.1, COL.cableReach);
    }
    for (let k = 0; k < w.size * w.size; k++) {
      if (!w.roads[k] || w.onMainRoad(k)) continue;
      const i = k % w.size, j = Math.floor(k / w.size);
      q.quad(i + 0.1, j + 0.1, i + 0.9, j + 0.9, 0.13, COL.cutRoad);
    }
    this.link.geometry.dispose();
    this.link.geometry = q.toGeometry();
  }

  /**
   * Dönen yol karesi (Not 14): iç köşe merkezli çeyrek daire. Asfalt 0..1-s, kaldırım 1-s..1,
   * dış köşe çimen kalır. Çizgiler yol türüne göre yay boyunca.
   */
  private drawCorner(q: SurfaceQuads, i: number, j: number, c: SoftCorner, type: number, s: number, bike = false): void {
    const { cx, cz, a0, sweep } = cornerArc(i, j, c);
    q.ring(cx, cz, 0, 0.45, a0, sweep, 0.03, COL.asphalt);
    q.ring(cx, cz, 0.45, 1 - s, a0, sweep, 0.03, COL.asphalt);
    q.ring(cx, cz, 1 - s, 1, a0, sweep, 0.06, COL.sidewalk);
    if (bike) q.ring(cx, cz, 1 - s - 0.1, 1 - s - 0.012, a0, sweep, 0.045, COL.bike);
    const [di1, dj1] = DIRS[c[0]], [di2, dj2] = DIRS[c[1]];
    const ix = i + (di1 + di2 > 0 ? 1 - s : 0), iz = j + (dj1 + dj2 > 0 ? 1 - s : 0);
    if (bike) { // SORULAR 257: iç şerit de kesilmeden döner; kaldırımın iç köşesi ona uysun diye yuvarlak
      q.ring(cx, cz, 0, s, a0, sweep, 0.06, COL.sidewalk);
      q.ring(cx, cz, s + 0.012, s + 0.1, a0, sweep, 0.045, COL.bike);
    } else q.quad(ix, iz, ix + s, iz + s, 0.06, COL.sidewalk); // iç köşe
    const arc = (r: number, hw: number, f0: number, f1: number, col: THREE.Color, lift = 0.045) =>
      q.ring(cx, cz, r - hw, r + hw, a0 + sweep * f0, sweep * (f1 - f0), lift, col, Math.max(2, Math.round((f1 - f0) * 8)));
    const dashes: [number, number][] = [[0.04, 0.24], [0.4, 0.6], [0.76, 0.96]];
    if (type === 1) for (const [a, b] of dashes) arc(0.5, 0.022, a, b, COL.stripe);
    else if (type === 2) { arc(0.47, 0.014, 0, 1, COL.yellow); arc(0.53, 0.014, 0, 1, COL.yellow); }
    else {
      arc(0.5, 0.06, 0, 1, COL.curb, 0.05);
      arc(0.5, 0.045, 0, 1, type === OTOYOL.tur ? COL.banket : COL.median, type === OTOYOL.tur ? 0.09 : 0.055);
      for (const [a, b] of dashes) { arc(0.26, 0.016, a, b, COL.stripe); arc(0.74, 0.016, a, b, COL.stripe); }
    }
  }

  private buildRoads(): void {
    const bitSay = (m: number) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
    const w = this.world, t = w.terrain;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const under = new SurfaceQuads((x, z) => heightAt(t, x, z));
    // Köprü biçimleri (Not 63): uzun açıklık asma köprü (ayak yerine kule), orta açıklık fenerli
    const eski = w.cag === '1900';
    const acikliklar = kopruAcikliklari(w);
    const asmaKare = new Set<number>();
    for (const a of acikliklar) if (ayaksiz(aciklikBicim(w, a, eski))) for (const [i, j] of aciklikKareleri(a)) asmaKare.add(w.idx(i, j));
    // Not 125: açılır köprünün kalkan orta kareleri çizilmez (kanatlar render/acilirView.ts)
    w.acilir.yenile();
    const acilirOrta = new Set(w.acilir.acikliklar.flatMap((a) => a.orta));
    for (let j = 0; j < w.size; j++) {
      for (let i = 0; i < w.size; i++) {
        if (!w.surfaceRoad(i, j)) continue; // tünel içi görünmez
        if (acilirOrta.has(w.idx(i, j))) continue;
        // Üst geçidin altındaki yol: yerde yalnızca çapraz eksen görünür (üst eksen havada)
        const via = w.viaduct[w.idx(i, j)];
        const m = w.roadMask(i, j) & (via ? (via & 3) === 1 ? 0b1010 : 0b0101 : 0b1111);
        const bridge = heightAt(t, i + 0.5, j + 0.5) < t.waterLevel + 0.18;
        const type = w.roads[w.idx(i, j)];
        const s = type === 3 || type === OTOYOL.tur ? 0.07 : SIDE;
        // Yumuşak köşe (Not 14): yalnızca dönen yol karesi çeyrek daire çizilir.
        const corner = bridge || w.hasCrossing(i, j) ? null : softCorner(m); // tramvaylı köşe de yuvarlak (Not 36)
        const bike = w.bikes[w.idx(i, j)] === 1;
        if (corner) { this.drawCorner(q, i, j, corner, type, s, bike); continue; }
        q.quad(i, j, i + 1, j + 1, 0.03, bridge ? COL.bridge : COL.asphalt, 2);
        // Kaldırımlar: bağlantı olmayan kenarlar + köşeler
        if (!(m & 1)) q.quad(i, j + 1 - s, i + 1, j + 1, 0.06, COL.sidewalk);
        if (!(m & 2)) q.quad(i + 1 - s, j, i + 1, j + 1, 0.06, COL.sidewalk);
        if (!(m & 4)) q.quad(i, j, i + 1, j + s, 0.06, COL.sidewalk);
        if (!(m & 8)) q.quad(i, j, i + s, j + 1, 0.06, COL.sidewalk);
        q.quad(i, j, i + s, j + s, 0.06, COL.sidewalk);
        q.quad(i + 1 - s, j, i + 1, j + s, 0.06, COL.sidewalk);
        q.quad(i, j + 1 - s, i + s, j + 1, 0.06, COL.sidewalk);
        q.quad(i + 1 - s, j + 1 - s, i + 1, j + 1, 0.06, COL.sidewalk);
        // Banket (Not 103): bulvarın düz parçasında kaldırımla asfalt arasında alçak beton şerit ve dikmeler
        // (kavşakta ve yaya geçidinde açık: yayalar oradan geçer)
        if (BANKET.turler.includes(type) && !w.hasCrossing(i, j) && bitSay(m) <= 2 && !bridge) {
          const B = 0.035, H = 0.1;
          const yan = (x0: number, z0: number, x1: number, z1: number, boyuna: boolean) => {
            q.quad(x0, z0, x1, z1, H, COL.banket);
            for (let u = 0.125; u < 1; u += 0.25) {
              const px = boyuna ? x0 + (x1 - x0) * u : (x0 + x1) / 2, pz = boyuna ? (z0 + z1) / 2 : z0 + (z1 - z0) * u;
              q.quad(px - 0.018, pz - 0.018, px + 0.018, pz + 0.018, H + 0.012, COL.banketDikme);
            }
          };
          if (!(m & 1)) yan(i, j + 1 - s - B, i + 1, j + 1 - s, true);
          if (!(m & 4)) yan(i, j + s, i + 1, j + s + B, true);
          if (!(m & 2)) yan(i + 1 - s - B, j, i + 1 - s, j + 1, false);
          if (!(m & 8)) yan(i + s, j, i + s + B, j + 1, false);
        }
        // Bisiklet şeridi (Not 41): kaldırımın hemen içinde yeşil şerit
        if (bike) {
          const a0 = m & 8 ? i : i + s, a1 = m & 2 ? i + 1 : i + 1 - s, b0 = m & 4 ? j : j + s, b1 = m & 1 ? j + 1 : j + 1 - s;
          const L = 0.1, g = 0.012;
          if (!(m & 1)) q.quad(a0, j + 1 - s - L, a1, j + 1 - s - g, 0.045, COL.bike);
          if (!(m & 4)) q.quad(a0, j + s + g, a1, j + s + L, 0.045, COL.bike);
          if (!(m & 2)) q.quad(i + 1 - s - L, b0, i + 1 - s - g, b1, 0.045, COL.bike);
          if (!(m & 8)) q.quad(i + s + g, b0, i + s + L, b1, 0.045, COL.bike);
        }
        // Yol çizgileri: merkezden her bağlı yöne
        const cx = i + 0.5, cz = j + 0.5;
        /** d yönünde, merkezden a..b uzaklıkta, yana off kaymış, yarı genişliği hw olan şerit. */
        const line = (di: number, dj: number, a: number, b: number, off: number, hw: number, c: THREE.Color, lift = 0.045) => {
          const px = -dj * off, pz = di * off;
          const x0 = cx + px + di * a, x1 = cx + px + di * b, z0 = cz + pz + dj * a, z1 = cz + pz + dj * b;
          q.quad(Math.min(x0, x1) - (di ? 0 : hw), Math.min(z0, z1) - (dj ? 0 : hw), Math.max(x0, x1) + (di ? 0 : hw), Math.max(z0, z1) + (dj ? 0 : hw), lift, c);
        };
        const dashes: [number, number][] = [[0.04, 0.2], [0.3, 0.46]];
        const tek = w.tekYon[w.idx(i, j)];
        DIRS.forEach(([di, dj], d) => {
          if (!(m & (1 << d))) return;
          // Tek yönde (Not 90) caddenin sarı çift çizgisi yerine kesik beyaz şerit çizgisi
          if (type === 1 || (type === 2 && tek)) for (const [a, b] of dashes) line(di, dj, a, b, 0, 0.022, COL.stripe);
          else if (type === 2) { line(di, dj, 0, 0.5, 0.03, 0.014, COL.yellow); line(di, dj, 0, 0.5, -0.03, 0.014, COL.yellow); }
          else {
            line(di, dj, 0, 0.5, 0, 0.06, COL.curb, 0.05);
            // Otoyolda orta refüj beton bariyer (Not 103)
            line(di, dj, 0, 0.5, 0, 0.045, type === OTOYOL.tur ? COL.banket : COL.median, type === OTOYOL.tur ? 0.09 : 0.055);
            for (const [a, b] of dashes) { line(di, dj, a, b, 0.24, 0.016, COL.stripe); line(di, dj, a, b, -0.24, 0.016, COL.stripe); }
          }
        });
        // Tek yön okları (Not 90): her şeritte gidiş yönüne bakan beyaz ok (gövde + basamaklı uç)
        if (tek) {
          const [di, dj] = TEK_OK[tek];
          const off = YOLLAR[type]?.seritOfset[0] ?? 0.2;
          for (const o of [off, -off]) {
            line(di, dj, -0.2, 0.02, o, 0.022, COL.stripe, 0.047);
            for (let k = 0; k < 4; k++) line(di, dj, 0.02 + k * 0.04, 0.06 + k * 0.04, o, 0.085 * (1 - k / 4), COL.stripe, 0.047);
          }
        }
        // Köprü ayağı
        if (bridge && (i + j) % 2 === 0 && !asmaKare.has(w.idx(i, j))) {
          const top = deckHeightAt(t, cx, cz);
          const bottom = heightAt(t, cx, cz);
          pillar(under, cx, cz, bottom, top);
        }
      }
    }
    // Patikalar: taş döşeli dar yol, komşu patika ve yollara uzanır. Suda ahşap yaya köprüsü.
    for (let j = 0; j < w.size; j++) {
      for (let i = 0; i < w.size; i++) {
        if (!w.isPath(i, j)) continue;
        const water = heightAt(t, i + 0.5, j + 0.5) < t.waterLevel + 0.18;
        const c = water ? COL.wood : w.bikes[w.idx(i, j)] ? COL.bikePath : COL.path, hw = 0.17;
        q.quad(i + 0.5 - hw, j + 0.5 - hw, i + 0.5 + hw, j + 0.5 + hw, 0.035, c);
        DIRS.forEach(([di, dj]) => {
          const ni = i + di, nj = j + dj;
          if (!w.isPath(ni, nj) && !w.isRoad(ni, nj)) return;
          const x0 = i + 0.5 + Math.min(0, di) * 0.5 + (di > 0 ? hw : 0), x1 = i + 0.5 + Math.max(0, di) * 0.5 - (di < 0 ? hw : 0);
          const z0 = j + 0.5 + Math.min(0, dj) * 0.5 + (dj > 0 ? hw : 0), z1 = j + 0.5 + Math.max(0, dj) * 0.5 - (dj < 0 ? hw : 0);
          q.quad(di ? Math.min(x0, x1) : i + 0.5 - hw, dj ? Math.min(z0, z1) : j + 0.5 - hw, di ? Math.max(x0, x1) : i + 0.5 + hw, dj ? Math.max(z0, z1) : j + 0.5 + hw, 0.035, c);
        });
        if (water && (i + j) % 2 === 0) pillar(under, i + 0.5, j + 0.5, heightAt(t, i + 0.5, j + 0.5), deckHeightAt(t, i + 0.5, j + 0.5), 0.04, COL.wood);
      }
    }
    kopruYapilari(w, acikliklar, under.pos, under.col, eski);
    acilirYapilari(w, under.pos, under.col);
    // Not 140: yayarak eklemek (push(...dizi)) Safari'de ~65 bin değerde hata verir; uzun köprülü haritada yollar hiç çizilmiyordu
    diziEkle(q.pos, under.pos);
    diziEkle(q.col, under.col);
    this.roads.geometry.dispose();
    this.roads.geometry = q.toGeometry();
  }

  /** Bölge boyası ışık almaz; gece yer kararınca boya da kararır. `net`: kurma aracı açık, plan gece de okunsun. */
  geceBoya(gece: number, net: boolean): void {
    (this.zones.material as THREE.MeshBasicMaterial).color.setScalar(bolgeParlaklik(gece, net));
  }

  private buildZones(): void {
    const w = this.world, t = w.terrain;
    const q = new SurfaceQuads((x, z) => heightAt(t, x, z));
    for (let j = 0; j < w.size; j++) {
      for (let i = 0; i < w.size; i++) {
        const z = w.zones[w.idx(i, j)];
        if (!z) continue;
        const c = COL.zone[z];
        if (w.buildingAt(i, j)) {
          // Eskiden binalı karede ince bir kenar şeridi vardı: tabanın altından taşıp gece parlıyordu (SORULAR 309)
          if (BOLGE_BOYA.serit) q.quad(i + 0.04, j + 0.04, i + 0.96, j + 0.12, 0.03, c);
        } else {
          q.quad(i + 0.06, j + 0.06, i + 0.94, j + 0.94, 0.03, c, 2);
        }
      }
    }
    // Garaj çıkışları: binadan araç yoluna giden kısa beton yol (arada başka bina yoksa)
    const dq = new SurfaceQuads((x, z) => heightAt(t, x, z));
    for (const b of w.buildings.values()) {
      if ((b.w ?? 1) > 1 || (b.d ?? 1) > 1) continue;
      const r = w.roadAccess(b);
      if (r < 0) continue;
      const ri = r % w.size, rj = Math.floor(r / w.size);
      const di = Math.sign(ri - b.i), dj = Math.sign(rj - b.j);
      const dist = Math.abs(ri - b.i) + Math.abs(rj - b.j);
      let clear = true;
      for (let s = 1; s < dist; s++) if (w.buildingAt(b.i + di * s, b.j + dj * s) || w.isPath(b.i + di * s, b.j + dj * s)) clear = false;
      if (!clear) continue;
      // Binanın kenarından (0.38) yola kadar, yolun ortasından kaydırılmış dar şerit
      const off = 0.22, hw = 0.09;
      const cx = b.i + 0.5 + (di ? 0 : off), cz = b.j + 0.5 + (dj ? 0 : off);
      const a = 0.38, e = dist - 0.5 + 0.02;
      const x0 = cx + di * a, x1 = cx + di * e, z0 = cz + dj * a, z1 = cz + dj * e;
      dq.quad(Math.min(x0, x1) - (di ? 0 : hw), Math.min(z0, z1) - (dj ? 0 : hw), Math.max(x0, x1) + (di ? 0 : hw), Math.max(z0, z1) + (dj ? 0 : hw), 0.032, COL.driveway, Math.max(1, dist));
    }
    this.drives.geometry.dispose();
    this.drives.geometry = dq.toGeometry();
    this.zones.geometry.dispose();
    this.zones.geometry = q.toGeometry();
  }

  /** Kurma önizlemesi: geçerli kareler beyaz, geçersizler kırmızı. */
  /** `uzak`: konabilir ama işe yaramaz (Not 59: yola uzak bölge karesi), kırmızımsı ton. */
  setPreview(tiles: { i: number; j: number; ok: boolean; uzak?: boolean; su?: boolean }[], tint?: THREE.Color): void {
    const t = this.world.terrain;
    // Teras basamakları araziden yüksek: önizleme altında kalmasın
    const teras = (x: number, z: number) => this.world.groundAt(Math.min(t.size - 1, Math.floor(x)), Math.min(t.size - 1, Math.floor(z))) === 'teras';
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z) + (teras(x, z) ? TERAS.basamak : 0));
    const far = tint ? tint.clone().lerp(COL.bad, 0.85) : COL.bad;
    for (const { i, j, ok, uzak, su } of tiles) q.quad(i + 0.03, j + 0.03, i + 0.97, j + 0.97, 0.09, !ok ? COL.bad : su ? COL.gol : uzak ? far : tint ?? COL.ok, 2);
    this.preview.geometry.dispose();
    this.preview.geometry = q.toGeometry();
  }

  /** Hizmet kapsam haritasını göster (null: gizle). Binalar değişince kendiliğinden tazelenir. */
  setCoverage(kind: Kapsam | null): void {
    if (kind === this.coverKind) return;
    this.coverKind = kind;
    this.coverSeen = -1;
    this.updateCoverage();
  }

  private updateCoverage(): void {
    const w = this.world, t = w.terrain;
    this.cover.visible = !!this.coverKind;
    if (!this.coverKind || this.coverSeen === w.version.buildings) return;
    this.coverSeen = w.version.buildings;
    const grid = w.coverageMap(this.coverKind);
    const base = new THREE.Color(KAPSAM_BILGI[this.coverKind].renk), none = new THREE.Color('#9aa3ab'), c = new THREE.Color();
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    for (let j = 0; j < w.size; j++) for (let i = 0; i < w.size; i++) {
      const k = w.idx(i, j);
      if (!w.zones[k] && !w.buildingAt(i, j)) continue; // yalnızca yerleşim yerleri
      const v = grid[k];
      c.copy(none).lerp(base, Math.min(1, v * 1.4));
      q.quad(i + 0.05, j + 0.05, i + 0.95, j + 0.95, 0.12, c);
    }
    this.cover.geometry.dispose();
    this.cover.geometry = q.toGeometry();
  }

  /** Trafik haritası: yolları doluluğa göre yeşil / sarı / kırmızı boya; dik yokuş en az sarı (Not 118). */
  setTrafficVisible(v: boolean): void {
    this.traffic.visible = v;
    if (v) this.updateTraffic();
  }

  updateTraffic(): void {
    if (!this.traffic.visible) return;
    const w = this.world, t = w.terrain, load = w.traffic.load;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const c = new THREE.Color();
    for (let j = 0; j < w.size; j++) {
      for (let i = 0; i < w.size; i++) {
        const k = w.idx(i, j);
        if (!w.roads[k] || w.tunnels[k]) continue;
        const dik = kareEgimi(k, w.size, w.roads, (q) => w.yolYuksek(q)) >= YOKUS.dik;
        const l = dik ? Math.max(0.5, load[k]) : load[k];
        if (l < 0.5) c.copy(COL.free).lerp(COL.busy, l / 0.5);
        else c.copy(COL.busy).lerp(COL.jam, Math.min(1, (l - 0.5) / 0.5));
        q.quad(i + 0.08, j + 0.08, i + 0.92, j + 0.92, 0.1, c);
      }
    }
    this.traffic.geometry.dispose();
    this.traffic.geometry = q.toGeometry();
  }

  static zoneColor(z: number): THREE.Color {
    return COL.zone[z];
  }

  dispose(): void {
    [this.roads, this.zones, this.preview, this.traffic].forEach((m) => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
    this.drives.geometry.dispose();
    this.cover.geometry.dispose();
  }
}

/** Köprü ayağı: dört yan yüzlü dikey sütun. */
function pillar(q: SurfaceQuads, x: number, z: number, bottom: number, top: number, r = 0.08, c = COL.pillar): void {
  const pts: [number, number][] = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r], [x - r, z - r]];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1];
    q.pos.push(ax, top, az, bx, top, bz, ax, bottom, az, bx, top, bz, bx, bottom, bz, ax, bottom, az);
    for (let n = 0; n < 6; n++) q.col.push(c.r, c.g, c.b);
  }
}

/** Dönen yol karesinin iki bağlı yönü (DIRS sırası) ya da düz/kavşak/uç ise null. */
export type SoftCorner = [number, number];
export function softCorner(mask: number): SoftCorner | null {
  const ds = [0, 1, 2, 3].filter((d) => mask & (1 << d));
  return ds.length === 2 && (ds[0] + ds[1]) % 2 === 1 ? [ds[0], ds[1]] : null;
}

/** Köşe yayı: merkez (iki bağlı kenarın ortak köşesi), başlangıç açısı ve 90° tarama. */
export function cornerArc(i: number, j: number, c: SoftCorner): { cx: number; cz: number; a0: number; sweep: number } {
  const [di1, dj1] = DIRS[c[0]], [di2, dj2] = DIRS[c[1]];
  const cx = i + 0.5 + 0.5 * (di1 + di2), cz = j + 0.5 + 0.5 * (dj1 + dj2);
  // Merkezden 1. bağlı kenarın ortasına bakan açı: -(2. yön); 2. kenara: -(1. yön)
  const a0 = Math.atan2(-dj2, -di2), a1 = Math.atan2(-dj1, -di1);
  let sweep = a1 - a0;
  while (sweep > Math.PI) sweep -= 2 * Math.PI;
  while (sweep < -Math.PI) sweep += 2 * Math.PI;
  return { cx, cz, a0, sweep };
}

/** Büyük diziyi sona ekler (yaymadan: tarayıcıların argüman sınırına takılmaz). */
export function diziEkle(hedef: number[], kaynak: ArrayLike<number>): void {
  const n = hedef.length;
  hedef.length = n + kaynak.length;
  for (let k = 0; k < kaynak.length; k++) hedef[n + k] = kaynak[k];
}
