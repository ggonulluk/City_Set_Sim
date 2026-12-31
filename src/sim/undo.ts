import { YONETICI } from '../data/istekler';
import { World } from './world';
import type { SaveData } from './save';
import { defterYaz } from './butceRapor';
import { kurulan, sayim, type Sayac } from './hafta';

/** En çok kaç adım geri alınabilir. Bir adım ≈ kayıt boyu (deneme şehri ~160 KB). */
export const GERI_AL_SINIR = 15;

/**
 * Geri al (Not 38): şehirdeki her kurma ve silme adımından önce kaydın bir kopyası.
 * Geri alınca şehir o kayıttan yeniden kurulur. Aradaki gelir kaybolmaz:
 * yalnızca o adımın harcaması geri döner, saat ve gün de olduğu yerde kalır.
 */
export class GeriAl {
  private stack: { snap: string; moneyAfter: number; kurulan?: Sayac; gun?: string }[] = [];
  private pending: string | null = null;
  private once: Sayac | null = null;
  /** SORULAR 212: bir adımda kurulanlar; geri alınınca aynı günle eksi gelir. Dönen: sayıldığı gün. */
  say: ((f: Sayac, yon: 1 | -1, gun?: string) => string) | null = null;

  constructor(private limit = GERI_AL_SINIR) {}

  get size(): number {
    return this.stack.length;
  }

  /** Değişiklikten hemen önce (parmak bastığında). */
  before(w: World): void {
    this.pending = JSON.stringify(w.toSave());
    this.once = this.say ? sayim(w) : null;
  }

  /** Değişiklik gerçekten olduysa adımı sakla. */
  commit(w: World): void {
    if (!this.pending) return;
    const f = this.say && this.once ? kurulan(this.once, sayim(w)) : {};
    const say = Object.keys(f).length > 0 && this.say ? { kurulan: f, gun: this.say(f, 1) } : {};
    this.stack.push({ snap: this.pending, moneyAfter: w.money, ...say });
    if (this.stack.length > this.limit) this.stack.shift();
    this.pending = null;
  }

  /** Değişiklik olmadı (vazgeçildi ya da yer uygun değildi). */
  cancel(): void {
    this.pending = null;
  }

  /** Son adımı geri al: kurulan yeni şehri döner (yoksa null). */
  undo(cur: World): World | null {
    const top = this.stack.pop();
    if (!top) return null;
    const d = JSON.parse(top.snap) as SaveData;
    // SORULAR 315: satış ya da geri almadan önceki adımlara dönülmez: arsa boşalır, parası kasada kalırdı
    const nolar = (d.arsa?.slice(3) as number[][] | undefined ?? []).map((a) => a[0]).join(), simdi = cur.arsalar.map((a) => a.no).join();
    if (nolar !== simdi || (d.arsa?.[2] ?? 0) !== cur.arsaSon) { this.clear(); return null; }
    if (top.kurulan) this.say?.(top.kurulan, -1, top.gun);
    const w = World.fromSave(d);
    // Oyun türü bir kurma adımı değildir: geri alınca değişmez (SORULAR 211)
    w.mode = cur.mode; w.duran = cur.duran; w.rekor = Math.max(w.rekor, cur.rekor);
    if (w.mode === 'serbest' && w.missions.istekYarim?.id === 'yonButce') w.missions.istekYarim = undefined;
    // Harcanan geri gelir; adımdan sonraki gelir ve gider korunur.
    const fark = top.moneyAfter - w.money;
    w.money = cur.money - fark;
    // Kasa korunduğu için para ile ilgili her şey de korunur: yoksa kredi alıp geri alan, borçsuz para kazanırdı (SORULAR 150)
    w.kredi = cur.kredi ? { ...cur.kredi } : null;
    w.destekGun = cur.destekGun; w.destekYil = cur.destekYil; w.destekSayi = cur.destekSayi;
    w.ekoBasit = cur.ekoBasit; w.ekoBas = cur.ekoBas; w.hibe = cur.hibe; w.birikim = cur.birikim; // ekonomi seçimi bir kurma adımı değildir (SORULAR 255)
    w.butce = cur.butce; w.karne = cur.karne; w.yaris = cur.yaris; // geçen yıllar geri alınmaz (SORULAR 302)
    defterYaz(w.butce, 'yapim', fark);
    // Kampanyalar da saat gibi olduğu yerde kalır
    w.kampanyaBitis = cur.kampanyaBitis; w.kampanyaSonra = cur.kampanyaSonra; w.suDostu = cur.suDostu;
    w.gunBitis = cur.gunBitis; w.gunSonra = cur.gunSonra; w.yolcuDostu = cur.yolcuDostu;
    // Yönetici görevinin biriken ayı / saati de (SORULAR 164): eski bir adımı geri almak aylarca emeği silmesin
    const d0 = cur.missions.problem?.durum ?? cur.missions.istekYarim, d1 = w.missions.istekYarim;
    if (d0 && d1 && d0.id === d1.id && YONETICI.includes(d0.id)) { d1.n = d0.n; d1.taban = d0.taban; }
    // Takımların emeği de saat gibi korunur (SORULAR 203)
    w.takimlar = cur.takimlar; w.takimNese = cur.takimNese; w.takimKutlama = cur.takimKutlama;
    w.otobusSayi = cur.otobusSayi; // otobüs sayısı bir kurma adımı değildir (SORULAR 233)
    w.uzay = cur.uzay; // uydunun emeği ve ödenen aşama da korunur (SORULAR 207)
    w.dugunGun = cur.dugunGun;
    w.firtinaDevral(cur); // vapur kararı ve bekleyen vapurlar (SORULAR 262)
    // Toplanan yapraklar geri gelmesin (SORULAR 208)
    w.yaprakTemiz.clear(); for (const [k, g] of cur.yaprakTemiz) w.yaprakTemiz.set(k, g);
    // Yardım düzeyi bir kurma adımı değildir: geri alınca değişmez (SORULAR 200)
    if (cur.yardim) w.yardimSec(cur.yardim);
    w.tick = cur.tick;
    w.destekDevral(cur);
    w.arsaDevral(cur);
    w.ticaretDevral(cur); // bekleyen mal ve alım kararı da (SORULAR 255)
    w.gelisDevral(cur); // SORULAR 294
    w.durakGoren = cur.durakGoren; // görülen durak kartı yeniden çıkmaz
    w.suDevral(cur); // baraj suyu ve geçiş yılı da saat gibi yerinde kalır (SORULAR 274)
    return w;
  }

  clear(): void {
    this.stack = [];
    this.pending = null;
  }
}
