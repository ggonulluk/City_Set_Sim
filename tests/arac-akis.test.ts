import { afterEach, describe, expect, it } from 'vitest';
import { ARAC_AKIS, ARACLAR, type AracTuru } from '../src/data/araclar';
import { AracAkisi } from '../src/render/aracAkisi';
import { CarView } from '../src/render/carView';
import { buildDemoCity } from '../src/sim/demo';
import { aracOfset, pose, type Car, type Pose } from '../src/sim/traffic';

const bos = (): Pose => ({ x: 0, z: 0, dx: 0, dz: 0 });

describe('araçların akıcı çizimi (SORULAR 250)', () => {
  afterEach(() => { ARAC_AKIS.acik = ARAC_AKIS.arka = true; ARAC_AKIS.yatma = true; });

  it('şehirde sıçrama ve geri gitme yok; eski çizimde vardı', () => {
    const w = buildDemoCity(), akis = new AracAkisi(), p = bos(), e = bos();
    for (let n = 0; n < 1300; n++) w.step();
    const son = new Map<Car, { x: number; z: number; ex: number; ez: number; dx: number; dz: number; yol: number[] }>();
    let eski = 0, yeni = 0, geri = 0, kare = 0, enCok = 0;
    for (let n = 0; n < 250; n++) {
      w.step();
      for (let a = 0; a < 1; a += 1 / 6) for (const c of w.traffic.cars) {
        akis.yer(w, c, (w.tick + a) * 0.1, (1 - a) * 0.1, p);
        const t = c.path[c.k];
        pose(w.size, c.path[c.k - 1] ?? -1, t, c.path[c.k + 1] ?? -1, Math.min(0.999, c.t + c.v * 0.1 * a), aracOfset(w.roads[t], !!w.tekYon[t], c), e, w.gobekMi(t));
        const o = son.get(c);
        if (o) {
          const h = Math.hypot(p.x - o.x, p.z - o.z); kare++;
          enCok = Math.max(enCok, h);
          if (h > 0.12) yeni++;
          if (Math.hypot(e.x - o.ex, e.z - o.ez) > 0.12) eski++;
          if (c.kind !== 10 /* otobüs durakta U dönüşü yapabilir */ && o.yol === c.path && h > 0.004 && (p.x - o.x) * o.dx + (p.z - o.z) * o.dz < -1e-3) geri++;
        }
        son.set(c, { x: p.x, z: p.z, ex: e.x, ez: e.z, dx: p.dx, dz: p.dz, yol: c.path });
      }
    }
    expect(kare).toBeGreaterThan(50000);
    expect(eski).toBeGreaterThan(500);
    expect([yeni, geri, Math.round(enCok * 100) / 100]).toEqual([0, 0, expect.any(Number)]);
  }, 60000);

  it('kuyrukta araçlar iç içe girmez, araç gerçek yerini aşmaz ve sonunda ona oturur', () => {
    const w = { size: 20, roads: new Uint8Array(400).fill(1), tekYon: new Uint8Array(400), gobekMi: () => false }, akis = new AracAkisi();
    const path = Array.from({ length: 12 }, (_, k) => 100 + k), arac = (id: number, x: number) => ({ id, path, k: 0, t: 0, v: 0, lane: 0, kind: 0, x }) as unknown as Car & { x: number };
    const on = arac(1, 3), arka = arac(2, 2.66), a = bos(), b = bos();
    const yaz = (c: Car & { x: number }, yeni: number) => { c.v = (yeni - c.x) / 0.1; c.x = yeni; c.k = Math.floor(yeni); c.t = yeni - c.k; };
    for (let n = 1; n < 80; n++) {
      yaz(on, Math.min(6.4, on.x + 0.22)); yaz(arka, Math.min(on.x - 0.34, arka.x + 0.24)); // öndeki birden durur
      for (let q = 0; q < 6; q++) {
        akis.yer(w, on, (n + q / 6) * 0.1, (1 - q / 6) * 0.1, a); akis.yer(w, arka, (n + q / 6) * 0.1, (1 - q / 6) * 0.1, b);
        expect(a.x - b.x).toBeGreaterThan(0.33); expect(a.x).toBeLessThanOrEqual(on.x + 1e-6);
      }
    }
    expect(a.x).toBeCloseTo(6.4, 2); expect(b.x).toBeCloseTo(6.06, 2);
  });

  it('virajda arka tekerlek önün peşinden gelir: arkası içeriden geçer, köşeye çıkmaz', () => {
    const w = { size: 20, roads: new Uint8Array(400).fill(3), tekYon: new Uint8Array(400), gobekMi: () => false }, path = [203, 204, 205, 225, 245, 265];
    const gez = (arka: boolean, kind: number) => {
      ARAC_AKIS.arka = arka;
      const akis = new AracAkisi(), p = bos(), c = { id: 1, path, k: 0, t: 0, v: 1.2, lane: 1, kind } as unknown as Car, L = Math.min(ARAC_AKIS.dingilEn, ARAC_AKIS.dingil * ARACLAR[kind as AracTuru].uzunluk);
      const en = [9, 9], iz: number[] = [];
      let on = 0, ark = 0, kose = 9, onceki = 0;
      for (let s = 1; s < 5; s += 0.01) {
        const k = Math.floor(s);
        c.k = k; c.t = s - k; akis.yer(w, c, s / 1.2, 0, p);
        const n = Math.hypot(p.dx, p.dz), yon = Math.atan2(p.dz, p.dx);
        if (arka) expect(Math.abs(yon - onceki)).toBeLessThan(0.15);
        onceki = yon; iz.push(yon);
        // Virajın ortası: köşeden (5, 11) çıkan çapraz; ön ve arka dingil onu hangi uzaklıkta geçiyor
        [1, -1].forEach((yan, q) => {
          const x = p.x + yan * p.dx / n * L / 2 - 5, z = 11 - p.z - yan * p.dz / n * L / 2, u = Math.hypot(x, z);
          if (q) kose = Math.min(kose, u);
          if (Math.abs(x - z) < en[q]) { en[q] = Math.abs(x - z); if (q) ark = u; else on = u; }
        });
      }
      expect(Math.atan2(p.dz, p.dx)).toBeCloseTo(Math.PI / 2, 2); // viraj bitince doğrulur
      return { on, ark, kose, iz };
    };
    expect(gez(false, 3).iz).toEqual(gez(false, 0).iz); // kapalıyken yön yoldan gelir, aracın boyu önemsiz
    const oto = gez(true, 0), tir = gez(true, 3);
    expect(tir.iz).not.toEqual(oto.iz);
    for (const a of [oto, tir]) expect(a.ark).toBeLessThan(a.on - 0.005); // arka, öndekinden içeriden geçer
    // Şerit çizgisi köşeden en az 0,18 uzakta; arka tekerlek ona yakın kalır
    expect(Math.min(oto.kose, tir.kose)).toBeGreaterThan(0.12);
  });

  it('gövde frende öne, kalkışta arkaya, virajda dışa yatar; düz giderken dik durur, tekerlek yerinde kalır', () => {
    const w = { size: 20, roads: new Uint8Array(400).fill(3), tekYon: new Uint8Array(400), gobekMi: () => false };
    const yol = (path: number[], hiz: (s: number) => number) => {
      const akis = new AracAkisi(), p = bos(), c = { id: 1, path, k: 1, t: 0, v: 0, lane: 1, kind: 0 } as unknown as Car, iz: { s: number; on: number; yan: number }[] = [];
      let s = 1;
      for (let n = 0; n < 400; n++) {
        c.v = hiz(s); s = Math.min(path.length - 1.01, s + c.v / 60); c.k = Math.floor(s); c.t = s - c.k;
        akis.yer(w, c, n / 60, 0, p); iz.push({ s, on: akis.on, yan: akis.yan });
        expect(Math.max(Math.abs(akis.on), Math.abs(akis.yan))).toBeLessThanOrEqual(ARAC_AKIS.yatEn);
      }
      return iz;
    };
    const duz = yol([200, 201, 202, 203, 204, 205, 206, 207], (s) => (s < 4 ? 1.2 : 0));
    expect(Math.min(...duz.map((d) => d.on))).toBeLessThan(-0.03); // kalkış: arkaya
    expect(Math.max(...duz.map((d) => d.on))).toBeGreaterThan(0.03); // fren: öne
    expect(Math.max(...duz.map((d) => Math.abs(d.yan)))).toBeLessThan(1e-6);
    expect(Math.abs(duz[399].on)).toBeLessThan(1e-3); // durunca doğrulur
    // Doğuya giderken güneye (sağa) döner: dışı kuzey, aracın yerel +x'i (dz, -dx) kuzeye bakar
    const sag = yol([203, 204, 205, 225, 245, 265], () => 1.2), sol = yol([203, 204, 205, 185, 165, 145], () => 1.2);
    expect(Math.max(...sag.map((d) => d.yan))).toBeGreaterThan(0.03);
    expect(Math.min(...sol.map((d) => d.yan))).toBeLessThan(-0.03);
    ARAC_AKIS.yatma = false;
    expect(yol([203, 204, 205, 225, 245, 265], () => 1.2).every((d) => d.on === 0 && d.yan === 0)).toBe(true);
  });

  it('takip ve dokunuş aracın göründüğü yeri kullanır; kapatılınca eski çizim döner', () => {
    const w = buildDemoCity(), v = new CarView(w, 400, 400), p = bos();
    for (let n = 0; n < 300; n++) w.step();
    v.update(0.5, 0.1); const c = w.traffic.cars[0];
    expect(v.aracYeri(c, p)).toBe(true);
    ARAC_AKIS.acik = false;
    expect(v.aracYeri(c, p)).toBe(false);
    v.update(0.5, 0.1);
    v.dispose();
  });
});
