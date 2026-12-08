import * as THREE from 'three';
import { cornerHeight } from '../sim/terrain';
import type { Building, World } from '../sim/world';
import { BINALAR } from '../data/binalar';
import { hash2 } from '../sim/rng';
import { GeoBuilder } from './geo';

/*
 * Bina modelleri: şimdilik kodla üretilen low-poly modeller.
 * Ön yüz yerel +z yönüne bakar; bina yola dönük döndürülür.
 * Temel (gri kaide) aşağı uzanır, böylece eğimli arazide havada kalmaz.
 */
const WALL = '#ffffff'; // duvarlar beyaz: örnek rengiyle (instance color) boyanır
const GLASS = '#5d87a8';
const DARK = '#3d3a36';
const BASE = '#9a968d';

function windowsRow(g: GeoBuilder, y: number, w: number, d: number, n: number, color = GLASS) {
  const gap = w / n;
  for (let k = 0; k < n; k++) g.panel(gap * 0.5, 0.12, -w / 2 + gap * (k + 0.5), y, d / 2 + 0.006, color, 1);
}

const MODELS: Record<string, () => THREE.BufferGeometry> = {
  'konut-1': () => {
    const g = new GeoBuilder().box(0.62, 0.6, 0.55, 0, -0.55, 0, BASE);
    g.box(0.56, 0.36, 0.5, 0, 0.05, 0, WALL).roof(0.68, 0.3, 0.62, 0, 0.41, 0, '#c4553b');
    g.panel(0.12, 0.2, 0.12, 0.05, 0.266, DARK).panel(0.12, 0.1, -0.13, 0.17, 0.266, GLASS, 1);
    return g.box(0.07, 0.18, 0.07, 0.15, 0.5, -0.1, '#8c4a3a').build();
  },
  'konut-2': () => {
    const g = new GeoBuilder().box(0.7, 0.6, 0.62, 0, -0.55, 0, BASE);
    g.box(0.64, 0.66, 0.56, 0, 0.05, 0, WALL).roof(0.76, 0.32, 0.68, 0, 0.71, 0, '#9c4a3c');
    g.panel(0.12, 0.22, 0, 0.05, 0.296, DARK);
    windowsRow(g, 0.2, 0.64, 0.56, 3); windowsRow(g, 0.45, 0.64, 0.56, 3);
    return g.build();
  },
  'konut-3': () => {
    const g = new GeoBuilder().box(0.84, 0.6, 0.84, 0, -0.55, 0, BASE);
    g.box(0.78, 1.5, 0.78, 0, 0.05, 0, WALL).box(0.82, 0.05, 0.82, 0, 1.55, 0, '#d8d2c6').box(0.24, 0.14, 0.24, 0.15, 1.6, -0.1, '#b9b3a6');
    for (let f = 0; f < 5; f++) windowsRow(g, 0.2 + f * 0.27, 0.78, 0.78, 4);
    return g.panel(0.2, 0.22, 0, 0.05, 0.406, DARK).build();
  },
  'ticaret-1': () => {
    const g = new GeoBuilder().box(0.72, 0.6, 0.66, 0, -0.55, 0, BASE);
    g.box(0.66, 0.42, 0.6, 0, 0.05, 0, WALL).box(0.7, 0.04, 0.64, 0, 0.47, 0, '#d9d4c9');
    g.panel(0.5, 0.2, 0, 0.08, 0.316, '#86b7d6', 1);
    g.add(new THREE.BoxGeometry(0.66, 0.03, 0.2).rotateX(0.35).translate(0, 0.34, 0.38), '#e8574a');
    return g.box(0.4, 0.09, 0.03, 0, 0.5, 0.25, '#f6c945').build();
  },
  'ticaret-2': () => {
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.8, 0.74, 0, 0.05, 0, WALL).box(0.84, 0.05, 0.78, 0, 0.85, 0, '#d0cbc0');
    g.panel(0.72, 0.24, 0, 0.1, 0.386, '#86b7d6', 1);
    windowsRow(g, 0.55, 0.8, 0.74, 4, '#6f9fc4');
    return g.box(0.5, 0.1, 0.03, 0, 0.72, 0.39, '#3fa36b').build();
  },
  'ticaret-3': () => {
    const g = new GeoBuilder().box(0.82, 0.6, 0.82, 0, -0.55, 0, BASE);
    g.box(0.74, 0.2, 0.74, 0, 0.05, 0, '#e9e5dd');
    g.box(0.66, 2.2, 0.66, 0, 0.25, 0, '#7fb0d3');
    for (let f = 0; f < 8; f++) g.box(0.68, 0.03, 0.68, 0, 0.45 + f * 0.26, 0, '#e8eef3');
    return g.box(0.3, 0.2, 0.3, 0, 2.45, 0, '#c9cfd4').cylinder(0.015, 0.3, 0.1, 2.65, 0.1, '#888', 4).build();
  },
  'sanayi-1': () => {
    const g = new GeoBuilder().box(0.8, 0.6, 0.72, 0, -0.55, 0, BASE);
    g.box(0.74, 0.36, 0.66, 0, 0.05, 0, WALL);
    for (let k = 0; k < 3; k++) g.add(new THREE.BoxGeometry(0.25, 0.04, 0.66).rotateZ(0.45).translate(-0.24 + k * 0.245, 0.48, 0), '#7c8893');
    return g.panel(0.24, 0.24, -0.15, 0.05, 0.346, '#6b5d4f').build();
  },
  'sanayi-2': () => {
    const g = new GeoBuilder().box(0.86, 0.6, 0.8, 0, -0.55, 0, BASE);
    g.box(0.8, 0.55, 0.74, 0, 0.05, 0, WALL).box(0.84, 0.05, 0.78, 0, 0.6, 0, '#8a949c');
    g.cylinder(0.07, 0.75, 0.25, 0.6, -0.2, '#c8553f').cylinder(0.075, 0.08, 0.25, 1.25, -0.2, '#f1f1f1');
    return g.panel(0.3, 0.3, -0.12, 0.05, 0.386, '#6b5d4f').build();
  },
  'sanayi-3': () => {
    const g = new GeoBuilder().box(0.92, 0.6, 0.9, 0, -0.55, 0, BASE);
    g.box(0.6, 0.7, 0.84, -0.14, 0.05, 0, WALL).box(0.64, 0.05, 0.88, -0.14, 0.75, 0, '#8a949c');
    g.cylinder(0.12, 0.95, 0.3, 0.05, -0.2, '#d9d6cf', 10).cylinder(0.12, 0.95, 0.3, 0.05, 0.15, '#d9d6cf', 10);
    g.cylinder(0.06, 0.6, -0.3, 0.8, -0.25, '#c8553f');
    return g.panel(0.34, 0.32, -0.14, 0.05, 0.436, '#6b5d4f').build();
  },
};

/** Duvar renkleri (zone'a göre palet). */
const PALETTE: Record<number, string[]> = {
  1: ['#fff4dc', '#ffe1d6', '#e4f1ff', '#e6f7e1', '#fff9f0', '#f7e6ff', '#fde9b8', '#ffffff'],
  2: ['#ffffff', '#f2f2f2', '#fff6e6', '#e9f4ff', '#ffffff', '#f6f1ea', '#eef8f1', '#ffffff'],
  3: ['#e2d6bd', '#d7d2c8', '#e8dcc0', '#cfd6d9', '#e2d6bd', '#ddd2bb', '#d6cfc2', '#e6e0d2'],
};

const GROW_TIME = 0.6;
const easeOutBack = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;

/** Her model için bir InstancedMesh: binlerce bina birkaç çizim çağrısında. */
export class BuildingView {
  readonly group = new THREE.Group();
  private meshes = new Map<string, THREE.InstancedMesh>();
  private material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
  /** 0 gündüz .. 1 gece. Pencerelerin ışığı (main.ts saatten ayarlar). */
  readonly night = { value: 0 };
  private seen = -1;
  private seenTerrain = 0;
  /** Binanın görünmeye başladığı an (yeni ya da seviye atlamış). */
  private born = new Map<string, number>();
  private lists = new Map<string, Building[]>();
  /** Büyüme animasyonu sürüyor mu (gölgeler her karede yenilenmeli). */
  animating = false;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  private p = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    // Gece pencere ışıkları: geometrideki 'glow' özniteliği + binaya göre sabit rastgelelik (bazı evlerde ışık kapalı).
    this.material.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = this.night;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 ip = instanceMatrix[3].xz;
          float hs = fract(sin(dot(ip, vec2(12.9898, 78.233))) * 43758.5453);
          float row = fract(sin(dot(ip + position.xy * 7.0, vec2(39.3468, 11.135))) * 24634.6345);
          vGlow = glow * step(0.25, hs) * step(0.3, row);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying float vGlow;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.78, 0.42) * vGlow * uNight * 1.4;');
    };
    for (const [key, make] of Object.entries(MODELS)) {
      const mesh = new THREE.InstancedMesh(make(), this.material, 256);
      mesh.count = 0;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.meshes.set(key, mesh);
      this.group.add(mesh);
    }
  }

  update(time: number): void {
    if (this.world.version.buildings !== this.seen) {
      this.seen = this.world.version.buildings;
      this.rebuild(time);
    } else if (this.animating || this.world.version.terrain !== this.seenTerrain) {
      this.seenTerrain = this.world.version.terrain;
      this.writeMatrices(time);
    }
  }

  private rebuild(time: number): void {
    this.lists.clear();
    const alive = new Set<string>();
    for (const b of this.world.buildings.values()) {
      const key = BINALAR[b.zone][b.level - 1].model;
      if (!this.lists.has(key)) this.lists.set(key, []);
      this.lists.get(key)!.push(b);
      const bk = `${b.id}:${b.level}`;
      alive.add(bk);
      if (!this.born.has(bk)) this.born.set(bk, this.seen <= 0 ? time - GROW_TIME : time);
    }
    for (const k of this.born.keys()) if (!alive.has(k)) this.born.delete(k);

    for (const [key, mesh] of this.meshes) {
      const list = this.lists.get(key) ?? [];
      if (list.length > mesh.instanceMatrix.count) {
        // Kapasite yetmezse büyüt
        const bigger = new THREE.InstancedMesh(mesh.geometry, this.material, Math.max(list.length, mesh.instanceMatrix.count * 2));
        bigger.castShadow = bigger.receiveShadow = true;
        bigger.frustumCulled = false;
        this.group.remove(mesh);
        mesh.dispose();
        this.group.add(bigger);
        this.meshes.set(key, bigger);
      }
    }
    this.writeMatrices(time);
  }

  private writeMatrices(time: number): void {
    const t = this.world.terrain;
    const tint = new THREE.Color();
    this.animating = false;
    for (const [key, mesh] of this.meshes) {
      const list = this.lists.get(key) ?? [];
      mesh.count = list.length;
      list.forEach((b, k) => {
        const h = Math.max(cornerHeight(t, b.i, b.j), cornerHeight(t, b.i + 1, b.j), cornerHeight(t, b.i, b.j + 1), cornerHeight(t, b.i + 1, b.j + 1));
        const age = (time - (this.born.get(`${b.id}:${b.level}`) ?? 0)) / GROW_TIME;
        const g = age >= 1 ? 1 : Math.max(0.01, easeOutBack(Math.max(0, age)));
        if (age < 1) this.animating = true;
        const jitter = 0.97 + hash2(b.id, 3) * 0.06;
        this.p.set(b.i + 0.5, h, b.j + 0.5);
        this.q.setFromAxisAngle(this.up, Math.atan2(DIR_X[b.facing], DIR_Z[b.facing]));
        this.s.set(jitter * (0.6 + 0.4 * g), jitter * g, jitter * (0.6 + 0.4 * g));
        mesh.setMatrixAt(k, this.m.compose(this.p, this.q, this.s));
        tint.set(PALETTE[b.zone][b.variant % 8]);
        mesh.setColorAt(k, tint);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const mesh of this.meshes.values()) { mesh.geometry.dispose(); mesh.dispose(); }
    this.material.dispose();
  }
}

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];
