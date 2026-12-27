import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { HAREKET } from '../src/data/merkez';
import { HUMAN_GAIT, walkMaterial } from '../src/render/figures';
import { DUR, HASTA, KUCAK, LANS, SEDYE, SOKUL, anahtarPoz, elYeri, isAleti, kazPoz, kurekYeri, polisPoz, sahipPoz, sedyePoz, vetPoz } from '../src/render/isHareketi';
import { SahneView } from '../src/render/sahneView';
import { KEDI_YER, kediPoz, yavruPoz } from '../src/sim/olayYeri';
import { buildDemoCity } from '../src/sim/demo';

type Ic = { kisiler: THREE.InstancedMesh; baslik: THREE.InstancedMesh; poz: THREE.InstancedBufferAttribute; alet: Record<'kurek' | 'anahtar' | 'lans', THREE.InstancedMesh>; hortum: THREE.InstancedMesh; damla: THREE.InstancedMesh; hepsi: THREE.InstancedMesh[] };
/** Demo şehirde olay; ekip vardıktan `sn` saniye sonra çizim. */
function sahne(tur: 'sizinti' | 'yangin' | 'hastalik' | 'kedi' | 'yavru' = 'sizinti') {
  const w = buildDemoCity(); w.events.sakin = 1e9;
  for (const e of [...w.events.list]) w.events.cikar(e);
  for (const b of [...w.buildings.values()].filter((x) => x.zone === 1)) {
    const ev = w.events.start(b, tur);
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

  it('itfaiye: lans öndekinin elinde, hortum ellerden geçip lansa varır, su lansın ucundan çıkar', () => {
    const { ic, ilerle } = sahne('yangin'), yer = (m: THREE.InstancedMesh, n: number) => { const a = new THREE.Matrix4(); m.getMatrixAt(n, a); return a; };
    for (const n of [28, 25]) { // yürürken ve su sıkarken
      ilerle(n);
      expect(ic.alet.lans.count).toBe(1); expect(ic.hortum.count).toBe(10);
      const el = new THREE.Vector3().setFromMatrixPosition(yer(ic.alet.lans, 0)), son = yer(ic.hortum, 9), boy = new THREE.Vector3().setFromMatrixScale(son).z;
      expect(new THREE.Vector3().setFromMatrixPosition(son).distanceTo(el)).toBeLessThan(boy * 0.6);
      expect(pozlar(ic).filter((p) => p[3] === 1)).toHaveLength(2);
    }
    const uc = new THREE.Vector3(0, 0, LANS.boy).applyMatrix4(yer(ic.alet.lans, 0));
    expect(Math.min(...Array.from({ length: ic.damla.count }, (_, n) => new THREE.Vector3().setFromMatrixPosition(yer(ic.damla, n)).distanceTo(uc)))).toBeLessThan(0.06);
    HAREKET.acik = false; ilerle(0);
    expect(ic.alet.lans.count).toBe(0); expect(ic.hortum.count).toBe(10);
  });

  it('ambulans: hasta eli karnında bekler, iki görevli sedyenin kolundan tutar; yatan hastada önceki sahnenin duruşu kalmaz', () => {
    const { ic, ilerle } = sahne('hastalik'), es = (p: number[], q: object) => p.every((x, n) => Math.abs(x - Object.values(q)[n]) < 1e-3);
    ilerle(10); expect(pozlar(ic).filter((p) => es(p, HASTA))).toHaveLength(1);
    ilerle(45); expect(pozlar(ic).filter((p) => es(p, SEDYE.tut))).toHaveLength(2);
    ic.poz.array.fill(9); ilerle(30); // hasta sedyede
    expect(pozlar(ic).flat().every((x) => x < 2)).toBe(true);
    expect(pozlar(ic).filter((p) => es(p, HASTA))).toHaveLength(0);
    HAREKET.acik = false; ilerle(0); expect(pozlar(ic).flat().every((x) => x === 0)).toBe(true);
  });

  it('kedi araması: polis çalıya eğilir, öteki elini gözüne siper eder; kedi sahibinin eline sokulur', () => {
    const el = new THREE.Vector3();
    expect(polisPoz(6, 0, true).egim).toBeGreaterThan(0.6);
    expect(elYeri(polisPoz(7.5, 1, true), 1, el).y).toBeGreaterThan(0.125); expect(el.z).toBeGreaterThan(0.022); // alnının önünde
    for (const t of [2, 4.5, 8.5, 12.5]) expect(polisPoz(t, 0, false)).toEqual(DUR);
    expect(sahipPoz(13, 3).egim).toBeCloseTo(0.8, 5);
    // Poz durakları kedinin zamanlarıyla uyumlu: çalıya eğilirken polis duruyor, sokulma kedinin yürüyüşünden sonra
    expect(kediPoz(6, true).ekip[0].yuru).toBe(false); expect(kediPoz(SOKUL.bas, true).kedi.yuru).toBe(false);
    const { ic, ilerle } = sahne('kedi'), kedi = (ic as unknown as { kedi: THREE.InstancedMesh }).kedi, yer = (m: THREE.InstancedMesh, n: number) => { const a = new THREE.Matrix4(); m.getMatrixAt(n, a); return new THREE.Vector3().setFromMatrixPosition(a); };
    ilerle(60); expect(pozlar(ic).filter((p) => p[2] > 0.6)).toHaveLength(1);
    ilerle(48);
    const sahip = ic.kisiler.count - 1; // en son çizilir
    expect(pozlar(ic)[sahip][2]).toBeGreaterThan(0.6);
    expect(yer(kedi, 0).distanceTo(yer(ic.kisiler, sahip))).toBeLessThan(0.1);
    HAREKET.acik = false; ilerle(0);
    expect(yer(kedi, 0).distanceTo(yer(ic.kisiler, sahip))).toBeCloseTo(Math.hypot(0.07, KEDI_YER.sahip.v - 0.48), 1);
    expect(pozlar(ic).flat().every((x) => x === 0)).toBe(true);
  });

  it('üşüyen yavru: veteriner eğilip sarar, kucağında taşır; duruşlar arasında sıçrama yok', () => {
    let once = vetPoz(0);
    for (let t = 0; t < 14; t += 1 / 60) { const p = vetPoz(t); for (const k of ['sol', 'sag', 'egim', 'kapa'] as const) expect(Math.abs(p[k] - once[k])).toBeLessThan(0.12); once = p; }
    expect(vetPoz(5.5).egim).toBeGreaterThan(0.9); for (const k of ['sol', 'sag', 'egim', 'kapa'] as const) { expect(vetPoz(8.5)[k]).toBeCloseTo(KUCAK[k]); expect(vetPoz(12)[k]).toBeCloseTo(DUR[k]); }
    // Taşırken eller yavrunun altında, ona değecek uzaklıkta
    const P = yavruPoz(9), el = elYeri(vetPoz(9), 1, new THREE.Vector3());
    expect(Math.abs(el.y - P.yavru.y)).toBeLessThan(0.012); expect(Math.abs(el.z - Math.hypot(P.yavru.u - P.vet.u, P.yavru.v - P.vet.v))).toBeLessThan(0.012);
    const { ic, ilerle } = sahne('yavru');
    ilerle(55); expect(pozlar(ic).filter((p) => p[2] > 0.9)).toHaveLength(1);
    ilerle(35); expect(pozlar(ic).some((p) => p[1] > 2)).toBe(true); // komşu el sallıyor
    HAREKET.acik = false; ilerle(0); expect(pozlar(ic).flat().every((x) => x === 0)).toBe(true);
  });

  it('sedyenin kolu görevlinin elinde; uzaklaşınca bırakır', () => {
    const el = elYeri(SEDYE.tut, 1, new THREE.Vector3());
    expect(Math.abs(el.x)).toBeCloseTo(0.028, 3);
    expect(el.y + 0.055).toBeCloseTo(0.045 + 0.071, 2); // figür ve sedye farklı yükseklikte durur
    expect(SEDYE.ara - el.z).toBeLessThan(0.137);
    expect(sedyePoz(0.15, 0, 0, 0)).toEqual(SEDYE.tut); expect(sedyePoz(-0.3, 0, 0, 0)).toEqual(DUR);
    expect(sedyePoz(0.15, 0, 0.5, 0).egim).toBeGreaterThan(0.4);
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
