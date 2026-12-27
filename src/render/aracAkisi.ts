/**
 * Araçların akıcı çizimi (SORULAR 250; yalnızca görüntü, trafik kuralları değişmez). Simülasyon saniyede 10 adım atar.
 * Eskiden adımların arası tahminle doldurulurdu; araç durunca tahmin boşa çıkar, araç geri zıplardı. Şimdi araç gerçek
 * yerini kısa bir gecikmeyle izler: kalkış ve duruş yumuşar, geri gitmez. Gecikme her araçta aynı süzgeçten gelir;
 * bu yüzden aynı şeritte art arda giden araçların arası kuyruktakinden az olmaz.
 */
import { ARAC_AKIS } from '../data/araclar';
import { aracOfset, pose, type Car, type Pose } from '../sim/traffic';

export interface AkisDunyasi { size: number; roads: ArrayLike<number>; tekYon: ArrayLike<number>; gobekMi(k: number): boolean }

/** x: rotada görünen yer (kare sırası + ilerleme), v: hızı, o: yol ortasından uzaklık; ex, ez: rota değişince eski yerinden kalan pay. */
interface Durum { yol: number[]; x: number; v: number; o: number; ex: number; ez: number; an: number; px: number; pz: number; dx: number; dz: number }

export class AracAkisi {
  private durum = new WeakMap<Car, Durum>();

  /** Aracın bu karede çizileceği yer; dönen değer üstünde göründüğü kare. an: oyun saniyesi, geri: son adımdan bu adıma kalan süre. */
  yer(w: AkisDunyasi, c: Car, an: number, geri: number, out: Pose): number {
    const A = ARAC_AKIS, son = c.path.length - 1;
    // Son karede gecikme kapanır: araç varınca yolun ortasında kaybolmasın
    const one = c.k === son && c.durak === undefined ? c.v * A.gecikme * Math.min(1, c.t) : 0;
    const hedef = Math.max(0, Math.min(son + 0.999, c.k + c.t - c.v * geri + one));
    let d = this.durum.get(c), taze = false;
    if (!d) { this.durum.set(c, (d = { yol: c.path, x: hedef, v: c.v, o: NaN, ex: 0, ez: 0, an, px: NaN, pz: NaN, dx: 0, dz: 1 })); taze = true; }
    const dt = Math.max(0, an - d.an), once = d.x;
    d.an = an;
    const yeniYol = d.yol !== c.path;
    if (yeniYol || dt > A.kopuk) { d.yol = c.path; d.x = hedef; d.v = c.v; if (!yeniYol) { d.ex = d.ez = 0; d.o = NaN; } }
    else if (dt > 0) { // kritik sönümlü izleme: hedefi aşmaz
      const f = d.x - hedef, g = (d.v + A.hiz * f) * dt, e = Math.exp(-A.hiz * dt);
      const x = hedef + (f + g) * e;
      d.v = Math.max(0, (d.v - A.hiz * g) * e);
      d.x = Math.max(d.x, x);
    }
    const k = Math.min(son, Math.floor(d.x)), kare = c.path[k];
    // Şerit yeri: genişliği değişen yola geçince yavaşça kayar
    const o = aracOfset(w.roads[kare], !!w.tekYon[kare], c);
    d.o = Number.isNaN(d.o) ? o : d.o + (o - d.o) * (1 - Math.exp(-Math.max(0, d.x - once) * A.serit));
    pose(w.size, c.path[k - 1] ?? -1, kare, c.path[k + 1] ?? -1, Math.min(0.999, d.x - k), d.o, out, w.gobekMi(kare));
    // Otobüs duraktan yeni rotaya geçince: eski yerinden yenisine süzülür
    if (yeniYol && !taze) { d.ex = d.px - out.x; d.ez = d.pz - out.z; if (!(Math.hypot(d.ex, d.ez) < A.enUzak)) d.ex = d.ez = 0; }
    else if (d.ex || d.ez) { const s = Math.exp(-dt * A.suzul); d.ex *= s; d.ez *= s; if (Math.abs(d.ex) + Math.abs(d.ez) < 1e-3) d.ex = d.ez = 0; }
    out.x += d.ex; out.z += d.ez;
    d.px = out.x; d.pz = out.z; d.dx = out.dx; d.dz = out.dz;
    return kare;
  }

  /** Aracın ekranda en son göründüğü yer (dokunma, takip kamerası ve işaretler araçla birlikte gitsin); hiç çizilmediyse false. */
  gorunen(c: Car, out: Pose): boolean {
    const d = this.durum.get(c);
    if (!d) return false;
    out.x = d.px; out.z = d.pz; out.dx = d.dx; out.dz = d.dz;
    return true;
  }
}
