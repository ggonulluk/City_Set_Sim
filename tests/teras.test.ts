import { afterEach, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { SUSLAR, susVar, TERAS } from '../src/data/suslar';
import { TERAS_KOD, terasCiz, terasIsabet, terasUst, terasYer } from '../src/render/teras';
import { heightAt, tileSlope } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

/** Dağ haritasında bütün uygun yamaçlar. */
const yamac = (w: World, enAz = 0.3) => { const l: [number, number][] = []; for (let j = 4; j < 60; j++) for (let i = 4; i < 60; i++) if (tileSlope(w.terrain, i, j) >= enAz && w.canDecor(i, j, 'teras')) l.push([i, j]); return l; };
const dag = () => { const w = new World(42, 64, { map: 'dag' }); w.money = 1e6; return w; };
afterEach(() => { TERAS.acik = true; });

describe('taş teras (SORULAR 278)', () => {
  it('yamaca ve dik yere konur; düz yere, suya ve yola konmaz', () => {
    const w = dag(), l = yamac(w), dik = l.filter(([i, j]) => tileSlope(w.terrain, i, j) > 0.8);
    expect(dik.length).toBeGreaterThan(20);
    expect(w.canDecor(...dik[0], 'cicek')).toBe(false); // teras olmadan dik yamaca süs konmaz
    expect(w.placeDecor(l, 'teras')).toBe(l.length);
    expect(1e6 - w.money).toBe(w.mode === 'serbest' ? 0 : l.length * SUSLAR.teras.fiyat);
    const duz = new World(5, 64, { flat: true });
    expect(duz.canDecor(20, 20, 'teras')).toBe(false);
  });

  it('basamağa çiçek, ağaç, bank, fener ve çit konur; büyük süs konmaz', () => {
    const w = dag(), k = yamac(w).find(([i, j]) => tileSlope(w.terrain, i, j) > 0.8)!;
    w.placeDecor([k], 'teras');
    for (const id of ['cicek', 'susAgaci', 'bank', 'lamba', 'ahsapCit', 'tasDuvar', 'cali'] as const) expect(w.canDecor(...k, id)).toBe(true);
    for (const id of ['cesme', 'oyun', 'kafe', 'cayBahcesi', 'otopark', 'meydan'] as const) expect(w.canDecor(...k, id)).toBe(false);
    w.placeDecor([k], 'cicek'); w.placeDecor([k], 'bank');
    w.bulldozeTop([k]); w.bulldozeTop([k]); // önce üstündekiler
    expect([w.decorAt(...k), w.groundAt(...k)]).toEqual([null, 'teras']);
    w.bulldozeTop([k]);
    expect(w.groundAt(...k)).toBeNull();
  });

  it('araziyi değiştirmez; kayıtta kalır, geri alınır', () => {
    const w = dag(), l = yamac(w).slice(0, 40), h = [...w.terrain.heights], g = new GeriAl();
    g.before(w); w.placeDecor(l, 'teras'); g.commit(w);
    expect([...w.terrain.heights]).toEqual(h);
    expect(w.canZone(...l[0], 1)).toBe(false);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).groundAt(...l[7])).toBe('teras');
    expect(g.undo(w)!.groundAt(...l[7])).toBeNull();
  });

  it('çizim: çim araziyi örter, alanı tamdır; duvarlar yokuş aşağı bakar; üçgen sayısı küçük', () => {
    const w = dag(), l = yamac(w), v = (p: number[]) => new THREE.Vector3(...p);
    w.placeDecor(l, 'teras');
    let ucgen = 0, sinanan = 0;
    for (const [i, j] of l) {
      let alan = 0;
      const koseler = [0, 1].flatMap((a) => [0, 1].map((b) => heightAt(w.terrain, i + a, j + b)));
      terasCiz(w, i, j, (p, _r, tas) => {
        ucgen += p.length - 2;
        for (const q of p) expect(q.every(Number.isFinite)).toBe(true);
        const n = v(p[1]).sub(v(p[0])).cross(v(p[2]).sub(v(p[0])));
        const kod = tas(p[0])[2];
        if (kod === TERAS_KOD.cim) {
          for (let m = 1; m < p.length - 1; m++) { const c = v(p[m]).sub(v(p[0])).cross(v(p[m + 1]).sub(v(p[0]))); expect(c.y).toBeGreaterThanOrEqual(-1e-9); alan += c.y / 2; }
          for (const q of p) { const h = heightAt(w.terrain, Math.min(q[0], i + 0.9999), Math.min(q[2], j + 0.9999)); expect(q[1]).toBeGreaterThanOrEqual(h - 1e-3); expect(q[1] - h).toBeLessThanOrEqual(TERAS.basamak + 1e-3); }
        } else if (kod === TERAS_KOD.duvar && n.length() > 1e-4) {
          // Karenin içindeki duvar: önünde yer daha alçak
          const x = (p[0][0] + p[3][0]) / 2, z = (p[0][2] + p[3][2]) / 2; n.normalize();
          const e = 0.002, ic = [x - n.x * e, x + n.x * e].every((a) => Math.floor(a) === i) && [z - n.z * e, z + n.z * e].every((a) => Math.floor(a) === j);
          if (ic) { sinanan++; expect(heightAt(w.terrain, x + n.x * e, z + n.z * e)).toBeLessThan(heightAt(w.terrain, x - n.x * e, z - n.z * e)); }
        }
      });
      if (Math.min(...koseler) > w.terrain.waterLevel + 0.03) expect(alan).toBeCloseTo(1, 3);
    }
    expect(sinanan).toBeGreaterThan(100);
    expect(ucgen / l.length).toBeLessThan(60);
  });

  it('süsün yeri basamağın düzlüğüdür: çevresi aynı yükseklikte', () => {
    const w = dag(), l = yamac(w);
    w.placeDecor(l, 'teras');
    let iyi = 0;
    for (const [i, j] of l) {
      const [x, z] = terasYer(w, i + 0.75, j + 0.5);
      expect([Math.floor(x), Math.floor(z)]).toEqual([i, j]);
      const y = terasUst(w, x, z);
      if (y !== null && [0, 1, 2, 3].every((s) => terasUst(w, x + Math.cos(s * Math.PI / 2) * 0.12, z + Math.sin(s * Math.PI / 2) * 0.12) === y)) iyi++;
    }
    expect(iyi / l.length).toBeGreaterThan(0.9);
  });

  it('yol ve patika terası kaldırır; dokunma basamağı bulur', () => {
    const w = dag(), l = yamac(w), yumusak = l.find(([i, j]) => w.canPath(i, j))!;
    w.placeDecor(l, 'teras');
    w.placePaths([yumusak]);
    expect(w.groundAt(...yumusak)).toBeNull();
    // Yukarıdan eğik gelen ışın basamağın üstünde durur
    const [x, z] = [l[9][0] + 0.5, l[9][1] + 0.5], u = terasUst(w, x, z)!, d: [number, number, number] = [0.5, -0.7, 0.5];
    const o: [number, number, number] = [x - d[0] * 10, u - d[1] * 10, z - d[2] * 10];
    let uz = 10; while (o[1] + d[1] * uz > heightAt(w.terrain, o[0] + d[0] * uz, o[2] + d[2] * uz)) uz += 0.005;
    const h = terasIsabet(w, o, d, uz)!;
    expect(h).not.toBeNull();
    expect(Math.hypot(h.x - x, h.z - z)).toBeLessThan(0.7);
    expect(terasIsabet(new World(5, 64, { flat: true }), o, d, uz)).toBeNull();
  });

  it('kapatınca düğmesi gizlenir, kurulmuş olan kalır', () => {
    const w = dag(), k = yamac(w)[0]; w.placeDecor([k], 'teras');
    TERAS.acik = false;
    expect(susVar('teras')).toBe(false);
    expect(World.fromSave(w.toSave()).groundAt(...k)).toBe('teras');
  });
});
