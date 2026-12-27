import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { HAREKET } from '../src/data/merkez';
import { HUMAN_GAIT, walkMaterial } from '../src/render/figures';
import { DUR, anahtarPoz, elYeri, isAleti, kazPoz, kurekYeri } from '../src/render/isHareketi';
import { SahneView } from '../src/render/sahneView';
import { buildDemoCity } from '../src/sim/demo';

type Ic = { kisiler: THREE.InstancedMesh; baslik: THREE.InstancedMesh; poz: THREE.InstancedBufferAttribute; alet: Record<'kurek' | 'anahtar', THREE.InstancedMesh>; hepsi: THREE.InstancedMesh[] };
/** Demo şehirde su sızıntısı; ekip vardıktan `sn` saniye sonra çizim. */
function sahne() {
  const w = buildDemoCity(); w.events.sakin = 1e9;
  for (const e of [...w.events.list]) w.events.cikar(e);
  for (const b of [...w.buildings.values()].filter((x) => x.zone === 1)) {
    const ev = w.events.start(b, 'sizinti');
    if (ev.durum === 'yolda' && w.events.sahne.bul(ev.id)) {
      for (let n = 0; (ev.durum as string) !== 'mudahale' && n < 3000; n++) w.step();
      const v = new SahneView(w, () => new THREE.BoxGeometry(), () => 1);
      return { v, ic: v as unknown as Ic, ilerle: (n: number) => { for (let k = 0; k < n; k++) w.step(); v.update(0, 5); } };
    }
    w.events.cikar(ev);
  }
  throw new Error('yer yok');
}
/** Kişilerin duruş sayıları (kişi başına dört). */
const pozlar = (ic: Ic) => Array.from({ length: ic.kisiler.count }, (_, n) => [0, 1, 2, 3].map((k) => ic.poz.array[n * 4 + k]));
afterEach(() => { HAREKET.acik = true; });

describe('olay yerinde el kol hareketi (SORULAR 249)', () => {
  it('su ekibi yürürken küreği omzunda taşır, varınca biri kazar biri anahtar çevirir; komşu kıpırdamaz', () => {
    const { ic, ilerle } = sahne();
    ilerle(28);
    expect([ic.alet.kurek.count, ic.alet.anahtar.count]).toEqual([1, 0]);
    expect(pozlar(ic).flat().every((x) => x === 0)).toBe(true);
    ilerle(22);
    expect([ic.alet.kurek.count, ic.alet.anahtar.count]).toEqual([1, 1]);
    const a = pozlar(ic);
    expect(a.filter((p) => p[2] > 0.2)).toHaveLength(2);
    expect(a.filter((p) => p.every((x) => x === 0)).length).toBe(ic.kisiler.count - 2);
    ilerle(4);
    expect(pozlar(ic)).not.toEqual(a);
    ilerle(25); // boru değişirken ikisi de anahtarda
    expect([ic.alet.kurek.count, ic.alet.anahtar.count]).toEqual([0, 2]);
  });

  it('kapalıyken alet yok, duruş sıfır; baret sayısı değişmez', () => {
    const { ic, ilerle } = sahne();
    ilerle(50); const baret = ic.baslik.count;
    HAREKET.acik = false; ilerle(0);
    expect(ic.alet.kurek.count + ic.alet.anahtar.count).toBe(0);
    expect(pozlar(ic).flat().every((x) => x === 0)).toBe(true);
    expect(ic.baslik.count).toBe(baret);
  });

  it('kürek saplanınca ucu yere iner, kaldırınca yükselir; eller gövdenin önünde ve yerin üstünde', () => {
    const m = new THREE.Matrix4(), uc = (t: number) => new THREE.Vector3(0, 0, 0.07).applyMatrix4(kurekYeri(kazPoz(t), m)), el = new THREE.Vector3();
    const y = Array.from({ length: 32 }, (_, n) => uc(n * 0.05).y);
    expect(Math.min(...y)).toBeLessThan(0.02); expect(Math.min(...y)).toBeGreaterThan(-0.03);
    expect(Math.max(...y)).toBeGreaterThan(0.06);
    for (let t = 0; t < 3; t += 0.1) for (const yan of [-1, 1] as const) { expect(elYeri(anahtarPoz(t), yan, el).y).toBeGreaterThan(0); expect(el.z).toBeGreaterThan(0.03); }
    expect(kazPoz(0.3)).toEqual(kazPoz(0.3)); expect(elYeri(DUR, 1, el).y).toBeCloseTo(0.058, 3);
    expect([0.1, 0.6, 0.9].map((o) => isAleti(o, 0))).toEqual(['kurek', 'anahtar', 'kurek']);
  });

  it('şehrin yayaları eski gölgelendiriciyle çizilir', () => {
    const kod = (poz: boolean) => { const mat = walkMaterial(new THREE.MeshStandardMaterial(), HUMAN_GAIT, poz), sh = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: '' }; mat.onBeforeCompile(sh as never, null as never); return [sh.vertexShader, mat.customProgramCacheKey()]; };
    expect(kod(false)[0]).not.toContain('aPoz'); expect(kod(true)[0]).toContain('aPoz'); expect(kod(true)[1]).not.toBe(kod(false)[1]);
  });
});
