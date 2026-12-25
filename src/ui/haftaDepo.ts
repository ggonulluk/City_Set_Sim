import { HAFTA } from '../data/hafta';
import { ekle, gunAnahtari, kayitYukle, type HaftaKayit, type Sayac } from '../sim/hafta';

const KEY = 'minik-sehir:hafta';

/** Haftalık özetin cihazdaki kaydı (SORULAR 212). Şehir kaydından ayrı; dışarı gönderilmez. */
export class HaftaDepo {
  /** Henüz yazılmamış fark. Yazarken depodakine eklenir: iki sekme birbirini silmez. */
  private fark: HaftaKayit = {};
  private bekleyen = 0;
  private dokunus = -Infinity;

  private bugun(): string { return gunAnahtari(new Date()); }
  private gun(g: string): HaftaKayit[string] { return this.fark[g] ??= { sn: 0, k: {} }; }

  /** Oyuncu dokundu (saniye). */
  dokun(t: number): void { this.dokunus = t; }

  /** Oynanan süre; uzun süredir dokunulmadıysa sayılmaz. */
  sure(dt: number, t: number): void {
    if (dt <= 0 || t - this.dokunus > HAFTA.bosta) return;
    this.gun(this.bugun()).sn += dt;
    this.bekleyen += dt;
    if (this.bekleyen >= HAFTA.yaz) this.yaz();
  }

  /** Kurulanları say; dönen gün, geri alınınca aynı günden düşmek için. */
  say(f: Sayac, yon: 1 | -1 = 1, gun = this.bugun()): string {
    const k = this.gun(gun).k;
    for (const [id, n] of Object.entries(f)) k[id] = (k[id] ?? 0) + n * yon;
    return gun;
  }

  oku(): HaftaKayit {
    try { return kayitYukle(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return {}; }
  }

  yaz(): void {
    this.bekleyen = 0;
    if (!Object.keys(this.fark).length) return;
    try { localStorage.setItem(KEY, JSON.stringify(ekle(this.oku(), this.fark, new Date()))); this.fark = {}; } catch { /* depo kapalı ya da dolu */ }
  }

  sil(): void {
    this.fark = {};
    this.bekleyen = 0;
    try { localStorage.removeItem(KEY); } catch { /* depo kapalı */ }
  }
}
