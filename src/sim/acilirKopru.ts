import { ACILIR, KopruTur } from '../data/kopruler';

/** Açılır köprü açıklığı (sim): köprü kareleri, kalkan orta kareler, eksen. */
export interface AcilirAciklik {
  /** Açıklığın kimliği: ilk karesi. */
  no: number;
  i: number;
  j: number;
  /** 0: x boyunca, 1: z boyunca. */
  eksen: 0 | 1;
  uzunluk: number;
  /** Kalkan bölüm açıklık başından [b0, b1) (tam kare). */
  b0: number;
  b1: number;
  orta: number[];
}

/** Kalkan orta bölüm: çift uzunlukta iki kare, tekte bir kare (en az iki karelik açıklıkta). */
export function acilirBolum(L: number): [number, number] {
  const m = L % 2 === 0 ? 2 : 1;
  return [(L - m) / 2, (L - m) / 2 + m];
}

/** Saf: açılır türlü yol karelerinin ardışık koşuları (en az iki kare). */
export function acilirAcikliklar(size: number, roads: Uint8Array, kopruTur: Uint8Array): AcilirAciklik[] {
  const out: AcilirAciklik[] = [];
  const ac = (i: number, j: number) => i >= 0 && j >= 0 && i < size && j < size && !!roads[j * size + i] && kopruTur[j * size + i] === KopruTur.Acilir;
  for (const eksen of [0, 1] as const) {
    const di = eksen === 0 ? 1 : 0, dj = 1 - di;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      if (!ac(i, j) || ac(i - di, j - dj)) continue;
      let L = 1;
      while (ac(i + di * L, j + dj * L)) L++;
      if (L < 2) continue;
      const [b0, b1] = acilirBolum(L);
      const orta: number[] = [];
      for (let s = b0; s < b1; s++) orta.push((j + dj * s) * size + i + di * s);
      out.push({ no: j * size + i, i, j, eksen, uzunluk: L, b0, b1, orta });
    }
  }
  return out;
}

interface Durum { kapali: number; lift: number; acik: number; gemi: boolean }

/**
 * Açılır köprüler (Not 125): gemi yaklaşınca ya da `ACILIR.aralikSaat`te bir kanatlar kalkar.
 * Önce köprü kapanır (araç girmez), uyarıdan sonra kanat kalkar, açık bekler, iner; inince açılır.
 * Kayda yazılmaz: yüklemede hepsi kapalı başlar.
 */
export class AcilirKopruler {
  acikliklar: AcilirAciklik[] = [];
  private durum = new Map<number, Durum>();
  private kapaliKare = new Set<number>();
  private seen = -1;

  constructor(private w: { size: number; roads: Uint8Array; kopruTur: Uint8Array; version: { roads: number } }) {}

  yenile(): void {
    if (this.seen === this.w.version.roads) return;
    this.seen = this.w.version.roads;
    this.acikliklar = acilirAcikliklar(this.w.size, this.w.roads, this.w.kopruTur);
    const yeni = new Map<number, Durum>();
    for (const a of this.acikliklar) yeni.set(a.no, this.durum.get(a.no) ?? { kapali: 0, lift: 0, acik: 0, gemi: false });
    this.durum = yeni;
    this.kareleriYaz();
  }

  /** Araç ve yaya bu karede beklesin mi (kanat kalkık ya da kalkmak üzere). */
  kapali(k: number): boolean {
    return this.kapaliKare.has(k);
  }

  /** Kanadın kalkıklığı 0..1. */
  lift(no: number): number {
    return this.durum.get(no)?.lift ?? 0;
  }

  /** Tam açık geçen süre 0..1 (yelkenlinin yolu); açık değilse -1. Gemi açtıysa yelkenli çıkmaz. */
  yelkenli(no: number): number {
    const d = this.durum.get(no);
    return d && d.lift >= 1 && !d.gemi ? Math.min(1, d.acik / ACILIR.acikTik) : -1;
  }

  /** Saat döngüsünde açık olma zamanı mı: açıklık başına kaydırılmış (hepsi birden açılmasın). */
  static donguAcik(tick: number, no: number, tikSaat: number): boolean {
    const per = ACILIR.aralikSaat * tikSaat;
    const sure = ACILIR.uyariTik + ACILIR.kalkTik + ACILIR.acikTik;
    return (tick + (no * 97) % per) % per < sure;
  }

  /** Bir tik ilerlet. gemiKareleri: gemilerin bulunduğu ve az sonra gireceği kareler. */
  adim(tick: number, tikSaat: number, gemiKareleri: Set<number>): void {
    this.yenile();
    if (!this.acikliklar.length) return;
    let degisti = false;
    const N = this.w.size, R = ACILIR.gemiYakin;
    for (const a of this.acikliklar) {
      const d = this.durum.get(a.no)!;
      let gemi = false;
      if (gemiKareleri.size) {
        for (const k of a.orta) {
          const i = k % N, j = (k - i) / N;
          for (let y = j - R; y <= j + R && !gemi; y++) for (let x = i - R; x <= i + R; x++) if (gemiKareleri.has(y * N + x)) { gemi = true; break; }
          if (gemi) break;
        }
      }
      const ister = gemi || (d.acik < ACILIR.acikTik && AcilirKopruler.donguAcik(tick, a.no, tikSaat)) || (d.gemi && d.acik < ACILIR.acikTik);
      const once = d.kapali > 0 || d.lift > 0;
      if (ister) {
        if (gemi) d.gemi = true;
        d.kapali++;
        if (d.kapali > ACILIR.uyariTik) d.lift = Math.min(1, d.lift + 1 / ACILIR.kalkTik);
        if (d.lift >= 1) d.acik++;
      } else {
        d.lift = Math.max(0, d.lift - 1 / ACILIR.kalkTik);
        if (d.lift <= 0) { d.kapali = 0; d.gemi = false; if (!AcilirKopruler.donguAcik(tick, a.no, tikSaat)) d.acik = 0; }
      }
      if (once !== (d.kapali > 0 || d.lift > 0)) degisti = true;
    }
    if (degisti) this.kareleriYaz();
  }

  private kareleriYaz(): void {
    this.kapaliKare.clear();
    for (const a of this.acikliklar) {
      const d = this.durum.get(a.no)!;
      if (d.kapali > 0 || d.lift > 0) for (const k of a.orta) this.kapaliKare.add(k);
    }
  }
}
