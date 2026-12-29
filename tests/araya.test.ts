import { afterEach, describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { ARAYA, SUSLAR, type SusId } from '../src/data/suslar';
import { DecorView } from '../src/render/decorView';
import { gorusAyarla } from '../src/render/gorus';
import { evEksik } from '../src/sim/refah';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

const sehir = () => { const w = new World(5, 64, { flat: true }); w.terrain.trees = []; w.version.trees++; w.mode = 'simulasyon'; w.money = 1000; return w; };
const yukle = (w: World) => World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
const icerik = (w: World, i: number, j: number) => { const k = w.idx(i, j); return [w.decorAt(i, j), w.clumps(k), (['bank', 'lamba', 'cali', 'ahsapCit', 'tasDuvar'] as SusId[]).filter((s) => w.susta(k, s)).join()]; };
const agaclar = (w: World, i: number, j: number) => w.terrain.trees.filter((t) => Math.floor(t.x) === i && Math.floor(t.z) === j);
/** En az n ağaçlı, süs konabilen orman kareleri. */
const orman = (w: World, n: number) => { const l: [number, number][] = []; for (let j = 4; j < 60; j++) for (let i = 4; i < 60; i++) if (w.canDecor(i, j, 'bank') && agaclar(w, i, j).length >= n) l.push([i, j]); return l; };
const parca = (w: World) => { gorusAyarla(0, 0, Infinity); const v = new DecorView(w); v.update(0, 10); return (v.group.children.filter((x) => (x as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh[]).flatMap((m) => Array.from({ length: m.count }, (_, k) => [m.instanceMatrix.array[k * 16 + 12], m.instanceMatrix.array[k * 16 + 14]])); };
afterEach(() => { ARAYA.acik = true; });

describe('araya koyma (SORULAR 279)', () => {
  it('ağacın ve çiçeğin yanına küçük süs konur; sıra önemsiz, bedeli yalnızca kendisi', () => {
    for (const bitki of ['cicek', 'susAgaci'] as const) for (const id of ['bank', 'lamba', 'cali', 'ahsapCit', 'tasDuvar'] as const) {
      const a = sehir(), b = sehir();
      a.placeDecor([[20, 20]], bitki); a.placeDecor([[20, 20]], bitki);
      expect(a.placeDecor([[20, 20]], id)).toBe(1);
      expect(icerik(a, 20, 20)).toEqual([bitki, 2, id]);
      expect(a.money).toBe(1000 - 2 * SUSLAR[bitki].fiyat - SUSLAR[id].fiyat);
      b.placeDecor([[20, 20]], id); b.rotateAt(20, 20);
      expect(b.placeDecor([[20, 20]], bitki)).toBe(1);
      expect(icerik(b, 20, 20)).toEqual([bitki, 1, id]);
      expect(b.ekRot[b.idx(20, 20)]).toBe(1); // dönüşü korunur
      expect(a.canDecor(20, 20, 'bank') || a.canDecor(20, 20, 'lamba')).toBe(false); // tek küçük süs
      expect(a.canDecor(20, 20, bitki)).toBe(true); // bitki çoğalmaya devam eder
    }
    const w = sehir(); // iki bankın, çeşmenin ve başka bitkinin yanına olmaz
    w.placeDecor([[10, 10]], 'bank'); w.placeDecor([[10, 10]], 'bank');
    w.placeDecor([[12, 10]], 'cesme'); w.placeDecor([[14, 10]], 'cicek');
    expect([w.canDecor(10, 10, 'cicek'), w.canDecor(12, 10, 'bank'), w.canDecor(14, 10, 'susAgaci'), w.canDecor(14, 10, 'cesme')]).toEqual([false, false, false, false]);
  });

  it('büyük fırça: banklı kareye çiçek eklenir, çiçekli kareye tek bank; bedel konan kadar', () => {
    const w = sehir();
    w.placeDecor([[20, 20]], 'bank'); w.placeDecor([[21, 20]], 'cicek');
    let once = w.money;
    expect(w.placeDecor([[20, 20]], 'cicek', 2)).toBe(1);
    expect(icerik(w, 20, 20)).toEqual(['cicek', 3, 'bank']);
    expect(once - w.money).toBe(3 * SUSLAR.cicek.fiyat);
    once = w.money;
    expect(w.placeDecor([[21, 20]], 'bank', 2)).toBe(1);
    expect(once - w.money).toBe(SUSLAR.bank.fiyat);
  });

  it('kayıt, geri alma, sayaçlar ve komşu hesapları ikisini de görür', () => {
    const w = sehir(), g = new GeriAl();
    w.placeDecor([[20, 20]], 'cicek');
    const say = w.decorCount;
    expect(evEksik(w, 20, 20)).toContain('bank');
    g.before(w); w.placeDecor([[20, 20]], 'bank'); g.commit(w);
    expect(w.decorCount).toBe(say + 1);
    expect(w.susSay('bank')).toBe(1);
    expect(evEksik(w, 20, 20)).not.toContain('bank');
    w.rotateAt(20, 20);
    const y = yukle(w);
    expect(icerik(y, 20, 20)).toEqual(['cicek', 1, 'bank']);
    expect(y.ekRot[y.idx(20, 20)]).toBe(1);
    const geri = g.undo(w)!;
    expect(icerik(geri, 20, 20)).toEqual(['cicek', 1, '']);
    expect(geri.money).toBe(1000 - SUSLAR.cicek.fiyat);
    expect('ek' in sehir().toSave()).toBe(false); // kullanılmayınca kayıt aynı
  });

  it('yıkım: önce küçük süs, sonra bitki; adı da öyle görünür', () => {
    const w = sehir();
    w.placeDecor([[20, 20]], 'susAgaci'); w.placeDecor([[20, 20]], 'lamba');
    expect(w.bulldozePlan([[20, 20]])).toMatchObject({ ad: SUSLAR.lamba.ad, adet: 1 });
    w.bulldozeTop([[20, 20]]);
    expect(icerik(w, 20, 20)).toEqual(['susAgaci', 1, '']);
    w.bulldozeTop([[20, 20]]);
    expect(w.decorAt(20, 20)).toBeNull();
    w.placeDecor([[20, 20]], 'susAgaci'); w.placeDecor([[20, 20]], 'lamba');
    w.bulldoze([[20, 20]]); // hepsini yık
    expect(icerik(w, 20, 20)).toEqual([null, 0, '']);
  });

  it('taşıma: önce küçük süs gider, araya da bırakılır; öbek sayısı ve dönüş korunur', () => {
    const w = sehir();
    w.placeDecor([[20, 20]], 'cicek', 2); w.placeDecor([[20, 20]], 'bank'); w.rotateAt(20, 20);
    w.placeDecor([[24, 20]], 'susAgaci');
    expect(w.canMove(20, 20, 24, 20)).toBe(true);
    expect(icerik(w, 20, 20)).toEqual(['cicek', 3, 'bank']); // önizleme bir şey değiştirmez
    expect(w.moveAt(20, 20, 24, 20)).toBe(true);
    expect(icerik(w, 20, 20)).toEqual(['cicek', 3, '']);
    expect(icerik(w, 24, 20)).toEqual(['susAgaci', 1, 'bank']);
    expect(w.ekRot[w.idx(24, 20)]).toBe(1);
    w.placeDecor([[28, 20]], 'ahsapCit');
    expect(w.moveAt(20, 20, 28, 20)).toBe(true); // çiçekler çitin yanına
    expect(icerik(w, 28, 20)).toEqual(['cicek', 3, 'ahsapCit']);
    expect(w.decorAt(20, 20)).toBeNull();
    w.placeDecor([[30, 20]], 'bank'); w.placeDecor([[30, 20]], 'bank'); w.placeDecor([[32, 20]], 'cicek');
    expect(w.canMove(30, 20, 32, 20) || w.moveAt(30, 20, 32, 20)).toBe(false); // iki bank sığmaz
    expect(icerik(w, 30, 20)).toEqual(['bank', 2, 'bank']);
  });

  it('patika çizilince bank kalır, çiçek ve çit kalkar; patikada araya konmaz', () => {
    const w = sehir();
    w.placeDecor([[20, 20], [21, 20]], 'cicek'); w.placeDecor([[20, 20]], 'bank'); w.placeDecor([[21, 20]], 'ahsapCit');
    w.placePaths([[19, 20], [20, 20], [21, 20], [22, 20]]);
    expect(icerik(w, 20, 20)).toEqual(['bank', 1, 'bank']);
    expect(icerik(w, 21, 20)).toEqual([null, 0, '']);
    expect(w.canDecor(20, 20, 'cicek')).toBe(false);
    expect([...w.ek].some(Boolean)).toBe(false);
  });

  it('ormanda yalnızca yer açacak kadar ağaç kalkar; yükleyince aynı ağaçlar durur', () => {
    const w = new World(42, 64, { map: 'dag' }); w.money = 1e6;
    const l = orman(w, 2).slice(0, 60), once = l.map(([i, j]) => agaclar(w, i, j).length), hepsi = w.terrain.trees.length;
    expect(l.length).toBe(60);
    l.forEach((c, n) => w.placeDecor([c], n % 3 === 0 ? 'bank' : n % 3 === 1 ? 'lamba' : 'ahsapCit'));
    const sonra = l.map(([i, j]) => agaclar(w, i, j).length);
    expect(sonra.reduce((a, b) => a + b)).toBeGreaterThan(once.reduce((a, b) => a + b) * 0.25);
    l.forEach(([i, j], n) => { for (const t of agaclar(w, i, j)) { const a = Math.abs(t.x - i - 0.5), b = Math.abs(t.z - j - 0.5); if (n % 3 === 2) expect(Math.min(a, b)).toBeGreaterThanOrEqual(0.16); else expect(Math.hypot(a, b)).toBeGreaterThanOrEqual(0.34); } });
    expect(hepsi - w.terrain.trees.length).toBe(once.reduce((a, b) => a + b) - sonra.reduce((a, b) => a + b)); // komşu karelere dokunulmaz
    const y = yukle(w);
    expect(y.terrain.trees.length).toBe(w.terrain.trees.length);
    expect(l.map(([i, j]) => agaclar(y, i, j).length)).toEqual(sonra);
    expect(yukle(y).terrain.trees.length).toBe(w.terrain.trees.length);
  });

  it('çizim: bitki ile küçük süs üst üste binmez', () => {
    for (const id of ['bank', 'lamba'] as const) {
      const w = sehir(); w.placeDecor([[20, 20]], 'susAgaci'); w.placeDecor([[20, 20]], id);
      const n = parca(w), a = n.map(([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`), yer = [...new Set(a)].map((s) => s.split(',').map(Number));
      expect(yer.length).toBe(2);
      expect(Math.hypot(yer[0][0] - yer[1][0], yer[0][1] - yer[1][1])).toBeGreaterThan(0.35);
      for (const [x, z] of yer) expect([Math.floor(x), Math.floor(z)]).toEqual([20, 20]);
    }
  });

  it('kapatınca eski kural: karede tek süs, ağaçların hepsi kesilir; kurulmuş olan kalır', () => {
    const w = new World(42, 64, { map: 'dag' }); w.money = 1e6;
    const duz = sehir(); duz.placeDecor([[20, 20]], 'cicek'); duz.placeDecor([[20, 20]], 'bank');
    ARAYA.acik = false;
    expect(icerik(yukle(duz), 20, 20)).toEqual(['cicek', 1, 'bank']);
    duz.placeDecor([[22, 20]], 'cicek');
    expect(duz.canDecor(22, 20, 'bank')).toBe(false);
    expect(duz.canMove(20, 20, 22, 20)).toBe(false);
    const [i, j] = orman(w, 3)[0];
    w.placeDecor([[i, j]], 'bank');
    expect(agaclar(w, i, j).length).toBe(0);
  });
});
