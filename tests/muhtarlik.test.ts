import { afterEach, describe, expect, it } from 'vitest';
import { SAGLIK_OCAGI, type HizmetId } from '../src/data/hizmetler';
import { World, Zone, type Building } from '../src/sim/world';
import { enYakinKare, kasabaSonuc, kasabaYap, koyBilgi, koyler, koyOf, koyYerleri } from '../src/sim/koy';
import { buildDemoCity } from '../src/sim/demo';
import { KOY, KOY_IHTIYAC, KOY_METIN } from '../src/data/koy';

const alan = (i: number, j: number, n: number, m: number) => Array.from({ length: n * m }, (_, k) => [i + k % n, j + Math.floor(k / n)] as [number, number]);
/** Yolun altında bir köy, ortasında muhtarlık. */
function koylu() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(alan(4, 30, 50, 1), 2);
  w.zoneTiles(alan(20, 31, 10, 3), Zone.Residential, 2);
  expect(w.placeService(24, 31, 'belediye')).toBe(true);
  return { w, m: w.buildingAt(24, 31)! };
}
const durum = (w: World, m: Building) => Object.fromEntries(koyBilgi(w, m)!.ihtiyac.map((x) => [x.id, x.durum]));

describe('muhtarlık kartı (SORULAR 167)', () => {
  it('uzak kırsal bölgeler ayrı köydür, muhtarlık kendi köyünü bilir', () => {
    const { w, m } = koylu();
    w.zoneTiles(alan(40, 31, 5, 2), Zone.Residential, 2);
    expect(koyler(w)).toHaveLength(2);
    expect(koyOf(w, m)!.merkez[0]).toBeLessThan(32);
    // Uzaktaki köyün tarlası bu köyün sayılmaz
    expect(w.placeService(42, 28, 'tarla')).toBe(true);
    expect(durum(w, m).tarla).toBe('yok');
    expect(koyBilgi(w, m)!.tarim).toEqual([]);
  });

  it('parlayan her yere kurulur; kurulunca ihtiyaç tamam olur, hepsi olunca köy tamam', () => {
    const { w, m } = koylu();
    expect(koyBilgi(w, m)!.tamam).toBe(false);
    for (const id of KOY_IHTIYAC) {
      const yer = koyYerleri(w, koyBilgi(w, m)!.koy, id);
      expect(yer.length, id).toBeGreaterThan(0);
      const [i, j] = enYakinKare(yer, w.size, [m.i, m.j])!, y = w.hizmetYeri(i, j, id);
      expect(w.placeService(y.i, y.j, id, y.yon), id).toBe(true);
      expect(durum(w, m)[id]).toBe('var');
    }
    const g = koyBilgi(w, m)!;
    expect(g.tamam).toBe(true);
    expect(g.tarim).toEqual([{ id: 'tarla', adet: 1 }]);
    expect(g.ambar).toBe(0);
  });

  it('köy tamamlanınca bir kez kutlanır, tarımı biraz artar; eksilince artış biter (2. adım)', () => {
    const { w, m } = koylu();
    const kur = (id: (typeof KOY_IHTIYAC)[number]) => {
      const [i, j] = enYakinKare(koyYerleri(w, koyBilgi(w, m)!.koy, id), w.size, [m.i, m.j])!, y = w.hizmetYeri(i, j, id);
      expect(w.placeService(y.i, y.j, id, y.yon)).toBe(true);
    };
    const haber = () => w.events.news.filter((h) => h.text === KOY_METIN.tamamlandi).length;
    for (const id of KOY_IHTIYAC.slice(0, -1)) kur(id);
    const tarla = [...w.buildings.values()].find((b) => b.service === 'tarla')!;
    expect(w.fieldYield(tarla)).toBe(1);
    expect(haber()).toBe(0);
    kur(KOY_IHTIYAC[KOY_IHTIYAC.length - 1]);
    expect(haber()).toBe(1);
    expect(w.koyKutlama).toEqual([m.i, m.j]);
    expect(w.fieldYield(tarla)).toBe(KOY.tamamVerim);
    // Köyün dışındaki tarla artmaz
    w.zoneTiles(alan(44, 31, 5, 2), Zone.Residential, 2);
    expect(w.placeService(46, 28, 'tarla')).toBe(true);
    expect(w.fieldYield(w.buildingAt(46, 28)!)).toBe(1);
    // Kayıttan açılınca yeniden kutlanmaz
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    for (let t = 0; t < 200; t++) y.step();
    expect(y.koyKutlama).toBeNull();
    expect(y.koyTamam.muhtar.size).toBe(1);
    // Muhtarlık yıkılınca ödül de biter
    w.bulldoze([[m.i, m.j]]);
    expect(w.fieldYield(tarla)).toBe(1);
  });

  it('köy kasaba olur: sonuç kopyada okunur, şehir değişmez; yapınca söylenen çıkar (3. adım)', () => {
    const { w, m } = koylu();
    w.zoneTiles(alan(44, 31, 5, 3), Zone.Residential, 2); // öteki köy
    expect(w.placeService(20, 34, 'tarla')).toBe(true);
    w.placePaths(alan(28, 31, 1, 6));
    w.zoneTiles(alan(20, 36, 10, 3), Zone.Residential, 2);
    expect(w.placeService(29, 35, 'itfaiye')).toBe(true); // yalnızca köy patikasına bağlı
    const itf = w.buildingAt(29, 35)!, tarla = w.buildingAt(20, 34)!;
    expect(w.serviceConnected(itf)).toBe(true);
    const once = JSON.stringify(w.toSave()), kare = koyOf(w, m)!.kareler, oteki = koyler(w).length;
    const s = kasabaSonuc(w, m, World.fromSave(JSON.parse(once)))!;
    expect(JSON.stringify(w.toSave())).toBe(once);
    expect(s).toEqual({ tarim: [{ id: 'tarla', adet: 1 }], kopuk: ['itfaiye'], odul: false });
    const bina = w.buildings.size;
    expect(kasabaYap(w, koyOf(w, m)!)).toBeGreaterThan(0);
    expect(w.buildings.size).toBe(bina);
    expect(w.koyde(tarla)).toBe(false);
    expect(w.serviceConnected(itf)).toBe(false);
    expect(w.koyHizmeti(m)).toBe(false);
    expect(kare.every((k) => w.density[k] === 1)).toBe(true);
    expect(koyler(w)).toHaveLength(oteki - 1); // öteki köy yerinde
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).koyGorevSonra).toBe(w.koyGorevSonra);
  });

  it('köy diye planlanan yerdeki tarla kasabadan sonra da tam ürün verir, sonuç kartı da öyle söyler', () => {
    const { w, m } = koylu();
    w.plan.boya(alan(20, 34, 2, 2), w.plan.yeni('', 4, 'koy'));
    expect(w.placeService(20, 34, 'tarla')).toBe(true);
    expect(kasabaSonuc(w, m, World.fromSave(JSON.parse(JSON.stringify(w.toSave()))))!.tarim).toEqual([]);
    kasabaYap(w, koyOf(w, m)!);
    expect(w.koyde(w.buildingAt(20, 34)!)).toBe(true);
  });

  it('yola bağlı olmayan yapı "yolsuz", kapalı yapı "kilitli" görünür', () => {
    const { w, m } = koylu();
    w.zoneTiles(alan(20, 34, 10, 6), Zone.Residential, 2);
    expect(w.placeService(22, 38, 'okul')).toBe(true);
    expect(durum(w, m).okul).toBe('yolsuz');
    w.mode = 'simulasyon'; w.rekor = 0;
    expect(durum(w, m).tarla).toBe('kilitli');
  });

  it('şehirdeki okul köyün bütün evlerine yetişiyorsa ikinci okul istenmez', () => {
    const { w, m } = koylu();
    const ev: Building = { id: 9001, i: 20, j: 31, zone: 1, level: 1, facing: 0, variant: 0, bornTick: 0 };
    w.buildings.set(w.idx(20, 31), ev); w.version.buildings++;
    expect(durum(w, m).okul).toBe('yok');
    expect(w.placeService(12, 31, 'okul')).toBe(true);
    const x = koyBilgi(w, m)!.ihtiyac.find((y) => y.id === 'okul')!;
    expect(x).toMatchObject({ durum: 'var', bina: null });
  });

  it('şehirdeki belediyenin köyü yoktur; deneme şehrinin muhtarlığı köyünü bulur', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(alan(4, 30, 50, 1), 2);
    w.placeService(24, 31, 'belediye');
    expect(koyBilgi(w, w.buildingAt(24, 31)!)).toBeNull();
    const d = buildDemoCity(), m = [...d.buildings.values()].find((b) => b.service === 'belediye' && d.koyHizmeti(b))!;
    expect(koyBilgi(d, m)!.kisi).toBeGreaterThan(0);
  });
});

describe('köyde sağlık ocağı (SORULAR 253)', () => {
  afterEach(() => { SAGLIK_OCAGI.acik = true; });
  const kur = (w: World, m: Building, id: (typeof KOY_IHTIYAC)[number]) => {
    const [i, j] = enYakinKare(koyYerleri(w, koyBilgi(w, m)!.koy, id), w.size, [m.i, m.j])!, y = w.hizmetYeri(i, j, id);
    expect(w.placeService(y.i, y.j, id, y.yon)).toBe(true);
  };
  const ESKI = KOY_IHTIYAC.filter((id) => id !== 'saglikOcagi');
  const yukle = (w: World) => World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
  const ocak = (w: World) => [...w.buildings.values()].find((b) => b.service === ('saglikOcagi' as HizmetId))!;

  it('yeni köy sağlık ocağı olmadan tamamlanmaz; ocak yıkılınca ödül biter', () => {
    const { w, m } = koylu();
    ESKI.forEach((id) => kur(w, m, id));
    const tarla = [...w.buildings.values()].find((b) => b.service === 'tarla')!;
    expect(koyBilgi(w, m)!.tamam).toBe(false);
    kur(w, m, 'saglikOcagi');
    expect(w.koyHizmeti(ocak(w))).toBe(true);
    expect(w.fieldYield(tarla)).toBe(KOY.tamamVerim);
    const y = yukle(w), o = ocak(y);
    y.bulldoze([[o.i, o.j]]);
    expect(y.koyTamam.muhtar.size).toBe(0);
  });

  it('listede sağlık ocağı yokken kutlanan köy ödülünü korur, ocak yalnızca öneri; yeniden kutlanmaz', () => {
    SAGLIK_OCAGI.acik = false;
    const { w, m } = koylu();
    ESKI.forEach((id) => kur(w, m, id));
    expect(koyBilgi(w, m)!.ihtiyac.map((x) => x.id)).toEqual(ESKI);
    expect(w.koyTamam.muhtar.size).toBe(1);
    SAGLIK_OCAGI.acik = true;
    const y = yukle(w), ym = y.buildingAt(m.i, m.j)!;
    const g = koyBilgi(y, ym)!;
    expect(g.tamam).toBe(true);
    expect(g.ihtiyac.find((x) => x.id === 'saglikOcagi')).toMatchObject({ durum: 'yok', oneri: true });
    kur(y, ym, 'saglikOcagi');
    expect(koyBilgi(y, ym)!.ihtiyac.some((x) => x.oneri)).toBe(false);
    for (let t = 0; t < 200; t++) y.step();
    expect(y.koyKutlama).toBeNull();
    // Koruma yalnızca sağlık ocağı içindir: okul giderse köy yine eksik
    const okul = [...y.buildings.values()].find((b) => b.service === 'okul')!;
    y.bulldoze([[okul.i, okul.j]]);
    expect(koyBilgi(y, ym)!.tamam).toBe(false);
  });

  it('köyde patika yeter', () => {
    const { w } = koylu();
    w.placePaths(alan(28, 31, 1, 6));
    w.zoneTiles(alan(20, 36, 10, 3), Zone.Residential, 2);
    expect(w.placeService(29, 35, 'saglikOcagi')).toBe(true);
    expect(w.serviceConnected(w.buildingAt(29, 35)!)).toBe(true);
  });

  it('deneme şehrinin köyünde de var', () => {
    const d = buildDemoCity();
    expect([...d.buildings.values()].some((b) => b.service === 'saglikOcagi' && d.koyHizmeti(b) && d.serviceConnected(b))).toBe(true);
  });
});
